// Course catalog data for the landing page, the Course catalog pages and the
// Progress view. The engine knows no topic: the active pack hands it its
// catalog file (pack.json "catalog") through setCatalog().
//
// catalog.json: { statuses, sections, groups, paths, text, courses[] }
// - A course whose id is in the pack's COURSES registry is released: its
//   status is derived here, never typed into the JSON.
// - art: true means <art>/640/<id>.webp and <art>/1280/<id>.webp exist (2:1,
//   640x320 and 1280x640). Without art a card gets a CSS placeholder.
// - paths: [{ id, title, line, courses: [ids] }] for the Progress view.
// - requires (on a course): ids that should be practiced first ("Next up").
// - text: the catalog's own wording (see TEXT_DEFAULTS).
//
// The exports below are live bindings: they change when setCatalog() runs.

export const TEXT_DEFAULTS = {
  catalogIntro: 'Every course idea, {count} in {groups} groups: the ones you can open today, the ones being built, and the ones we are thinking about. Each course has a notes page.',
  plannedLine: 'Next on the course list.',
  bonusBanner: 'Made-up fun. Everything here is a joke, not real advice.',
  bonusNotes: 'Bonus: made-up fun. None of this is real.',
  factKey: '“To be verified when built” marks a real-world fact nobody has checked yet. “Checked” names the source it was checked against.',
  noSources: 'Hands-on guides; no document applies.',
  consideringFiction: 'Made-up fun: jokes, not real advice.'
};

export let STATUS_LABELS = {};
export let STATUS_ORDER = [];
export let SECTIONS = [];
export let IDEAS = [];
export let GROUPS = [];
export let PATHS = [];
export let CURRICULUM = [];
export let FUTURE_IDEAS = [];
export let TEXT = { ...TEXT_DEFAULTS };
export let ART_BASE = 'art/';
export const ART_SIZES = [640, 1280];
let GROUP_BY_SLUG = new Map();

/** Load a catalog. art: the pack's art folder, relative to the page (ends in /). */
export function setCatalog(data, { art = 'art/' } = {}) {
  STATUS_LABELS = data.statuses;
  STATUS_ORDER = Object.keys(data.statuses);
  SECTIONS = data.sections;
  IDEAS = data.courses;
  GROUPS = [...(data.groups || [])].sort((a, b) => a.order - b.order);
  PATHS = data.paths || [];
  TEXT = { ...TEXT_DEFAULTS, ...(data.text || {}) };
  ART_BASE = art.endsWith('/') ? art : art + '/';
  GROUP_BY_SLUG = new Map(GROUPS.map((g) => [g.slug, g]));
  // The landing page rows: the "curriculum" section, in teaching order.
  CURRICULUM = IDEAS.filter((c) => c.section === 'curriculum')
    .map((c) => ({ id: c.id, title: c.title, line: c.summary, art: c.art, group: c.group }));
  // Every other idea; group = section id.
  FUTURE_IDEAS = IDEAS.filter((c) => c.section !== 'curriculum')
    .map((c) => ({ id: c.id, title: c.title, group: c.section, art: c.art }));
}

/** A catalog text with {name} placeholders filled in. */
export function text(key, vars = {}) {
  return String(TEXT[key] ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export const groupOf = (id) => GROUP_BY_SLUG.get(IDEAS.find((c) => c.id === id)?.group) || null;

/** Prerequisites of a course (catalog "requires"). */
export const requiresOf = (id) => IDEAS.find((c) => c.id === id)?.requires || [];

export function artFor(id) {
  return {
    src: `${ART_BASE}640/${id}.webp`,
    srcset: ART_SIZES.map((w) => `${ART_BASE}${w}/${id}.webp ${w}w`).join(', '),
    width: 1280,
    height: 640
  };
}

/**
 * Cards for the landing page, in curriculum order. A released course that
 * isn't in the curriculum yet (an id changed on release) is added at the end,
 * so it is never hidden.
 */
export function catalog(courses) {
  const byId = new Map(courses.map((c) => [c.id, c]));
  const cards = CURRICULUM.map((row, i) => {
    const course = byId.get(row.id);
    byId.delete(row.id);
    return {
      id: row.id,
      number: i + 1,
      released: !!course,
      title: course ? course.title : row.title,
      line: row.line || (course ? firstSentence(course.summary) : ''),
      art: row.art ? artFor(row.id) : null,
      group: GROUP_BY_SLUG.get(row.group)?.title || '',
      groupSlug: row.group,
      course: course || null
    };
  });
  for (const course of byId.values()) {
    cards.push({ id: course.id, number: cards.length + 1, released: true, title: course.title,
      line: firstSentence(course.summary), art: null, group: '', groupSlug: '', course });
  }
  return cards;
}

/**
 * The home page by category: { groups: [{slug, title, cards}] } holds the big
 * cards (released first, then building / coming soon, each in teaching order),
 * only for groups that have some; { considering: [{slug, title, fiction, ideas}] }
 * lists every idea being considered, by group, with the made-up bonus last.
 */
export function landingSections(courses) {
  const cards = catalog(courses);
  const rank = (c) => (c.released ? 0 : 1);
  const groups = GROUPS.map((g) => ({ slug: g.slug, title: g.title,
    cards: cards.filter((c) => c.groupSlug === g.slug).sort((a, b) => rank(a) - rank(b) || a.number - b.number) }));
  const loose = cards.filter((c) => !GROUP_BY_SLUG.has(c.groupSlug)); // registered with no catalog row yet
  if (loose.length && groups.length) groups[0].cards.push(...loose);
  const registered = new Set(courses.map((c) => c.id));
  const considering = GROUPS.map((g) => ({ slug: g.slug, title: g.fiction ? 'Made-up fun' : g.title, fiction: !!g.fiction,
    ideas: IDEAS.filter((i) => i.group === g.slug && !registered.has(i.id) && (i.status === 'considering' || i.status === 'bonus'))
      .map((i) => ({ id: i.id, title: i.title, summary: i.summary, status: i.status, art: i.art ? artFor(i.id) : null })) }))
    .filter((g) => g.ideas.length)
    .sort((a, b) => Number(a.fiction) - Number(b.fiction));
  return { groups: groups.filter((g) => g.cards.length), considering };
}

/** Course ids in teaching order: the curriculum rows, then any other released course. */
export function teachingOrder(courses) {
  return catalog(courses).map((c) => c.id);
}

/** The title of any id: the released course's title, else the catalog's. */
export function titleOf(id, courses = []) {
  return courses.find((c) => c.id === id)?.title || IDEAS.find((c) => c.id === id)?.title || id;
}

/** The status shown for an idea: released when registered, else the JSON status. */
export function statusOf(idea, courses) {
  return courses.some((c) => c.id === idea.id) ? 'released' : idea.status;
}

/**
 * The whole catalog for the Course catalog page: sections in the seed order,
 * each with its cards. The "curriculum" section splits into Released,
 * Building now and Coming soon (in teaching order), so a course moves to
 * Released by itself when it is registered.
 */
export function catalogSections(courses) {
  const byId = new Map(courses.map((c) => [c.id, c]));
  const card = (idea) => {
    const course = byId.get(idea.id) || null;
    const status = course ? 'released' : idea.status;
    return { ...idea, title: course ? course.title : idea.title, status, label: STATUS_LABELS[status],
      art: idea.art ? artFor(idea.id) : null, groupTitle: GROUP_BY_SLUG.get(idea.group)?.title || '', course };
  };
  const out = [];
  for (const s of SECTIONS) {
    const cards = IDEAS.filter((c) => c.section === s.id).map(card);
    if (s.id === 'curriculum') {
      const known = new Set(IDEAS.map((c) => c.id));
      // A registered course with no catalog row still shows (the unit test fails until it gets one).
      for (const c of courses) {
        if (!known.has(c.id)) cards.push(card({ id: c.id, title: c.title, section: 'curriculum', status: 'building',
          summary: firstSentence(c.summary), notes: '', cover: [], related: [], sources: [], art: false, group: GROUPS[0]?.slug || '' }));
      }
      out.push({ id: 'released', title: 'Released', line: 'Open a course and start drilling.', cards: cards.filter((c) => c.status === 'released') });
      out.push({ id: 'building', title: 'Building now', line: 'Being written right now.', cards: cards.filter((c) => c.status === 'building') });
      out.push({ id: 'planned', title: 'Coming soon', line: s.plannedLine || text('plannedLine'), cards: cards.filter((c) => c.status === 'planned') });
    } else out.push({ ...s, cards });
  }
  return out;
}

/**
 * The catalog by display group: [{slug, title, order, line, art, fiction, cards,
 * total, released, mix: {status: count}, cover}] in group order. cover = the
 * group art, or (until it arrives) the first course images for a collage.
 */
export function catalogGroups(courses) {
  const cards = catalogSections(courses).flatMap((s) => s.cards);
  return GROUPS.map((g) => {
    const list = cards.filter((c) => c.group === g.slug);
    const mix = {};
    for (const s of STATUS_ORDER) { const n = list.filter((c) => c.status === s).length; if (n) mix[s] = n; }
    return { ...g, fiction: !!g.fiction, cards: list, total: list.length, released: mix.released || 0, mix,
      art: g.art ? artFor(g.art) : null, collage: list.filter((c) => c.art).slice(0, 4).map((c) => c.art) };
  });
}

/** One idea for its notes page (null when the id is unknown). */
export function ideaById(id, courses) {
  for (const s of catalogSections(courses)) {
    for (const c of s.cards) if (c.id === id) return { ...c, sectionTitle: s.title, fiction: !!s.fiction };
  }
  return null;
}

function firstSentence(s = '') {
  const m = /^(.+?[.!?])(\s|$)/.exec(s);
  return m ? m[1] : s;
}
