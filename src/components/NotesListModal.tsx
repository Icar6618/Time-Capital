import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { NoteTagItem, QuickNoteItem } from './QuickNoteModal';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import { incrementTieredBadge } from '../data/tieredAchievements';

export interface QuickTodoTask {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

interface NotesListModalProps {
  notes: QuickNoteItem[];
  tags: NoteTagItem[];
  quickTasks: QuickTodoTask[];
  onChangeQuickTasks: React.Dispatch<React.SetStateAction<QuickTodoTask[]>>;
  isQuickTasksOnHome: boolean;
  onToggleQuickTasksOnHome: (enabled: boolean) => void;
  isTasksPhoneWidgetEnabled: boolean;
  onEnableTasksPhoneWidget: () => void;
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
  hideBackButton?: boolean;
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
  quickTasks,
  onChangeQuickTasks,
  isQuickTasksOnHome,
  onToggleQuickTasksOnHome,
  isTasksPhoneWidgetEnabled,
  onEnableTasksPhoneWidget,
  onAddNoteClick,
  onOpenNote,
  onAddTag,
  onUpdateTag,
  onDeleteTag,
  onDeleteNotes,
  onSetPinnedNotes,
  onSetHiddenNotes,
  onMoveNotesToTag,
  onClose,
  hideBackButton = false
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
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [sortBy, setSortBy] = useState<'edited' | 'created' | 'title'>('edited');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [priorityReminders, setPriorityReminders] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [confirmDeleteFolderName, setConfirmDeleteFolderName] = useState<string | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  const [isTasksWidgetNoticeDismissed, setIsTasksWidgetNoticeDismissed] = useState(false);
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
      return (
        selectedTag === 'Усі' ||
        n.tag === selectedTag ||
        Boolean(n.tags && n.tags.includes(selectedTag))
      );
    })
    .sort((a, b) => {
      const pinDiff = Number(b.isPinned) - Number(a.isPinned);
      if (pinDiff !== 0) return pinDiff;
      if (sortBy === 'title') {
        const ta = (a.title || a.text || '').toLowerCase();
        const tb = (b.title || b.text || '').toLowerCase();
        return ta.localeCompare(tb, 'uk');
      }
      if (sortBy === 'created') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const titleSizeClass =
    fontSize === 'small'
      ? 'text-[0.84rem]'
      : fontSize === 'large'
        ? 'text-[1.06rem]'
        : 'text-[0.93rem]';
  const previewSizeClass =
    fontSize === 'small'
      ? 'text-[0.71rem]'
      : fontSize === 'large'
        ? 'text-[0.86rem]'
        : 'text-[0.77rem]';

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
    onChangeQuickTasks((prev) => [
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
          <h3 className={`line-clamp-1 font-extrabold tracking-tight text-white ${titleSizeClass}`}>
            {title}
          </h3>
          {note.isPinned && (
            <span className="shrink-0 text-[0.72rem] text-purple-300" title="Закріплено">
              📌
            </span>
          )}
        </div>

        <p className={`mt-2 line-clamp-4 whitespace-pre-line leading-[1.42] text-white/55 ${previewSizeClass}`}>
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
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-transparent text-white"
    >
      {/* Ambient TIME CAPITAL glow */}
      <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Top Action Bar */}
      <header className="relative z-20 flex shrink-0 items-center justify-between px-4 pb-1 pt-[max(env(safe-area-inset-top,0px),42px)]">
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
            {hideBackButton ? (
              <span className="h-9 w-9" />
            ) : (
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
            )}

            {!viewingHidden && (
              <h1 className="min-w-0 flex-1 truncate pl-1 text-[1.28rem] font-black tracking-tight text-white">
                {bottomSection === 'notes' ? 'Нотатки' : 'Швидкі задачі'}
              </h1>
            )}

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
                onClick={() => setIsSettingsMenuOpen(true)}
                aria-label="Налаштування нотаток"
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
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <circle cx="9" cy="6" r="2.2" fill="#080412" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <circle cx="15" cy="12" r="2.2" fill="#080412" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                  <circle cx="11" cy="18" r="2.2" fill="#080412" />
                </svg>
              </button>
            </div>
          </>
        )}
      </header>

      {/* Full-Screen Notes Settings Modal */}
      <AnimatePresence>
        {isSettingsMenuOpen && !isSelectionMode && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[160] mx-auto flex max-w-[412px] flex-col bg-gradient-to-b from-[#230e4d] via-[#13062c] to-[#0b0419] text-white"
          >
            <div className="pointer-events-none absolute left-1/2 top-12 h-60 w-60 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

            <header className="relative z-10 flex shrink-0 items-center justify-between px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <button
                type="button"
                onClick={() => setIsSettingsMenuOpen(false)}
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
              <h2 className="text-[1.08rem] font-extrabold tracking-tight text-white">Нотатки</h2>
              <span className="w-9" />
            </header>

            <div className="relative z-10 flex-1 space-y-5 overflow-y-auto px-4 pb-32 pt-3">
              {/* Стиль */}
              <div className="space-y-2">
                <p className="px-2 text-[0.74rem] font-bold text-purple-200/70">Стиль</p>
                <div className="tc-card divide-y divide-white/8 overflow-hidden">
                  {/* Розмір шрифту */}
                  <button
                    type="button"
                    onClick={() =>
                      setFontSize((prev) =>
                        prev === 'small' ? 'medium' : prev === 'medium' ? 'large' : 'small'
                      )
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.04]"
                  >
                    <span className="text-[0.94rem] font-bold text-white">Розмір шрифту</span>
                    <span className="flex items-center gap-1.5 text-[0.82rem] font-semibold text-white/55">
                      <span>
                        {fontSize === 'small'
                          ? 'Малий'
                          : fontSize === 'large'
                            ? 'Великий'
                            : 'Середній'}
                      </span>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-white/40"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </span>
                  </button>

                  {/* Сортування */}
                  <button
                    type="button"
                    onClick={() =>
                      setSortBy((prev) =>
                        prev === 'edited' ? 'created' : prev === 'created' ? 'title' : 'edited'
                      )
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.04]"
                  >
                    <span className="text-[0.94rem] font-bold text-white">Сортування</span>
                    <span className="flex items-center gap-1.5 text-right text-[0.82rem] font-semibold text-white/55">
                      <span>
                        {sortBy === 'edited'
                          ? 'За датою редагування'
                          : sortBy === 'created'
                            ? 'За датою створення'
                            : 'За назвою'}
                      </span>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-white/40"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </span>
                  </button>

                  {/* Макет */}
                  <button
                    type="button"
                    onClick={() => setLayoutMode((prev) => (prev === 'grid' ? 'list' : 'grid'))}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.04]"
                  >
                    <span className="text-[0.94rem] font-bold text-white">Макет</span>
                    <span className="flex items-center gap-1.5 text-[0.82rem] font-semibold text-white/55">
                      <span>{layoutMode === 'grid' ? 'Сітка' : 'Список'}</span>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-white/40"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>

              {/* Нагадування */}
              <div className="space-y-2">
                <p className="px-2 text-[0.74rem] font-bold text-purple-200/70">Нагадування</p>
                <div className="tc-card p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[0.94rem] font-bold text-white">
                        Пріоритетні нагадування
                      </p>
                      <p className="text-[0.74rem] leading-snug text-white/50">
                        Відтворювати звук навіть, коли увімкнено режим &quot;Без звуку&quot; або
                        &quot;Не турбувати&quot;.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={priorityReminders}
                      onClick={() => setPriorityReminders((v) => !v)}
                      className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-colors ${
                        priorityReminders
                          ? 'border-purple-300/60 bg-gradient-to-r from-[#a855f7] to-[#7c3aed] shadow-[0_0_14px_rgba(168,85,247,0.55)]'
                          : 'border-white/15 bg-white/15'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                          priorityReminders ? 'left-6' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Інше */}
              <div className="space-y-2">
                <p className="px-2 text-[0.74rem] font-bold text-purple-200/70">Інше</p>
                <div className="tc-card divide-y divide-white/8 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showHiddenFolder;
                      setShowHiddenFolder(next);
                      if (!next && selectedTag === '__hidden__') setSelectedTag('Усі');
                    }}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left transition-colors hover:bg-white/[0.04]"
                  >
                    <span className="text-[0.94rem] font-bold text-white">
                      🔒 Приховані нотатки ({hiddenCount})
                    </span>
                    <span
                      className={`text-[0.78rem] font-bold ${
                        showHiddenFolder ? 'text-purple-300' : 'text-white/40'
                      }`}
                    >
                      {showHiddenFolder ? 'Показано' : 'Сховано'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPrivacyOpen(true)}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left transition-colors hover:bg-white/[0.04]"
                  >
                    <span className="text-[0.94rem] font-bold text-white">
                      Політика конфіденційності
                    </span>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white/40"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Privacy Policy Info Sheet */}
            {isPrivacyOpen && (
              <div
                className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
                onClick={() => setIsPrivacyOpen(false)}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="tc-card w-full max-w-sm space-y-3 p-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-[1rem] font-extrabold text-white">
                      Політика конфіденційності
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsPrivacyOpen(false)}
                      className="cursor-pointer text-sm text-white/50 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="text-[0.8rem] leading-relaxed text-white/70">
                    Усі ваші нотатки, медіафайли та приховані записи в TIME CAPITAL 3.0
                    зберігаються локально на пристрої та не передаються третім сторонам.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsPrivacyOpen(false)}
                    className="tc-btn-primary py-2.5 text-[0.75rem]"
                  >
                    Зрозуміло
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Switcher (Нотатки | Швидкі задачі) */}
      <div className="relative z-10 shrink-0 space-y-2.5 px-4 pb-2 pt-1">
        {isSelectionMode && (
          <h1 className="text-[1.28rem] font-black tracking-tight text-white">
            {formatSelectedLabel(selectedIds.length)}
          </h1>
        )}
        {!isSelectionMode && (
          <div className="tc-card grid grid-cols-2 gap-1.5 !rounded-full p-1">
            <button
              type="button"
              onClick={() => setBottomSection('notes')}
              className={`cursor-pointer rounded-full py-2 text-[0.76rem] font-extrabold transition-all ${
                bottomSection === 'notes'
                  ? 'border border-purple-300/55 bg-purple-600/45 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Нотатки
            </button>
            <button
              type="button"
              onClick={() => setBottomSection('tasks')}
              className={`cursor-pointer rounded-full py-2 text-[0.76rem] font-extrabold transition-all ${
                bottomSection === 'tasks'
                  ? 'border border-purple-300/55 bg-purple-600/45 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Швидкі задачі
            </button>
          </div>
        )}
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
          <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-32 pt-1">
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
            ) : layoutMode === 'list' ? (
              <div className="flex flex-col gap-3">{filtered.map(renderNoteCard)}</div>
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
        <div className="relative z-10 flex-1 space-y-3 overflow-y-auto px-4 pb-32 pt-2">
          {/* Pin to Home Screen Bar */}
          <div className="tc-card flex items-center justify-between gap-2 p-3">
            <div className="min-w-0">
              <p className="text-[0.8rem] font-extrabold text-white">Швидкі задачі на головній</p>
              <p className="text-[0.68rem] text-white/50">
                Відмічай і додавай задачі прямо на головному екрані
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !isQuickTasksOnHome;
                onToggleQuickTasksOnHome(next);
                showToast(
                  next
                    ? 'Швидкі задачі додано на головну 📌'
                    : 'Швидкі задачі прибрано з головної'
                );
              }}
              className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-[0.7rem] font-extrabold transition-all ${
                isQuickTasksOnHome
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                  : 'border-purple-400/50 bg-purple-500/20 text-purple-100 hover:bg-purple-500/35'
              }`}
            >
              {isQuickTasksOnHome ? '✓ На головній' : '📌 На головну'}
            </button>
          </div>

          {/* Phone Widget Notice Banner */}
          {!isTasksWidgetNoticeDismissed && (
            <div className="rounded-[24px] border border-purple-400/40 bg-gradient-to-br from-[#2a1256]/85 via-[#170933]/90 to-[#0e0621]/95 p-3.5 shadow-[0_10px_28px_rgba(124,58,237,0.25)]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-purple-300/40 bg-purple-500/25 text-base">
                    📲
                  </span>
                  <div>
                    <p className="text-[0.62rem] font-extrabold uppercase tracking-widest text-purple-300">
                      Віджет у додатку
                    </p>
                    <h3 className="text-[0.88rem] font-extrabold text-white">
                      Швидкі задачі на головному екрані
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTasksWidgetNoticeDismissed(true)}
                  className="cursor-pointer text-xs text-white/45 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <p className="mt-2 text-[0.72rem] leading-relaxed text-white/65">
                Закріпи цей віджет на головному екрані додатку — ти зможеш додавати та відмічати
                задачі прямо на Головній.
              </p>
              <button
                type="button"
                onClick={() => {
                  const next = !isQuickTasksOnHome;
                  onToggleQuickTasksOnHome(next);
                  showToast(
                    next
                      ? 'Віджет додано на головний екран додатку ✓'
                      : 'Віджет прибрано з головного екрану'
                  );
                }}
                className="tc-btn-primary mt-2.5 !px-3 !tracking-normal py-2 text-[0.72rem]"
              >
                {isQuickTasksOnHome
                  ? '✓ Додано на головний екран'
                  : '📌 Додати на головний екран'}
              </button>
            </div>
          )}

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
              onClick={() => {
                const willBeDone = !task.done;
                onChangeQuickTasks((prev) =>
                  prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
                );
                if (willBeDone) {
                  playAppSound('success');
                  triggerHaptic('success');
                  incrementTieredBadge('productivity_machine', 1);
                } else {
                  playAppSound('tap');
                }
              }}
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
                  onChangeQuickTasks((prev) => prev.filter((t) => t.id !== task.id));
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
          className="relative z-20 grid shrink-0 grid-cols-4 border-t border-white/10 bg-[#0d061d]/95 px-2.5 pb-3 pt-2.5 backdrop-blur-xl"
        >
          {/* 1. Закріпити */}
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleActionPin}
            className="group flex cursor-pointer flex-col items-center gap-1.5 text-white/85 transition-all hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/12 text-amber-200 shadow-[0_4px_14px_rgba(245,158,11,0.16)] transition-transform group-hover:scale-105 group-hover:border-amber-300/60 group-hover:bg-amber-500/22">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 3l5 5-2 2-3-1-4 4 1 4-2 2-4-4-4 4" />
                <path d="M14 5l-4 4" />
              </svg>
            </span>
            <span className="text-[0.67rem] font-bold">
              {allSelectedPinned ? 'Відкріпити' : 'Закріпити'}
            </span>
          </button>

          {/* 2. Перемістити до */}
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => setIsMoveModalOpen(true)}
            className="group flex cursor-pointer flex-col items-center gap-1.5 text-white/85 transition-all hover:text-purple-200 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/15 text-purple-200 shadow-[0_4px_14px_rgba(139,92,246,0.22)] transition-transform group-hover:scale-105 group-hover:border-purple-300/65 group-hover:bg-purple-500/25">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 20h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2Z" />
                <path d="M12 10v6" />
                <path d="M9.5 13.5 12 16l2.5-2.5" />
              </svg>
            </span>
            <span className="text-[0.67rem] font-bold">Перемістити</span>
          </button>

          {/* 3. Приховати */}
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleActionHide}
            className="group flex cursor-pointer flex-col items-center gap-1.5 text-white/85 transition-all hover:text-indigo-200 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-400/35 bg-indigo-500/15 text-indigo-200 shadow-[0_4px_14px_rgba(99,102,241,0.2)] transition-transform group-hover:scale-105 group-hover:border-indigo-300/65 group-hover:bg-indigo-500/25">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" x2="22" y1="2" y2="22" />
              </svg>
            </span>
            <span className="text-[0.67rem] font-bold">
              {viewingHidden ? 'Показати' : 'Приховати'}
            </span>
          </button>

          {/* 4. Видалити */}
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => setIsDeleteConfirmOpen(true)}
            className="group flex cursor-pointer flex-col items-center gap-1.5 text-white/85 transition-all hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-400/35 bg-rose-500/12 text-rose-300 shadow-[0_4px_14px_rgba(244,63,94,0.18)] transition-transform group-hover:scale-105 group-hover:border-rose-300/65 group-hover:bg-rose-500/25">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </span>
            <span className="text-[0.67rem] font-bold">Видалити</span>
          </button>
        </motion.footer>
      ) : (
        <footer className="relative z-20 grid shrink-0 grid-cols-2 bg-transparent px-4 py-2">
          <button
            type="button"
            onClick={() => setBottomSection('notes')}
            className={`flex cursor-pointer flex-col items-center gap-1 py-1 transition-colors ${
              bottomSection === 'notes' ? 'text-white' : 'text-white/40 hover:text-white/75'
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
              bottomSection === 'tasks' ? 'text-white' : 'text-white/40 hover:text-white/75'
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
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isFoldersModalOpen && (
              <div
                className="fixed inset-0 z-[160] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-md"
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
                  const count = notes.filter(
                    (n) =>
                      !n.isHidden &&
                      (n.tag === tag.name || Boolean(n.tags && n.tags.includes(tag.name)))
                  ).length;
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
                            onClick={() => setConfirmDeleteFolderName(tag.name)}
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
          </AnimatePresence>,
          document.body
        )}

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

      {/* Folder Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDeleteFolderName && (
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setConfirmDeleteFolderName(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-xs space-y-4 p-5 text-center"
            >
              <p className="text-[1rem] font-extrabold text-white">
                Ви впевнені, що хочете видалити папку «{confirmDeleteFolderName}»?
              </p>
              <p className="text-[0.78rem] leading-relaxed text-white/60">
                Нотатки, що були в ній, залишаться в папці «Усі».
              </p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteFolderName(null)}
                  className="tc-btn-secondary flex-1 !px-2 !tracking-normal py-2.5 text-[0.76rem]"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = confirmDeleteFolderName;
                    onDeleteTag?.(target);
                    if (selectedTag === target) setSelectedTag('Усі');
                    if (editingFolderOriginalName === target) startCreateFolderForm();
                    setConfirmDeleteFolderName(null);
                    showToast(`Папку «${target}» видалено`);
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
