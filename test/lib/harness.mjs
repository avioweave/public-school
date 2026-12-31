// Shared browser-test harness: one Chromium, many suites, each suite in its own
// browser contexts. Used by scripts/test.mjs (test:course, test:framework,
// test:all) and by every *.browser.mjs / *-browser.mjs file run on its own.
//
// A suite is a module whose default export is `suite(name, async (t) => {...})`.
// `t` gives the suite what it needs:
//   t.base         site URL ending in a slash (local server or the live Pages URL)
//   t.shots        screenshot directory ('' = no screenshots)
//   t.quick        true in the full run (npm run test:all): sample, don't sweep
//   t.exhaustive   true with --exhaustive: walk every item (slow, opt-in)
//   t.seed         run seed (sampling); printed so a failure can be replayed
//   t.check(name, ok, detail)   one assertion line ("ok   ..." / "FAIL ...")
//   t.log(text)    an info line
//   t.newContext(opts, { clock = true, mocks = false })   a browser context that
//                  is closed for you; with clock (default) idle waits are instant
//   t.newPage(opts, extra)      newContext + newPage; page.errors collects page errors
//   t.idle(page, ms)            "wait ms with no input" (runs the page clock forward)
//   t.pause(page)               stop the page clock (page.clock.runFor(ms) / page.clock.resume() after)
//   t.sleep(ms)    a real wait (keep these short)
//   t.browser      the shared Browser
// At the end of the file:  standalone(import.meta, thisSuite)  so that
// `node <file> <base-url> [shots]` still runs it on its own.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync, realpathSync, statSync, createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, extname, sep } from 'node:path';

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// ---------------------------------------------------------------- playwright
export function loadChromium() {
  const tries = [import.meta.url, join(REPO, 'package.json'),
    join(REPO, '..', 'anywhere-store', 'package.json'),
    join(process.env.HOME || '/', 'dev', 'anywhere-store', 'package.json')];
  for (const from of tries) {
    try { return createRequire(from)('playwright').chromium; } catch { /* next */ }
  }
  throw new Error('playwright not found: install it, set NODE_PATH, or keep ~/dev/anywhere-store/node_modules');
}

// ---------------------------------------------------------------- static server
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.opus': 'audio/ogg', '.ogg': 'audio/ogg', '.webm': 'audio/webm',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

/** Serve `root` on a free 127.0.0.1 port inside this process. Returns { base, close }. */
export function serve(root = REPO) {
  return new Promise((ok, fail) => {
    const server = createServer((req, res) => {
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = resolve(root, '.' + path);
      if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
      try {
        if (statSync(file).isDirectory()) {
          if (!path.endsWith('/')) { res.writeHead(301, { Location: path + '/' }); return res.end(); }
          file = join(file, 'index.html');
        }
        const size = statSync(file).size;
        res.writeHead(200, { 'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': size, 'Cache-Control': 'no-store' });
        if (req.method === 'HEAD') return res.end();
        createReadStream(file).pipe(res);
      } catch { res.writeHead(404); res.end('not found'); }
    });
    server.on('error', fail);
    server.listen(0, '127.0.0.1', () => ok({ base: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(() => r()); }) }));
  });
}

// ---------------------------------------------------------------- page helpers
// Silent Web Audio and a speech recognizer that hears nothing, so every answer mode can show.
export const MOCKS = `
(() => {
  class Param { constructor(v=0){ this.value=v; } setValueAtTime(){} linearRampToValueAtTime(){} exponentialRampToValueAtTime(){} }
  class Node { constructor(kind){ this.kind=kind; } connect(){} disconnect(){} }
  class FakeCtx {
    constructor(){ this.state='running'; this.sampleRate=48000; this.destination=new Node('destination'); }
    get currentTime(){ return performance.now()/1000; }
    resume(){ return Promise.resolve(); }
    createGain(){ const n=new Node('gain'); n.gain=new Param(1); return n; }
    createBiquadFilter(){ const n=new Node('biquad'); n.frequency=new Param(); n.Q=new Param(); n.type=''; return n; }
    createWaveShaper(){ return new Node('shaper'); }
    createBufferSource(){ const n=new Node('source'); n.start=()=>{}; n.stop=()=>{}; return n; }
    createBuffer(ch, len, rate){ const d=new Float32Array(len); return { duration: len/rate, getChannelData: () => d }; }
    decodeAudioData(buf){ return Promise.resolve({ duration: 0.25, bytes: buf.byteLength }); }
  }
  window.AudioContext = FakeCtx;
  window.webkitAudioContext = FakeCtx;
  if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
    class FakeRec { start(){} stop(){} abort(){} }
    window.SpeechRecognition = FakeRec;
    window.webkitSpeechRecognition = FakeRec;
  }
})();
`;

export const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
export const scrollSize = (page) => page.evaluate(() => ({ h: document.documentElement.scrollHeight, ih: innerHeight, w: document.documentElement.scrollWidth, iw: innerWidth }));

/** Seeded random numbers (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Mark every item of the selected course as met (no intro cards in the way). */
export const meetAll = (page, box = 2) => page.evaluate((box) => {
  const s = window.groundSchool.state;
  for (const item of s.course.items) {
    const c = { id: item.id, box, due: 0, seen: box + 1, right: box + 1, wrong: 0, lapses: 0, streak: box + 1, avgMs: 900, last: 0, introducedAt: 1 };
    s.cards[item.id] = c;
    s.allCards[`${s.course.id}:${item.id}`] = c;
  }
  return s.course.items.length;
}, box);

// test:all and test:framework: no WebGL, so the 3D airplane shows its plain-text fallback. Software GL
// in headless Chromium blocks the page for seconds per drawing on a busy machine. test:course keeps WebGL.
export const NO_WEBGL = `
(() => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
    return /^(webgl|webgl2|experimental-webgl)$/.test(kind) ? null : get.call(this, kind, ...rest);
  };
})();
`;

// Records each graded prompt's result the moment it renders (a MutationObserver runs before
// any timer, so the page's auto-advance cannot replace it first). Installed in every context.
export const RESULT_RECORDER = `
(() => {
  const rec = window.__results = {};
  const watch = () => new MutationObserver(() => {
    const s = window.groundSchool && window.groundSchool.state;
    if (!s || !s.answered || rec[s.serial]) return;
    rec[s.serial] = { text: document.getElementById('prompt-text')?.textContent || '', feedback: document.getElementById('feedback')?.textContent || '' };
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true });
  if (document.documentElement) watch(); else document.addEventListener('DOMContentLoaded', watch);
})();
`;

/**
 * The result of the answer to prompt `serial` (state.serial when it was asked): waits until it
 * is graded and returns what the page showed then, even if the page has already moved on.
 * { ok, right, learning, text, feedback }.
 */
export async function answeredResult(page, timeout = 3000, serial) {
  const h = await page.waitForFunction((serial) => {
    const s = window.groundSchool.state, rec = window.__results || {};
    const n = serial ?? s.serial;
    let r = rec[n] || null;
    if (!r && s.answered && s.serial === n) r = { text: document.getElementById('prompt-text').textContent, feedback: document.getElementById('feedback').textContent };
    return r && { ...r, right: /✓/.test(r.text), learning: /learning/.test(r.feedback) };
  }, serial, { timeout }).catch(() => null);
  const v = h ? await h.jsonValue() : null;
  return v ? { ok: true, ...v } : { ok: false, right: false, learning: false, text: '', feedback: '' };
}

/**
 * Wait until the app has booted (window.groundSchool exists and is ready). On a starved machine a
 * module request can stall; then the page is reloaded once and the stalled URLs are reported.
 */
export async function appReady(page) {
  for (let attempt = 0; ; attempt++) {
    try {
      await page.waitForFunction(() => window.groundSchool && window.groundSchool.ready, null, { timeout: 25000 });
      await page.evaluate(() => window.groundSchool.ready);
      return;
    } catch (e) {
      const pending = [...(page.context().__pending || [])].map((u) => u.replace(/^https?:\/\/[^/]+\//, '')).slice(0, 5);
      if (attempt >= 1) throw new Error(`app did not boot (pending requests: ${pending.join(', ') || 'none'}): ${e.message.split('\n')[0]}`);
      page.__bootRetries = (page.__bootRetries || 0) + 1;
      console.error(`appReady: reloading after a stalled boot (pending: ${pending.join(', ') || 'none'})`);
      await page.reload();
    }
  }
}

/**
 * Open a course in the loaded page through its route (#<id>), the way the home page does.
 * Never through the #course picker: the course view may not have one.
 */
export async function selectCourse(page, cid) {
  await page.evaluate((c) => { if (decodeURIComponent(location.hash.slice(1)) !== c) location.hash = '#' + encodeURIComponent(c); }, cid);
  await page.waitForFunction((c) => window.groundSchool.state.course.id === c && window.groundSchool.state.view !== 'landing', cid, { timeout: 10000 });
}

/** Registered course ids (the dev example is left out), read from the registry, not the page. */
export async function registeredCourses() {
  const { COURSES } = await import(new URL('../../src/courses/index.js', import.meta.url).href);
  return COURSES.map((c) => c.id);
}

/** Open the page (course view) and pick a course. */
export async function openCourse(page, base, cid, seed = 11, extra = '') {
  await page.goto(`${base}?seed=${seed}${extra}`);
  await appReady(page);
  if (cid) await selectCourse(page, cid);
}

// ---------------------------------------------------------------- suites
export function suite(name, fn, meta = {}) {
  const s = async (t) => fn(t);
  s.suiteName = name;
  Object.assign(s, meta);
  return s;
}

/**
 * Run one suite with a shared browser. Returns { name, passed, failed, ms, lines }.
 * Never throws: an exception becomes a FAIL line.
 */
export async function runSuite(s, { browser, base, shots = '', quick = false, exhaustive = false, seed = 1, name = s.suiteName, echo = false, args = [], noWebgl = false }) {
  const lines = [];
  const out = (l) => { lines.push(l); if (echo) console.log(l); };
  let passed = 0, failed = 0;
  const contexts = [];
  if (shots) mkdirSync(shots, { recursive: true });
  const t = {
    browser, base, shots, quick, exhaustive, seed, args, name,
    check(n, c, x = '') { if (c) { passed++; out('ok   ' + n); } else { failed++; out('FAIL ' + n + (x ? ' :: ' + x : '')); } },
    log(l) { out('     ' + l); },
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    async newContext(opts = {}, { clock = true, mocks = false } = {}) {
      // Reduced motion by default: the 3D airplane then draws still frames instead of a software-GL
      // animation loop that starves a busy machine. Pass { reducedMotion: 'no-preference' } to test motion.
      const { webgl, ...ctxOpts } = opts;
      const ctx = await browser.newContext({ deviceScaleFactor: 1, reducedMotion: 'reduce', ...ctxOpts });
      contexts.push(ctx);
      await ctx.addInitScript(RESULT_RECORDER);
      if (noWebgl && !opts.webgl) await ctx.addInitScript(NO_WEBGL);
      const pending = ctx.__pending = new Set();
      ctx.on('request', (r) => pending.add(r.url()));
      ctx.on('requestfinished', (r) => pending.delete(r.url()));
      ctx.on('requestfailed', (r) => pending.delete(r.url()));
      if (mocks) await ctx.addInitScript(MOCKS);
      if (clock) { await ctx.clock.install(); ctx.__clock = true; }
      return ctx;
    },
    async newPage(opts = {}, extra = {}) {
      const ctx = await t.newContext(opts, extra);
      const page = await ctx.newPage();
      page.errors = [];
      page.on('pageerror', (e) => page.errors.push(e.message));
      return page;
    },
    /** Pause the page clock (time stops until t.resume or page.clock.resume). */
    async pause(page) {
      let err;
      for (const ahead of [50, 300, 1000, 3000]) {
        const now = await page.evaluate(() => Date.now());
        try { await page.clock.pauseAt(now + ahead); return; } catch (e) { err = e; } // the page clock moved on meanwhile
      }
      throw err;
    },
    async idle(page, ms) {
      if (!page.context().__clock) return t.sleep(ms);
      // Pause the page clock, run every timer due in the next ms in order (timers armed by
      // earlier ones too: replay, then hint), then let time flow again. No drift under load.
      await t.pause(page);
      await page.clock.runFor(ms);
      await page.clock.resume();
      await frames(page).catch(() => {});
    }
  };
  const t0 = Date.now();
  try {
    await s(t);
  } catch (e) {
    failed++; out(`FAIL ${name}: ${String(e && e.stack || e).split('\n').slice(0, 4).join(' | ')}`);
  } finally {
    for (const c of contexts) await c.close().catch(() => {});
  }
  const ms = Date.now() - t0;
  return { name, passed, failed, ms, lines };
}

/** `node <file> <base-url> [shots] [args...] [--quick] [--exhaustive] [--seed N]` runs the suite alone. */
export async function standalone(meta, s) {
  if (!process.argv[1] || realpathSync(process.argv[1]) !== realpathSync(fileURLToPath(meta.url))) return;
  const flags = new Set(process.argv.slice(2).filter((a) => a.startsWith('--')));
  const seedArg = process.argv.indexOf('--seed');
  const seed = seedArg > 0 ? Number(process.argv[seedArg + 1]) : Math.floor(Math.random() * 1e6);
  const positional = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--seed');
  let [base, shots = '', ...args] = positional;
  let server = null;
  if (!base || base === 'local') { server = await serve(); base = server.base; }
  const browser = await loadChromium().launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let r;
  try {
    r = await runSuite(s, { browser, base, shots, quick: flags.has('--quick'), exhaustive: flags.has('--exhaustive'), seed, echo: true, args });
  } finally {
    await browser.close();
    if (server) await server.close();
  }
  console.log(`\n${r.passed} passed, ${r.failed} failed (${(r.ms / 1000).toFixed(1)} s, seed ${seed})`);
  process.exit(r.failed ? 1 : 0);
}
