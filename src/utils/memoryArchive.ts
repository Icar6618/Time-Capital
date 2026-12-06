export type MemorySource = 'challenge' | 'note' | 'capsule';
export type MemoryMediaType = 'photo' | 'video' | 'audio' | 'screenshot';

export interface MemoryArchiveItem {
  id: string;
  createdAt: string; // ISO string
  source: MemorySource;
  sourceTitle: string;
  category?: string;
  reflection?: string;
  mediaType: MemoryMediaType;
  mediaUrl: string;
  unlockDate?: string; // for time capsules
}

const ARCHIVE_KEY = 'tc3_life_history_archive_v1';

export function getMemoryArchive(): MemoryArchiveItem[] {
  try {
    const raw = localStorage.getItem(ARCHIVE_KEY);
    return raw ? (JSON.parse(raw) as MemoryArchiveItem[]) : [];
  } catch {
    return [];
  }
}

export function addMemoriesToArchive(items: Omit<MemoryArchiveItem, 'id' | 'createdAt'>[]): void {
  if (items.length === 0) return;
  const nowIso = new Date().toISOString();
  const existing = getMemoryArchive();
  const created: MemoryArchiveItem[] = items.map((item, idx) => ({
    ...item,
    id: `mem-${Date.now()}-${idx}`,
    createdAt: nowIso
  }));
  try {
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify([...created, ...existing]));
    window.dispatchEvent(new CustomEvent('tc-archive-updated'));
  } catch {
    // ignore storage quota errors
  }
}

export function deleteMemoryFromArchive(id: string): void {
  const next = getMemoryArchive().filter((m) => m.id !== id);
  try {
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('tc-archive-updated'));
  } catch {
    // ignore
  }
}
