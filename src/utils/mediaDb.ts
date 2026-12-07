const MEDIA_DB_NAME = 'tc3_media_vault_v1';
const MEDIA_STORE_NAME = 'media_blobs';

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(MEDIA_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
        db.createObjectStore(MEDIA_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaToDb(id: string, dataUrl: string): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
      tx.objectStore(MEDIA_STORE_NAME).put(dataUrl, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore IndexedDB errors in restricted contexts
  }
}

export async function getMediaFromDb(id: string): Promise<string | null> {
  try {
    const db = await openMediaDb();
    return await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readonly');
      const req = tx.objectStore(MEDIA_STORE_NAME).get(id);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function clearAllMediaDb(): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
      tx.objectStore(MEDIA_STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export function exportAllTc3BackupJson(): string {
  const payload: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('tc3_')) {
      const val = localStorage.getItem(key);
      if (val !== null) payload[key] = val;
    }
  }
  return JSON.stringify(
    {
      app: 'TIME CAPITAL 3.0',
      version: 1,
      exportedAt: new Date().toISOString(),
      retentionPolicyMonths: '6-9',
      data: payload
    },
    null,
    2
  );
}

export function importAllTc3BackupJson(rawJson: string): { ok: boolean; count: number } {
  try {
    const parsed = JSON.parse(rawJson);
    const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    if (!data || typeof data !== 'object') return { ok: false, count: 0 };
    let count = 0;
    Object.entries(data).forEach(([k, v]) => {
      if (k.startsWith('tc3_') && typeof v === 'string') {
        localStorage.setItem(k, v);
        count += 1;
      }
    });
    return { ok: count > 0, count };
  } catch {
    return { ok: false, count: 0 };
  }
}
