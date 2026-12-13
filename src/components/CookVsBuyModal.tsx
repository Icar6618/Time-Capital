import { useEffect, useMemo, useState } from 'react';
import { UnifiedModalHeader } from './UnifiedModalHeader';
import { motion } from 'framer-motion';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import type { RecipeCookVsBuyPayload } from './RecipeVaultModal';

interface CookVsBuyModalProps {
  onClose: () => void;
  onDishSaved?: () => void;
  initialRecipe?: RecipeCookVsBuyPayload | null;
  onOpenCreateRecipe?: () => void;
}

interface StoredUserVaultRecipe {
  id: string;
  title: string;
  image?: string;
  prepTimeMinutes: number;
  servings: number;
  ingredients: { name: string; amount: string }[];
  instructions?: string;
}

const USER_RECIPES_STORAGE_KEY = 'tc3_user_recipes_v1';

function loadUserVaultRecipes(): StoredUserVaultRecipe[] {
  try {
    const raw = localStorage.getItem(USER_RECIPES_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredUserVaultRecipe[]) : [];
  } catch {
    return [];
  }
}

export interface DishIngredient {
  id: string;
  name: string;
  amount: string;
  cost: number;
}

export interface StoreOption {
  id: string;
  storeName: string;
  totalCost: number;
  yield: number;
  timeMinutes: number;
}

export interface SavedDish {
  id: string;
  title: string;
  image: string;
  recipe: string;
  createdAt: string;
  homemade: {
    yield: number;
    timeMinutes: number;
    ingredients: DishIngredient[];
  };
  storeBought: {
    totalCost: number;
    yield: number;
    timeMinutes: number;
    options?: StoreOption[];
  };
}

const STORAGE_KEY = 'tc3_cook_vs_buy_v1';

const fmtMoney = (n: number, sym: string) =>
  `${Math.abs(n).toLocaleString('uk-UA', { maximumFractionDigits: 2, minimumFractionDigits: 0 })} ${sym}`;

function loadDishes(): SavedDish[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedDish[]) : [];
  } catch {
    return [];
  }
}

function saveDishes(list: SavedDish[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

function computeDishMetrics(
  ingredients: DishIngredient[],
  cookYield: number,
  cookTimeMinutes: number,
  buyTotalCost: number,
  buyYield: number,
  buyTimeMinutes: number
) {
  const cIng = ingredients.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
  const nCook = Math.max(0.01, Number(cookYield) || 1);
  const nBuy = Math.max(0.01, Number(buyYield) || 1);
  const cBuy = Math.max(0, Number(buyTotalCost) || 0);
  const tCook = Math.max(0, Number(cookTimeMinutes) || 0);
  const tBuy = Math.max(0, Number(buyTimeMinutes) || 0);

  const pCook = cIng / nCook;
  const pBuy = cBuy / nBuy;
  const deltaP = pBuy - pCook;
  const sTotal = pBuy * nCook - cIng;
  const ePct = pBuy > 0 ? ((pBuy - pCook) / pBuy) * 100 : 0;
  const deltaT = tCook - tBuy;
  const roiHour = sTotal > 0 && deltaT > 0 ? sTotal / (deltaT / 60) : null;

  return { cIng, pCook, pBuy, deltaP, sTotal, ePct, deltaT, roiHour, tCook };
}

export function CookVsBuyModal({ onClose, onDishSaved, initialRecipe, onOpenCreateRecipe }: CookVsBuyModalProps) {
  const [currency, setCurrency] = useState<'₴' | '$' | '€'>('₴');
  const [savedDishes, setSavedDishes] = useState<SavedDish[]>(() => loadDishes());
  const [editingId, setEditingId] = useState<string | null>(null);

  // Dish header
  const [dishName, setDishName] = useState('Сирники домашні');
  const [dishImage, setDishImage] = useState('');
  const [recipeText, setRecipeText] = useState('');

  // Column A — Homemade
  const [ingredients, setIngredients] = useState<DishIngredient[]>([
    { id: 'ing-1', name: 'Сир кисломолочний', amount: '400 г', cost: 75 },
    { id: 'ing-2', name: 'Яйця + борошно + цукор', amount: '1 порція', cost: 25 }
  ]);
  const [cookYield, setCookYield] = useState<number>(10);
  const [cookTimeMinutes, setCookTimeMinutes] = useState<number>(35);

  // Column B — Store / Delivery (supports multiple stores for direct comparison!)
  const [storeOptions, setStoreOptions] = useState<StoreOption[]>([
    { id: 'store-1', storeName: 'Магазин 1', totalCost: 145, yield: 6, timeMinutes: 10 }
  ]);

  const bestStore = useMemo(() => {
    const valid = storeOptions.length > 0 ? storeOptions : [{ id: 's', storeName: 'Магазин', totalCost: 0, yield: 1, timeMinutes: 0 }];
    return valid.reduce((best, curr) => {
      const pBest = best.totalCost / Math.max(0.01, best.yield || 1);
      const pCurr = curr.totalCost / Math.max(0.01, curr.yield || 1);
      return pCurr < pBest ? curr : best;
    }, valid[0]);
  }, [storeOptions]);

  const buyTotalCost = bestStore.totalCost;
  const buyYield = bestStore.yield;
  const buyTimeMinutes = bestStore.timeMinutes;

  const [toast, setToast] = useState<string | null>(null);
  const [confirmDeleteDish, setConfirmDeleteDish] = useState<SavedDish | null>(null);
  const [userVaultRecipes, setUserVaultRecipes] = useState<StoredUserVaultRecipe[]>([]);
  const [userRecipeSearch, setUserRecipeSearch] = useState('');
  const [isUserRecipePickerOpen, setIsUserRecipePickerOpen] = useState(false);
  const [isEmptyRecipesPromptOpen, setIsEmptyRecipesPromptOpen] = useState(false);
  const [savedDishesSearch, setSavedDishesSearch] = useState('');
  const [isSavedDishesModalOpen, setIsSavedDishesModalOpen] = useState(false);

  const filteredSavedDishes = useMemo(() => {
    const q = savedDishesSearch.trim().toLowerCase();
    if (!q) return savedDishes;
    return savedDishes.filter((dish) => {
      const inTitle = dish.title.toLowerCase().includes(q);
      const inIngredients = (dish.homemade?.ingredients || []).some((ing) =>
        ing.name.toLowerCase().includes(q)
      );
      return inTitle || inIngredients;
    });
  }, [savedDishes, savedDishesSearch]);

  const filteredUserVaultRecipes = useMemo(() => {
    const q = userRecipeSearch.trim().toLowerCase();
    if (!q) return userVaultRecipes;
    return userVaultRecipes.filter((rec) => {
      const inTitle = rec.title.toLowerCase().includes(q);
      const inIngredients = (rec.ingredients || []).some((ing) =>
        ing.name.toLowerCase().includes(q)
      );
      return inTitle || inIngredients;
    });
  }, [userVaultRecipes, userRecipeSearch]);

  const handleOpenMyRecipes = () => {
    triggerHaptic('light');
    const list = loadUserVaultRecipes();
    setUserVaultRecipes(list);
    setUserRecipeSearch('');
    if (list.length === 0) {
      setIsEmptyRecipesPromptOpen(true);
    } else {
      setIsUserRecipePickerOpen(true);
    }
  };

  const applyUserVaultRecipe = (recipe: StoredUserVaultRecipe) => {
    triggerHaptic('medium');
    playAppSound('tap');
    setEditingId(null);
    setDishName(recipe.title);
    setDishImage(recipe.image || '');
    setRecipeText(recipe.instructions || '');
    setCookYield(Math.max(1, recipe.servings || 1));
    setCookTimeMinutes(Math.max(1, recipe.prepTimeMinutes || 20));
    if (Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0) {
      setIngredients(
        recipe.ingredients.map((ing, idx) => ({
          id: `rv-user-${idx}-${Date.now()}`,
          name: ing.name,
          amount: ing.amount,
          cost: 0
        }))
      );
    }
    setIsUserRecipePickerOpen(false);
    setToast(`Рецепт «${recipe.title}» завантажено`);
    window.setTimeout(() => setToast(null), 2200);
  };

  useEffect(() => {
    if (!initialRecipe) return;
    setEditingId(null);
    setDishName(initialRecipe.title);
    setDishImage(initialRecipe.image || '');
    setRecipeText(initialRecipe.instructions || '');
    setCookYield(Math.max(1, initialRecipe.servings || 1));
    setCookTimeMinutes(Math.max(1, initialRecipe.prepTimeMinutes || 20));
    if (initialRecipe.ingredients.length > 0) {
      setIngredients(
        initialRecipe.ingredients.map((ing, idx) => ({
          id: `rv-ing-${idx}-${Date.now()}`,
          name: ing.name,
          amount: ing.amount,
          cost: 0
        }))
      );
    }
  }, [initialRecipe]);

  const metrics = useMemo(
    () =>
      computeDishMetrics(
        ingredients,
        cookYield,
        cookTimeMinutes,
        buyTotalCost,
        buyYield,
        buyTimeMinutes
      ),
    [ingredients, cookYield, cookTimeMinutes, buyTotalCost, buyYield, buyTimeMinutes]
  );

  const resetForm = () => {
    setEditingId(null);
    setDishName('');
    setDishImage('');
    setRecipeText('');
    setIngredients([{ id: `ing-${Date.now()}`, name: '', amount: '', cost: 0 }]);
    setCookYield(1);
    setCookTimeMinutes(30);
    setStoreOptions([
      { id: `store-${Date.now()}`, storeName: 'Магазин 1', totalCost: 0, yield: 1, timeMinutes: 0 }
    ]);
  };

  const handleLoadDish = (dish: SavedDish) => {
    setEditingId(dish.id);
    setDishName(dish.title);
    setDishImage(dish.image);
    setRecipeText(dish.recipe);
    setIngredients(dish.homemade.ingredients);
    setCookYield(dish.homemade.yield);
    setCookTimeMinutes(dish.homemade.timeMinutes);
    setStoreOptions(
      dish.storeBought.options && dish.storeBought.options.length > 0
        ? dish.storeBought.options
        : [
            {
              id: 'store-1',
              storeName: 'Магазин 1',
              totalCost: dish.storeBought.totalCost,
              yield: dish.storeBought.yield,
              timeMinutes: dish.storeBought.timeMinutes
            }
          ]
    );
    playAppSound('tap');
  };

  const handleSaveDish = () => {
    const title = dishName.trim() || 'Нова страва';
    const nextDish: SavedDish = {
      id: editingId || `dish-${Date.now()}`,
      title,
      image: dishImage,
      recipe: recipeText,
      createdAt: new Date().toISOString(),
      homemade: {
        yield: Math.max(1, Number(cookYield) || 1),
        timeMinutes: Math.max(0, Number(cookTimeMinutes) || 0),
        ingredients: ingredients.map((i) => ({ ...i, cost: Number(i.cost) || 0 }))
      },
      storeBought: {
        totalCost: Math.max(0, Number(buyTotalCost) || 0),
        yield: Math.max(1, Number(buyYield) || 1),
        timeMinutes: Math.max(0, Number(buyTimeMinutes) || 0),
        options: storeOptions
      }
    };

    const updated = editingId
      ? savedDishes.map((d) => (d.id === editingId ? nextDish : d))
      : [nextDish, ...savedDishes];

    setSavedDishes(updated);
    saveDishes(updated);
    setEditingId(nextDish.id);
    onDishSaved?.();
    playAppSound('success');
    triggerHaptic('success');
    setToast('Збережено в базу страв!');
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleDeleteDish = (id: string) => {
    const updated = savedDishes.filter((d) => d.id !== id);
    setSavedDishes(updated);
    saveDishes(updated);
    if (editingId === id) setEditingId(null);
  };

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setDishImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const verdict =
    Math.abs(metrics.sTotal) < 0.01
      ? {
          type: 'equal' as const,
          badge: 'Ціна однакова',
          badgeCls: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
          cardCls: 'border-amber-400/35 bg-gradient-to-br from-amber-950/35 via-[#150d26] to-[#120920]',
          text: 'По грошах виходить 1 в 1, орієнтуйся на смак та наявність вільного часу.'
        }
      : metrics.sTotal > 0
        ? {
            type: 'cook' as const,
            badge: `Вигідніше вдома на ${Math.round(metrics.ePct)}%`,
            badgeCls: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
            cardCls: 'border-emerald-400/35 bg-gradient-to-br from-emerald-950/45 via-[#150d26] to-[#120920]',
            text: `Економія ${fmtMoney(metrics.sTotal, currency)} на партії (${fmtMoney(metrics.deltaP, currency)} за шт).${
              metrics.roiHour !== null
                ? ` Твій час на кухні окупився по ставці ${fmtMoney(metrics.roiHour, currency)} / год.`
                : ''
            }`
          }
        : {
            type: 'buy' as const,
            badge: `Дешевше купити на ${Math.abs(Math.round(metrics.ePct))}%`,
            badgeCls: 'border-rose-400/45 bg-rose-500/15 text-rose-200',
            cardCls: 'border-rose-400/35 bg-gradient-to-br from-rose-950/45 via-[#150d26] to-[#120920]',
            text: `Готувати дорожче на ${fmtMoney(metrics.sTotal, currency)}, плюс ти витрачаєш ${metrics.tCook} хв. Краще купити готове.`
          };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[130] mx-auto flex max-w-[430px] flex-col bg-transparent text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <UnifiedModalHeader
        title="Готувати vs Купити"
        onBack={onClose}
        rightSlot={
          <button
            type="button"
            onClick={() =>
              setCurrency((c) => (c === '₴' ? '$' : c === '$' ? '€' : '₴'))
            }
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] font-mono text-[0.82rem] font-black text-white/90 transition hover:bg-white/[0.12] active:scale-95"
            title="Змінити валюту"
          >
            {currency}
          </button>
        }
      />

      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-32 pt-4">
        {/* Saved Dishes Database */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[0.72rem] font-extrabold uppercase tracking-widest text-white/55">
              БАЗА ЗБЕРЕЖЕНИХ СТРАВ ({savedDishes.length})
            </h2>
            {savedDishes.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setIsSavedDishesModalOpen(true);
                }}
                className="cursor-pointer rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-[0.68rem] font-extrabold text-purple-200 transition hover:bg-purple-500/25"
              >
                Дивитись усі →
              </button>
            )}
          </div>

          {savedDishes.length === 0 ? (
            <div className="tc-card p-4 text-center text-[0.76rem] text-white/50">
              Збережи перший розрахунок — і він з’явиться тут із фото, ціною за штуку та вердиктом.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {savedDishes.slice(0, 2).map((dish) => {
                const m = computeDishMetrics(
                  dish.homemade.ingredients,
                  dish.homemade.yield,
                  dish.homemade.timeMinutes,
                  dish.storeBought.totalCost,
                  dish.storeBought.yield,
                  dish.storeBought.timeMinutes
                );
                const cookWins = m.sTotal > 0;
                return (
                  <div
                    key={dish.id}
                    className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
                  >
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteDish(dish)}
                      className="absolute right-2 top-2 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/65 text-[0.65rem] text-white/75 hover:text-rose-300"
                    >
                      ✕
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoadDish(dish)}
                      className="w-full cursor-pointer text-left"
                    >
                      <div className="flex h-24 w-full items-center justify-center bg-gradient-to-br from-purple-950/60 to-black/60">
                        {dish.image ? (
                          <img src={dish.image} alt={dish.title} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-3xl opacity-70">🍳</span>
                        )}
                      </div>
                      <div className="space-y-1 p-2.5">
                        <p className="truncate text-[0.82rem] font-extrabold text-white">
                          {dish.title}
                        </p>
                        <p className="font-mono text-[0.66rem] text-white/65">
                          🏠 {fmtMoney(m.pCook, currency)} · 🛍️ {fmtMoney(m.pBuy, currency)}
                        </p>
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[0.6rem] font-extrabold ${
                            cookWins
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {cookWins
                            ? `Вдома -${Math.round(m.ePct)}%`
                            : `Купити -${Math.abs(Math.round(m.ePct))}%`}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Dish Header: Name, Photo, Recipe Accordion */}
        <div className="tc-card space-y-3 p-3.5">
          <div className="flex items-center gap-3">
            <label className="relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] hover:border-purple-400/50">
              {dishImage ? (
                <img src={dishImage} alt={dishName} className="h-full w-full object-cover" />
              ) : (
                <span className="text-xl text-white/50">📷</span>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                  e.target.value = '';
                }}
              />
            </label>
            <div className="min-w-0 flex-1 space-y-1.5">
              <input
                type="text"
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                placeholder="Назва страви або продукту..."
                className="w-full rounded-xl border border-white/12 bg-black/35 px-3 py-2 text-[0.86rem] font-bold text-white placeholder-white/35 outline-none focus:border-purple-400/60"
              />
              <p className="text-[0.72rem] font-bold text-purple-300">
                Покроковий рецепт та нотатки
              </p>
            </div>
          </div>

          <textarea
            rows={3}
            value={recipeText}
            onChange={(e) => setRecipeText(e.target.value)}
            placeholder="Крок 1: ... Крок 2: ... Поради та нотатки..."
            className="w-full resize-none rounded-xl border border-white/12 bg-black/40 p-3 text-[0.78rem] text-white placeholder-white/35 outline-none focus:border-purple-400/60"
          />

          <button
            type="button"
            onClick={handleOpenMyRecipes}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-purple-400/30 bg-purple-500/15 py-2.5 text-[0.78rem] font-extrabold text-purple-100 transition hover:bg-purple-500/25 active:scale-[0.98]"
          >
            <span>Обрати свій рецепт</span>
          </button>
        </div>

        {/* Column A: Homemade */}
        <div className="tc-card space-y-3 p-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[0.84rem] font-extrabold text-purple-200">
              Приготувати самому
            </h2>
            <span className="font-mono text-[0.72rem] font-bold text-white/60">
              Сума: {fmtMoney(metrics.cIng, currency)}
            </span>
          </div>

          <div className="space-y-2">
            {ingredients.map((ing) => (
              <div key={ing.id} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={ing.name}
                  onChange={(e) =>
                    setIngredients((prev) =>
                      prev.map((x) => (x.id === ing.id ? { ...x, name: e.target.value } : x))
                    )
                  }
                  placeholder="Інгредієнт"
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/35 px-2.5 py-2 text-[0.76rem] text-white placeholder-white/35 outline-none"
                />
                <input
                  type="text"
                  value={ing.amount}
                  onChange={(e) =>
                    setIngredients((prev) =>
                      prev.map((x) => (x.id === ing.id ? { ...x, amount: e.target.value } : x))
                    )
                  }
                  placeholder="Вага"
                  className="w-16 rounded-xl border border-white/10 bg-black/35 px-2 py-2 text-[0.74rem] text-white/80 placeholder-white/30 outline-none"
                />
                <input
                  type="number"
                  value={ing.cost}
                  onChange={(e) =>
                    setIngredients((prev) =>
                      prev.map((x) => (x.id === ing.id ? { ...x, cost: Number(e.target.value) } : x))
                    )
                  }
                  placeholder="Ціна"
                  className="w-16 rounded-xl border border-white/10 bg-black/35 px-2 py-2 text-right font-mono text-[0.76rem] font-bold text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setIngredients((prev) =>
                      prev.length > 1 ? prev.filter((x) => x.id !== ing.id) : prev
                    )
                  }
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/[0.05] text-[0.7rem] text-white/50 hover:text-rose-300"
                >
                  ✕
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setIngredients((prev) => [
                  ...prev,
                  { id: `ing-${Date.now()}`, name: '', amount: '', cost: 0 }
                ])
              }
              className="w-full cursor-pointer rounded-xl border border-dashed border-purple-400/40 bg-purple-500/10 py-2 text-[0.74rem] font-bold text-purple-200 hover:bg-purple-500/20"
            >
              + Додати інгредієнт
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="space-y-1">
              <label className="text-[0.68rem] font-bold text-white/60">
                Вихід (шт / порцій)
              </label>
              <input
                type="number"
                min={1}
                value={cookYield}
                onChange={(e) => setCookYield(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-black/35 px-3 py-2 font-mono text-[0.84rem] font-bold text-white outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[0.68rem] font-bold text-white/60">
                Час готування (хв)
              </label>
              <input
                type="number"
                min={0}
                value={cookTimeMinutes}
                onChange={(e) => setCookTimeMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-black/35 px-3 py-2 font-mono text-[0.84rem] font-bold text-white outline-none"
              />
            </div>
          </div>
        </div>

        {/* Column B: Store / Delivery (multi-store comparison) */}
        <div className="tc-card space-y-3 p-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[0.84rem] font-extrabold text-amber-200">
              Купити готове ({storeOptions.length})
            </h2>
            {storeOptions.length > 1 && (
              <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[0.64rem] font-bold text-emerald-200">
                🏆 {bestStore.storeName || 'Найкраща ціна'}
              </span>
            )}
          </div>

          <div className="space-y-3">
            {storeOptions.map((st, idx) => {
              const unitPrice = st.totalCost / Math.max(0.01, st.yield || 1);
              const isBest = storeOptions.length > 1 && st.id === bestStore.id;
              return (
                <div
                  key={st.id}
                  className={`space-y-2 rounded-2xl border p-2.5 ${
                    isBest
                      ? 'border-emerald-400/45 bg-emerald-950/20'
                      : 'border-white/10 bg-black/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={st.storeName}
                      onChange={(e) =>
                        setStoreOptions((prev) =>
                          prev.map((x) =>
                            x.id === st.id ? { ...x, storeName: e.target.value } : x
                          )
                        )
                      }
                      placeholder={`Магазин ${idx + 1} (напр. АТБ / Сільпо)`}
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/35 px-2.5 py-1.5 text-[0.76rem] font-bold text-white placeholder-white/35 outline-none"
                    />
                    <span className="shrink-0 font-mono text-[0.68rem] font-bold text-amber-200">
                      {fmtMoney(unitPrice, currency)}/шт
                    </span>
                    {storeOptions.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setStoreOptions((prev) => prev.filter((x) => x.id !== st.id))
                        }
                        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-[0.68rem] text-white/55 hover:text-rose-300"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[0.64rem] font-bold text-white/55">
                        Чек ({currency})
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={st.totalCost}
                        onChange={(e) =>
                          setStoreOptions((prev) =>
                            prev.map((x) =>
                              x.id === st.id ? { ...x, totalCost: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-full rounded-xl border border-white/12 bg-black/35 px-2.5 py-1.5 font-mono text-[0.8rem] font-bold text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[0.64rem] font-bold text-white/55">Шт / порцій</label>
                      <input
                        type="number"
                        min={1}
                        value={st.yield}
                        onChange={(e) =>
                          setStoreOptions((prev) =>
                            prev.map((x) =>
                              x.id === st.id ? { ...x, yield: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-full rounded-xl border border-white/12 bg-black/35 px-2.5 py-1.5 font-mono text-[0.8rem] font-bold text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[0.64rem] font-bold text-white/55">Час (хв)</label>
                      <input
                        type="number"
                        min={0}
                        value={st.timeMinutes}
                        onChange={(e) =>
                          setStoreOptions((prev) =>
                            prev.map((x) =>
                              x.id === st.id
                                ? { ...x, timeMinutes: Number(e.target.value) }
                                : x
                            )
                          )
                        }
                        className="w-full rounded-xl border border-white/12 bg-black/35 px-2.5 py-1.5 font-mono text-[0.8rem] font-bold text-white outline-none"
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() =>
                setStoreOptions((prev) => [
                  ...prev,
                  {
                    id: `store-${Date.now()}`,
                    storeName: `Магазин ${prev.length + 1}`,
                    totalCost: prev[0]?.totalCost ?? 0,
                    yield: prev[0]?.yield ?? 1,
                    timeMinutes: prev[0]?.timeMinutes ?? 10
                  }
                ])
              }
              className="w-full cursor-pointer rounded-xl border border-dashed border-amber-400/40 bg-amber-500/10 py-2 text-[0.74rem] font-bold text-amber-200 hover:bg-amber-500/20"
            >
              + Додати магазин / купований продукт
            </button>
          </div>
        </div>

        {/* Save / New Action Bar */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSaveDish}
            className="flex-1 cursor-pointer rounded-2xl border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 py-3 text-[0.82rem] font-black text-white shadow-[0_0_18px_rgba(139,92,246,0.45)] active:scale-[0.98]"
          >
            💾 {editingId ? 'Оновити страву' : 'Зберегти розрахунок'}
          </button>
          <button
            type="button"
            onClick={resetForm}
            aria-label="Скинути форму"
            title="Скинути форму"
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/85 transition hover:bg-white/10 active:scale-95"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>

        {toast && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-center text-[0.76rem] font-bold text-emerald-200">
            ✓ {toast}
          </div>
        )}

        {/* Live Analytics Verdict Card */}
        <div className={`rounded-3xl border p-4 shadow-xl ${verdict.cardCls}`}>
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[0.7rem] font-extrabold ${verdict.badgeCls}`}>
              {verdict.badge}
            </span>
            {metrics.roiHour !== null && (
              <span className="font-mono text-[0.7rem] font-bold text-emerald-300">
                {fmtMoney(metrics.roiHour, currency)}/год
              </span>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-white/10 bg-black/30 p-2.5">
              <p className="text-[0.64rem] font-bold uppercase tracking-wider text-white/50">
                Вдома (за 1 шт)
              </p>
              <p className="mt-0.5 font-mono text-[1.05rem] font-black text-white">
                {fmtMoney(metrics.pCook, currency)}
              </p>
              <p className="text-[0.64rem] text-white/45">
                Разом: {fmtMoney(metrics.cIng, currency)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/30 p-2.5">
              <p className="text-[0.64rem] font-bold uppercase tracking-wider text-white/50">
                Готове (за 1 шт)
              </p>
              <p className="mt-0.5 font-mono text-[1.05rem] font-black text-white">
                {fmtMoney(metrics.pBuy, currency)}
              </p>
              <p className="text-[0.64rem] text-white/45">
                Чек: {fmtMoney(buyTotalCost, currency)}
              </p>
            </div>
          </div>

          <p className="mt-3 text-[0.76rem] leading-relaxed text-white/80">{verdict.text}</p>
        </div>
      </div>

      {/* Full Saved Dishes Modal with Search */}
      {isSavedDishesModalOpen && (
        <div
          onClick={() => setIsSavedDishesModalOpen(false)}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[84vh] max-h-[760px] w-full max-w-[460px] flex-col rounded-3xl border border-purple-400/25 bg-[#120922]/95 p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-[1.05rem] font-extrabold text-white">База збережених страв</h3>
                <p className="text-[0.72rem] text-white/50">
                  Знайдено: {filteredSavedDishes.length} з {savedDishes.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSavedDishesModalOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-xs text-white/75 hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="relative mb-3.5">
              <input
                type="text"
                value={savedDishesSearch}
                onChange={(e) => setSavedDishesSearch(e.target.value)}
                placeholder="Пошук підрахунку за назвою або інгредієнтом..."
                className="w-full rounded-2xl border border-white/15 bg-black/40 py-2.5 pl-3.5 pr-9 text-[0.82rem] text-white placeholder-white/40 outline-none focus:border-purple-400/60"
              />
              {savedDishesSearch && (
                <button
                  type="button"
                  onClick={() => setSavedDishesSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-xs text-white/50 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {filteredSavedDishes.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 p-6 text-center">
                  <p className="text-[0.86rem] font-bold text-white/75">Нічого не знайдено</p>
                  <p className="mt-1 text-[0.74rem] text-white/45">
                    Спробуй іншу назву страви або інгредієнт
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {filteredSavedDishes.map((dish) => {
                    const m = computeDishMetrics(
                      dish.homemade.ingredients,
                      dish.homemade.yield,
                      dish.homemade.timeMinutes,
                      dish.storeBought.totalCost,
                      dish.storeBought.yield,
                      dish.storeBought.timeMinutes
                    );
                    const cookWins = m.sTotal > 0;
                    return (
                      <div
                        key={dish.id}
                        className="relative overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04]"
                      >
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteDish(dish)}
                          className="absolute right-2 top-2 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/65 text-[0.65rem] text-white/75 hover:text-rose-300"
                        >
                          ✕
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleLoadDish(dish);
                            setIsSavedDishesModalOpen(false);
                          }}
                          className="w-full cursor-pointer text-left"
                        >
                          <div className="flex h-24 w-full items-center justify-center bg-gradient-to-br from-purple-950/60 to-black/60">
                            {dish.image ? (
                              <img src={dish.image} alt={dish.title} className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-3xl opacity-70">🍳</span>
                            )}
                          </div>
                          <div className="space-y-1 p-2.5">
                            <p className="truncate text-[0.82rem] font-extrabold text-white">
                              {dish.title}
                            </p>
                            <p className="font-mono text-[0.66rem] text-white/65">
                              Вдома {fmtMoney(m.pCook, currency)} · Куп. {fmtMoney(m.pBuy, currency)}
                            </p>
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[0.62rem] font-extrabold ${
                                cookWins
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {cookWins ? `Вдома −${Math.round(m.ePct)}%` : 'Купити вигідніше'}
                            </span>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* User Recipes Picker Modal */}
      {isUserRecipePickerOpen && (
        <div
          onClick={() => setIsUserRecipePickerOpen(false)}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[78vh] max-h-[680px] w-full max-w-[440px] flex-col rounded-3xl border border-purple-400/25 bg-[#120922]/95 p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-[1.05rem] font-extrabold text-white">Мої рецепти</h3>
                <p className="text-[0.72rem] text-white/50">
                  Знайдено: {filteredUserVaultRecipes.length} з {userVaultRecipes.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsUserRecipePickerOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-xs text-white/75 hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="relative mb-3">
              <input
                type="text"
                value={userRecipeSearch}
                onChange={(e) => setUserRecipeSearch(e.target.value)}
                placeholder="Пошук за назвою або інгредієнтом..."
                className="w-full rounded-2xl border border-white/15 bg-black/40 py-2.5 pl-3.5 pr-9 text-[0.82rem] text-white placeholder-white/40 outline-none focus:border-purple-400/60"
              />
              {userRecipeSearch && (
                <button
                  type="button"
                  onClick={() => setUserRecipeSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-xs text-white/50 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {filteredUserVaultRecipes.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 p-6 text-center">
                  <p className="text-[0.86rem] font-bold text-white/75">Нічого не знайдено</p>
                  <p className="mt-1 text-[0.74rem] text-white/45">
                    Спробуй іншу назву страви або інгредієнт
                  </p>
                </div>
              ) : (
                filteredUserVaultRecipes.map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => applyUserVaultRecipe(rec)}
                    className="flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.04] p-3 text-left transition hover:border-purple-400/40 hover:bg-purple-500/15"
                  >
                    {rec.image ? (
                      <img
                        src={rec.image}
                        alt={rec.title}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-purple-400/25 bg-purple-500/15 text-xs font-extrabold text-purple-200">
                        REC
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.9rem] font-extrabold text-white">{rec.title}</p>
                      <p className="mt-1 text-[0.74rem] text-white/60">
                        {rec.prepTimeMinutes} хв · {rec.servings} порц. · {rec.ingredients?.length || 0} інгр.
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>

            {onOpenCreateRecipe && (
              <button
                type="button"
                onClick={() => {
                  setIsUserRecipePickerOpen(false);
                  onOpenCreateRecipe();
                }}
                className="mt-3.5 w-full cursor-pointer rounded-2xl border border-purple-400/35 bg-purple-500/20 py-3 text-[0.82rem] font-extrabold text-purple-100 hover:bg-purple-500/30"
              >
                + Додати новий рецепт
              </button>
            )}
          </div>
        </div>
      )}

      {/* Empty User Recipes Prompt */}
      {isEmptyRecipesPromptOpen && (
        <div
          onClick={() => setIsEmptyRecipesPromptOpen(false)}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 p-5 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[330px] space-y-4 rounded-3xl border border-purple-400/25 bg-[#120922]/95 p-5 text-center shadow-2xl"
          >
            <div>
              <h3 className="text-[0.98rem] font-extrabold text-white">Немає збережених рецептів</h3>
              <p className="mt-1.5 text-[0.78rem] leading-relaxed text-white/65">
                У тебе поки немає власних рецептів у Книзі Рецептів. Хочеш додати свій рецепт зараз?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsEmptyRecipesPromptOpen(false)}
                className="cursor-pointer rounded-2xl border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/80 hover:bg-white/10"
              >
                Ні
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEmptyRecipesPromptOpen(false);
                  onOpenCreateRecipe?.();
                }}
                className="cursor-pointer rounded-2xl border border-purple-400/50 bg-purple-500/30 py-2.5 text-[0.78rem] font-extrabold text-white hover:bg-purple-500/45"
              >
                Так, додати
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteDish && (
        <div
          onClick={() => setConfirmDeleteDish(null)}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 p-5 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[320px] space-y-4 rounded-3xl border border-white/15 bg-[#120922] p-5 text-center shadow-2xl"
          >
            <p className="text-2xl">🗑️</p>
            <div>
              <h3 className="text-[0.98rem] font-extrabold text-white">Видалити страву?</h3>
              <p className="mt-1 text-[0.78rem] text-white/60">
                Ти точно хочеш видалити «{confirmDeleteDish.title}» із бази збережених страв?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteDish(null)}
                className="cursor-pointer rounded-2xl border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/85 hover:bg-white/10"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeleteDish(confirmDeleteDish.id);
                  setConfirmDeleteDish(null);
                }}
                className="cursor-pointer rounded-2xl border border-rose-400/50 bg-rose-500/25 py-2.5 text-[0.78rem] font-extrabold text-rose-200 hover:bg-rose-500/35"
              >
                Видалити
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
