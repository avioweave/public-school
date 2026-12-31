/*! anywhere-store v0.1.0 | Lewis Moten | MIT */

// src/model.js
var DEFAULT_CAP = 1024 * 1024;
var encoder = new TextEncoder();
var decoder = new TextDecoder("utf-8", { fatal: true });
var alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var validId = (value) => typeof value === "string" && /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(value);
function ulid() {
  let value = BigInt(Date.now());
  for (const byte of crypto.getRandomValues(new Uint8Array(10))) value = value * 256n + BigInt(byte);
  let result = "";
  for (let i = 0; i < 26; i++) {
    result = alphabet[Number(value % 32n)] + result;
    value /= 32n;
  }
  return result;
}
function name(value) {
  if (typeof value !== "string" || !/^[a-z][a-z0-9-]{0,47}$/.test(value) || /^(con|prn|aux|nul|com[0-9]|lpt[0-9]|constructor|prototype)$/.test(value)) throw Error("Invalid storage name");
  return value;
}
function to64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
var from64 = (value) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
async function attachments(items, cap) {
  if (!Array.isArray(items)) throw Error("Expected attachments array");
  let size = 0;
  return Promise.all(items.map(async (item) => {
    const blob = item instanceof Blob ? item : item.blob;
    if (!blob) return item;
    size += blob.size;
    if (size > cap) throw Error("Record exceeds size cap");
    return { name: item.name || "attachment", type: blob.type, base64: to64(new Uint8Array(await blob.arrayBuffer())) };
  }));
}
function assertJSON(value, ancestors = /* @__PURE__ */ new Set()) {
  if (value === null || typeof value === "string" || typeof value === "boolean" || Number.isFinite(value)) return;
  if (typeof value !== "object" || ancestors.has(value) || !Array.isArray(value) && ![Object.prototype, null].includes(Object.getPrototypeOf(value))) throw Error("Expected JSON data");
  ancestors.add(value);
  for (const child of Array.isArray(value) ? value : Object.values(value)) assertJSON(child, ancestors);
  ancestors.delete(value);
}
function validate(change, cap = DEFAULT_CAP) {
  assertJSON(change);
  name(change.collection);
  const r = change.record;
  if (!r || !validId(r.id) || typeof r.type !== "string" || !r.type || !Object.hasOwn(r, "data") || Object.hasOwn(r, "attachmentRefs") || Object.hasOwn(r, "bodyField") || r.deleted !== void 0 && typeof r.deleted !== "boolean" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(r.updatedAt) || new Date(r.updatedAt).toISOString() !== r.updatedAt) throw Error("Invalid record");
  const v = r.rev;
  if (!validId(v?.device) || !validId(v.id) || !v.clock || !Number.isSafeInteger(v.counter) || v.counter < 1 || v.counter !== v.clock[v.device] || !Object.entries(v.clock).every(([key, n]) => validId(key) && Number.isSafeInteger(n) && n > 0)) throw Error("Invalid revision");
  if (encoder.encode(JSON.stringify(change)).length > cap) throw Error("Record exceeds size cap");
  if (r.attachments !== void 0 && (!Array.isArray(r.attachments) || r.attachments.some((a) => typeof a.name !== "string" || typeof a.type !== "string" || typeof a.base64 !== "string" || to64(from64(a.base64)) !== a.base64))) throw Error("Invalid attachment");
  return change;
}
function compare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
var order = (a, b) => compare(a.updatedAt, b.updatedAt) || compare(a.rev.id, b.rev.id);
function dominates(a, b) {
  return Object.entries(b.rev.clock).every(([k, n]) => (a.rev.clock[k] || 0) >= n) && Object.entries(a.rev.clock).some(([k, n]) => n > (b.rev.clock[k] || 0));
}
function heads(records) {
  return records.filter((r) => !records.some((other) => dominates(other, r))).sort(order).reverse();
}
function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") return "{" + Object.keys(value).sort().map((k) => JSON.stringify(k) + ":" + canonical(value[k])).join(",") + "}";
  return JSON.stringify(value);
}
function unique(changes) {
  const map = /* @__PURE__ */ new Map();
  for (const c of changes) {
    const old = map.get(c.record.rev.id);
    if (old && canonical(old) !== canonical(c)) throw Error("Revision ID collision");
    map.set(c.record.rev.id, c);
  }
  return [...map.values()];
}

// src/crypto.js
function parameters() {
  return { kdf: "PBKDF2-SHA256", iterations: 6e5, cipher: "AES-256-GCM", salt: to64(crypto.getRandomValues(new Uint8Array(16))) };
}
async function cipher(params, passphrase) {
  if (!params) {
    if (passphrase !== void 0) throw Error("Existing storage is unencrypted");
    return null;
  }
  if (!passphrase || params.kdf !== "PBKDF2-SHA256" || params.cipher !== "AES-256-GCM" || params.iterations !== 6e5 || from64(params.salt).length !== 16) throw Error("Passphrase required or unsupported encryption parameters");
  const material = await crypto.subtle.importKey("raw", encoder.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", iterations: params.iterations, salt: from64(params.salt) }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  return {
    async seal(value, path) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const bytes = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: encoder.encode(path) }, key, encoder.encode(JSON.stringify(value)));
      return { iv: to64(iv), ciphertext: to64(new Uint8Array(bytes)) };
    },
    async read(value, path) {
      const bytes = await crypto.subtle.decrypt({ name: "AES-GCM", iv: from64(value.iv), additionalData: encoder.encode(path) }, key, from64(value.ciphertext));
      return JSON.parse(decoder.decode(bytes));
    }
  };
}

// src/indexeddb.js
var connections = /* @__PURE__ */ new Map();
var prefix = "anywhere-store:";
var request = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
var complete = (tx) => new Promise((resolve, reject) => {
  tx.oncomplete = resolve;
  tx.onabort = tx.onerror = () => reject(tx.error || Error("Storage transaction aborted"));
});
async function database(appId) {
  const key = prefix + appId;
  const req = indexedDB.open(key, 2);
  req.onupgradeneeded = (e) => {
    if (e.oldVersion < 1) req.result.createObjectStore("changes");
    if (e.oldVersion < 2) req.result.createObjectStore("settings");
  };
  const db = await request(req);
  const set = connections.get(key) || /* @__PURE__ */ new Set();
  set.add(db);
  connections.set(key, set);
  db.onversionchange = () => {
    db.close();
    set.delete(db);
  };
  const get = (store, k) => request(db.transaction(store).objectStore(store).get(k));
  async function write(store, k, value, method = "put") {
    const tx = db.transaction(store, "readwrite");
    const done = complete(tx);
    tx.objectStore(store)[method](value, k);
    await done;
  }
  return { db, get, write, close() {
    db.close();
    set.delete(db);
  } };
}
async function indexedAdapter(config) {
  const conn = await database(config.appId);
  try {
    let meta = await conn.get("settings", "encryption");
    if (meta === void 0) {
      let initial = null;
      if (config.passphrase !== void 0) {
        const count = await request(conn.db.transaction("changes").objectStore("changes").count());
        if (count) throw Error("Export and import into a fresh encrypted store");
        const params = parameters();
        const key2 = await cipher(params, config.passphrase);
        initial = { params, check: await key2.seal(config.appId, "check") };
      }
      try {
        await conn.write("settings", "encryption", initial, "add");
        meta = initial;
      } catch (e) {
        if (e.name !== "ConstraintError") throw e;
        meta = await conn.get("settings", "encryption");
      }
    }
    const key = await cipher(meta?.params, config.passphrase);
    if (key && await key.read(meta.check, "check") !== config.appId) throw Error("Invalid key check");
    const unpack = ([id, data]) => key ? key.read(data, id) : data;
    let persisted = await globalThis.navigator?.storage?.persisted?.().catch(() => false) ?? false;
    if (!persisted) globalThis.navigator?.storage?.persist?.().then((value) => {
      persisted = value;
    }).catch(() => {
    });
    return {
      get persisted() {
        return persisted;
      },
      close: conn.close,
      async all() {
        const store = conn.db.transaction("changes").objectStore("changes");
        const [ids, values] = await Promise.all([request(store.getAllKeys()), request(store.getAll())]);
        return Promise.all(ids.map((id, i) => unpack([id, values[i]])));
      },
      async add(change) {
        const id = change.record.rev.id;
        const data = key ? await key.seal(change, id) : change;
        try {
          await conn.write("changes", id, data, "add");
          return true;
        } catch (e) {
          if (e.name !== "ConstraintError") throw e;
          if (canonical(change) !== canonical(await unpack([id, await conn.get("changes", id)]))) throw Error("Revision ID collision");
          return false;
        }
      }
    };
  } catch (e) {
    conn.close();
    throw e;
  }
}
async function forgetThisComputer(appId) {
  const key = prefix + appId;
  for (const db of connections.get(key) || []) db.close();
  connections.delete(key);
  if (globalThis.indexedDB) {
    const req = indexedDB.deleteDatabase(key);
    await new Promise((resolve, reject) => {
      req.onblocked = () => reject(Error("Close other app tabs and retry"));
      req.onerror = () => reject(req.error);
      req.onsuccess = resolve;
    });
  }
  const owned = (k) => k === key || k.startsWith(key + ":");
  if (globalThis.localStorage) {
    for (const k of Object.keys(localStorage)) if (owned(k)) localStorage.removeItem(k);
  }
  if (globalThis.caches) {
    for (const k of await caches.keys()) if (owned(k)) await caches.delete(k);
  }
}

// src/folder.js
var pretty = (value) => JSON.stringify(value, null, 2) + "\n";
function layout(config) {
  const collections = config.collections || { notes: "json" };
  if (!Object.keys(collections).length) throw Error("Specify at least one collection");
  for (const [key, format] of Object.entries(collections)) {
    name(key);
    if (!["md", "json"].includes(format)) throw Error("Unknown collection format");
  }
  return collections;
}
async function browserIO(root) {
  async function dir(parts, create = false) {
    let current = root;
    for (const part of parts) current = await current.getDirectoryHandle(part, { create });
    return current;
  }
  return {
    async list(path) {
      try {
        const folder = await dir(path ? path.split("/") : []);
        const result = [];
        for await (const [key, handle] of folder.entries()) result.push({ name: key, dir: handle.kind === "directory" });
        return result;
      } catch (e) {
        if (e.name === "NotFoundError") return [];
        throw e;
      }
    },
    async read(path) {
      const parts = path.split("/");
      const file = parts.pop();
      try {
        return await (await (await (await dir(parts)).getFileHandle(file)).getFile()).text();
      } catch (e) {
        if (e.name === "NotFoundError") return null;
        throw e;
      }
    },
    async write(path, text, { exclusive = false } = {}) {
      const parts = path.split("/");
      const file = parts.pop();
      const handle = await (await dir(parts, true)).getFileHandle(file, { create: true });
      const stream = await handle.createWritable({ mode: "exclusive" });
      try {
        if (exclusive && (await handle.getFile()).size) throw Error("File already exists: " + path);
        await stream.write(text);
        await stream.close();
      } catch (e) {
        await stream.abort().catch(() => {
        });
        throw e;
      }
    }
  };
}
function fileListIO(files) {
  const entries = new Map(Array.from(files, (file) => [file.webkitRelativePath.split("/").slice(1).join("/"), file]));
  return {
    async read(path) {
      return entries.get(path)?.text() ?? null;
    },
    async list(path) {
      const prefix2 = path ? path + "/" : "";
      const result = /* @__PURE__ */ new Map();
      for (const key of entries.keys()) {
        if (!key.startsWith(prefix2)) continue;
        const parts = key.slice(prefix2.length).split("/");
        result.set(parts[0], { name: parts[0], dir: parts.length > 1 });
      }
      return [...result.values()];
    }
  };
}
function markdown(record) {
  const { text, ...data } = record.data && typeof record.data.text === "string" ? record.data : {};
  if (text === void 0) return "---\n" + pretty(record) + "---\n";
  return "---\n" + pretty({ ...record, data, bodyField: "text" }) + "---\n" + text;
}
function parseRecord(text, path) {
  if (!path.endsWith(".md")) return JSON.parse(text);
  const split = text.indexOf("\n---\n", 4);
  if (!text.startsWith("---\n") || split < 0) throw Error("Invalid Markdown record");
  const r = JSON.parse(text.slice(4, split));
  if (r.bodyField === "text") {
    delete r.bodyField;
    r.data.text = text.slice(split + 5);
  }
  return r;
}
function folderAdapter(config, io) {
  const lock = "anywhere-store:" + config.appId + ":folder";
  if (globalThis.navigator?.locks) return navigator.locks.request(lock, () => loadFolder(config, io));
  return loadFolder(config, io);
}
async function loadFolder(config, io) {
  const appId = name(config.appId);
  const readOnly = config.backend === "folder-readonly";
  const cap = config.maxRecordBytes ?? DEFAULT_CAP;
  const manifestText = await io.read("store.json");
  let manifest;
  if (manifestText === null) {
    if (readOnly) throw Error("Select the directory containing store.json");
    manifest = { version: 1, appId, collections: layout(config) };
    if (config.passphrase !== void 0) {
      manifest.encryption = parameters();
      const key2 = await cipher(manifest.encryption, config.passphrase);
      manifest.check = await key2.seal(appId, "store.json");
    }
    await io.write("store.json", pretty(manifest), { exclusive: true });
  } else manifest = JSON.parse(manifestText);
  if (manifest.version !== 1 || manifest.appId !== appId) throw Error("Incompatible folder or app ID");
  layout(manifest);
  if (!manifest.collections) throw Error("Missing collection definitions");
  const key = await cipher(manifest.encryption, config.passphrase);
  if (key && await key.read(manifest.check, "store.json") !== appId) throw Error("Invalid key check");
  function ext(collection) {
    if (!Object.hasOwn(manifest.collections, collection)) throw Error("Unknown folder collection: " + collection);
    return key ? ".enc.json" : "." + manifest.collections[collection];
  }
  function paths({ collection, record: r }) {
    const dir = (r.deleted ? "_tombstones/" : "_revisions/") + collection + "/" + r.id;
    return { journal: dir + "/" + r.rev.id + ext(collection), current: collection + "/" + r.id + ext(collection) };
  }
  async function decode(text, path) {
    const record = key ? await key.read(JSON.parse(text), path) : parseRecord(text, path);
    if (record.attachmentRefs) {
      if (!validId(record.id) || !validId(record.rev?.id) || !Array.isArray(record.attachmentRefs)) throw Error("Invalid attachment references");
      record.attachments = [];
      for (const [i, a] of record.attachmentRefs.entries()) {
        const bytes = await io.read("_attachments/" + record.id + "/" + record.rev.id + "-" + i + ".b64");
        if (bytes === null) throw Error("Missing attachment");
        record.attachments.push({ ...a, base64: bytes.trimEnd() });
      }
      delete record.attachmentRefs;
    }
    return record;
  }
  async function immutable(path, text) {
    const old = await io.read(path);
    if (old === null) await io.write(path, text, { exclusive: true });
    else if (old !== text) throw Error("Existing file differs: " + path);
  }
  async function encode(record, path) {
    if (key) return pretty(await key.seal(record, path));
    const r = { ...record };
    if (r.attachments) {
      r.attachmentRefs = [];
      for (const [i, { name: name2, type, base64 }] of r.attachments.entries()) {
        await immutable("_attachments/" + r.id + "/" + r.rev.id + "-" + i + ".b64", base64 + "\n");
        r.attachmentRefs.push({ name: name2, type });
      }
      delete r.attachments;
    }
    return path.endsWith(".md") ? markdown(r) : pretty(r);
  }
  async function revisions(collection, id) {
    const changes = [];
    for (const root of ["_revisions", "_tombstones"]) {
      const dir = [root, collection, id].join("/");
      const suffix = ext(collection);
      for (const f of await io.list(dir)) {
        const rev = f.name.slice(0, -suffix.length);
        if (f.dir || !f.name.endsWith(suffix) || !validId(rev)) continue;
        const path = dir + "/" + f.name;
        const record = await decode(await io.read(path), path);
        if (record.rev.id !== rev || record.id !== id || Boolean(record.deleted) !== (root === "_tombstones")) throw Error("Revision path mismatch");
        changes.push(validate({ collection, record }, cap));
      }
    }
    return changes;
  }
  return {
    readOnly,
    async all() {
      const result = [];
      for (const collection of Object.keys(manifest.collections)) {
        const ids = /* @__PURE__ */ new Set();
        for (const root of ["_revisions", "_tombstones"]) {
          for (const f of await io.list(root + "/" + collection)) if (f.dir && validId(f.name)) ids.add(f.name);
        }
        const suffix = ext(collection);
        for (const f of await io.list(collection)) {
          const id = f.name.slice(0, -suffix.length);
          if (f.dir || !f.name.endsWith(suffix) || !validId(id)) continue;
          const path = collection + "/" + f.name;
          const record = await decode(await io.read(path), path);
          if (record.id !== id) throw Error("Current record path mismatch");
          result.push(validate({ collection, record }, cap));
          ids.add(id);
        }
        for (const id of ids) result.push(...await revisions(collection, id));
      }
      return unique(result);
    },
    async add(change) {
      if (readOnly) throw Error("Read-only folder");
      const { collection, record } = validate(change, cap);
      const { journal, current } = paths(change);
      const old = await io.read(journal);
      if (old !== null && canonical(await decode(old, journal)) !== canonical(record)) throw Error("Revision ID collision");
      const projection = await io.read(current);
      if (projection !== null) {
        const previous = await decode(projection, current);
        if (!validId(previous.rev?.id) || previous.id !== record.id) throw Error("Unrecognized current record");
        validate({ collection, record: previous }, cap);
        const backing = paths({ collection, record: previous }).journal;
        const saved = await io.read(backing);
        if (saved === null) await io.write(backing, await encode(previous, backing), { exclusive: true });
        else if (canonical(await decode(saved, backing)) !== canonical(previous)) throw Error("Current file was edited externally: " + current);
      }
      if (old === null) await io.write(journal, await encode(record, journal), { exclusive: true });
      const winner = heads((await revisions(collection, record.id)).map((c) => c.record))[0];
      await io.write(current, await encode(winner, current));
      return old === null;
    }
  };
}

// src/server.js
function serverAdapter(config) {
  const base = config.url.replace(/\/$/, "");
  async function call(path, body, signal) {
    const response = await (config.fetch || fetch)(base + path, {
      method: body ? "POST" : "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: { ...body ? { "Content-Type": "application/json" } : {}, ...config.headers },
      body: body && JSON.stringify(body),
      signal
    });
    if (!response.ok) throw Error("Server returned HTTP " + response.status);
    return response.json();
  }
  const journal = [];
  let cursor = 0;
  let reading = null;
  async function refresh() {
    for (; ; ) {
      const page = await call("/changes?since=" + cursor);
      if (!Array.isArray(page.changes) || !Number.isSafeInteger(page.cursor) || page.cursor < cursor || (page.more || page.changes.length) && page.cursor === cursor) throw Error("Invalid change cursor");
      journal.push(...page.changes);
      cursor = page.cursor;
      if (!page.more) return journal.slice();
    }
  }
  return {
    async check(signal) {
      const info = await call("/info", void 0, signal);
      if (info.version !== 1 || info.appId !== config.appId) throw Error("Incompatible server or app ID");
    },
    async all() {
      reading ??= refresh().finally(() => {
        reading = null;
      });
      return reading;
    },
    history(collection, id) {
      return call("/records/" + collection + "/" + id + "/history");
    },
    async add(change) {
      const reply = await call("/push", { version: 1, appId: config.appId, changes: [change] });
      return reply.inserted === 1;
    }
  };
}

// src/archive.js
var filename = encoder.encode("store.json");
function crc(bytes) {
  let crc2 = -1;
  for (const byte of bytes) {
    crc2 ^= byte;
    for (let bit = 0; bit < 8; bit++) crc2 = crc2 >>> 1 ^ (crc2 & 1 ? 3988292384 : 0);
  }
  return (crc2 ^ -1) >>> 0;
}
function zip(json) {
  const data = encoder.encode(json);
  const start = 30 + filename.length;
  const central = start + data.length;
  const end = central + 46 + filename.length;
  const bytes = new Uint8Array(end + 22);
  const view = new DataView(bytes.buffer);
  const u16 = (i, v) => view.setUint16(i, v, true);
  const u32 = (i, v) => view.setUint32(i, v, true);
  const sum = crc(data);
  u32(0, 67324752);
  u16(4, 20);
  u16(12, 33);
  u32(14, sum);
  u32(18, data.length);
  u32(22, data.length);
  u16(26, filename.length);
  bytes.set(filename, 30);
  bytes.set(data, start);
  u32(central, 33639248);
  u16(central + 4, 20);
  u16(central + 6, 20);
  u16(central + 14, 33);
  u32(central + 16, sum);
  u32(central + 20, data.length);
  u32(central + 24, data.length);
  u16(central + 28, filename.length);
  bytes.set(filename, central + 46);
  u32(end, 101010256);
  u16(end + 8, 1);
  u16(end + 10, 1);
  u32(end + 12, end - central);
  u32(end + 16, central);
  return bytes;
}
function unzip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (i) => view.getUint16(i, true);
  const u32 = (i) => view.getUint32(i, true);
  const end = bytes.length - 22;
  if (end < 0 || u32(0) !== 67324752 || u16(6) || u16(8) || u32(end) !== 101010256 || u16(end + 10) !== 1) throw Error("Unsupported ZIP");
  const start = 30 + u16(26) + u16(28);
  const central = start + u32(18);
  if (central !== u32(end + 16) || u32(central) !== 33639248 || u32(18) !== u32(22) || decoder.decode(bytes.slice(30, 30 + u16(26))) !== "store.json") throw Error("Invalid ZIP directory");
  const data = bytes.subarray(start, central);
  if (crc(data) !== u32(14) || u32(central + 16) !== u32(14)) throw Error("Invalid ZIP checksum");
  return decoder.decode(data);
}

// src/picker.js
async function chooseBackend(config = {}) {
  const file = globalThis.location?.protocol === "file:";
  const shared = !!config.sharedComputer;
  let server = false;
  if (config.url && !file && !shared) {
    try {
      await serverAdapter(config).check(AbortSignal.timeout(2500));
      server = true;
    } catch {
    }
  }
  const rw = typeof globalThis.showDirectoryPicker === "function";
  const ro = typeof document !== "undefined" && "webkitdirectory" in document.createElement("input");
  return [
    { backend: "memory", label: "Temporary session", available: true, reason: "Keeps records in memory until this tab closes." },
    { backend: "indexeddb", label: "This browser", available: !!globalThis.indexedDB && !shared, reason: shared ? "Shared-computer mode skips browser storage." : file ? "Browser storage for local files depends on this browser and file location." : "Saves records in this browser profile." },
    { backend: "folder", label: "Writable folder", available: rw, reason: rw ? "Choose a folder on this computer or a USB drive." : "This browser does not offer a writable directory picker." },
    { backend: "folder-readonly", label: "Read-only folder", available: ro, reason: ro ? "Load a snapshot from a folder you select." : "Directory selection is unavailable." },
    { backend: "server", label: "Server", available: server, reason: server ? "The server responded for this app." : shared ? "Shared-computer mode skips the server." : file ? "The portable app uses local storage." : "No authorized server responded." }
  ];
}
async function mountStoragePicker(root, config, onSelect) {
  const doc = root.ownerDocument;
  const make = (tag, text) => Object.assign(doc.createElement(tag), { textContent: text || "" });
  const options = await chooseBackend(config);
  const select = make("select");
  select.setAttribute("aria-label", "Storage location");
  const reason = make("p");
  const button = make("button", "Open storage");
  const status = make("output", config.status || "Choose storage");
  status.className = "storage-status";
  const reconnect = make("button", "Reconnect saved folder");
  const banner = make("div");
  banner.className = "reconnect-banner";
  const prompt = make("p", "A data folder is saved on this computer.");
  banner.append(prompt, reconnect);
  let remembered = false;
  if (!config.sharedComputer && globalThis.indexedDB && options.find((o) => o.backend === "folder").available) {
    let conn;
    try {
      conn = await database(config.appId);
      remembered = !!await conn.get("settings", "handle");
    } catch {
    } finally {
      conn?.close();
    }
  }
  banner.hidden = !remembered || config.backend === "folder";
  const input = make("input");
  input.type = "file";
  input.webkitdirectory = true;
  input.hidden = true;
  for (const choice of options) {
    const option = make("option", choice.label);
    option.value = choice.backend;
    option.disabled = !choice.available;
    select.append(option);
  }
  select.value = config.backend || "memory";
  const describe = () => {
    reason.textContent = options.find((o) => o.backend === select.value)?.reason || "";
  };
  select.onchange = describe;
  describe();
  async function activate(extra) {
    try {
      const store = await onSelect({ ...config, backend: select.value, ...extra });
      status.textContent = options.find((o) => o.backend === store.capabilities().backend).label;
      if (store.capabilities().backend === "folder" && !config.sharedComputer) remembered = true;
      banner.hidden = !remembered || store.capabilities().backend === "folder";
      describe();
    } catch (e) {
      status.textContent = e.message;
      if (e.name === "ReconnectRequired" && !config.sharedComputer) {
        prompt.textContent = "Restore permission or select your folder again.";
        banner.hidden = false;
      }
    }
  }
  button.onclick = async () => {
    if (select.value === "folder-readonly") {
      input.value = "";
      input.click();
      return;
    }
    try {
      const extra = select.value === "folder" ? { handle: await showDirectoryPicker({ mode: "readwrite" }), reconnect: true } : {};
      await activate(extra);
    } catch (e) {
      status.textContent = e.message;
    }
  };
  reconnect.onclick = () => {
    select.value = "folder";
    activate({ reconnect: true });
  };
  input.onchange = () => activate({ files: input.files });
  root.replaceChildren(select, button, reason, status, banner, input);
  return { status, select };
}

// src/index.js
async function open(config) {
  const appId = name(config.appId);
  const backend = config.backend;
  if (config.sharedComputer && !["memory", "folder", "folder-readonly"].includes(backend)) throw Error("Shared computers support memory and folder storage only");
  const cap = config.maxRecordBytes ?? DEFAULT_CAP;
  if (!Number.isSafeInteger(cap) || cap <= 0) throw Error("Invalid size cap");
  let adapter;
  if (backend === "memory") {
    const map = /* @__PURE__ */ new Map();
    adapter = {
      async all() {
        return [...map.values()];
      },
      async add(c) {
        const old = map.get(c.record.rev.id);
        if (old && canonical(old) !== canonical(c)) throw Error("Revision ID collision");
        map.set(c.record.rev.id, c);
        return !old;
      },
      close() {
        map.clear();
      }
    };
  } else if (backend === "indexeddb") adapter = await indexedAdapter(config);
  else if (backend === "folder-readonly") adapter = await folderAdapter(config, fileListIO(config.files));
  else if (backend === "folder") {
    let io = config.io;
    if (!io) {
      let handle = config.handle;
      let conn;
      try {
        if (!config.sharedComputer && globalThis.indexedDB) conn = await database(appId);
        handle ??= await conn?.get("settings", "handle");
        if (!handle || handle.queryPermission && await handle.queryPermission({ mode: "readwrite" }) !== "granted" && (!config.reconnect || await handle.requestPermission({ mode: "readwrite" }) !== "granted")) {
          const error = Error("Reconnect your data folder");
          error.name = "ReconnectRequired";
          throw error;
        }
        io = await browserIO(handle);
        adapter = await folderAdapter(config, io);
        if (config.handle) await conn?.write("settings", "handle", handle);
      } finally {
        conn?.close();
      }
    } else adapter = await folderAdapter(config, io);
  } else if (backend === "server") {
    if (config.passphrase !== void 0) throw Error("Configure server encryption on the PHP host");
    adapter = serverAdapter(config);
    await adapter.check();
  } else throw Error("Unknown backend");
  const listeners = /* @__PURE__ */ new Set();
  const device = ulid();
  let queue = Promise.resolve();
  let closed = false;
  const active = () => {
    if (closed) throw Error("Store is closed");
  };
  function serialize(operation) {
    const result = queue.then(() => {
      active();
      return operation();
    });
    queue = result.catch(() => {
    });
    return result;
  }
  async function all() {
    active();
    return unique((await adapter.all()).map((c) => validate(c, cap)));
  }
  async function add(change) {
    const c = structuredClone(validate(change, cap));
    const added = await adapter.add(c);
    if (added) for (const fn of listeners) fn(structuredClone(c));
    return added;
  }
  async function history(collection2, id) {
    return (await all()).filter((c) => c.collection === collection2 && c.record.id === id).map((c) => c.record).sort(order).reverse();
  }
  function collection(key) {
    name(key);
    async function put(input, deleted = false) {
      return serialize(async () => {
        const id = input.id ?? ulid();
        if (!validId(id)) throw Error("Expected ULID");
        const records = await history(key, id);
        const tips = heads(records);
        const bases = input.rev ? records.filter((r) => r.rev.id === input.rev.id) : tips;
        if (input.rev && !bases.length) throw Error("Unknown base revision");
        const clock = {};
        for (const r of bases) for (const [k, n] of Object.entries(r.rev.clock)) clock[k] = Math.max(clock[k] || 0, n);
        const actor = records.some((r) => (r.rev.clock[device] || 0) > (clock[device] || 0)) ? ulid() : device;
        clock[actor] = (clock[actor] || 0) + 1;
        const record = {
          id,
          type: input.type ?? tips[0]?.type ?? key,
          updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          rev: { id: ulid(), device: actor, counter: clock[actor], clock },
          data: deleted ? null : input.data
        };
        if (deleted) record.deleted = true;
        if (!deleted && input.attachments) record.attachments = await attachments(input.attachments, cap);
        await add({ collection: key, record });
        return structuredClone(record);
      });
    }
    return {
      async get(id) {
        const r = heads(await history(key, id))[0];
        return r && !r.deleted ? structuredClone(r) : null;
      },
      put: (input) => put(input),
      delete: (id, rev) => put({ id, rev }, true),
      history: async (id) => {
        active();
        if (!validId(id)) throw Error("Expected ULID");
        return structuredClone(adapter.history ? await adapter.history(key, id) : await history(key, id));
      },
      async list({ filter, sort, limit = 100, cursor } = {}) {
        if (!Number.isSafeInteger(limit) || limit < 1) throw Error("Invalid page limit");
        const groups = /* @__PURE__ */ new Map();
        for (const c of await all()) if (c.collection === key) {
          const rows2 = groups.get(c.record.id) || [];
          rows2.push(c.record);
          groups.set(c.record.id, rows2);
        }
        const rows = [...groups.values()].map((group) => heads(group)[0]).filter((r) => !r.deleted).map((r) => structuredClone(r));
        const filtered = filter ? rows.filter(filter) : rows;
        filtered.sort((a, b) => (sort ? sort(a, b) : 0) || compare(a.id, b.id));
        const start = cursor ? filtered.findIndex((r) => r.id === cursor) + 1 : 0;
        if (cursor && !start) throw Error("Cursor expired");
        const items = filtered.slice(start, start + limit);
        return { items, cursor: start + limit < filtered.length ? items.at(-1).id : null };
      }
    };
  }
  return {
    appId,
    collection,
    changes: async () => structuredClone(await all()),
    apply: (c) => serialize(async () => {
      if (backend === "folder") unique([...await all(), c]);
      return add(c);
    }),
    capabilities: () => ({ backend, readOnly: !!adapter.readOnly, persisted: !!adapter.persisted, sharedComputer: !!config.sharedComputer, maxRecordBytes: cap }),
    on(event, fn) {
      if (event !== "change") throw Error("Unknown event");
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    async conflicts() {
      const groups = /* @__PURE__ */ new Map();
      for (const { collection: collection2, record } of await all()) {
        const k = collection2 + "/" + record.id;
        const group = groups.get(k) || [];
        group.push(record);
        groups.set(k, group);
      }
      const result = [];
      for (const [k, rows] of groups) {
        const concurrent = rows.filter((r) => rows.some((s) => s !== r && !dominates(r, s) && !dominates(s, r)));
        if (concurrent.length) result.push({ collection: k.split("/")[0], id: rows[0].id, heads: heads(rows), versions: concurrent.sort(order).reverse() });
      }
      return structuredClone(result);
    },
    async export({ format = "json" } = {}) {
      const json = JSON.stringify({ version: 1, appId, changes: await all() }, null, 2) + "\n";
      if (format === "json") return new Blob([json], { type: "application/json" });
      if (format === "zip") return new Blob([zip(json)], { type: "application/zip" });
      throw Error("Unknown export format");
    },
    async import(input) {
      const bytes = input instanceof Blob ? new Uint8Array(await input.arrayBuffer()) : typeof input === "string" ? encoder.encode(input) : new Uint8Array(input);
      const archive = JSON.parse(bytes[0] === 80 ? unzip(bytes) : decoder.decode(bytes));
      if (archive.version !== 1 || archive.appId !== appId || !Array.isArray(archive.changes)) throw Error("Incompatible archive");
      const changes = unique(archive.changes.map((c) => validate(c, cap)));
      unique([...await all(), ...changes]);
      let inserted = 0;
      for (const c of changes) if (await serialize(() => add(c))) inserted++;
      return inserted;
    },
    close() {
      closed = true;
      listeners.clear();
      adapter.close?.();
    },
    async forgetThisComputer() {
      await queue;
      this.close();
      await forgetThisComputer(appId);
    }
  };
}
async function sync(left, right, { dryRun = false, signal, onProgress } = {}) {
  if (left.appId !== right.appId) throw Error("Different app IDs");
  const endpoints = [left.capabilities(), right.capabilities()];
  if (endpoints.some((c) => c.sharedComputer) && endpoints.some((c) => !["memory", "folder", "folder-readonly"].includes(c.backend))) throw Error("Shared-computer sync requires memory or folder endpoints");
  const [a, b] = await Promise.all([left.changes(), right.changes()]);
  unique([...a, ...b]);
  const missing = (src, dest) => {
    const seen = new Set(dest.map((c) => c.record.rev.id));
    return src.filter((c) => !seen.has(c.record.rev.id));
  };
  const push = missing(a, b), pull = missing(b, a);
  const describe = ({ collection, record }) => ({ collection, id: record.id, revision: record.rev.id, updatedAt: record.updatedAt, deleted: !!record.deleted });
  const diff = {
    push: push.map((c) => c.record.rev.id),
    pull: pull.map((c) => c.record.rev.id),
    skipped: [],
    changes: { push: push.map(describe), pull: pull.map(describe) }
  };
  for (const [destination, changes] of [[right, push], [left, pull]]) {
    if (destination.capabilities().readOnly) {
      diff.skipped.push(...changes.map((c) => c.record.rev.id));
      continue;
    }
    if (!dryRun) for (const c of changes) {
      signal?.throwIfAborted();
      await destination.apply(c);
      onProgress?.(c.record.rev.id);
    }
  }
  return diff;
}
export {
  chooseBackend,
  forgetThisComputer,
  mountStoragePicker,
  open,
  sync,
  ulid
};
