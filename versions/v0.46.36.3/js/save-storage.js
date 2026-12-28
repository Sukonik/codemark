// Durable fallback for browsers whose localStorage is full or unavailable.
// Separate database: never removes old saves, archived games or MarkBook images.
export function saveDatabase(idb = globalThis.indexedDB) {
  let dbp;
  const open = () => dbp ||= new Promise((resolve, reject) => {
    if (!idb) return reject(new Error('IndexedDB unavailable'));
    const r = idb.open('CodeMarkSaves', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('saves');
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); resolve(r.result); };
    r.onerror = () => { dbp = null; reject(r.error); };
    r.onblocked = () => { dbp = null; reject(new Error('Save database is blocked')); };
  });
  const tx = async (mode, key, value) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const t = db.transaction('saves', mode), s = t.objectStore('saves');
      const r = mode === 'readonly' ? s.get(key) : s.put(value, key);
      let out;
      r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => resolve(out);
      t.onerror = () => reject(t.error || new Error('Save failed'));
      t.onabort = () => reject(t.error || new Error('Save aborted'));
    });
  };
  return { get: key => tx('readonly', key), put: (key, value) => tx('readwrite', key, value) };
}

export function createSaveStorage({ local = () => globalThis.localStorage, database = saveDatabase() } = {}) {
  let status = { pending: false, failed: false, reason: '', backend: '', savedAt: 0 };
  let serial = 0, queue = Promise.resolve(false);
  const reason = e => /quota/i.test(e?.name || '') || e?.code === 22 || e?.code === 1014 ? 'quota' : 'unavailable';
  return {
    status: () => ({ ...status }),
    failSerialization() { ++serial; status = { ...status, pending: false, failed: true, reason: 'serialization' }; },
    write(key, text) {
      const seq = ++serial;
      try {
        local().setItem(key, text);
        status = { pending: false, failed: false, reason: '', backend: 'local', savedAt: Date.now() };
        return true;
      } catch (e) {
        status = { ...status, pending: true, failed: false, reason: reason(e) };
      }
      queue = queue.then(async () => {
        try {
          await database.put(key, text);
          if (seq === serial) status = { pending: false, failed: false, reason: '', backend: 'indexeddb', savedAt: Date.now() };
          return true;
        } catch {
          if (seq === serial) status = { ...status, pending: false, failed: true };
          return false;
        }
      });
      return false; // A pending transaction is not yet a successful save.
    },
    async flush() { await queue; return !status.failed && !status.pending && !!status.savedAt; },
    readLocal(key) { try { return local().getItem(key); } catch { return null; } },
    async readCandidates(key) {
      await queue;
      const a = this.readLocal(key);
      let b = null;
      try { b = await database.get(key); } catch { /* Local save still usable. */ }
      const date = text => { try { return Date.parse(JSON.parse(text).savedAt) || 0; } catch { return -1; } };
      return [a, b].filter(Boolean).sort((x, y) => date(y) - date(x));
    }
  };
}
