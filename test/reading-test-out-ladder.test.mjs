// Unit tests for the reading test-out ladder
// (packs/reading/courses/test-out-ladder): confirms every rung really
// traces back to its source course (same id, same question/answer), and
// the drill contract holds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import course, { ITEMS } from '../packs/reading/courses/test-out-ladder/index.js';
import { ITEMS as ELEM } from '../packs/reading/courses/va-sol-elementary/index.js';
import { ITEMS as MID } from '../packs/reading/courses/va-sol-middle/index.js';
import { ITEMS as HIGH } from '../packs/reading/courses/va-sol-high/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const allSources = new Map([...ELEM, ...MID, ...HIGH].map((i) => [i.id, i]));

test('every rung traces back to the exact same item (same question, same answer) in its source course', () => {
  for (const item of ITEMS) {
    const src = allSources.get(item.id);
    assert.ok(src, `${item.id} traces to a source course`);
    assert.equal(item.question, src.question);
    assert.deepEqual(item.options, src.options);
    assert.equal(item.sol, src.sol);
  }
});

test('stages rise from 1 (Kindergarten) to 4 (high school) in order', () => {
  const stages = ITEMS.map((i) => i.stage);
  assert.ok(stages[0] === 1 && stages.at(-1) === 4, JSON.stringify(stages));
  for (let i = 1; i < stages.length; i++) assert.ok(stages[i] >= stages[i - 1], 'non-decreasing stage order');
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'test-out-ladder');
  assert.ok(course.title && course.summary && course.items.length >= 8);
  const ids = course.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length, 'unique item ids');
  for (const item of course.items) {
    const intro = course.intro(item.id);
    assert.ok(intro.title && intro.text && intro.scene, `${item.id} intro`);
    const grid = course.gridLabel(item);
    assert.ok(grid.big && grid.small, `${item.id} grid label`);
  }
  assert.ok(course.sources.length >= 1);
});

test('400 drills from a fresh profile: teach before test, accepts its own solution, rejects a wrong one, no leaks', () => {
  const rng = makeRng(7);
  const cards = {};
  let now = 1_800_000_000_000;
  const modes = new Set();
  for (let i = 0; i < 400; i++) {
    now += 2000;
    const p = nextPrompt(course, cards, { rng, now });
    const id = p.items[0];
    if (p.intro) { cards[id] = introduce(cards[id] || newCard(id), now); continue; }
    assert.ok(!needsIntro(cards[id]), 'teach before test');
    modes.add(p.answer.type);
    assert.equal(p.check(p.solution).correct, true, `${id} accepts its own solution`);
    const wrong = (p.solution + 1) % p.answer.options.length;
    assert.equal(p.check(wrong).correct, false, `${id} rejects a wrong answer`);
    const info = promptInfo(course, p);
    assert.deepEqual(leaksInView(info, promptView(p, info)), [], `${id}: no question answers itself`);
    cards[id] = review(cards[id], { correct: true, ms: 1500, now });
  }
  assert.deepEqual([...modes], ['choose']);
  assert.ok(ITEMS.every((it) => cards[it.id]), 'every item comes up over 400 drills');
});
