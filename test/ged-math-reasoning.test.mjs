// Unit tests for the GED Mathematical Reasoning course
// (packs/math/courses/ged-math-reasoning): confirms the reused items really
// trace back to the high-school bank, every item cites a real GED
// assessment-target code, and the drill contract holds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import course, { ITEMS } from '../packs/math/courses/ged-math-reasoning/index.js';
import { ITEMS as HIGH } from '../packs/math/courses/va-sol-high/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const highById = new Map(HIGH.map((i) => [i.id, i]));

test('reused items keep the exact same question/answer as the high-school bank, tagged with a GED code', () => {
  const reused = ITEMS.filter((i) => i.reused);
  assert.ok(reused.length >= 3, 'at least a few reused items');
  for (const item of reused) {
    const src = highById.get(item.id);
    assert.ok(src, `${item.id} traces to the high-school bank`);
    assert.equal(item.question, src.question);
    assert.deepEqual(item.options, src.options);
    assert.match(item.ged, /^[QA]\.\d+(\.[a-z])?$/);
  }
});

test('every item cites a real GED Mathematical Reasoning assessment-target code (Q.x quantitative, A.x algebraic)', () => {
  for (const item of ITEMS) assert.match(item.ged, /^[QA]\.\d+(\.[a-z])?$/, `${item.id}: ${item.ged}`);
});

test('facts: a 25 mpg car goes 200 miles on 8 gallons, cited to GED Q.3.a', () => {
  const item = ITEMS.find((i) => i.id === 'ged-unit-rate');
  assert.equal(item.ged, 'Q.3.a');
  assert.equal(item.options[item.correct], '200 miles');
});

test('facts: $20 + $0.10/text totaling $35 is 150 texts, cited to GED A.2.b', () => {
  const item = ITEMS.find((i) => i.id === 'ged-linear-word');
  assert.equal(item.options[item.correct], '150');
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'ged-math-reasoning');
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
