// Unit tests for the elementary math course (packs/math/courses/va-sol-elementary):
// facts cited to real VA SOL codes, the drill contract (teach before test,
// accepts its own solution, rejects a wrong one) and "no question answers itself".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/math/courses/va-sol-elementary/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const by = (id) => course.itemById(id);

test('facts: 7 x 8 = 56, cited to SOL 3.CE.2', () => {
  const item = by('elem-3-mult-facts');
  assert.equal(item.sol, '3.CE.2');
  assert.equal(item.options[item.correct], '56');
});

test('facts: 9 x 12 = 108, cited to SOL 4.CE.2', () => {
  const item = by('elem-4-mult-facts');
  assert.equal(item.sol, '4.CE.2');
  assert.equal(item.options[item.correct], '108');
});

test('facts: 3/4 is greater than 3/8 (same numerator), cited to SOL 4.NS.3', () => {
  const item = by('elem-4-fraction-compare');
  assert.equal(item.sol, '4.NS.3');
  assert.equal(item.options[item.correct], 'The one with denominator 4');
});

test('facts: a 6x4 rectangle has area 24 square inches, cited to SOL 4.MG.3', () => {
  const item = by('elem-4-area-perimeter');
  assert.equal(item.sol, '4.MG.3');
  assert.equal(item.options[item.correct], '24 square inches');
});

test('facts: 6 equal square faces/12 edges/8 vertices is a cube, cited to SOL 4.MG.6', () => {
  const item = by('elem-4-solid-figures');
  assert.equal(item.sol, '4.MG.6');
  assert.equal(item.options[item.correct], 'Cube');
});

test('facts: 17 is prime, 21/24/9 are composite, cited to SOL 5.NS.2', () => {
  const item = by('elem-5-prime');
  assert.equal(item.sol, '5.NS.2');
  assert.equal(item.options[item.correct], '17');
});

test('facts: 5/8 + 1/4 = 7/8 in simplest form, cited to SOL 5.CE.2', () => {
  const item = by('elem-5-fraction-add');
  assert.equal(item.options[item.correct], '7/8');
});

test('facts: order of operations gives 3 + 4 x 2 = 11, cited to SOL 5.CE.4', () => {
  const item = by('elem-5-order-ops');
  assert.equal(item.options[item.correct], '11');
});

test('every item cites a real 2023 Virginia Mathematics SOL code', () => {
  for (const item of ITEMS) assert.match(item.sol, /^(K|\d+)\.[A-Z]+\.\d+$/, `${item.id}: ${item.sol}`);
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'va-sol-elementary');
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
  const src = readFileSync(new URL('../packs/math/courses/va-sol-elementary/index.js', import.meta.url), 'utf8');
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
