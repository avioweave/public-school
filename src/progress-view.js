// The Progress view (#/progress) and the slim progress bars on course cards.
// Numbers come from src/progress.js; titles, order and paths from the pack's
// catalog (src/catalog-data.js). Nothing here leaves the browser.
import { progressOf, overallProgress, pathProgress, nextUp, STAGE_LABELS } from './progress.js';
import { PATHS, teachingOrder, titleOf, requiresOf } from './catalog-data.js';

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

export const PROGRESS_HASH = '#/progress';
export const progressRoute = (hash) => /^#\/progress\/?$/.test(hash || '');

export function formatDate(ms) {
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * A progress bar with its stage label: p = courseProgress(...) (+ completedAt).
 * slim: the one-line version for course cards.
 */
export function progressBar(p, { slim = false, label = 'Progress' } = {}) {
  const wrap = el('div', `pbar-wrap stage-${p.stage}` + (slim ? ' slim' : ''));
  wrap.dataset.stage = p.stage;
  wrap.dataset.percent = String(p.percent);
  const bar = el('div', 'pbar');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', String(p.percent));
  bar.setAttribute('aria-label', `${label}: ${p.percent}%, ${STAGE_LABELS[p.stage]}`);
  const fill = el('span');
  fill.style.width = p.percent + '%';
  bar.append(fill);
  const line = el('p', 'pbar-label');
  const stage = el('span', 'pbar-stage', (p.stage === 'mastered' ? '✓ ' : '') + STAGE_LABELS[p.stage]);
  line.append(stage, ' ', el('span', 'pbar-pct', p.percent + '%'));
  if (p.stage === 'mastered' && p.completedAt) line.append(' ', el('span', 'pbar-done', 'Completed ' + formatDate(p.completedAt)));
  wrap.append(bar, line);
  return wrap;
}

/** progressFor(id) for cards: the course's progress, with the saved completion date when there is one. */
export function makeProgressFor(courses, allCards, completed = {}) {
  const byId = new Map(courses.map((c) => [c.id, c]));
  return (id) => {
    const c = byId.get(id);
    if (!c) return null;
    const p = progressOf(c, allCards);
    if (p.stage === 'mastered' && completed[id]) p.completedAt = completed[id];
    return p;
  };
}

function section(cls, title, id) {
  const s = el('section', 'prog-section ' + cls);
  const h = el('h2', 'prog-h2', title);
  h.id = id;
  s.setAttribute('aria-labelledby', id);
  s.append(h);
  return s;
}

function courseLink(id, title) {
  const a = el('a', 'prog-course-link', title);
  a.href = '#' + encodeURIComponent(id);
  return a;
}

/**
 * Draw the Progress view. opts: { courses, allCards, completed }.
 * Returns { overall, next, paths } for tests.
 */
export function renderProgress(root, { courses, allCards, completed = {} }) {
  root.innerHTML = '';
  const progressFor = makeProgressFor(courses, allCards, completed);
  const byId = new Map(courses.map((c) => [c.id, c]));
  const order = teachingOrder(courses);

  const nav = el('nav', 'cat-top');
  const back = el('a', 'cat-back', '← Courses');
  back.href = '#';
  back.id = 'progress-back';
  nav.append(back);
  root.append(nav);
  const head = el('div', 'landing-head');
  const h1 = el('h1', null, 'Your progress');
  h1.id = 'progress-title';
  head.append(h1, el('p', 'landing-intro', 'Worked out from your answers in this browser. Nothing leaves it; Export in any course keeps a copy.'));
  root.append(head);

  const top = el('div', 'prog-top');
  // Overall.
  const overall = overallProgress(courses, allCards);
  const ov = section('prog-overall card-ish', 'Overall', 'prog-overall-h');
  ov.append(el('p', 'prog-big', overall.percent + '%'));
  ov.append(progressBar({ stage: overall.mastered === overall.courses && overall.courses ? 'mastered' : overall.started ? 'learning' : 'not-started', percent: overall.percent }, { label: 'Overall progress' }));
  ov.append(el('p', 'prog-sub', `${overall.mastered} of ${overall.courses} released course${overall.courses === 1 ? '' : 's'} mastered · ${overall.started} started`));
  top.append(ov);

  // Next up.
  const next = nextUp(order, byId, allCards, requiresOf);
  const nx = section('prog-next card-ish', 'Next up', 'prog-next-h');
  nx.id = 'next-up';
  if (next) {
    nx.dataset.course = next;
    const h3 = el('h3', 'prog-next-title');
    h3.append(courseLink(next, titleOf(next, courses)));
    nx.append(h3, progressBar(progressFor(next), { label: titleOf(next, courses) }));
    const req = requiresOf(next).filter((r) => byId.has(r));
    nx.append(el('p', 'prog-sub', req.length
      ? `The first course in teaching order you have not mastered yet. It builds on ${req.map((r) => titleOf(r, courses)).join(' and ')}.`
      : 'The first course in teaching order you have not mastered yet.'));
    const open = el('a', 'prog-open', 'Open it →');
    open.href = '#' + encodeURIComponent(next);
    open.id = 'next-up-open';
    nx.append(open);
  } else {
    nx.append(el('p', 'prog-sub', 'Every released course is mastered. New courses show up here when they are released.'));
  }
  top.append(nx);
  root.append(top);

  // Paths.
  const paths = PATHS.map((p) => pathProgress(p, byId, allCards));
  if (paths.length) {
    const ps = section('prog-paths', 'Paths', 'prog-paths-h');
    const ul = el('ul', 'prog-path-list');
    for (const p of paths) {
      const li = el('li', 'prog-path card-ish');
      li.dataset.path = p.id;
      li.append(el('h3', 'prog-path-title', p.title));
      if (p.line) li.append(el('p', 'prog-sub', p.line));
      li.append(progressBar({ stage: p.released && p.mastered === p.released ? 'mastered' : p.percent ? 'learning' : 'not-started', percent: p.percent }, { slim: true, label: p.title }));
      li.append(el('p', 'prog-path-count', p.text + (p.total > p.released ? ` · ${p.total - p.released} coming soon` : '')));
      const chips = el('ol', 'prog-chips');
      for (const r of p.rows) {
        const c = el('li', 'prog-chip ' + (r.released ? 'stage-' + r.progress.stage : 'soon'));
        c.dataset.course = r.id;
        if (r.released) {
          c.append(courseLink(r.id, titleOf(r.id, courses)));
          c.append(' ', el('span', 'chip-stage', (r.progress.stage === 'mastered' ? '✓ ' : '') + STAGE_LABELS[r.progress.stage]));
        } else {
          c.append(el('span', 'chip-title', titleOf(r.id, courses)), ' ', el('span', 'chip-stage', 'Coming soon'));
        }
        chips.append(c);
      }
      li.append(chips);
      ul.append(li);
    }
    ps.append(ul);
    root.append(ps);
  }

  // Every released course.
  const cs = section('prog-courses', 'Courses', 'prog-courses-h');
  const ul = el('ul', 'prog-rows');
  for (const id of order.filter((x) => byId.has(x))) {
    const li = el('li', 'prog-row');
    li.dataset.course = id;
    const name = el('div', 'prog-row-name');
    name.append(courseLink(id, titleOf(id, courses)));
    li.append(name, progressBar(progressFor(id), { slim: true, label: titleOf(id, courses) }));
    ul.append(li);
  }
  cs.append(ul);
  root.append(cs);
  return { overall, next, paths };
}
