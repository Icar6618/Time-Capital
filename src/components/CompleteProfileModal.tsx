import { useState } from 'react';
import { motion } from 'framer-motion';

interface CompleteProfileModalProps {
  initialNickname: string;
  onSave: (nickname: string) => void;
  onClose: () => void;
}

export function CompleteProfileModal({
  initialNickname,
  onSave,
  onClose
}: CompleteProfileModalProps) {
  const [step, setStep] = useState<'username' | 'contacts' | 'permissions'>('username');
  const [value, setValue] = useState(initialNickname);
  const [isBooming, setIsBooming] = useState(false);
  const [perms, setPerms] = useState({ camera: false, mic: false, notifications: false });
  const canSubmit = value.trim().length >= 2 && value.trim() !== initialNickname;

  const requestPermission = async (key: 'camera' | 'mic' | 'notifications') => {
    try {
      if (key === 'camera' && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach((t) => t.stop());
      } else if (key === 'mic' && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      } else if (key === 'notifications' && typeof Notification !== 'undefined') {
        await Notification.requestPermission();
      }
    } catch {
      // ignore if user blocks or browser denies in preview
    }
    setPerms((p) => ({ ...p, [key]: !p[key] }));
  };

  const handleFinishWithBoom = () => {
    if (isBooming) return;
    setIsBooming(true);
    setTimeout(() => {
      onClose();
    }, 550);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSave(value.trim().replace(/^@+/, ''));
    setStep('contacts');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[65] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-16 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Top Back + Progress */}
      <header className="relative z-10 flex shrink-0 items-center gap-3 px-4 pb-2 pt-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Назад"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 transition-colors hover:border-purple-400/50 hover:text-white"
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

        <div className="relative h-2.5 flex-1">
          <div className="h-full w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              animate={
                isBooming
                  ? { scaleY: [1, 1.8, 1], filter: ['brightness(1)', 'brightness(2)', 'brightness(1)'] }
                  : undefined
              }
              transition={{ duration: 0.45 }}
              className={`h-full rounded-full bg-gradient-to-r from-purple-400 to-violet-500 transition-all duration-300 ${
                step === 'username' ? 'w-1/3' : step === 'contacts' ? 'w-2/3' : 'w-full'
              }`}
            />
          </div>

          {/* Boom burst at the end of the progress bar */}
          {isBooming && (
            <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2">
              <motion.span
                initial={{ scale: 0.2, opacity: 1 }}
                animate={{ scale: 3.2, opacity: 0 }}
                transition={{ duration: 0.48, ease: 'easeOut' }}
                className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-amber-300/70 blur-[2px]"
              />
              {[
                { x: -18, y: -16 },
                { x: 10, y: -18 },
                { x: 18, y: 0 },
                { x: 10, y: 16 },
                { x: -14, y: 16 }
              ].map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ scale: 0.5, opacity: 1, x: 0, y: 0 }}
                  animate={{ scale: 1.3, opacity: 0, x: p.x, y: p.y }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="absolute text-xs text-amber-300"
                >
                  ✦
                </motion.span>
              ))}
            </div>
          )}
        </div>
      </header>

      {step === 'username' ? (
        <form
          onSubmit={handleSubmit}
          className="relative z-10 flex flex-1 flex-col justify-between px-5 pb-4 pt-4"
        >
          <div className="space-y-4">
            <h1 className="text-[1.25rem] font-extrabold tracking-tight text-white">
              Налаштуйте ім'я користувача
            </h1>

            <div className="tc-field">
              <span className="font-mono text-[0.95rem] font-bold text-purple-300/80">@</span>
              <input
                type="text"
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value.replace(/^@+/, '').replace(/\s+/g, ''))}
                placeholder="timecapital"
                className="w-full bg-transparent text-[0.95rem] text-white placeholder:text-white/35 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="submit"
              disabled={!canSubmit}
              className={`tc-btn-primary ${!canSubmit ? 'cursor-not-allowed opacity-45' : ''}`}
            >
              Продовжити
            </button>
            <button
              type="button"
              onClick={() => setStep('contacts')}
              className="w-full cursor-pointer py-2 text-center text-[0.78rem] font-extrabold uppercase tracking-wider text-purple-300/80 transition-colors hover:text-white"
            >
              Можливо, пізніше
            </button>
          </div>
        </form>
      ) : step === 'contacts' ? (
        <div className="relative z-10 flex flex-1 flex-col justify-between px-5 pb-4 pt-4">
          <h1 className="text-[1.25rem] font-extrabold leading-snug tracking-tight text-white">
            Синхронізуйте свої контакти, щоб знайти друзів у TIME CAPITAL!
          </h1>

          <div className="flex flex-1 items-center justify-center">
            <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-amber-300/45 bg-gradient-to-br from-amber-300/25 via-purple-600/35 to-purple-950/80 shadow-[0_14px_40px_rgba(139,92,246,0.4)]">
              <span className="text-5xl">📒</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button type="button" onClick={() => setStep('permissions')} className="tc-btn-primary">
              Продовжити
            </button>
            <button
              type="button"
              onClick={() => setStep('permissions')}
              className="w-full cursor-pointer py-2 text-center text-[0.78rem] font-extrabold uppercase tracking-wider text-purple-300/80 transition-colors hover:text-white"
            >
              Не зараз
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex flex-1 flex-col justify-between px-5 pb-4 pt-4">
          <div className="space-y-4">
            <h1 className="text-[1.25rem] font-extrabold leading-snug tracking-tight text-white">
              Надайте дозволи для повної роботи TIME CAPITAL
            </h1>

            <div className="space-y-2.5">
              {(
                [
                  {
                    key: 'camera',
                    icon: '📷',
                    title: 'Камера',
                    desc: 'Для фото у нотатках та аватарі'
                  },
                  {
                    key: 'mic',
                    icon: '🎙️',
                    title: 'Мікрофон',
                    desc: 'Для швидких голосових нотаток'
                  },
                  {
                    key: 'notifications',
                    icon: '🔔',
                    title: 'Повідомлення',
                    desc: 'Нагадування про серію та завдання'
                  }
                ] as const
              ).map((item) => {
                const granted = perms[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => requestPermission(item.key)}
                    className={`tc-card flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-all ${
                      granted ? 'border-emerald-400/50 bg-emerald-500/10' : 'hover:border-purple-400/45'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/12 bg-black/40 text-lg">
                        {item.icon}
                      </span>
                      <div>
                        <p className="text-[0.9rem] font-extrabold text-white">{item.title}</p>
                        <p className="text-[0.72rem] text-white/55">{item.desc}</p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[0.68rem] font-extrabold uppercase ${
                        granted
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-purple-500/20 text-purple-200'
                      }`}
                    >
                      {granted ? 'Дозволено' : 'Дозволити'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <button type="button" onClick={handleFinishWithBoom} className="tc-btn-primary">
              Продовжити
            </button>
            <button
              type="button"
              onClick={handleFinishWithBoom}
              className="w-full cursor-pointer py-2 text-center text-[0.78rem] font-extrabold uppercase tracking-wider text-purple-300/80 transition-colors hover:text-white"
            >
              Не зараз
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
