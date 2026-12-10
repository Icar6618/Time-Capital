import { useState } from 'react';
import { motion } from 'framer-motion';
import { UnifiedModalHeader } from './UnifiedModalHeader';

export type LegalTab = 'privacy' | 'terms';

interface LegalModalProps {
  initialTab?: LegalTab;
  lang?: 'uk' | 'en' | 'ja';
  onClose: () => void;
}

export function LegalModal({ initialTab = 'privacy', lang = 'uk', onClose }: LegalModalProps) {
  const [tab, setTab] = useState<LegalTab>(initialTab);
  const isEn = lang === 'en';
  const isJa = lang === 'ja';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      className="fixed inset-0 z-[160] mx-auto flex w-full max-w-[430px] flex-col bg-gradient-to-b from-[#2e1065] via-[#170736] to-[#0a0318] text-white"
    >
      <UnifiedModalHeader
        title={
          tab === 'privacy'
            ? isEn
              ? 'Privacy Policy'
              : isJa
                ? 'プライバシーポリシー'
                : 'Політика конфіденційності'
            : isEn
              ? 'Terms of Use'
              : isJa
                ? '利用規約'
                : 'Умови використання'
        }
        subtitle="TIME CAPITAL 3.0 • Україна"
        onBack={onClose}
      />

      {/* Tabs */}
      <div className="px-4 pb-3 pt-2">
        <div className="tc-card grid shrink-0 grid-cols-2 gap-1.5 !rounded-full p-1">
          <button
            type="button"
            onClick={() => setTab('privacy')}
            className={`cursor-pointer rounded-full py-2 text-[0.74rem] font-extrabold transition-all ${
              tab === 'privacy'
                ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {isEn ? 'Privacy Policy' : isJa ? 'プライバシー' : 'Політика конфіденційності'}
          </button>
          <button
            type="button"
            onClick={() => setTab('terms')}
            className={`cursor-pointer rounded-full py-2 text-[0.74rem] font-extrabold transition-all ${
              tab === 'terms'
                ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {isEn ? 'Terms of Use' : isJa ? '利用規約' : 'Умови використання'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-10 text-[0.78rem] leading-relaxed text-white/85">
        {tab === 'privacy' ? (
          <>
            <div className="tc-card space-y-2 p-4">
              <h2 className="text-[0.88rem] font-black text-white">1. Загальні положення та володілець даних</h2>
              <p>
                Володільцем та розпорядником персональних даних сервісу <strong>TIME CAPITAL</strong> (далі — «Сервіс») є
                Фізична особа-підприємець <strong>[Прізвище Ім&apos;я По батькові]</strong> (РНОКПП: <strong>[ІПН]</strong>,
                місцезнаходження: <strong>[юридична адреса реєстрації ФОП]</strong>, Україна, email:{' '}
                <a href="mailto:Maleev.nosov@gmail.com" className="text-purple-300 underline">
                  Maleev.nosov@gmail.com
                </a>
                ), що діє під комерційним найменуванням (брендом) <strong>TIME CAPITAL</strong> (далі — «Адміністрація» або «Ми»).
              </p>
              <p className="text-white/60">Дата останнього оновлення: 10 грудня 2026 р.</p>
            </div>

            <div className="tc-card space-y-2 p-4">
              <h2 className="text-[0.88rem] font-black text-white">2. Які дані ми збираємо</h2>
              <ul className="list-disc space-y-1 pl-4">
                <li>
                  <strong>Дані профілю:</strong> ім&apos;я, прізвище, нікнейм, дата народження (для Календаря життя), email
                  (при вході через Google OAuth / Supabase).
                </li>
                <li>
                  <strong>Дані саморозвитку:</strong> розклад, нотатки, звички, цілі, фінансові потоки, капсули часу,
                  ритуали дня (сон, енергія, настрій). За замовчуванням зберігаються локально на вашому пристрої, а при
                  увімкненні хмарної синхронізації — у захищеній базі Supabase (RLS).
                </li>
                <li>
                  <strong>Соціальний шар (Арена):</strong> публічний нікнейм, аватар, XP, серія днів та ліга відображаються
                  іншим учасникам ліги та друзям, яких ви додали.
                </li>
              </ul>
            </div>

            <div className="tc-card space-y-2 p-4">
              <h2 className="text-[0.88rem] font-black text-white">3. Платіжні дані, підписки та реклама</h2>
              <p>
                Сервіс <strong>не зберігає</strong> номери банківських карток, терміни їх дії чи CVV-коди на власних серверах.
              </p>
              <p>
                Сервіс отримує від платіжного провайдера лише технічну інформацію про статус транзакції (успішно/відхилено),
                тип тарифу, дату списання та унікальний ідентифікатор підписки.
              </p>
              <p>
                Обробку фінансових даних здійснюють сторонні сертифіковані платіжні системи (Apple App Store, Google Play
                Billing, Stripe, WayForPay, LiqPay тощо) відповідно до їхніх політик конфіденційності. Також у додатку може
                показуватися добровільна реклама за винагороду (Rewarded Ads) для отримання внутрішньої валюти{' '}
                <code>$TIME</code>.
              </p>
            </div>

            <div className="tc-card space-y-2 p-4">
              <h2 className="text-[0.88rem] font-black text-white">4. Ваші права та видалення даних</h2>
              <p>
                Ми не продаємо ваші персональні дані третім особам. Ви маєте право в будь-який момент експортувати,
                змінити або повністю видалити свої дані та обліковий запис, звернувшись на{' '}
                <a href="mailto:Maleev.nosov@gmail.com" className="text-purple-300 underline">
                  Maleev.nosov@gmail.com
                </a>
                . Запит обробляється протягом 14 календарних днів відповідно до законодавства України та GDPR.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="tc-card space-y-2 p-4">
              <h2 className="text-[0.88rem] font-black text-white">1. Прийняття умов</h2>
              <p>
                Використовуючи додаток <strong>TIME CAPITAL</strong>, ви погоджуєтеся з цими Умовами використання. Сервіс
                надається ФОП <strong>[Прізвище Ім&apos;я По батькові]</strong> (Україна) для особистого планування,
                саморозвитку, обліку звичок та фінансів.
              </p>
            </div>

            <div className="tc-card space-y-2 p-4">
              <h2 className="text-[0.88rem] font-black text-white">2. Платні підписки, покупки та $TIME</h2>
              <p>
                Базовий функціонал Сервісу доступний безкоштовно. Додаткові можливості можуть надаватися за разовою
                оплатою або рекурентною підпискою (Pro) через Google Play, App Store або сертифіковані платіжні шлюзи.
              </p>
              <p>
                Внутрішня ігрова валюта <code>$TIME</code> та бали <code>XP</code> не мають грошової вартості поза
                додатком і не підлягають обміну на реальні гроші. Скасувати підписку можна у будь-який момент у
                налаштуваннях вашого магазину додатків.
              </p>
            </div>

            <div className="tc-card space-y-2 p-4">
              <h2 className="text-[0.88rem] font-black text-white">3. Відмова від відповідальності та контакти</h2>
              <p>
                Поради AI-асистента, фінансові калькулятори та інсайти енергії мають інформаційний характер і не є
                медичною чи фінансовою консультацією. З усіх питань пишіть на{' '}
                <a href="mailto:Maleev.nosov@gmail.com" className="text-purple-300 underline">
                  Maleev.nosov@gmail.com
                </a>
                .
              </p>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
