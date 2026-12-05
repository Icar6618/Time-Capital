import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NoteTagItem, QuickNoteItem } from './QuickNoteModal';

interface NotesListModalProps {
  notes: QuickNoteItem[];
  tags: NoteTagItem[];
  onAddNoteClick: () => void;
  onOpenNote: (note: QuickNoteItem) => void;
  onAddTag: (tag: NoteTagItem) => void;
  onUpdateTag?: (oldName: string, updated: NoteTagItem) => void;
  onDeleteTag?: (name: string) => void;
  onDeleteNotes: (ids: string[]) => void;
  onSetPinnedNotes: (ids: string[], pinned: boolean) => void;
  onSetHiddenNotes: (ids: string[], hidden: boolean) => void;
  onMoveNotesToTag: (ids: string[], targetTag: string) => void;
  onClose: () => void;
}

interface QuickTodoTask {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

const UK_MONTHS = [
  'Січня',
  'Лютого',
  'Березня',
  'Квітня',
  'Травня',
  'Червня',
  'Липня',
  'Серпня',
  'Вересня',
  'Жовтня',
  'Листопада',
  'Грудня'
];

const UK_DAYS = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

const FOLDER_COLORS = [
  '#8b5cf6',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#ef4444',
  '#06b6d4',
  '#eab308'
];

const FOLDER_ICONS = ['💼', '📝', '🔥', '📚', '💪', '💡', '🎯', '💰', '🚀', '✨', '📌', '📁'];

function formatNoteDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays >= 0 && diffDays < 5) {
    const dayName = UK_DAYS[date.getDay()];
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${dayName} ${hh}:${mm}`;
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = UK_MONTHS[date.getMonth()] ?? '';
  return `${day} ${month}`;
}

function extractTitleAndPreview(note: QuickNoteItem): { title: string; preview: string } {
  const cleanedLines = (note.text || '')
    .split('\n')
    .map((line) =>
      line
        .replace(/^##\s+/, '')
        .replace(/^\[x\]\s+/i, '☑ ')
        .replace(/^\[\s?\]\s+/, '☐ ')
        .trim()
    )
    .filter(Boolean);

  if (note.title?.trim()) {
    return {
      title: note.title.trim(),
      preview: cleanedLines.join('\n') || 'Нотатка без тексту'
    };
  }

  if (cleanedLines.length === 0) {
    return { title: 'Медіа-нотатка', preview: 'Додано вкладення' };
  }

  if (cleanedLines.length === 1) {
    return { title: cleanedLines[0], preview: cleanedLines[0] };
  }

  return {
    title: cleanedLines[0],
    preview: cleanedLines.slice(1).join('\n')
  };
}

function formatSelectedLabel(count: number): string {
  if (count === 0) return 'Виберіть обʼєкти';
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `Вибрано ${count} об'єкт`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `Вибрано ${count} об'єкти`;
  }
  return `Вибрано ${count} об'єктів`;
}

export function NotesListModal({
  notes,
  tags,
  onAddNoteClick,
  onOpenNote,
  onAddTag,
  onUpdateTag,
  onDeleteTag,
  onDeleteNotes,
  onSetPinnedNotes,
  onSetHiddenNotes,
  onMoveNotesToTag,
  onClose
}: NotesListModalProps) {
  const [bottomSection, setBottomSection] = useState<'notes' | 'tasks'>('notes');
  const [selectedTag, setSelectedTag] = useState<string>('Усі');
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [isFoldersModalOpen, setIsFoldersModalOpen] = useState(false);
  const [editingFolderOriginalName, setEditingFolderOriginalName] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState<string>(FOLDER_COLORS[0]);
  const [newFolderIcon, setNewFolderIcon] = useState<string>('💡');
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);
  const [showHiddenFolder, setShowHiddenFolder] = useState(false);

  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const [quickTasks, setQuickTasks] = useState<QuickTodoTask[]>([
    {
      id: 'qt-1',
      text: 'Визначити 3 головні пріоритети на завтра',
      done: false,
      createdAt: 'Сьогодні'
    },
    {
      id: 'qt-2',
      text: 'Провести 45 хв глибокого фокусу без телефону',
      done: true,
      createdAt: 'Сьогодні'
    }
  ]);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');

  const pressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const justLongPressedRef = useRef(false);

  const showToast = (msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const viewingHidden = selectedTag === '__hidden__';

  const filtered = notes
    .filter((n) => {
      if (viewingHidden) return Boolean(n.isHidden);
      if (n.isHidden) return false;
      return selectedTag === 'Усі' || n.tag === selectedTag;
    })
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));

  const leftCol = filtered.filter((_, idx) => idx % 2 === 0);
  const rightCol = filtered.filter((_, idx) => idx % 2 === 1);

  const hiddenCount = notes.filter((n) => n.isHidden).length;

  const clearPressTimer = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  const enterSelectionWith = (noteId: string) => {
    setIsSelectionMode(true);
    setSelectedIds((prev) => (prev.includes(noteId) ? prev : [...prev, noteId]));
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(18);
    }
  };

  const exitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedIds([]);
  };

  const toggleSelectNote = (noteId: string) => {
    setSelectedIds((prev) =>
      prev.includes(noteId) ? prev.filter((id) => id !== noteId) : [...prev, noteId]
    );
  };

  const handleToggleSelectAll = () => {
    const visibleIds = filtered.map((n) => n.id);
    if (visibleIds.length === 0) return;
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  };

  const handleCardPointerDown = (e: React.PointerEvent, noteId: string) => {
    if (isSelectionMode) return;
    pressOriginRef.current = { x: e.clientX, y: e.clientY };
    clearPressTimer();
    pressTimerRef.current = window.setTimeout(() => {
      justLongPressedRef.current = true;
      enterSelectionWith(noteId);
      pressTimerRef.current = null;
    }, 360);
  };

  const handleCardPointerMove = (e: React.PointerEvent) => {
    if (pressTimerRef.current === null) return;
    const dist = Math.hypot(
      e.clientX - pressOriginRef.current.x,
      e.clientY - pressOriginRef.current.y
    );
    if (dist > 10) {
      clearPressTimer();
    }
  };

  const handleCardClick = (note: QuickNoteItem) => {
    if (justLongPressedRef.current) {
      justLongPressedRef.current = false;
      return;
    }
    if (isSelectionMode) {
      toggleSelectNote(note.id);
      return;
    }
    onOpenNote(note);
  };

  const selectedNotesObj = notes.filter((n) => selectedIds.includes(n.id));
  const allSelectedPinned =
    selectedNotesObj.length > 0 && selectedNotesObj.every((n) => n.isPinned);

  const handleActionHide = () => {
    if (selectedIds.length === 0) return;
    const nextHidden = !viewingHidden;
    onSetHiddenNotes(selectedIds, nextHidden);
    exitSelectionMode();
    showToast(
      nextHidden ? 'Нотатки переміщено в Приховані 🔒' : 'Нотатки повернуто до загального списку'
    );
  };

  const handleActionPin = () => {
    if (selectedIds.length === 0) return;
    const nextPinned = !allSelectedPinned;
    onSetPinnedNotes(selectedIds, nextPinned);
    exitSelectionMode();
    showToast(nextPinned ? 'Закріплено вгорі 📌' : 'Відкріплено');
  };

  const startCreateFolderForm = () => {
    setEditingFolderOriginalName(null);
    setNewFolderName('');
    setNewFolderColor(FOLDER_COLORS[tags.length % FOLDER_COLORS.length]);
    setNewFolderIcon('💡');
  };

  const startEditFolder = (tag: NoteTagItem) => {
    setEditingFolderOriginalName(tag.name);
    setNewFolderName(tag.name);
    setNewFolderColor(tag.color);
    setNewFolderIcon(tag.icon || '📁');
  };

  const handleSaveFolder = () => {
    const clean = newFolderName.trim();
    if (!clean) return;

    if (editingFolderOriginalName) {
      onUpdateTag?.(editingFolderOriginalName, {
        name: clean,
        color: newFolderColor,
        icon: newFolderIcon
      });
      if (selectedTag === editingFolderOriginalName) {
        setSelectedTag(clean);
      }
      startCreateFolderForm();
      showToast(`Папку «${clean}» оновлено`);
      return;
    }

    onAddTag({ name: clean, color: newFolderColor, icon: newFolderIcon });
    setNewFolderName('');
    setSelectedTag(clean);
    setIsFoldersModalOpen(false);
    showToast(`Папку «${clean}» створено`);
  };

  const handleAddQuickTask = () => {
    const clean = newTaskText.trim();
    if (!clean) return;
    setQuickTasks((prev) => [
      { id: `qt-${Date.now()}`, text: clean, done: false, createdAt: 'Щойно' },
      ...prev
    ]);
    setNewTaskText('');
    setIsAddingTask(false);
  };

  const renderNoteCard = (note: QuickNoteItem) => {
    const { title, preview } = extractTitleAndPreview(note);
    const isSelected = selectedIds.includes(note.id);

    return (
      <motion.div
        key={note.id}
        layout
        whileTap={{ scale: 0.98 }}
        onPointerDown={(e) => handleCardPointerDown(e, note.id)}
        onPointerMove={handleCardPointerMove}
        onPointerUp={clearPressTimer}
        onPointerLeave={clearPressTimer}
        onPointerCancel={clearPressTimer}
        onContextMenu={(e) => {
          e.preventDefault();
          enterSelectionWith(note.id);
        }}
        onClick={() => handleCardClick(note)}
        className={`group relative cursor-pointer select-none rounded-[22px] border p-3.5 backdrop-blur-md transition-all ${
          isSelected
            ? 'border-purple-400/75 bg-gradient-to-b from-purple-500/22 to-purple-900/25 shadow-[0_0_24px_rgba(168,85,247,0.3)]'
            : note.isPinned
              ? 'border-purple-400/35 bg-gradient-to-b from-purple-500/12 to-white/[0.03] hover:border-purple-400/55'
              : 'border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.025] hover:border-purple-400/35'
        }`}
      >
        <div className="flex items-start justify-between gap-1.5">
          <h3 className="line-clamp-1 text-[0.93rem] font-extrabold tracking-tight text-white">
            {title}
          </h3>
          {note.isPinned && (
            <span className="shrink-0 text-[0.72rem] text-purple-300" title="Закріплено">
              📌
            </span>
          )}
        </div>

        <p className="mt-2 line-clamp-4 whitespace-pre-line text-[0.77rem] leading-[1.42] text-white/55">
          {preview}
        </p>

        <div className="mt-3.5 flex items-center justify-between gap-2">
          <span className="text-[0.68rem] font-semibold text-white/38">
            {formatNoteDate(note.createdAt)}
          </span>

          {isSelectionMode && (
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                isSelected
                  ? 'border-purple-300 bg-gradient-to-br from-[#a855f7] to-[#6d28d9] text-white shadow-[0_0_12px_rgba(168,85,247,0.75)]'
                  : 'border-white/30 bg-white/[0.04]'
              }`}
            >
              {isSelected && (
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Ambient TIME CAPITAL glow */}
      <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Top Action Bar */}
      <header className="relative z-20 flex shrink-0 items-center justify-between px-4 pb-1 pt-3.5">
        {isSelectionMode ? (
          <>
            <button
              type="button"
              onClick={exitSelectionMode}
              aria-label="Скасувати вибір"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleToggleSelectAll}
              aria-label="Вибрати всі"
              title="Вибрати всі або зняти вибір"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-purple-200 transition-colors hover:border-purple-400/50 hover:text-white"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="4 7 6.5 9.5 10.5 5.5" />
                <line x1="13" y1="7" x2="20" y2="7" />
                <polyline points="4 13 6.5 15.5 10.5 11.5" />
                <line x1="13" y1="13" x2="20" y2="13" />
                <polyline points="4 19 6.5 21.5 10.5 17.5" />
                <line x1="13" y1="19" x2="20" y2="19" />
              </svg>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              aria-label="Назад"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white"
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFoldersModalOpen(true)}
                aria-label="Папки нотаток"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 transition-colors hover:border-purple-400/50 hover:text-white"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => setIsSettingsMenuOpen((v) => !v)}
                aria-label="Налаштування нотаток"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 transition-colors hover:border-purple-400/50 hover:text-white"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2.69l5.66 3.27v6.54L12 15.77l-5.66-3.27V5.96L12 2.69z" transform="translate(0 2.5)" />
                  <circle cx="12" cy="11.7" r="2.3" />
                </svg>
              </button>
            </div>
          </>
        )}
      </header>

      {/* Quick Settings Popover */}
      <AnimatePresence>
        {isSettingsMenuOpen && !isSelectionMode && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            className="absolute right-4 top-14 z-30 w-60 rounded-2xl border border-purple-400/35 bg-[#120924]/95 p-2.5 shadow-[0_14px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => {
                const next = !showHiddenFolder;
                setShowHiddenFolder(next);
                if (!next && selectedTag === '__hidden__') setSelectedTag('Усі');
                setIsSettingsMenuOpen(false);
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[0.78rem] font-bold text-white/90 hover:bg-white/[0.06]"
            >
              <span>🔒 Приховані нотатки ({hiddenCount})</span>
              <span className={showHiddenFolder ? 'text-purple-300' : 'text-white/35'}>
                {showHiddenFolder ? 'Увімк.' : 'Вимк.'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSettingsMenuOpen(false);
                if (filtered[0]) enterSelectionWith(filtered[0].id);
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[0.78rem] font-bold text-white/90 hover:bg-white/[0.06]"
            >
              <span>☑️ Вибрати декілька</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Big Title */}
      <div className="relative z-10 shrink-0 px-4 pb-2 pt-2">
        <h1 className="text-[1.72rem] font-extrabold tracking-tight text-white">
          {isSelectionMode
            ? formatSelectedLabel(selectedIds.length)
            : bottomSection === 'notes'
              ? 'Нотатки'
              : 'Задачі'}
        </h1>
      </div>

      {bottomSection === 'notes' ? (
        <>
          {/* Folder / Category Pills */}
          <div className="no-scrollbar relative z-10 flex shrink-0 gap-2 overflow-x-auto px-4 pb-3 pt-1">
            <button
              type="button"
              onClick={() => setSelectedTag('Усі')}
              className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[0.78rem] font-bold transition-all ${
                selectedTag === 'Усі'
                  ? 'border-purple-400/55 bg-purple-500/25 text-white shadow-[0_4px_16px_rgba(139,92,246,0.28)]'
                  : 'border-white/10 bg-white/[0.035] text-white/55 hover:border-white/20 hover:text-white'
              }`}
            >
              Усі
            </button>

            {tags.map((tag) => {
              const active = selectedTag === tag.name;
              return (
                <button
                  key={tag.name}
                  type="button"
                  onClick={() => setSelectedTag(tag.name)}
                  style={
                    active
                      ? {
                          backgroundColor: `${tag.color}38`,
                          borderColor: `${tag.color}99`,
                          boxShadow: `0 4px 16px ${tag.color}44`
                        }
                      : undefined
                  }
                  className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[0.78rem] font-bold transition-all ${
                    active
                      ? 'text-white'
                      : 'border-white/10 bg-white/[0.035] text-white/60 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {tag.icon && <span className="text-[0.82rem] leading-none">{tag.icon}</span>}
                  <span>{tag.name}</span>
                </button>
              );
            })}

            {(showHiddenFolder || viewingHidden) && (
              <button
                type="button"
                onClick={() => setSelectedTag('__hidden__')}
                className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[0.78rem] font-bold transition-all ${
                  viewingHidden
                    ? 'border-purple-400/55 bg-purple-500/25 text-white shadow-[0_4px_16px_rgba(139,92,246,0.28)]'
                    : 'border-white/10 bg-white/[0.035] text-white/55 hover:text-white'
                }`}
              >
                🔒 Приховані ({hiddenCount})
              </button>
            )}
          </div>

          {/* 2-Column Masonry Grid */}
          <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-24 pt-1">
            {filtered.length === 0 ? (
              <div className="tc-card mt-6 space-y-3 p-6 text-center">
                <p className="text-3xl">{viewingHidden ? '🔒' : '📝'}</p>
                <p className="text-[0.96rem] font-extrabold text-white">
                  {viewingHidden ? 'Прихованих нотаток немає' : 'У цій папці поки порожньо'}
                </p>
                <p className="text-[0.76rem] text-white/55">
                  {viewingHidden
                    ? 'Затисни будь-яку нотатку та натисни «Приховати», щоб перенести її сюди.'
                    : 'Натисни кнопку «+» знизу, щоб зафіксувати нову думку.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 items-start gap-3">
                <div className="flex flex-col gap-3">{leftCol.map(renderNoteCard)}</div>
                <div className="flex flex-col gap-3">{rightCol.map(renderNoteCard)}</div>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Quick Tasks Section (Задачі tab) */
        <div className="relative z-10 flex-1 space-y-2.5 overflow-y-auto px-4 pb-24 pt-2">
          {isAddingTask && (
            <div className="tc-card space-y-2.5 p-3.5">
              <div className="tc-field h-10">
                <input
                  type="text"
                  autoFocus
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddQuickTask();
                  }}
                  placeholder="Нова швидка задача..."
                  className="w-full bg-transparent text-[0.86rem] text-white placeholder:text-white/35 focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="tc-btn-secondary flex-1 py-2 text-[0.72rem]"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={handleAddQuickTask}
                  className="tc-btn-primary flex-1 py-2 text-[0.72rem]"
                >
                  Додати
                </button>
              </div>
            </div>
          )}

          {quickTasks.map((task) => (
            <div
              key={task.id}
              onClick={() =>
                setQuickTasks((prev) =>
                  prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
                )
              }
              className="tc-card flex cursor-pointer items-center justify-between gap-3 p-4 transition-colors hover:border-purple-400/40"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                    task.done
                      ? 'border-purple-400 bg-purple-500 text-white'
                      : 'border-white/30 bg-white/[0.04]'
                  }`}
                >
                  {task.done && '✓'}
                </span>
                <span
                  className={`text-[0.88rem] font-semibold ${
                    task.done ? 'text-white/40 line-through' : 'text-white/90'
                  }`}
                >
                  {task.text}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setQuickTasks((prev) => prev.filter((t) => t.id !== task.id));
                }}
                className="cursor-pointer text-xs text-white/35 hover:text-rose-400"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Floating Add (+) Button in Normal Mode */}
      <AnimatePresence>
        {!isSelectionMode && (
          <motion.button
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => {
              if (bottomSection === 'notes') {
                onAddNoteClick();
              } else {
                setIsAddingTask(true);
              }
            }}
            aria-label="Створити"
            className="absolute bottom-[78px] right-5 z-20 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-purple-300/50 bg-gradient-to-b from-[#a855f7] to-[#6d28d9] text-white shadow-[0_8px_28px_rgba(139,92,246,0.65)] transition-transform hover:scale-105"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bottom Bar: Normal Tabs (Нотатки | Задачі) vs Selection Action Bar */}
      {isSelectionMode ? (
        <motion.footer
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative z-20 grid shrink-0 grid-cols-4 border-t border-white/10 bg-[#0d061d]/95 px-2 py-2.5 backdrop-blur-xl"
        >
          {/* 1. Приховати */}
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleActionHide}
            className="flex cursor-pointer flex-col items-center gap-1 py-1 text-white/85 transition-colors hover:text-purple-300 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <span className="text-[0.68rem] font-semibold">
              {viewingHidden ? 'Показати' : 'Приховати'}
            </span>
          </button>

          {/* 2. Закріпити */}
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleActionPin}
            className="flex cursor-pointer flex-col items-center gap-1 py-1 text-white/85 transition-colors hover:text-purple-300 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </svg>
            <span className="text-[0.68rem] font-semibold">
              {allSelectedPinned ? 'Відкріпити' : 'Закріпити'}
            </span>
          </button>

          {/* 3. Перемістити до */}
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => setIsMoveModalOpen(true)}
            className="flex cursor-pointer flex-col items-center gap-1 py-1 text-white/85 transition-colors hover:text-purple-300 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              <path d="M10 13h5" />
              <path d="M13 10l3 3-3 3" />
            </svg>
            <span className="text-[0.68rem] font-semibold">Перемістити до</span>
          </button>

          {/* 4. Видалити */}
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => setIsDeleteConfirmOpen(true)}
            className="flex cursor-pointer flex-col items-center gap-1 py-1 text-white/85 transition-colors hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
            <span className="text-[0.68rem] font-semibold">Видалити</span>
          </button>
        </motion.footer>
      ) : (
        <footer className="relative z-20 grid shrink-0 grid-cols-2 border-t border-white/10 bg-[#0d061d]/95 px-4 py-2 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setBottomSection('notes')}
            className={`flex cursor-pointer flex-col items-center gap-1 py-1 transition-colors ${
              bottomSection === 'notes' ? 'text-purple-300' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={bottomSection === 'notes' ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="3" width="16" height="18" rx="3" />
              <line
                x1="8"
                y1="8"
                x2="16"
                y2="8"
                stroke={bottomSection === 'notes' ? '#080412' : 'currentColor'}
              />
              <line
                x1="8"
                y1="12"
                x2="16"
                y2="12"
                stroke={bottomSection === 'notes' ? '#080412' : 'currentColor'}
              />
              <line
                x1="8"
                y1="16"
                x2="13"
                y2="16"
                stroke={bottomSection === 'notes' ? '#080412' : 'currentColor'}
              />
            </svg>
            <span className="text-[0.69rem] font-bold">Нотатки</span>
          </button>

          <button
            type="button"
            onClick={() => setBottomSection('tasks')}
            className={`flex cursor-pointer flex-col items-center gap-1 py-1 transition-colors ${
              bottomSection === 'tasks' ? 'text-purple-300' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="4" width="16" height="16" rx="3" />
              <polyline points="8.5 12 11 14.5 15.5 9.5" />
            </svg>
            <span className="text-[0.69rem] font-bold">Задачі</span>
          </button>
        </footer>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none absolute bottom-20 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-purple-400/45 bg-[#190c33]/95 px-4 py-2 text-[0.75rem] font-bold text-purple-100 shadow-lg backdrop-blur-md"
          >
            {toastText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Folders Management Modal (📁 icon) */}
      <AnimatePresence>
        {isFoldersModalOpen && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-md"
            onClick={() => {
              setEditingFolderOriginalName(null);
              setIsFoldersModalOpen(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card flex max-h-[88vh] w-full max-w-sm flex-col overflow-hidden p-5"
            >
              <div className="mb-3 flex shrink-0 items-center justify-between">
                <h2 className="text-[1.05rem] font-extrabold text-white">Папки нотаток</h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingFolderOriginalName(null);
                    setIsFoldersModalOpen(false);
                  }}
                  className="cursor-pointer text-sm text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Folders List */}
              <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
                {tags.map((tag) => {
                  const count = notes.filter((n) => !n.isHidden && n.tag === tag.name).length;
                  const isBeingEdited = editingFolderOriginalName === tag.name;
                  return (
                    <div
                      key={tag.name}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                        isBeingEdited
                          ? 'border-purple-400/65 bg-purple-500/15'
                          : 'border-white/8 bg-white/[0.03] hover:border-purple-400/35'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTag(tag.name);
                          setEditingFolderOriginalName(null);
                          setIsFoldersModalOpen(false);
                        }}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                      >
                        <span
                          style={{
                            backgroundColor: `${tag.color}28`,
                            borderColor: `${tag.color}75`
                          }}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-sm"
                        >
                          {tag.icon || '📁'}
                        </span>
                        <span className="truncate text-[0.84rem] font-bold text-white">
                          {tag.name}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="mr-1 font-mono text-[0.75rem] text-white/50">{count}</span>
                        <button
                          type="button"
                          onClick={() => startEditFolder(tag)}
                          title="Змінити колір та іконку"
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[0.7rem] text-purple-200 hover:border-purple-400/50 hover:text-white"
                        >
                          ✎
                        </button>
                        {tags.length > 1 && onDeleteTag && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTag(tag.name);
                              if (selectedTag === tag.name) setSelectedTag('Усі');
                              if (editingFolderOriginalName === tag.name) startCreateFolderForm();
                            }}
                            title="Видалити папку"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[0.7rem] text-white/45 hover:border-rose-400/50 hover:text-rose-300"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setShowHiddenFolder(true);
                    setSelectedTag('__hidden__');
                    setEditingFolderOriginalName(null);
                    setIsFoldersModalOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-purple-400/25 bg-purple-500/10 px-3 py-2 text-left hover:border-purple-400/50"
                >
                  <span className="flex items-center gap-2.5 text-[0.84rem] font-bold text-purple-200">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-purple-400/40 bg-purple-500/20 text-sm">
                      🔒
                    </span>
                    Приховані нотатки
                  </span>
                  <span className="font-mono text-[0.75rem] text-purple-200/70">{hiddenCount}</span>
                </button>
              </div>

              {/* Create / Edit Folder Form with Color & Icon Picker */}
              <div className="mt-3 shrink-0 space-y-2.5 border-t border-white/10 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-200/80">
                    {editingFolderOriginalName
                      ? `Редагування: ${editingFolderOriginalName}`
                      : 'Нова папка'}
                  </span>
                  {editingFolderOriginalName && (
                    <button
                      type="button"
                      onClick={startCreateFolderForm}
                      className="cursor-pointer text-[0.68rem] font-bold text-white/55 hover:text-white"
                    >
                      Скасувати
                    </button>
                  )}
                </div>

                {/* Live Icon + Color Badge + Name Input */}
                <div className="flex items-center gap-2">
                  <div
                    style={{
                      backgroundColor: `${newFolderColor}30`,
                      borderColor: `${newFolderColor}90`,
                      boxShadow: `0 0 14px ${newFolderColor}40`
                    }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg transition-all"
                  >
                    {newFolderIcon}
                  </div>
                  <div className="tc-field h-10 flex-1">
                    <input
                      type="text"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveFolder();
                      }}
                      placeholder="Назва нової папки..."
                      className="w-full bg-transparent text-[0.84rem] text-white placeholder:text-white/35 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Color Picker */}
                <div className="space-y-1">
                  <span className="text-[0.62rem] font-extrabold uppercase tracking-wider text-white/50">
                    Колір папки
                  </span>
                  <div className="flex items-center justify-between gap-1.5 py-0.5">
                    {FOLDER_COLORS.map((color) => {
                      const active = newFolderColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setNewFolderColor(color)}
                          style={{ backgroundColor: color }}
                          aria-label={`Колір ${color}`}
                          className={`h-6 w-6 cursor-pointer rounded-full transition-transform ${
                            active ? 'scale-115 ring-2 ring-white' : 'opacity-75 hover:opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Icon Picker */}
                <div className="space-y-1">
                  <span className="text-[0.62rem] font-extrabold uppercase tracking-wider text-white/50">
                    Іконка папки
                  </span>
                  <div className="grid grid-cols-6 gap-1.5">
                    {FOLDER_ICONS.map((icon) => {
                      const active = newFolderIcon === icon;
                      return (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setNewFolderIcon(icon)}
                          style={
                            active
                              ? {
                                  backgroundColor: `${newFolderColor}35`,
                                  borderColor: `${newFolderColor}95`
                                }
                              : undefined
                          }
                          className={`flex h-8 cursor-pointer items-center justify-center rounded-lg border text-base transition-all ${
                            active
                              ? 'scale-105 text-white'
                              : 'border-white/10 bg-white/[0.04] hover:border-white/25'
                          }`}
                        >
                          {icon}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveFolder}
                  className="tc-btn-primary py-2.5 text-[0.75rem]"
                >
                  {editingFolderOriginalName ? 'Зберегти зміни' : '+ Створити папку'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Move To Folder Modal (Перемістити до) */}
      <AnimatePresence>
        {isMoveModalOpen && (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setIsMoveModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-xs space-y-3.5 p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[1rem] font-extrabold text-white">Перемістити до папки</h2>
                <button
                  type="button"
                  onClick={() => setIsMoveModalOpen(false)}
                  className="cursor-pointer text-sm text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="max-h-60 space-y-1.5 overflow-y-auto">
                {tags.map((tag) => (
                  <button
                    key={tag.name}
                    type="button"
                    onClick={() => {
                      onMoveNotesToTag(selectedIds, tag.name);
                      setIsMoveModalOpen(false);
                      exitSelectionMode();
                      showToast(`Переміщено до «${tag.name}»`);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-[0.84rem] font-bold text-white transition-colors hover:border-purple-400/50 hover:bg-purple-500/15"
                  >
                    <span
                      style={{
                        backgroundColor: `${tag.color}28`,
                        borderColor: `${tag.color}75`
                      }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-sm"
                    >
                      {tag.icon || '📁'}
                    </span>
                    <span>{tag.name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal (Видалити) */}
      <AnimatePresence>
        {isDeleteConfirmOpen && (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setIsDeleteConfirmOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-xs space-y-4 p-5 text-center"
            >
              <p className="text-[1rem] font-extrabold text-white">
                Видалити вибрані нотатки ({selectedIds.length})?
              </p>
              <p className="text-[0.76rem] text-white/55">Цю дію неможливо скасувати.</p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  className="tc-btn-secondary flex-1 !px-2 !tracking-normal py-2.5 text-[0.76rem]"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteNotes(selectedIds);
                    setIsDeleteConfirmOpen(false);
                    exitSelectionMode();
                    showToast('Нотатки видалено');
                  }}
                  className="flex-1 cursor-pointer rounded-full border border-rose-400/50 bg-rose-500/25 py-2.5 text-[0.76rem] font-extrabold uppercase tracking-wider text-rose-200 hover:bg-rose-500/40"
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
