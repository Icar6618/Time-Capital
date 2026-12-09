import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AppLanguage } from '../i18n';
import { NotesListModal, QuickTodoTask } from '../../../src/components/NotesListModal';
import { NoteTagItem, QuickNoteItem, QuickNoteModal } from '../../../src/components/QuickNoteModal';
import { ModuleGuideOverlay } from '../../../src/components/ModuleGuideOverlay';

export interface NoteAttachment {
  id: string;
  type: 'gallery' | 'camera' | 'voice';
  label: string;
  detail: string;
}

export interface FirstNoteDraft {
  tag: string;
  text: string;
  isPinned: boolean;
  attachments?: NoteAttachment[];
}

interface FirstNoteScreenProps {
  lang?: AppLanguage;
  onSaveNote: (note: FirstNoteDraft) => void;
}

const DEFAULT_TAGS: NoteTagItem[] = [
  { name: 'Бізнес ідеї', color: '#8b5cf6', icon: '💼' },
  { name: 'Виписки', color: '#3b82f6', icon: '📝' },
  { name: 'Терміново', color: '#ef4444', icon: '🔥' },
  { name: 'Навчання', color: '#10b981', icon: '📚' },
  { name: 'Здоровʼя', color: '#f59e0b', icon: '🌿' }
];

export function FirstNoteScreen({ onSaveNote }: FirstNoteScreenProps) {
  const [notes, setNotes] = useState<QuickNoteItem[]>([]);
  const [tags, setTags] = useState<NoteTagItem[]>(DEFAULT_TAGS);
  const [quickTasks, setQuickTasks] = useState<QuickTodoTask[]>([]);
  const [isQuickTasksOnHome, setIsQuickTasksOnHome] = useState(false);
  const [isQuickNoteOpen, setIsQuickNoteOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<QuickNoteItem | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  // Ensure interactive guide always starts cleanly during onboarding
  useEffect(() => {
    try {
      const raw = localStorage.getItem('tc3_module_guides_seen_v1');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          localStorage.setItem(
            'tc3_module_guides_seen_v1',
            JSON.stringify(arr.filter((id: unknown) => id !== 'notes'))
          );
        }
      }
    } catch {
      // ignore
    }
    const t = window.setTimeout(() => setShowGuide(true), 250);
    return () => window.clearTimeout(t);
  }, []);

  const finishOnboardingNotes = () => {
    const first = notes[0];
    onSaveNote({
      tag: first?.tag || 'Бізнес ідеї',
      text: first?.text || 'Моя перша думка у TIME CAPITAL',
      isPinned: Boolean(first?.isPinned)
    });
  };

  return (
    <div className="fixed inset-0 z-50 mx-auto max-w-[430px] bg-[#080412]">
      <NotesListModal
        notes={notes}
        tags={tags}
        quickTasks={quickTasks}
        onChangeQuickTasks={setQuickTasks}
        isQuickTasksOnHome={isQuickTasksOnHome}
        onToggleQuickTasksOnHome={setIsQuickTasksOnHome}
        isTasksPhoneWidgetEnabled={false}
        onEnableTasksPhoneWidget={() => {}}
        onAddNoteClick={() => {
          setEditingNote(null);
          setIsQuickNoteOpen(true);
        }}
        onOpenNote={(note) => {
          setEditingNote(note);
          setIsQuickNoteOpen(true);
        }}
        onAddTag={(tag) =>
          setTags((prev) => (prev.some((t) => t.name === tag.name) ? prev : [...prev, tag]))
        }
        onUpdateTag={(oldName, updated) =>
          setTags((prev) => prev.map((t) => (t.name === oldName ? updated : t)))
        }
        onDeleteTag={(name) =>
          setTags((prev) => (prev.length > 1 ? prev.filter((t) => t.name !== name) : prev))
        }
        onDeleteNotes={(ids) => setNotes((prev) => prev.filter((n) => !ids.includes(n.id)))}
        onSetPinnedNotes={(ids, pinned) =>
          setNotes((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, isPinned: pinned } : n)))
        }
        onSetHiddenNotes={(ids, hidden) =>
          setNotes((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, isHidden: hidden } : n)))
        }
        onMoveNotesToTag={(ids, targetTag) =>
          setNotes((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, tag: targetTag } : n)))
        }
        onClose={finishOnboardingNotes}
        hideBackButton
      />

      <AnimatePresence>
        {isQuickNoteOpen && (
          <QuickNoteModal
            tags={tags}
            initialNote={editingNote}
            onAddTag={(tag) =>
              setTags((prev) => (prev.some((t) => t.name === tag.name) ? prev : [...prev, tag]))
            }
            onDeleteTag={(name) =>
              setTags((prev) => (prev.length > 1 ? prev.filter((t) => t.name !== name) : prev))
            }
            onSaveNote={(saved) => {
              setNotes((prev) => {
                const exists = prev.some((n) => n.id === saved.id);
                return exists
                  ? prev.map((n) => (n.id === saved.id ? saved : n))
                  : [saved, ...prev];
              });
              setEditingNote(null);
            }}
            onClose={() => {
              setEditingNote(null);
              setIsQuickNoteOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      {showGuide && (
        <ModuleGuideOverlay
          activeModule="notes"
          forceShow
          onClaimReward={() => {
            finishOnboardingNotes();
          }}
          onDismiss={() => {
            finishOnboardingNotes();
          }}
        />
      )}
    </div>
  );
}
