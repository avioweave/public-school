// Course completion, computed from the scheduler's Leitner boxes (0-5).
// Pure functions: no page, no storage. The page, the landing cards, the
// catalog and the Progress view all read their numbers from here.
//
// Stages of one course:
//   not-started  no item introduced yet
//   learning     some items introduced
//   learned      every item introduced
//   practiced    every item in box 3 or higher
//   mastered     every item in box 5
// percent = weighted box progress: the sum of every item's box over
// (items x 5), so each right answer that moves an item up shows.

export const MAX_BOX = 5;
export const PRACTICED_BOX = 3;
export const STAGES = ['not-started', 'learning', 'learned', 'practiced', 'mastered'];
export const STAGE_LABELS = {
  'not-started': 'Not started',
  learning: 'Learning',
  learned: 'Learned',
  practiced: 'Practiced',
  mastered: 'Mastered'
};

/** True once the learner has been shown or asked this item (same rule as scheduler.needsIntro). */
export function isIntroduced(card) {
  return !!(card && (card.introducedAt || card.seen));
}

/** The cards of one course, keyed by item id, from the store's '<course>:<item>' keys. */
export function cardsForCourse(allCards, courseId) {
  const prefix = courseId + ':';
  const out = {};
  for (const [k, c] of Object.entries(allCards || {})) if (k.startsWith(prefix)) out[k.slice(prefix.length)] = c;
  return out;
}

/**
 * courseProgress(itemIds, cards) -> {total, introduced, practiced, mastered,
 *   percent (0-100, whole number), fraction (0-1), stage, label, completedAt}
 * cards: keyed by item id. completedAt: for a mastered course, the time of
 * its latest review (ms), else null.
 */
export function courseProgress(itemIds, cards = {}) {
  const ids = [...itemIds];
  const total = ids.length;
  let introduced = 0, practiced = 0, mastered = 0, boxSum = 0, latest = 0;
  for (const id of ids) {
    const c = cards[id];
    if (!isIntroduced(c)) continue;
    introduced += 1;
    const box = Math.max(0, Math.min(MAX_BOX, Math.round(c.box || 0)));
    boxSum += box;
    if (box >= PRACTICED_BOX) practiced += 1;
    if (box >= MAX_BOX) mastered += 1;
    latest = Math.max(latest, c.last || 0, c.introducedAt || 0);
  }
  const fraction = total ? boxSum / (total * MAX_BOX) : 0;
  let stage = 'not-started';
  if (total && introduced) {
    if (introduced < total) stage = 'learning';
    else if (practiced < total) stage = 'learned';
    else if (mastered < total) stage = 'practiced';
    else stage = 'mastered';
  }
  return {
    total, introduced, practiced, mastered, fraction,
    percent: stage === 'mastered' ? 100 : Math.min(99, Math.floor(fraction * 100)),
    stage, label: STAGE_LABELS[stage],
    completedAt: stage === 'mastered' ? latest || null : null
  };
}

/** Progress of a course object ({id, items}) from all stored cards. */
export function progressOf(course, allCards) {
  return courseProgress(course.items.map((i) => i.id), cardsForCourse(allCards, course.id));
}

export function stageAtLeast(stage, min) {
  return STAGES.indexOf(stage) >= STAGES.indexOf(min);
}

/**
 * overallProgress(courses, allCards) -> {courses, started, mastered, percent}
 * percent = the average course percent over the released courses given.
 */
export function overallProgress(courses, allCards) {
  const list = courses.map((c) => progressOf(c, allCards));
  const n = list.length;
  return {
    courses: n,
    started: list.filter((p) => p.stage !== 'not-started').length,
    mastered: list.filter((p) => p.stage === 'mastered').length,
    percent: n ? Math.round(list.reduce((s, p) => s + p.fraction, 0) / n * 100) : 0
  };
}

/**
 * pathProgress(path, coursesById, allCards) -> {id, title, line, total,
 *   released, mastered, percent, text, rows: [{id, released, progress}]}
 * Courses not released yet show as coming soon and do not count against the
 * percent. coursesById: Map of released course id -> course.
 */
export function pathProgress(path, coursesById, allCards) {
  const rows = path.courses.map((id) => {
    const course = coursesById.get(id);
    return { id, released: !!course, course: course || null, progress: course ? progressOf(course, allCards) : null };
  });
  const rel = rows.filter((r) => r.released);
  const mastered = rel.filter((r) => r.progress.stage === 'mastered').length;
  const percent = rel.length ? Math.round(rel.reduce((s, r) => s + r.progress.fraction, 0) / rel.length * 100) : 0;
  return {
    id: path.id, title: path.title, line: path.line || '',
    total: rows.length, released: rel.length, mastered, percent,
    text: `${mastered} of ${rel.length} released course${rel.length === 1 ? '' : 's'} mastered`,
    rows
  };
}

/**
 * nextUp(order, coursesById, allCards, requiresOf) -> course id | null
 * The first released course, in teaching order, that is not mastered and
 * whose released prerequisites are at least practiced. When every candidate
 * waits on a prerequisite, the first course that is not mastered. null when
 * every released course is mastered.
 * requiresOf(id) -> [ids] (optional).
 */
export function nextUp(order, coursesById, allCards, requiresOf = () => []) {
  const prog = new Map();
  const p = (id) => {
    if (!prog.has(id)) prog.set(id, progressOf(coursesById.get(id), allCards));
    return prog.get(id);
  };
  const ids = order.filter((id) => coursesById.has(id));
  for (const id of coursesById.keys()) if (!ids.includes(id)) ids.push(id);
  const open = ids.filter((id) => p(id).stage !== 'mastered');
  const ready = open.find((id) => (requiresOf(id) || []).filter((r) => coursesById.has(r)).every((r) => stageAtLeast(p(r).stage, 'practiced')));
  return ready || open[0] || null;
}
