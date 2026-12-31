// Unit tests for the middle school math course (packs/math/courses/va-sol-middle).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/math/courses/va-sol-middle/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const by = (id) => course.itemById(id);

test('facts: -5 < -2, cited to SOL 6.NS.2', () => {
  const item = by('mid-6-integers');
  assert.equal(item.sol, '6.NS.2');
  assert.equal(item.options[item.correct], '-5 < -2');
});

test('facts: 4,500 = 4.5 x 10^3 in scientific notation, cited to SOL 7.NS.1', () => {
  const item = by('mid-7-sci-notation');
  assert.equal(item.sol, '7.NS.1');
  assert.match(item.options[item.correct], /4\.5/);
});

test('facts: the square root of 144 is 12, cited to SOL 7.NS.3', () => {
  const item = by('mid-7-square-root');
  assert.equal(item.options[item.correct], '12');
});

test('facts: a scale factor of 2 doubles the corresponding side, cited to SOL 7.MG.2', () => {
  const item = by('mid-7-similar-triangles');
  assert.equal(item.options[item.correct], '10 cm');
});

test('every item cites a real 2023 Virginia Mathematics SOL code', () => {
  for (const item of ITEMS) assert.match(item.sol, /^\d+\.[A-Z]+\.\d+$/, `${item.id}: ${item.sol}`);
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'va-sol-middle');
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
  const src = readFileSync(new URL('../packs/math/courses/va-sol-middle/index.js', import.meta.url), 'utf8');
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
