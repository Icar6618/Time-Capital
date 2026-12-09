const DB_NAME = 'time_capital_media_db_v1';
const STORE_NAME = 'media';
const IDB_PREFIX = 'idb://';

const resolvedUrlCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function isIdbMediaRef(url: string | null | undefined): boolean {
  return typeof url === 'string' && url.startsWith(IDB_PREFIX);
}

export async function saveMediaToDb(
  id: string,
  payload: Blob | string
): Promise<string> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(payload, id);
    tx.oncomplete = () => {
      const ref = `${IDB_PREFIX}${id}`;
      if (typeof payload === 'string') {
        resolvedUrlCache.set(ref, payload);
      } else {
        resolvedUrlCache.set(ref, URL.createObjectURL(payload));
      }
      resolve(ref);
    };
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadMediaFromDb(ref: string | null | undefined): Promise<string | null> {
  if (!ref) return null;
  if (!ref.startsWith(IDB_PREFIX)) return ref;
  const cached = resolvedUrlCache.get(ref);
  if (cached) return cached;

  try {
    const id = ref.slice(IDB_PREFIX.length);
    const db = await openMediaDb();
    return await new Promise<string | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const val = req.result;
        if (!val) {
          resolve(null);
          return;
        }
        if (typeof val === 'string') {
          resolvedUrlCache.set(ref, val);
          resolve(val);
        } else if (val instanceof Blob) {
          const objUrl = URL.createObjectURL(val);
          resolvedUrlCache.set(ref, objUrl);
          resolve(objUrl);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteMediaFromDb(ref: string | null | undefined): Promise<void> {
  if (!ref || !ref.startsWith(IDB_PREFIX)) return;
  try {
    const id = ref.slice(IDB_PREFIX.length);
    const db = await openMediaDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        resolvedUrlCache.delete(ref);
        resolve();
      };
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

/**
 * Offloads a heavy data: or blob: URL into IndexedDB and returns a tiny `idb://...` reference
 * safe for localStorage. Falls back to the original URL if IndexedDB is unavailable.
 */
export async function offloadMediaToDb(
  url: string | null | undefined,
  prefix = 'media'
): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith(IDB_PREFIX)) return url;
  if (!url.startsWith('data:') && !url.startsWith('blob:')) return url;

  try {
    const id = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    if (url.startsWith('blob:')) {
      const res = await fetch(url);
      const blob = await res.blob();
      return await saveMediaToDb(id, blob);
    }
    return await saveMediaToDb(id, url);
  } catch {
    return url;
  }
}
