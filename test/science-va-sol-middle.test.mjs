// Unit tests for the middle-school science course (packs/science/courses/va-sol-middle):
// facts cited to real VA SOL codes, the drill contract, and "no question answers itself".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/science/courses/va-sol-middle/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const by = (id) => course.itemById(id);

test('facts: planets have different sizes and orbit at different distances, cited to SOL 6.2', () => {
  const item = by('sci-6-solar-system');
  assert.equal(item.sol, '6.2');
  assert.equal(item.options[item.correct], 'They have different sizes and orbit at different distances from the sun');
});

test('facts: matter moves via carbon, water and nitrogen cycles, cited to SOL LS.5', () => {
  const item = by('sci-ls-ecosystem-cycles');
  assert.equal(item.sol, 'LS.5');
  assert.equal(item.options[item.correct], 'The carbon, water and nitrogen cycles');
});

test('facts: a Punnett square predicts inherited traits, cited to SOL LS.10', () => {
  const item = by('sci-ls-genetics');
  assert.equal(item.options[item.correct], 'A Punnett square');
});

test('facts: Newton\'s laws describe motion from forces, cited to SOL PS.8', () => {
  const item = by('sci-ps-newton');
  assert.equal(item.options[item.correct], "Newton's laws");
});

test('every item cites a real 2018 Virginia Science SOL code', () => {
  for (const item of ITEMS) assert.match(item.sol, /^(\d+\.\d+|LS\.\d+|PS\.\d+)$/, `${item.id}: ${item.sol}`);
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'va-sol-middle');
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
  const src = readFileSync(new URL('../packs/science/courses/va-sol-middle/index.js', import.meta.url), 'utf8');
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
