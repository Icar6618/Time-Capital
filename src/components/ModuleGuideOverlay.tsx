import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getAppLanguage } from '../utils/appLanguage';
import { getMascotSrc, type MascotKey } from '../utils/mascot';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

export type GuideModuleId =
  | 'schedule'
  | 'missions'
  | 'notes'
  | 'finance'
  | 'timers'
  | 'recipes'
  | 'cook-vs-buy'
  | 'travel-gear'
  | 'time-capsule'
  | 'calculators';

interface GuideStep {
  titleUk: string;
  titleEn: string;
  hintUk: string;
  hintEn: string;
  matchPattern: RegExp | 'any';
}

interface GuideDef {
  mascot: MascotKey;
  titleUk: string;
  titleEn: string;
  rewardTime: number;
  steps: [GuideStep, GuideStep, GuideStep];
}

const MODULE_GUIDES: Record<GuideModuleId, GuideDef> = {
  timers: {
    mascot: 'at_100',
    titleUk: 'Таймери та Секундомір',
    titleEn: 'Timers & Stopwatch',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Обери категорію пресетів',
        titleEn: '1. Pick a preset category',
        hintUk: 'Натисни на підсвічену вкладку зверху.',
        hintEn: 'Tap the highlighted tab at the top.',
        matchPattern: /побут|кухн|пресет|фокус|kitchen|preset|focus/i
      },
      {
        titleUk: '2. Перемкни на Секундомір',
        titleEn: '2. Switch to Stopwatch',
        hintUk: 'Натисни на підсвічену кнопку «Секундомір».',
        hintEn: 'Tap the highlighted "Stopwatch" button.',
        matchPattern: /секундом|stopwatch/i
      },
      {
        titleUk: '3. Запусти відлік',
        titleEn: '3. Start the timer',
        hintUk: 'Натисни на підсвічену кнопку запуску.',
        hintEn: 'Tap the highlighted Start button.',
        matchPattern: /старт|запусти|start|play/i
      }
    ]
  },
  schedule: {
    mascot: 'time_to_act',
    titleUk: 'Розклад і Календар',
    titleEn: 'Schedule & Calendar',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Зміни масштаб часу',
        titleEn: '1. Switch time scale',
        hintUk: 'Натисни на підсвічену кнопку «Тиждень» або «Місяць».',
        hintEn: 'Tap the highlighted "Week" or "Month" button.',
        matchPattern: /тижд|місяц|рік|week|month|year/i
      },
      {
        titleUk: '2. Повернись у режим «День»',
        titleEn: '2. Return to "Day" view',
        hintUk: 'Натисни на підсвічену кнопку «День».',
        hintEn: 'Tap the highlighted "Day" button.',
        matchPattern: /^день$|^day$/i
      },
      {
        titleUk: '3. Відкрий Шаблони або Додавання',
        titleEn: '3. Open Templates or Add',
        hintUk: 'Натисни на підсвічену кнопку, щоб спланувати день.',
        hintEn: 'Tap the highlighted button to plan your day.',
        matchPattern: /шаблон|додат|\+|template|add/i
      }
    ]
  },
  missions: {
    mascot: 'workout',
    titleUk: 'Життєві виклики',
    titleEn: 'Life Challenges',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Переглянь режим викликів',
        titleEn: '1. Explore challenge mode',
        hintUk: 'Натисни на підсвічену кнопку режиму.',
        hintEn: 'Tap the highlighted mode button.',
        matchPattern: /барабан|список|сфера|дерев|drum|list|tree/i
      },
      {
        titleUk: '2. Запусти рулетку або виклик',
        titleEn: '2. Spin or pick a quest',
        hintUk: 'Натисни на підсвічений елемент.',
        hintEn: 'Tap the highlighted element.',
        matchPattern: /крут|випадк|spin|random/i
      },
      {
        titleUk: '3. Відкрий деталі квесту',
        titleEn: '3. Inspect a quest',
        hintUk: 'Натисни на підсвічену картку квесту.',
        hintEn: 'Tap the highlighted quest card.',
        matchPattern: 'any'
      }
    ]
  },
  notes: {
    mascot: 'reading',
    titleUk: 'Нотатки та Швидкі задачі',
    titleEn: 'Notes & Quick Tasks',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Перейди у Швидкі задачі',
        titleEn: '1. Switch to Quick Tasks',
        hintUk: 'Натисни на підсвічену вкладку «Швидкі задачі».',
        hintEn: 'Tap the highlighted "Quick Tasks" tab.',
        matchPattern: /швидк|задач|quick|task/i
      },
      {
        titleUk: '2. Повернись у Нотатки',
        titleEn: '2. Switch back to Notes',
        hintUk: 'Натисни на підсвічену вкладку «Нотатки».',
        hintEn: 'Tap the highlighted "Notes" tab.',
        matchPattern: /нотатк|note/i
      },
      {
        titleUk: '3. Створи перший запис',
        titleEn: '3. Create your first entry',
        hintUk: 'Натисни на підсвічену кнопку «+».',
        hintEn: 'Tap the highlighted "+" button.',
        matchPattern: /\+|створ|нов|add|new/i
      }
    ]
  },
  finance: {
    mascot: 'investing',
    titleUk: 'Фінансовий потік',
    titleEn: 'Financial Flow',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Перевір курс валют',
        titleEn: '1. Check currency rates',
        hintUk: 'Натисни на підсвічену плашку курсу валют.',
        hintEn: 'Tap the highlighted currency rate bar.',
        matchPattern: /usd|eur|uah|курс|валют/i
      },
      {
        titleUk: '2. Додай або переглянь потік',
        titleEn: '2. Add or view a stream',
        hintUk: 'Натисни на підсвічену кнопку потоку.',
        hintEn: 'Tap the highlighted stream button.',
        matchPattern: /додат|потік|\+|add|stream/i
      },
      {
        titleUk: '3. Оціни вартість своєї години',
        titleEn: '3. Check your hourly value',
        hintUk: 'Натисни на підсвічений елемент розрахунку.',
        hintEn: 'Tap the highlighted calculation element.',
        matchPattern: 'any'
      }
    ]
  },
  recipes: {
    mascot: 'coffee',
    titleUk: 'Книга Рецептів',
    titleEn: 'Recipe Vault',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Обери категорію страв',
        titleEn: '1. Filter by category',
        hintUk: 'Натисни на підсвічену категорію зверху.',
        hintEn: 'Tap the highlighted category at the top.',
        matchPattern: /снідан|обід|вечер|десерт|перекус|breakfast|lunch|dinner/i
      },
      {
        titleUk: '2. Відкрий будь-який рецепт',
        titleEn: '2. Open a recipe card',
        hintUk: 'Натисни на підсвічену страву.',
        hintEn: 'Tap the highlighted dish.',
        matchPattern: 'any'
      },
      {
        titleUk: '3. Заплануй або порівняй ціну',
        titleEn: '3. Schedule or compare cost',
        hintUk: 'Натисни на підсвічену дію всередині рецепту.',
        hintEn: 'Tap the highlighted action inside the recipe.',
        matchPattern: /заплану|розклад|купит|відкрит|schedule|buy|unlock/i
      }
    ]
  },
  'cook-vs-buy': {
    mascot: 'no_panic',
    titleUk: 'Готувати vs Купити',
    titleEn: 'Cook vs Buy',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Обери або введи страву',
        titleEn: '1. Pick or enter a dish',
        hintUk: 'Натисни на підсвічене поле страви.',
        hintEn: 'Tap the highlighted dish field.',
        matchPattern: 'any'
      },
      {
        titleUk: '2. Порівняй витрати та час',
        titleEn: '2. Compare cost & time',
        hintUk: 'Натисни на підсвічене поле розрахунку.',
        hintEn: 'Tap the highlighted calculation field.',
        matchPattern: 'any'
      },
      {
        titleUk: '3. Збережи розрахунок',
        titleEn: '3. Save calculation',
        hintUk: 'Натисни на підсвічену кнопку збереження.',
        hintEn: 'Tap the highlighted Save button.',
        matchPattern: /зберег|розраху|save|calc/i
      }
    ]
  },
  'travel-gear': {
    mascot: 'all_under_control',
    titleUk: 'Мій Багаж',
    titleEn: 'Travel Gear',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Перемкни режим багажу',
        titleEn: '1. Switch gear mode',
        hintUk: 'Натисни на підсвічену вкладку «Подорожі» або «Мої речі».',
        hintEn: 'Tap the highlighted "Trips" or "My Gear" tab.',
        matchPattern: /подорож|реч|trip|gear/i
      },
      {
        titleUk: '2. Відміть річ у чеклісті',
        titleEn: '2. Check an item',
        hintUk: 'Натисни на підсвічений елемент.',
        hintEn: 'Tap the highlighted item.',
        matchPattern: 'any'
      },
      {
        titleUk: '3. Додай нову річ',
        titleEn: '3. Add a new item',
        hintUk: 'Натисни на підсвічену кнопку «+» / «Додати».',
        hintEn: 'Tap the highlighted "+" / "Add" button.',
        matchPattern: /\+|додат|add/i
      }
    ]
  },
  'time-capsule': {
    mascot: 'never_give_up',
    titleUk: 'Капсула часу',
    titleEn: 'Time Capsule',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Обери дату відкриття',
        titleEn: '1. Pick unlock horizon',
        hintUk: 'Натисни на підсвічений термін відкриття.',
        hintEn: 'Tap the highlighted unlock horizon.',
        matchPattern: /міс|рік|рок|month|year/i
      },
      {
        titleUk: '2. Напиши послання собі',
        titleEn: '2. Write to future you',
        hintUk: 'Натисни на підсвічене поле тексту.',
        hintEn: 'Tap the highlighted text field.',
        matchPattern: 'any'
      },
      {
        titleUk: '3. Перевір кнопку запечатування',
        titleEn: '3. Check the seal button',
        hintUk: 'Натисни на підсвічену кнопку.',
        hintEn: 'Tap the highlighted button.',
        matchPattern: 'any'
      }
    ]
  },
  calculators: {
    mascot: 'top',
    titleUk: 'Стартап-калькулятори',
    titleEn: 'Startup Calculators',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Обери метрику',
        titleEn: '1. Pick a metric',
        hintUk: 'Натисни на підсвічений калькулятор.',
        hintEn: 'Tap the highlighted calculator.',
        matchPattern: 'any'
      },
      {
        titleUk: '2. Відкрий Формулу або Пресет',
        titleEn: '2. Open Formula or Preset',
        hintUk: 'Натисни на підсвічену кнопку «Формула» або «Пресет».',
        hintEn: 'Tap the highlighted "Formula" or "Preset" button.',
        matchPattern: /формул|норм|пресет|formula|preset/i
      },
      {
        titleUk: '3. Спробуй перерахунок',
        titleEn: '3. Test live calculation',
        hintUk: 'Натисни на підсвічене поле вводу.',
        hintEn: 'Tap the highlighted input field.',
        matchPattern: 'any'
      }
    ]
  }
};

const SEEN_GUIDES_KEY = 'tc3_module_guides_interactive_v2';

function readSeenGuides(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(SEEN_GUIDES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function markGuideSeen(moduleId: GuideModuleId): void {
  const seen = readSeenGuides();
  seen[moduleId] = true;
  try {
    localStorage.setItem(SEEN_GUIDES_KEY, JSON.stringify(seen));
  } catch {
    // ignore
  }
}

function isBackOrCloseButton(el: HTMLElement): boolean {
  const label = `${el.textContent || ''} ${el.getAttribute('aria-label') || ''}`.trim();
  return /^(назад|закрити|back|close|✕|×|<)$/i.test(label);
}

function isElementVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  if (rect.width < 12 || rect.height < 12) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) < 0.1) {
    return false;
  }
  return true;
}

function findStepTarget(pattern: RegExp | 'any'): HTMLElement | null {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>('button, input, textarea, [role="button"]')
  ).filter((el) => {
    if (el.closest('[data-tc-guide-card="true"]')) return false;
    if ((el as HTMLButtonElement).disabled) return false;
    if (isBackOrCloseButton(el)) return false;
    return isElementVisible(el);
  });

  if (pattern !== 'any') {
    const matched = candidates.find((el) => {
      const text = `${el.textContent || ''} ${el.getAttribute('aria-label') || ''} ${el.getAttribute('placeholder') || ''}`.trim();
      return pattern.test(text);
    });
    if (matched) return matched;
  }

  // Fallback to first visible interactive element in the main viewport
  const inViewport = candidates.find((el) => {
    const r = el.getBoundingClientRect();
    return r.top >= 60 && r.bottom <= window.innerHeight - 130;
  });
  return inViewport ?? candidates[0] ?? null;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface ModuleGuideOverlayProps {
  activeModule: GuideModuleId | null;
  onClaimReward: (amount: number) => void;
}

export function ModuleGuideOverlay({
  activeModule,
  onClaimReward
}: ModuleGuideOverlayProps) {
  const [visibleModule, setVisibleModule] = useState<GuideModuleId | null>(null);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const targetElRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!activeModule) {
      setVisibleModule(null);
      targetElRef.current = null;
      setTargetRect(null);
      return;
    }
    const seen = readSeenGuides();
    if (!seen[activeModule]) {
      setVisibleModule(activeModule);
      setStepIdx(0);
    } else {
      setVisibleModule(null);
    }
  }, [activeModule]);

  const guide = visibleModule ? MODULE_GUIDES[visibleModule] : null;
  const isUk = getAppLanguage() === 'uk';
  const isCompleted = stepIdx >= 3;

  // Locate and track the spotlight target element for the current step
  useEffect(() => {
    if (!visibleModule || !guide || isCompleted) {
      targetElRef.current = null;
      setTargetRect(null);
      return;
    }
    const currentStep = guide.steps[stepIdx];
    if (!currentStep) return;

    const locate = (shouldScroll: boolean) => {
      const el = findStepTarget(currentStep.matchPattern);
      targetElRef.current = el;
      if (!el) {
        setTargetRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (shouldScroll && (r.top < 70 || r.bottom > window.innerHeight - 170)) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const updated = el.getBoundingClientRect();
      const pad = 6;
      setTargetRect({
        top: Math.max(0, updated.top - pad),
        left: Math.max(0, updated.left - pad),
        width: updated.width + pad * 2,
        height: updated.height + pad * 2
      });
    };

    const initTimer = window.setTimeout(() => locate(true), 220);
    const poll = window.setInterval(() => locate(false), 260);
    const onScrollOrResize = () => locate(false);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(poll);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [visibleModule, guide, stepIdx, isCompleted]);

  // Strict click guard: ONLY the highlighted target or the guide card (Skip / Claim) may be clicked!
  useEffect(() => {
    if (!visibleModule || !guide || isCompleted) return;

    const handleCaptureClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Always allow clicks inside the guide coach card (Skip / Claim)
      if (target.closest('[data-tc-guide-card="true"]')) return;

      const highlighted = targetElRef.current;
      if (highlighted && (target === highlighted || highlighted.contains(target))) {
        // Valid click on the highlighted element! Let it run and advance step
        playAppSound('success');
        triggerHaptic('light');
        window.setTimeout(() => {
          setStepIdx((prev) => Math.min(3, prev + 1));
        }, 80);
        return;
      }

      // Block ALL other clicks while the interactive guide is active
      e.preventDefault();
      e.stopPropagation();
      triggerHaptic('light');
    };

    document.addEventListener('click', handleCaptureClick, true);
    return () => document.removeEventListener('click', handleCaptureClick, true);
  }, [visibleModule, guide, stepIdx, isCompleted]);

  const handleClose = (claim: boolean) => {
    if (!visibleModule || !guide) return;
    markGuideSeen(visibleModule);
    if (claim) {
      onClaimReward(guide.rewardTime);
      playAppSound('celebrate');
      triggerHaptic('success');
    } else {
      playAppSound('tap');
    }
    setVisibleModule(null);
  };

  const currentStep = guide && !isCompleted ? guide.steps[stepIdx] : null;

  return (
    <AnimatePresence>
      {visibleModule && guide && (
        <>
          {/* 4-Panel Spotlight Dimmer blocking everything EXCEPT the highlighted target */}
          {!isCompleted && targetRect ? (
            <div className="pointer-events-none fixed inset-0 z-[205]">
              {/* Top blocker */}
              <div
                style={{ top: 0, left: 0, right: 0, height: targetRect.top }}
                className="pointer-events-auto fixed bg-black/68 backdrop-blur-[1.5px]"
              />
              {/* Bottom blocker */}
              <div
                style={{
                  top: targetRect.top + targetRect.height,
                  left: 0,
                  right: 0,
                  bottom: 0
                }}
                className="pointer-events-auto fixed bg-black/68 backdrop-blur-[1.5px]"
              />
              {/* Left blocker */}
              <div
                style={{
                  top: targetRect.top,
                  left: 0,
                  width: targetRect.left,
                  height: targetRect.height
                }}
                className="pointer-events-auto fixed bg-black/68 backdrop-blur-[1.5px]"
              />
              {/* Right blocker */}
              <div
                style={{
                  top: targetRect.top,
                  left: targetRect.left + targetRect.width,
                  right: 0,
                  height: targetRect.height
                }}
                className="pointer-events-auto fixed bg-black/68 backdrop-blur-[1.5px]"
              />
              {/* Glowing Spotlight Ring around target */}
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                style={{
                  top: targetRect.top,
                  left: targetRect.left,
                  width: targetRect.width,
                  height: targetRect.height
                }}
                className="pointer-events-none fixed rounded-2xl border-2 border-[#c084fc] shadow-[0_0_0_2px_rgba(168,85,247,0.45),0_0_26px_rgba(168,85,247,0.9)]"
              />
            </div>
          ) : (
            /* Full-screen dimmer when completed or waiting for target */
            <div className="fixed inset-0 z-[205] bg-black/68 backdrop-blur-[2px]" />
          )}

          {/* Floating Liquid Glass Coach Card */}
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[210] mx-auto flex max-w-[412px] justify-center px-3 pb-[max(env(safe-area-inset-bottom,0px),18px)]">
            <motion.div
              data-tc-guide-card="true"
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="tc-modal-glass pointer-events-auto w-full rounded-[26px] border border-purple-400/45 p-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.7)]"
            >
              <div className="flex items-start gap-3">
                <img
                  src={getMascotSrc(isCompleted ? 'top' : guide.mascot)}
                  alt="Mascot Guide"
                  className="h-12 w-12 shrink-0 rounded-2xl border border-purple-400/40 object-cover shadow-[0_0_18px_rgba(139,92,246,0.45)]"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2 py-0.5 text-[0.62rem] font-black uppercase tracking-wider text-purple-200">
                      {isCompleted
                        ? isUk
                          ? '✅ Гід пройдено!'
                          : '✅ Guide complete!'
                        : isUk
                          ? `Інтерактив • Крок ${stepIdx + 1}/3`
                          : `Interactive • Step ${stepIdx + 1}/3`}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleClose(false)}
                      className="cursor-pointer rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-0.5 text-[0.68rem] font-bold text-white/60 transition-colors hover:text-white"
                    >
                      {isUk ? 'Пропустити' : 'Skip'}
                    </button>
                  </div>

                  {isCompleted ? (
                    <p className="mt-1 text-[0.82rem] font-bold leading-snug text-white">
                      {isUk
                        ? `Ти пройшов «${guide.titleUk}» на практиці! Забирай нагороду:`
                        : `You completed "${guide.titleEn}" hands-on! Claim your reward:`}
                    </p>
                  ) : (
                    currentStep && (
                      <>
                        <p className="mt-1 text-[0.86rem] font-black leading-tight text-white">
                          {isUk ? currentStep.titleUk : currentStep.titleEn}
                        </p>
                        <p className="mt-0.5 text-[0.74rem] leading-snug text-white/75">
                          {isUk ? currentStep.hintUk : currentStep.hintEn}
                        </p>
                      </>
                    )
                  )}
                </div>
              </div>

              {isCompleted ? (
                <button
                  type="button"
                  onClick={() => handleClose(true)}
                  className="mt-3 w-full cursor-pointer rounded-full border border-purple-300/50 bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] py-2.5 text-[0.82rem] font-black text-white shadow-[0_6px_22px_rgba(124,58,237,0.5)] transition-transform active:scale-95"
                >
                  {isUk
                    ? `🎁 Забрати +${guide.rewardTime} $TIME`
                    : `🎁 Claim +${guide.rewardTime} $TIME`}
                </button>
              ) : (
                <div className="mt-3 flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                        i < stepIdx
                          ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                          : i === stepIdx
                            ? 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)]'
                            : 'bg-white/12'
                      }`}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
