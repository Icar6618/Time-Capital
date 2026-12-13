import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { APP_LANG_CHANGED_EVENT, getAppLanguage, type SupportedLangCode } from '../utils/appLanguage';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import { FREE_LIMITS } from '../utils/freeLimits';

export type BagType = 'carry_on' | 'luggage';
export type TransportType = 'plane' | 'train' | 'car';
export type AviationTag = 'none' | 'battery_cabin_only' | 'liquid_100ml' | 'custom';

export interface GearCategory {
  id: string;
  icon: string;
  nameUk: string;
  nameEn: string;
  isCustom?: boolean;
}

export interface GearItem {
  id: string;
  title: string;
  categoryId: string;
  image?: string;
  totalOwned: number;
  takeCount: number;
  isPacked: boolean;
  bagType: BagType;
  aviationTag: AviationTag;
  customTagLabel?: string;
  note: string;
}

export interface ActiveTrip {
  id: string;
  title: string;
  destinationCity: string;
  departureDate: string; // YYYY-MM-DD
  transportType: TransportType;
  rewardClaimed: boolean;
  preFlightDone: string[];
}

interface TravelGearState {
  activeTrip: ActiveTrip;
  categories: GearCategory[];
  gearItems: GearItem[];
}

interface TravelGearModalProps {
  onClose: () => void;
  onClaimReward?: (addTime: number) => void;
  onAddToSchedule?: (task: {
    dateKey: string;
    title: string;
    startTime: string;
    durationMin: number;
  }) => void;
  onOpenTimers?: () => void;
  onOpenCookVsBuy?: () => void;
}

const STORAGE_KEY = 'tc3_travel_gear_v1';

const DEFAULT_CATEGORIES: GearCategory[] = [
  { id: 'docs', icon: '📄', nameUk: 'Документи та Гроші', nameEn: 'Documents & Money' },
  { id: 'clothes', icon: '👕', nameUk: 'Одяг та Взуття', nameEn: 'Clothes & Shoes' },
  { id: 'tech', icon: '💻', nameUk: 'Апаратура та Гаджети', nameEn: 'Tech & Gear' },
  { id: 'hygiene', icon: '🧴', nameUk: 'Гігієна та Аптечка', nameEn: 'Toiletries & Meds' },
  { id: 'misc', icon: '🎒', nameUk: 'Аксесуари та Інше', nameEn: 'Accessories & Misc' }
];

const PRE_FLIGHT_ACTIONS = [
  { id: 'pf_trash', uk: 'Винести сміття', en: 'Take out the trash' },
  { id: 'pf_boiler', uk: 'Вимкнути бойлер / газ / праску', en: 'Turn off boiler / gas / iron' },
  { id: 'pf_powerbank', uk: 'Зарядити павербанк і телефон на 100%', en: 'Charge powerbank & phone to 100%' },
  { id: 'pf_checkin', uk: 'Зробити онлайн чек-ін / перевірити квитки', en: 'Complete online check-in / verify tickets' }
];

function getDefaultDate(): string {
  const d = new Date(Date.now() + 3 * 86400000);
  return d.toISOString().slice(0, 10);
}

function getInitialState(): TravelGearState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TravelGearState;
      if (parsed && parsed.activeTrip && Array.isArray(parsed.gearItems)) {
        return {
          ...parsed,
          categories: parsed.categories?.length ? parsed.categories : DEFAULT_CATEGORIES
        };
      }
    }
  } catch {
    // ignore
  }
  return {
    activeTrip: {
      id: 'trip_01',
      title: 'Поїздка / My Trip',
      destinationCity: '',
      departureDate: getDefaultDate(),
      transportType: 'plane',
      rewardClaimed: false,
      preFlightDone: []
    },
    categories: DEFAULT_CATEGORIES,
    gearItems: [
      {
        id: 'item_101',
        title: 'Закордонний паспорт / Passport',
        categoryId: 'docs',
        totalOwned: 1,
        takeCount: 1,
        isPacked: false,
        bagType: 'carry_on',
        aviationTag: 'none',
        note: ''
      },
      {
        id: 'item_102',
        title: 'Футболки / T-Shirts',
        categoryId: 'clothes',
        totalOwned: 6,
        takeCount: 4,
        isPacked: false,
        bagType: 'luggage',
        aviationTag: 'none',
        note: ''
      },
      {
        id: 'item_103',
        title: 'Powerbank 20000 mAh',
        categoryId: 'tech',
        totalOwned: 1,
        takeCount: 1,
        isPacked: false,
        bagType: 'carry_on',
        aviationTag: 'battery_cabin_only',
        note: ''
      }
    ]
  };
}

async function compressGearImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 640;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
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

const STARTER_TITLE_MAP: Record<string, { uk: string; en: string }> = {
  'Поїздка / My Trip': { uk: 'Моя поїздка', en: 'My Trip' },
  'Закордонний паспорт / Passport': { uk: 'Закордонний паспорт', en: 'Passport' },
  'Футболки / T-Shirts': { uk: 'Футболки', en: 'T-Shirts' }
};

function displayStarterTitle(raw: string, isUk: boolean): string {
  const m = STARTER_TITLE_MAP[raw];
  if (!m) return raw;
  return isUk ? m.uk : m.en;
}

export function TravelGearModal({
  onClose,
  onClaimReward,
  onAddToSchedule,
  onOpenTimers,
  onOpenCookVsBuy
}: TravelGearModalProps) {
  const [lang, setLang] = useState<SupportedLangCode>(() => getAppLanguage());
  const isUk = lang === 'uk';

  useEffect(() => {
    const onLang = (e: Event) => {
      const next = (e as CustomEvent<SupportedLangCode>).detail ?? getAppLanguage();
      setLang(next);
    };
    window.addEventListener(APP_LANG_CHANGED_EVENT, onLang);
    return () => window.removeEventListener(APP_LANG_CHANGED_EVENT, onLang);
  }, []);

  const [state, setState] = useState<TravelGearState>(getInitialState);
  const [mode, setMode] = useState<'packing' | 'inventory' | 'departure'>('packing');
  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<GearItem | null>(null);
  const [confirmDeleteCat, setConfirmDeleteCat] = useState<GearCategory | null>(null);

  // Trip settings modal
  const [isTripModalOpen, setIsTripModalOpen] = useState(false);
  const [tripTitleDraft, setTripTitleDraft] = useState(state.activeTrip.title);
  const [tripCityDraft, setTripCityDraft] = useState(state.activeTrip.destinationCity);
  const [tripDateDraft, setTripDateDraft] = useState(state.activeTrip.departureDate);
  const [tripTransportDraft, setTripTransportDraft] = useState<TransportType>(
    state.activeTrip.transportType
  );
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [calViewDate, setCalViewDate] = useState<Date>(() => {
    const d = new Date((state.activeTrip.departureDate || getDefaultDate()) + 'T12:00:00');
    return isNaN(d.getTime()) ? new Date() : d;
  });

  // Add/Edit item modal
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemCatId, setItemCatId] = useState('docs');
  const [itemTotal, setItemTotal] = useState(1);
  const [itemTake, setItemTake] = useState(1);
  const [itemBag, setItemBag] = useState<BagType>('carry_on');
  const [itemAvTag, setItemAvTag] = useState<AviationTag>('none');
  const [itemCustomTag, setItemCustomTag] = useState<string>('');
  const [itemNote, setItemNote] = useState('');
  const [itemImage, setItemImage] = useState<string | undefined>(undefined);

  // Custom category modal
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('📦');

  const cameraRef = useRef<HTMLInputElement | null>(null);
  const galleryRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  // Packing stats
  const tripItems = useMemo(
    () => state.gearItems.filter((i) => i.takeCount > 0),
    [state.gearItems]
  );
  const packedItems = useMemo(
    () => tripItems.filter((i) => i.isPacked),
    [tripItems]
  );
  const totalTripCount = tripItems.length;
  const packedCount = packedItems.length;
  const packedPct = totalTripCount > 0 ? Math.round((packedCount / totalTripCount) * 100) : 0;

  // Filtered items
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.gearItems.filter((item) => {
      if (selectedCatId !== 'all' && item.categoryId !== selectedCatId) return false;
      if (mode === 'departure' && (item.takeCount <= 0 || item.isPacked)) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.note.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.gearItems, selectedCatId, mode, searchQuery]);

  const openNewItem = () => {
    setEditingItemId(null);
    setItemTitle('');
    setItemCatId(selectedCatId !== 'all' ? selectedCatId : state.categories[0]?.id || 'docs');
    setItemTotal(1);
    setItemTake(1);
    setItemBag('carry_on');
    setItemAvTag('none');
    setItemCustomTag('');
    setItemNote('');
    setItemImage(undefined);
    setIsItemModalOpen(true);
  };

  const openEditItem = (item: GearItem) => {
    setEditingItemId(item.id);
    setItemTitle(item.title);
    setItemCatId(item.categoryId);
    setItemTotal(item.totalOwned);
    setItemTake(item.takeCount);
    setItemBag(item.bagType);
    setItemAvTag(item.aviationTag);
    setItemCustomTag(item.customTagLabel || '');
    setItemNote(item.note);
    setItemImage(item.image);
    setIsItemModalOpen(true);
  };

  const handleSaveItem = () => {
    const title = itemTitle.trim();
    if (!title) return;
    const safeTotal = Math.max(1, itemTotal);
    const safeTake = Math.min(safeTotal, Math.max(0, itemTake));
    if (editingItemId) {
      setState((prev) => ({
        ...prev,
        gearItems: prev.gearItems.map((it) =>
          it.id === editingItemId
            ? {
                ...it,
                title,
                categoryId: itemCatId,
                totalOwned: safeTotal,
                takeCount: safeTake,
                bagType: itemBag,
                aviationTag: itemAvTag,
        customTagLabel: itemAvTag === 'custom' ? itemCustomTag.trim() : undefined,
                note: itemNote.trim(),
                image: itemImage
              }
            : it
        )
      }));
    } else {
      const next: GearItem = {
        id: `item_${Date.now()}`,
        title,
        categoryId: itemCatId,
        totalOwned: safeTotal,
        takeCount: safeTake,
        isPacked: false,
        bagType: itemBag,
        aviationTag: itemAvTag,
        customTagLabel: itemAvTag === 'custom' ? itemCustomTag.trim() : undefined,
        note: itemNote.trim(),
        image: itemImage
      };
      setState((prev) => ({ ...prev, gearItems: [next, ...prev.gearItems] }));
    }
    playAppSound('success');
    triggerHaptic('light');
    setIsItemModalOpen(false);
  };

  const handleDeleteItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      gearItems: prev.gearItems.filter((it) => it.id !== id)
    }));
    setIsItemModalOpen(false);
    playAppSound('tap');
  };

  const togglePacked = (id: string) => {
    const target = state.gearItems.find((it) => it.id === id);
    const willBePacked = target ? !target.isPacked : true;
    setState((prev) => ({
      ...prev,
      gearItems: prev.gearItems.map((it) =>
        it.id === id ? { ...it, isPacked: !it.isPacked } : it
      )
    }));
    playAppSound(willBePacked ? 'success' : 'tap');
    triggerHaptic(willBePacked ? 'success' : 'light');
  };

  const adjustTakeCount = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      gearItems: prev.gearItems.map((it) => {
        if (it.id !== id) return it;
        const nextTake = Math.max(0, it.takeCount + delta);
        const nextOwned = Math.max(it.totalOwned, nextTake);
        return {
          ...it,
          totalOwned: nextOwned,
          takeCount: nextTake,
          isPacked: nextTake === 0 ? false : it.isPacked
        };
      })
    }));
    playAppSound('tap');
  };

  const handleResetReturnTrip = () => {
    setState((prev) => ({
      ...prev,
      activeTrip: { ...prev.activeTrip, rewardClaimed: false, preFlightDone: [] },
      gearItems: prev.gearItems.map((it) => ({ ...it, isPacked: false }))
    }));
    playAppSound('tap');
    triggerHaptic('medium');
    showToast(
      isUk
        ? '🔄 Галочки скинуто для зворотного шляху!'
        : '🔄 Packed checkmarks reset for return trip!'
    );
  };

  const handleCompletePackingReward = () => {
    if (packedPct < 100 || totalTripCount === 0 || state.activeTrip.rewardClaimed) return;
    setState((prev) => ({
      ...prev,
      activeTrip: { ...prev.activeTrip, rewardClaimed: true }
    }));
    onClaimReward?.(50);
    playAppSound('success');
    triggerHaptic('success');
    showToast(
      isUk
        ? '🎉 Валіза зібрана на 100%! Нараховано +50 $TIME'
        : '🎉 Bag 100% packed! Earned +50 $TIME'
    );
  };

  const handleAddPackingToSchedule = () => {
    if (!onAddToSchedule) return;
    const depDate = state.activeTrip.departureDate || getDefaultDate();
    const d = new Date(depDate + 'T12:00:00');
    d.setDate(d.getDate() - 1);
    const prevDayKey = d.toISOString().slice(0, 10);
    const title = isUk
      ? `🧳 Зібрати речі: ${state.activeTrip.title} (${packedCount}/${totalTripCount})`
      : `🧳 Pack bag: ${state.activeTrip.title} (${packedCount}/${totalTripCount})`;
    onAddToSchedule({
      dateKey: prevDayKey,
      title,
      startTime: '20:00',
      durationMin: 45
    });
    playAppSound('success');
    triggerHaptic('light');
    showToast(
      isUk
        ? `📅 Задачу додано в Розклад на ${prevDayKey} о 20:00`
        : `📅 Packing task added to Schedule for ${prevDayKey} at 20:00`
    );
  };

  const handleShareChecklist = async () => {
    const header = isUk
      ? `🧳 ${state.activeTrip.title} (${packedCount}/${totalTripCount})`
      : `🧳 ${state.activeTrip.title} (${packedCount}/${totalTripCount})`;
    const lines = tripItems.map(
      (it) =>
        `${it.isPacked ? '✅' : '⬜'} ${it.title} ×${it.takeCount} [${
          it.bagType === 'carry_on' ? (isUk ? 'Ручна' : 'Carry-on') : isUk ? 'Багаж' : 'Luggage'
        }]`
    );
    const text = [header, '', ...lines].join('\n');
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        showToast(isUk ? '📋 Чек-лист скопійовано!' : '📋 Checklist copied!');
      }
    } catch {
      showToast(isUk ? 'Не вдалося скопіювати' : 'Could not copy');
    }
  };

  const handleSaveTrip = () => {
    const cleanTitle = tripTitleDraft.trim() || (isUk ? 'Нова поїздка' : 'New Trip');
    const cleanCity = tripCityDraft.trim();
    const cleanDate = tripDateDraft || getDefaultDate();
    setState((prev) => ({
      ...prev,
      activeTrip: {
        ...prev.activeTrip,
        title: cleanTitle,
        destinationCity: cleanCity,
        departureDate: cleanDate,
        transportType: tripTransportDraft
      }
    }));
    if (onAddToSchedule && cleanDate) {
      const transportEmoji =
        tripTransportDraft === 'plane' ? '✈️' : tripTransportDraft === 'train' ? '🚂' : '🚗';
      onAddToSchedule({
        dateKey: cleanDate,
        title: `${transportEmoji} ${cleanTitle}${cleanCity ? ` → ${cleanCity}` : ''}`,
        startTime: '09:00',
        durationMin: 60
      });
    }
    setIsTripModalOpen(false);
    playAppSound('success');
    showToast(
      isUk
        ? `📅 Поїздку додано в Розклад на ${cleanDate}`
        : `📅 Trip added to Schedule for ${cleanDate}`
    );
  };

  const handleAddCustomCategory = () => {
    const name = newCatName.trim();
    if (!name) return;
    const customCount = state.categories.filter((c) => c.isCustom).length;
    if (customCount >= FREE_LIMITS.maxCustomCategoriesPerModule) {
      showToast(
        isUk
          ? `🔒 Free-план: максимум ${FREE_LIMITS.maxCustomCategoriesPerModule} власні категорії`
          : `🔒 Free plan: max ${FREE_LIMITS.maxCustomCategoriesPerModule} custom categories`
      );
      setIsCatModalOpen(false);
      return;
    }
    const cat: GearCategory = {
      id: `cat_${Date.now()}`,
      icon: newCatIcon || '📦',
      nameUk: name,
      nameEn: name,
      isCustom: true
    };
    setState((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
    setItemCatId(cat.id);
    setNewCatName('');
    setIsCatModalOpen(false);
    playAppSound('success');
  };

  const handleDeleteCategory = (catId: string) => {
    setState((prev) => {
      const remaining = prev.categories.filter((c) => c.id !== catId);
      const fallbackId = remaining[0]?.id || 'misc';
      return {
        ...prev,
        categories: remaining,
        gearItems: prev.gearItems.map((it) =>
          it.categoryId === catId ? { ...it, categoryId: fallbackId } : it
        )
      };
    });
    if (selectedCatId === catId) setSelectedCatId('all');
    if (itemCatId === catId) {
      const next = state.categories.find((c) => c.id !== catId);
      setItemCatId(next?.id || 'docs');
    }
    playAppSound('tap');
  };

  const togglePreFlight = (actionId: string) => {
    setState((prev) => {
      const done = prev.activeTrip.preFlightDone.includes(actionId)
        ? prev.activeTrip.preFlightDone.filter((id) => id !== actionId)
        : [...prev.activeTrip.preFlightDone, actionId];
      return { ...prev, activeTrip: { ...prev.activeTrip, preFlightDone: done } };
    });
    playAppSound('tap');
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressGearImage(file);
    if (compressed) setItemImage(compressed);
    e.target.value = '';
  };

  const getCatLabel = (c: GearCategory) => (isUk ? c.nameUk : c.nameEn);

  const getAviationWarning = (item: GearItem): string | null => {
    if (state.activeTrip.transportType !== 'plane') return null;
    if (item.aviationTag === 'battery_cabin_only' && item.bagType === 'luggage') {
      return isUk
        ? '⚠️ Авіа: павербанк / батарею — ТІЛЬКИ в ручну поклажу!'
        : '⚠️ Aviation: Powerbank / battery MUST be in Carry-on!';
    }
    if (item.aviationTag === 'liquid_100ml' && item.bagType === 'carry_on') {
      return isUk
        ? '💧 Авіа: рідини в ручній поклажі — до 100 мл'
        : '💧 Aviation: Liquids in Carry-on max 100ml';
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      className="fixed inset-0 z-[80] mx-auto flex max-w-[430px] flex-col bg-transparent text-white"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90 hover:bg-white/[0.12] active:scale-95"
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
        <div className="min-w-0 flex-1 px-3">
          <h1 className="truncate text-[1.28rem] font-black tracking-tight text-white">
            {isUk ? 'Мій Багаж' : 'Travel Gear'}
          </h1>
        </div>
        <button
          type="button"
          onClick={openNewItem}
          className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[0.74rem] font-extrabold text-white/90 transition hover:bg-white/[0.12] active:scale-95"
        >
          + {isUk ? 'Річ' : 'Item'}
        </button>
      </div>

      {/* Main Scroll Area */}
      <div
        className={`flex-1 overflow-y-auto px-4 pb-32 pt-3.5 transition-opacity duration-150 ${
          isItemModalOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {/* Active Trip Card + Progress Bar */}
        <div className="tc-card p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-wider text-purple-300/80">
                <span>{isUk ? 'Активна поїздка' : 'Active Trip'}</span>
                {state.activeTrip.departureDate && (
                  <span className="font-mono text-white/55">• {state.activeTrip.departureDate}</span>
                )}
              </div>
              <h2 className="mt-0.5 truncate text-[1.05rem] font-black text-white">
                {displayStarterTitle(state.activeTrip.title, isUk)}
                {state.activeTrip.destinationCity ? ` → ${state.activeTrip.destinationCity}` : ''}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setTripTitleDraft(displayStarterTitle(state.activeTrip.title, isUk));
                setTripCityDraft(state.activeTrip.destinationCity);
                setTripDateDraft(state.activeTrip.departureDate);
                setTripTransportDraft(state.activeTrip.transportType);
                setIsDatePickerOpen(false);
                const d = new Date((state.activeTrip.departureDate || getDefaultDate()) + 'T12:00:00');
                setCalViewDate(isNaN(d.getTime()) ? new Date() : d);
                setIsTripModalOpen(true);
              }}
              className="shrink-0 cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-[0.72rem] font-bold text-white/85 active:scale-95"
            >
              {isUk ? 'Поїздка' : 'Trip'}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-[0.74rem] font-bold">
              <span className="text-white/75">
                {isUk
                  ? `Спаковано: ${packedCount} з ${totalTripCount}`
                  : `Packed: ${packedCount} of ${totalTripCount}`}
              </span>
              <span className="font-mono text-purple-300">{packedPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6d28d9] via-[#8b5cf6] to-[#c084fc] shadow-[0_0_14px_rgba(168,85,247,0.65)] transition-all duration-300"
                style={{ width: `${packedPct}%` }}
              />
            </div>
          </div>

          {/* Ecosystem Quick Actions */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {packedPct === 100 && totalTripCount > 0 && !state.activeTrip.rewardClaimed && (
              <button
                type="button"
                onClick={handleCompletePackingReward}
                className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-2.5 text-[0.8rem] font-black text-black shadow-[0_0_20px_rgba(16,185,129,0.45)] active:scale-98"
              >
                🎉 {isUk ? 'Завершити збір (+50 $TIME)' : 'Complete Packing (+50 $TIME)'}
              </button>
            )}
            <button
              type="button"
              onClick={handleAddPackingToSchedule}
              className="cursor-pointer rounded-xl border border-purple-400/25 bg-purple-500/15 px-2.5 py-1.5 text-[0.7rem] font-bold text-purple-200 active:scale-95"
            >
              {isUk ? 'У розклад' : 'To Schedule'}
            </button>
            {onOpenTimers && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTimers();
                }}
                className="cursor-pointer rounded-xl border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-[0.7rem] font-bold text-white/80 active:scale-95"
              >
                {isUk ? 'Таймер (30 хв)' : 'Timer (30m)'}
              </button>
            )}
            {onOpenCookVsBuy && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCookVsBuy();
                }}
                className="cursor-pointer rounded-xl border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-[0.7rem] font-bold text-amber-200 active:scale-95"
              >
                {isUk ? 'Їжа в дорогу' : 'Road Snacks'}
              </button>
            )}
            <button
              type="button"
              onClick={handleResetReturnTrip}
              className="cursor-pointer rounded-xl border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-[0.7rem] font-bold text-white/80 active:scale-95"
            >
              {isUk ? 'Зворотний шлях' : 'Return Reset'}
            </button>
            <button
              type="button"
              onClick={handleShareChecklist}
              className="cursor-pointer rounded-xl border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-[0.7rem] font-bold text-white/80 active:scale-95"
            >
              {isUk ? 'Копіювати' : 'Copy List'}
            </button>
          </div>
        </div>

        {/* 3 Mode Switcher */}
        <div className="tc-card mt-3.5 grid grid-cols-3 gap-1.5 !rounded-full p-1">
          {(
            [
              ['packing', isUk ? '🧳 Збір' : '🧳 Packing'],
              ['departure', isUk ? `✅ Неспак. (${totalTripCount - packedCount})` : `✅ Unpacked (${totalTripCount - packedCount})`],
              ['inventory', isUk ? `📦 База (${state.gearItems.length})` : `📦 Inventory (${state.gearItems.length})`]
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`cursor-pointer rounded-full py-2 text-[0.72rem] font-extrabold transition ${
                mode === m
                  ? 'border border-purple-300/55 bg-purple-600/45 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="tc-card mt-3 !rounded-full px-3.5 py-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isUk ? '🔍 Пошук речі або нотатки...' : '🔍 Search gear or note...'}
            className="w-full bg-transparent text-[0.82rem] text-white placeholder:text-white/45 focus:outline-none"
          />
        </div>

        {/* Categories Horizontal Pills */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCatId('all')}
            className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-[0.72rem] font-bold ${
              selectedCatId === 'all'
                ? 'border-purple-400 bg-purple-600/35 text-white'
                : 'border-white/10 bg-white/[0.03] text-white/65'
            }`}
          >
            {isUk ? 'Усі' : 'All'} ({state.gearItems.length})
          </button>
          {state.categories.map((cat) => {
            const catTrip = state.gearItems.filter(
              (i) => i.categoryId === cat.id && i.takeCount > 0
            );
            const catPacked = catTrip.filter((i) => i.isPacked).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatId(cat.id)}
                className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-[0.72rem] font-bold ${
                  selectedCatId === cat.id
                    ? 'border-purple-400 bg-purple-600/35 text-white'
                    : 'border-white/10 bg-white/[0.03] text-white/65'
                }`}
              >
                {cat.icon} {getCatLabel(cat)} ({catPacked}/{catTrip.length})
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIsCatModalOpen(true)}
            className="shrink-0 cursor-pointer rounded-full border border-dashed border-purple-400/40 px-3 py-1.5 text-[0.72rem] font-bold text-purple-300"
          >
            + {isUk ? 'Категорія' : 'Category'}
          </button>
        </div>

        {/* Pre-Departure Actions Checklist (shown in Departure mode) */}
        {mode === 'departure' && (
          <div className="tc-card mt-3.5 p-3.5">
            <p className="mb-2 text-[0.74rem] font-black uppercase tracking-wider text-amber-300">
              🛫 {isUk ? 'Перед виходом із дому' : 'Pre-Departure Actions'}
            </p>
            <div className="space-y-1.5">
              {PRE_FLIGHT_ACTIONS.map((act) => {
                const checked = state.activeTrip.preFlightDone.includes(act.id);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => togglePreFlight(act.id)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[0.8rem] font-semibold transition ${
                      checked
                        ? 'border-emerald-400/30 bg-emerald-500/10 text-white/50 line-through'
                        : 'border-white/10 bg-white/[0.03] text-white/90'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[0.7rem] ${
                        checked
                          ? 'border-emerald-400 bg-emerald-500 text-black'
                          : 'border-white/25'
                      }`}
                    >
                      {checked ? '✓' : ''}
                    </span>
                    <span>{isUk ? act.uk : act.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Gear Items List */}
        <div className="mt-3.5 space-y-2.5">
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center">
              <p className="text-2xl">{mode === 'departure' ? '🎉' : '🧳'}</p>
              <p className="mt-2 text-[0.86rem] font-bold text-white/80">
                {mode === 'departure'
                  ? isUk
                    ? 'Усе спаковано! Можна вирушати!'
                    : 'Everything is packed! Ready to go!'
                  : isUk
                    ? 'Речей поки немає — додай першу річ'
                    : 'No gear items yet — add your first item'}
              </p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const warning = getAviationWarning(item);
              const cat = state.categories.find((c) => c.id === item.categoryId);
              return (
                <div
                  key={item.id}
                  className={`tc-card p-3 transition ${
                    item.isPacked && mode !== 'inventory'
                      ? 'border-emerald-500/30 bg-emerald-500/[0.05] opacity-70'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Checkbox in Packing / Departure mode */}
                    {mode !== 'inventory' && item.takeCount > 0 && (
                      <button
                        type="button"
                        onClick={() => togglePacked(item.id)}
                        className={`mt-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 text-[0.8rem] font-black transition ${
                          item.isPacked
                            ? 'border-emerald-400 bg-emerald-500 text-black'
                            : 'border-purple-400/50 bg-white/[0.03]'
                        }`}
                      >
                        {item.isPacked ? '✓' : ''}
                      </button>
                    )}

                    {/* Thumbnail */}
                    <button
                      type="button"
                      onClick={() => (item.image ? setLightboxImg(item.image) : openEditItem(item))}
                      className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] text-xl"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        cat?.icon || '📦'
                      )}
                    </button>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openEditItem(item)}
                          className={`truncate text-left text-[0.88rem] font-extrabold ${
                            item.isPacked && mode !== 'inventory'
                              ? 'text-white/60 line-through'
                              : 'text-white'
                          }`}
                        >
                          {displayStarterTitle(item.title, isUk)}
                        </button>
                        <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[0.65rem] font-bold text-white/70">
                          {item.bagType === 'carry_on'
                            ? isUk
                              ? '🎒 Ручна'
                              : '🎒 Carry-on'
                            : isUk
                              ? '🧳 Багаж'
                              : '🧳 Luggage'}
                        </span>
                      </div>

                      {item.note && (
                        <p className="mt-0.5 truncate text-[0.72rem] text-white/50">{item.note}</p>
                      )}

                      {warning && (
                        <p className="mt-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[0.68rem] font-bold text-amber-300">
                          {warning}
                        </p>
                      )}

                      {/* Counters */}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[0.7rem] text-white/50">
                          {isUk ? 'Вдома:' : 'Owned:'}{' '}
                          <strong className="font-mono text-white/80">{item.totalOwned}</strong>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[0.68rem] font-bold text-purple-300">
                            {isUk ? 'Беру:' : 'Take:'}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustTakeCount(item.id, -1)}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-xs font-bold active:scale-95"
                          >
                            −
                          </button>
                          <span className="w-5 text-center font-mono text-[0.78rem] font-black text-white">
                            {item.takeCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustTakeCount(item.id, 1)}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-xs font-bold active:scale-95"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteItem(item)}
                            title={isUk ? 'Видалити' : 'Delete'}
                            className="ml-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-[0.68rem] text-rose-300 active:scale-95"
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add/Edit Item Full-Screen Modal (Add Task style) */}
      <AnimatePresence>
        {isItemModalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 z-[150] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2e1065] via-[#170736] to-[#0a0318] text-white"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <button
                type="button"
                onClick={() => setIsItemModalOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white active:scale-95"
              >
                <svg
                  width="17"
                  height="17"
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
              <h3 className="text-[1rem] font-black tracking-tight text-white">
                {editingItemId
                  ? isUk
                    ? 'Редагувати річ'
                    : 'Edit Gear Item'
                  : isUk
                    ? 'Додати річ'
                    : 'Add Gear Item'}
              </h3>
              {editingItemId ? (
                <button
                  type="button"
                  onClick={() => {
                    const target = state.gearItems.find((g) => g.id === editingItemId);
                    if (target) setConfirmDeleteItem(target);
                  }}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rose-500/40 bg-rose-500/15 text-sm text-rose-300 active:scale-95"
                >
                  🗑
                </button>
              ) : (
                <span className="h-9 w-9" />
              )}
            </div>

            {/* Scrollable Cards */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-6 pt-4">
              {/* Photo Card */}
              <div className="tc-card p-4">
                <p className="text-[0.7rem] font-extrabold uppercase tracking-wider text-white/55">
                  {isUk ? 'Фото речі' : 'Item Photo'}
                </p>
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] text-2xl">
                    {itemImage ? (
                      <img src={itemImage} alt="" className="h-full w-full object-cover" />
                    ) : (
                      '📷'
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => cameraRef.current?.click()}
                      className="cursor-pointer rounded-full border border-purple-400/40 bg-purple-500/20 px-3.5 py-1.5 text-[0.75rem] font-bold text-purple-200 active:scale-95"
                    >
                      📸 {isUk ? 'Камера' : 'Camera'}
                    </button>
                    <button
                      type="button"
                      onClick={() => galleryRef.current?.click()}
                      className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[0.75rem] font-bold text-white/80 active:scale-95"
                    >
                      🖼️ {isUk ? 'Галерея' : 'Gallery'}
                    </button>
                    {itemImage && (
                      <button
                        type="button"
                        onClick={() => setItemImage(undefined)}
                        className="cursor-pointer rounded-full border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-[0.74rem] font-bold text-rose-300"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <input
                    ref={cameraRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageFile}
                    className="hidden"
                  />
                  <input
                    ref={galleryRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Title Card */}
              <div className="tc-card p-4">
                <label className="text-[0.7rem] font-extrabold uppercase tracking-wider text-white/55">
                  {isUk ? 'Назва речі' : 'Item Title'}
                </label>
                <input
                  type="text"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  placeholder={isUk ? 'Напр. Кабель Type-C 2м' : 'e.g. USB-C Cable 2m'}
                  className="mt-2 w-full rounded-2xl border border-white/12 bg-black/35 px-3.5 py-3 text-[0.86rem] text-white placeholder:text-white/35 focus:border-purple-400 focus:outline-none"
                />
              </div>

              {/* Category Chips Card + Custom Category */}
              <div className="tc-card p-4">
                <label className="text-[0.7rem] font-extrabold uppercase tracking-wider text-white/55">
                  {isUk ? 'Категорія' : 'Category'}
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {state.categories.map((c) => {
                    const active = itemCatId === c.id;
                    return (
                      <div
                        key={c.id}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.75rem] font-bold transition ${
                          active
                            ? 'border-purple-400 bg-purple-600/35 text-white shadow-[0_0_14px_rgba(168,85,247,0.35)]'
                            : 'border-white/12 bg-white/[0.04] text-white/70'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setItemCatId(c.id)}
                          className="cursor-pointer active:scale-95"
                        >
                          {c.icon} {getCatLabel(c)}
                        </button>
                        {state.categories.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteCat(c);
                            }}
                            title={isUk ? 'Видалити категорію' : 'Delete category'}
                            className="ml-0.5 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[0.68rem] text-white/55 hover:bg-rose-500/30 hover:text-rose-200"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setIsCatModalOpen(true)}
                    className="cursor-pointer rounded-full border border-dashed border-purple-400/50 bg-purple-500/10 px-3 py-1.5 text-[0.75rem] font-bold text-purple-300 active:scale-95"
                  >
                    + {isUk ? 'Своя' : 'Custom'}
                  </button>
                </div>
              </div>

              {/* Quantity & Bag Type Card */}
              <div className="tc-card space-y-3 p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-black/30 p-3">
                    <p className="text-[0.68rem] font-bold uppercase text-white/50">
                      {isUk ? 'Є вдома' : 'Total Owned'}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          const n = Math.max(1, itemTotal - 1);
                          setItemTotal(n);
                          if (itemTake > n) setItemTake(n);
                        }}
                        className="h-7 w-7 cursor-pointer rounded-xl bg-white/10 font-bold"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        value={itemTotal}
                        onChange={(e) => {
                          const v = Math.max(1, parseInt(e.target.value || '1', 10) || 1);
                          setItemTotal(v);
                          if (itemTake > v) setItemTake(v);
                        }}
                        className="w-12 bg-transparent text-center font-mono text-base font-black text-white focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => setItemTotal(itemTotal + 1)}
                        className="h-7 w-7 cursor-pointer rounded-xl bg-white/10 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-purple-500/30 bg-purple-500/[0.08] p-3">
                    <p className="text-[0.68rem] font-bold uppercase text-purple-300">
                      {isUk ? 'Беру в поїздку' : 'Take on Trip'}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setItemTake(Math.max(0, itemTake - 1))}
                        className="h-7 w-7 cursor-pointer rounded-xl bg-white/10 font-bold"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        value={itemTake}
                        onChange={(e) => {
                          const v = Math.max(0, parseInt(e.target.value || '0', 10) || 0);
                          setItemTake(v);
                          if (v > itemTotal) setItemTotal(v);
                        }}
                        className="w-12 bg-transparent text-center font-mono text-base font-black text-white focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const nextTake = itemTake + 1;
                          setItemTake(nextTake);
                          if (nextTake > itemTotal) setItemTotal(nextTake);
                        }}
                        className="h-7 w-7 cursor-pointer rounded-xl bg-white/10 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setItemBag('carry_on')}
                    className={`cursor-pointer rounded-full border py-2 text-[0.78rem] font-bold ${
                      itemBag === 'carry_on'
                        ? 'border-purple-400 bg-purple-600/35 text-white'
                        : 'border-white/12 bg-white/[0.04] text-white/65'
                    }`}
                  >
                    🎒 {isUk ? 'Ручна поклажа' : 'Carry-on'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemBag('luggage')}
                    className={`cursor-pointer rounded-full border py-2 text-[0.78rem] font-bold ${
                      itemBag === 'luggage'
                        ? 'border-purple-400 bg-purple-600/35 text-white'
                        : 'border-white/12 bg-white/[0.04] text-white/65'
                    }`}
                  >
                    🧳 {isUk ? 'Валіза / Багаж' : 'Luggage'}
                  </button>
                </div>
              </div>

              {/* Aviation Tag & Note Card */}
              <div className="tc-card space-y-3 p-4">
                <div>
                  <label className="text-[0.7rem] font-extrabold uppercase tracking-wider text-white/55">
                    ✈️ {isUk ? 'Авіа-тег (опціонально)' : 'Aviation Tag (optional)'}
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['none', isUk ? 'Немає' : 'None'],
                        ['battery_cabin_only', isUk ? '🔋 Батарея' : '🔋 Battery'],
                        ['liquid_100ml', isUk ? '💧 Рідина' : '💧 Liquid'],
                        ['custom', isUk ? '+ Свій тег' : '+ Custom tag']
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setItemAvTag(val)}
                        className={`cursor-pointer rounded-full border py-1.5 text-[0.72rem] font-bold ${
                          itemAvTag === val
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-white/12 bg-white/[0.04] text-white/65'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  {itemAvTag === 'custom' && (
                    <input
                      type="text"
                      value={itemCustomTag}
                      onChange={(e) => setItemCustomTag(e.target.value)}
                      placeholder={isUk ? 'Назва тегу (напр. Крихке / Важливе)...' : 'Tag name (e.g. Fragile)...'}
                      className="mt-2 w-full rounded-2xl border border-purple-400/40 bg-black/35 px-3.5 py-2 text-[0.8rem] text-white placeholder:text-white/35 focus:border-purple-400 focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="text-[0.7rem] font-extrabold uppercase tracking-wider text-white/55">
                    {isUk ? 'Нотатка' : 'Note'}
                  </label>
                  <textarea
                    rows={2}
                    value={itemNote}
                    onChange={(e) => setItemNote(e.target.value)}
                    placeholder={
                      isUk ? 'Напр. У передню кишеню рюкзака...' : 'e.g. Put in front pocket...'
                    }
                    className="mt-2 w-full resize-none rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Footer: CANCEL / SAVE */}
            <div className="grid grid-cols-2 gap-3 bg-transparent px-4 pb-[max(env(safe-area-inset-bottom,0px),18px)] pt-3">
              <button
                type="button"
                onClick={() => setIsItemModalOpen(false)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-3 text-[0.82rem] font-black uppercase tracking-wider text-white/85 backdrop-blur-md active:scale-95"
              >
                {isUk ? 'Скасувати' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSaveItem}
                className="cursor-pointer rounded-full border border-purple-300/40 bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] py-3 text-[0.82rem] font-black uppercase tracking-wider text-white shadow-[0_6px_22px_rgba(124,58,237,0.45)] active:scale-95"
              >
                {isUk ? 'Зберегти' : 'Save'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trip Settings Modal */}
      <AnimatePresence>
        {isTripModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setIsTripModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#120724] p-4 shadow-2xl"
            >
              <h3 className="text-[1rem] font-black text-white">
                🗺️ {isUk ? 'Налаштування поїздки' : 'Trip Settings'}
              </h3>
              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  value={tripTitleDraft}
                  onChange={(e) => setTripTitleDraft(e.target.value)}
                  placeholder={isUk ? 'Назва (напр. Батумі → В’єтнам)' : 'Trip name (e.g. Batumi → Vietnam)'}
                  className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2.5 text-[0.84rem] text-white focus:border-purple-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={tripCityDraft}
                  onChange={(e) => setTripCityDraft(e.target.value)}
                  placeholder={isUk ? 'Місто призначення (опціонально)' : 'Destination city (optional)'}
                  className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2.5 text-[0.84rem] text-white focus:border-purple-400 focus:outline-none"
                />
                {/* Custom Dark Purple Date Picker */}
                <div>
                  <button
                    type="button"
                    onClick={() => setIsDatePickerOpen((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-[0.84rem] text-white hover:border-purple-400/50"
                  >
                    <span className="font-mono font-bold">{tripDateDraft || getDefaultDate()}</span>
                    <span className="text-purple-300">📅</span>
                  </button>
                  {isDatePickerOpen && (() => {
                    const y = calViewDate.getFullYear();
                    const m = calViewDate.getMonth();
                    const monthsUk = ['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'];
                    const monthsEn = ['January','February','March','April','May','June','July','August','September','October','November','December'];
                    const daysHdr = isUk ? ['Пн','Вт','Ср','Чт','Пт','Сб','Нд'] : ['Mo','Tu','We','Th','Fr','Sa','Su'];
                    const firstDow = (new Date(y, m, 1).getDay() + 6) % 7;
                    const daysInMonth = new Date(y, m + 1, 0).getDate();
                    const cells: (number | null)[] = [
                      ...Array(firstDow).fill(null),
                      ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
                    ];
                    return (
                      <div className="mt-2 rounded-2xl border border-purple-500/30 bg-[#0d051c] p-3 shadow-xl">
                        <div className="mb-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setCalViewDate(new Date(y, m - 1, 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-xs text-white/80"
                          >
                            ‹
                          </button>
                          <span className="text-[0.8rem] font-extrabold text-white">
                            {(isUk ? monthsUk : monthsEn)[m]} {y}
                          </span>
                          <button
                            type="button"
                            onClick={() => setCalViewDate(new Date(y, m + 1, 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-xs text-white/80"
                          >
                            ›
                          </button>
                        </div>
                        <div className="mb-1 grid grid-cols-7 text-center text-[0.65rem] font-bold text-white/45">
                          {daysHdr.map((d) => (
                            <span key={d}>{d}</span>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {cells.map((day, idx) => {
                            if (!day) return <span key={idx} />;
                            const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                            const selected = iso === tripDateDraft;
                            return (
                              <button
                                key={iso}
                                type="button"
                                onClick={() => {
                                  setTripDateDraft(iso);
                                  setIsDatePickerOpen(false);
                                }}
                                className={`h-7 cursor-pointer rounded-lg font-mono text-[0.74rem] font-bold transition ${
                                  selected
                                    ? 'bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white shadow-[0_0_12px_rgba(168,85,247,0.55)]'
                                    : 'text-white/80 hover:bg-white/10'
                                }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['plane', isUk ? '✈️ Літак' : '✈️ Plane'],
                      ['train', isUk ? '🚂 Потяг' : '🚂 Train'],
                      ['car', isUk ? '🚗 Авто' : '🚗 Car']
                    ] as const
                  ).map(([t, lbl]) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTripTransportDraft(t)}
                      className={`cursor-pointer rounded-xl border py-2 text-[0.76rem] font-bold ${
                        tripTransportDraft === t
                          ? 'border-purple-400 bg-purple-600/35 text-white'
                          : 'border-white/10 bg-white/[0.03] text-white/60'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsTripModalOpen(false)}
                  className="flex-1 cursor-pointer rounded-full border border-purple-400/35 bg-white/[0.04] py-2.5 text-[0.8rem] font-black uppercase tracking-wider text-white/85 active:scale-95"
                >
                  {isUk ? 'Скасувати' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveTrip}
                  className="flex-1 cursor-pointer rounded-full bg-gradient-to-r from-purple-600 via-violet-500 to-fuchsia-500 py-2.5 text-[0.8rem] font-black uppercase tracking-wider text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] active:scale-95"
                >
                  {isUk ? 'Зберегти' : 'Save'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Category Modal */}
      <AnimatePresence>
        {isCatModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[155] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setIsCatModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl border border-white/15 bg-[#120724] p-4 shadow-2xl"
            >
              <h3 className="text-[0.95rem] font-black text-white">
                ➕ {isUk ? 'Нова категорія' : 'New Category'}
              </h3>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newCatIcon}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      setNewCatIcon('');
                      return;
                    }
                    const match = val.match(
                      /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/u
                    );
                    if (match) setNewCatIcon(match[0]);
                  }}
                  placeholder="📦"
                  className="w-12 rounded-xl border border-white/12 bg-white/[0.04] text-center text-lg"
                />
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder={isUk ? 'Назва категорії...' : 'Category name...'}
                  className="flex-1 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-[0.84rem] text-white focus:border-purple-400 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleAddCustomCategory}
                className="mt-3 w-full cursor-pointer rounded-2xl bg-purple-600 py-2.5 text-[0.82rem] font-black text-white"
              >
                {isUk ? 'Створити' : 'Create'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Photo Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <img
              src={lightboxImg}
              alt=""
              className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal (UA / EN) */}
      <AnimatePresence>
        {confirmDeleteItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[158] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setConfirmDeleteItem(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl border border-white/15 bg-[#120724] p-5 text-center shadow-2xl"
            >
              <h3 className="text-[1.02rem] font-black text-white">
                {isUk ? 'Точно видалити річ?' : 'Delete this item?'}
              </h3>
              <p className="mt-2 text-[0.8rem] leading-relaxed text-white/65">
                {isUk
                  ? `Видалити «${displayStarterTitle(confirmDeleteItem.title, isUk)}» зі списку? Цю дію неможливо скасувати.`
                  : `Remove «${displayStarterTitle(confirmDeleteItem.title, isUk)}» from your gear list? This action cannot be undone.`}
              </p>
              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteItem(null)}
                  className="flex-1 cursor-pointer rounded-2xl border border-white/15 bg-white/[0.06] py-2.5 text-[0.82rem] font-extrabold text-white/85 active:scale-95"
                >
                  {isUk ? 'Скасувати' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteItem(confirmDeleteItem.id);
                    setConfirmDeleteItem(null);
                  }}
                  className="flex-1 cursor-pointer rounded-2xl border border-rose-400/50 bg-rose-600/85 py-2.5 text-[0.82rem] font-black text-white shadow-[0_0_16px_rgba(225,29,72,0.45)] active:scale-95"
                >
                  {isUk ? 'Видалити' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Category Confirmation Modal (UA / EN) */}
      <AnimatePresence>
        {confirmDeleteCat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[159] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setConfirmDeleteCat(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl border border-white/15 bg-[#120724] p-5 text-center shadow-2xl"
            >
              <h3 className="text-[1.02rem] font-black text-white">
                {isUk ? 'Видалити категорію?' : 'Delete category?'}
              </h3>
              <p className="mt-2 text-[0.8rem] leading-relaxed text-white/65">
                {isUk
                  ? `Точно видалити «${confirmDeleteCat.icon} ${getCatLabel(confirmDeleteCat)}»? Цю дію неможливо скасувати.`
                  : `Are you sure you want to delete «${confirmDeleteCat.icon} ${getCatLabel(confirmDeleteCat)}»? This action cannot be undone.`}
              </p>
              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteCat(null)}
                  className="flex-1 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.82rem] font-extrabold text-white/85 active:scale-95"
                >
                  {isUk ? 'Скасувати' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteCategory(confirmDeleteCat.id);
                    setConfirmDeleteCat(null);
                  }}
                  className="flex-1 cursor-pointer rounded-full border border-rose-400/50 bg-rose-600/85 py-2.5 text-[0.82rem] font-black text-white shadow-[0_0_16px_rgba(225,29,72,0.45)] active:scale-95"
                >
                  {isUk ? 'Видалити' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Centered Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className="fixed left-1/2 top-1/2 z-[100] w-[85%] max-w-xs -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-purple-400/40 bg-[#160a2c]/95 px-4 py-3 text-center text-[0.82rem] font-bold text-white shadow-2xl backdrop-blur-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
