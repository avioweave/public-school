// Training packs. A pack is a folder with a pack.json manifest that names
// everything topic-specific: the site title and brand text, the colors, the
// course catalog, the course registry module, the art folder, the recorded
// voices and the credits. The engine (the page, the landing page, the
// catalog and the Progress view) reads all of that from the manifest, so the
// same engine runs any topic.
//
// packs/index.json lists the packs: { "default": "<id>", "packs": { "<id>": "<path to pack.json>" } }.
// The address picks one with ?pack=<id>; without it the default pack loads.
// Paths inside a manifest are relative to the manifest file.

export const PACK_ID = /^[a-z0-9][a-z0-9-]{0,39}$/;
export const REQUIRED = ['id', 'title', 'brand', 'tagline', 'catalog', 'courses', 'storage'];
const PATH_FIELDS = ['catalog', 'courses', 'art', 'voices'];
const CSS_VAR = /^--[a-z0-9-]{1,40}$/;
const CSS_VALUE = /^[#a-zA-Z0-9(),.%\s-]{1,60}$/;

/** The pack id asked for in the address (?pack=<id>), or the default. */
export function packIdFrom(search, registry) {
  const want = new URLSearchParams(search || '').get('pack');
  if (want && PACK_ID.test(want) && registry.packs && Object.hasOwn(registry.packs, want)) return want;
  return registry.default;
}

/** validatePack(manifest) -> list of problems (empty when it is fine). */
export function validatePack(m) {
  const errors = [];
  if (!m || typeof m !== 'object') return ['pack.json is not an object'];
  for (const k of REQUIRED) if (m[k] === undefined || m[k] === '') errors.push(`missing "${k}"`);
  if (m.id !== undefined && !PACK_ID.test(m.id)) errors.push('"id" must be lowercase letters, digits and dashes');
  if (m.brand && (typeof m.brand !== 'object' || !m.brand.name)) errors.push('"brand.name" is required');
  for (const k of PATH_FIELDS) {
    if (m[k] !== undefined && (typeof m[k] !== 'string' || /^[a-z]+:/i.test(m[k]))) errors.push(`"${k}" must be a relative path`);
  }
  if (m.storage && (!PACK_ID.test(m.storage.id || '') || !m.storage.format)) errors.push('"storage" needs an "id" (lowercase) and a "format"');
  for (const [k, v] of Object.entries(m.palette || {})) {
    if (!CSS_VAR.test(k) || !CSS_VALUE.test(String(v))) errors.push(`palette entry ${k} is not a CSS color variable`);
  }
  for (const c of m.credits || []) if (!c || !c.what || !c.who) errors.push('each credit needs "what" and "who"');
  if (m.about !== undefined && (!Array.isArray(m.about) || m.about.some((p) => typeof p !== 'string'))) errors.push('"about" is a list of paragraphs');
  return errors;
}

/** Resolve the manifest's relative paths against its own URL. */
export function resolvePack(manifest, manifestUrl) {
  const urls = {};
  for (const k of PATH_FIELDS) if (manifest[k]) urls[k] = new URL(manifest[k], manifestUrl).href;
  return { ...manifest, manifestUrl: String(manifestUrl), urls };
}

/** The palette as [name, value] pairs that are safe to set as CSS variables. */
export function paletteEntries(palette = {}) {
  return Object.entries(palette).filter(([k, v]) => CSS_VAR.test(k) && CSS_VALUE.test(String(v))).map(([k, v]) => [k, String(v)]);
}

/** The site name: the title, or brand name + product. */
export function siteName(pack) {
  return pack.title || [pack.brand?.name, pack.brand?.product].filter(Boolean).join(' ');
}

/** Page title for a sub page: "Progress · <site name>". */
export function pageTitle(pack, sub) {
  return sub ? `${sub} · ${siteName(pack)}` : siteName(pack);
}

/**
 * loadPack({search, base, fetchJson}) -> resolved manifest.
 * fetchJson(url) -> parsed JSON. base: the site root URL.
 */
export async function loadPack({ search = '', base, fetchJson }) {
  const registryUrl = new URL('packs/index.json', base);
  const registry = await fetchJson(registryUrl.href);
  const id = packIdFrom(search, registry);
  const manifestUrl = new URL(registry.packs[id], base);
  const manifest = await fetchJson(manifestUrl.href);
  const errors = validatePack(manifest);
  if (errors.length) throw new Error(`Pack "${id}" has problems: ${errors.join('; ')}`);
  if (manifest.id !== id) throw new Error(`Pack "${id}" says its id is "${manifest.id}"`);
  return { ...resolvePack(manifest, manifestUrl), isDefault: id === registry.default };
}
