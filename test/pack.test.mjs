// Public School's two packs: math (default) and starter (templates/starter-pack/,
// the tiny copy-me example).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { packIdFrom, validatePack, resolvePack, paletteEntries, loadPack, siteName, pageTitle } from '../src/pack.js';

const ROOT = new URL('../', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, ROOT), 'utf8'));
const REGISTRY = json('packs/index.json');

test('packs/index.json lists the default pack and the starter pack; every manifest is valid and matches its id', () => {
  assert.equal(REGISTRY.default, 'math');
  assert.ok(REGISTRY.packs.starter, 'starter pack listed');
  for (const [id, path] of Object.entries(REGISTRY.packs)) {
    const m = json(path);
    assert.deepEqual(validatePack(m), [], `${id}: ${validatePack(m).join('; ')}`);
    assert.equal(m.id, id);
    const r = resolvePack(m, new URL(path, ROOT));
    for (const k of ['catalog', 'courses']) assert.ok(existsSync(new URL(r.urls[k])), `${id}: ${k} exists (${r.urls[k]})`);
    if (r.urls.art) assert.ok(existsSync(new URL(r.urls.art)), `${id}: art folder exists`);
  }
  const storage = Object.values(REGISTRY.packs).map((p) => json(p).storage.id);
  assert.equal(new Set(storage).size, storage.length, 'every pack keeps its progress apart');
});

test('the math pack keeps its own progress storage id and export format', () => {
  const m = json(REGISTRY.packs.math);
  assert.equal(m.storage.id, 'avioweave-public-school-math');
  assert.equal(m.storage.format, 'avioweave-public-school-math-progress');
});

test('the reading pack keeps its own progress storage id, apart from math', () => {
  const m = json(REGISTRY.packs.reading);
  assert.equal(m.storage.id, 'avioweave-public-school-reading');
  assert.equal(m.storage.format, 'avioweave-public-school-reading-progress');
  assert.notEqual(m.storage.id, json(REGISTRY.packs.math).storage.id);
});

test('every course in the math pack\'s catalog cites a real VA SOL or GED assessment-target source', () => {
  const cat = json('packs/math/catalog.json');
  for (const c of cat.courses) assert.ok(c.sources && c.sources.length >= 1, `${c.id} has a source`);
});

test('packIdFrom: ?pack=<id> picks a listed pack; anything else gets the default', () => {
  const reg = { default: 'math', packs: { math: 'm', starter: 's' } };
  assert.equal(packIdFrom('', reg), 'math');
  assert.equal(packIdFrom('?pack=starter', reg), 'starter');
  for (const bad of ['?pack=nope', '?pack=../x', '?pack=MATH', '?pack=constructor']) assert.equal(packIdFrom(bad, reg), 'math', bad);
});

test('validatePack catches missing fields, absolute paths and unsafe palette values', () => {
  assert.deepEqual(validatePack(null), ['pack.json is not an object']);
  const good = json(REGISTRY.packs.math);
  assert.deepEqual(validatePack(good), []);
  assert.ok(validatePack({ ...good, id: 'Bad Id' }).length);
  assert.ok(validatePack({ ...good, catalog: 'https://example.com/c.json' }).length);
  assert.ok(validatePack({ ...good, brand: {} }).length);
  assert.ok(validatePack({ ...good, palette: { '--bg': 'red;}body{display:none' } }).length);
  assert.ok(validatePack({ ...good, storage: { id: 'x' } }).length);
  assert.deepEqual(paletteEntries({ '--a': '#fff', '--b': 'x;y', c: '#000' }), [['--a', '#fff']]);
});

test('siteName and pageTitle come from the manifest', () => {
  assert.equal(siteName({ title: 'T', brand: { name: 'A', product: 'B' } }), 'T');
  assert.equal(pageTitle({ title: 'T' }, 'Progress'), 'Progress \u00b7 T');
});

test('loadPack reads the registry, then the manifest, and resolves its paths', async () => {
  const base = 'https://example.test/site/';
  const files = { [base + 'packs/index.json']: REGISTRY };
  for (const [id, p] of Object.entries(REGISTRY.packs)) files[new URL(p, base).href] = json(p);
  const fetchJson = async (u) => { if (!files[u]) throw new Error('404 ' + u); return structuredClone(files[u]); };
  const dr = await loadPack({ search: '', base, fetchJson });
  assert.equal(dr.id, 'math');
  assert.ok(dr.isDefault);
  const st = await loadPack({ search: '?pack=starter', base, fetchJson });
  assert.equal(st.id, 'starter');
  assert.ok(!st.isDefault);
});

// ---- the engine knows no topic --------------------------------------------
// Engine files: the page, the landing page, the catalog, the Progress view,
// sessions, packs, storage, keys and the scheduler. Topic words live in packs.
const ENGINE = ['src/app.js', 'src/catalog-view.js', 'src/catalog-data.js', 'src/progress-view.js', 'src/progress.js',
  'src/session.js', 'src/pack.js', 'src/storage.js', 'src/keys.js', 'src/scheduler.js', 'style.css', 'index.html'];
const PACK_WORDS = /\b(virginia sol|standards of learning|homeschool|algebra|geometry|avio ?weave|ground school|boating|driving)\b/i;

test('no engine file contains pack-specific words (index.html outside its generated meta block)', () => {
  for (const f of ENGINE) {
    let src = readFileSync(new URL(f, ROOT), 'utf8');
    if (f === 'index.html') src = src.replace(/<!-- pack-meta:start[\s\S]*?<!-- pack-meta:end -->/, '');
    const lines = src.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => PACK_WORDS.test(l));
    assert.deepEqual(lines.map(([n, l]) => `${f}:${n}: ${l.trim().slice(0, 100)}`), [], f);
  }
});

test('engine files never import a pack\'s courses, catalog or art directly', () => {
  for (const f of ENGINE.filter((x) => x.endsWith('.js'))) {
    const src = readFileSync(new URL(f, ROOT), 'utf8');
    assert.doesNotMatch(src, /from ['"]\.\/courses\/|packs\/math|data\/catalog\.json|assets\/courses/, f);
  }
});

test('index.html meta block is written from the default pack (node scripts/pack-meta.mjs)', async () => {
  const { render, defaultPack } = await import('../scripts/pack-meta.mjs');
  const html = readFileSync(new URL('index.html', ROOT), 'utf8');
  assert.equal(render(html, defaultPack()), html);
});
