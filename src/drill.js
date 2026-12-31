// Drill helpers shared by the page and the tests: seeded random numbers,
// turning tokens back into compact text, multiple-choice options, and
// choosing the next prompt.
import { pick as schedPick, poolMastery, difficultyFrom, needsIntro } from './scheduler.js';

// How many items a pool learns at once: A-E, then 0-3, growing as they are learned.
export const START_SET = { letter: 5, digit: 4 };

export function makeRng(seed = Date.now()) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Compact written form of a token list:
 * [november,1,2,3,alfa,bravo] -> "N123AB"; [1,1,9,decimal,2] -> "119.2";
 * [heading,2,7,0] -> "heading 270"; [1,2,thousand,5,hundred] -> "12,500";
 * [flight,level,3,5,0] -> "FL350"; [squawk,4,2,7,1] -> "squawk 4271".
 */
export function tokensToText(tokens, course) {
  const charOf = (t) => {
    if (/^[0-9]$/.test(t)) return t;
    if (t === 'decimal') return '.';
    const item = course.itemForToken(t);
    return item ? item.id : '?';
  };
  let rest = tokens.slice();
  let prefix = '';
  if (rest[0] === 'heading') { prefix = 'heading '; rest = rest.slice(1); }
  else if (rest[0] === 'squawk') { prefix = 'squawk '; rest = rest.slice(1); }
  else if (rest[0] === 'flight' && rest[1] === 'level') { prefix = 'FL'; rest = rest.slice(2); }
  if (rest.includes('thousand') || rest.includes('hundred')) {
    let total = 0, digits = '';
    for (const t of rest) {
      if (t === 'thousand') { total += Number(digits || 0) * 1000; digits = ''; }
      else if (t === 'hundred') { total += Number(digits || 0) * 100; digits = ''; }
      else digits += charOf(t);
    }
    total += Number(digits || 0);
    return prefix + total.toLocaleString('en-US');
  }
  return prefix + rest.map(charOf).join('');
}

const GRADED = (t) => /^[0-9]$/.test(t) || /^[a-z]+$/.test(t) && !['decimal', 'thousand', 'hundred', 'heading', 'squawk', 'flight', 'level'].includes(t);

// A distractor must still look like a real value of its kind.
export function validOption(kind, text) {
  if (kind === 'heading') {
    const n = Number(text.replace(/\D/g, ''));
    return n >= 1 && n <= 360;
  }
  if (kind === 'frequency') {
    const f = Number(text);
    return f >= 118 && f <= 136.975;
  }
  if (kind === 'squawk') return /^squawk [0-7]{4}$/.test(text);
  if (kind === 'callsign') return /^N[1-9](?:[0-9]{0,4}|[0-9]{0,3}[A-HJ-NP-Z]|[0-9]{0,2}[A-HJ-NP-Z]{2})$/.test(text);
  if (kind === 'altitude' && text.startsWith('FL')) return Number(text.slice(2)) >= 180;
  return true;
}

/**
 * Four options: the right answer plus look-alikes that change one spoken
 * item to one that sounds similar or is often confused with it.
 */
export function makeChoices(prompt, course, rng, count = 4) {
  const right = tokensToText(prompt.tokens, course);
  const options = new Set([right]);
  const positions = prompt.tokens.map((t, i) => (GRADED(t) ? i : -1)).filter((i) => i >= 0);
  // Do not change the "1" of a frequency's 1xx or the N of a callsign.
  const skip = new Set();
  if (prompt.kind === 'frequency') positions.slice(0, 3).forEach((i) => skip.add(i));
  if (prompt.kind === 'callsign') skip.add(0);
  const usable = positions.filter((i) => !skip.has(i));
  let guard = 0;
  while (options.size < count && guard++ < 200) {
    const pos = usable[Math.floor(rng() * usable.length)];
    if (pos === undefined) break;
    const item = course.itemForToken(prompt.tokens[pos]);
    let pool = (course.confusable[item.id] || []).slice();
    if (guard > 30 || !pool.length) pool = course.items.filter((i) => i.kind === item.kind && i.id !== item.id).map((i) => i.id);
    if (prompt.kind === 'squawk') pool = pool.filter((c) => /[0-7]/.test(c));
    if (prompt.kind === 'callsign') pool = pool.filter((c) => c !== 'I' && c !== 'O');
    pool = pool.filter((c) => (item.kind === 'digit' ? /[0-9]/.test(c) : /[A-Z]/.test(c)));
    if (!pool.length) continue;
    const replacement = course.itemById(pool[Math.floor(rng() * pool.length)]);
    const tokens = prompt.tokens.slice();
    tokens[pos] = replacement.token;
    const text = tokensToText(tokens, course);
    if (validOption(prompt.kind, text)) options.add(text);
  }
  const list = [...options];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return { options: list, answer: right };
}

/** Overall mastery of a course, 0..1. */
export function courseMastery(course, cards) {
  return poolMastery(cards, course.items.map((i) => i.id));
}

export function poolIds(course, pool) {
  if (course.pools && course.pools[pool]) return course.pools[pool].slice();
  if (pool === 'letter') return course.items.filter((i) => i.kind === 'letter').map((i) => i.id);
  if (pool === 'digit') return course.items.filter((i) => i.kind === 'digit').map((i) => i.id);
  return course.items.map((i) => i.id);
}

/**
 * Levels the learner has reached. Auto mode draws from these, favoring the
 * newest, and mixes in plain letters and digits for review.
 */
export function unlockedLevels(course, cards) {
  const letters = poolMastery(cards, poolIds(course, 'letter'));
  const digits = poolMastery(cards, poolIds(course, 'digit'));
  const all = poolMastery(cards, poolIds(course, 'any'));
  return course.levels.filter((lv) => {
    if (!lv.unlock) return true;
    const m = lv.pool === 'digit' ? Math.min(digits, all + 0.1) : Math.min(letters, digits, all);
    return m >= lv.unlock;
  });
}

export function nextPrompt(course, cards, { levelId = 'auto', rng = Math.random, now = Date.now(), last = null } = {}) {
  const difficulty = difficultyFrom(courseMastery(course, cards));
  let level;
  if (levelId === 'auto' && course.autoLevel) {
    level = course.autoLevel(cards, rng);
  } else if (levelId === 'auto') {
    const open = unlockedLevels(course, cards);
    const newest = open[open.length - 1];
    const roll = rng();
    if (open.length > 2 && roll < 0.45) level = newest;
    else if (open.length > 2 && roll < 0.7) level = open[2 + Math.floor(rng() * (open.length - 2))];
    else {
      // Basic review: letters until they are partly learned, then digits too.
      const letterM = poolMastery(cards, poolIds(course, 'letter'));
      level = open[letterM < 0.15 || rng() < 0.6 ? 0 : 1];
    }
  } else {
    level = course.levels.find((l) => l.id === levelId) || course.levels[0];
  }
  let lastPick = last;
  // Only single letter/digit levels bring in new items (with an intro card);
  // longer prompts draw from items already met.
  const single = level.single ?? (level.id === 'letters' || level.id === 'digits');
  const ctx = {
    rng,
    difficulty,
    pick(pool = 'any') {
      const ids = poolIds(course, pool === 'any' ? 'any' : pool);
      const startSet = course.startSet || START_SET;
      const maxNew = single ? (startSet[pool] || startSet.any || START_SET.letter) : 0;
      const id = schedPick(cards, ids, rng, now, lastPick, { maxNew });
      lastPick = id;
      return course.itemById(id);
    }
  };
  let prompt = level.make(ctx);
  // Long prompts may only use items already met. Try again a few times,
  // then introduce the first unmet item instead.
  const unmet = (pr) => pr.items.find((id) => needsIntro(cards[id]));
  for (let tries = 0; !single && unmet(prompt) && tries < 30; tries++) prompt = level.make(ctx);
  if (!single && unmet(prompt)) {
    const id = unmet(prompt);
    const item = course.itemById(id);
    if (course.introPrompt) {
      prompt = course.introPrompt(id, ctx);
    } else {
      level = course.levels.find((l) => l.id === (item.kind === 'digit' ? 'digits' : 'letters'));
      prompt = { kind: item.kind, label: item.kind === 'digit' ? 'Number' : 'Letter', display: id, tokens: [item.token], items: [id] };
    }
  }
  prompt.intro = prompt.items.length === 1 && needsIntro(cards[prompt.items[0]]);
  prompt.level = level.id;
  // The heading shown BEFORE the answer: never the item's name (prompt.label),
  // which the page shows only once the question is answered.
  if (prompt.topic === undefined) prompt.topic = level.title;
  prompt.difficulty = difficulty;
  if (prompt.text === undefined) prompt.text = tokensToText(prompt.tokens, course);
  return prompt;
}
