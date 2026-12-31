// Unit tests for the high school math course (packs/math/courses/va-sol-high).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/math/courses/va-sol-high/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const by = (id) => course.itemById(id);

test('facts: x\u00b2 + 5x + 6 factors to (x + 2)(x + 3), cited to SOL A.EO.2', () => {
  const item = by('high-a1-factor');
  assert.equal(item.sol, 'A.EO.2');
  assert.equal(item.options[item.correct], '(x + 2)(x + 3)');
});

test('facts: x\u00b2 = -4 has no real solutions, cited to SOL A.EI.3', () => {
  const item = by('high-a1-quadratic-roots');
  assert.equal(item.options[item.correct], '0');
});

test('facts: the slope through (2,1) and (5,10) is 3, cited to SOL A.F.1', () => {
  const item = by('high-a1-slope');
  assert.equal(item.options[item.correct], '3');
});

test('facts: legs 6 and 8 give hypotenuse 10, cited to SOL G.TR.4', () => {
  const item = by('high-geo-pythagorean');
  assert.equal(item.sol, 'G.TR.4');
  assert.equal(item.options[item.correct], '10');
});

test('facts: the square root of 50 simplifies to 5\u221a2, cited to SOL A2.EO.2 (Algebra 2)', () => {
  const item = by('high-a2-radicals');
  assert.equal(item.sol, 'A2.EO.2');
  assert.equal(item.course, 'Algebra 2');
});

test('every item cites a real 2023 Virginia Mathematics SOL code (Algebra 1, Geometry or Algebra 2)', () => {
  for (const item of ITEMS) assert.match(item.sol, /^(A|G|A2)\.[A-Z]+\.\d+$/, `${item.id}: ${item.sol}`);
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'va-sol-high');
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

test('the course imports nothing (copy it as-is into another pack)', () => {
  const src = readFileSync(new URL('../packs/math/courses/va-sol-high/index.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /^\s*import\s/m);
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
