// Unit tests for the test-out ladder (packs/math/courses/test-out-ladder):
// confirms it strings together real items from the elementary/middle/high
// banks (no new facts of its own), climbs in rising stage order, and meets
// the drill contract.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import course, { ITEMS } from '../packs/math/courses/test-out-ladder/index.js';
import { ITEMS as ELEM } from '../packs/math/courses/va-sol-elementary/index.js';
import { ITEMS as MID } from '../packs/math/courses/va-sol-middle/index.js';
import { ITEMS as HIGH } from '../packs/math/courses/va-sol-high/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const SOURCE_IDS = new Set([...ELEM, ...MID, ...HIGH].map((i) => i.id));

test('every ladder item is a real item reused from the elementary, middle or high bank (same id, same fact)', () => {
  for (const item of ITEMS) assert.ok(SOURCE_IDS.has(item.id), `${item.id} traces to a source course`);
});

test('the ladder climbs in rising stage order (1=K, 2=3-5, 3=6-8, 4=9-12), never descending', () => {
  let last = 0;
  for (const item of ITEMS) {
    assert.ok(item.stage >= last, `stage ${item.stage} after ${last}`);
    last = item.stage;
  }
  assert.equal(ITEMS[0].stage, 1);
  assert.equal(ITEMS.at(-1).stage, 4);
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
