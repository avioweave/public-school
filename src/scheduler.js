// Spaced repetition for every graded item (each letter and digit).
//
// A Leitner box system: a correct, quick answer moves an item up one box; a
// slow correct answer keeps it where it is; a miss sends it back to box 1.
// Higher boxes wait longer before the item comes back. Items that are due,
// low in the boxes, or often missed are picked more often.

export const BOXES = 6; // 0 = new, 1..5 = learning to mastered
// Wait before an item in each box is due again, in milliseconds.
export const INTERVALS = [0, 20e3, 2 * 60e3, 10 * 60e3, 24 * 3600e3, 4 * 24 * 3600e3];
// Seconds per spoken token that still count as a quick answer.
export const QUICK_SECONDS_PER_TOKEN = 2.5;
export const QUICK_SECONDS_BASE = 3;

export function newCard(id) {
  return { id, box: 0, due: 0, seen: 0, right: 0, wrong: 0, lapses: 0, streak: 0, avgMs: 0, last: 0 };
}

/**
 * review(card, {correct, ms, tokens, now}) -> new card (input unchanged).
 * ms: response time; tokens: how many spoken tokens the answer covered.
 */
export function review(card, { correct, ms = 0, tokens = 1, now = Date.now() }) {
  const c = { ...card };
  c.seen += 1;
  c.last = now;
  c.avgMs = c.avgMs ? Math.round(c.avgMs * 0.7 + ms * 0.3) : ms;
  const quickMs = (QUICK_SECONDS_BASE + QUICK_SECONDS_PER_TOKEN * tokens) * 1000;
  if (correct) {
    c.right += 1;
    c.streak += 1;
    const quick = !ms || ms <= quickMs;
    if (quick || c.box === 0) c.box = Math.min(BOXES - 1, c.box + 1);
  } else {
    c.wrong += 1;
    c.streak = 0;
    if (c.box >= 2) c.lapses += 1;
    c.box = 1;
  }
  c.due = now + INTERVALS[c.box];
  return c;
}

/**
 * learn(card, now) -> new card. The learner needed to see the answer
 * first: back to box 1 to practice soon, but not counted as wrong.
 */
export function learn(card, now = Date.now()) {
  return { ...card, seen: card.seen + 1, last: now, box: 1, due: now + INTERVALS[1] };
}

// 0..1 for one card. Box 5 = mastered.
export function mastery(card) {
  return card ? card.box / (BOXES - 1) : 0;
}

export function poolMastery(cards, ids) {
  if (!ids.length) return 0;
  return ids.reduce((s, id) => s + mastery(cards[id]), 0) / ids.length;
}

/**
 * Weight of picking a card now. Due cards and weak cards weigh more; new
 * cards are let in a few at a time so the learner isn't flooded.
 */
export function weight(card, now = Date.now()) {
  if (!card || card.box === 0) return 1;
  const overdue = card.due <= now;
  const weakness = (BOXES - card.box) ** 2;               // 25 .. 1
  const trouble = 1 + card.lapses + card.wrong / (card.seen || 1) * 3;
  const slow = card.avgMs > 6000 ? 1.5 : 1;
  return (overdue ? 4 : 0.25) * weakness * trouble * slow;
}

export const MAX_NEW_IN_PLAY = 4;
// Wait after an intro card before the item comes back as a test.
export const INTRO_GAP_MS = 4000;

/** True when the learner has never been shown or asked this item. */
export function needsIntro(card) {
  return !card || (!card.introducedAt && !card.seen);
}

/** Mark a card as shown on an intro card; it is tested a few prompts later. */
export function introduce(card, now = Date.now()) {
  return { ...card, introducedAt: now, due: now + INTRO_GAP_MS };
}

/**
 * pick(cards, ids, rng, now, avoid, {maxNew}) -> id
 * ids: the pool to choose from, in teaching order. A new item is let in only
 * while fewer than maxNew items are still being learned (introduced but not
 * yet answered, or in box 1), so the course starts with a small set and
 * grows as items are learned. A newly introduced item waits INTRO_GAP_MS
 * before it is tested. The caller shows an intro card for any picked item
 * that needsIntro().
 */
export function pick(cards, ids, rng = Math.random, now = Date.now(), avoid = null, { maxNew = MAX_NEW_IN_PLAY } = {}) {
  const active = ids.filter((id) => !needsIntro(cards[id]));
  const learning = active.filter((id) => cards[id].box <= 1).length;
  const unseen = ids.filter((id) => needsIntro(cards[id]));
  let pool = active.filter((id) => !(cards[id].box === 0 && cards[id].due > now));
  const addNew = learning < maxNew && unseen.length > 0;
  if (addNew) pool.push(unseen[0]);
  else if (pool.filter((id) => id !== avoid).length < 2) {
    // Nothing else to ask: bring in the introduced item that is due soonest
    // rather than asking the same one again and again.
    const waiting = active.filter((id) => cards[id].box === 0 && cards[id].due > now && id !== avoid)
      .sort((a, b) => cards[a].due - cards[b].due);
    pool.push(...waiting.slice(0, 2 - pool.filter((id) => id !== avoid).length));
  }
  if (!pool.length) {
    // Everything is waiting: take the introduced item that is due soonest.
    const waiting = active.slice().sort((a, b) => cards[a].due - cards[b].due);
    pool = waiting.length ? [waiting[0]] : ids.slice(0, 1);
  }
  if (pool.length > 1 && avoid) pool = pool.filter((id) => id !== avoid);
  const weights = pool.map((id) => {
    const c = cards[id];
    if (needsIntro(c)) return 6;
    if (c.box === 0) return 8; // introduced and due: test it
    return weight(c, now);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

/**
 * Difficulty 0..1 from overall mastery. Drives speech speed, string length,
 * gaps between words and the static level.
 */
export function difficultyFrom(masteryLevel) {
  return Math.max(0, Math.min(1, (masteryLevel - 0.15) / 0.75));
}

export function settingsForDifficulty(d) {
  return {
    speed: d >= 0.6 ? 'fast' : 'normal',
    gapMs: Math.round(200 - 140 * d),       // pause between words (clips carry 40 ms of padding each side)
    staticLevel: d < 0.3 ? 0 : Math.round(((d - 0.3) / 0.7) * 70) / 100 // 0 .. 0.7
  };
}
