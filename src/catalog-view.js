// The Course catalog (#/catalog) and one notes page per idea (#/catalog/<id>).
// Data: the pack's catalog through src/catalog-data.js. The catalog may
// scroll (it is a catalog); course views still must fit the screen.
import { catalogGroups, ideaById, STATUS_LABELS, STATUS_ORDER, IDEAS, text } from './catalog-data.js';
import { progressBar } from './progress-view.js';

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

export const catalogHref = (id) => '#/catalog/' + encodeURIComponent(id);

export const groupHref = (slug) => '#/catalog/group/' + encodeURIComponent(slug);

/** Parse the hash: { view: 'catalog' } | { view: 'group', slug } | { view: 'notes', id } | null. */
export function catalogRoute(hash) {
  const g = /^#\/catalog\/group\/([^/?#]+)\/?$/.exec(hash || '');
  if (g) return { view: 'group', slug: decodeURIComponent(g[1]) };
  const m = /^#\/catalog(?:\/([^/?#]+))?\/?$/.exec(hash || '');
  if (!m) return null;
  return m[1] ? { view: 'notes', id: decodeURIComponent(m[1]) } : { view: 'catalog' };
}

function badge(status) {
  return el('span', 'badge badge-' + status, STATUS_LABELS[status]);
}

function artNode(card, sizes) {
  if (!card.art) {
    const ph = el('div', 'cc-art cat-ph');
    ph.setAttribute('aria-hidden', 'true');
    return ph;
  }
  const img = document.createElement('img');
  img.src = card.art.src;
  img.srcset = card.art.srcset;
  img.sizes = sizes;
  img.width = card.art.width;
  img.height = card.art.height;
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.className = 'cc-art';
  return img;
}

const CARD_SIZES = '(max-width: 580px) calc(100vw - 32px), (max-width: 920px) calc(50vw - 30px), (max-width: 1240px) calc(33vw - 30px), 360px';

function catalogCard(card, progressFor) {
  const li = el('li');
  li.dataset.status = card.status;
  const art = el('article', 'course-card cat-card' + (card.status === 'released' ? '' : ' dim') + (card.status === 'bonus' ? ' is-bonus' : ''));
  art.dataset.course = card.id;
  art.dataset.status = card.status;
  art.append(artNode(card, CARD_SIZES));
  const body = el('div', 'cc-body');
  const h = el('h3');
  const a = el('a', 'cat-link', card.title);
  // Released cards open the course; every other card opens its notes page.
  a.href = card.status === 'released' ? '#' + encodeURIComponent(card.id) : catalogHref(card.id);
  h.append(a);
  const line = el('p', 'cc-line', card.summary);
  const foot = el('p', 'cat-foot');
  foot.append(badge(card.status));
  const notes = el('a', 'cat-notes', 'Notes');
  notes.href = catalogHref(card.id);
  notes.setAttribute('aria-label', `Notes: ${card.title}`);
  foot.append(notes);
  body.append(h, line);
  // Released courses: a slim progress bar and the stage (a checkmark when mastered).
  if (card.status === 'released' && progressFor) body.append(progressBar(progressFor(card.id), { slim: true }));
  body.append(foot);
  art.append(body);
  li.append(art);
  return li;
}

const byStatus = (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);

function filterBar(cards, filter, onFilter) {
  const bar = el('div', 'cat-filter');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Show by status');
  bar.append(el('span', 'cat-filter-label', 'Show:'));
  for (const s of ['all', ...STATUS_ORDER]) {
    const n = s === 'all' ? cards.length : cards.filter((c) => c.status === s).length;
    if (s !== 'all' && !n) continue;
    const b = el('button', 'cat-filter-btn', `${s === 'all' ? 'All' : STATUS_LABELS[s]} (${n})`);
    b.type = 'button';
    b.dataset.filter = s;
    b.setAttribute('aria-pressed', String(filter === s));
    b.addEventListener('click', () => onFilter(s));
    bar.append(b);
  }
  return bar;
}

function mixLine(g) {
  const bar = el('div', 'mix-bar');
  bar.setAttribute('aria-hidden', 'true');
  for (const [s, n] of Object.entries(g.mix)) {
    const seg = el('span', 'mix-seg mix-' + s);
    seg.style.flexGrow = String(n);
    bar.append(seg);
  }
  const text = el('p', 'mix-text', Object.entries(g.mix).map(([s, n]) => `${n} ${STATUS_LABELS[s]}`).join(' · '));
  return [bar, text];
}

function groupArt(g) {
  if (g.art) return artNode({ art: g.art }, CARD_SIZES);
  if (g.collage.length) {
    // Until the group art arrives: a collage of the group's first course images.
    const box = el('div', 'cc-art group-collage n' + g.collage.length);
    box.setAttribute('aria-hidden', 'true');
    for (const a of g.collage) {
      const img = document.createElement('img');
      img.src = a.src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      box.append(img);
    }
    return box;
  }
  const ph = el('div', 'cc-art cat-ph');
  ph.setAttribute('aria-hidden', 'true');
  return ph;
}

function groupCard(g) {
  const li = el('li');
  const a = el('a', 'course-card group-card' + (g.fiction ? ' is-bonus' : '') + (g.released ? '' : ' none-released'));
  a.href = groupHref(g.slug);
  a.dataset.group = g.slug;
  // The cover with the title over its left third (dark gradient keeps it readable).
  const cover = el('div', 'group-cover');
  cover.append(groupArt(g));
  const shade = el('div', 'group-shade');
  shade.append(el('h3', 'group-title', g.title));
  cover.append(shade);
  a.append(cover);
  const body = el('div', 'cc-body');
  body.append(el('p', 'cc-line', g.line));
  const count = el('p', 'group-count', `${g.released} / ${g.total} released`);
  count.setAttribute('aria-label', `${g.released} of ${g.total} courses released`);
  body.append(count, ...mixLine(g));
  a.append(body);
  li.append(a);
  return li;
}

function bonusBanner(text) {
  const b = el('p', 'bonus-banner', text);
  b.setAttribute('role', 'note');
  return b;
}


/**
 * Draw the catalog into root. opts: { filter: 'all' | status, group: slug | null, onFilter(status) }.
 * No group: the group cards (or, with a status filter, matching courses from every group).
 * A group: its courses, filtered.
 */
export function renderCatalog(root, courses, { filter = 'all', group = null, onFilter, progressFor = null }) {
  root.innerHTML = '';
  const groups = catalogGroups(courses);
  const all = groups.flatMap((g) => g.cards);
  const nav = el('nav', 'cat-top');
  const back = el('a', 'cat-back', group ? '← All groups' : '← Courses');
  back.href = group ? '#/catalog' : '#';
  back.id = 'catalog-back';
  nav.append(back);
  root.append(nav);
  const g = group ? groups.find((x) => x.slug === group) : null;
  const head = el('div', 'landing-head');
  const h1 = el('h1', null, g ? g.title : group ? 'No such group' : 'Course catalog');
  h1.id = 'catalog-title';
  root.dataset.group = g ? g.slug : '';
  head.append(h1, el('p', 'landing-intro', g ? g.line : group ? `There is no group called “${group}”.` :
    text('catalogIntro', { count: all.length, groups: groups.length })));
  root.append(head);
  if (group && !g) return;
  if (g?.fiction) root.append(bonusBanner(text('bonusBanner')));
  const scope = g ? g.cards : all;
  root.append(filterBar(scope, filter, onFilter));

  if (g) {
    const ul = el('ul', 'course-cards cat-cards');
    ul.setAttribute('aria-label', g.title);
    for (const c of [...g.cards].sort(byStatus)) if (filter === 'all' || c.status === filter) ul.append(catalogCard(c, progressFor));
    root.append(ul);
    return;
  }
  if (filter === 'all') {
    const real = groups.filter((x) => !x.fiction);
    const ul = el('ul', 'course-cards group-cards');
    ul.setAttribute('aria-label', 'Course groups');
    for (const x of real) ul.append(groupCard(x));
    root.append(ul);
    for (const x of groups.filter((y) => y.fiction)) {
      const sec = el('section', 'cat-section bonus');
      sec.dataset.section = x.slug;
      const h2 = el('h2', 'cat-h2', 'Bonus');
      h2.id = 'cat-bonus-' + x.slug;
      sec.setAttribute('aria-labelledby', h2.id);
      const ul2 = el('ul', 'course-cards group-cards');
      ul2.append(groupCard(x));
      sec.append(h2, bonusBanner(text('bonusBanner')), ul2);
      root.append(sec);
    }
    return;
  }
  // A status filter across every group: one section per group with matches.
  for (const x of groups) {
    const cards = x.cards.filter((c) => c.status === filter);
    if (!cards.length) continue;
    const sec = el('section', 'cat-section' + (x.fiction ? ' bonus' : ''));
    sec.dataset.section = x.slug;
    const h2 = el('h2', 'cat-h2');
    const a = el('a', null, x.title);
    a.href = groupHref(x.slug);
    h2.append(a);
    h2.id = 'cat-' + x.slug;
    sec.setAttribute('aria-labelledby', h2.id);
    sec.append(h2);
    if (x.fiction) sec.append(bonusBanner(text('bonusBanner')));
    const ul = el('ul', 'course-cards cat-cards');
    for (const c of cards) ul.append(catalogCard(c, progressFor));
    sec.append(ul);
    root.append(sec);
  }
}

function factMark(item) {
  if (typeof item === 'string') return [item, null];
  if (item.verify) {
    const m = el('span', 'mark mark-verify', 'to be verified when built');
    return [item.text, m];
  }
  const m = el('span', 'mark mark-checked', `checked: ${item.checked} (${item.on})`);
  return [item.text, m];
}

/** Draw the notes page for id into root. Returns the idea, or null when unknown. */
export function renderNotes(root, id, courses) {
  root.innerHTML = '';
  const nav = el('nav', 'cat-top');
  const back = el('a', 'cat-back', '← Course catalog');
  back.href = '#/catalog';
  back.id = 'notes-back';
  nav.append(back);
  root.append(nav);
  const idea = ideaById(id, courses);
  if (!idea) {
    const h1 = el('h1', 'notes-title', 'No such course idea');
    h1.id = 'notes-title';
    root.append(h1, el('p', 'notes-summary', `There is no course idea called “${id}”. The catalog lists them all.`));
    return null;
  }
  const art = el('article', 'notes' + (idea.fiction ? ' is-bonus' : ''));
  art.dataset.course = idea.id;
  if (idea.fiction) {
    const banner = el('p', 'bonus-banner', text('bonusNotes'));
    banner.setAttribute('role', 'note');
    art.append(banner);
  }
  const top = el('div', 'notes-top');
  const pic = el('div', 'notes-art' + (idea.status === 'released' ? '' : ' dim'));
  pic.append(artNode(idea, '(max-width: 760px) calc(100vw - 32px), 560px'));
  const intro = el('div', 'notes-intro');
  const h1 = el('h1', 'notes-title', idea.title);
  h1.id = 'notes-title';
  const meta = el('p', 'notes-meta');
  const gl = el('a', 'notes-group', idea.groupTitle);
  gl.href = groupHref(idea.group);
  gl.id = 'notes-group';
  meta.append(badge(idea.status), gl);
  intro.append(meta, h1, el('p', 'notes-summary', idea.summary));
  if (idea.course) {
    const open = el('a', 'notes-open', 'Open the course →');
    open.href = '#' + encodeURIComponent(idea.id);
    open.id = 'notes-open';
    intro.append(open);
  }
  top.append(pic, intro);
  art.append(top);

  const cols = el('div', 'notes-cols');
  const left = el('section', 'notes-block');
  left.append(el('h2', null, idea.status === 'released' ? 'What it covers' : idea.fiction ? 'What it would cover (allegedly)' : 'What it would cover'));
  const ul = el('ul', 'notes-cover');
  let marked = false;
  for (const item of idea.cover) {
    const [text, mark] = factMark(item);
    const li = el('li', null, text);
    if (mark) { li.append(' ', mark); marked = true; }
    ul.append(li);
  }
  left.append(ul);
  if (marked) {
    left.append(el('p', 'notes-key', text('factKey')));
  }
  cols.append(left);

  const right = el('div', 'notes-side');
  if (idea.related.length) {
    const rel = el('section', 'notes-block');
    rel.append(el('h2', null, 'Related courses'));
    const rl = el('ul', 'notes-related');
    for (const rid of idea.related) {
      const r = ideaById(rid, courses);
      if (!r) continue;
      const li = el('li');
      const a = el('a', null, r.title);
      a.href = catalogHref(r.id);
      li.append(a, ' ', badge(r.status));
      rl.append(li);
    }
    rel.append(rl);
    right.append(rel);
  }
  const src = el('section', 'notes-block');
  src.append(el('h2', null, idea.fiction ? 'Sources (also made up)' : idea.course ? 'Sources' : 'Sources to use'));
  const sl = el('ul', 'notes-sources');
  const sources = idea.course?.sources?.length ? idea.course.sources : idea.sources.map((t) => ({ title: t }));
  for (const s of sources) {
    const li = el('li');
    if (s.url) { const a = el('a', null, s.title); a.href = s.url; a.rel = 'noopener'; li.append(a); } else li.textContent = s.title;
    sl.append(li);
  }
  if (!sources.length) sl.append(el('li', null, text('noSources')));
  src.append(sl);
  right.append(src);
  cols.append(right);
  art.append(cols);
  root.append(art);
  return idea;
}

export const allIdeaIds = () => IDEAS.map((c) => c.id);
