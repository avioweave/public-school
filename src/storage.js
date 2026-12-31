// Progress storage. IndexedDB through the vendored anywhere-store library,
// with a localStorage fallback and a plain in-memory store as a last resort.
// Export/import uses one small JSON format no matter which store is active.
// Each training pack names its own store id and export format in pack.json
// ("storage": {"id", "format"}), so packs keep their progress apart; these
// defaults are only for tests and tools that run without a pack.

export const APP_ID = 'drill-pack';
export const EXPORT_FORMAT = 'drill-pack-progress';

// anywhere-store record IDs are ULIDs. Derive a stable ULID-shaped ID from a
// key ("phonetic:B") so each card always maps to the same record. Each of the
// 25 characters comes from the top 5 bits of a separately seeded, fully mixed
// 32-bit hash (v0.1.0 used low bits of one running hash and collided).
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function hash32(text, seed) {
  let h = (0x811c9dc5 ^ Math.imul(seed + 1, 0x9e3779b1)) >>> 0;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}
export function keyToId(key) {
  let out = '0';
  for (let i = 0; i < 25; i++) out += CROCKFORD[hash32(key, i) >>> 27];
  return out;
}

// When two saved copies of one card exist, keep the most recent.
function newer(a, b) {
  const t = (c) => Math.max(c.last || 0, c.introducedAt || 0);
  if (!a) return b;
  return t(b) > t(a) || (t(b) === t(a) && (b.seen || 0) > (a.seen || 0)) ? b : a;
}

export function localStore(storage, prefix = APP_ID + ':') {
  return {
    kind: 'localStorage',
    async loadAll() {
      const raw = storage.getItem(prefix + 'state');
      return raw ? JSON.parse(raw) : { cards: {}, settings: {} };
    },
    async saveCards(courseId, cards) {
      const state = await this.loadAll();
      state.cards = state.cards || {};
      for (const c of cards) state.cards[`${courseId}:${c.id}`] = c;
      storage.setItem(prefix + 'state', JSON.stringify(state));
    },
    async saveSettings(settings) {
      const state = await this.loadAll();
      state.settings = settings;
      storage.setItem(prefix + 'state', JSON.stringify(state));
    },
    async clear() { storage.removeItem(prefix + 'state'); }
  };
}

export function memoryStore() {
  let state = { cards: {}, settings: {} };
  return {
    kind: 'memory',
    async loadAll() { return structuredClone(state); },
    async saveCards(courseId, cards) { for (const c of cards) state.cards[`${courseId}:${c.id}`] = { ...c }; },
    async saveSettings(settings) { state.settings = { ...settings }; },
    async clear() { state = { cards: {}, settings: {} }; }
  };
}

export async function anywhereStore(open, appId = APP_ID) {
  const store = await open({ appId, backend: 'indexeddb' });
  const cardsCol = store.collection('cards');
  const settingsCol = store.collection('settings');
  const safeId = keyToId;
  return {
    kind: 'IndexedDB',
    async loadAll() {
      const cards = {};
      let cursor = null;
      do {
        const page = await cardsCol.list({ limit: 500, cursor });
        for (const r of page.items) if (!r.deleted && r.data && r.data.key) cards[r.data.key] = newer(cards[r.data.key], r.data.card);
        cursor = page.cursor;
      } while (cursor);
      const s = await settingsCol.get(keyToId('settings'));
      return { cards, settings: (s && s.data) || {} };
    },
    async saveCards(courseId, cards) {
      // Queue every write now: the store applies writes in call order, so a
      // later save of the same card can never be overtaken by an earlier one.
      await Promise.all(cards.map((c) => {
        const key = `${courseId}:${c.id}`;
        return cardsCol.put({ id: safeId(key), type: 'Card', data: { key, card: c } });
      }));
    },
    async saveSettings(settings) {
      await settingsCol.put({ id: keyToId('settings'), type: 'Settings', data: settings });
    },
    async clear() {
      const all = await this.loadAll();
      for (const key of Object.keys(all.cards)) await cardsCol.delete(safeId(key));
    }
  };
}

/** Try IndexedDB, then localStorage, then memory. */
export async function openProgressStore({ open, storage, appId = APP_ID } = {}) {
  if (open) {
    try {
      const s = await anywhereStore(open, appId);
      await s.loadAll();
      return s;
    } catch { /* fall through */ }
  }
  if (storage) {
    try {
      const probe = appId + ':probe';
      storage.setItem(probe, '1');
      storage.removeItem(probe);
      return localStore(storage, appId + ':');
    } catch { /* fall through */ }
  }
  return memoryStore();
}

export function exportProgress(state, now = new Date(), format = EXPORT_FORMAT) {
  return JSON.stringify({
    format,
    version: 1,
    exportedAt: now.toISOString(),
    cards: state.cards,
    settings: state.settings
  }, null, 2) + '\n';
}

// Progress keys are '<course id>:<item id>'. Course ids are lowercase (the dev example starts with _);
// item ids are letters, digits, '-', '_' or '.', as picture courses use ('sign-hold', 'airspeed').
export const PROGRESS_KEY = /^[a-z0-9_-]{1,40}:[A-Za-z0-9_.-]{1,64}$/;

export function parseImport(text, format = EXPORT_FORMAT) {
  const data = JSON.parse(text);
  if (data.format !== format || data.version !== 1 || typeof data.cards !== 'object') {
    throw new Error('This file is not a progress file for this site.');
  }
  const cards = {};
  for (const [key, c] of Object.entries(data.cards)) {
    if (!c || typeof c !== 'object' || typeof c.box !== 'number' || !PROGRESS_KEY.test(key)) continue;
    cards[key] = { ...c, box: Math.max(0, Math.min(5, Math.round(c.box))) };
  }
  return { cards, settings: data.settings && typeof data.settings === 'object' ? data.settings : {} };
}
