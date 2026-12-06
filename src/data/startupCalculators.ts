export interface CalcField {
  key: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
}

export interface StartupCalculatorDef {
  id: number;
  block: string;
  title: string;
  formulaText: string;
  whereUseful: string;
  unit: string;
  higherIsBetter: boolean;
  greenThreshold: number;
  yellowThreshold: number;
  fields: CalcField[];
  compute: (v: Record<string, number>) => { value: number; display: string; hint?: string };
}

const f = (
  key: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
  step: number,
  suffix = ''
): CalcField => ({ key, label, defaultValue, min, max, step, suffix });

const fmtNum = (n: number, dec = 1) =>
  Number.isFinite(n)
    ? n.toLocaleString('en-US', { maximumFractionDigits: dec, minimumFractionDigits: 0 })
    : '0';

export const CALC_BLOCKS = [
  'Усі (40)',
  '1. Виживання та кеш',
  '2. Юніт-економіка',
  '3. SaaS і маркетплейси',
  '4. Утримання та віральність',
  '5. Маркетинг і маржа',
  '6. Ринок та інвестиції'
] as const;

export const STARTUP_CALCULATORS: StartupCalculatorDef[] = [
  // ==================== БЛОК 1 (1–8) ====================
  {
    id: 1,
    block: '1. Виживання та кеш',
    title: 'Чистий Burn Rate',
    formulaText: 'Net Burn = Витрати − Дохід',
    whereUseful: 'Показує реальну суму, яку проєкт спалює з резервів щомісяця.',
    unit: '$/міс',
    higherIsBetter: false,
    greenThreshold: 1000,
    yellowThreshold: 5000,
    fields: [
      f('expenses', 'Щомісячні витрати', 8000, 0, 100000, 250, '$'),
      f('revenue', 'Щомісячний дохід', 4500, 0, 100000, 250, '$')
    ],
    compute: (v) => {
      const val = v.expenses - v.revenue;
      return {
        value: val,
        display: `${val > 0 ? '-' : '+'}$${fmtNum(Math.abs(val), 0)}/міс`,
        hint: val <= 0 ? 'Проєкт уже в плюсі!' : 'Чистий дефіцит бюджету на місяць'
      };
    }
  },
  {
    id: 2,
    block: '1. Виживання та кеш',
    title: 'Runway (Запас міцності)',
    formulaText: 'Runway = Кеш на рахунках / Net Burn',
    whereUseful: 'Планування залучення інвестицій (шукати гроші треба за 6 міс до кінця).',
    unit: 'міс',
    higherIsBetter: true,
    greenThreshold: 12,
    yellowThreshold: 6,
    fields: [
      f('cash', 'Залишок на рахунках', 45000, 0, 500000, 1000, '$'),
      f('burn', 'Net Burn Rate', 3500, 100, 50000, 100, '$/міс'),
      f('buffer', 'Резервний буфер', 10, 0, 40, 1, '%')
    ],
    compute: (v) => {
      const effCash = v.cash * (1 - v.buffer / 100);
      const months = v.burn > 0 ? effCash / v.burn : 99;
      return { value: months, display: `${fmtNum(months, 1)} міс.` };
    }
  },
  {
    id: 3,
    block: '1. Виживання та кеш',
    title: 'Default Alive / Default Dead',
    formulaText: 'Дохід × (1 + g)^n ≥ Витрати до кінця Runway',
    whereUseful: 'Жорстка перевірка Пола Грема: чи вийде стартап у нуль раніше, ніж згорить кеш.',
    unit: 'міс запасу',
    higherIsBetter: true,
    greenThreshold: 3,
    yellowThreshold: 0,
    fields: [
      f('cash', 'Поточний кеш', 60000, 0, 500000, 1000, '$'),
      f('rev', 'Поточний дохід', 5000, 100, 100000, 250, '$'),
      f('growth', 'Темп росту доходу / міс', 15, 0, 60, 1, '%'),
      f('exp', 'Щомісячні витрати', 10000, 500, 100000, 250, '$')
    ],
    compute: (v) => {
      let cash = v.cash;
      let rev = v.rev;
      for (let m = 1; m <= 60; m++) {
        if (rev >= v.exp) {
          return {
            value: 12,
            display: `DEFAULT ALIVE (${m} міс)`,
            hint: `Вихід у нуль на ${m}-му місяці із залишком $${fmtNum(cash, 0)}`
          };
        }
        cash -= v.exp - rev;
        if (cash <= 0) {
          return {
            value: -m,
            display: `DEFAULT DEAD (${m} міс)`,
            hint: `Гроші закінчаться на ${m}-му місяці до самоокупності`
          };
        }
        rev *= 1 + v.growth / 100;
      }
      return { value: -1, display: 'DEFAULT DEAD', hint: 'Занадто повільний ріст' };
    }
  },
  {
    id: 4,
    block: '1. Виживання та кеш',
    title: 'Точка беззбитковості (Гроші)',
    formulaText: 'Break-Even = Постійні витрати / Валова маржа (%)',
    whereUseful: 'Встановлення мінімального плану продажів на місяць.',
    unit: '$',
    higherIsBetter: false,
    greenThreshold: 10000,
    yellowThreshold: 30000,
    fields: [
      f('fixed', 'Постійні витрати', 6000, 100, 100000, 200, '$'),
      f('margin', 'Валова маржа', 65, 5, 98, 1, '%')
    ],
    compute: (v) => {
      const val = v.margin > 0 ? v.fixed / (v.margin / 100) : 0;
      return { value: val, display: `$${fmtNum(val, 0)}/міс` };
    }
  },
  {
    id: 5,
    block: '1. Виживання та кеш',
    title: 'Точка беззбитковості (Одиниці)',
    formulaText: 'BE Units = Постійні витрати / (Ціна − Змінні)',
    whereUseful: 'Точна кількість клієнтів або підписок для покриття всіх витрат.',
    unit: 'шт',
    higherIsBetter: false,
    greenThreshold: 100,
    yellowThreshold: 500,
    fields: [
      f('fixed', 'Постійні витрати', 5000, 100, 100000, 200, '$'),
      f('price', 'Ціна одиниці / підписки', 49, 1, 2000, 1, '$'),
      f('variable', 'Змінні витрати на 1 од.', 12, 0, 1500, 1, '$')
    ],
    compute: (v) => {
      const diff = Math.max(1, v.price - v.variable);
      const val = Math.ceil(v.fixed / diff);
      return { value: val, display: `${fmtNum(val, 0)} клієнтів` };
    }
  },
  {
    id: 6,
    block: '1. Виживання та кеш',
    title: 'Оборотний капітал (Working Capital)',
    formulaText: 'WC = Поточні активи − Поточні зобов’язання',
    whereUseful: 'Допомагає уникнути касового розриву.',
    unit: '$',
    higherIsBetter: true,
    greenThreshold: 5000,
    yellowThreshold: 0,
    fields: [
      f('assets', 'Гроші + Склад + Борги клієнтів', 28000, 0, 500000, 500, '$'),
      f('liab', 'Борги постачальникам + Податки', 14000, 0, 500000, 500, '$')
    ],
    compute: (v) => {
      const val = v.assets - v.liab;
      return { value: val, display: `${val >= 0 ? '+' : '-'}$${fmtNum(Math.abs(val), 0)}` };
    }
  },
  {
    id: 7,
    block: '1. Виживання та кеш',
    title: 'Burn Multiple',
    formulaText: 'Burn Multiple = Net Burn / Net New ARR',
    whereUseful: 'Скільки доларів спалюється заради $1 нового річного доходу (норма < 1.5).',
    unit: 'x',
    higherIsBetter: false,
    greenThreshold: 1.5,
    yellowThreshold: 2.5,
    fields: [
      f('burn', 'Net Burn за період', 30000, 0, 500000, 1000, '$'),
      f('newArr', 'Новий чистий ARR', 25000, 100, 500000, 1000, '$')
    ],
    compute: (v) => {
      const val = v.newArr > 0 ? v.burn / v.newArr : 0;
      return { value: val, display: `${fmtNum(val, 2)}x` };
    }
  },
  {
    id: 8,
    block: '1. Виживання та кеш',
    title: 'Cash Conversion Cycle (CCC)',
    formulaText: 'CCC = DIO + DSO − DPO',
    whereUseful: 'На скільки днів заморожуються гроші в обороті.',
    unit: 'дн',
    higherIsBetter: false,
    greenThreshold: 15,
    yellowThreshold: 45,
    fields: [
      f('dio', 'Дні зберігання товару (DIO)', 30, 0, 180, 1, 'дн'),
      f('dso', 'Дні очікування оплати (DSO)', 15, 0, 120, 1, 'дн'),
      f('dpo', 'Відстрочка постачальникам (DPO)', 25, 0, 120, 1, 'дн')
    ],
    compute: (v) => {
      const val = v.dio + v.dso - v.dpo;
      return { value: val, display: `${fmtNum(val, 0)} днів` };
    }
  },

  // ==================== БЛОК 2 (9–16) ====================
  {
    id: 9,
    block: '2. Юніт-економіка',
    title: 'CAC (Вартість клієнта)',
    formulaText: 'CAC = (Маркетинг + Продажі) / Нові клієнти',
    whereUseful: 'Чи не дорожчий клієнт за прибуток, який він приносить.',
    unit: '$',
    higherIsBetter: false,
    greenThreshold: 30,
    yellowThreshold: 80,
    fields: [
      f('mkt', 'Бюджет на маркетинг', 2500, 0, 100000, 100, '$'),
      f('sales', 'Витрати на продажі', 1000, 0, 100000, 100, '$'),
      f('clients', 'Нові клієнти', 120, 1, 5000, 1, 'ос')
    ],
    compute: (v) => {
      const val = (v.mkt + v.sales) / Math.max(1, v.clients);
      return { value: val, display: `$${fmtNum(val, 2)}` };
    }
  },
  {
    id: 10,
    block: '2. Юніт-економіка',
    title: 'LTV (Довічна цінність клієнта)',
    formulaText: 'LTV = Чек × Частота × Роки × Маржа (%)',
    whereUseful: 'Головна метрика життєздатності бізнес-моделі.',
    unit: '$',
    higherIsBetter: true,
    greenThreshold: 150,
    yellowThreshold: 60,
    fields: [
      f('check', 'Середній чек', 45, 1, 2000, 1, '$'),
      f('freq', 'Покупок на рік', 4, 1, 52, 1, 'раз'),
      f('years', 'Термін життя (років)', 2, 0.2, 10, 0.2, 'р'),
      f('margin', 'Валова маржа', 70, 5, 100, 1, '%')
    ],
    compute: (v) => {
      const val = v.check * v.freq * v.years * (v.margin / 100);
      return { value: val, display: `$${fmtNum(val, 1)}` };
    }
  },
  {
    id: 11,
    block: '2. Юніт-економіка',
    title: 'LTV : CAC Ratio',
    formulaText: 'Ratio = LTV / CAC (Еталон ≥ 3:1)',
    whereUseful: 'Перевірка здоров’я юніт-економіки перед масштабуванням реклами.',
    unit: ':1',
    higherIsBetter: true,
    greenThreshold: 3,
    yellowThreshold: 1.5,
    fields: [
      f('ltv', 'LTV клієнта', 250, 1, 10000, 5, '$'),
      f('cac', 'CAC залучення', 60, 1, 5000, 5, '$')
    ],
    compute: (v) => {
      const val = v.ltv / Math.max(1, v.cac);
      return { value: val, display: `${fmtNum(val, 2)} : 1` };
    }
  },
  {
    id: 12,
    block: '2. Юніт-економіка',
    title: 'CAC Payback Period',
    formulaText: 'Payback = CAC / (ARPU × Маржа %)',
    whereUseful: 'Через скільки місяців повертаються гроші на залучення (ідеал ≤ 6 міс).',
    unit: 'міс',
    higherIsBetter: false,
    greenThreshold: 6,
    yellowThreshold: 12,
    fields: [
      f('cac', 'CAC клієнта', 90, 1, 5000, 5, '$'),
      f('arpu', 'Місячний платіж (ARPU)', 25, 1, 1000, 1, '$'),
      f('margin', 'Валова маржа', 75, 5, 100, 1, '%')
    ],
    compute: (v) => {
      const denom = Math.max(0.1, v.arpu * (v.margin / 100));
      const val = v.cac / denom;
      return { value: val, display: `${fmtNum(val, 1)} міс.` };
    }
  },
  {
    id: 13,
    block: '2. Юніт-економіка',
    title: 'AOV (Середній чек)',
    formulaText: 'AOV = Виручка / Кількість замовлень',
    whereUseful: 'Перевірка ефективності апсейлів та бандлів.',
    unit: '$',
    higherIsBetter: true,
    greenThreshold: 50,
    yellowThreshold: 20,
    fields: [
      f('rev', 'Загальна виручка', 18000, 100, 500000, 200, '$'),
      f('orders', 'Кількість замовлень', 320, 1, 20000, 5, 'шт')
    ],
    compute: (v) => {
      const val = v.rev / Math.max(1, v.orders);
      return { value: val, display: `$${fmtNum(val, 2)}` };
    }
  },
  {
    id: 14,
    block: '2. Юніт-економіка',
    title: 'ARPU (Дохід на користувача)',
    formulaText: 'ARPU = Дохід / Усі активні користувачі',
    whereUseful: 'Монетизація всієї бази додатку або freemium-сервісу.',
    unit: '$',
    higherIsBetter: true,
    greenThreshold: 5,
    yellowThreshold: 1.5,
    fields: [
      f('rev', 'Загальний дохід', 12000, 0, 500000, 200, '$'),
      f('users', 'Усі активні юзери', 3000, 1, 200000, 50, 'ос')
    ],
    compute: (v) => {
      const val = v.rev / Math.max(1, v.users);
      return { value: val, display: `$${fmtNum(val, 2)}` };
    }
  },
  {
    id: 15,
    block: '2. Юніт-економіка',
    title: 'ARPPU (Дохід на платного юзера)',
    formulaText: 'ARPPU = Дохід / Платні користувачі',
    whereUseful: 'Корекція тарифної сітки та VIP-пропозицій.',
    unit: '$',
    higherIsBetter: true,
    greenThreshold: 25,
    yellowThreshold: 10,
    fields: [
      f('rev', 'Загальний дохід', 12000, 0, 500000, 200, '$'),
      f('payers', 'Платні користувачі', 400, 1, 50000, 10, 'ос')
    ],
    compute: (v) => {
      const val = v.rev / Math.max(1, v.payers);
      return { value: val, display: `$${fmtNum(val, 2)}` };
    }
  },
  {
    id: 16,
    block: '2. Юніт-економіка',
    title: 'Blended CAC vs Paid CAC',
    formulaText: 'Blended CAC = Реклама / (Платні + Органічні)',
    whereUseful: 'Наскільки бренд і контент здешевлюють платний трафік.',
    unit: '$',
    higherIsBetter: false,
    greenThreshold: 25,
    yellowThreshold: 60,
    fields: [
      f('adSpend', 'Витрати на рекламу', 3000, 0, 100000, 100, '$'),
      f('paid', 'Платні клієнти', 60, 1, 5000, 1, 'ос'),
      f('organic', 'Органічні клієнти', 90, 0, 5000, 1, 'ос')
    ],
    compute: (v) => {
      const blended = v.adSpend / Math.max(1, v.paid + v.organic);
      const paidCac = v.adSpend / Math.max(1, v.paid);
      return {
        value: blended,
        display: `$${fmtNum(blended, 2)}`,
        hint: `Paid CAC: $${fmtNum(paidCac, 2)} (органіка знижує ціну на ${fmtNum(((paidCac - blended) / Math.max(1, paidCac)) * 100, 0)}%)`
      };
    }
  },

  // ==================== БЛОК 3 (17–24) ====================
  {
    id: 17,
    block: '3. SaaS і маркетплейси',
    title: 'MRR (Місячний регулярний дохід)',
    formulaText: 'MRR = (Базові × Ціна1) + (PRO × Ціна2)',
    whereUseful: 'Базовий пульс будь-якого підписного продукту.',
    unit: '$/міс',
    higherIsBetter: true,
    greenThreshold: 5000,
    yellowThreshold: 1000,
    fields: [
      f('basicUsers', 'Підписники Basic', 200, 0, 10000, 5, 'ос'),
      f('basicPrice', 'Ціна Basic', 10, 1, 500, 1, '$'),
      f('proUsers', 'Підписники PRO', 80, 0, 10000, 5, 'ос'),
      f('proPrice', 'Ціна PRO', 29, 1, 1000, 1, '$')
    ],
    compute: (v) => {
      const val = v.basicUsers * v.basicPrice + v.proUsers * v.proPrice;
      return { value: val, display: `$${fmtNum(val, 0)}/міс` };
    }
  },
  {
    id: 18,
    block: '3. SaaS і маркетплейси',
    title: 'Net New MRR',
    formulaText: 'Net New = New MRR + Expansion − Churned',
    whereUseful: 'Чи перекривають нові продажі відтік старих користувачів.',
    unit: '$/міс',
    higherIsBetter: true,
    greenThreshold: 1000,
    yellowThreshold: 0,
    fields: [
      f('newMrr', 'Новий MRR', 2400, 0, 100000, 100, '$'),
      f('expMrr', 'Апгрейди (Expansion)', 600, 0, 50000, 50, '$'),
      f('churnMrr', 'Скасування (Churned)', 800, 0, 50000, 50, '$')
    ],
    compute: (v) => {
      const val = v.newMrr + v.expMrr - v.churnMrr;
      return { value: val, display: `${val >= 0 ? '+' : '-'}$${fmtNum(Math.abs(val), 0)}` };
    }
  },
  {
    id: 19,
    block: '3. SaaS і маркетплейси',
    title: 'ARR (Річний регулярний дохід)',
    formulaText: 'ARR = MRR × 12 + Річні контракти',
    whereUseful: 'Розрахунок капіталізації стартапу.',
    unit: '$/рік',
    higherIsBetter: true,
    greenThreshold: 100000,
    yellowThreshold: 25000,
    fields: [
      f('mrr', 'Поточний MRR', 6500, 0, 200000, 250, '$'),
      f('annual', 'Разові річні контракти', 12000, 0, 500000, 500, '$')
    ],
    compute: (v) => {
      const val = v.mrr * 12 + v.annual;
      return { value: val, display: `$${fmtNum(val, 0)}/рік` };
    }
  },
  {
    id: 20,
    block: '3. SaaS і маркетплейси',
    title: 'GMV (Оборот маркетплейсу)',
    formulaText: 'GMV = Кількість угод × Середня ціна угоди',
    whereUseful: 'Загальний обсяг грошей, що пройшов через платформу.',
    unit: '$',
    higherIsBetter: true,
    greenThreshold: 50000,
    yellowThreshold: 10000,
    fields: [
      f('tx', 'Кількість транзакцій', 850, 1, 50000, 10, 'шт'),
      f('avg', 'Середня сума угоди', 75, 1, 5000, 5, '$')
    ],
    compute: (v) => {
      const val = v.tx * v.avg;
      return { value: val, display: `$${fmtNum(val, 0)}` };
    }
  },
  {
    id: 21,
    block: '3. SaaS і маркетплейси',
    title: 'Take Rate (Комісія маркетплейсу)',
    formulaText: 'Take Rate = (Виручка платформи / GMV) × 100%',
    whereUseful: 'Реальний відсоток монетизації обороту платформи.',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 15,
    yellowThreshold: 5,
    fields: [
      f('rev', 'Виручка платформи', 9500, 0, 500000, 200, '$'),
      f('gmv', 'Загальний GMV', 65000, 100, 2000000, 1000, '$')
    ],
    compute: (v) => {
      const val = (v.rev / Math.max(1, v.gmv)) * 100;
      return { value: val, display: `${fmtNum(val, 1)}%` };
    }
  },
  {
    id: 22,
    block: '3. SaaS і маркетплейси',
    title: 'Magic Number (Ефективність SaaS)',
    formulaText: 'MN = ((ARR_t − ARR_t-1) × 4) / S&M_t-1',
    whereUseful: 'Сигнал до масштабування продажів (норма > 0.75).',
    unit: 'x',
    higherIsBetter: true,
    greenThreshold: 0.75,
    yellowThreshold: 0.5,
    fields: [
      f('arrNow', 'ARR поточного кварталу', 120000, 0, 2000000, 2000, '$'),
      f('arrPrev', 'ARR минулого кварталу', 95000, 0, 2000000, 2000, '$'),
      f('sm', 'S&M витрати минулого кв.', 80000, 100, 1000000, 1000, '$')
    ],
    compute: (v) => {
      const val = ((v.arrNow - v.arrPrev) * 4) / Math.max(1, v.sm);
      return { value: val, display: `${fmtNum(val, 2)}x` };
    }
  },
  {
    id: 23,
    block: '3. SaaS і маркетплейси',
    title: 'Rule of 40',
    formulaText: 'Rule of 40 = Growth Rate (%) + Profit Margin (%)',
    whereUseful: 'Баланс між швидкістю росту та прибутковістю (норма ≥ 40%).',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 40,
    yellowThreshold: 20,
    fields: [
      f('growth', 'Річний ріст виручки', 55, -50, 200, 1, '%'),
      f('ebitda', 'Маржа EBITDA', -10, -100, 80, 1, '%')
    ],
    compute: (v) => {
      const val = v.growth + v.ebitda;
      return { value: val, display: `${fmtNum(val, 0)}%` };
    }
  },
  {
    id: 24,
    block: '3. SaaS і маркетплейси',
    title: 'SaaS Quick Ratio',
    formulaText: 'QR = (New + Expansion) / (Churned + Contraction)',
    whereUseful: 'Якість росту підписок (норма > 4).',
    unit: 'x',
    higherIsBetter: true,
    greenThreshold: 4,
    yellowThreshold: 2,
    fields: [
      f('inflow', 'New + Expansion MRR', 4800, 0, 100000, 100, '$'),
      f('outflow', 'Churned + Contraction MRR', 1100, 10, 100000, 50, '$')
    ],
    compute: (v) => {
      const val = v.inflow / Math.max(1, v.outflow);
      return { value: val, display: `${fmtNum(val, 2)}x` };
    }
  },

  // ==================== БЛОК 4 (25–30) ====================
  {
    id: 25,
    block: '4. Утримання та віральність',
    title: 'Customer Churn Rate (Відтік)',
    formulaText: 'Churn = (Втрачені / На старті) × 100%',
    whereUseful: 'Головний індикатор проблем із продуктом.',
    unit: '%',
    higherIsBetter: false,
    greenThreshold: 3,
    yellowThreshold: 7,
    fields: [
      f('start', 'Клієнти на початку', 500, 1, 50000, 10, 'ос'),
      f('lost', 'Пішли за період', 18, 0, 10000, 1, 'ос')
    ],
    compute: (v) => {
      const val = (v.lost / Math.max(1, v.start)) * 100;
      return { value: val, display: `${fmtNum(val, 1)}%` };
    }
  },
  {
    id: 26,
    block: '4. Утримання та віральність',
    title: 'Retention Rate (Утримання)',
    formulaText: 'Retention = ((В кінці − Нові) / На старті) × 100%',
    whereUseful: 'Перевірка Product-Market Fit.',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 80,
    yellowThreshold: 50,
    fields: [
      f('start', 'Клієнти на старті', 400, 1, 50000, 10, 'ос'),
      f('end', 'Клієнти в кінці', 460, 0, 50000, 10, 'ос'),
      f('newUsers', 'Нові клієнти', 110, 0, 50000, 5, 'ос')
    ],
    compute: (v) => {
      const val = ((v.end - v.newUsers) / Math.max(1, v.start)) * 100;
      return { value: val, display: `${fmtNum(val, 1)}%` };
    }
  },
  {
    id: 27,
    block: '4. Утримання та віральність',
    title: 'NRR (Net Revenue Retention)',
    formulaText: 'NRR = ((Start + Expansion − Churn) / Start) × 100%',
    whereUseful: 'Чи росте дохід від поточної бази без нових клієнтів (ідеал > 100%).',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 105,
    yellowThreshold: 90,
    fields: [
      f('start', 'Стартовий MRR бази', 10000, 100, 500000, 250, '$'),
      f('exp', 'Допродажі (Expansion)', 1800, 0, 100000, 100, '$'),
      f('churn', 'Втрати (Churn)', 700, 0, 100000, 100, '$')
    ],
    compute: (v) => {
      const val = ((v.start + v.exp - v.churn) / Math.max(1, v.start)) * 100;
      return { value: val, display: `${fmtNum(val, 1)}%` };
    }
  },
  {
    id: 28,
    block: '4. Утримання та віральність',
    title: 'K-Factor (Віральність)',
    formulaText: 'K = Запрошення × Конверсія (%)',
    whereUseful: 'Якщо K > 1, продукт росте експоненційно без реклами.',
    unit: 'K',
    higherIsBetter: true,
    greenThreshold: 1,
    yellowThreshold: 0.4,
    fields: [
      f('invites', 'Запрошень від 1 юзера', 4, 0, 30, 0.5, 'шт'),
      f('conv', 'Конверсія в реєстрацію', 28, 0, 100, 1, '%')
    ],
    compute: (v) => {
      const val = v.invites * (v.conv / 100);
      return { value: val, display: `K = ${fmtNum(val, 2)}` };
    }
  },
  {
    id: 29,
    block: '4. Утримання та віральність',
    title: 'Stickiness Ratio (DAU / MAU)',
    formulaText: 'Stickiness = (DAU / MAU) × 100%',
    whereUseful: 'Оцінка щоденної звички (20%+ добре, 50%+ топ).',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 30,
    yellowThreshold: 15,
    fields: [
      f('dau', 'DAU (активні за день)', 1200, 0, 100000, 50, 'ос'),
      f('mau', 'MAU (активні за місяць)', 4000, 1, 500000, 100, 'ос')
    ],
    compute: (v) => {
      const val = (v.dau / Math.max(1, v.mau)) * 100;
      return { value: val, display: `${fmtNum(val, 1)}%` };
    }
  },
  {
    id: 30,
    block: '4. Утримання та віральність',
    title: 'NPS (Індекс лояльності)',
    formulaText: 'NPS = %Промоутерів − %Критиків',
    whereUseful: 'Швидка діагностика любові чи негативу до продукту (-100..+100).',
    unit: 'NPS',
    higherIsBetter: true,
    greenThreshold: 40,
    yellowThreshold: 10,
    fields: [
      f('promoters', 'Оцінки 9–10 (Промоутери)', 65, 0, 1000, 1, 'ос'),
      f('passives', 'Оцінки 7–8 (Нейтрали)', 20, 0, 1000, 1, 'ос'),
      f('detractors', 'Оцінки 0–6 (Критики)', 15, 0, 1000, 1, 'ос')
    ],
    compute: (v) => {
      const total = Math.max(1, v.promoters + v.passives + v.detractors);
      const val = ((v.promoters - v.detractors) / total) * 100;
      return { value: val, display: `${val >= 0 ? '+' : ''}${fmtNum(val, 0)}` };
    }
  },

  // ==================== БЛОК 5 (31–36) ====================
  {
    id: 31,
    block: '5. Маркетинг і маржа',
    title: 'Валова маржа (Gross Margin)',
    formulaText: 'GM = ((Виручка − COGS) / Виручка) × 100%',
    whereUseful: 'Скільки % залишається компанії після прямих витрат.',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 60,
    yellowThreshold: 30,
    fields: [
      f('rev', 'Ціна / Виручка', 100, 1, 50000, 5, '$'),
      f('cogs', 'Собівартість (COGS)', 28, 0, 40000, 2, '$')
    ],
    compute: (v) => {
      const val = ((v.rev - v.cogs) / Math.max(1, v.rev)) * 100;
      return { value: val, display: `${fmtNum(val, 1)}%` };
    }
  },
  {
    id: 32,
    block: '5. Маркетинг і маржа',
    title: 'Націнка vs Знижка (Discount Guard)',
    formulaText: 'Markup = ((Ціна − Собів.) / Собів.) × 100%',
    whereUseful: 'Показує максимальну безпечну знижку, після якої продаж іде в мінус.',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 20,
    yellowThreshold: 5,
    fields: [
      f('cost', 'Собівартість', 40, 1, 10000, 2, '$'),
      f('price', 'Ціна продажу', 100, 1, 20000, 5, '$'),
      f('disc', 'Планована знижка', 20, 0, 90, 1, '%')
    ],
    compute: (v) => {
      const netPrice = v.price * (1 - v.disc / 100);
      const netMargin = ((netPrice - v.cost) / Math.max(1, netPrice)) * 100;
      const maxDisc = ((v.price - v.cost) / Math.max(1, v.price)) * 100;
      return {
        value: netMargin,
        display: `Маржа ${fmtNum(netMargin, 1)}%`,
        hint: `Макс. знижка в нуль: ${fmtNum(maxDisc, 1)}%`
      };
    }
  },
  {
    id: 33,
    block: '5. Маркетинг і маржа',
    title: 'ROAS (Окупність реклами)',
    formulaText: 'ROAS = (Дохід з реклами / Витрати) × 100%',
    whereUseful: 'Швидка оцінка рекламних кабінетів Meta / Google / TikTok.',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 300,
    yellowThreshold: 150,
    fields: [
      f('rev', 'Дохід з реклами', 9000, 0, 500000, 200, '$'),
      f('spend', 'Витрати на рекламу', 2500, 10, 200000, 100, '$')
    ],
    compute: (v) => {
      const val = (v.rev / Math.max(1, v.spend)) * 100;
      return { value: val, display: `${fmtNum(val, 0)}% (${fmtNum(val / 100, 1)}x)` };
    }
  },
  {
    id: 34,
    block: '5. Маркетинг і маржа',
    title: 'ROMI (Чиста окупність маркетингу)',
    formulaText: 'ROMI = ((Дохід × Маржа% − Маркетинг) / Маркетинг) × 100%',
    whereUseful: 'Враховує собівартість, щоб не зливати бюджет у збиткову рекламу.',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 50,
    yellowThreshold: 0,
    fields: [
      f('rev', 'Дохід з реклами', 9000, 0, 500000, 200, '$'),
      f('margin', 'Валова маржа', 55, 5, 100, 1, '%'),
      f('mkt', 'Витрати на маркетинг', 3000, 10, 200000, 100, '$')
    ],
    compute: (v) => {
      const profit = v.rev * (v.margin / 100) - v.mkt;
      const val = (profit / Math.max(1, v.mkt)) * 100;
      return { value: val, display: `${val >= 0 ? '+' : ''}${fmtNum(val, 1)}%` };
    }
  },
  {
    id: 35,
    block: '5. Маркетинг і маржа',
    title: 'Конверсія воронки (CR & CPO)',
    formulaText: 'CR = (Покупки / Трафік) × 100%',
    whereUseful: 'Пошук вузького місця на лендінгу або в онбордингу.',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 3,
    yellowThreshold: 1,
    fields: [
      f('clicks', 'Трафік / Кліки', 2000, 1, 200000, 50, 'шт'),
      f('leads', 'Ліди / Реєстрації', 240, 0, 50000, 5, 'шт'),
      f('sales', 'Покупки', 60, 0, 20000, 1, 'шт'),
      f('budget', 'Бюджет', 1200, 0, 100000, 50, '$')
    ],
    compute: (v) => {
      const cr = (v.sales / Math.max(1, v.clicks)) * 100;
      const cpo = v.budget / Math.max(1, v.sales);
      return {
        value: cr,
        display: `CR ${fmtNum(cr, 2)}%`,
        hint: `Ціна покупки (CPO): $${fmtNum(cpo, 2)}`
      };
    }
  },
  {
    id: 36,
    block: '5. Маркетинг і маржа',
    title: 'Цінова еластичність попиту',
    formulaText: 'Ep = %Зміна продажів / %Зміна ціни',
    whereUseful: 'Чи вигідніше підняти ціну і продавати дорожче меншій кількості людей.',
    unit: 'Ep',
    higherIsBetter: false,
    greenThreshold: 1,
    yellowThreshold: 1.8,
    fields: [
      f('oldPrice', 'Стара ціна', 20, 1, 2000, 1, '$'),
      f('newPrice', 'Нова ціна', 25, 1, 2000, 1, '$'),
      f('oldQty', 'Старі продажі', 200, 1, 20000, 5, 'шт'),
      f('newQty', 'Нові продажі', 175, 1, 20000, 5, 'шт')
    ],
    compute: (v) => {
      const pctP = (v.newPrice - v.oldPrice) / Math.max(0.01, v.oldPrice);
      const pctQ = (v.newQty - v.oldQty) / Math.max(0.01, v.oldQty);
      const ep = Math.abs(pctP) > 0.0001 ? Math.abs(pctQ / pctP) : 0;
      const diffRev = v.newPrice * v.newQty - v.oldPrice * v.oldQty;
      return {
        value: ep,
        display: `Ep = ${fmtNum(ep, 2)}`,
        hint: `Виручка: ${diffRev >= 0 ? '+' : '-'}$${fmtNum(Math.abs(diffRev), 0)}`
      };
    }
  },

  // ==================== БЛОК 6 (37–40) ====================
  {
    id: 37,
    block: '6. Ринок та інвестиції',
    title: 'TAM / SAM / SOM (Обсяг ринку)',
    formulaText: 'SOM = Клієнти × SAM% × SOM% × Річний чек',
    whereUseful: 'Перевірка масштабованості ідеї та слайд для інвесторів.',
    unit: '$/рік',
    higherIsBetter: true,
    greenThreshold: 500000,
    yellowThreshold: 100000,
    fields: [
      f('totalClients', 'Усі клієнти на ринку', 500000, 1000, 10000000, 5000, 'ос'),
      f('samPct', 'Частка вашого сегменту (SAM)', 15, 1, 100, 1, '%'),
      f('somPct', 'Реалістичне захоплення (SOM)', 4, 0.5, 50, 0.5, '%'),
      f('check', 'Середній річний чек', 180, 10, 5000, 10, '$')
    ],
    compute: (v) => {
      const som = v.totalClients * (v.samPct / 100) * (v.somPct / 100) * v.check;
      return { value: som, display: `$${fmtNum(som, 0)}/рік` };
    }
  },
  {
    id: 38,
    block: '6. Ринок та інвестиції',
    title: 'Revenue per Employee (RPE)',
    formulaText: 'RPE = Річна виручка / Кількість людей у команді',
    whereUseful: 'Операційна ефективність команди та рівень автоматизації через ШІ.',
    unit: '$/ос',
    higherIsBetter: true,
    greenThreshold: 100000,
    yellowThreshold: 40000,
    fields: [
      f('annualRev', 'Річна виручка', 360000, 0, 10000000, 5000, '$'),
      f('team', 'Людей у команді', 4, 1, 200, 1, 'ос')
    ],
    compute: (v) => {
      const val = v.annualRev / Math.max(1, v.team);
      return { value: val, display: `$${fmtNum(val, 0)} / ос.` };
    }
  },
  {
    id: 39,
    block: '6. Ринок та інвестиції',
    title: 'Equity Dilution (Розмиття частки)',
    formulaText: 'Нова частка = Поточна × (1 − Інв / (Pre + Інв))',
    whereUseful: 'Скільки % компанії залишиться у фаундерів після входу інвестора.',
    unit: '%',
    higherIsBetter: true,
    greenThreshold: 70,
    yellowThreshold: 50,
    fields: [
      f('share', 'Поточна частка фаундера', 100, 1, 100, 1, '%'),
      f('preMoney', 'Оцінка Pre-Money', 1000000, 50000, 20000000, 50000, '$'),
      f('invest', 'Сума інвестицій', 200000, 10000, 5000000, 10000, '$')
    ],
    compute: (v) => {
      const post = v.preMoney + v.invest;
      const nextShare = v.share * (1 - v.invest / Math.max(1, post));
      return {
        value: nextShare,
        display: `${fmtNum(nextShare, 1)}%`,
        hint: `Post-Money оцінка: $${fmtNum(post, 0)}`
      };
    }
  },
  {
    id: 40,
    block: '6. Ринок та інвестиції',
    title: 'Оцінка стартапу (Valuation)',
    formulaText: 'Valuation = ARR × Галузевий мультиплікатор',
    whereUseful: 'Орієнтовна ринкова вартість проєкту для продажу або раунду.',
    unit: '$',
    higherIsBetter: true,
    greenThreshold: 500000,
    yellowThreshold: 150000,
    fields: [
      f('arr', 'Річний дохід (ARR)', 150000, 0, 5000000, 5000, '$'),
      f('mult', 'Мультиплікатор (SaaS/AI)', 5, 1, 20, 0.5, 'x')
    ],
    compute: (v) => {
      const val = v.arr * v.mult;
      return { value: val, display: `$${fmtNum(val, 0)}` };
    }
  }
];
