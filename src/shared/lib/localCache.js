// A small copy of the student's own data (progress, game scores, profile) kept on this device, so
// their pages show at once on the next visit while the newest data loads in the background.
// IndexedDB (not localStorage): answers with feedback can be bigger than localStorage allows.
const DB = 'zinapoya-cache';
const STORE = 'kv';

let opening = null;
function open() {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('no IndexedDB'));
  opening ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return opening;
}

function run(mode, fn) {
  return open().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req?.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

// Never throws: without a cache the site simply waits for the internet as before.
export const cacheGet = (key) => run('readonly', (s) => s.get(key)).catch(() => undefined);
export const cacheSet = (key, value) => run('readwrite', (s) => s.put(value, key)).catch(() => undefined);
// On log out: nothing of this student stays on the device.
export const cacheClear = () => run('readwrite', (s) => s.clear()).catch(() => undefined);
