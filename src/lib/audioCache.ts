const DB_NAME = 'bibliobac_studio_audio_v1';
const STORE_NAME = 'tracks';

export interface CachedAudioEntry {
  cacheKey: string;
  trackId: string;
  voice: string;
  blob: Blob;
  size: number;
  createdAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB non disponible'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {keyPath: 'cacheKey'});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Erreur ouverture IndexedDB'));
  });
}

export function buildAudioCacheKey(trackId: string, voice: string): string {
  return `${voice}::${trackId}`;
}

export async function getCachedAudio(trackId: string, voice: string): Promise<CachedAudioEntry | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(buildAudioCacheKey(trackId, voice));
      req.onsuccess = () => resolve((req.result as CachedAudioEntry) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveCachedAudio(trackId: string, voice: string, blob: Blob): Promise<void> {
  try {
    const db = await openDB();
    const entry: CachedAudioEntry = {
      cacheKey: buildAudioCacheKey(trackId, voice),
      trackId,
      voice,
      blob,
      size: blob.size,
      createdAt: Date.now(),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(entry);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Gracefully continue if storage quota is reached
  }
}

export async function listCachedAudioMeta(): Promise<Array<Omit<CachedAudioEntry, 'blob'>>> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as CachedAudioEntry[]) ?? [];
        resolve(
          items.map(({cacheKey, trackId, voice, size, createdAt}) => ({
            cacheKey,
            trackId,
            voice,
            size,
            createdAt,
          }))
        );
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function clearAllCachedAudio(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
