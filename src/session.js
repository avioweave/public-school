// Practice in rounds, with a break at the end of each round, and an end to
// the course for now once nothing is due. Pure functions: the page keeps one
// round object and asks these what to show.
//
// - A round is a number of answered prompts (intro cards don't count).
//   Setting: 10, 20 (default), 40, or 0 = no limit.
// - At the end of a round the page shows a break card that waits forever and
//   scores nothing.
// - "All caught up": every item has been introduced and nothing is due for a
//   while (CAUGHT_UP_MIN_MS). Items due within a minute or two are not a
//   reason to stop; the drill takes them.

export const ROUND_SIZES = [10, 20, 40, 0];
export const DEFAULT_ROUND_SIZE = 20;
export const CAUGHT_UP_MIN_MS = 3 * 60e3;

/** A stored setting -> a round size (0 = no limit). Unknown values get the default. */
export function roundSize(setting) {
  if (setting === null || setting === undefined || setting === '') return DEFAULT_ROUND_SIZE;
  const n = Number(setting);
  return ROUND_SIZES.includes(n) ? n : DEFAULT_ROUND_SIZE;
}

export function roundLabel(size) {
  return size ? `${size} questions` : 'No limit';
}

export function newRound(now = Date.now()) {
  return { answered: 0, firstTry: 0, learned: [], start: {}, startedAt: now, notes: [] };
}

/** An intro card was completed: a new item met in this round. */
export function noteIntro(round, id, boxBefore = 0) {
  const r = { ...round, learned: round.learned.includes(id) ? round.learned : [...round.learned, id], start: { ...round.start } };
  if (!(id in r.start)) r.start[id] = boxBefore;
  return r;
}

/**
 * One answered prompt. before: {itemId: box before this answer}.
 * firstTry: right without a "?" reveal.
 */
export function noteAnswer(round, { items = [], correct = false, learning = false, before = {} }) {
  const start = { ...round.start };
  for (const id of items) if (!(id in start)) start[id] = before[id] ?? 0;
  return { ...round, start, answered: round.answered + 1, firstTry: round.firstTry + (correct && !learning ? 1 : 0) };
}

export function noteMilestones(round, notes) {
  return notes.length ? { ...round, notes: [...round.notes, ...notes] } : round;
}

export function roundDone(round, size) {
  return size > 0 && round.answered >= size;
}

/**
 * roundSummary(round, cards) -> {answered, learned, firstTry, up, down, notes}
 * up/down: items whose box ended higher/lower than where it started this round.
 */
export function roundSummary(round, cards) {
  let up = 0, down = 0;
  for (const [id, b0] of Object.entries(round.start)) {
    const b1 = cards[id] ? cards[id].box || 0 : 0;
    if (b1 > b0) up += 1;
    else if (b1 < b0) down += 1;
  }
  return { answered: round.answered, learned: round.learned.length, firstTry: round.firstTry, up, down, notes: round.notes.slice() };
}

/**
 * caughtUp(itemIds, cards, now) -> {caughtUp, nextDue}
 * nextDue: the soonest due time (ms) over the course, or null with no cards.
 */
export function caughtUp(itemIds, cards, now = Date.now(), minMs = CAUGHT_UP_MIN_MS) {
  let nextDue = null;
  for (const id of itemIds) {
    const c = cards[id];
    if (!c || (!c.introducedAt && !c.seen)) return { caughtUp: false, nextDue: null };
    const due = c.due || 0;
    if (nextDue === null || due < nextDue) nextDue = due;
  }
  if (nextDue === null) return { caughtUp: false, nextDue: null };
  return { caughtUp: nextDue - now >= minMs, nextDue };
}

/** "in about 10 minutes", "in about 2 hours", "tomorrow", "in 3 days". */
export function comeBackText(nextDue, now = Date.now()) {
  const ms = Math.max(0, nextDue - now);
  const min = Math.round(ms / 60e3);
  if (min < 2) return 'in a minute or two';
  if (min < 55) return `in about ${Math.round(min / 5) * 5 || min} minutes`;
  const hours = Math.round(ms / 3600e3);
  const a = new Date(now), b = new Date(nextDue);
  const dayDiff = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  if (dayDiff <= 0) return hours <= 1 ? 'in about an hour' : `in about ${hours} hours`;
  if (dayDiff === 1) return hours < 12 ? `in about ${hours} hours` : 'tomorrow';
  return `in ${dayDiff} days`;
}

/**
 * milestones(before, after) -> [short notes]
 * before/after: {stage, mastered (items at box 5), levels (unlocked count)}.
 * Only firsts and step-ups: no streaks, no guilt.
 */
export function milestones(before, after) {
  const out = [];
  if (!before || !after) return out;
  if (before.mastered === 0 && after.mastered > 0) out.push('Nice work: your first item is mastered.');
  if (after.levels > before.levels) out.push('Nice work: a new level is unlocked.');
  const order = ['not-started', 'learning', 'learned', 'practiced', 'mastered'];
  if (order.indexOf(after.stage) > order.indexOf(before.stage) && order.indexOf(after.stage) >= 2) {
    out.push({
      learned: 'Nice work: you have met every item in this course.',
      practiced: 'Nice work: every item is practiced (box 3 or higher).',
      mastered: 'Course mastered. Well done.'
    }[after.stage]);
  }
  return out;
}
