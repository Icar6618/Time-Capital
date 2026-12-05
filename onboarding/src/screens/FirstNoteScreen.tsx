import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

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

type NoteBlockType = 'text' | 'todo' | 'bullet' | 'h2';

interface NoteBlock {
  id: string;
  type: NoteBlockType;
  text: string;
  checked?: boolean;
}

function serializeBlocks(blocks: NoteBlock[]): string {
  return blocks
    .map((b) => {
      if (b.type === 'h2') return `## ${b.text}`;
      if (b.type === 'bullet') return `• ${b.text}`;
      if (b.type === 'todo') return `${b.checked ? '[x]' : '[ ]'} ${b.text}`;
      return b.text;
    })
    .join('\n')
    .trim();
}

interface FirstNoteScreenProps {
  lang: AppLanguage;
  onSaveNote: (note: FirstNoteDraft) => void;
}

type TourStep = 'tags' | 'toolbar' | 'editor' | 'media' | 'submit' | 'done';

const TOUR_ORDER: TourStep[] = ['tags', 'toolbar', 'editor', 'media', 'submit'];

/**
 * First Note onboarding step with an interactive spotlight coach tour:
 * highlights each control group in sequence, explains what it does on tap,
 * and guides the user to capture their first note.
 */
export function FirstNoteScreen({ lang, onSaveNote }: FirstNoteScreenProps) {
  const t = TRANSLATIONS[lang].firstNoteStep;

  const [tags, setTags] = useState<string[]>([...t.tags]);
  const [selectedTag, setSelectedTag] = useState<string>(t.tags[0]);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');

  const [blocks, setBlocks] = useState<NoteBlock[]>([
    { id: 'b-0', type: 'text', text: '' }
  ]);
  const [activeBlockId, setActiveBlockId] = useState<string>('b-0');
  const blockRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  const [isPinned, setIsPinned] = useState(false);
  const [attachments, setAttachments] = useState<NoteAttachment[]>([]);
  const [emptyError, setEmptyError] = useState(false);

  const [tourStep, setTourStep] = useState<TourStep>('tags');

  const serializedText = serializeBlocks(blocks);
  const totalChars = blocks.reduce((sum, b) => sum + b.text.length, 0);
  const activeBlock = blocks.find((b) => b.id === activeBlockId) ?? blocks[blocks.length - 1];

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

  const advanceTourFrom = (expected: TourStep) => {
    setTourStep((current) => {
      if (current !== expected) return current;
      const idx = TOUR_ORDER.indexOf(current);
      return idx >= 0 && idx + 1 < TOUR_ORDER.length ? TOUR_ORDER[idx + 1] : 'done';
    });
  };

  const handleSelectTag = (tag: string) => {
    setSelectedTag(tag);
    advanceTourFrom('tags');
  };

  const handleDeleteTag = (tagToDelete: string) => {
    setTags((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((item) => item !== tagToDelete);
      if (selectedTag === tagToDelete && next.length > 0) {
        setSelectedTag(next[0]);
      }
      return next;
    });
  };

  const handleConfirmNewTag = () => {
    const clean = newTagInput.trim().replace(/^#/, '');
    if (clean) {
      if (!tags.includes(clean)) setTags((prev) => [...prev, clean]);
      setSelectedTag(clean);
    }
    setNewTagInput('');
    setIsAddingTag(false);
    advanceTourFrom('tags');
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
    setEmptyError(false);
    advanceTourFrom('toolbar');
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
    setEmptyError(false);
    advanceTourFrom('toolbar');
    focusBlock(targetId);
  };

  const handleBlockChange = (id: string, value: string) => {
    setEmptyError(false);
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        if (b.type === 'text') {
          if (value.startsWith('## ')) {
            return { ...b, type: 'h2', text: value.slice(3) };
          }
          if (value.startsWith('[] ') || value.startsWith('[ ] ')) {
            const offset = value.startsWith('[] ') ? 3 : 4;
            return { ...b, type: 'todo', checked: false, text: value.slice(offset) };
          }
          if (value.startsWith('- ') || value.startsWith('* ') || value.startsWith('• ')) {
            return { ...b, type: 'bullet', text: value.slice(2) };
          }
        }
        return { ...b, text: value };
      })
    );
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
      const newId = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const nextBlock: NoteBlock = {
        id: newId,
        type: nextType,
        text: '',
        checked: nextType === 'todo' ? false : undefined
      };
      setBlocks((prev) => {
        const copy = [...prev];
        copy.splice(index + 1, 0, nextBlock);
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

  const handleToggleTodo = (id: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b))
    );
  };

  const handleToolbarPin = () => {
    setIsPinned((v) => !v);
    advanceTourFrom('toolbar');
  };

  const handleMediaAction = (type: NoteAttachment['type']) => {
    const id = `${type}-${Date.now()}`;
    const newItem: NoteAttachment =
      type === 'gallery'
        ? {
            id,
            type,
            label: lang === 'en' ? 'Gallery image' : 'Фото з галереї',
            detail: lang === 'en' ? 'Attached image' : 'Прикріплено до нотатки'
          }
        : type === 'camera'
        ? {
            id,
            type,
            label: lang === 'en' ? 'Photo / Video' : 'Фото / Відео',
            detail: lang === 'en' ? 'Captured media' : 'Медіафайл у нотатці'
          }
        : {
            id,
            type,
            label: lang === 'en' ? 'Voice note' : 'Голосове повідомлення',
            detail: '0:08'
          };

    setAttachments((prev) => [...prev, newItem]);
    setEmptyError(false);
    advanceTourFrom('media');
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = () => {
    if (!serializedText && attachments.length === 0) {
      setEmptyError(true);
      setTourStep('editor');
      return;
    }
    onSaveNote({
      tag: selectedTag,
      text: serializedText,
      isPinned,
      attachments: attachments.length > 0 ? attachments : undefined
    });
  };

  const spotlightClass = (target: TourStep) =>
    tourStep === target
      ? 'ring-2 ring-purple-400 shadow-[0_0_28px_rgba(168,85,247,0.55)] bg-purple-950/35 relative z-20'
      : '';

  const currentTourIndex = TOUR_ORDER.indexOf(tourStep);
  const tourCopy =
    tourStep === 'tags'
      ? { title: t.tourSteps.tagsTitle, desc: t.tourSteps.tagsDesc, showNext: false }
      : tourStep === 'toolbar'
      ? { title: t.tourSteps.toolbarTitle, desc: t.tourSteps.toolbarDesc, showNext: false }
      : tourStep === 'editor'
      ? { title: t.tourSteps.editorTitle, desc: t.tourSteps.editorDesc, showNext: totalChars > 0 }
      : tourStep === 'media'
      ? { title: t.tourSteps.mediaTitle, desc: t.tourSteps.mediaDesc, showNext: true }
      : tourStep === 'submit'
      ? { title: t.tourSteps.submitTitle, desc: t.tourSteps.submitDesc, showNext: false }
      : null;

  return (
    <section className="relative z-10 flex flex-1 min-h-0 flex-col gap-3 overflow-hidden px-4 pb-2 pt-2">
      {/* Header */}
      <div className="shrink-0 px-1">
        <h1 className="text-[1.2rem] font-extrabold tracking-tight text-white">{t.title}</h1>
      </div>

      {/* Coach Tour Tooltip right below "Нотатки" */}
      <AnimatePresence mode="wait">
        {tourCopy && (
          <motion.div
            key={tourStep}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="shrink-0 rounded-2xl border border-purple-400/50 bg-gradient-to-r from-purple-900/60 to-indigo-950/70 p-2.5 shadow-[0_8px_24px_rgba(124,58,237,0.28)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-purple-400/25 px-2 py-0.5 font-mono text-[0.62rem] font-extrabold text-purple-200">
                    {t.tourStepOf} {currentTourIndex + 1}/{TOUR_ORDER.length}
                  </span>
                  <span className="text-[0.76rem] font-extrabold text-white">
                    {tourCopy.title}
                  </span>
                </div>
                <p className="mt-1 text-[0.72rem] leading-snug text-white/80">
                  {tourCopy.desc}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <button
                  type="button"
                  onClick={() => setTourStep('done')}
                  className="cursor-pointer text-[0.65rem] font-semibold text-white/50 hover:text-white"
                >
                  {t.tourSkip}
                </button>
                {tourCopy.showNext && (
                  <button
                    type="button"
                    onClick={() => advanceTourFrom(tourStep)}
                    className="cursor-pointer rounded-full bg-purple-500 px-2.5 py-1 text-[0.68rem] font-extrabold text-white hover:bg-purple-400"
                  >
                    {t.tourNext}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable middle area so nothing ever overlaps */}
      <div className="flex flex-1 min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
        {/* Main Note Card */}
        <div className="tc-card flex shrink-0 flex-col gap-3.5 p-4">
        {/* 1. Tags Section */}
        <div
          className={`shrink-0 space-y-2 rounded-2xl p-2 transition-all ${spotlightClass('tags')}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.65rem] font-extrabold uppercase tracking-wider text-white/60">
              {t.tagsHeader}
            </span>
            <span className="font-mono text-[0.65rem] text-white/40">{t.customTagsHint}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <div
                  key={tag}
                  className={`inline-flex items-center gap-1 rounded-full pl-3 pr-1.5 py-1 text-[0.74rem] font-bold transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] text-white shadow-[0_4px_14px_rgba(124,58,237,0.5)]'
                      : 'border border-white/12 bg-white/[0.05] text-white/75 hover:border-purple-400/40 hover:text-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectTag(tag)}
                    className="cursor-pointer pr-0.5 text-left"
                  >
                    # {tag}
                  </button>
                  {tags.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove ${tag}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTag(tag);
                      }}
                      className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[0.7rem] leading-none transition-colors ${
                        active
                          ? 'text-white/80 hover:bg-black/25 hover:text-white'
                          : 'text-white/45 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}

            {isAddingTag ? (
              <div className="flex items-center gap-1 rounded-full border border-purple-400/50 bg-black/50 px-2.5 py-0.5">
                <input
                  type="text"
                  autoFocus
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleConfirmNewTag();
                    }
                  }}
                  placeholder={t.newTagPlaceholder}
                  className="w-20 bg-transparent text-[0.74rem] text-white placeholder:text-white/40 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleConfirmNewTag}
                  className="cursor-pointer text-[0.72rem] font-extrabold text-purple-300"
                >
                  OK
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingTag(true)}
                className="cursor-pointer rounded-full border border-dashed border-white/20 bg-white/[0.03] px-3 py-1 text-[0.74rem] font-semibold text-white/65 hover:border-purple-400/45 hover:text-white"
              >
                {t.addTagBtn}
              </button>
            )}
          </div>
        </div>

        {/* 2. Editor Box (Toolbar + Textarea) */}
        <div
          className={`flex shrink-0 flex-col rounded-2xl border border-white/10 bg-black/45 transition-all ${
            tourStep === 'editor' ? spotlightClass('editor') : ''
          } ${emptyError ? 'border-rose-400/60' : ''}`}
        >
          {/* Formatting Toolbar */}
          <div
            className={`flex shrink-0 items-center justify-between gap-1 border-b border-white/10 px-2.5 py-2 rounded-t-2xl transition-all ${spotlightClass(
              'toolbar'
            )}`}
          >
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleToggleBlockType('todo')}
                title="Checklist"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                  activeBlock?.type === 'todo'
                    ? 'bg-purple-500/30 text-purple-200'
                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="3" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => handleToggleBlockType('bullet')}
                title="List"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                  activeBlock?.type === 'bullet'
                    ? 'bg-purple-500/30 text-purple-200'
                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="8" x2="21" y1="6" y2="6" />
                  <line x1="8" x2="21" y1="12" y2="12" />
                  <line x1="8" x2="21" y1="18" y2="18" />
                  <line x1="3" x2="3.01" y1="6" y2="6" />
                  <line x1="3" x2="3.01" y1="12" y2="12" />
                  <line x1="3" x2="3.01" y1="18" y2="18" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => handleToggleBlockType('h2')}
                title="Heading"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[0.72rem] font-extrabold transition-colors ${
                  activeBlock?.type === 'h2'
                    ? 'bg-purple-500/30 text-purple-200'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                H2
              </button>
              <button
                type="button"
                onClick={handleToolbarTime}
                title="Time"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/65 hover:bg-white/10 hover:text-white"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleToolbarPin}
                title="Pin"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                  isPinned
                    ? 'bg-purple-500/30 text-purple-200'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 17v5" />
                  <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Rich Block Editor */}
          <div
            onClick={() => {
              const last = blocks[blocks.length - 1];
              if (last) focusBlock(last.id);
            }}
            className="min-h-[145px] max-h-[220px] overflow-y-auto p-4 space-y-2.5 cursor-text"
          >
            {blocks.map((block, index) => (
              <div
                key={block.id}
                onClick={(e) => e.stopPropagation()}
                className="flex items-start gap-2"
              >
                {block.type === 'todo' && (
                  <button
                    type="button"
                    onClick={() => handleToggleTodo(block.id)}
                    aria-label="Toggle task"
                    className={`mt-1 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors ${
                      block.checked
                        ? 'border-purple-400 bg-purple-500 text-white'
                        : 'border-white/35 bg-white/[0.04] hover:border-purple-400'
                    }`}
                  >
                    {block.checked && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                )}

                {block.type === 'bullet' && (
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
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
                  onFocus={() => {
                    setActiveBlockId(block.id);
                    if (tourStep === 'tags' || tourStep === 'toolbar') {
                      setTourStep('editor');
                    }
                  }}
                  placeholder={
                    index === 0 && blocks.length === 1
                      ? t.placeholder
                      : block.type === 'h2'
                      ? lang === 'en'
                        ? 'Heading...'
                        : 'Заголовок...'
                      : block.type === 'todo'
                      ? lang === 'en'
                        ? 'Task...'
                        : 'Завдання...'
                      : block.type === 'bullet'
                      ? lang === 'en'
                        ? 'List item...'
                        : 'Пункт списку...'
                      : ''
                  }
                  className={`w-full resize-none overflow-hidden select-text bg-transparent focus:outline-none placeholder:text-white/35 ${
                    block.type === 'h2'
                      ? 'text-[1.08rem] font-extrabold leading-snug tracking-tight text-white'
                      : block.type === 'todo' && block.checked
                      ? 'text-[0.86rem] leading-relaxed text-white/45 line-through'
                      : 'text-[0.86rem] leading-relaxed text-white'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Attachments rendered inside the note */}
          {attachments.length > 0 && (
            <div className="flex shrink-0 flex-wrap gap-1.5 px-4 pb-2.5">
              {attachments.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-950/55 px-2.5 py-1.5"
                >
                  <span className="text-sm leading-none">
                    {item.type === 'gallery' ? '📎' : item.type === 'camera' ? '📷' : '🎙️'}
                  </span>
                  <span className="text-[0.72rem] font-bold text-white">{item.label}</span>
                  {item.type === 'voice' && (
                    <span className="font-mono text-[0.64rem] text-purple-200/80">
                      {item.detail}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Remove attachment"
                    onClick={() => handleRemoveAttachment(item.id)}
                    className="ml-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-xs text-white/55 hover:bg-white/15 hover:text-white"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Bottom status inside editor */}
          <div className="flex shrink-0 items-center justify-between border-t border-white/6 px-4 py-2 text-[0.68rem] text-white/45">
            <div className="flex items-center gap-2">
              {isPinned && (
                <span className="rounded-full bg-purple-500/20 px-2 py-0.5 font-bold text-purple-200">
                  📌 {t.pinnedBadge}
                </span>
              )}
            </div>
            <span className="font-mono">
              {totalChars} {t.charsUnit}
            </span>
          </div>
        </div>

        {/* 4. Bottom Media Row */}
        <div
          className={`grid shrink-0 grid-cols-3 gap-2 rounded-2xl p-1 transition-all ${spotlightClass(
            'media'
          )}`}
        >
          <button
            type="button"
            onClick={() => handleMediaAction('gallery')}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/12 bg-black/45 py-2 text-[0.74rem] font-bold text-white/85 hover:border-purple-400/40 hover:text-white"
          >
            <span>📎</span>
            <span>{t.galleryBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => handleMediaAction('camera')}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/12 bg-black/45 py-2 text-[0.74rem] font-bold text-emerald-200 hover:border-emerald-400/40"
          >
            <span>📷</span>
            <span>{t.cameraBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => handleMediaAction('voice')}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/12 bg-black/45 py-2 text-[0.74rem] font-bold text-purple-200 hover:border-purple-400/40"
          >
            <span>🎙️</span>
            <span>{t.voiceBtn}</span>
          </button>
        </div>

        {emptyError && (
          <p className="shrink-0 text-center text-[0.72rem] font-semibold text-rose-400">
            {t.emptyError}
          </p>
        )}
        </div>
      </div>

      {/* 5. Submit Button */}
      <div className={`shrink-0 rounded-full transition-all ${spotlightClass('submit')}`}>
        <button type="button" onClick={handleSubmit} className="tc-btn-primary">
          {t.submitBtn}
        </button>
      </div>
    </section>
  );
}
