import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CALC_BLOCKS,
  STARTUP_CALCULATORS,
  type StartupCalculatorDef
} from '../data/startupCalculators';

interface StartupCalculatorsModalProps {
  onClose: () => void;
}

interface SavedPreset {
  id: string;
  calcId: number;
  name: string;
  values: Record<string, number>;
  customLabels: Record<string, string>;
  customCoeffPct: number;
  greenThreshold: number;
  yellowThreshold: number;
  higherIsBetter: boolean;
  resultDisplay: string;
  zone: 'green' | 'yellow' | 'red';
  createdAt: string;
}

const PRESETS_STORAGE_KEY = 'tc3_startup_calc_presets_v1';

function loadPresets(): SavedPreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function savePresetsToStorage(list: SavedPreset[]) {
  try {
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

function evaluateZone(
  value: number,
  green: number,
  yellow: number,
  higherIsBetter: boolean
): 'green' | 'yellow' | 'red' {
  if (!Number.isFinite(value)) return 'yellow';
  if (higherIsBetter) {
    if (value >= green) return 'green';
    if (value >= yellow) return 'yellow';
    return 'red';
  }
  if (value <= green) return 'green';
  if (value <= yellow) return 'yellow';
  return 'red';
}

const ZONE_META = {
  green: {
    label: 'Зелена зона · Норма',
    dot: 'bg-emerald-400',
    badge: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
    card: 'border-emerald-400/35 bg-gradient-to-br from-emerald-950/50 via-[#150d26] to-[#120920]'
  },
  yellow: {
    label: 'Жовта зона · Ризик',
    dot: 'bg-amber-400',
    badge: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
    card: 'border-amber-400/35 bg-gradient-to-br from-amber-950/45 via-[#150d26] to-[#120920]'
  },
  red: {
    label: 'Червона зона · Критично',
    dot: 'bg-rose-400',
    badge: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    card: 'border-rose-400/35 bg-gradient-to-br from-rose-950/45 via-[#150d26] to-[#120920]'
  }
} as const;

export function StartupCalculatorsModal({ onClose }: StartupCalculatorsModalProps) {
  const [viewTab, setViewTab] = useState<'catalog' | 'presets'>('catalog');
  const [selectedBlock, setSelectedBlock] = useState<string>(CALC_BLOCKS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeCalc, setActiveCalc] = useState<StartupCalculatorDef | null>(null);

  // Active calculator state
  const [values, setValues] = useState<Record<string, number>>({});
  const [customLabels, setCustomLabels] = useState<Record<string, string>>({});
  const [customCoeffPct, setCustomCoeffPct] = useState<number>(0);
  const [greenThreshold, setGreenThreshold] = useState<number>(0);
  const [yellowThreshold, setYellowThreshold] = useState<number>(0);
  const [higherIsBetter, setHigherIsBetter] = useState<boolean>(true);

  // Customization drawers
  const [showFormulaEditor, setShowFormulaEditor] = useState(false);
  const [showThresholdsEditor, setShowThresholdsEditor] = useState(false);
  const [showSaveBar, setShowSaveBar] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Saved presets
  const [presets, setPresets] = useState<SavedPreset[]>(() => loadPresets());
  const [confirmDeletePreset, setConfirmDeletePreset] = useState<SavedPreset | null>(null);

  const openCalculator = (calc: StartupCalculatorDef, preset?: SavedPreset) => {
    setActiveCalc(calc);
    const defaults: Record<string, number> = {};
    calc.fields.forEach((field) => {
      defaults[field.key] = field.defaultValue;
    });
    setValues(preset ? { ...defaults, ...preset.values } : defaults);
    setCustomLabels(preset ? { ...preset.customLabels } : {});
    setCustomCoeffPct(preset ? preset.customCoeffPct : 0);
    setGreenThreshold(preset ? preset.greenThreshold : calc.greenThreshold);
    setYellowThreshold(preset ? preset.yellowThreshold : calc.yellowThreshold);
    setHigherIsBetter(preset ? preset.higherIsBetter : calc.higherIsBetter);
    setShowFormulaEditor(false);
    setShowThresholdsEditor(false);
    setShowSaveBar(false);
    setPresetName(preset ? preset.name : '');
    setSaveToast(null);
  };

  const resetActiveCalc = () => {
    if (!activeCalc) return;
    openCalculator(activeCalc);
  };

  const filteredCalcs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STARTUP_CALCULATORS.filter((c) => {
      if (selectedBlock !== CALC_BLOCKS[0] && c.block !== selectedBlock) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.formulaText.toLowerCase().includes(q) ||
        c.whereUseful.toLowerCase().includes(q) ||
        String(c.id) === q
      );
    });
  }, [selectedBlock, searchQuery]);

  const computed = useMemo(() => {
    if (!activeCalc) return null;
    const raw = activeCalc.compute(values);
    const multiplier = 1 + customCoeffPct / 100;
    const adjustedValue = raw.value * multiplier;
    const zone = evaluateZone(adjustedValue, greenThreshold, yellowThreshold, higherIsBetter);
    const adjustedDisplay =
      customCoeffPct !== 0
        ? `${adjustedValue.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${activeCalc.unit}`.trim()
        : raw.display;
    return {
      ...raw,
      adjustedValue,
      adjustedDisplay,
      zone
    };
  }, [activeCalc, values, customCoeffPct, greenThreshold, yellowThreshold, higherIsBetter]);

  const handleSavePreset = () => {
    if (!activeCalc || !computed) return;
    const cleanName = presetName.trim() || `${activeCalc.title} · Сценарій`;
    const nextPreset: SavedPreset = {
      id: `preset-${Date.now()}`,
      calcId: activeCalc.id,
      name: cleanName,
      values: { ...values },
      customLabels: { ...customLabels },
      customCoeffPct,
      greenThreshold,
      yellowThreshold,
      higherIsBetter,
      resultDisplay: computed.adjustedDisplay,
      zone: computed.zone,
      createdAt: new Date().toLocaleDateString('uk-UA')
    };
    const updated = [nextPreset, ...presets];
    setPresets(updated);
    savePresetsToStorage(updated);
    setShowSaveBar(false);
    setPresetName('');
    setSaveToast('Збережено в «Мої розрахунки»');
    window.setTimeout(() => setSaveToast(null), 2200);
  };

  const handleDeletePreset = (id: string) => {
    const updated = presets.filter((p) => p.id !== id);
    setPresets(updated);
    savePresetsToStorage(updated);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[130] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white shadow-[0_0_60px_rgba(0,0,0,0.9)]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(124, 58, 237, 0.24) 0%, rgba(8, 4, 18, 0) 48%)'
      }}
    >
      {/* Top Bar (Notes style) */}
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={() => {
            if (activeCalc) {
              setActiveCalc(null);
            } else {
              onClose();
            }
          }}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white active:scale-95"
          aria-label="Назад"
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

        {activeCalc ? (
          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-[0.98rem] font-extrabold text-white">
              {activeCalc.title}
            </h1>
            <p className="truncate text-[0.68rem] text-white/50">
              #{activeCalc.id} · {activeCalc.block}
            </p>
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {activeCalc ? (
          <button
            type="button"
            onClick={resetActiveCalc}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[0.92rem] font-bold text-white/85 active:scale-95"
            title="Скинути до стандартних"
          >
            ↺
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen((v) => {
                if (v) setSearchQuery('');
                return !v;
              });
            }}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
              isSearchOpen
                ? 'border-purple-400/60 bg-purple-500/25 text-white'
                : 'border-white/15 bg-white/[0.06] text-white/85'
            }`}
            aria-label="Пошук"
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
        )}
      </div>

      {/* Body */}
      {!activeCalc ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Large Notes-style Title */}
          <div className="px-4 pb-2 pt-1">
            <h1 className="text-[1.75rem] font-black tracking-tight text-white">
              {viewTab === 'catalog' ? 'Калькулятори' : 'Мої розрахунки'}
            </h1>
          </div>

          {viewTab === 'catalog' ? (
            <>
              {/* Collapsible Search */}
              {isSearchOpen && (
                <div className="px-4 pb-2.5">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Пошук (LTV, CAC, Runway, ROI...)"
                    autoFocus
                    className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-[0.82rem] text-white placeholder-white/40 outline-none focus:border-purple-400/60"
                  />
                </div>
              )}

              {/* Horizontal Category Pills (Notes style) */}
              <div className="flex gap-2 overflow-x-auto px-4 pb-3 pt-0.5 no-scrollbar">
                {CALC_BLOCKS.map((block) => {
                  const active = selectedBlock === block;
                  const shortLabel = block === CALC_BLOCKS[0] ? 'Усі' : block;
                  return (
                    <button
                      key={block}
                      type="button"
                      onClick={() => setSelectedBlock(block)}
                      className={`shrink-0 rounded-full border px-4 py-2 text-[0.76rem] font-bold transition ${
                        active
                          ? 'border-purple-400/75 bg-purple-600/30 text-white shadow-[0_0_16px_rgba(168,85,247,0.35)]'
                          : 'border-white/10 bg-white/[0.04] text-white/65 hover:text-white'
                      }`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* 2-Column Notes-style Grid */}
              <div className="flex-1 overflow-y-auto px-4 pb-6">
                <div className="grid grid-cols-2 gap-3">
                  {filteredCalcs.map((calc) => (
                    <button
                      key={calc.id}
                      type="button"
                      onClick={() => openCalculator(calc)}
                      className="tc-card flex min-h-[148px] flex-col justify-between !rounded-[22px] p-4 text-left transition hover:border-purple-300/45 active:scale-[0.98]"
                    >
                      <div>
                        <p className="line-clamp-2 text-[0.92rem] font-extrabold leading-snug text-white">
                          {calc.title}
                        </p>
                        <p className="mt-2 line-clamp-3 text-[0.73rem] leading-relaxed text-white/55">
                          {calc.formulaText}
                        </p>
                      </div>
                      <p className="mt-3 truncate text-[0.68rem] font-semibold text-white/40">
                        #{calc.id} · {calc.unit || 'Метрика'}
                      </p>
                    </button>
                  ))}
                </div>

                {filteredCalcs.length === 0 && (
                  <div className="tc-card !rounded-[22px] p-6 text-center text-[0.82rem] text-white/60">
                    Нічого не знайдено за запитом «{searchQuery}»
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Saved Presets Tab (2-Column Notes-style Grid) */
            <div className="flex-1 overflow-y-auto px-4 pb-6 pt-1">
              {presets.length === 0 ? (
                <div className="tc-card !rounded-[22px] p-6 text-center">
                  <p className="text-[1.4rem]">💾</p>
                  <p className="mt-2 text-[0.88rem] font-bold text-white">
                    Ще немає збережених розрахунків
                  </p>
                  <p className="mt-1 text-[0.74rem] text-white/55">
                    Відкрий будь-який калькулятор, підлаштуй цифри під свій проєкт і натисни «Пресет».
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {presets.map((preset) => {
                    const calc = STARTUP_CALCULATORS.find((c) => c.id === preset.calcId);
                    if (!calc) return null;
                    const meta = ZONE_META[preset.zone];
                    return (
                      <div
                        key={preset.id}
                        className="tc-card relative flex min-h-[148px] flex-col justify-between !rounded-[22px] p-4"
                      >
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePreset(preset)}
                          className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full text-[0.7rem] text-white/40 hover:bg-white/10 hover:text-rose-300"
                          title="Видалити пресет"
                        >
                          ✕
                        </button>
                        <button
                          type="button"
                          onClick={() => openCalculator(calc, preset)}
                          className="flex flex-1 flex-col justify-between text-left"
                        >
                          <div className="pr-5">
                            <div className="flex items-center gap-1.5">
                              <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`} />
                              <p className="line-clamp-2 text-[0.88rem] font-extrabold leading-snug text-white">
                                {preset.name}
                              </p>
                            </div>
                            <p className="mt-2 text-[0.95rem] font-black text-purple-200">
                              {preset.resultDisplay}
                            </p>
                          </div>
                          <p className="mt-3 truncate text-[0.68rem] font-semibold text-white/40">
                            {preset.createdAt}
                          </p>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Bottom Bar (Notes / Tasks style) */}
          <div className="grid grid-cols-2 border-t border-white/10 bg-[#0b0516]/95 pb-[max(env(safe-area-inset-bottom,0px),12px)] pt-2.5 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setViewTab('catalog')}
              className={`flex flex-col items-center justify-center gap-1 transition ${
                viewTab === 'catalog' ? 'text-white' : 'text-white/45 hover:text-white/75'
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill={viewTab === 'catalog' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="3" width="16" height="18" rx="3" />
                <line x1="8" y1="8" x2="16" y2="8" stroke={viewTab === 'catalog' ? '#0b0516' : 'currentColor'} />
                <line x1="8" y1="12" x2="16" y2="12" stroke={viewTab === 'catalog' ? '#0b0516' : 'currentColor'} />
                <line x1="8" y1="16" x2="12" y2="16" stroke={viewTab === 'catalog' ? '#0b0516' : 'currentColor'} />
              </svg>
              <span className="text-[0.72rem] font-extrabold">Калькулятори</span>
            </button>

            <button
              type="button"
              onClick={() => setViewTab('presets')}
              className={`flex flex-col items-center justify-center gap-1 transition ${
                viewTab === 'presets' ? 'text-white' : 'text-white/45 hover:text-white/75'
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill={viewTab === 'presets' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" stroke={viewTab === 'presets' ? '#0b0516' : 'currentColor'} />
                <polyline points="7 3 7 8 15 8" stroke={viewTab === 'presets' ? '#0b0516' : 'currentColor'} />
              </svg>
              <span className="text-[0.72rem] font-extrabold">
                Мої розрахунки{presets.length > 0 ? ` (${presets.length})` : ''}
              </span>
            </button>
          </div>
        </div>
      ) : (
        /* Interactive Calculator Screen */
        <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-10 pt-3">
          {computed && (
            <div className={`rounded-3xl border p-4 shadow-xl ${ZONE_META[computed.zone].card}`}>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-extrabold ${ZONE_META[computed.zone].badge}`}
                >
                  <span className={`h-2 w-2 rounded-full ${ZONE_META[computed.zone].dot}`} />
                  {ZONE_META[computed.zone].label}
                </span>
                {customCoeffPct !== 0 && (
                  <span className="rounded-full border border-purple-400/40 bg-purple-500/20 px-2 py-0.5 text-[0.65rem] font-bold text-purple-200">
                    Коеф: {customCoeffPct > 0 ? `+${customCoeffPct}%` : `${customCoeffPct}%`}
                  </span>
                )}
              </div>

              <div className="mt-3 text-[1.85rem] font-black tracking-tight text-white">
                {computed.adjustedDisplay}
              </div>

              {computed.hint && (
                <p className="mt-1 text-[0.76rem] font-semibold text-white/75">{computed.hint}</p>
              )}

              <div className="mt-3 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-[0.71rem] text-white/70">
                <span className="font-bold text-purple-300">Формула:</span> {activeCalc.formulaText}
              </div>
              <p className="mt-2 text-[0.72rem] leading-relaxed text-white/55">
                {activeCalc.whereUseful}
              </p>
            </div>
          )}

          {/* 3 Customization Action Pills */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setShowFormulaEditor((v) => !v);
                setShowThresholdsEditor(false);
                setShowSaveBar(false);
              }}
              className={`tc-card cursor-pointer !rounded-2xl px-2 py-2.5 text-[0.7rem] font-extrabold transition ${
                showFormulaEditor
                  ? '!border-purple-300/65 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              ✏️ Формула
            </button>
            <button
              type="button"
              onClick={() => {
                setShowThresholdsEditor((v) => !v);
                setShowFormulaEditor(false);
                setShowSaveBar(false);
              }}
              className={`tc-card cursor-pointer !rounded-2xl px-2 py-2.5 text-[0.7rem] font-extrabold transition ${
                showThresholdsEditor
                  ? '!border-purple-300/65 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              🎯 Свої норми
            </button>
            <button
              type="button"
              onClick={() => {
                setShowSaveBar((v) => !v);
                setShowFormulaEditor(false);
                setShowThresholdsEditor(false);
              }}
              className={`tc-card cursor-pointer !rounded-2xl px-2 py-2.5 text-[0.7rem] font-extrabold transition ${
                showSaveBar
                  ? '!border-amber-300/65 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              💾 Пресет
            </button>
          </div>

          {saveToast && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-center text-[0.76rem] font-bold text-emerald-200">
              ✓ {saveToast}
            </div>
          )}

          {/* Mode 2: Formula & Variable Customizer */}
          {showFormulaEditor && (
            <div className="space-y-3 rounded-2xl border border-purple-400/30 bg-purple-950/25 p-3.5">
              <p className="text-[0.76rem] font-extrabold text-purple-200">
                ✏️ Конструктор змінних і коефіцієнта
              </p>
              <div className="space-y-2">
                {activeCalc.fields.map((field) => (
                  <div key={field.key} className="space-y-1">
                    <label className="text-[0.68rem] text-white/55">
                      Перейменувати «{field.label}»:
                    </label>
                    <input
                      type="text"
                      value={customLabels[field.key] ?? ''}
                      onChange={(e) =>
                        setCustomLabels((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.label}
                      className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-[0.78rem] text-white placeholder-white/35 outline-none focus:border-purple-400/60"
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-1 border-t border-white/10 pt-2.5">
                <div className="flex items-center justify-between text-[0.72rem]">
                  <span className="font-bold text-white/80">
                    Власний коефіцієнт (податок / комісія %):
                  </span>
                  <span className="font-extrabold text-purple-200">
                    {customCoeffPct > 0 ? `+${customCoeffPct}%` : `${customCoeffPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-50}
                  max={50}
                  step={0.5}
                  value={customCoeffPct}
                  onChange={(e) => setCustomCoeffPct(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
            </div>
          )}

          {/* Mode 3: Custom Target Thresholds */}
          {showThresholdsEditor && (
            <div className="space-y-3 rounded-2xl border border-purple-400/30 bg-purple-950/25 p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[0.76rem] font-extrabold text-purple-200">
                  🎯 Свої норми та бенчмарки
                </p>
                <button
                  type="button"
                  onClick={() => setHigherIsBetter((v) => !v)}
                  className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[0.66rem] font-bold text-white/80"
                >
                  {higherIsBetter ? '↑ Більше = краще' : '↓ Менше = краще'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[0.68rem] font-bold text-emerald-300">
                    🟢 Зелена зона ({higherIsBetter ? '≥' : '≤'})
                  </label>
                  <input
                    type="number"
                    value={greenThreshold}
                    onChange={(e) => setGreenThreshold(Number(e.target.value))}
                    className="w-full rounded-xl border border-emerald-400/30 bg-black/30 px-3 py-2 text-[0.82rem] font-bold text-white outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[0.68rem] font-bold text-amber-300">
                    🟡 Жовта зона ({higherIsBetter ? '≥' : '≤'})
                  </label>
                  <input
                    type="number"
                    value={yellowThreshold}
                    onChange={(e) => setYellowThreshold(Number(e.target.value))}
                    className="w-full rounded-xl border border-amber-400/30 bg-black/30 px-3 py-2 text-[0.82rem] font-bold text-white outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Mode 4: Save Preset */}
          {showSaveBar && (
            <div className="space-y-2.5 rounded-2xl border border-amber-400/30 bg-amber-950/20 p-3.5">
              <p className="text-[0.76rem] font-extrabold text-amber-200">
                💾 Зберегти у «Мої розрахунки»
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="Напр.: Сценарій А · запуск реклами в TikTok"
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-[0.8rem] text-white placeholder-white/35 outline-none focus:border-amber-400/60"
                />
                <button
                  type="button"
                  onClick={handleSavePreset}
                  className="shrink-0 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2 text-[0.76rem] font-extrabold text-black active:scale-95"
                >
                  Зберегти
                </button>
              </div>
            </div>
          )}

          {/* Mode 1: Live Inputs & Sliders (What-If) */}
          <div className="space-y-3">
            {activeCalc.fields.map((field) => {
              const currentVal = values[field.key] ?? field.defaultValue;
              const displayLabel = customLabels[field.key]?.trim() || field.label;
              return (
                <div
                  key={field.key}
                  className="tc-card !rounded-2xl p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[0.78rem] font-bold text-white/85">
                      {displayLabel}
                    </label>
                    <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-black/35 px-2.5 py-1">
                      <input
                        type="number"
                        value={currentVal}
                        step={field.step}
                        onChange={(e) => {
                          const num = Number(e.target.value);
                          setValues((prev) => ({
                            ...prev,
                            [field.key]: Number.isFinite(num) ? num : 0
                          }));
                        }}
                        className="w-20 bg-transparent text-right text-[0.84rem] font-extrabold text-white outline-none"
                      />
                      {field.suffix && (
                        <span className="text-[0.72rem] font-bold text-purple-300">
                          {field.suffix}
                        </span>
                      )}
                    </div>
                  </div>
                  <input
                    type="range"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={Math.min(field.max, Math.max(field.min, currentVal))}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [field.key]: Number(e.target.value)
                      }))
                    }
                    className="mt-3 w-full accent-purple-500"
                  />
                  <div className="mt-0.5 flex justify-between text-[0.64rem] text-white/40">
                    <span>
                      {field.min.toLocaleString('en-US')}
                      {field.suffix}
                    </span>
                    <span>
                      {field.max.toLocaleString('en-US')}
                      {field.suffix}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Confirm Delete Preset Modal */}
      {confirmDeletePreset && (
        <div
          onClick={() => setConfirmDeletePreset(null)}
          className="fixed inset-0 z-[120] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-modal-glass w-full max-w-sm space-y-4 rounded-[26px] border border-rose-400/35 p-5 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/40 bg-rose-500/15 text-2xl">
              🗑️
            </div>
            <div className="space-y-1">
              <h3 className="text-[0.98rem] font-extrabold text-white">
                Видалити розрахунок?
              </h3>
              <p className="text-[0.78rem] leading-relaxed text-white/65">
                Ти точно хочеш видалити пресет «{confirmDeletePreset.name}»?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeletePreset(null)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.8rem] font-bold text-white/85 transition active:scale-95"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeletePreset(confirmDeletePreset.id);
                  setConfirmDeletePreset(null);
                }}
                className="cursor-pointer rounded-full border border-rose-400/50 bg-rose-600/80 py-2.5 text-[0.8rem] font-extrabold text-white transition active:scale-95"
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
