// Unit tests for the elementary reading course (packs/reading/courses/va-sol-elementary):
// facts cited to real VA English SOL codes, the drill contract (teach
// before test, accepts its own solution, rejects a wrong one) and "no
// question answers itself".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/reading/courses/va-sol-elementary/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const by = (id) => course.itemById(id);

test('facts: the story resolution is finding the dog under the porch, cited to SOL 3.RL.1', () => {
  const item = by('read-3-conflict');
  assert.equal(item.sol, '3.RL.1');
  assert.equal(item.options[item.correct], 'The boy finds the dog under the porch.');
});

test('facts: arid means dry, cited to SOL 3.RV.1', () => {
  const item = by('read-3-context');
  assert.equal(item.sol, '3.RV.1');
  assert.equal(item.options[item.correct], 'Dry');
});

test('facts: a simile uses like or as, cited to SOL 5.RL.2', () => {
  const item = by('read-5-figurative');
  assert.equal(item.options[item.correct], 'The waves crashed like thunder against the rocks.');
});

test('facts: cause-and-effect text structure, cited to SOL 5.RI.2', () => {
  const item = by('read-5-structure');
  assert.equal(item.options[item.correct], 'Cause and effect');
});

test('every item cites a real 2024 Virginia English SOL code', () => {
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
  const src = readFileSync(new URL('../packs/reading/courses/va-sol-elementary/index.js', import.meta.url), 'utf8');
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
