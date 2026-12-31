// Unit tests for Typing / Keyboarding Basics (packs/electives/courses/typing-basics).
// A different contract from the other courses' tests: this course uses the
// `interactive` + `typing` tool answer mode (continuous keystrokes, live
// WPM/accuracy), not `choose`, so its "accepts its own solution" and
// "rejects a wrong one" checks use typing-shaped values instead of an
// option index.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/electives/courses/typing-basics/index.js';
import { computeWpm, computeAccuracy } from '../src/tools/typing/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';

const by = (id) => course.itemById(id);

test('facts: every item has a passage to type and a minimum-accuracy target', () => {
  for (const item of ITEMS) {
    assert.ok(item.passage && item.passage.length >= 10, `${item.id} has a real passage`);
    assert.ok(item.minAccuracy >= 50 && item.minAccuracy <= 100, `${item.id} minAccuracy in range`);
  }
});

test('facts: home row drills only the home-row keys (plus spaces)', () => {
  const item = by('home-row');
  assert.match(item.passage.replace(/\s/g, ''), /^[asdfjkl;]+$/i);
});

test('the typing tool\u2019s pure math: WPM and accuracy', () => {
  assert.equal(computeAccuracy(10, 10), 100);
  assert.equal(computeAccuracy(5, 10), 50);
  assert.equal(computeAccuracy(0, 0), 100); // nothing typed yet: no penalty
  assert.equal(computeWpm(0, 1000), 0);
  // 25 correct characters (5 words) in 60 seconds = 5 WPM.
  assert.ok(Math.abs(computeWpm(25, 60000) - 5) < 0.01);
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'typing-basics');
  assert.equal(course.kind, 'visual');
  assert.ok(course.title && course.summary && course.items.length >= 4);
  const ids = course.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length, 'unique item ids');
  for (const item of course.items) {
    const intro = course.intro(item.id);
    assert.ok(intro.title && intro.text, `${item.id} intro`);
    const grid = course.gridLabel(item);
    assert.ok(grid.big && grid.small, `${item.id} grid label`);
  }
  assert.ok(course.sources.length >= 1);
});

test('the course imports nothing but the engine conventions (copy it as-is into another pack)', () => {
  const src = readFileSync(new URL('../packs/electives/courses/typing-basics/index.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /^\s*import\s/m);
});

test('check(): a finished passage at or above the minimum accuracy is correct; below it, or unfinished, is not', () => {
  const rng = makeRng(3);
  const prompt = nextPrompt(course, {}, { rng, now: 1_000 }); // first prompt for a fresh profile is an intro
  // Force a non-intro prompt directly from a level, since drill-level auto
  // mechanics decide intro timing; test the prompt shape on all 5 items.
  for (const item of ITEMS) {
    const p = course.levels[0].make({ rng, difficulty: 0, pick: () => item });
    assert.equal(p.answer.type, 'interactive');
    assert.equal(p.answer.tool, 'typing');
    assert.equal(p.answer.options.passage, item.passage);
    assert.equal(p.check(p.solution).correct, true, `${item.id} accepts its own solution`);
    assert.equal(p.check({ done: true, accuracy: item.minAccuracy - 20, wpm: 10 }).correct, false, `${item.id} rejects low accuracy`);
    assert.equal(p.check({ done: false, accuracy: 100, wpm: 10 }).correct, false, `${item.id} rejects an unfinished pass`);
    assert.equal(p.check(null).correct, false, `${item.id} rejects no value at all`);
  }
  void prompt;
});

test('400 drills from a fresh profile: teach before test, every item comes up', () => {
  const rng = makeRng(5);
  const cards = {};
  let now = 1_800_000_000_000;
  for (let i = 0; i < 200; i++) {
    now += 2000;
    const p = nextPrompt(course, cards, { rng, now });
    const id = p.items[0];
    if (p.intro) { cards[id] = introduce(cards[id] || newCard(id), now); continue; }
    assert.ok(!needsIntro(cards[id]), 'teach before test');
    assert.equal(p.answer.type, 'interactive');
    cards[id] = review(cards[id], { correct: true, ms: 4000, now });
  }
  assert.ok(ITEMS.every((it) => cards[it.id]), 'every item comes up');
});
