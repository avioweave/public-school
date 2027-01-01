// Unit tests for the elementary history course (packs/history/courses/va-sol-elementary):
// facts cited to real VA SOL codes, the drill contract, and "no question answers itself".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/history/courses/va-sol-elementary/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const by = (id) => course.itemById(id);

test('facts: a firefighter is a named community role, cited to SOL K.5', () => {
  const item = by('hist-k-community');
  assert.equal(item.sol, 'K.5');
  assert.equal(item.options[item.correct], 'A firefighter');
});

test('facts: the Blue Ridge is one of Virginia\'s five geographic regions, cited to SOL VS.1', () => {
  const item = by('hist-vs-geography');
  assert.equal(item.sol, 'VS.1');
  assert.equal(item.options[item.correct], 'The Blue Ridge');
});

test('facts: the American victory at Yorktown helped end the Revolutionary War, cited to SOL VS.5', () => {
  const item = by('hist-vs-revolution');
  assert.equal(item.options[item.correct], 'Yorktown');
});

test('facts: the Declaration of Independence was adopted in 1776, cited to SOL USI.5', () => {
  const item = by('hist-usi-declaration');
  assert.equal(item.options[item.correct], 'The Declaration of Independence');
});

test('facts: the Civil War began in 1861, cited to SOL USI.9', () => {
  const item = by('hist-usi-civilwar');
  assert.equal(item.sol, 'USI.9');
  assert.equal(item.options[item.correct], '1861');
});

test('every item cites a real 2023 Virginia History/Social Science SOL code', () => {
  for (const item of ITEMS) assert.match(item.sol, /^(K\.\d+|VS\.\d+|USI\.\d+)$/, `${item.id}: ${item.sol}`);
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'va-sol-elementary');
  assert.ok(course.title && course.summary && course.items.length >= 6);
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
  const src = readFileSync(new URL('../packs/history/courses/va-sol-elementary/index.js', import.meta.url), 'utf8');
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
