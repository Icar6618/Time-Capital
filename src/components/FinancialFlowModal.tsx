import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

export type CurrencyCode = 'USD' | 'UAH' | 'EUR' | 'GBP' | 'PLN' | 'CHF' | 'USDT';
export type TimeValuePeriod = 'hour' | 'day' | 'halfYear' | 'year';
type StreamType = 'income' | 'burn';
type StreamStatus = 'active' | 'planned';
type StreamFilter = 'all' | 'active' | 'planned';

export interface FinancialStream {
  id: string;
  name: string;
  description: string;
  amount: number;
  currency: CurrencyCode;
  type: StreamType;
  status: StreamStatus;
  accent: string;
  isExample?: boolean;
}

export interface HomeTimeValueWidgetConfig {
  enabled: boolean;
  period: TimeValuePeriod;
  currencySymbol: string;
  currencyCode: CurrencyCode;
  perHour: number;
  perDay: number;
  perHalfYear: number;
  perYear: number;
  addedToPhoneHome?: boolean;
}

interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateToUsd: number; // 1 USD = X currency
}

interface FinancialFlowModalProps {
  streams: FinancialStream[];
  onChangeStreams: React.Dispatch<React.SetStateAction<FinancialStream[]>>;
  homeWidget: HomeTimeValueWidgetConfig;
  onUpdateHomeWidget: (next: HomeTimeValueWidgetConfig) => void;
  onClose: () => void;
}

const DEFAULT_CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', symbol: '$', label: 'USD $', rateToUsd: 1 },
  { code: 'UAH', symbol: '₴', label: 'UAH ₴', rateToUsd: 45.2 },
  { code: 'EUR', symbol: '€', label: 'EUR €', rateToUsd: 0.92 },
  { code: 'GBP', symbol: '£', label: 'GBP £', rateToUsd: 0.79 },
  { code: 'PLN', symbol: 'zł', label: 'PLN zł', rateToUsd: 3.98 },
  { code: 'CHF', symbol: 'Fr', label: 'CHF Fr', rateToUsd: 0.88 },
  { code: 'USDT', symbol: '₮', label: 'USDT ₮', rateToUsd: 1 }
];

const STREAM_ACCENTS = ['#8b5cf6', '#6366f1', '#10b981', '#f59e0b', '#e11d48'];

const ROLE_PRESETS: {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  streams: Omit<FinancialStream, 'id'>[];
}[] = [
  {
    id: 'founder',
    icon: '🚀',
    title: 'Фаундер / Стартапер',
    subtitle: 'MRR / Перші продажі + Сервери й AI-API',
    streams: [
      {
        name: 'MRR / Перші продажі',
        description: 'Регулярна підписна виручка та перші оплати користувачів',
        amount: 2400,
        currency: 'USD',
        type: 'income',
        status: 'active',
        accent: '#10b981',
        isExample: true
      },
      {
        name: 'Сервери, AI-API та підписки',
        description: 'Хостинг, токени AI-моделей та сервіси для запуску продукту',
        amount: 650,
        currency: 'USD',
        type: 'burn',
        status: 'active',
        accent: '#e11d48',
        isExample: true
      }
    ]
  },
  {
    id: 'creator',
    icon: '🎧',
    title: 'Креатор / Музикант',
    subtitle: 'Монетизація / Роялті + Софт і просування',
    streams: [
      {
        name: 'Монетизація / Роялті',
        description: 'Стрімінги, інтеграції та виплати з платформ',
        amount: 1800,
        currency: 'USD',
        type: 'income',
        status: 'active',
        accent: '#8b5cf6',
        isExample: true
      },
      {
        name: 'Софт і просування',
        description: 'Підписки на плагіни, монтаж та таргетована реклама',
        amount: 420,
        currency: 'USD',
        type: 'burn',
        status: 'active',
        accent: '#e11d48',
        isExample: true
      }
    ]
  },
  {
    id: 'freelancer',
    icon: '💻',
    title: 'Фрилансер / Спеціаліст',
    subtitle: 'Оплата / Ретейнер + Податки й сервіси',
    streams: [
      {
        name: 'Оплата / Ретейнер',
        description: 'Постійні клієнти та проєктна розробка',
        amount: 2200,
        currency: 'USD',
        type: 'income',
        status: 'active',
        accent: '#10b981',
        isExample: true
      },
      {
        name: 'Податки й сервіси',
        description: 'Єдиний податок, комісії та робочі інструменти',
        amount: 350,
        currency: 'USD',
        type: 'burn',
        status: 'active',
        accent: '#f59e0b',
        isExample: true
      }
    ]
  }
];

function formatMoney(amount: number, symbol: string, decimals = 0, showPlus = true): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  if (amount < 0) return `-${symbol}${formatted}`;
  return `${showPlus ? '+' : ''}${symbol}${formatted}`;
}

export function FinancialFlowModal({
  streams,
  onChangeStreams,
  homeWidget,
  onUpdateHomeWidget,
  onClose
}: FinancialFlowModalProps) {
  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>(homeWidget.currencyCode);
  const [rates, setRates] = useState<Record<CurrencyCode, number>>({
    USD: 1,
    UAH: 45.2,
    EUR: 0.92,
    GBP: 0.79,
    PLN: 3.98,
    CHF: 0.88,
    USDT: 1
  });

  const [extraSlotsCount, setExtraSlotsCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('tc3_unlocked_slots_v1');
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as Record<string, number>;
      return parsed.finance_streams || 0;
    } catch {
      return 0;
    }
  });
  const maxSlots = 2 + extraSlotsCount;
  const [isUnlockSlotOpen, setIsUnlockSlotOpen] = useState(false);
  const [adSecLeft, setAdSecLeft] = useState<number | null>(null);
  const [filter, setFilter] = useState<StreamFilter>('all');
  const [isWidgetPromptDismissed, setIsWidgetPromptDismissed] = useState(false);

  // Create / Edit Stream modal
  const [isStreamModalOpen, setIsStreamModalOpen] = useState(false);
  const [editingStreamId, setEditingStreamId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formAmount, setFormAmount] = useState('350.00');
  const [formCurrency, setFormCurrency] = useState<CurrencyCode>('USD');
  const [formType, setFormType] = useState<StreamType>('income');
  const [formStatus, setFormStatus] = useState<StreamStatus>('active');
  const [formAccent, setFormAccent] = useState(STREAM_ACCENTS[0]);
  const [isFormCurrencyDropdownOpen, setIsFormCurrencyDropdownOpen] = useState(false);

  // Currencies & Rates modal
  const [isRatesModalOpen, setIsRatesModalOpen] = useState(false);
  const [isRefreshingRates, setIsRefreshingRates] = useState(false);
  const [ratesUpdatedLabel, setRatesUpdatedLabel] = useState<string>('Локальний курс');
  const [toastText, setToastText] = useState<string | null>(null);

  const fetchLiveRates = async (silent = false) => {
    setIsRefreshingRates(true);
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!res.ok) throw new Error('rate-fetch-failed');
      const data = (await res.json()) as { rates?: Record<string, number> };
      if (data.rates) {
        setRates((prev) => ({
          USD: 1,
          UAH: Number((data.rates?.UAH ?? prev.UAH).toFixed(2)),
          EUR: Number((data.rates?.EUR ?? prev.EUR).toFixed(4)),
          GBP: Number((data.rates?.GBP ?? prev.GBP).toFixed(4)),
          PLN: Number((data.rates?.PLN ?? prev.PLN).toFixed(4)),
          CHF: Number((data.rates?.CHF ?? prev.CHF).toFixed(4)),
          USDT: 1
        }));
        const now = new Date();
        setRatesUpdatedLabel(
          `Оновлено о ${String(now.getHours()).padStart(2, '0')}:${String(
            now.getMinutes()
          ).padStart(2, '0')}`
        );
        if (!silent) showToast('Актуальний курс оновлено 🌐');
      }
    } catch {
      if (!silent) showToast('Офлайн режим: використано локальний курс');
    } finally {
      setIsRefreshingRates(false);
    }
  };

  useEffect(() => {
    fetchLiveRates(true);
  }, []);

  const showToast = (msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const activeCurrencyMeta =
    DEFAULT_CURRENCIES.find((c) => c.code === displayCurrency) ?? DEFAULT_CURRENCIES[0];

  const convertToDisplay = (amount: number, from: CurrencyCode): number => {
    const inUsd = amount / (rates[from] || 1);
    return inUsd * (rates[displayCurrency] || 1);
  };

  const totals = useMemo(() => {
    let activeNet = 0;
    let plannedPotential = 0;

    streams.forEach((s) => {
      const converted = convertToDisplay(s.amount, s.currency);
      const signed = s.type === 'income' ? converted : -converted;
      if (s.status === 'active') activeNet += signed;
      else plannedPotential += signed;
    });

    return {
      activeNet,
      plannedPotential,
      perHour: activeNet / 160,
      perDay: activeNet / 30.42,
      perWorkDay: activeNet / 22,
      perWeek: (activeNet * 12) / 52,
      perHalfYear: activeNet * 6,
      perYear: activeNet * 12
    };
  }, [streams, displayCurrency, rates]);

  const filteredStreams = streams.filter((s) => {
    if (filter === 'active') return s.status === 'active';
    if (filter === 'planned') return s.status === 'planned';
    return true;
  });

  const unlockOneFinanceSlot = () => {
    const nextExtra = extraSlotsCount + 1;
    setExtraSlotsCount(nextExtra);
    try {
      const raw = localStorage.getItem('tc3_unlocked_slots_v1');
      const parsed = raw ? (JSON.parse(raw) as Record<string, number>) : {};
      parsed.finance_streams = nextExtra;
      localStorage.setItem('tc3_unlocked_slots_v1', JSON.stringify(parsed));
    } catch {
      // ignore
    }
    setIsUnlockSlotOpen(false);
    showToast('🔓 +1 слот «Фінансовий потік» відкрито!');
  };

  const handleBuySlotWithTime = () => {
    try {
      const raw = localStorage.getItem('tc3_core_state_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as { timeBalance?: number };
        const bal = parsed.timeBalance ?? 0;
        if (bal < 200) {
          showToast('Недостатньо $TIME (потрібно 200 $TIME)');
          return;
        }
        parsed.timeBalance = bal - 200;
        localStorage.setItem('tc3_core_state_v1', JSON.stringify(parsed));
      }
    } catch {
      // ignore
    }
    unlockOneFinanceSlot();
  };

  const handleWatchAdForSlot = () => {
    const adKey = `tc3_ad_views_${new Date().toISOString().slice(0, 10)}`;
    const used = Number(localStorage.getItem(adKey) || '0');
    if (used >= 2) {
      showToast('Ліміт реклами на сьогодні вичерпано (2/2)');
      return;
    }
    setAdSecLeft(5);
    const interval = window.setInterval(() => {
      setAdSecLeft((prev) => {
        if (prev === null || prev <= 1) {
          window.clearInterval(interval);
          try {
            localStorage.setItem(adKey, String(used + 1));
          } catch {
            // ignore
          }
          unlockOneFinanceSlot();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const openCreateModal = () => {
    if (streams.length >= maxSlots) {
      setIsUnlockSlotOpen(true);
      return;
    }
    setEditingStreamId(null);
    setFormName('');
    setFormDesc('');
    setFormAmount('350.00');
    setFormCurrency(displayCurrency);
    setFormType('income');
    setFormStatus('active');
    setFormAccent(STREAM_ACCENTS[0]);
    setIsFormCurrencyDropdownOpen(false);
    setIsStreamModalOpen(true);
  };

  const openEditModal = (s: FinancialStream) => {
    setEditingStreamId(s.id);
    setFormName(s.name);
    setFormDesc(s.description);
    setFormAmount(String(s.amount));
    setFormCurrency(s.currency);
    setFormType(s.type);
    setFormStatus(s.status);
    setFormAccent(s.accent);
    setIsFormCurrencyDropdownOpen(false);
    setIsStreamModalOpen(true);
  };

  const syncHomeWidget = (
    override?: Partial<Pick<HomeTimeValueWidgetConfig, 'enabled' | 'period' | 'addedToPhoneHome'>>
  ) => {
    onUpdateHomeWidget({
      enabled: override?.enabled ?? homeWidget.enabled,
      period: override?.period ?? homeWidget.period,
      addedToPhoneHome: override?.addedToPhoneHome ?? homeWidget.addedToPhoneHome,
      currencySymbol: activeCurrencyMeta.symbol,
      currencyCode: displayCurrency,
      perHour: totals.perHour,
      perDay: totals.perDay,
      perHalfYear: totals.perHalfYear,
      perYear: totals.perYear
    });
  };

  const handleSaveStream = () => {
    const cleanName = formName.trim() || 'Новий проєкт';
    const numeric = Math.max(0, Number(formAmount.replace(',', '.')) || 0);

    if (editingStreamId) {
      onChangeStreams((prev) =>
        prev.map((s) =>
          s.id === editingStreamId
            ? {
                ...s,
                name: cleanName,
                description: formDesc.trim(),
                amount: numeric,
                currency: formCurrency,
                type: formType,
                status: formStatus,
                accent: formAccent
              }
            : s
        )
      );
      showToast('Потік оновлено');
    } else {
      onChangeStreams((prev) => [
        ...prev,
        {
          id: `st-${Date.now()}`,
          name: cleanName,
          description: formDesc.trim() || 'Фінансовий потік',
          amount: numeric,
          currency: formCurrency,
          type: formType,
          status: formStatus,
          accent: formAccent
        }
      ]);
      showToast('Потік додано');
    }
    setIsStreamModalOpen(false);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = ROLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const created: FinancialStream[] = preset.streams.map((st, idx) => ({
      ...st,
      id: `preset-${Date.now()}-${idx}`
    }));
    onChangeStreams(created);
    showToast(`Додано 2 потоки: ${preset.title}`);
  };

  const sym = activeCurrencyMeta.symbol;

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Ambient Purple Glow */}
      <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header className="relative z-20 flex shrink-0 items-center justify-between px-4 pb-2.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Назад"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white"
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

        <div className="text-center">
          <h1 className="text-[1.05rem] font-extrabold tracking-tight text-white">
            Фінансовий потік
          </h1>
          <p className="text-[0.68rem] font-semibold text-purple-200/55">
            Центральний резервуар капіталу
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsRatesModalOpen(true)}
          aria-label="Налаштування валют"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 transition-colors hover:border-purple-400/50 hover:text-white"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-32 pt-1">
        {/* Currency Switcher Bar */}
        <div className="tc-card flex items-center justify-between gap-2 p-2">
          <div className="flex items-center gap-1 rounded-full bg-black/45 p-1">
            {(['USD', 'UAH'] as CurrencyCode[]).map((code) => {
              const active = displayCurrency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setDisplayCurrency(code)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[0.74rem] font-extrabold transition-all ${
                    active
                      ? 'border border-purple-300/60 bg-purple-600/45 text-white shadow-[0_0_14px_rgba(139,92,246,0.45)]'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  {code === 'USD' ? '$ USD' : '₴ UAH'}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsRatesModalOpen(true)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[0.7rem] font-bold text-white/80 transition-colors hover:border-purple-400/45 hover:text-white"
          >
            <span>🌐</span>
            <span>Валюти і курс</span>
            <span className="font-mono text-purple-200">
              {displayCurrency === 'UAH'
                ? `1$=${rates.UAH.toFixed(2)}₴`
                : `1${sym}=${(rates.UAH / (rates[displayCurrency] || 1)).toFixed(2)}₴`}
            </span>
          </button>
        </div>

        {/* Section Header: Фінансові потоки */}
        <div className="space-y-2.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base">💼</span>
              <h2 className="text-[0.98rem] font-extrabold text-white">Фінансові потоки</h2>
            </div>
            <p className="mt-0.5 text-[0.72rem] text-white/50">
              Фіксуй джерела грошей: діючі, зростаючі або ті, що тільки готуються до запуску.
            </p>
          </div>

          {/* Filter Pills + Create Stream CTA */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none]">
            <div className="flex shrink-0 items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Усі' },
                  { id: 'active', label: 'Активні' },
                  { id: 'planned', label: 'У планах' }
                ] as { id: StreamFilter; label: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`shrink-0 whitespace-nowrap cursor-pointer rounded-full border px-3 py-1.5 text-[0.73rem] font-bold transition-all ${
                      active
                        ? 'border-purple-400/65 bg-purple-500/25 text-white shadow-[0_0_14px_rgba(139,92,246,0.3)]'
                        : 'border-white/10 bg-white/[0.03] text-white/60 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="flex shrink-0 whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-full border border-purple-300/55 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 px-3 py-1.5 text-[0.73rem] font-extrabold text-white shadow-[0_0_18px_rgba(139,92,246,0.45)] transition-transform hover:scale-[1.02]"
            >
              <span>+ Створити потік</span>
              <span className="font-mono text-purple-200">
                {streams.length}/{Math.max(maxSlots, streams.length)}
              </span>
            </button>
          </div>
        </div>

        {/* Empty State: Quick Start by Role OR Streams List */}
        {streams.length === 0 ? (
          <div className="tc-card space-y-3.5 p-4 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-[0.7rem] font-extrabold text-purple-200">
              <span>✨</span>
              <span>Швидкий старт за роллю</span>
            </span>

            <div>
              <h3 className="text-[1rem] font-extrabold text-white">
                Запусти фінансову систему у 1 дотик
              </h3>
              <p className="mt-1 text-[0.72rem] leading-relaxed text-white/55">
                Додасть 1 дохід і 1 витрату в межах 2 безкоштовних слотів та одразу оживить Burn
                Rate й ставку години.
              </p>
            </div>

            <div className="space-y-2 text-left">
              {ROLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/35 p-3 transition-all hover:border-purple-400/50 hover:bg-purple-500/10"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-lg">
                      {preset.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[0.84rem] font-extrabold text-white">
                        {preset.title}
                      </p>
                      <p className="truncate text-[0.68rem] text-white/50">{preset.subtitle}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[0.72rem] font-bold text-purple-300">
                    Додати 2 потоки →
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="w-full cursor-pointer rounded-2xl border border-white/12 bg-white/[0.04] py-3 text-[0.8rem] font-bold text-white/85 transition-colors hover:border-purple-400/45 hover:text-white"
            >
              + Або створити потік вручну
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredStreams.length === 0 ? (
              <div className="tc-card p-5 text-center text-[0.78rem] text-white/50">
                У цій категорії потоків ще немає.
              </div>
            ) : (
              filteredStreams.map((stream) => {
                const converted = convertToDisplay(stream.amount, stream.currency);
                const isIncome = stream.type === 'income';
                return (
                  <div
                    key={stream.id}
                    className="tc-card space-y-3 p-4 transition-colors hover:border-purple-400/40"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        style={{
                          backgroundColor: `${stream.accent}28`,
                          borderColor: `${stream.accent}65`
                        }}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-base"
                      >
                        {stream.status === 'active' ? '⚡' : '🚀'}
                      </span>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[0.62rem] font-extrabold ${
                              stream.status === 'active'
                                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                                : 'border-purple-400/40 bg-purple-500/15 text-purple-200'
                            }`}
                          >
                            {stream.status === 'active' ? 'Активний' : 'У розробці'}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[0.62rem] font-extrabold ${
                              isIncome
                                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                                : 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {isIncome ? 'Дохід' : 'Витрата (Burn)'}
                          </span>
                          {stream.isExample && (
                            <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-2 py-0.5 text-[0.62rem] font-bold text-purple-200">
                              Приклад
                            </span>
                          )}
                        </div>

                        <p className="truncate text-[0.92rem] font-extrabold text-white">
                          {stream.name}
                        </p>
                        {stream.description && (
                          <p className="line-clamp-2 text-[0.72rem] text-white/50">
                            {stream.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/8 pt-2.5">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={`font-mono text-[1.08rem] font-black ${
                            isIncome ? 'text-white' : 'text-rose-400'
                          }`}
                        >
                          {formatMoney(isIncome ? converted : -converted, sym, 0)}
                        </span>
                        <span className="text-[0.7rem] text-white/45">/місяць</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(stream)}
                          aria-label="Редагувати потік"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white/70 hover:border-purple-400/50 hover:text-white"
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeStreams((prev) => prev.filter((item) => item.id !== stream.id))
                          }
                          aria-label="Видалити потік"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white/55 hover:border-rose-400/50 hover:text-rose-300"
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}


        {/* Summary Card 1: АКТИВНІ ПОТОКИ */}
        <div className="tc-card flex items-center justify-between gap-3 p-4">
          <div className="space-y-1">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
              Активні потоки
            </p>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`font-mono text-[1.45rem] font-black ${
                  totals.activeNet < 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {formatMoney(totals.activeNet, sym, 0)}
              </span>
              <span className="text-[0.74rem] text-white/50">/місяць</span>
            </div>
            <p className="text-[0.72rem] text-white/55">
              Загальний дохід на місяць:{' '}
              <span className="font-mono font-bold text-white">
                {formatMoney(totals.activeNet, sym, 0, false)}
              </span>
            </p>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-lg text-emerald-300">
            ⚡
          </span>
        </div>

        {/* Summary Card 2: В РОЗРОБЦІ / ГОТУЮТЬСЯ */}
        <div className="tc-card flex items-center justify-between gap-3 p-4">
          <div className="space-y-1">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
              В розробці / готуються
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-[1.45rem] font-black text-white">
                ~{formatMoney(totals.plannedPotential, sym, 0)}
              </span>
              <span className="text-[0.74rem] text-white/50">потенціал</span>
            </div>
            <p className="text-[0.72rem] text-white/55">
              Потенціал у розробці:{' '}
              <span className="font-mono font-bold text-purple-200">
                ~{formatMoney(totals.plannedPotential, sym, 0, false)}
              </span>
            </p>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-purple-400/35 bg-purple-500/15 text-lg text-purple-200">
            🚀
          </span>
        </div>


        {/* TOP: Скільки коштує твій час (at the very top of page) */}
        <div className="tc-card space-y-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[1rem] font-extrabold text-white">Скільки коштує твій час</h3>
              <p className="mt-0.5 text-[0.7rem] text-white/50">
                Підрахунок в основній валюті: {displayCurrency} ({sym})
              </p>
            </div>
            <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 font-mono text-[0.7rem] font-extrabold text-purple-200">
              {displayCurrency}
            </span>
          </div>

          <div className="space-y-2">
            {[
              { label: 'ЗА ГОДИНУ', meta: '160 год/міс', val: totals.perHour, dec: 2, highlight: true },
              { label: 'НА ДЕНЬ', meta: '30.42 дні', val: totals.perDay, dec: 2, highlight: false },
              { label: 'РОБ. ДЕНЬ', meta: '22 дні', val: totals.perWorkDay, dec: 2, highlight: false },
              { label: 'НА ТИЖДЕНЬ', meta: '52 тижні', val: totals.perWeek, dec: 2, highlight: false },
              { label: 'ЗА ПІВРОКУ', meta: '6 міс', val: totals.perHalfYear, dec: 0, highlight: false },
              { label: 'ЗА РІК', meta: '12 міс', val: totals.perYear, dec: 0, highlight: false }
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-2xl border border-white/8 bg-black/35 px-3.5 py-2.5"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/65">
                    {row.label}
                  </span>
                  <span className="font-mono text-[0.68rem] text-white/38">{row.meta}</span>
                </div>
                <span
                  className={`font-mono text-[0.9rem] font-black ${
                    row.val < 0
                      ? 'text-rose-400'
                      : row.highlight
                        ? 'text-emerald-400'
                        : 'text-white'
                  }`}
                >
                  {formatMoney(row.val, sym, row.val === 0 ? 0 : row.dec)}
                </span>
              </div>
            ))}
          </div>

          {/* Pin to Home Screen + Period Selector */}
          <div className="space-y-2 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-200/75">
                Період для головного екрану:
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextEnabled = !homeWidget.enabled;
                  syncHomeWidget({ enabled: nextEnabled });
                  showToast(
                    nextEnabled
                      ? 'Блок додано на головний екран 📌'
                      : 'Блок прибрано з головного екрану'
                  );
                }}
                className={`cursor-pointer rounded-full border px-3 py-1 text-[0.7rem] font-extrabold transition-all ${
                  homeWidget.enabled
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                    : 'border-purple-400/50 bg-purple-500/20 text-purple-100 hover:bg-purple-500/35'
                }`}
              >
                {homeWidget.enabled ? '✓ На головному' : '📌 На головний екран'}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'hour', label: 'За годину' },
                  { id: 'day', label: 'За день' },
                  { id: 'halfYear', label: 'Півроку' },
                  { id: 'year', label: 'Рік' }
                ] as { id: TimeValuePeriod; label: string }[]
              ).map((p) => {
                const active = homeWidget.period === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => syncHomeWidget({ period: p.id, enabled: true })}
                    className={`cursor-pointer rounded-xl border py-1.5 text-[0.68rem] font-bold transition-all ${
                      active
                        ? 'border-purple-300/75 bg-gradient-to-b from-[#a855f7]/75 to-[#6d28d9]/85 text-white shadow-[0_0_12px_rgba(168,85,247,0.45)]'
                        : 'border-white/10 bg-white/[0.04] text-white/60 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dedicated Phone Home Screen Widget Prompt (shown once user adds 2+ streams) */}
        {streams.length >= 2 && !isWidgetPromptDismissed && (
          <div className="rounded-[26px] border border-purple-400/45 bg-gradient-to-br from-[#2a1256]/85 via-[#170933]/90 to-[#0e0621]/95 p-4 shadow-[0_12px_32px_rgba(124,58,237,0.28)]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-purple-300/40 bg-purple-500/25 text-base">
                  📲
                </span>
                <div>
                  <p className="text-[0.64rem] font-extrabold uppercase tracking-widest text-purple-300">
                    Доступний віджет
                  </p>
                  <h3 className="text-[0.94rem] font-extrabold text-white">
                    Додай віджет на робочий стіл
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsWidgetPromptDismissed(true)}
                aria-label="Закрити"
                className="cursor-pointer text-xs text-white/45 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-[0.74rem] leading-relaxed text-white/65">
              Ти вже додав {streams.length} потоки — тепер можеш винести свою вартість часу як
              віджет на робочий стіл телефону, щоб бачити ціну кожної години.
            </p>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  syncHomeWidget({ enabled: true, addedToPhoneHome: true });
                  showToast('Віджет активовано для робочого столу 📲');
                }}
                className="tc-btn-primary flex-1 !px-3 !tracking-normal py-2.5 text-[0.74rem]"
              >
                {homeWidget.addedToPhoneHome
                  ? '✓ Віджет додано на стіл'
                  : '📲 Додати віджет на телефон'}
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Toast */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none absolute bottom-6 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-purple-400/45 bg-[#190c33]/95 px-4 py-2 text-[0.75rem] font-bold text-purple-100 shadow-lg backdrop-blur-md"
          >
            {toastText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create / Edit Stream Modal */}
      <AnimatePresence>
        {isStreamModalOpen && (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 px-3 pb-24 pt-4 backdrop-blur-md"
            onClick={() => setIsStreamModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card max-h-[90vh] w-full max-w-sm space-y-3.5 overflow-y-auto p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[1.08rem] font-extrabold text-white">
                    {editingStreamId ? 'Редагувати потік' : 'Створити потік'}
                  </h2>
                  <p className="mt-0.5 text-[0.7rem] text-white/50">
                    Фіксуй джерела грошей: діючі, зростаючі або ті, що тільки готуються до запуску.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsStreamModalOpen(false)}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-xs text-white/65 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <label className="block space-y-1">
                <span className="text-[0.66rem] font-extrabold uppercase tracking-wider text-white/55">
                  Назва потоку / бізнесу
                </span>
                <div className="tc-field h-11">
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Новий проєкт"
                    className="w-full bg-transparent text-[0.86rem] text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
              </label>

              <label className="block space-y-1">
                <span className="text-[0.66rem] font-extrabold uppercase tracking-wider text-white/55">
                  Опис / етап
                </span>
                <div className="tc-field h-11">
                  <input
                    type="text"
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Додатковий дохід..."
                    className="w-full bg-transparent text-[0.86rem] text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <span className="text-[0.66rem] font-extrabold uppercase tracking-wider text-white/55">
                    Сума на місяць
                  </span>
                  <div className="tc-field h-11">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={formAmount}
                      onChange={(e) => setFormAmount(e.target.value)}
                      placeholder="350.00"
                      className="w-full bg-transparent font-mono text-[0.88rem] font-extrabold text-emerald-300 placeholder:text-white/35 focus:outline-none"
                    />
                  </div>
                </label>

                <div className="relative space-y-1">
                  <span className="text-[0.66rem] font-extrabold uppercase tracking-wider text-white/55">
                    Валюта
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsFormCurrencyDropdownOpen((v) => !v)}
                    className="flex h-11 w-full cursor-pointer items-center justify-between rounded-2xl border border-white/12 bg-black/65 px-3 font-mono text-[0.82rem] font-bold text-white hover:border-purple-400/55"
                  >
                    <span>
                      {DEFAULT_CURRENCIES.find((c) => c.code === formCurrency)?.label ?? 'USD $'}
                    </span>
                    <span className="text-xs text-purple-300">⌄</span>
                  </button>

                  {isFormCurrencyDropdownOpen && (
                    <div className="absolute right-0 top-[70px] z-30 w-full rounded-2xl border border-purple-400/40 bg-[#130a26]/98 p-1.5 shadow-xl backdrop-blur-xl">
                      {DEFAULT_CURRENCIES.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setFormCurrency(c.code);
                            setIsFormCurrencyDropdownOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 font-mono text-[0.76rem] font-bold ${
                            formCurrency === c.code
                              ? 'bg-purple-500/30 text-white'
                              : 'text-white/75 hover:bg-white/[0.06]'
                          }`}
                        >
                          <span>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Тип потоку */}
              <div className="space-y-1.5">
                <span className="text-[0.66rem] font-extrabold uppercase tracking-wider text-white/55">
                  Тип потоку (Cash Flow)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormType('income')}
                    className={`cursor-pointer rounded-full border py-2.5 text-[0.78rem] font-extrabold transition-all ${
                      formType === 'income'
                        ? 'border-emerald-400/65 bg-emerald-500/20 text-emerald-200'
                        : 'border-white/12 bg-white/[0.03] text-white/60 hover:text-white'
                    }`}
                  >
                    Дохід (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormType('burn')}
                    className={`cursor-pointer rounded-full border py-2.5 text-[0.78rem] font-extrabold transition-all ${
                      formType === 'burn'
                        ? 'border-rose-400/65 bg-rose-500/20 text-rose-200'
                        : 'border-white/12 bg-white/[0.03] text-white/60 hover:text-white'
                    }`}
                  >
                    Витрата (− Burn)
                  </button>
                </div>
              </div>

              {/* Статус потоку */}
              <div className="space-y-1.5">
                <span className="text-[0.66rem] font-extrabold uppercase tracking-wider text-white/55">
                  Статус потоку
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormStatus('active')}
                    className={`cursor-pointer rounded-full border py-2.5 text-[0.78rem] font-extrabold transition-all ${
                      formStatus === 'active'
                        ? 'border-emerald-400/65 bg-emerald-500/20 text-emerald-200'
                        : 'border-white/12 bg-white/[0.03] text-white/60 hover:text-white'
                    }`}
                  >
                    ⚡ Активний
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormStatus('planned')}
                    className={`cursor-pointer rounded-full border py-2.5 text-[0.78rem] font-extrabold transition-all ${
                      formStatus === 'planned'
                        ? 'border-purple-400/65 bg-purple-500/25 text-purple-100'
                        : 'border-white/12 bg-white/[0.03] text-white/60 hover:text-white'
                    }`}
                  >
                    🚀 У розробці
                  </button>
                </div>
              </div>

              {/* Колірний акцент */}
              <div className="space-y-1.5">
                <span className="text-[0.66rem] font-extrabold uppercase tracking-wider text-white/55">
                  Колірний акцент
                </span>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  {STREAM_ACCENTS.map((color) => {
                    const active = formAccent === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormAccent(color)}
                        style={{ backgroundColor: color }}
                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm font-black text-white transition-transform ${
                          active ? 'scale-110 ring-2 ring-white' : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        {active ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsStreamModalOpen(false)}
                  className="tc-btn-secondary !px-2 !tracking-normal py-2.5 text-[0.76rem]"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={handleSaveStream}
                  className="tc-btn-primary !px-2 !tracking-normal py-2.5 text-[0.76rem]"
                >
                  Зберегти потік
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Currencies & Exchange Rates Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isRatesModalOpen && (
              <div
                className="fixed inset-0 z-[160] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-3 py-6 backdrop-blur-md"
                onClick={() => setIsRatesModalOpen(false)}
              >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card max-h-full w-full max-w-[390px] space-y-3 overflow-y-auto p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[1.02rem] font-extrabold text-white">
                  Валюти та курс (7 валют)
                </h2>
                <button
                  type="button"
                  onClick={() => setIsRatesModalOpen(false)}
                  className="cursor-pointer text-sm text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-[0.72rem] text-white/55">
                  Курси перераховано відносно <strong className="text-white">1 {displayCurrency}</strong>.
                </p>
                <button
                  type="button"
                  disabled={isRefreshingRates}
                  onClick={() => fetchLiveRates(false)}
                  className="shrink-0 cursor-pointer rounded-full border border-purple-400/40 bg-purple-500/15 px-2.5 py-1 text-[0.65rem] font-bold text-purple-200 hover:bg-purple-500/30 disabled:opacity-50"
                >
                  {isRefreshingRates ? 'Оновлення...' : '🔄 Оновити'}
                </button>
              </div>

              <p className="font-mono text-[0.64rem] text-white/40">{ratesUpdatedLabel}</p>

              <div className="space-y-2">
                {DEFAULT_CURRENCIES.map((c) => {
                  const isActive = displayCurrency === c.code;
                  const baseRateUsd = rates[displayCurrency] || 1;
                  const relativeRate = (rates[c.code] || 1) / baseRateUsd;
                  const formattedRelative =
                    relativeRate >= 10
                      ? Number(relativeRate.toFixed(2))
                      : Number(relativeRate.toFixed(3));

                  return (
                    <div
                      key={c.code}
                      className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 ${
                        isActive
                          ? 'border-purple-400/60 bg-purple-500/15'
                          : 'border-white/10 bg-white/[0.03]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setDisplayCurrency(c.code)}
                        className="flex flex-1 cursor-pointer items-center gap-2 text-left"
                      >
                        <span className="font-mono text-[0.84rem] font-extrabold text-white">
                          {c.label}
                        </span>
                        {isActive && (
                          <span className="rounded-full bg-purple-500/35 px-2 py-0.5 text-[0.6rem] font-bold text-purple-100">
                            Основна
                          </span>
                        )}
                      </button>

                      {isActive ? (
                        <span className="font-mono text-[0.76rem] font-bold text-purple-200">
                          1.00
                        </span>
                      ) : (
                        <input
                          type="number"
                          step="0.01"
                          value={formattedRelative}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (val > 0) {
                              setRates((prev) => ({
                                ...prev,
                                [c.code]: val * (prev[displayCurrency] || 1)
                              }));
                            }
                          }}
                          className="w-24 rounded-xl border border-white/12 bg-black/50 px-2 py-1 text-right font-mono text-[0.78rem] font-bold text-purple-200 focus:border-purple-400/60 focus:outline-none"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsRatesModalOpen(false)}
                className="tc-btn-primary py-2.5 text-[0.76rem]"
              >
                Готово
              </button>
            </motion.div>
          </div>
        )}
          </AnimatePresence>,
          document.body
        )}
      {/* Unlock Extra Finance Stream Slot Modal */}
      <AnimatePresence>
        {isUnlockSlotOpen && (
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => {
              if (adSecLeft === null) setIsUnlockSlotOpen(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-[340px] space-y-4 border-purple-400/40 bg-[#120724] p-5 text-center"
            >
              <p className="text-[1rem] font-extrabold text-white">
                🔓 Відкрити +1 фінансовий потік
              </p>
              <p className="text-[0.78rem] text-white/65">
                Безкоштовно доступно 2 потоки (зараз {streams.length}/{maxSlots}). Відкрий додатковий слот за{' '}
                <span className="font-mono font-bold text-amber-300">200 $TIME</span> або за перегляд рекламного відео!
              </p>

              {adSecLeft !== null ? (
                <div className="rounded-2xl border border-purple-400/45 bg-purple-500/15 py-4 text-[0.82rem] font-extrabold text-purple-100">
                  🎬 Тестова реклама… {adSecLeft} с
                </div>
              ) : (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleBuySlotWithTime}
                    className="w-full cursor-pointer rounded-full border border-amber-400/55 bg-amber-500/20 py-2.5 text-[0.8rem] font-extrabold text-amber-200 hover:bg-amber-500/30"
                  >
                    🪙 Відкрити за 200 $TIME
                  </button>
                  <button
                    type="button"
                    onClick={handleWatchAdForSlot}
                    className="w-full cursor-pointer rounded-full border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 py-2.5 text-[0.8rem] font-extrabold text-white"
                  >
                    🎬 Відкрити за рекламне відео
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsUnlockSlotOpen(false)}
                    className="w-full cursor-pointer py-1.5 text-[0.74rem] font-bold text-white/50 hover:text-white"
                  >
                    Скасувати
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
