// The page: wires the course, scheduler, player and storage to the UI.
// Topic-free: the training pack (packs/index.json -> pack.json) names the
// site title, brand, colors, catalog, course registry, art and voices.
import { setCatalog, catalog, landingSections, text } from './catalog-data.js';
import { catalogRoute, renderCatalog, renderNotes } from './catalog-view.js';
import { progressRoute, renderProgress, progressBar, makeProgressFor, PROGRESS_HASH } from './progress-view.js';
import { loadPack, paletteEntries, siteName, pageTitle } from './pack.js';
import { ROUND_SIZES, roundSize, roundLabel, newRound, noteIntro, noteAnswer, noteMilestones, roundDone, roundSummary,
  caughtUp, comeBackText, milestones } from './session.js';
import { courseProgress } from './progress.js';
import { score } from './scorer.js';
import { review, newCard, settingsForDifficulty, BOXES, introduce, learn } from './scheduler.js';
import { ClipPlayer, browserVoices, speakWithBrowser, playTick } from './audio.js';
import { openProgressStore, exportProgress, parseImport } from './storage.js';
import { keyAction } from './keys.js';
import { toolByName } from './tools/index.js';
import { showsFigure, withoutFigure, figureHtml } from './figures.js';
import { makeRng, nextPrompt, makeChoices, courseMastery, tokensToText, unlockedLevels } from './drill.js';
import { open as openAnywhere } from '../vendor/anywhere-store/anywhere-store.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const rng = makeRng(params.has('seed') ? Number(params.get('seed')) : Date.now());

// Site-wide subject switcher: a small pill per real pack (packs/index.json,
// minus the "starter" template), shown on every landing/catalog/notes/progress
// page. Purely a navigation affordance on top of the existing ?pack=<id>
// mechanism -- it never touches per-pack routing or state.
const SUBJECT_LABELS = { math: 'Math', reading: 'Reading', science: 'Science', history: 'History', electives: 'Electives' };
const SUBJECT_ORDER = ['math', 'reading', 'science', 'history', 'electives'];
let SUBJECT_PACKS = null;

// The test hook exists before the pack loads, so tests can await ready.
let readyDone, readyFail;
window.groundSchool = { ready: new Promise((res, rej) => { readyDone = res; readyFail = rej; }) };
window.groundSchool.ready.catch(() => {});

// ---------------------------------------------------------------- the pack
const ROOT = new URL('../', import.meta.url);
async function fetchJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}
// A URL inside the site as a path relative to the page (index.html sits at the root).
const relPath = (url) => (String(url).startsWith(ROOT.href) ? String(url).slice(ROOT.href.length) : String(url));
let pack, VERSION, registry;
try {
  [pack, VERSION] = await Promise.all([
    loadPack({ search: location.search, base: ROOT.href, fetchJson }),
    fetchJson(new URL('package.json', ROOT)).then((p) => p.version).catch(() => '')
  ]);
  registry = await import(pack.urls.courses);
  setCatalog(await fetchJson(pack.urls.catalog), { art: relPath(pack.urls.art || new URL('art/', pack.manifestUrl)) });
} catch (err) {
  document.body.classList.remove('landing');
  document.body.prepend(Object.assign(document.createElement('p'), { className: 'pack-error', textContent: 'This training pack could not load: ' + err.message }));
  readyFail(err);
  throw err;
}
const COURSES = registry.COURSES;
const DEV_COURSES = registry.DEV_COURSES || [];
const SITE = siteName(pack);
function courseById(id) {
  return COURSES.find((c) => c.id === id) || DEV_COURSES.find((c) => c.id === id) || COURSES[0];
}
// Rounds and "All caught up" are on for learners. Browser tests load ?seed=N
// and answer long runs of prompts, so there they are off unless ?breaks is added.
const BREAKS = !params.has('seed') || params.has('breaks');

const DEFAULT_SETTINGS = {
  course: COURSES[0].id, mode: 'listen-type', level: 'auto', voice: 'mixed', speed: 'auto',
  staticMode: 'auto', staticLevel: 0, readDir: 'word', timed: false, best: 0,
  round: 20, completed: {}
};

const state = {
  course: courseById(DEFAULT_SETTINGS.course),
  settings: { ...DEFAULT_SETTINGS },
  allCards: {},
  cards: {},
  prompt: null,
  choices: null,
  answered: false,
  shownAt: 0,
  heardAt: 0,
  streak: 0,
  voiceForPrompt: null,
  store: null,
  playing: false,
  serial: 0,
  autoTimer: null,
  flow: 'quick',     // quick | choose | typed | speak, set per prompt
  started: false,    // one Start per page load unlocks audio
  paused: false,
  plays: [],         // {serial, kind, tokens} for every play (test hook)
  timers: [],        // intro and no-answer timers for the current prompt
  revealed: false,   // the answer was shown before the learner pressed a key
  view: 'drill',
  pendingSaves: 0,
  pausedByView: false,
  round: newRound(),  // this round's answers (src/session.js)
  extra: false,       // "Extra practice anyway" after All caught up, for this visit to the course
  roundCard: null,    // 'break' | 'caught-up' while the round card shows
  breaks: BREAKS
};

// How long feedback stays before the next prompt (milliseconds).
export const ADVANCE_MS = {
  quick: { ok: 150, bad: 700 },
  choose: { ok: 500, bad: 1500 },
  typed: { ok: 900, bad: 3000 },
  speak: { ok: 900, bad: 3000 }
};
// Default (untimed): a question waits for a key as long as it takes.
export const NUDGE_REPLAY_MS = 6000;  // silence this long: say the word once more
export const NUDGE_HINT_MS = 12000;   // silence this long: "Press ? for the answer"
// Timed practice (a setting, off by default):
export const HINT_AFTER_MS = 6000;    // silence this long after the audio: show the answer
export const GIVE_UP_MS = 4000;       // this long after the answer is shown: time's up (never on a first test)
// Picture courses: reading a gauge takes longer than hearing a letter. Used
// only with Timed practice; untimed questions wait (with nudges).
export const VISUAL_TIMES = {
  key: { hint: 6000, giveUp: 10000, ok: 300, bad: 1800 },
  keys: { hint: 6000, giveUp: 10000, ok: 450, bad: 2400 },
  choose: { hint: 8000, giveUp: 12000, ok: 500, bad: 2800 },
  typed: { hint: 9000, giveUp: 14000, ok: 500, bad: 2600 },
  interactive: { hint: 15000, giveUp: 25000, ok: 700, bad: 3000 }
};
const CHORD_MS = 300; // arrow keys pressed within this time count as one answer (up + left)

const player = new ClipPlayer({ base: pack.urls.voices ? relPath(pack.urls.voices) : './audio/' });
const SpeechRec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
// Touch screens have no keys to press: quick answers go through a one-letter box.
const TOUCH = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
const isVisual = () => state.course.kind === 'visual';

// ---------------------------------------------------------------- setup

async function init() {
  applyPack();
  SUBJECT_PACKS = await fetchJson(new URL('packs/index.json', ROOT)).catch(() => null);
  renderSubjectSwitcher();
  $('version').textContent = VERSION ? 'v' + VERSION : '';
  for (const c of COURSES) $('course').add(new Option(c.title, c.id));
  if (params.has('dev')) for (const c of DEV_COURSES) $('course').add(new Option(c.title, c.id));
  const soon = catalog(COURSES).filter((c) => !c.released);
  if (soon.length > 1) $('future').textContent = `${soon.length} more courses, from ${soon[0].title.toLowerCase()} to ${soon.at(-1).title.toLowerCase()}`;
  else if (soon.length === 1) $('future').textContent = soon[0].title.toLowerCase();
  else $('future-note').hidden = true;
  for (const n of ROUND_SIZES) $('round').add(new Option(n ? String(n) : 'No limit', String(n)));

  state.store = await openProgressStore({ open: openAnywhere, storage: safeLocalStorage(), appId: pack.storage.id });
  const saved = await state.store.loadAll();
  state.allCards = saved.cards || {};
  state.settings = { ...DEFAULT_SETTINGS, ...(saved.settings || {}) };
  state.settings.completed = { ...(state.settings.completed || {}) };
  $('store-note').textContent = storeNote(state.store.kind);

  if (pack.urls.voices) {
    try {
      await player.load();
    } catch {
      $('prompt-hint').textContent = 'The recorded voices could not load. Choose a browser voice instead.';
    }
  }
  if (!SpeechRec) {
    $('speak-mode').hidden = true;
    $('speak-unsupported').hidden = false;
    if (state.settings.mode === 'speak') state.settings.mode = 'listen-type';
  } else {
    $('speak-unsupported').remove();
  }
  fillVoices();
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.addEventListener?.('voiceschanged', fillVoices);
  const routed = courseFromHash();
  selectCourse(routed ? routed.id : state.settings.course);
  applySettingsToControls();
  wire();
  newPrompt();
  renderLanding();
  // The landing page comes first. A course link (#vor) opens that course,
  // #/catalog the Course catalog and #/catalog/<id> a notes page; browser
  // tests load ?seed=N and start in the course view.
  const page = catalogRoute(location.hash);
  if (page) showPage(page);
  else if (progressRoute(location.hash)) showProgress();
  else showView(routed || params.has('seed') ? 'drill' : 'landing');
}

// Everything topic-specific on the page comes from the pack manifest.
function applyPack() {
  for (const [k, v] of paletteEntries(pack.palette)) document.documentElement.style.setProperty(k, v);
  document.documentElement.dataset.pack = pack.id;
  const brand = (node) => {
    node.textContent = '';
    const name = pack.brand.name, accent = pack.brand.accent;
    const i = accent ? name.indexOf(accent) : -1;
    if (i >= 0) {
      const span = document.createElement('span');
      span.className = 'brand-accent';
      span.textContent = accent;
      node.append(name.slice(0, i), span, name.slice(i + accent.length));
    } else node.append(name);
    return node;
  };
  brand($('landing-title'));
  if (pack.brand.product) $('landing-title').append(' ' + pack.brand.product);
  const home = $('home-link');
  home.textContent = pack.brand.name + ' ';
  const prod = document.createElement('span');
  prod.textContent = pack.brand.product || '';
  home.append(prod);
  $('landing-intro').textContent = pack.tagline;
  $('site-name').textContent = SITE;
  document.title = SITE;
  const about = $('pack-about');
  about.innerHTML = '';
  for (const para of pack.about || []) {
    const p = document.createElement('p');
    p.textContent = para;
    about.append(p);
  }
  const credits = $('credits');
  credits.innerHTML = '';
  for (const c of pack.credits || []) {
    const li = document.createElement('li');
    const what = document.createElement('b');
    what.textContent = c.what;
    li.append(what, ': ');
    if (c.url) {
      const a = document.createElement('a');
      a.href = c.url; a.rel = 'noreferrer'; a.target = '_blank'; a.textContent = c.who;
      li.append(a);
    } else li.append(c.who);
    if (c.license) li.append(` (${c.license})`);
    credits.append(li);
  }
  if (!credits.childElementCount) credits.previousElementSibling.hidden = true;
  if (pack.docs) $('build-own-link').href = pack.docs;
}

// The other packs' ?pack=<id> link preserves the current route where that
// still makes sense (catalog -> that pack's catalog, progress -> that pack's
// progress); a single idea's notes page or a course group have no match in
// another pack, so those fall back to that pack's landing page.
function subjectHref(id) {
  const hash = location.hash || '';
  const cat = catalogRoute(hash);
  let route = '';
  if (cat) route = cat.view === 'notes' ? '' : '#/catalog';
  else if (progressRoute(hash)) route = '#/progress';
  return `?pack=${encodeURIComponent(id)}${route}`;
}

function renderSubjectSwitcher() {
  const wrap = $('subject-switcher');
  if (!wrap || !SUBJECT_PACKS || !SUBJECT_PACKS.packs) return;
  wrap.innerHTML = '';
  const ids = SUBJECT_ORDER.filter((id) => Object.hasOwn(SUBJECT_PACKS.packs, id));
  if (!ids.length) return;
  wrap.setAttribute('role', 'tablist');
  for (const id of ids) {
    const active = id === pack.id;
    const a = document.createElement('a');
    a.className = 'subj-pill' + (active ? ' active' : '');
    a.href = subjectHref(id);
    a.textContent = SUBJECT_LABELS[id];
    a.dataset.subject = id;
    a.setAttribute('role', 'tab');
    a.setAttribute('aria-selected', String(active));
    if (active) a.setAttribute('aria-current', 'page');
    wrap.append(a);
  }
}

// ---------------------------------------------------------------- course catalog

let catalogFilter = 'all';
let catalogGroup = null;
let catalogScroll = 0;
const PAGE_VIEWS = ['landing', 'catalog', 'notes', 'progress'];

const progressFor = () => makeProgressFor(COURSES, state.allCards, state.settings.completed);

function drawCatalog() {
  renderCatalog($('catalog-view'), COURSES, { filter: catalogFilter, group: catalogGroup, progressFor: progressFor(), onFilter: (f) => {
    catalogFilter = f;
    drawCatalog();
    $('catalog-view').querySelector(`[data-filter="${f}"]`)?.focus({ preventScroll: true });
  } });
}

// The catalog (#/catalog), one group (#/catalog/group/<slug>) or one idea's
// notes page (#/catalog/<id>). The status filter carries across groups.
function showPage(page) {
  if (state.view === 'catalog' && !catalogGroup) catalogScroll = scrollY;
  if (page.view === 'catalog' || page.view === 'group') {
    const wasGroup = catalogGroup;
    catalogGroup = page.view === 'group' ? page.slug : null;
    drawCatalog();
    showView('catalog');
    scrollTo(0, catalogGroup ? (wasGroup === catalogGroup ? scrollY : 0) : catalogScroll);
    document.title = pageTitle(pack, $('catalog-title').textContent);
  } else {
    const idea = renderNotes($('notes-view'), page.id, COURSES);
    showView('notes');
    scrollTo(0, 0);
    document.title = pageTitle(pack, idea ? idea.title : 'Not found');
  }
}

// #/progress: overall, Next up, paths and every course.
function showProgress() {
  const result = renderProgress($('progress-view'), { courses: COURSES, allCards: state.allCards, completed: state.settings.completed });
  showView('progress');
  scrollTo(0, 0);
  document.title = pageTitle(pack, 'Your progress');
  return result;
}

// ---------------------------------------------------------------- landing page

function courseFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return null;
  return COURSES.find((c) => c.id === id) || (params.has('dev') ? DEV_COURSES.find((c) => c.id === id) : null) || null;
}

// One card per curriculum row (the pack's catalog), by group: released courses
// open and show a slim progress bar with their stage; planned ones are gray "Coming soon" cards.
function renderLanding() {
  const wrap = $('course-cards');
  wrap.innerHTML = '';
  landingProgress = progressFor();
  const { groups, considering } = landingSections(COURSES);
  for (const g of groups) {
    const sec = document.createElement('section');
    sec.className = 'home-group';
    sec.dataset.group = g.slug;
    const h = document.createElement('h2');
    h.className = 'home-group-title';
    const a = document.createElement('a');
    a.href = '#/catalog/group/' + encodeURIComponent(g.slug);
    a.textContent = g.title;
    h.append(a);
    const list = document.createElement('ul');
    list.className = 'course-cards';
    list.setAttribute('aria-label', g.title);
    for (const c of g.cards) list.append(landingCard(c));
    sec.append(h, list);
    wrap.append(sec);
  }
  renderConsidering(considering);
}

// Every idea being considered, by category: small lazy thumbnails, title, one line, notes link.
function renderConsidering(groups) {
  const box = $('considering-list');
  box.innerHTML = '';
  for (const g of groups) {
    const sec = document.createElement('section');
    sec.className = 'idea-group' + (g.fiction ? ' bonus' : '');
    sec.dataset.group = g.slug;
    const h = document.createElement('h3');
    const a = document.createElement('a');
    a.href = '#/catalog/group/' + encodeURIComponent(g.slug);
    a.textContent = g.title;
    h.append(a);
    sec.append(h);
    if (g.fiction) {
      const note = document.createElement('p');
      note.className = 'idea-fiction';
      note.textContent = text('consideringFiction');
      sec.append(note);
    }
    const ul = document.createElement('ul');
    ul.className = 'idea-list';
    for (const i of g.ideas) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'idea-row';
      link.href = '#/catalog/' + encodeURIComponent(i.id);
      link.dataset.course = i.id;
      if (i.art) {
        const img = document.createElement('img');
        img.src = i.art.src;
        img.width = 160;
        img.height = 80;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.className = 'idea-thumb';
        link.append(img);
      } else {
        const ph = document.createElement('span');
        ph.className = 'idea-thumb cat-ph';
        ph.setAttribute('aria-hidden', 'true');
        link.append(ph);
      }
      const text = document.createElement('span');
      text.className = 'idea-text';
      const t = document.createElement('b');
      t.textContent = i.title;
      const sum = document.createElement('span');
      sum.textContent = i.summary;
      text.append(t, sum);
      link.append(text);
      li.append(link);
      ul.append(li);
    }
    sec.append(ul);
    box.append(sec);
  }
}

let landingProgress = () => null;

function landingCard(c) {
  const li = document.createElement('li');
  const card = document.createElement(c.released ? 'a' : 'div');
  card.className = 'course-card' + (c.released ? '' : ' planned');
  card.dataset.course = c.id;
  if (c.released) card.href = '#' + encodeURIComponent(c.id);
  else { card.setAttribute('role', 'link'); card.setAttribute('aria-disabled', 'true'); }
  if (c.art) {
    const img = document.createElement('img');
    img.src = c.art.src;
    img.srcset = c.art.srcset;
    img.sizes = '(max-width: 580px) calc(100vw - 32px), (max-width: 920px) calc(50vw - 30px), 480px';
    img.width = c.art.width;
    img.height = c.art.height;
    img.alt = '';
    img.decoding = 'async';
    img.className = 'cc-art';
    card.append(img);
  } else {
    const ph = document.createElement('div');
    ph.className = 'cc-art cc-placeholder';
    ph.setAttribute('aria-hidden', 'true');
    ph.textContent = c.number;
    card.append(ph);
  }
  const body = document.createElement('div');
  body.className = 'cc-body';
  const h = document.createElement('h3');
  h.textContent = c.title;
  const p = document.createElement('p');
  p.className = 'cc-line';
  p.textContent = c.line;
  const grp = document.createElement('p');
  grp.className = 'cc-group';
  grp.textContent = c.group;
  const status = document.createElement('p');
  status.className = 'cc-status';
  if (c.released) status.append(progressBar(landingProgress(c.id), { slim: true, label: c.title }));
  else status.textContent = 'Coming soon';
  body.append(grp, h, p, status);
  card.append(body);
  li.append(card);
  return li;
}

function onHashChange() {
  const page = catalogRoute(location.hash);
  if (page) { showPage(page); return; }
  if (state.view === 'catalog' && !catalogGroup) catalogScroll = scrollY;
  if (progressRoute(location.hash)) { showProgress(); return; }
  document.title = SITE;
  const course = courseFromHash();
  if (!course) { showView('landing'); return; }
  const fromPage = PAGE_VIEWS.includes(state.view);
  if (course !== state.course) {
    state.pausedByView = false;
    selectCourse(course.id);
    saveSettings();
    newPrompt();
  } else if (fromPage && state.roundCard) {
    // Back to a course after "Done for now": a fresh round.
    state.extra = false;
    state.round = newRound();
    newPrompt();
  }
  showView('drill');
  $('play').focus({ preventScroll: true });
}

function safeLocalStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

function storeNote(kind) {
  if (kind === 'IndexedDB') return 'Progress is saved in this browser.';
  if (kind === 'localStorage') return 'Progress is saved in this browser (local storage).';
  return 'This browser will not keep progress after you close the page. Use Export to keep a copy.';
}

function selectCourse(id) {
  state.course = courseById(id);
  if (DEV_COURSES.includes(state.course) && !params.has('dev')) state.course = COURSES[0];
  state.settings.course = state.course.id;
  $('course').value = state.course.id;
  state.cards = {};
  const prefix = state.course.id + ':';
  for (const [k, c] of Object.entries(state.allCards)) if (k.startsWith(prefix)) state.cards[k.slice(prefix.length)] = c;
  const lv = $('level');
  lv.innerHTML = '';
  lv.add(new Option('Auto (adapts)', 'auto'));
  for (const l of state.course.levels) lv.add(new Option(l.title, l.id));
  $('sources').innerHTML = '';
  for (const s of state.course.sources) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = s.url; a.textContent = s.title; a.rel = 'noreferrer'; a.target = '_blank';
    li.append(a);
    $('sources').append(li);
  }
  document.body.classList.toggle('visual', isVisual());
  $('gauge-area').hidden = !isVisual();
  $('keys-line').textContent = state.course.keysLine || (isVisual()
    ? 'Answer with the keys shown · Enter: check typed answers and tools · ?: show the answer · Esc: pause'
    : 'Type the letter you hear · Space: replay · ?: show the answer · Esc: pause · Enter: check long answers');
  document.querySelector('.grid-hint').hidden = isVisual();
  $('speak-note').textContent = state.course.speakNote || 'Say it out loud, then check what was heard.';
  // A new course (or the same one picked again): a fresh round.
  state.round = newRound();
  state.extra = false;
  hideRoundCard();
  renderGrid();
  renderHelp();
}

function fillVoices() {
  const sel = $('voice');
  const keep = state.settings.voice;
  sel.innerHTML = '';
  const rec = document.createElement('optgroup');
  rec.label = 'Recorded voices';
  rec.append(new Option('Mixed voices', 'mixed'));
  for (const v of player.manifest?.voices || []) rec.append(new Option(v.label, v.id));
  sel.append(rec);
  const bv = browserVoices();
  if (bv.length) {
    const g = document.createElement('optgroup');
    g.label = 'Browser voices (no static)';
    for (const v of bv) g.append(new Option(`${v.name} (${v.lang})`, 'browser:' + v.name));
    sel.append(g);
  }
  sel.value = keep;
  if (sel.value !== keep) sel.value = 'mixed';
}

function applySettingsToControls() {
  const s = state.settings;
  $('level').value = s.level;
  if ($('level').value !== s.level) $('level').value = 'auto';
  $('voice').value = s.voice;
  $('speed').value = s.speed;
  $('static-mode').value = s.staticMode;
  $('static').value = Math.round(s.staticLevel * 100);
  $('read-dir').value = s.readDir;
  $('timed').checked = !!s.timed;
  $('round').value = String(roundSize(s.round));
  $('best').textContent = s.best || 0;
  setMode(s.mode, false);
  updateStaticControls();
}

// ---------------------------------------------------------------- events

function wire() {
  $('course').addEventListener('change', (e) => {
    selectCourse(e.target.value); saveSettings(); newPrompt();
    history.replaceState(null, '', '#' + encodeURIComponent(state.course.id));
  });
  window.addEventListener('hashchange', onHashChange);
  $('modes').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mode]');
    if (b) { setMode(b.dataset.mode); newPrompt(); }
  });
  $('level').addEventListener('change', (e) => { state.settings.level = e.target.value; saveSettings(); newPrompt(); });
  $('voice').addEventListener('change', (e) => { state.settings.voice = e.target.value; state.voiceForPrompt = null; saveSettings(); });
  $('speed').addEventListener('change', (e) => { state.settings.speed = e.target.value; saveSettings(); });
  $('static-mode').addEventListener('change', (e) => { state.settings.staticMode = e.target.value; updateStaticControls(); saveSettings(); });
  $('static').addEventListener('input', (e) => { state.settings.staticLevel = Number(e.target.value) / 100; updateStaticControls(); });
  $('static').addEventListener('change', saveSettings);
  $('read-dir').addEventListener('change', (e) => { state.settings.readDir = e.target.value; saveSettings(); newPrompt(); });
  $('timed').addEventListener('change', (e) => { state.settings.timed = e.target.checked; saveSettings(); if (state.started && !state.paused && !state.answered) beginPrompt(); });
  $('round').addEventListener('change', (e) => { state.settings.round = roundSize(e.target.value); saveSettings(); });
  $('round-continue').addEventListener('click', () => continueRound());
  $('round-extra').addEventListener('click', () => continueRound(true));
  $('round-done').addEventListener('click', doneForNow);
  $('next').addEventListener('click', () => {
    if (state.flow === 'intro' && isVisual()) completeIntro();
    else if (state.answered) newPrompt();
  });
  $('tool-check').addEventListener('click', submitTool);
  $('quick-key').addEventListener('input', (e) => {
    const ch = e.target.value.slice(-1);
    e.target.value = '';
    if (!/^[a-z0-9]$/i.test(ch) || !state.started || state.paused) return;
    if (state.flow === 'intro') introKey(ch);
    else if (state.flow === 'quick' && !state.answered) quickAnswer(ch.toUpperCase());
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pause(); });
  $('play').addEventListener('click', onPlayButton);
  $('answer-form').addEventListener('submit', (e) => { e.preventDefault(); onSubmit(); });
  $('listen-btn').addEventListener('click', onListen);
  $('export').addEventListener('click', onExport);
  $('import').addEventListener('change', onImport);
  $('reset').addEventListener('click', onReset);
  $('about-toggle').addEventListener('click', () => showView(state.view === 'about' ? 'drill' : 'about'));
  $('help-toggle').addEventListener('click', () => showView(state.view === 'help' ? 'drill' : 'help'));
  $('help-close').addEventListener('click', () => showView('drill'));
  document.addEventListener('keydown', onKey);
}

function onKey(e) {
  if (PAGE_VIEWS.includes(state.view)) return; // landing, catalog, notes: links and Tab only; no drill keys
  const t = e.target;
  const inInput = t === $('answer');
  const action = keyAction({
    key: e.key,
    ctrl: e.ctrlKey || e.metaKey || e.altKey,
    inInput,
    inOtherControl: !inInput && t.id !== 'quick-key' && !!t.closest?.('select, input, textarea'),
    onButton: !!t.closest?.('button, label.file-btn'),
    answered: state.answered,
    mode: state.settings.mode,
    flow: state.flow,
    started: state.started,
    paused: state.paused,
    helpOpen: state.view === 'help',
    canReveal: state.view === 'drill' && !state.revealed && (state.flow === 'quick' || (isVisual() && ['key', 'keys', 'choose', 'interactive'].includes(state.flow))),
    visual: isVisual(),
    inputEmpty: $('answer').value.trim() === ''
  });
  if (!action) return;
  e.preventDefault();
  if (action === 'help') showView(state.view === 'help' ? 'drill' : 'help');
  else if (action === 'round-continue') continueRound();
  else if (action === 'round-done') doneForNow();
  else if (action === 'start') start();
  else if (action === 'pause') pause();
  else if (action === 'resume') resume();
  else if (action === 'replay') replay();
  else if (action === 'got-it') completeIntro();
  else if (action.startsWith('key:')) onAnswerKey(action.slice(4));
  else if (action === 'submit') submitTool();
  else if (action.startsWith('tool:')) state.tool?.key(action.slice(5), e.shiftKey);
  else if (action === 'next') newPrompt();
  else if (action === 'reveal') (isVisual() ? revealVisual() : revealAnswer());
  else if (action.startsWith('intro:')) introKey(action.slice(6));
  else if (action.startsWith('answer:')) quickAnswer(action.slice(7));
  else if (action.startsWith('choose:')) {
    const btn = $('choice-area').querySelectorAll('button')[Number(action.slice(7)) - 1];
    if (btn) btn.click();
  }
}

// ---------------------------------------------------------------- start / pause

// Drill, How it works, or the cheat sheet. Leaving the drill pauses it.
function showView(view) {
  state.view = view;
  document.body.classList.toggle('landing', PAGE_VIEWS.includes(view)); // hides the course header and settings
  if (view === 'landing') renderLanding(); // fresh mastered counts
  renderSubjectSwitcher(); // hrefs depend on the route (catalog/progress/landing)
  $('landing-view').hidden = view !== 'landing';
  $('catalog-view').hidden = view !== 'catalog';
  $('notes-view').hidden = view !== 'notes';
  $('progress-view').hidden = view !== 'progress';
  $('drill-view').hidden = view !== 'drill';
  $('about-view').hidden = view !== 'about';
  $('help-view').hidden = view !== 'help';
  $('about-toggle').setAttribute('aria-expanded', String(view === 'about'));
  $('about-toggle').textContent = view === 'about' ? '← Drill' : 'How it works';
  $('help-toggle').setAttribute('aria-expanded', String(view === 'help'));
  if (view !== 'drill') {
    if (state.started && !state.paused) { pause(); state.pausedByView = true; }
  } else if (state.pausedByView) {
    state.pausedByView = false;
    resume();
  }
}

function renderHelp() {
  const grid = $('help-grid');
  grid.innerHTML = '';
  grid.classList.toggle('visual', isVisual());
  if (isVisual()) {
    for (const item of state.course.items) {
      const intro = state.course.intro(item.id);
      const div = document.createElement('div');
      div.className = 'help-card';
      const pic = document.createElement('div');
      pic.className = 'help-pic';
      if (intro.scene) paintScene(pic, intro.scene, { size: 92, thumb: true, reveal: true });
      div.append(pic);
      const body = document.createElement('div');
      body.innerHTML = `<b>${escapeHtml(intro.title)}</b><p>${escapeHtml(intro.text)}</p>`;
      div.append(body);
      grid.append(div);
    }
    return;
  }
  for (const item of state.course.items) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'help-item';
    b.title = item.note || '';
    b.setAttribute('aria-label', `${item.id}: ${state.course.spokenWord(item.token)}, said ${item.say}. Play`);
    b.innerHTML = `<b>${escapeHtml(item.id)}</b><span>${escapeHtml(capitalize(state.course.spokenWord(item.token)))}</span>` +
      `<small>${escapeHtml(item.say)}</small><i aria-hidden="true">▶</i>`;
    b.addEventListener('click', () => { player.context(); playTokens([item.token], false); });
    grid.append(b);
  }
}

function clearTimers() {
  for (const t of state.timers) clearTimeout(t);
  state.timers = [];
  clearTimeout(state.autoTimer);
  state.autoTimer = null;
}

function later(ms, fn) {
  const serial = state.serial;
  state.timers.push(setTimeout(() => { if (state.serial === serial && !state.paused) fn(); }, ms));
}

function answerLine(item) {
  if (isVisual()) return state.prompt.text;
  return `${capitalize(state.course.spokenWord(item.token))} = ${item.id}`;
}

// Intro card = practice: show the answer, say it, and wait for its key.
// No timer and no score; Space skips.
function runIntro() {
  if (isVisual()) {
    // Reading takes time: the card stays until the learner presses Enter or Got it.
    $('next').hidden = false;
    $('next').textContent = 'Got it →';
    return;
  }
  playTokens(state.prompt.tokens, true);
}

// One key on a quick question. After the answer was shown, a wrong key
// only points at the right one again.
function quickAnswer(ch) {
  const result = score(state.prompt, ch);
  if (state.revealed && !result.correct) {
    const item = state.course.itemById(state.prompt.items[0]);
    $('prompt-hint').textContent = `That was ${ch}. Press ${item.id}.`;
    const text = $('prompt-text');
    text.classList.remove('nudge'); void text.offsetWidth; text.classList.add('nudge');
    flashCells([item.id], 'hint-flash', 700);
    return;
  }
  finish(result, ch);
}

function introKey(ch) {
  if (state.flow !== 'intro' || !state.started || state.paused || state.introDone) return;
  const item = state.course.itemById(state.prompt.items[0]);
  if (ch !== 'skip' && ch.toUpperCase() !== item.id) {
    // Wrong key: just point at the right one.
    $('prompt-hint').textContent = `That was ${ch.toUpperCase()}. Press ${item.id} for ${capitalize(state.course.spokenWord(item.token))}.`;
    const text = $('prompt-text');
    text.classList.remove('nudge'); void text.offsetWidth; text.classList.add('nudge');
    flashCells([item.id], 'hint-flash', 700);
    return;
  }
  state.introDone = true;
  if (ch !== 'skip') playTick(player.context());
  markIntroduced(item.id);
  flashCells([item.id], 'ok-flash', 200);
  later(ch === 'skip' ? 0 : 250, () => newPrompt());
}

function markIntroduced(id) {
  state.round = noteIntro(state.round, id, state.cards[id]?.box || 0);
  const card = introduce(state.cards[id] || newCard(id), Date.now());
  state.cards[id] = card;
  state.allCards[`${state.course.id}:${id}`] = card;
  persist(state.store.saveCards(state.course.id, [card]));
}

// ---------------------------------------------------------------- rounds and breaks

const itemIds = () => state.course.items.map((i) => i.id);

function snapshot() {
  const p = courseProgress(itemIds(), state.cards);
  return { stage: p.stage, mastered: p.mastered, levels: unlockedLevels(state.course, state.cards).length };
}

// Before each new prompt: the end of a round shows the break card; a course
// with everything learned and nothing due shows "All caught up".
function roundGate() {
  if (!state.breaks) return false;
  if (state.started && roundDone(state.round, roundSize(state.settings.round))) { showRoundCard('break'); return true; }
  if (!state.extra) {
    const cu = caughtUp(itemIds(), state.cards, Date.now());
    if (cu.caughtUp) { showRoundCard('caught-up', cu.nextDue); return true; }
  }
  return false;
}

function hideRoundCard() {
  state.roundCard = null;
  $('round-card').hidden = true;
  document.querySelector('#drill-view .drill').hidden = false;
}

// The card waits as long as it takes and scores nothing.
function showRoundCard(kind, nextDue = 0) {
  state.serial += 1;
  state.roundCard = kind;
  state.flow = kind;
  state.answered = false;
  state.tool?.destroy();
  state.tool = null;
  const sum = roundSummary(state.round, state.cards);
  const title = state.course.title;
  $('round-title').textContent = kind === 'break' ? 'Time for a break' : 'All caught up';
  $('round-line').textContent = kind === 'break'
    ? `Round done: ${sum.answered} question${sum.answered === 1 ? '' : 's'} in ${title}.`
    : `You have met everything in ${title} and nothing is due. Come back ${comeBackText(nextDue)}.`;
  const stats = $('round-stats');
  stats.innerHTML = '';
  if (sum.answered) {
    for (const [n, label, key] of [[sum.answered, 'questions answered', 'answered'], [sum.learned, 'new items learned', 'learned'],
      [sum.firstTry, 'right on the first try', 'first-try'], [sum.up, 'items moved up', 'up'], [sum.down, 'items moved down', 'down']]) {
      const li = document.createElement('li');
      li.dataset.stat = key;
      const b = document.createElement('b');
      b.textContent = n;
      const span = document.createElement('span');
      span.textContent = label;
      li.append(b, span);
      stats.append(li);
    }
  }
  stats.hidden = !sum.answered;
  const prog = makeProgressFor([state.course], state.allCards, state.settings.completed)(state.course.id) || courseProgress(itemIds(), state.cards);
  $('round-progress').innerHTML = '';
  $('round-progress').append(progressBar(prog, { label: title }));
  const notes = $('round-notes');
  notes.innerHTML = '';
  for (const n of [...new Set(sum.notes)]) {
    const li = document.createElement('li');
    li.textContent = n;
    notes.append(li);
  }
  notes.hidden = !notes.childElementCount;
  $('round-continue').hidden = kind !== 'break';
  $('round-extra').hidden = kind !== 'caught-up';
  document.querySelector('#drill-view .drill').hidden = true;
  $('round-card').hidden = false;
  $('round-card').dataset.kind = kind;
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  renderGrid();
}

// Enter on the break card, or "Extra practice anyway" after All caught up.
function continueRound(extra = false) {
  if (!state.roundCard) return;
  if (extra) state.extra = true;
  state.round = newRound();
  state.paused = false;
  hideRoundCard();
  newPrompt();
  if (!state.started) start();
}

// Esc on the round card: back to the course list.
function doneForNow() {
  if (!state.roundCard) return;
  if (location.hash && location.hash !== '#') location.hash = '';
  else showView('landing');
}

// Picture-course intro: done when the learner says so.
function completeIntro() {
  if (state.flow !== 'intro' || !state.started || state.paused) return;
  markIntroduced(state.prompt.items[0]);
  newPrompt();
}

// Single letter or digit with no key pressed: show the answer after a
// quiet spell, then time's up 4 s later. The first test right after an
// intro only shows the answer and waits (a learning result, never a miss).
function armNoAnswerTimers() {
  const p = state.prompt;
  const item = state.course.itemById(p.items[0]);
  if (!state.settings.timed) {
    // Untimed: nudge, never score.
    later(NUDGE_REPLAY_MS, () => { if (!state.answered && !state.revealed && isListenMode()) playTokens(p.tokens, true); });
    later(NUDGE_HINT_MS, () => { if (!state.answered && !state.revealed) $('prompt-hint').textContent = 'Press ? for the answer.'; });
    return;
  }
  const firstTest = isFirstTest(item.id);
  later(HINT_AFTER_MS, () => {
    if (state.answered) return;
    revealAnswer();
    if (firstTest) return;
    later(GIVE_UP_MS, () => {
      if (state.answered) return;
      finish(score(p, ''), '', { timedOut: true });
    });
  });
}

// Show the answer on a waiting question ("?" key, or the timed-practice
// timer). Pressing the key afterwards is a learning result, not a miss.
function revealAnswer() {
  if (state.answered || state.flow !== 'quick' || state.revealed) return;
  const item = state.course.itemById(state.prompt.items[0]);
  state.revealed = true;
  const text = $('prompt-text');
  text.textContent = answerLine(item);
  text.classList.remove('question');
  text.classList.add('reveal');
  $('prompt-hint').textContent = `Press ${item.id}.`;
  if (isListenMode() && !state.playing) playTokens(state.prompt.tokens, false);
}

// Introduced but never answered yet.
function isFirstTest(id) {
  const c = state.cards[id];
  return !!(c && c.introducedAt && !c.seen);
}

function start() {
  if (state.started) return resume();
  state.started = true;
  player.context(); // created inside the user gesture, so audio is allowed
  if (TOUCH) $('quick-key').focus(); // keeps the on-screen keyboard up
  else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  beginPrompt();
}

function pause() {
  if (!state.started || state.paused) return;
  state.paused = true;
  clearTimers();
  stopPlayback();
  setPlayLabel('Resume');
  $('prompt-hint').textContent = 'Paused. Press Esc, Space or Resume to go on.';
}

function resume() {
  if (!state.paused) return;
  state.paused = false;
  if (state.answered) newPrompt();
  else beginPrompt();
}

// Show the hint for this prompt and play it when that makes sense.
function beginPrompt() {
  setPlayLabel(!state.started ? 'Start' : isVisual() ? 'Pause' : 'Replay');
  $('prompt-hint').textContent = hintFor();
  if (!state.started || state.paused) return;
  clearTimers();
  if (state.flow === 'intro') { runIntro(); return; }
  if (isVisual()) { armVisualTimers(); return; }
  if (state.revealed) {
    $('prompt-text').textContent = answerLine(state.course.itemById(state.prompt.items[0]));
  }
  if (state.flow === 'quick' && state.revealed && state.settings.timed && !isFirstTest(state.prompt.items[0])) {
    later(GIVE_UP_MS, () => { if (!state.answered) finish(score(state.prompt, ''), '', { timedOut: true }); });
  }
  const played = isListenMode() ? replay() : Promise.resolve();
  if (state.flow === 'quick' && !state.revealed) {
    const serial = state.serial;
    Promise.resolve(played).then(() => { if (state.serial === serial && !state.answered) armNoAnswerTimers(); });
  }
}

function hintFor() {
  if (isVisual()) {
    if (!state.started) return 'Press Start (or Space). It runs by itself after that.';
    if (state.flow === 'intro') return state.course.intro(state.prompt.items[0]).text;
    if (state.prompt.hint) return state.prompt.hint;
    if (state.flow === 'typed') return 'Type it and press Enter.';
    if (state.flow === 'key') return 'Press its key.';
    if (state.flow === 'keys') return state.prompt.answer.layout === 'grid' ? 'Arrow keys (two at once for a diagonal) or 1-9.' : 'Use the keys shown, or pick one.';
    if (state.flow === 'interactive') return 'Drag or use the arrow keys, then press Enter.';
    return 'Press 1-4 or pick one.';
  }
  if (state.flow === 'intro') {
    const item = state.course.itemById(state.prompt.items[0]);
    return state.started ? `Press ${item.id}. (Space skips.)` : `Press Start (or Space), then press ${item.id}.`;
  }
  if (!state.started) return 'Press Start (or Space). Audio plays by itself after that.';
  if (state.flow === 'quick') {
    const what = state.course.itemById(state.prompt.items[0]).kind === 'digit' ? 'number' : 'letter';
    return isListenMode() ? `Which ${what}? Press its key.` : `Which ${what} is this word? Press its key.`;
  }
  if (state.flow === 'choose') return 'Press 1-4 or pick one.';
  if (state.flow === 'typed') return 'Type it and press Enter.';
  return 'Say it the radio way, then check what was heard.';
}

function flowFor(prompt) {
  if (prompt.intro) return 'intro';
  if (isVisual()) return prompt.answer.type;
  const mode = state.settings.mode;
  if (mode === 'listen-choose') return 'choose';
  if (mode === 'speak') return 'speak';
  const single = prompt.tokens.length === 1;
  if (mode === 'listen-type' && single) return 'quick';
  if (mode === 'read' && state.settings.readDir === 'word' && single) return 'quick';
  return 'typed';
}

function setMode(mode, save = true) {
  if (mode === 'speak' && !SpeechRec) mode = 'listen-type';
  state.settings.mode = mode;
  for (const b of $('modes').querySelectorAll('button')) b.setAttribute('aria-checked', String(b.dataset.mode === mode));
  $('read-dir-field').hidden = mode !== 'read';
  document.querySelector('.static-field').hidden = mode === 'read'; // no prompt audio to add static to
  if (save) saveSettings();
}

function updateStaticControls() {
  const manual = state.settings.staticMode === 'manual';
  $('static').disabled = !manual;
  const level = manual ? state.settings.staticLevel : autoSettings().staticLevel;
  if (!manual) $('static').value = Math.round(level * 100);
  $('static-out').textContent = level > 0 ? Math.round(level * 100) + '%' : 'off';
}

// ---------------------------------------------------------------- drill

function autoSettings() {
  return settingsForDifficulty(difficulty());
}

function difficulty() {
  return state.prompt ? state.prompt.difficulty : 0;
}

function playbackSettings() {
  const auto = settingsForDifficulty(difficulty());
  const s = state.settings;
  return {
    speed: s.speed === 'auto' ? auto.speed : s.speed,
    gapMs: auto.gapMs,
    staticLevel: s.staticMode === 'manual' ? s.staticLevel : auto.staticLevel
  };
}

function isListenMode() {
  return state.settings.mode === 'listen-type' || state.settings.mode === 'listen-choose';
}

function newPrompt() {
  stopPlayback();
  clearTimers();
  if (roundGate()) return;
  hideRoundCard();
  state.serial += 1;
  state.revealed = false;
  state.introDone = false;
  const last = state.prompt && state.prompt.items.length === 1 ? state.prompt.items[0] : null;
  state.prompt = nextPrompt(state.course, state.cards, { levelId: state.settings.level, rng, last });
  state.answered = false;
  state.heardAt = 0;
  state.shownAt = performance.now();
  state.voiceForPrompt = null;
  state.choices = null;
  const mode = state.settings.mode;
  const p = state.prompt;
  state.flow = flowFor(p);
  $('next').hidden = true;
  $('submit').disabled = false;
  $('prompt-kind').textContent = p.label;
  $('feedback').innerHTML = '';
  $('answer').value = '';
  $('heard').textContent = '';
  $('type-area').hidden = state.flow !== 'typed';
  $('choice-area').hidden = state.flow !== 'choose';
  $('quick-area').hidden = isVisual() || !(TOUCH && (state.flow === 'quick' || state.flow === 'intro'));
  $('next').textContent = 'Next now →';
  state.chord = null;
  if (isVisual()) {
    $('type-area').hidden = state.flow !== 'typed';
    $('choice-area').hidden = state.flow !== 'keys' && state.flow !== 'choose';
    $('speak-area').hidden = true;
    renderVisualPrompt();
    renderStats();
    if (!state.paused) beginPrompt();
    return;
  }
  $('speak-area').hidden = state.flow !== 'speak';
  const text = $('prompt-text');
  text.classList.remove('small', 'miss', 'hit', 'intro', 'reveal', 'question', 'enter', 'nudge');
  void text.offsetWidth; // restart the slide-in so each new prompt is visibly new
  text.classList.add('enter');
  $('play').disabled = false;
  if (state.flow === 'intro') {
    const item = state.course.itemById(p.items[0]);
    $('prompt-kind').textContent = item.kind === 'digit' ? 'New number' : 'New letter';
    text.textContent = answerLine(item);
    text.classList.add('intro');
  } else if (isListenMode() && state.flow === 'quick') {
    $('prompt-kind').textContent = 'Question';
    text.textContent = '?';
    text.classList.add('question');
  } else if (isListenMode()) {
    text.textContent = 'Listen…';
    $('answer-label').textContent = 'What did you hear?';
    $('answer').placeholder = state.course.placeholders?.listen || 'Type what you heard';
  } else if (mode === 'read') {
    if (state.settings.readDir === 'word') {
      text.textContent = capitalize(state.course.spokenText(p.tokens));
      if (p.tokens.length > 3) text.classList.add('small');
      $('answer-label').textContent = 'Type it in letters and numbers';
      $('answer').placeholder = state.course.placeholders?.word || '';
    } else {
      text.textContent = p.text;
      $('answer-label').textContent = 'Type it the way you would say it';
      $('answer').placeholder = state.course.placeholders?.letter || '';
    }
  } else if (mode === 'speak') {
    text.textContent = p.text;
  }
  if (state.flow === 'choose') renderChoices();
  if (state.flow === 'typed' && state.started) setTimeout(() => $('answer').focus(), 0);
  // Warm the clip cache for this prompt.
  const v = voiceFor();
  if (!v.startsWith('browser:') && player.manifest) player.preload(v, playbackSettings().speed, p.tokens);
  renderStats();
  if (!state.paused) beginPrompt();
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function setPlayLabel(label) {
  $('play-label').textContent = label;
  document.querySelector('.play-icon').textContent = label === 'Pause' ? '❚❚' : '▶';
  $('play').setAttribute('aria-label', label);
}

function voiceFor() {
  if (state.voiceForPrompt) return state.voiceForPrompt;
  const s = state.settings.voice;
  if (s === 'mixed') {
    const voices = player.manifest?.voices || [];
    state.voiceForPrompt = voices.length ? voices[Math.floor(rng() * voices.length)].id : 'mixed';
  } else {
    state.voiceForPrompt = s;
  }
  return state.voiceForPrompt;
}

async function onPlayButton() {
  if (!state.started) return start();
  if (state.paused) return resume();
  if (isVisual()) return pause();
  await replay();
}

async function replay() {
  if (isVisual()) return;
  if (!state.prompt || state.playing || !state.started || state.paused) return;
  if (!isListenMode() && !state.answered) return;
  const p = state.prompt;
  return playTokens(p.tokens, true);
}

function stopPlayback() {
  state.playId = (state.playId || 0) + 1;
  player.stop();
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  state.playing = false;
  $('play').classList.remove('busy');
}

async function playTokens(tokens, isPrompt) {
  state.plays.push({ serial: state.serial, kind: isPrompt ? 'prompt' : 'reveal', tokens: tokens.slice() });
  if (state.plays.length > 200) state.plays.splice(0, 100);
  const v = voiceFor();
  const ps = playbackSettings();
  const id = state.playId = (state.playId || 0) + 1;
  state.playing = true;
  $('play').classList.add('busy');
  try {
    if (v.startsWith('browser:')) {
      await speakWithBrowser(state.course.spokenText(tokens), { voiceName: v.slice(8), rate: ps.speed === 'fast' ? 1.25 : 0.95 });
    } else {
      await player.play(tokens, { voice: v, ...ps, rng });
    }
  } catch (err) {
    if (id === state.playId) $('prompt-hint').textContent = 'Could not play: ' + (err && err.message ? err.message : 'unknown problem');
  }
  if (id !== state.playId) return; // a newer prompt took over
  state.playing = false;
  $('play').classList.remove('busy');
  if (isPrompt && !state.heardAt) state.heardAt = performance.now();
}

function renderChoices() {
  const area = $('choice-area');
  area.innerHTML = '';
  state.choices = makeChoices(state.prompt, state.course, rng);
  state.choices.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = opt;
    b.setAttribute('aria-label', `Choice ${i + 1}: ${opt}`);
    b.addEventListener('click', () => onChoose(opt, b));
    area.append(b);
  });
}

function elapsedMs() {
  const from = isListenMode() ? state.heardAt || state.shownAt : state.shownAt;
  return Math.max(0, Math.round(performance.now() - from));
}

function onSubmit() {
  if (state.answered) { newPrompt(); return; }
  if (!state.started) { start(); return; }
  if (isVisual()) {
    if (state.flow !== 'typed' || state.paused) return;
    const value = $('answer').value;
    if (!value.trim()) return;
    if (value.trim() === '?') { revealVisual(); return; }
    const result = state.prompt.check(value);
    if (state.revealed && !result.correct) { $('prompt-hint').textContent = `Not that. Type ${state.prompt.text}.`; return; }
    finish(result, value);
    return;
  }
  const value = $('answer').value;
  if (!value.trim()) {
    if (isListenMode()) replay();
    return;
  }
  const requireWords = state.settings.mode === 'read' && state.settings.readDir === 'letter';
  const result = score(state.prompt, value, { requireWords });
  finish(result, value);
}

function onChoose(opt, btn) {
  if (state.answered || !state.started || state.paused) return;
  const result = score(state.prompt, opt);
  for (const b of $('choice-area').querySelectorAll('button')) {
    if (b.textContent === state.choices.answer) b.classList.add('right');
  }
  if (!result.correct) btn.classList.add('wrong');
  finish(result, opt);
}

// Heard: "<what the recognizer heard>" -> counted as <the course's words> (<characters>)
function heardText(transcript, result) {
  const shown = `Heard: "${transcript}"`;
  if (!result.tokens.length) return shown;
  const course = state.course;
  const say = (t) => (course.spokenWord ? course.spokenWord(t) : t);
  const charOf = (t) => {
    if (/^[0-9]$/.test(t)) return t;
    if (t === 'decimal') return '.';
    const item = course.itemForToken ? course.itemForToken(t) : null;
    return item ? item.id : t;
  };
  const chars = result.tokens.map(charOf);
  const compact = chars.every((c) => c.length === 1) ? chars.join('') : chars.join(' ');
  return `${shown} → counted as ${result.tokens.map(say).join(' ')} (${compact})`;
}

function onListen() {
  if (state.answered || !SpeechRec) return;
  if (!state.started) start();
  const rec = new SpeechRec();
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 10;
  $('listen-btn').disabled = true;
  $('heard').textContent = 'Listening…';
  rec.onresult = (e) => {
    const alts = [...e.results[0]].map((a) => a.transcript);
    // Take the first alternative that scores as correct, else the top one.
    let best = null;
    for (const t of alts) {
      const r = score(state.prompt, t, { spoken: true });
      if (!best || r.correct || r.accuracy > best.r.accuracy) best = { t, r };
      if (r.correct) break;
    }
    $('heard').textContent = heardText(best.t, best.r);
    finish(best.r, best.t);
  };
  rec.onerror = (e) => {
    $('heard').textContent = e.error === 'not-allowed'
      ? 'The microphone is blocked. Allow it in the browser to use this mode.'
      : 'Nothing was recognized. Try again.';
  };
  rec.onend = () => { $('listen-btn').disabled = false; };
  try { rec.start(); } catch { $('listen-btn').disabled = false; }
}

function finish(result, given, { timedOut = false } = {}) {
  if (state.answered || state.flow === 'intro') return;
  clearTimers();
  // Right key, but only after the answer was shown: a learning result
  // (back to box 1, not counted as wrong).
  const learning = state.revealed && result.correct;
  result.wrongTokens ||= [];
  result.timedOut = timedOut;
  result.learning = learning;
  state.answered = true;
  const ms = elapsedMs();
  const p = state.prompt;
  // Grade each item: missed tokens count against their item.
  const misses = new Map();
  for (const t of result.wrongTokens) misses.set(t, (misses.get(t) || 0) + 1);
  const now = Date.now();
  const updated = [];
  const before = snapshot();
  const boxesBefore = Object.fromEntries(p.items.map((id) => [id, state.cards[id]?.box || 0]));
  p.items.forEach((id) => {
    const tok = state.course.itemById(id).token;
    let correct = result.correct;
    if (!correct && !isVisual()) {
      const n = misses.get(tok) || 0;
      if (n > 0) misses.set(tok, n - 1);
      correct = n === 0 && result.rows.length > 0 && !result.wordsMissing;
    }
    const card = learning ? learn(state.cards[id] || newCard(id), now)
      : review(state.cards[id] || newCard(id), { correct, ms, tokens: p.tokens ? p.tokens.length : 2, now });
    state.cards[id] = card;
    state.allCards[`${state.course.id}:${id}`] = card;
    updated.push(card);
  });
  state.streak = result.correct && !learning ? state.streak + 1 : learning ? state.streak : 0;
  if (state.streak > (state.settings.best || 0)) state.settings.best = state.streak;
  state.round = noteAnswer(state.round, { items: p.items, correct: result.correct, learning, before: boxesBefore });
  const after = snapshot();
  if (after.stage === 'mastered' && !state.settings.completed[state.course.id]) state.settings.completed[state.course.id] = now;
  const notes = milestones(before, after);
  state.round = noteMilestones(state.round, notes);
  renderStats();
  persist(state.store.saveCards(state.course.id, updated));
  saveSettings();
  // Interactive tools learn the result, so they can show the right placement after a miss.
  if (state.flow === 'interactive') {
    $('tool-check').hidden = true;
    try { state.tool?.onResult?.(result, p); } catch (err) { console.error(err); }
  }
  if (isVisual()) visualFeedback(result, ms);
  else if (state.flow === 'quick') quickFeedback(result, ms);
  else fullFeedback(result, given, ms);
  // A short "nice work" at a milestone (no streaks, no timers).
  if (notes.length && state.breaks) $('prompt-hint').textContent = notes.join(' ');
}

function flashCells(ids, cls, ms) {
  renderGrid();
  for (const id of ids) {
    const cell = $('grid').querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (cell) {
      cell.classList.add(cls);
      setTimeout(() => cell.classList.remove(cls), ms);
    }
  }
}

function scheduleNext(ms, waitFor = null) {
  const serial = state.serial;
  const go = () => { if (state.serial === serial && state.answered && !state.paused) newPrompt(); };
  const timer = new Promise((r) => { state.autoTimer = setTimeout(r, ms); });
  Promise.all([timer, waitFor || Promise.resolve()]).then(go);
}

// Single letter or digit: tiny feedback, then straight on.
function quickFeedback(result, ms) {
  const p = state.prompt;
  const item = state.course.itemById(p.items[0]);
  const text = $('prompt-text');
  const secs = (ms / 1000).toFixed(1);
  text.classList.remove('question');
  if (result.learning) {
    text.textContent = answerLine(item);
    text.classList.remove('reveal');
    text.classList.add('hit');
    $('prompt-hint').textContent = 'Got it. It comes back again soon.';
    $('feedback').innerHTML = `<div class="last">${escapeHtml(item.id)} ${escapeHtml(item.word)}: learning</div>`;
    flashCells([item.id], 'ok-flash', 400);
    scheduleNext(400);
  } else if (result.correct) {
    text.textContent = item.id;
    text.classList.add('hit');
    $('feedback').innerHTML = `<div class="last ok">${escapeHtml(item.id)} ${escapeHtml(item.word)} ✓ ${secs} s</div>`;
    flashCells([item.id], 'ok-flash', ADVANCE_MS.quick.ok);
    scheduleNext(ADVANCE_MS.quick.ok);
  } else {
    text.textContent = answerLine(item);
    text.classList.remove('reveal');
    text.classList.add('miss');
    $('prompt-hint').textContent = result.timedOut ? `Time's up — it was ${answerLine(item)}.`
      : `Not quite: you pressed ${result.tokens.length ? tokensToText(result.tokens, state.course) : '?'}.`;
    $('feedback').innerHTML = `<div class="last bad">${escapeHtml(item.id)} ${escapeHtml(item.word)} ✗</div>`;
    flashCells([item.id], 'bad-flash', ADVANCE_MS.quick.bad);
    // Say the word once more while its letter is on screen.
    scheduleNext(ADVANCE_MS.quick.bad, playTokens(p.tokens, false));
  }
}

// Longer answers, choices and speech: full feedback, then on by itself.
function fullFeedback(result, given, ms) {
  const p = state.prompt;
  renderFeedback(result, given, ms);
  flashCells(p.items, result.correct ? 'ok-flash' : 'bad-flash', 600);
  if (isListenMode() || state.settings.mode === 'speak') {
    $('prompt-text').textContent = p.text;
    $('prompt-text').classList.remove('small');
  }
  $('submit').disabled = true;
  const wait = ADVANCE_MS[state.flow] || ADVANCE_MS.typed;
  const ms2 = result.correct ? wait.ok : wait.bad;
  $('prompt-hint').textContent = result.correct ? 'Next one coming up.' : 'Next one in a few seconds. Esc pauses.';
  if (state.flow !== 'choose') $('next').hidden = false;
  scheduleNext(ms2);
}

// ---------------------------------------------------------------- picture courses

function sceneSize(scene) {
  const phone = innerWidth < 700;
  const six = scene && scene.six;
  if (phone) return six ? Math.floor((innerWidth - 80) / 3) : Math.min(280, innerWidth - 80);
  if (six) return innerWidth >= 1400 ? 168 : 132; // 132: the intro text beside the six-pack fits 1280x700
  return innerWidth >= 1400 ? 320 : 280;
}

// A scene with `figure: '<slot>'` shows the delivered picture or a neutral
// placeholder (src/figures.js, docs/FIGURES.md); everything else is the
// course's own drawing.
function paintScene(container, scene, opts) {
  if (showsFigure(state.course.id, scene)) {
    container.innerHTML = figureHtml(state.course.id, scene.figure, opts);
    return;
  }
  if (state.course.renderScene) state.course.renderScene(container, withoutFigure(scene), opts);
}

function drawScene(container, scene, reveal = false) {
  container.innerHTML = '';
  container.classList.toggle('six', !!(scene && scene.six));
  if (scene) paintScene(container, scene, { size: sceneSize(scene), reveal });
}

function renderVisualPrompt() {
  const p = state.prompt;
  const text = $('prompt-text');
  text.className = 'prompt-text small';
  void text.offsetWidth; // restart the slide-in: a new question is visibly new
  text.classList.add('enter');
  state.tool?.destroy();
  state.tool = null;
  $('tool-area').hidden = true;
  $('tool-answer').innerHTML = '';
  $('tool-answer').hidden = true;
  $('tool-check').hidden = true;
  if (state.flow === 'intro') {
    const intro = state.course.intro(p.items[0]);
    $('prompt-kind').textContent = 'New: ' + state.course.itemById(p.items[0]).label;
    text.textContent = intro.title;
    drawScene($('gauge-area'), intro.scene, true);
    $('feedback').innerHTML = intro.answer ? `<div class="last">Example: <b>${escapeHtml(intro.answer)}</b></div>` : '';
    return;
  }
  // Before the answer the heading is the topic, never the item's name: a name
  // like "ILS critical area sign" above "Which one means..." answers it.
  $('prompt-kind').textContent = p.topic || 'Question';
  text.textContent = p.question;
  drawScene($('gauge-area'), p.scene);
  if (state.flow === 'typed') {
    $('answer-label').textContent = 'Your answer';
    $('answer').placeholder = p.placeholder || '';
    if (state.started) setTimeout(() => $('answer').focus(), 0);
  } else if (state.flow === 'interactive') {
    const tool = toolByName(p.answer.tool);
    $('tool-area').hidden = false;
    $('tool-area').innerHTML = '';
    $('tool-check').hidden = false;
    // answerArea: a place beside the question (by the Check button) for a
    // tool's answer boxes, so the tool under the picture stays short.
    if (tool) state.tool = tool.mount($('tool-area'), { value: p.answer.start ?? 0, size: sceneSize(p.scene || {}) - 20, options: p.answer.options || {}, answerArea: $('tool-answer') });
    $('tool-answer').hidden = !$('tool-answer').childElementCount;
    $('tool-area').hidden = !$('tool-area').childElementCount;
  } else if (state.flow === 'keys' || state.flow === 'choose') {
    renderVisualChoices();
  }
}

function renderVisualChoices() {
  const p = state.prompt;
  const area = $('choice-area');
  area.innerHTML = '';
  area.className = 'choices ' + (state.flow === 'keys' ? `keys-${p.answer.layout}` : 'options');
  const list = state.flow === 'keys' ? p.answer.choices : p.answer.options;
  list.forEach((c, i) => {
    if (!c) { area.append(document.createElement('span')); return; }
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.choice = state.flow === 'keys' ? c.id : String(i);
    const hint = state.flow === 'keys' ? c.hint : String(i + 1);
    b.innerHTML = `<span class="opt-label">${escapeHtml(c.label)}</span><kbd>${escapeHtml(hint)}</kbd>`;
    if (c.scene) {
      const pic = document.createElement('div');
      pic.className = 'opt-pic';
      paintScene(pic, c.scene, { size: c.size || 110, thumb: true });
      b.prepend(pic);
    }
    b.addEventListener('click', () => chooseVisual(b.dataset.choice));
    area.append(b);
  });
}

function chooseVisual(choice) {
  if (state.answered || !state.started || state.paused || state.flow === 'intro') return;
  const p = state.prompt;
  const result = state.flow === 'keys' ? p.check(choice) : p.check(Number(choice));
  if (state.revealed && !result.correct) { $('prompt-hint').textContent = 'That one is not it. Pick the highlighted answer.'; return; }
  for (const b of $('choice-area').querySelectorAll('button')) {
    const c = b.dataset.choice;
    if (isRightChoice(c)) b.classList.add('right');
    else if (c === choice && !result.correct) b.classList.add('wrong');
  }
  finish(result, choice);
}

// A key during a picture prompt. 'key' flow: the key is the answer.
// 'keys' flow: each choice lists its keys; arrow keys pressed together
// within CHORD_MS make a chord ('ArrowRight+ArrowUp', sorted).
function onAnswerKey(key) {
  if (state.answered || !state.started || state.paused) return;
  const p = state.prompt;
  if (state.flow === 'key') {
    const result = p.check(key);
    if (state.revealed && !result.correct) { $('prompt-hint').textContent = `Not that one. Press the key shown.`; return; }
    finish(result, key);
    return;
  }
  if (state.flow !== 'keys') return;
  const choices = p.answer.choices.filter(Boolean);
  const usesChords = choices.some((c) => (c.keys || []).some((k) => k.includes('+')));
  if (usesChords && key.startsWith('Arrow')) {
    state.chord ||= new Set();
    state.chord.add(key);
    clearTimeout(state.chordTimer);
    state.chordTimer = setTimeout(() => commitChord(), CHORD_MS);
    return;
  }
  if (key === 'Enter' && state.chord) return commitChord();
  const hit = choices.find((c) => (c.keys || [c.key]).includes(key));
  if (hit) chooseVisual(hit.id);
}

function commitChord() {
  clearTimeout(state.chordTimer);
  const combo = state.chord ? [...state.chord].sort().join('+') : 'Enter';
  state.chord = null;
  const hit = state.prompt.answer.choices.filter(Boolean).find((c) => (c.keys || [c.key]).includes(combo));
  if (hit) chooseVisual(hit.id);
  else $('prompt-hint').textContent = 'That key combination is not one of the answers. Try again.';
}

function submitTool() {
  if (state.flow !== 'interactive' || !state.tool || state.answered || !state.started || state.paused) return;
  const value = state.tool.value;
  const result = state.prompt.check(value);
  if (state.revealed && !result.correct) { $('prompt-hint').textContent = `Not there yet: set ${state.prompt.text}.`; return; }
  finish(result, value);
}

function armVisualTimers() {
  const t = VISUAL_TIMES[state.flow];
  if (!t) return;
  const typing = () => state.flow === 'typed' && $('answer').value.trim() !== '';
  if (!state.settings.timed) {
    // Untimed: one nudge, never a score.
    later(NUDGE_HINT_MS, () => {
      if (state.answered || state.revealed || typing()) return;
      $('prompt-hint').textContent = state.flow === 'typed' ? 'Type ? and press Enter for the answer.' : 'Press ? for the answer.';
    });
    return;
  }
  later(t.hint, () => {
    if (state.answered || typing()) return;
    revealVisual();
  });
  later(t.giveUp, () => {
    if (state.answered) return;
    if (typing()) { later(4000, () => { if (!state.answered) finish({ correct: false, expected: state.prompt.text, detail: '' }, '', { timedOut: true }); }); return; }
    finish({ correct: false, expected: state.prompt.text, detail: '' }, '', { timedOut: true });
  });
}

// Show the answer to a picture question ("?" or the Timed practice timer).
// Answering it afterwards is a learning result, not a miss.
function revealVisual() {
  if (state.answered || state.revealed || !isVisual() || state.flow === 'intro') return;
  state.revealed = true;
  const text = $('prompt-text');
  $('prompt-kind').textContent = state.prompt.label;
  text.textContent = 'Answer: ' + state.prompt.text;
  text.classList.add('reveal');
  text.classList.toggle('long', isLongAnswer('Answer: ' + state.prompt.text));
  $('prompt-hint').textContent = { typed: 'Now type it and press Enter.', key: 'Now press its key.', interactive: 'Now set it and press Enter.' }[state.flow] || 'Now pick it.';
  if (state.flow !== 'typed') {
    for (const b of $('choice-area').querySelectorAll('button')) if (isRightChoice(b.dataset.choice)) b.classList.add('hint');
  }
  if (state.flow === 'typed') { $('answer').value = ''; $('answer').focus(); }
}

function isRightChoice(c) {
  const p = state.prompt;
  if (p.solution !== undefined) return String(c) === String(p.solution);
  return state.flow === 'keys' ? p.answer.choices.find((x) => x && x.id === c)?.label === p.text
    : p.answer.options[Number(c)]?.label === p.text;
}

// A long answer (a whole radio call, a TAF line) is shown at question size, not
// headline size, so it fits beside the picture at 1280x700.
function isLongAnswer(s) {
  return String(s ?? '').length > 48;
}

function visualFeedback(result, ms) {
  const p = state.prompt;
  const t = VISUAL_TIMES[state.flow] || VISUAL_TIMES.choose;
  const text = $('prompt-text');
  text.classList.remove('reveal');
  text.classList.toggle('long', isLongAnswer(p.text));
  $('prompt-kind').textContent = p.label; // the name, now that it is answered
  const secs = (ms / 1000).toFixed(1);
  if (result.learning) {
    text.textContent = p.text;
    text.classList.add('hit');
    $('prompt-hint').textContent = 'Got it. It comes back again soon.';
    // The answer itself is the big line above; the result line stays one short line.
    $('feedback').innerHTML = `<div class="last">${escapeHtml(p.label)} (learning)</div>`;
    flashCells(p.items, 'ok-flash', t.ok);
    scheduleNext(t.ok + 300);
  } else if (result.correct) {
    text.textContent = '✓ ' + p.text;
    text.classList.add('hit');
    $('feedback').innerHTML = `<div class="last ok">${escapeHtml(p.label)} ✓ ${secs} s</div>`;
    flashCells(p.items, 'ok-flash', t.ok);
    scheduleNext(t.ok);
  } else {
    text.textContent = p.text;
    text.classList.add('miss');
    $('prompt-hint').textContent = result.timedOut ? `Time's up — it was ${p.text}.` : ('Not quite. ' + (result.detail || ''));
    $('feedback').innerHTML = `<div class="last bad">${escapeHtml(p.label)} ✗</div>`;
    flashCells(p.items, 'bad-flash', t.bad);
    $('next').hidden = false;
    if (state.flow === 'interactive' && !result.timedOut) {
      // Untimed: the tool shows the right placement; wait until the learner presses Enter or Next.
      $('prompt-hint').textContent += ' Press Enter for the next one.';
      $('next').focus();
      return;
    }
    scheduleNext(t.bad);
  }
}

function renderFeedback(result, given, ms) {
  const fb = $('feedback');
  fb.innerHTML = '';
  const v = document.createElement('div');
  v.className = 'verdict ' + (result.correct ? 'ok' : 'bad');
  const secs = (ms / 1000).toFixed(1);
  if (result.correct) v.textContent = `Correct, ${secs} s`;
  else if (result.wordsMissing) v.textContent = state.course.wordsMissingNote || 'Spell it out in words this time.';
  else v.textContent = 'Not quite';
  fb.append(v);
  const said = document.createElement('div');
  said.className = 'note';
  said.textContent = `${tokensToText(state.prompt.tokens, state.course)}: ${state.course.spokenText(state.prompt.tokens)}`;
  fb.append(said);
  if (!result.correct) {
    const chips = document.createElement('div');
    chips.className = 'chips';
    chips.setAttribute('aria-label', 'Word by word');
    for (const r of result.rows) {
      const c = document.createElement('span');
      c.className = 'chip ' + r.status;
      const exp = r.expected ? state.course.spokenWord(r.expected) : '';
      const got = r.got ? state.course.spokenWord(r.got) : '';
      if (r.status === 'ok') c.textContent = exp;
      else if (r.status === 'wrong') c.innerHTML = `${escapeHtml(exp)} <small>you: ${escapeHtml(got)}</small>`;
      else if (r.status === 'missing') c.innerHTML = `${escapeHtml(exp)} <small>missing</small>`;
      else c.innerHTML = `${escapeHtml(got)} <small>extra</small>`;
      chips.append(c);
    }
    fb.append(chips);
    const notes = new Set();
    for (const r of result.rows) {
      if (r.status === 'ok' || !r.expected) continue;
      const item = state.course.itemForToken(r.expected);
      if (item && item.note) notes.add(`${item.word}: ${item.note}`);
    }
    for (const n of [...notes].slice(0, 2)) {
      const p = document.createElement('div');
      p.className = 'note';
      p.textContent = n;
      fb.append(p);
    }
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// ---------------------------------------------------------------- progress

function renderGrid(flash = []) {
  const grid = $('grid');
  grid.innerHTML = '';
  for (const item of state.course.items) {
    const card = state.cards[item.id];
    const box = card ? card.box : 0;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `cell b${box}` + (flash.includes(item.id) ? ' flash' : '');
    b.setAttribute('role', 'listitem');
    b.dataset.id = item.id;
    b.dataset.box = box;
    const stats = card ? `box ${box} of ${BOXES - 1}, ${card.right} right, ${card.wrong} missed` : 'not seen yet';
    const lab = state.course.gridLabel ? state.course.gridLabel(item)
      : { big: item.id, small: capitalize(state.course.spokenWord(item.token)), name: `${item.id}, ${item.word} (${item.say})` };
    b.title = `${lab.name || lab.small}: ${stats}`;
    b.setAttribute('aria-label', `${lab.name || lab.small}: ${stats}`);
    b.innerHTML = `<b>${escapeHtml(lab.big)}</b><small>${escapeHtml(lab.small)}</small>`;
    if (!isVisual()) b.addEventListener('click', () => { if (!state.playing) playTokens([item.token], false); });
    grid.append(b);
  }
}

function renderStats() {
  const m = courseMastery(state.course, state.cards);
  $('streak').textContent = state.streak;
  $('best').textContent = state.settings.best || 0;
  $('mastery-pct').textContent = Math.round(m * 100) + '%';
  $('difficulty').textContent = String(1 + Math.round(difficulty() * 9));
  updateStaticControls();
}

// Track writes still pending (the store applies them one at a time).
function persist(promise) {
  state.pendingSaves += 1;
  return Promise.resolve(promise).catch(() => {}).finally(() => { state.pendingSaves -= 1; });
}

let settingsTimer = null;
function saveSettings() {
  clearTimeout(settingsTimer);
  settingsTimer = setTimeout(() => persist(state.store.saveSettings({ ...state.settings })), 150);
}

async function onExport() {
  const text = exportProgress({ cards: state.allCards, settings: state.settings }, new Date(), pack.storage.format);
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${pack.storage.id}-progress-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function onImport(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const data = parseImport(await file.text(), pack.storage.format);
    state.allCards = { ...state.allCards, ...data.cards };
    const byCourse = {};
    for (const [k, c] of Object.entries(data.cards)) (byCourse[k.split(':')[0]] ||= []).push(c);
    for (const [cid, list] of Object.entries(byCourse)) await state.store.saveCards(cid, list);
    state.settings = { ...state.settings, ...data.settings, completed: { ...(state.settings.completed || {}), ...(data.settings.completed || {}) } };
    applySettingsToControls();
    selectCourse(state.settings.course);
    saveSettings();
    $('store-note').textContent = `Imported ${Object.keys(data.cards).length} cards.`;
    newPrompt();
  } catch (err) {
    $('store-note').textContent = err.message || 'That file could not be read.';
  }
}

async function onReset() {
  if (!confirm('Forget all progress in this browser? Export first if you want a copy.')) return;
  await state.store.clear();
  state.allCards = {};
  state.cards = {};
  state.streak = 0;
  state.settings.best = 0;
  state.settings.completed = {};
  state.round = newRound();
  state.extra = false;
  saveSettings();
  renderGrid();
  newPrompt();
}

// ---------------------------------------------------------------- test hook

Object.assign(window.groundSchool, { version: VERSION, state, player, pack, showProgress });
Object.defineProperty(window.groundSchool, 'prompt', { get() { return state.prompt; } });
init().then(() => readyDone(true), (err) => { console.error(err); readyFail(err); });
