import bundled from '../figma/catalog.json';
import type { CatalogSnapshot } from '../figma/catalogSync';

let version: Promise<string> | undefined;
export function catalogBaseline() {
  version ??= crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(bundled)))
    .then((hash) => Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join(''));
  return version;
}

function openCatalog() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('wanda-x-design-catalog', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('snapshot');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function read<T>(key: string) {
  const db = await openCatalog();
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const request = db.transaction('snapshot').objectStore('snapshot').get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally { db.close(); }
}

export async function readCatalog() {
  const snapshot = await read<CatalogSnapshot>('current');
  return snapshot?.baseline === await catalogBaseline() ? snapshot : undefined;
}

export const readBindings = () => read<Record<string, string>>('bindings');
export const saveBindings = (bindings: Record<string, string>) => write('bindings', bindings);

export const saveCatalog = (snapshot: CatalogSnapshot, signal: AbortSignal) => write('current', snapshot, signal);

async function write(key: string, value: unknown, signal?: AbortSignal) {
  const db = await openCatalog();
  try {
    signal?.throwIfAborted();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('snapshot', 'readwrite');
      const abort = () => transaction.abort();
      transaction.oncomplete = () => { signal?.removeEventListener('abort', abort); resolve(); };
      transaction.onabort = () => { signal?.removeEventListener('abort', abort); reject(transaction.error ?? signal?.reason); };
      signal?.addEventListener('abort', abort, { once: true });
      transaction.objectStore('snapshot').put(value, key);
    });
  } finally { db.close(); }
}
