import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { addMemoriesToArchive } from '../utils/memoryArchive';
import { offloadMediaToDb } from '../utils/mediaStorage';

export interface NoteTagItem {
  name: string;
  color: string;
  icon?: string;
}

export interface QuickNoteItem {
  id: string;
  title?: string;
  tag: string;
  tags?: string[];
  text: string;
  isPinned: boolean;
  isHidden?: boolean;
  createdAt: string;
}

interface QuickNoteModalProps {
  tags: NoteTagItem[];
  initialNote?: QuickNoteItem | null;
  onAddTag: (tag: NoteTagItem) => void;
  onDeleteTag: (name: string) => void;
  onSaveNote: (note: QuickNoteItem) => void;
  onClose: () => void;
}

const TAG_COLORS = [
  '#8b5cf6',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#ef4444',
  '#06b6d4',
  '#eab308'
];

const TAG_ICONS = ['💼', '📝', '🔥', '📚', '💪', '💡', '🎯', '💰', '🚀', '✨', '📌', '📁'];

type NoteBlockType = 'text' | 'todo' | 'bullet' | 'h2';

interface NoteBlock {
  id: string;
  type: NoteBlockType;
  text: string;
  checked?: boolean;
}

interface MediaAttachment {
  id: string;
  kind: 'image' | 'video' | 'audio';
  url: string;
  label: string;
}

function parseTextToBlocks(raw?: string): NoteBlock[] {
  if (!raw || !raw.trim()) return [{ id: 'b-0', type: 'text', text: '' }];
  return raw.split('\n').map((line, idx) => {
    const id = `b-${idx}`;
    if (line.startsWith('## ')) return { id, type: 'h2', text: line.slice(3) };
    if (line.startsWith('• ')) return { id, type: 'bullet', text: line.slice(2) };
    if (line.startsWith('[x] ')) return { id, type: 'todo', checked: true, text: line.slice(4) };
    if (line.startsWith('[ ] ')) return { id, type: 'todo', checked: false, text: line.slice(4) };
    return { id, type: 'text', text: line };
  });
}

export function QuickNoteModal({
  tags,
  initialNote,
  onAddTag,
  onDeleteTag,
  onSaveNote,
  onClose
}: QuickNoteModalProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>(() => {
    if (initialNote?.tags && initialNote.tags.length > 0) {
      return initialNote.tags.slice(0, 2);
    }
    return [initialNote?.tag ?? tags[0]?.name ?? 'Ідея'];
  });

  const toggleSelectTag = (name: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(name)) {
        return prev.length > 1 ? prev.filter((item) => item !== name) : prev;
      }
      if (prev.length < 2) {
        return [...prev, name];
      }
      return [prev[0], name];
    });
  };
  const [noteTitle, setNoteTitle] = useState<string>(initialNote?.title ?? '');
  const [isCreatingTag, setIsCreatingTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [newTagIcon, setNewTagIcon] = useState(TAG_ICONS[5]);

  const [blocks, setBlocks] = useState<NoteBlock[]>(() => parseTextToBlocks(initialNote?.text));
  const [activeBlockId, setActiveBlockId] = useState<string>('b-0');
  const blockRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const [isPinned, setIsPinned] = useState(Boolean(initialNote?.isPinned));
  const [attachments, setAttachments] = useState<MediaAttachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isVoicePaused, setIsVoicePaused] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [confirmDeleteMedia, setConfirmDeleteMedia] = useState<
    { kind: 'single'; id: string; label: string } | { kind: 'allMedia' } | null
  >(null);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const cameraVideoInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const togglePlayAudio = (att: MediaAttachment) => {
    if (playingAudioId === att.id) {
      audioElRef.current?.pause();
      setPlayingAudioId(null);
      return;
    }
    if (audioElRef.current) {
      audioElRef.current.src = att.url;
      audioElRef.current.play();
      setPlayingAudioId(att.id);
    }
  };

  const handleFilesSelected = (files: FileList | null) => {
    if (!files) return;
    const next: MediaAttachment[] = [];
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      const kind: MediaAttachment['kind'] = file.type.startsWith('video/') ? 'video' : 'image';
      next.push({ id: `m-${Date.now()}-${Math.random()}`, kind, url, label: file.name });
    });
    setAttachments((prev) => [...prev, ...next]);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          const url = URL.createObjectURL(file);
          setAttachments((prev) => [
            ...prev,
            { id: `p-${Date.now()}`, kind: 'image', url, label: 'Скріншот' }
          ]);
        }
      }
    }
  };

  const handleToggleVoice = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAttachments((prev) => [
          ...prev,
          { id: `v-${Date.now()}`, kind: 'audio', url, label: `Голос 0:${String(recordSec).padStart(2, '0')}` }
        ]);
        setRecordSec(0);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSec(0);
      recordTimerRef.current = window.setInterval(() => setRecordSec((s) => s + 1), 1000);
    } catch {
      setIsRecording(false);
    }
  };

  const activeBlock = blocks.find((b) => b.id === activeBlockId) ?? blocks[blocks.length - 1];
  const totalChars = blocks.reduce((sum, b) => sum + b.text.length, 0);

  const focusBlock = (id: string) => {
    setActiveBlockId(id);
    requestAnimationFrame(() => {
      const el = blockRefs.current[id];
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    });
  };

  const handleCreateTag = () => {
    const clean = newTagName.trim().replace(/^#/, '');
    if (!clean) return;
    onAddTag({ name: clean, color: newTagColor, icon: newTagIcon });
    setSelectedTags((prev) => (prev.length < 2 ? [...prev, clean] : [prev[0], clean]));
    setNewTagName('');
    setIsCreatingTag(false);
  };

  const handleToggleBlockType = (targetType: NoteBlockType) => {
    const targetId = activeBlock?.id ?? blocks[blocks.length - 1]?.id;
    if (!targetId) return;
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === targetId
          ? {
              ...b,
              type: b.type === targetType ? 'text' : targetType,
              checked: targetType === 'todo' ? Boolean(b.checked) : undefined
            }
          : b
      )
    );
    focusBlock(targetId);
  };

  const handleToolbarTime = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const stamp = `🕒 ${hh}:${mm} — `;
    const targetId = activeBlock?.id ?? blocks[blocks.length - 1]?.id;
    if (!targetId) return;
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === targetId
          ? { ...b, text: b.text ? `${b.text}${b.text.endsWith(' ') ? '' : ' '}${stamp}` : stamp }
          : b
      )
    );
    focusBlock(targetId);
  };

  const MAX_NOTE_CHARS = 60000;

  const handleBlockChange = (id: string, value: string) => {
    setBlocks((prev) => {
      const otherChars = prev.reduce((sum, b) => (b.id === id ? sum : sum + b.text.length), 0);
      const allowedForBlock = Math.max(0, MAX_NOTE_CHARS - otherChars);
      const clampedValue = value.slice(0, allowedForBlock);
      return prev.map((b) => {
        if (b.id !== id) return b;
        if (b.type === 'text') {
          if (clampedValue.startsWith('## ')) return { ...b, type: 'h2', text: clampedValue.slice(3) };
          if (clampedValue.startsWith('[] ') || clampedValue.startsWith('[ ] ')) {
            return {
              ...b,
              type: 'todo',
              checked: false,
              text: clampedValue.slice(clampedValue.startsWith('[] ') ? 3 : 4)
            };
          }
          if (clampedValue.startsWith('- ') || clampedValue.startsWith('• ')) {
            return { ...b, type: 'bullet', text: clampedValue.slice(2) };
          }
        }
        return { ...b, text: clampedValue };
      });
    });
  };

  const handleBlockKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, index: number) => {
    const current = blocks[index];
    if (!current) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if ((current.type === 'todo' || current.type === 'bullet') && current.text.trim() === '') {
        setBlocks((prev) =>
          prev.map((b) => (b.id === current.id ? { ...b, type: 'text', checked: undefined } : b))
        );
        return;
      }
      const nextType: NoteBlockType =
        current.type === 'todo' || current.type === 'bullet' ? current.type : 'text';
      const newId = `b-${Date.now()}`;
      setBlocks((prev) => {
        const copy = [...prev];
        copy.splice(index + 1, 0, {
          id: newId,
          type: nextType,
          text: '',
          checked: nextType === 'todo' ? false : undefined
        });
        return copy;
      });
      focusBlock(newId);
    } else if (e.key === 'Backspace' && current.text === '') {
      if (current.type !== 'text') {
        e.preventDefault();
        setBlocks((prev) =>
          prev.map((b) => (b.id === current.id ? { ...b, type: 'text', checked: undefined } : b))
        );
      } else if (blocks.length > 1 && index > 0) {
        e.preventDefault();
        const prevId = blocks[index - 1].id;
        setBlocks((prev) => prev.filter((b) => b.id !== current.id));
        focusBlock(prevId);
      }
    }
  };

  const handleSave = async () => {
    const serialized = blocks
      .map((b) => {
        if (b.type === 'h2') return `## ${b.text}`;
        if (b.type === 'bullet') return `• ${b.text}`;
        if (b.type === 'todo') return `${b.checked ? '[x]' : '[ ]'} ${b.text}`;
        return b.text;
      })
      .join('\n')
      .trim();

    if (!noteTitle.trim() && !serialized && attachments.length === 0) return;

    const offloadedMems = await Promise.all(
      attachments.map(async (att) => {
        const storedUrl = (await offloadMediaToDb(att.url, `note_${att.kind}`)) || att.url;
        return {
          source: 'note' as const,
          sourceTitle: noteTitle.trim() || 'Нотатка',
          category: selectedTags[0],
          reflection: serialized.slice(0, 140) || undefined,
          mediaType: (att.kind === 'image' ? 'photo' : att.kind === 'video' ? 'video' : 'audio') as
            | 'photo'
            | 'video'
            | 'audio',
          mediaUrl: storedUrl
        };
      })
    );
    addMemoriesToArchive(offloadedMems);

    onSaveNote({
      id: initialNote?.id ?? `n-${Date.now()}`,
      title: noteTitle.trim() || undefined,
      tag: selectedTags[0] ?? tags[0]?.name ?? 'Ідея',
      tags: selectedTags,
      text: serialized,
      isPinned,
      isHidden: initialNote?.isHidden ?? false,
      createdAt: initialNote?.createdAt ?? new Date().toISOString()
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center gap-3 px-4 pb-2 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Назад"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <h1 className="text-[1.1rem] font-extrabold tracking-tight text-white">Нотатки</h1>
      </header>

      {/* Full-height Body with pinned bottom button */}
      <div className="flex flex-1 min-h-0 flex-col gap-3 px-4 pb-4 pt-1">
        <div className="tc-card flex flex-1 min-h-0 flex-col gap-3.5 overflow-y-auto p-4">
          {/* Tags */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[0.65rem] font-extrabold uppercase tracking-wider text-white/60">
                ОБЕРІТЬ ПАПКУ (ДО 2):
              </span>
              <span className="font-mono text-[0.65rem] font-bold text-purple-300/80">
                {selectedTags.length}/2
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => {
                const active = selectedTags.includes(tag.name);
                return (
                  <div
                    key={tag.name}
                    style={
                      active
                        ? { backgroundColor: tag.color, boxShadow: `0 4px 16px ${tag.color}66` }
                        : undefined
                    }
                    className={`inline-flex items-center gap-1 rounded-full py-1 pl-3 pr-1.5 text-[0.74rem] font-bold transition-all ${
                      active
                        ? 'text-white'
                        : 'border border-white/12 bg-white/[0.05] text-white/75 hover:border-purple-400/40 hover:text-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSelectTag(tag.name)}
                      className="cursor-pointer pr-0.5 text-left"
                    >
                      {tag.icon ? `${tag.icon} ` : '# '}
                      {tag.name}
                    </button>
                    {tags.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteTag(tag.name)}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[0.7rem] text-white/70 hover:bg-black/25 hover:text-white"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => setIsCreatingTag((v) => !v)}
                className="cursor-pointer rounded-full border border-dashed border-purple-400/45 bg-purple-500/15 px-3 py-1 text-[0.74rem] font-bold text-purple-200 hover:bg-purple-500/25"
              >
                + Додати
              </button>
            </div>
          </div>

          {/* Create New Tag Box */}
          {isCreatingTag && (
            <div className="space-y-3 rounded-2xl border border-purple-400/35 bg-black/50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[0.78rem] font-extrabold text-white">Створити нову папку</span>
                <button
                  type="button"
                  onClick={() => setIsCreatingTag(false)}
                  className="cursor-pointer text-xs text-white/50 hover:text-white"
                >
                  ×
                </button>
              </div>
              <div className="tc-field h-10">
                <input
                  type="text"
                  autoFocus
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="Назва папки..."
                  className="w-full bg-transparent text-[0.84rem] text-white placeholder:text-white/35 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5 text-center">
                <span className="text-[0.62rem] font-extrabold uppercase tracking-wider text-white/50">
                  КОЛІР ПАПКИ:
                </span>
                <div className="flex items-center justify-center gap-2">
                  {TAG_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewTagColor(c)}
                      style={{ backgroundColor: c }}
                      className={`h-6 w-6 cursor-pointer rounded-full transition-transform ${
                        newTagColor === c ? 'scale-115 ring-2 ring-white' : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-1.5 text-center">
                <span className="text-[0.62rem] font-extrabold uppercase tracking-wider text-white/50">
                  ІКОНКА:
                </span>
                <div className="grid grid-cols-6 gap-1.5">
                  {TAG_ICONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setNewTagIcon(ic)}
                      className={`flex h-8 cursor-pointer items-center justify-center rounded-lg border text-sm transition-all ${
                        newTagIcon === ic
                          ? 'border-purple-400 bg-purple-500/30 scale-105'
                          : 'border-white/10 bg-white/[0.04] hover:border-white/25'
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCreateTag}
                className="tc-btn-primary py-2.5 text-[0.74rem]"
              >
                Створити папку
              </button>
            </div>
          )}

          {/* Editor Box */}
          <div className="flex flex-1 min-h-[420px] shrink-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/45">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleToggleBlockType('todo')}
                  className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg ${
                    activeBlock?.type === 'todo' ? 'bg-purple-500/30 text-purple-200' : 'text-white/65 hover:bg-white/10'
                  }`}
                >
                  ☑
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleBlockType('bullet')}
                  className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg ${
                    activeBlock?.type === 'bullet' ? 'bg-purple-500/30 text-purple-200' : 'text-white/65 hover:bg-white/10'
                  }`}
                >
                  ≡
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleBlockType('h2')}
                  className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[0.72rem] font-extrabold ${
                    activeBlock?.type === 'h2' ? 'bg-purple-500/30 text-purple-200' : 'text-white/70 hover:bg-white/10'
                  }`}
                >
                  H2
                </button>
                <button
                  type="button"
                  onClick={handleToolbarTime}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/65 hover:bg-white/10"
                >
                  🕒
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsPinned((v) => !v)}
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg ${
                  isPinned ? 'bg-purple-500/30 text-purple-200' : 'text-white/60 hover:bg-white/10'
                }`}
              >
                📌
              </button>
            </div>

            <div
              onClick={() => {
                const last = blocks[blocks.length - 1];
                if (last) focusBlock(last.id);
              }}
              onPaste={handlePaste}
              className="min-h-[320px] flex-1 space-y-2.5 overflow-y-auto p-4 cursor-text"
            >
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                placeholder="Заголовок нотатки..."
                className="mb-1 w-full border-b border-white/8 bg-transparent pb-2 text-[1.02rem] font-extrabold text-white placeholder:text-white/35 focus:border-purple-400/50 focus:outline-none"
              />
              {blocks.map((block, index) => (
                <div key={block.id} onClick={(e) => e.stopPropagation()} className="flex items-start gap-2">
                  {block.type === 'todo' && (
                    <button
                      type="button"
                      onClick={() =>
                        setBlocks((prev) =>
                          prev.map((b) => (b.id === block.id ? { ...b, checked: !b.checked } : b))
                        )
                      }
                      className={`mt-1 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border ${
                        block.checked ? 'border-purple-400 bg-purple-500 text-white' : 'border-white/35'
                      }`}
                    >
                      {block.checked && '✓'}
                    </button>
                  )}
                  {block.type === 'bullet' && (
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                  )}
                  <textarea
                    ref={(el) => {
                      blockRefs.current[block.id] = el;
                      if (el) {
                        el.style.height = 'auto';
                        el.style.height = `${el.scrollHeight}px`;
                      }
                    }}
                    rows={1}
                    value={block.text}
                    onChange={(e) => {
                      handleBlockChange(block.id, e.target.value);
                      e.currentTarget.style.height = 'auto';
                      e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
                    }}
                    onKeyDown={(e) => handleBlockKeyDown(e, index)}
                    onFocus={() => setActiveBlockId(block.id)}
                    placeholder={
                      index === 0 && blocks.length === 1
                        ? 'Запиши інсайт, важливу думку, план або список справ...'
                        : ''
                    }
                    className={`w-full resize-none overflow-hidden bg-transparent focus:outline-none placeholder:text-white/35 ${
                      block.type === 'h2'
                        ? 'text-[1.08rem] font-extrabold text-white'
                        : block.type === 'todo' && block.checked
                        ? 'text-[0.86rem] text-white/45 line-through'
                        : 'text-[0.86rem] text-white'
                    }`}
                  />
                </div>
              ))}
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-white/6 px-4 py-1.5 text-[0.68rem] text-white/45">
              <span>{isPinned ? '📌 Закріплено' : ''}</span>
              <span
                className={`font-mono font-semibold ${
                  totalChars >= MAX_NOTE_CHARS ? 'text-rose-400' : 'text-white/50'
                }`}
              >
                {totalChars.toLocaleString('uk-UA')} / 60 000 симв.
              </span>
            </div>

            {attachments.length > 0 && (
              <div className="min-h-[260px] shrink-0 space-y-3.5 border-t border-white/10 px-4 pb-6 pt-3.5">
                {/* Photos / Videos compact grid */}
                {attachments.some((a) => a.kind !== 'audio') && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[0.72rem]">
                      <span className="font-bold text-white/65">
                        Фото в нотатці ({attachments.filter((a) => a.kind !== 'audio').length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteMedia({ kind: 'allMedia' })}
                        className="cursor-pointer font-semibold text-rose-400 hover:text-rose-300"
                      >
                        Очистити всі
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {attachments
                        .filter((a) => a.kind !== 'audio')
                        .map((att) => (
                          <div
                            key={att.id}
                            className="relative h-24 w-24 overflow-hidden rounded-2xl border border-purple-400/35 bg-black/50"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteMedia({
                                  kind: 'single',
                                  id: att.id,
                                  label: att.kind === 'video' ? 'це відео' : 'це фото'
                                })
                              }
                              className="absolute right-1 top-1 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/75 text-xs text-white/90 hover:text-white"
                            >
                              ×
                            </button>
                            {att.kind === 'image' ? (
                              <img
                                src={att.url}
                                alt={att.label}
                                onClick={() => {
                                  setLightboxUrl(att.url);
                                  setLightboxZoom(1);
                                }}
                                className="h-full w-full cursor-pointer object-cover transition-transform hover:scale-105"
                              />
                            ) : (
                              <video
                                src={att.url}
                                controls
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                        ))}
                      <button
                        type="button"
                        onClick={() => galleryInputRef.current?.click()}
                        className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-white/20 bg-white/[0.03] text-[0.65rem] font-semibold text-white/55 hover:border-purple-400/50 hover:text-white"
                      >
                        <span className="text-base">+</span>
                        <span>Ще фото</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Custom Dark-Purple Voice Players */}
                {attachments.some((a) => a.kind === 'audio') && (
                  <div className="space-y-1.5">
                    <span className="text-[0.68rem] font-bold text-white/60">
                      Голосові записи ({attachments.filter((a) => a.kind === 'audio').length})
                    </span>
                    {attachments
                      .filter((a) => a.kind === 'audio')
                      .map((att, idx) => {
                        const playing = playingAudioId === att.id;
                        return (
                          <div
                            key={att.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-purple-400/30 bg-[#120b24]/90 px-3 py-2"
                          >
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => togglePlayAudio(att)}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-purple-600 text-xs text-white shadow-[0_0_12px_rgba(139,92,246,0.5)] hover:bg-purple-500"
                              >
                                {playing ? '⏸' : '▶'}
                              </button>
                              <div>
                                <p className="text-[0.78rem] font-bold text-white">
                                  Голосовий запис #{idx + 1}
                                </p>
                                <p className="font-mono text-[0.66rem] text-purple-200/70">
                                  {att.label.replace('Голос ', '')}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteMedia({
                                  kind: 'single',
                                  id: att.id,
                                  label: `голосовий запис #${idx + 1}`
                                })
                              }
                              className="cursor-pointer text-xs text-white/45 hover:text-rose-400"
                            >
                              🗑
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Hidden file inputs */}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={cameraPhotoInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={cameraVideoInputRef}
            type="file"
            accept="video/*"
            capture="environment"
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          {/* Media Row */}
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-full border border-white/12 bg-black/45 py-2 text-[0.7rem] font-bold text-white/85 hover:border-purple-400/40"
            >
              <span>📎</span>
              <span>Галерея</span>
            </button>
            <button
              type="button"
              onClick={() => cameraPhotoInputRef.current?.click()}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-full border border-white/12 bg-black/45 py-2 text-[0.7rem] font-bold text-emerald-200 hover:border-emerald-400/40"
            >
              <span>📷</span>
              <span>Фото</span>
            </button>
            <button
              type="button"
              onClick={() => cameraVideoInputRef.current?.click()}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-full border border-white/12 bg-black/45 py-2 text-[0.7rem] font-bold text-sky-200 hover:border-sky-400/40"
            >
              <span>🎥</span>
              <span>Відео</span>
            </button>
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`flex cursor-pointer items-center justify-center gap-1 rounded-full border py-2 text-[0.7rem] font-bold transition-colors ${
                isRecording
                  ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                  : 'border-white/12 bg-black/45 text-purple-200 hover:border-purple-400/40'
              }`}
            >
              <span>{isRecording ? '⏹️' : '🎙️'}</span>
              <span>{isRecording ? `0:${String(recordSec).padStart(2, '0')}` : 'Голос'}</span>
            </button>
          </div>

          {isRecording && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-400/40 bg-rose-950/30 px-3 py-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isVoicePaused ? 'bg-amber-400' : 'animate-pulse bg-rose-500'
                  }`}
                />
                <span className="font-mono text-[0.74rem] font-bold text-white">
                  {isVoicePaused ? 'Пауза' : 'Запис'} 0:{String(recordSec).padStart(2, '0')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const rec = mediaRecorderRef.current;
                    if (!rec) return;
                    if (rec.state === 'recording') {
                      rec.pause();
                      setIsVoicePaused(true);
                    } else if (rec.state === 'paused') {
                      rec.resume();
                      setIsVoicePaused(false);
                    }
                  }}
                  className="cursor-pointer rounded-xl border border-amber-400/50 bg-amber-500/20 px-2.5 py-1 text-[0.7rem] font-extrabold text-amber-200"
                >
                  {isVoicePaused ? '▶ Продовжити' : '⏸ Пауза'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsVoicePaused(false);
                    handleToggleVoice();
                  }}
                  className="cursor-pointer rounded-xl border border-purple-300/60 bg-purple-600/45 px-2.5 py-1 text-[0.7rem] font-extrabold text-white"
                >
                  ⏹ Готово
                </button>
              </div>
            </div>
          )}
        </div>

        <button type="button" onClick={handleSave} className="tc-btn-primary shrink-0">
          Зафіксувати думку
        </button>
      </div>

      {/* Hidden audio element for custom voice player */}
      <audio
        ref={audioElRef}
        onEnded={() => setPlayingAudioId(null)}
        className="hidden"
      />

      {/* Delete Media Confirmation Modal */}
      {confirmDeleteMedia && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
          onClick={() => setConfirmDeleteMedia(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-card w-full max-w-[330px] space-y-4 border-rose-400/35 bg-[#120724] p-5 text-center"
          >
            <p className="text-[0.95rem] font-extrabold text-white">Видалити медіа?</p>
            <p className="text-[0.78rem] text-white/65">
              {confirmDeleteMedia.kind === 'allMedia'
                ? 'Видалити всі прикріплені фото та відео з цієї нотатки?'
                : `Ти дійсно хочеш видалити ${confirmDeleteMedia.label}?`}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteMedia(null)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/80 hover:text-white"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmDeleteMedia.kind === 'allMedia') {
                    setAttachments((p) => p.filter((a) => a.kind === 'audio'));
                  } else {
                    if (playingAudioId === confirmDeleteMedia.id) {
                      audioElRef.current?.pause();
                      setPlayingAudioId(null);
                    }
                    setAttachments((p) => p.filter((x) => x.id !== confirmDeleteMedia.id));
                  }
                  setConfirmDeleteMedia(null);
                }}
                className="cursor-pointer rounded-full border border-rose-400/60 bg-rose-500/25 py-2.5 text-[0.78rem] font-extrabold text-rose-200 hover:bg-rose-500/35"
              >
                Видалити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Image Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[90] flex flex-col bg-black/95 p-4 backdrop-blur-md"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="rounded-full bg-purple-600/30 px-3 py-1 font-mono text-xs font-bold text-purple-200">
              {Math.round(lightboxZoom * 100)}%
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.max(0.5, z - 0.25))}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.min(2.5, z + 0.25))}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-rose-500/25 text-rose-300 hover:bg-rose-500/40"
              >
                ×
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto">
            <img
              src={lightboxUrl}
              alt="Preview"
              onClick={(e) => e.stopPropagation()}
              style={{ transform: `scale(${lightboxZoom})` }}
              className="max-h-[75vh] max-w-full rounded-2xl object-contain transition-transform duration-200"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
