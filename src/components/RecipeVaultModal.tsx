import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  OFFICIAL_RECIPES,
  RECIPE_CATEGORIES,
  type RecipeIngredient,
  type VaultRecipe
} from '../data/officialRecipes';
import { localizeRecipe } from '../data/officialRecipesEn';
import { getMascotSrc } from '../utils/mascot';
import { APP_LANG_CHANGED_EVENT, getAppLanguage, type SupportedLangCode } from '../utils/appLanguage';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import { shareRecipeToFeed } from '../utils/socialEngine';
import { AppIcon } from './AppIcon';

export interface RecipeCookVsBuyPayload {
  title: string;
  image?: string;
  prepTimeMinutes: number;
  servings: number;
  ingredients: RecipeIngredient[];
  instructions: string;
}

interface RecipeVaultModalProps {
  timeBalance: number;
  onSpendTime: (amount: number) => void;
  onOpenCookVsBuy?: (payload: RecipeCookVsBuyPayload) => void;
  onAddToSchedule?: (task: {
    dateKey: string;
    title: string;
    startTime: string;
    durationMin: number;
  }) => void;
  onJumpToEarn?: () => void;
  initialTab?: 'official' | 'unlocked' | 'user' | 'saved';
  initialOpenCreate?: boolean;
  onClose: () => void;
}

const USER_RECIPES_KEY = 'tc3_user_recipes_v1';
const SAVED_OTHER_RECIPES_KEY = 'tc3_saved_other_recipes_v1';
const UNLOCKED_RECIPES_KEY = 'tc3_unlocked_recipes_v1';
const RECIPE_SCHEDULES_KEY = 'tc3_recipe_schedules_v1';

interface RecipeScheduleEntry {
  dateKey: string;
  time: string;
}

function getLocalDateKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function compressRecipeImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          resolve(String(reader.result || ''));
        }
      };
      img.onerror = () => resolve(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export function RecipeVaultModal({
  timeBalance,
  onSpendTime,
  onOpenCookVsBuy,
  onAddToSchedule,
  onJumpToEarn,
  initialTab,
  initialOpenCreate,
  onClose
}: RecipeVaultModalProps) {
  const [activeTab, setActiveTab] = useState<'official' | 'unlocked' | 'user' | 'saved'>(initialTab ?? 'official');
  const [appLang, setAppLang] = useState<SupportedLangCode>(() => getAppLanguage());
  const isUk = appLang === 'uk';

  const [recipeSchedules, setRecipeSchedules] = useState<Record<string, RecipeScheduleEntry>>(() => {
    try {
      const raw = localStorage.getItem(RECIPE_SCHEDULES_KEY);
      return raw ? (JSON.parse(raw) as Record<string, RecipeScheduleEntry>) : {};
    } catch {
      return {};
    }
  });
  const [cookDate, setCookDate] = useState<string>(() => getLocalDateKey(0));
  const [cookTime, setCookTime] = useState<string>('18:00');
  const [isCookCalendarOpen, setIsCookCalendarOpen] = useState(false);
  const [calMonthOffset, setCalMonthOffset] = useState(0);
  const [justScheduledId, setJustScheduledId] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onLangChange = (e: Event) => {
      const next = (e as CustomEvent<SupportedLangCode>).detail ?? getAppLanguage();
      setAppLang(next);
    };
    window.addEventListener(APP_LANG_CHANGED_EVENT, onLangChange);
    return () => window.removeEventListener(APP_LANG_CHANGED_EVENT, onLangChange);
  }, []);

  const localizedOfficialRecipes = useMemo(
    () =>
      OFFICIAL_RECIPES.map((r) => {
        const loc = localizeRecipe(r, appLang);
        if (!loc.image && r.id.startsWith('proj_rec_')) {
          return { ...loc, image: `./recipes/${r.id}.jpg` };
        }
        return loc;
      }),
    [appLang]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Усі');
  const [visibleCount, setVisibleCount] = useState(20);
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(UNLOCKED_RECIPES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [userRecipes, setUserRecipes] = useState<VaultRecipe[]>(() => {
    try {
      const raw = localStorage.getItem(USER_RECIPES_KEY);
      return raw ? (JSON.parse(raw) as VaultRecipe[]) : [];
    } catch {
      return [];
    }
  });
  const [savedOtherRecipes, setSavedOtherRecipes] = useState<VaultRecipe[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_OTHER_RECIPES_KEY);
      return raw ? (JSON.parse(raw) as VaultRecipe[]) : [];
    } catch {
      return [];
    }
  });
  const [editorTarget, setEditorTarget] = useState<'user' | 'saved'>('user');
  const [formSourceUrl, setFormSourceUrl] = useState('');

  const [viewingRecipe, setViewingRecipe] = useState<VaultRecipe | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(Boolean(initialOpenCreate));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteRecipe, setConfirmDeleteRecipe] = useState<VaultRecipe | null>(null);
  const [toast, setToast] = useState<{ text: string; showEarnBtn?: boolean } | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formPrepMin, setFormPrepMin] = useState('20');
  const [formServings, setFormServings] = useState('2');
  const [formImage, setFormImage] = useState<string | undefined>(undefined);
  const [formIngredients, setFormIngredients] = useState<RecipeIngredient[]>([
    { name: '', amount: '' }
  ]);
  const [formInstructions, setFormInstructions] = useState('');

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (text: string, showEarnBtn = false) => {
    setToast({ text, showEarnBtn });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  };

  const persistUserRecipes = (next: VaultRecipe[]) => {
    setUserRecipes(next);
    try {
      localStorage.setItem(USER_RECIPES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persistSavedOtherRecipes = (next: VaultRecipe[]) => {
    setSavedOtherRecipes(next);
    try {
      localStorage.setItem(SAVED_OTHER_RECIPES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const isRecipeUnlocked = (recipe: VaultRecipe) =>
    recipe.source === 'user' || unlockedIds.includes(recipe.id);

  const handleUnlockRecipe = (recipe: VaultRecipe) => {
    if (isRecipeUnlocked(recipe)) return;
    if (timeBalance < recipe.priceTime) {
      const missing = recipe.priceTime - timeBalance;
      playAppSound('tap');
      showToast(
        `Недостатньо $TIME (потрібно ще ${missing} $TIME). Виконуй завдання або запусти таймер фокусу!`,
        true
      );
      return;
    }
    onSpendTime(recipe.priceTime);
    const next = [...unlockedIds, recipe.id];
    setUnlockedIds(next);
    try {
      localStorage.setItem(UNLOCKED_RECIPES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    playAppSound('success');
    triggerHaptic('success');
    showToast(`🔓 Рецепт «${recipe.title}» відкрито назавжди!`);
  };

  const openCreateEditor = (target: 'user' | 'saved' = 'user') => {
    setEditorTarget(target);
    setEditingId(null);
    setFormTitle('');
    setFormSourceUrl('');
    setFormPrepMin('20');
    setFormServings('2');
    setFormImage(undefined);
    setFormIngredients([{ name: '', amount: '' }]);
    setFormInstructions('');
    setIsEditorOpen(true);
  };

  const openEditEditor = (recipe: VaultRecipe) => {
    const isSavedOther = savedOtherRecipes.some((r) => r.id === recipe.id);
    setEditorTarget(isSavedOther ? 'saved' : 'user');
    setEditingId(recipe.id);
    setFormTitle(recipe.title);
    setFormSourceUrl(isSavedOther ? recipe.teaser || '' : '');
    setFormPrepMin(String(recipe.prepTimeMinutes));
    setFormServings(String(recipe.servings));
    setFormImage(recipe.image);
    setFormIngredients(
      recipe.ingredients.length > 0 ? recipe.ingredients : [{ name: '', amount: '' }]
    );
    setFormInstructions(recipe.instructions);
    setIsEditorOpen(true);
  };

  const handlePickPhoto = async (file: File | undefined) => {
    if (!file) return;
    const compressed = await compressRecipeImage(file);
    if (compressed) setFormImage(compressed);
  };

  const handleSaveUserRecipe = () => {
    const cleanTitle = formTitle.trim();
    if (!cleanTitle) {
      showToast('Введи назву страви');
      return;
    }
    const cleanIngredients = formIngredients
      .map((i) => ({ name: i.name.trim(), amount: i.amount.trim() }))
      .filter((i) => i.name.length > 0);

    const isSavedOther = editorTarget === 'saved';
    const payload: VaultRecipe = {
      id: editingId ?? `${isSavedOther ? 'saved_recipe' : 'user_recipe'}_${Date.now()}`,
      source: 'user',
      title: cleanTitle,
      teaser: isSavedOther ? formSourceUrl.trim() : '',
      image: formImage,
      emoji: '🍽️',
      gradient: isSavedOther
        ? 'from-sky-950/90 via-indigo-950/80 to-[#140824]'
        : 'from-purple-950/90 via-indigo-950/80 to-[#140824]',
      tags: isSavedOther ? ['Чужий рецепт'] : ['Мій рецепт'],
      priceTime: 0,
      prepTimeMinutes: Math.max(1, Number(formPrepMin) || 15),
      servings: Math.max(1, Number(formServings) || 1),
      ingredients: cleanIngredients,
      instructions: formInstructions.trim()
    };

    if (isSavedOther) {
      if (editingId) {
        persistSavedOtherRecipes(savedOtherRecipes.map((r) => (r.id === editingId ? payload : r)));
        showToast('Чужий рецепт оновлено ✓');
      } else {
        persistSavedOtherRecipes([payload, ...savedOtherRecipes]);
        setActiveTab('saved');
        showToast('Збережено в «Чужі» ✓');
      }
    } else if (editingId) {
      persistUserRecipes(userRecipes.map((r) => (r.id === editingId ? payload : r)));
      showToast('Рецепт оновлено ✓');
    } else {
      persistUserRecipes([payload, ...userRecipes]);
      setActiveTab('user');
      showToast('Рецепт збережено в «Мої рецепти» ✓');
    }
    playAppSound('success');
    setIsEditorOpen(false);
  };

  const unlockedOfficialRecipes = localizedOfficialRecipes.filter((r) =>
    unlockedIds.includes(r.id)
  );
  const baseRecipes =
    activeTab === 'official'
      ? localizedOfficialRecipes
      : activeTab === 'unlocked'
        ? unlockedOfficialRecipes
        : activeTab === 'saved'
          ? savedOtherRecipes
          : userRecipes;
  const displayedRecipes = baseRecipes.filter((r) => {
    if (
      (activeTab === 'official' || activeTab === 'unlocked') &&
      selectedCategory !== 'Усі' &&
      r.category !== selectedCategory
    ) {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = `${r.title} ${r.teaser} ${r.category || ''} ${r.tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const unlockedCategories = RECIPE_CATEGORIES.filter(
    (cat) => cat === 'Усі' || unlockedOfficialRecipes.some((r) => r.category === cat)
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[55] mx-auto flex max-w-[430px] flex-col bg-transparent text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-12 h-60 w-60 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header
        className={`relative z-10 flex shrink-0 items-center justify-between gap-3 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)] transition-opacity duration-150 ${
          viewingRecipe || isEditorOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Назад"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90 hover:bg-white/[0.12] active:scale-95"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <h1 className="truncate text-[1.28rem] font-black tracking-tight text-white">
            Книга Рецептів
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[0.72rem] font-black text-amber-300">
          <AppIcon id="shop" size="xs" className="!rounded-full" />
          {timeBalance}
        </div>
      </header>

      {/* Centered Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="fixed left-1/2 top-1/2 z-[95] w-[88%] max-w-[340px] -translate-x-1/2 -translate-y-1/2 space-y-2.5 rounded-2xl border border-purple-300/60 bg-[#180a33]/96 px-4 py-3.5 text-center text-[0.8rem] font-bold text-purple-100 shadow-[0_14px_40px_rgba(0,0,0,0.88)] backdrop-blur-xl"
          >
            <p>{toast.text}</p>
            {toast.showEarnBtn && onJumpToEarn && (
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  onJumpToEarn();
                }}
                className="cursor-pointer rounded-full border border-amber-400/60 bg-amber-500/20 px-3.5 py-1.5 text-[0.74rem] font-extrabold text-amber-200 hover:bg-amber-500/30"
              >
                ⚡ Перейти до завдань / таймера
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unified Scroll Area: Top Controls + Recipes Grid */}
      <div
        ref={scrollContainerRef}
        onScroll={(e) => setShowScrollTop(e.currentTarget.scrollTop > 260)}
        className={`relative z-10 flex-1 overflow-y-auto px-4 pb-32 pt-3 transition-opacity duration-150 ${
          viewingRecipe || isEditorOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
      {/* Tabs + Add CTA */}
      <div className="space-y-2.5 pb-3">
        <div className="grid grid-cols-4 gap-1 rounded-2xl border border-white/10 bg-black/40 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('official');
              setSelectedCategory('Усі');
              setVisibleCount(20);
            }}
            className={`cursor-pointer rounded-xl py-2 text-[0.66rem] font-extrabold transition-all ${
              activeTab === 'official'
                ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_14px_rgba(139,92,246,0.4)]'
                : 'text-white/55 hover:text-white'
            }`}
          >
            Усі ({OFFICIAL_RECIPES.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('unlocked');
              setSelectedCategory('Усі');
              setVisibleCount(20);
            }}
            className={`cursor-pointer rounded-xl py-2 text-[0.66rem] font-extrabold transition-all ${
              activeTab === 'unlocked'
                ? 'border border-emerald-400/55 bg-emerald-500/25 text-emerald-100 shadow-[0_0_14px_rgba(16,185,129,0.35)]'
                : 'text-white/55 hover:text-white'
            }`}
          >
            Відкриті ({unlockedOfficialRecipes.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('user');
              setVisibleCount(20);
            }}
            className={`cursor-pointer rounded-xl py-2 text-[0.66rem] font-extrabold transition-all ${
              activeTab === 'user'
                ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_14px_rgba(139,92,246,0.4)]'
                : 'text-white/55 hover:text-white'
            }`}
          >
            Мої ({userRecipes.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('saved');
              setVisibleCount(20);
            }}
            className={`cursor-pointer rounded-xl py-2 text-[0.66rem] font-extrabold transition-all ${
              activeTab === 'saved'
                ? 'border border-sky-400/55 bg-sky-500/25 text-sky-100 shadow-[0_0_14px_rgba(56,189,248,0.35)]'
                : 'text-white/55 hover:text-white'
            }`}
          >
            Чужі ({savedOtherRecipes.length})
          </button>
        </div>

        {activeTab !== 'saved' && (
          <button
            type="button"
            onClick={() => openCreateEditor('user')}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-purple-300/45 bg-purple-600/20 py-2.5 text-[0.78rem] font-extrabold text-purple-100 transition hover:bg-purple-600/30 active:scale-[0.99]"
          >
            <span>+</span>
            <span>Додати свій рецепт</span>
          </button>
        )}

        {/* Search + Category Filters */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 rounded-2xl border border-white/12 bg-black/45 px-3 py-2 focus-within:border-purple-400/60">
            <span className="text-xs text-white/45">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(20);
              }}
              placeholder="Пошук рецепту (напр. рамен, паста, лосось)..."
              className="w-full bg-transparent text-[0.78rem] text-white placeholder:text-white/35 focus:outline-none"
            />
          </div>

          {(activeTab === 'official' || activeTab === 'unlocked') && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(activeTab === 'unlocked' ? unlockedCategories : RECIPE_CATEGORIES).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setVisibleCount(20);
                  }}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 text-[0.68rem] font-bold transition-all ${
                    selectedCategory === cat
                      ? 'border-purple-300/70 bg-purple-600/40 text-white'
                      : 'border-white/10 bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recipes Grid */}
      <div>
        {displayedRecipes.length === 0 ? (
          <div className="tc-card mt-4 space-y-3 p-6 text-center">
            <img
              src={getMascotSrc('coffee', appLang)}
              alt="Mascot"
              className="mx-auto h-24 w-24 rounded-2xl border border-purple-400/35 object-cover shadow-[0_0_22px_rgba(139,92,246,0.3)]"
            />
            <p className="text-[0.9rem] font-extrabold text-white">
              Твоя кулінарна книга поки порожня
            </p>
            <p className="text-[0.76rem] text-white/55">
              Додай свій перший рецепт із фото та інгредієнтами — або розблокуй перевірені страви в
              магазині проєкту за `$TIME`.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {displayedRecipes.slice(0, visibleCount).map((recipe) => {
              const unlocked = isRecipeUnlocked(recipe);
              return (
                <div
                  key={recipe.id}
                  onClick={() => setViewingRecipe(recipe)}
                  className="tc-card cursor-pointer overflow-hidden border-white/12 bg-[#120824]/90 transition hover:border-purple-400/45"
                >
                  {/* Cover */}
                  <div
                    className={`relative flex h-32 w-full items-center justify-center overflow-hidden bg-gradient-to-br ${recipe.gradient}`}
                  >
                    {recipe.image ? (
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-5xl drop-shadow-[0_6px_18px_rgba(0,0,0,0.6)]">
                        {recipe.emoji}
                      </span>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120824] via-transparent to-black/30" />

                    {/* Source badge */}
                    <span
                      className={`absolute left-2.5 top-2.5 rounded-full border px-2.5 py-0.5 text-[0.62rem] font-extrabold backdrop-blur-md ${
                        recipe.source === 'official'
                          ? 'border-purple-300/45 bg-purple-950/75 text-purple-100'
                          : 'border-emerald-300/45 bg-emerald-950/75 text-emerald-100'
                      }`}
                    >
                      {recipe.source === 'official' ? 'Від проєкту' : 'Мій рецепт'}
                    </span>

                    {/* Status badge */}
                    {recipe.source === 'official' && (
                      <span
                        className={`absolute right-2.5 top-2.5 rounded-full border px-2.5 py-0.5 font-mono text-[0.64rem] font-black backdrop-blur-md ${
                          unlocked
                            ? 'border-emerald-400/55 bg-emerald-500/25 text-emerald-200'
                            : 'border-amber-400/55 bg-black/65 text-amber-300'
                        }`}
                      >
                        {unlocked ? '✓ Відкрито' : `🔒 ${recipe.priceTime} $TIME`}
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="space-y-2.5 p-3.5">
                    <div>
                      <h3 className="text-[0.94rem] font-extrabold leading-snug text-white">
                        {recipe.title}
                      </h3>
                      {recipe.teaser && (
                        <p className="mt-1 line-clamp-2 text-[0.74rem] text-white/60">
                          {recipe.teaser}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[0.66rem] font-bold">
                      <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-white/80">
                        ⏱ {recipe.prepTimeMinutes} хв
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-white/80">
                        🍽️ {recipe.servings} порц.
                      </span>
                      {recipe.tags.map((tg) => (
                        <span
                          key={tg}
                          className="rounded-full border border-purple-400/25 bg-purple-500/12 px-2.5 py-0.5 text-purple-200"
                        >
                          {tg}
                        </span>
                      ))}
                    </div>

                    {/* Action Row */}
                    <div className="flex items-center gap-2 pt-1">
                      {recipe.source === 'official' && !unlocked ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnlockRecipe(recipe);
                          }}
                          className="flex-1 cursor-pointer rounded-xl border border-amber-400/55 bg-amber-500/20 py-2 font-mono text-[0.74rem] font-black text-amber-200 hover:bg-amber-500/30"
                        >
                          🔒 Розблокувати за {recipe.priceTime} $TIME
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingRecipe(recipe);
                          }}
                          className="flex-1 cursor-pointer rounded-xl border border-purple-300/45 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 py-2 text-[0.74rem] font-extrabold text-white"
                        >
                          📖 Читати рецепт
                        </button>
                      )}

                      {recipe.source === 'user' && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              shareRecipeToFeed({
                                title: recipe.title,
                                prepTimeMinutes: recipe.prepTimeMinutes,
                                servings: recipe.servings,
                                image: recipe.image,
                                ingredients: recipe.ingredients,
                                instructions: recipe.instructions
                              });
                              playAppSound('success');
                              triggerHaptic('success');
                              showToast(`Рецепт «${recipe.title}» опубліковано у Стрічці ✓`);
                            }}
                            title="Поділитись у Стрічці"
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 hover:text-white"
                          >
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <circle cx="18" cy="5" r="3" />
                              <circle cx="6" cy="12" r="3" />
                              <circle cx="18" cy="19" r="3" />
                              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditEditor(recipe);
                            }}
                            title="Редагувати"
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-sm text-white/80 hover:text-white"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteRecipe(recipe);
                            }}
                            title="Видалити"
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/10 text-sm text-rose-300 hover:bg-rose-500/20"
                          >
                            🗑
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {displayedRecipes.length > visibleCount && (
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 20)}
                className="w-full cursor-pointer rounded-2xl border border-purple-400/40 bg-purple-500/15 py-3 text-[0.78rem] font-extrabold text-purple-100 hover:bg-purple-500/25"
              >
                Показати ще ({Math.min(20, displayedRecipes.length - visibleCount)} з{' '}
                {displayedRecipes.length - visibleCount})
              </button>
            )}
          </div>
        )}
      </div>
      </div>

      {/* Floating Scroll-to-Top Button */}
      <AnimatePresence>
        {showScrollTop && !viewingRecipe && !isEditorOpen && (
          <div className="pointer-events-none fixed bottom-24 left-1/2 z-40 flex w-full max-w-[412px] -translate-x-1/2 justify-end px-4">
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 12 }}
              transition={{ duration: 0.18 }}
              onClick={() =>
                scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
              }
              aria-label="Повернутись нагору"
              className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#120b24]/75 text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-colors hover:border-purple-400/45 hover:bg-[#1a1033]/85 active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="18 15 12 9 6 15" />
              </svg>
            </motion.button>
          </div>
        )}
      </AnimatePresence>

      {/* Recipe Detail Modal */}
      <AnimatePresence>
        {viewingRecipe && (
          <div
            className="fixed inset-0 z-[75] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
          >
            <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <button
                type="button"
                onClick={() => setViewingRecipe(null)}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span className="truncate text-[0.92rem] font-extrabold text-white">
                {viewingRecipe.title}
              </span>
              <span className="w-9" />
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-32 pt-4">
              {/* Cover */}
              <div
                className={`relative flex h-44 w-full items-center justify-center overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br ${viewingRecipe.gradient}`}
              >
                {viewingRecipe.image ? (
                  <img
                    src={viewingRecipe.image}
                    alt={viewingRecipe.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-6xl">{viewingRecipe.emoji}</span>
                )}
              </div>

              <div>
                <h2 className="text-[1.12rem] font-extrabold text-white">{viewingRecipe.title}</h2>
                {viewingRecipe.teaser && (
                  <p className="mt-1 text-[0.8rem] text-white/65">{viewingRecipe.teaser}</p>
                )}
                <div className="mt-2.5 flex flex-wrap gap-1.5 text-[0.7rem] font-bold">
                  <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-white/85">
                    ⏱ {viewingRecipe.prepTimeMinutes} хв
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-white/85">
                    🍽️ {viewingRecipe.servings} порц.
                  </span>
                </div>
              </div>

              {/* Locked vs Unlocked Content */}
              {!isRecipeUnlocked(viewingRecipe) ? (
                <div className="relative overflow-hidden rounded-3xl border border-amber-400/35 bg-[#120824] p-5">
                  {/* Blurred preview */}
                  <div className="pointer-events-none select-none space-y-2 opacity-40 blur-[6px]">
                    <p className="text-sm font-bold text-white">Інгредієнти:</p>
                    {viewingRecipe.ingredients.slice(0, 4).map((ing, i) => (
                      <p key={i} className="text-xs text-white/70">
                        • {ing.name} — {ing.amount}
                      </p>
                    ))}
                    <p className="pt-2 text-sm font-bold text-white">Покроковий рецепт:</p>
                    <p className="text-xs text-white/70">{viewingRecipe.instructions}</p>
                  </div>

                  {/* Lock Overlay */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 p-5 text-center backdrop-blur-[2px]">
                    <span className="text-3xl">🔒</span>
                    <p className="text-[0.86rem] font-extrabold text-white">
                      Розблокуй цей рецепт назавжди за{' '}
                      <span className="font-mono text-amber-300">
                        {viewingRecipe.priceTime} $TIME
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleUnlockRecipe(viewingRecipe)}
                      className="cursor-pointer rounded-full border border-amber-400/70 bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 font-mono text-[0.8rem] font-black text-black shadow-lg"
                    >
                      🔓 Розблокувати ({viewingRecipe.priceTime} $TIME)
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Ingredients */}
                  <div className="tc-card space-y-2.5 p-4">
                    <h3 className="text-[0.74rem] font-extrabold uppercase tracking-wider text-purple-300">
                      🛒 Інгредієнти
                    </h3>
                    <div className="divide-y divide-white/8">
                      {viewingRecipe.ingredients.map((ing, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between py-2 text-[0.82rem]"
                        >
                          <span className="font-semibold text-white/90">{ing.name}</span>
                          <span className="font-mono font-bold text-purple-200">{ing.amount}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="tc-card space-y-2 p-4">
                    <h3 className="text-[0.74rem] font-extrabold uppercase tracking-wider text-purple-300">
                      👨‍🍳 Покроковий рецепт
                    </h3>
                    <p className="whitespace-pre-line text-[0.84rem] leading-relaxed text-white/85">
                      {viewingRecipe.instructions || 'Інструкцію ще не додано.'}
                    </p>
                  </div>

                  {/* Schedule Cooking Date & Time */}
                  <div className="tc-card space-y-3 border border-purple-400/25 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[0.74rem] font-extrabold uppercase tracking-wider text-purple-300">
                        📅 {isUk ? 'Запланувати приготування' : 'Schedule Cooking'}
                      </h3>
                      {recipeSchedules[viewingRecipe.id] && (
                        <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[0.65rem] font-extrabold text-emerald-300">
                          ✓ {recipeSchedules[viewingRecipe.id].dateKey.slice(5).split('-').reverse().join('.')} ·{' '}
                          {recipeSchedules[viewingRecipe.id].time}
                        </span>
                      )}
                    </div>

                    {/* Quick Day Pills */}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCookDate(getLocalDateKey(0))}
                        className={`flex-1 cursor-pointer rounded-xl border py-1.5 text-[0.72rem] font-bold transition-colors ${
                          cookDate === getLocalDateKey(0)
                            ? 'border-purple-400/60 bg-purple-500/25 text-white'
                            : 'border-white/10 bg-white/[0.04] text-white/65 hover:text-white'
                        }`}
                      >
                        {isUk ? 'Сьогодні' : 'Today'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCookDate(getLocalDateKey(1))}
                        className={`flex-1 cursor-pointer rounded-xl border py-1.5 text-[0.72rem] font-bold transition-colors ${
                          cookDate === getLocalDateKey(1)
                            ? 'border-purple-400/60 bg-purple-500/25 text-white'
                            : 'border-white/10 bg-white/[0.04] text-white/65 hover:text-white'
                        }`}
                      >
                        {isUk ? 'Завтра' : 'Tomorrow'}
                      </button>
                    </div>

                    {/* Date & Time Inputs */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <span className="block px-0.5 text-[0.66rem] font-bold uppercase tracking-wider text-white/50">
                          {isUk ? 'День' : 'Date'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsCookCalendarOpen((v) => !v)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-[0.8rem] font-bold text-white transition-colors ${
                            isCookCalendarOpen
                              ? 'border-purple-400/70 bg-purple-500/20'
                              : 'border-white/12 bg-white/[0.05] hover:border-purple-400/50'
                          }`}
                        >
                          <span>{cookDate.split('-').reverse().join('.')}</span>
                          <span className="text-[0.75rem] opacity-80">📅</span>
                        </button>
                      </div>
                      <label className="space-y-1">
                        <span className="block px-0.5 text-[0.66rem] font-bold uppercase tracking-wider text-white/50">
                          {isUk ? 'Час' : 'Time'}
                        </span>
                        <input
                          type="time"
                          value={cookTime}
                          onChange={(e) => setCookTime(e.target.value)}
                          style={{ colorScheme: 'dark' }}
                          className="w-full rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2 text-[0.8rem] font-bold text-white focus:border-purple-400/60 focus:outline-none"
                        />
                      </label>
                    </div>

                    {/* Custom Dark-Purple Month Calendar */}
                    <AnimatePresence>
                      {isCookCalendarOpen && (() => {
                        const base = new Date();
                        const viewDate = new Date(base.getFullYear(), base.getMonth() + calMonthOffset, 1);
                        const year = viewDate.getFullYear();
                        const month = viewDate.getMonth();
                        const firstWeekday = (viewDate.getDay() + 6) % 7; // Monday = 0
                        const daysInMonth = new Date(year, month + 1, 0).getDate();
                        const monthLabel = viewDate.toLocaleDateString(isUk ? 'uk-UA' : 'en-US', {
                          month: 'long',
                          year: 'numeric'
                        });
                        const weekdays = isUk
                          ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд']
                          : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
                        const todayKey = getLocalDateKey(0);
                        return (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden rounded-2xl border border-purple-400/30 bg-[#120824]/90 p-3"
                          >
                            <div className="mb-2.5 flex items-center justify-between">
                              <button
                                type="button"
                                onClick={() => setCalMonthOffset((o) => o - 1)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-xs font-bold text-white/80 hover:border-purple-400/50"
                              >
                                ‹
                              </button>
                              <span className="text-[0.78rem] font-extrabold capitalize text-white">
                                {monthLabel}
                              </span>
                              <button
                                type="button"
                                onClick={() => setCalMonthOffset((o) => o + 1)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-xs font-bold text-white/80 hover:border-purple-400/50"
                              >
                                ›
                              </button>
                            </div>
                            <div className="mb-1 grid grid-cols-7 text-center text-[0.62rem] font-bold text-white/45">
                              {weekdays.map((wd) => (
                                <span key={wd}>{wd}</span>
                              ))}
                            </div>
                            <div className="grid grid-cols-7 gap-1">
                              {Array.from({ length: firstWeekday }).map((_, i) => (
                                <span key={`empty-${i}`} />
                              ))}
                              {Array.from({ length: daysInMonth }).map((_, idx) => {
                                const dayNum = idx + 1;
                                const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                                const selected = cookDate === key;
                                const isToday = todayKey === key;
                                return (
                                  <button
                                    key={key}
                                    type="button"
                                    onClick={() => {
                                      setCookDate(key);
                                      setIsCookCalendarOpen(false);
                                    }}
                                    className={`relative flex h-8 cursor-pointer items-center justify-center rounded-xl text-[0.74rem] font-bold transition-all ${
                                      selected
                                        ? 'border border-purple-300/60 bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] text-white shadow-[0_0_14px_rgba(139,92,246,0.55)]'
                                        : isToday
                                          ? 'border border-purple-400/45 bg-purple-500/15 text-purple-200'
                                          : 'text-white/75 hover:bg-white/[0.08] hover:text-white'
                                    }`}
                                  >
                                    {dayNum}
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        );
                      })()}
                    </AnimatePresence>

                    <button
                      type="button"
                      onClick={() => {
                        if (!cookDate || !cookTime) return;
                        const next = {
                          ...recipeSchedules,
                          [viewingRecipe.id]: { dateKey: cookDate, time: cookTime }
                        };
                        setRecipeSchedules(next);
                        try {
                          localStorage.setItem(RECIPE_SCHEDULES_KEY, JSON.stringify(next));
                        } catch {
                          // ignore
                        }
                        onAddToSchedule?.({
                          dateKey: cookDate,
                          title: `${isUk ? '🍳 Приготувати:' : '🍳 Cook:'} ${viewingRecipe.title}`,
                          startTime: cookTime,
                          durationMin: Math.max(15, viewingRecipe.prepTimeMinutes || 30)
                        });
                        setJustScheduledId(viewingRecipe.id);
                        window.setTimeout(() => {
                          setJustScheduledId((cur) => (cur === viewingRecipe.id ? null : cur));
                        }, 2400);
                      }}
                      className="w-full cursor-pointer rounded-2xl border border-purple-400/50 bg-purple-500/20 py-2.5 text-[0.8rem] font-extrabold text-purple-100 transition-colors hover:bg-purple-500/30"
                    >
                      {justScheduledId === viewingRecipe.id
                        ? isUk
                          ? '✓ Зафіксовано в розкладі!'
                          : '✓ Added to Schedule!'
                        : isUk
                          ? '📌 Зафіксувати день і час у розкладі'
                          : '📌 Save Day & Time to Schedule'}
                    </button>
                  </div>

                  {/* Integration with Cook vs Buy */}
                  {onOpenCookVsBuy && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenCookVsBuy({
                          title: viewingRecipe.title,
                          image: viewingRecipe.image,
                          prepTimeMinutes: viewingRecipe.prepTimeMinutes,
                          servings: viewingRecipe.servings,
                          ingredients: viewingRecipe.ingredients,
                          instructions: viewingRecipe.instructions
                        });
                      }}
                      className="w-full cursor-pointer rounded-2xl border border-emerald-400/50 bg-emerald-500/15 py-3 text-[0.8rem] font-extrabold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      🍳 Порахувати вигоду (Готувати vs Купити)
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Create / Edit Custom Recipe Modal */}
      <AnimatePresence>
        {isEditorOpen && (
          <div className="fixed inset-0 z-[80] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white">
            <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90"
              >
                ✕
              </button>
              <h2 className="text-[0.98rem] font-extrabold text-white">
                {editingId ? 'Редагувати рецепт' : 'Новий рецепт'}
              </h2>
              <span className="w-9" />
            </header>

            <div className="flex-1 space-y-3.5 overflow-y-auto px-4 pb-32 pt-4">
              {/* Photo Upload */}
              <div className="tc-card space-y-2.5 p-3.5">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
                  Фото страви
                </p>
                {formImage && (
                  <div className="relative h-36 w-full overflow-hidden rounded-2xl border border-purple-400/35">
                    <img src={formImage} alt="Прев'ю" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setFormImage(undefined)}
                      className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/75 text-xs text-white"
                    >
                      ✕
                    </button>
                  </div>
                )}
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    handlePickPhoto(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => {
                    handlePickPhoto(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="cursor-pointer rounded-xl border border-white/12 bg-white/[0.05] py-2 text-[0.76rem] font-bold text-white/85"
                  >
                    📎 Галерея
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="cursor-pointer rounded-xl border border-emerald-400/35 bg-emerald-500/12 py-2 text-[0.76rem] font-bold text-emerald-200"
                  >
                    📷 Зробити фото
                  </button>
                </div>
              </div>

              {/* Title + Time + Servings */}
              <div className="tc-card space-y-3 p-3.5">
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Назва страви..."
                  className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2.5 text-[0.86rem] font-bold text-white placeholder:text-white/35 outline-none focus:border-purple-400/60"
                />
                {editorTarget === 'saved' && (
                  <input
                    type="text"
                    value={formSourceUrl}
                    onChange={(e) => setFormSourceUrl(e.target.value)}
                    placeholder="Автор або посилання (TikTok, YouTube, сайт)..."
                    className="w-full rounded-xl border border-sky-400/25 bg-black/45 px-3 py-2 text-[0.78rem] text-sky-100 placeholder:text-white/35 outline-none focus:border-sky-400/60"
                  />
                )}
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="text-[0.66rem] font-bold text-white/55">Час (хв)</span>
                    <input
                      type="number"
                      min={1}
                      value={formPrepMin}
                      onChange={(e) => setFormPrepMin(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2 font-mono text-[0.84rem] text-white outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[0.66rem] font-bold text-white/55">Порцій</span>
                    <input
                      type="number"
                      min={1}
                      value={formServings}
                      onChange={(e) => setFormServings(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2 font-mono text-[0.84rem] text-white outline-none"
                    />
                  </label>
                </div>
              </div>

              {/* Dynamic Ingredients */}
              <div className="tc-card space-y-2.5 p-3.5">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
                  Інгредієнти
                </p>
                {formIngredients.map((ing, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={ing.name}
                      onChange={(e) =>
                        setFormIngredients((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row))
                        )
                      }
                      placeholder="Назва (напр. Борошно)"
                      className="min-w-0 flex-1 rounded-xl border border-white/12 bg-black/45 px-2.5 py-2 text-[0.78rem] text-white placeholder:text-white/35 outline-none"
                    />
                    <input
                      type="text"
                      value={ing.amount}
                      onChange={(e) =>
                        setFormIngredients((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, amount: e.target.value } : row
                          )
                        )
                      }
                      placeholder="200 г"
                      className="w-24 rounded-xl border border-white/12 bg-black/45 px-2.5 py-2 text-[0.78rem] text-white placeholder:text-white/35 outline-none"
                    />
                    {formIngredients.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormIngredients((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-xs text-white/60 hover:text-rose-300"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setFormIngredients((prev) => [...prev, { name: '', amount: '' }])
                  }
                  className="w-full cursor-pointer rounded-xl border border-dashed border-purple-400/45 bg-purple-500/12 py-2 text-[0.74rem] font-bold text-purple-200"
                >
                  + Додати інгредієнт
                </button>
              </div>

              {/* Instructions */}
              <div className="tc-card space-y-2 p-3.5">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
                  Покроковий рецепт
                </p>
                <textarea
                  rows={5}
                  value={formInstructions}
                  onChange={(e) => setFormInstructions(e.target.value)}
                  placeholder="1. Змішати інгредієнти...\n2. Обсмажити 5 хвилин..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-black/45 p-3 text-[0.82rem] leading-relaxed text-white placeholder:text-white/35 outline-none focus:border-purple-400/60"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveUserRecipe}
                className="tc-btn-primary py-3.5 text-[0.82rem]"
              >
                💾 Зберегти рецепт
              </button>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {confirmDeleteRecipe && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setConfirmDeleteRecipe(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-[330px] space-y-4 border-rose-400/35 bg-[#120724] p-5 text-center"
            >
              <p className="text-[0.95rem] font-extrabold text-white">Видалити рецепт?</p>
              <p className="text-[0.78rem] text-white/65">
                Ти дійсно хочеш видалити «{confirmDeleteRecipe.title}»?
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteRecipe(null)}
                  className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/80"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (savedOtherRecipes.some((r) => r.id === confirmDeleteRecipe.id)) {
                      persistSavedOtherRecipes(
                        savedOtherRecipes.filter((r) => r.id !== confirmDeleteRecipe.id)
                      );
                    } else {
                      persistUserRecipes(userRecipes.filter((r) => r.id !== confirmDeleteRecipe.id));
                    }
                    setConfirmDeleteRecipe(null);
                  }}
                  className="cursor-pointer rounded-full border border-rose-400/60 bg-rose-500/25 py-2.5 text-[0.78rem] font-extrabold text-rose-200"
                >
                  Видалити
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
