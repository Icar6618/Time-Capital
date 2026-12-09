import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  deleteMemoryFromArchive,
  getMemoryArchive,
  MemoryArchiveItem,
  MemorySource
} from '../utils/memoryArchive';

interface HistoryAlbumModalProps {
  onClose: () => void;
  onOpenSource?: (source: MemorySource) => void;
}

const MONTHS_UK = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень'
];

const SOURCE_META: Record<MemorySource, { icon: string; label: string; badge: string }> = {
  challenge: {
    icon: '🏆',
    label: 'Виклик',
    badge: 'border-amber-400/45 bg-amber-500/15 text-amber-200'
  },
  note: {
    icon: '📝',
    label: 'Нотатка',
    badge: 'border-purple-400/45 bg-purple-500/15 text-purple-200'
  },
  capsule: {
    icon: '⏳',
    label: 'Капсула часу',
    badge: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
  }
};

export function HistoryAlbumModal({ onClose, onOpenSource }: HistoryAlbumModalProps) {
  const [items, setItems] = useState<MemoryArchiveItem[]>(() => getMemoryArchive());
  const [filter, setFilter] = useState<'all' | 'challenge' | 'note' | 'capsule' | 'audio'>('all');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<MemoryArchiveItem | null>(null);

  useEffect(() => {
    const refresh = () => setItems(getMemoryArchive());
    window.addEventListener('tc-archive-updated', refresh);
    return () => window.removeEventListener('tc-archive-updated', refresh);
  }, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filter === 'all') return true;
      if (filter === 'audio') return item.mediaType === 'audio';
      return item.source === filter;
    });
  }, [items, filter]);

  // Group chronologically by Month & Year (like a family album)
  const grouped = useMemo(() => {
    const groups: { key: string; label: string; entries: MemoryArchiveItem[] }[] = [];
    const map = new Map<string, MemoryArchiveItem[]>();
    for (const item of filtered) {
      const d = new Date(item.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!map.has(key)) {
        map.set(key, []);
        groups.push({
          key,
          label: `${MONTHS_UK[d.getMonth()]} ${d.getFullYear()}`,
          entries: map.get(key)!
        });
      }
      map.get(key)!.push(item);
    }
    return groups;
  }, [filtered]);

  const visualCount = items.filter(
    (i) => i.mediaType === 'photo' || i.mediaType === 'video' || i.mediaType === 'screenshot'
  ).length;
  const audioCount = items.filter((i) => i.mediaType === 'audio').length;

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-500/12 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Назад"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white"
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
          <h1 className="text-[1.04rem] font-extrabold tracking-tight text-white">
            📖 Історія життя
          </h1>
          <p className="text-[0.64rem] text-amber-200/75">Альбом твоїх спогадів</p>
        </div>

        <span className="w-9" />
      </header>

      {/* Scrollable Album Body */}
      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-10 pt-4">
        {/* Warm Summary Card */}
        <div className="tc-card grid grid-cols-3 gap-2 border-amber-400/25 bg-gradient-to-br from-amber-500/10 via-purple-950/40 to-black/60 p-3 text-center">
          <div>
            <p className="font-mono text-[1.1rem] font-black text-amber-300">{items.length}</p>
            <p className="text-[0.64rem] font-bold text-white/55">Спогадів</p>
          </div>
          <div>
            <p className="font-mono text-[1.1rem] font-black text-purple-200">{visualCount}</p>
            <p className="text-[0.64rem] font-bold text-white/55">Фото / Відео</p>
          </div>
          <div>
            <p className="font-mono text-[1.1rem] font-black text-emerald-300">{audioCount}</p>
            <p className="text-[0.64rem] font-bold text-white/55">Голосових</p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
          {(
            [
              { id: 'all', label: 'Усі спогади' },
              { id: 'challenge', label: '🏆 Виклики' },
              { id: 'note', label: '📝 Нотатки' },
              { id: 'capsule', label: '⏳ Капсули часу' },
              { id: 'audio', label: '🎙️ Голосові' }
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`shrink-0 whitespace-nowrap cursor-pointer rounded-full border px-3 py-1.5 text-[0.7rem] font-bold transition-all ${
                  active
                    ? 'border-amber-300/70 bg-amber-500/20 text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                    : 'border-white/10 bg-white/[0.04] text-white/60 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Album Timeline */}
        {grouped.length === 0 ? (
          <div className="tc-card space-y-2.5 p-7 text-center">
            <span className="text-4xl">🎞️</span>
            <h2 className="text-[0.96rem] font-extrabold text-white">
              Твій альбом спогадів поки порожній
            </h2>
            <p className="text-[0.76rem] leading-relaxed text-white/55">
              Додавай фото, відео, скріншоти та голосові у викликах, нотатках або капсулах часу —
              вони автоматично збережуться тут по роках і місяцях.
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.key} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                <h2 className="text-[0.82rem] font-extrabold uppercase tracking-wider text-amber-200">
                  {group.label}
                </h2>
              </div>

              <div className="space-y-3">
                {group.entries.map((entry) => {
                  const meta = SOURCE_META[entry.source];
                  const dt = new Date(entry.createdAt);
                  const dateLabel = `${String(dt.getDate()).padStart(2, '0')}.${String(
                    dt.getMonth() + 1
                  ).padStart(2, '0')}.${dt.getFullYear()} · ${String(dt.getHours()).padStart(
                    2,
                    '0'
                  )}:${String(dt.getMinutes()).padStart(2, '0')}`;

                  return (
                    <article
                      key={entry.id}
                      className="tc-card space-y-2.5 border-white/12 bg-[#110822]/85 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.64rem] font-extrabold ${meta.badge}`}
                        >
                          <span>{meta.icon}</span>
                          <span>
                            {meta.label}
                            {entry.category ? ` · ${entry.category}` : ''}
                          </span>
                        </span>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[0.64rem] text-white/45">
                            {dateLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteItem(entry)}
                            className="cursor-pointer text-[0.68rem] text-white/35 hover:text-rose-400"
                            title="Видалити з історії"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <h3 className="text-[0.9rem] font-extrabold text-white">
                        {entry.sourceTitle}
                      </h3>

                      {(entry.mediaType === 'photo' || entry.mediaType === 'screenshot') && (
                        <button
                          type="button"
                          onClick={() => setLightboxUrl(entry.mediaUrl)}
                          className="block w-full cursor-pointer overflow-hidden rounded-2xl border border-white/12"
                        >
                          <img
                            src={entry.mediaUrl}
                            alt={entry.sourceTitle}
                            className="max-h-56 w-full object-cover"
                          />
                        </button>
                      )}

                      {entry.mediaType === 'video' && (
                        <video
                          src={entry.mediaUrl}
                          controls
                          className="max-h-56 w-full rounded-2xl border border-white/12 bg-black"
                        />
                      )}

                      {entry.mediaType === 'audio' && (
                        <div className="rounded-2xl border border-purple-400/25 bg-black/45 p-2.5">
                          <audio src={entry.mediaUrl} controls className="h-9 w-full" />
                        </div>
                      )}

                      {entry.reflection && (
                        <p className="border-l-2 border-amber-400/50 pl-2.5 text-[0.76rem] italic leading-relaxed text-white/75">
                          «{entry.reflection}»
                        </p>
                      )}

                      {onOpenSource && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenSource(entry.source)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-[0.72rem] font-bold text-purple-200 transition hover:border-purple-300/60 hover:bg-purple-500/25 active:scale-95"
                          >
                            <span>📍</span>
                            <span>
                              {entry.source === 'challenge'
                                ? 'Відкрити у Викликах →'
                                : entry.source === 'note'
                                  ? 'Відкрити у Нотатках →'
                                  : 'Відкрити у Капсулі часу →'}
                            </span>
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Confirm Delete Memory Modal */}
      {confirmDeleteItem && (
        <div
          onClick={() => setConfirmDeleteItem(null)}
          className="fixed inset-0 z-[105] mx-auto flex max-w-[430px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-card w-full max-w-sm space-y-4 border-rose-400/35 bg-[#120724] p-5 text-center shadow-2xl"
          >
            <span className="text-3xl">🗑️</span>
            <div className="space-y-1">
              <h3 className="text-[0.98rem] font-extrabold text-white">
                Видалити спогад з Історії?
              </h3>
              <p className="text-[0.76rem] text-white/60">
                «{confirmDeleteItem.sourceTitle}» буде видалено назавжди. Ти точно цього хочеш?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteItem(null)}
                className="tc-btn-secondary py-2.5 text-[0.76rem]"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteMemoryFromArchive(confirmDeleteItem.id);
                  setConfirmDeleteItem(null);
                }}
                className="cursor-pointer rounded-full border border-rose-400/55 bg-rose-500/25 py-2.5 text-[0.76rem] font-extrabold uppercase tracking-wider text-rose-200 hover:bg-rose-500/40"
              >
                Видалити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Photo Lightbox */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
        >
          <img
            src={lightboxUrl}
            alt="Спогад"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </motion.div>
  );
}
