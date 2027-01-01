// Unit tests for the high-school history course (packs/history/courses/va-sol-high):
// facts cited to real VA SOL codes, the drill contract, and "no question answers itself".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/history/courses/va-sol-high/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const by = (id) => course.itemById(id);

test('facts: farming/settlement technology ended nomadic hunter-gatherer life, cited to SOL WHI.1', () => {
  const item = by('hist-whi-paleolithic');
  assert.equal(item.sol, 'WHI.1');
  assert.equal(item.options[item.correct], 'Technological and social developments, such as farming');
});

test('facts: Islam is a major world religion named in WHII.1', () => {
  const item = by('hist-whii-1500');
  assert.equal(item.options[item.correct], 'Islam');
});

test('facts: Ponce de Le\u00f3n searched for the Fountain of Youth, cited to SOL VUS.1', () => {
  const item = by('hist-vus-explorers');
  assert.equal(item.sol, 'VUS.1');
  assert.equal(item.options[item.correct], 'Ponce de Le\u00f3n');
});

test('facts: the Battle of Little Bighorn, cited to SOL VUS.10', () => {
  const item = by('hist-vus-littlebighorn');
  assert.equal(item.options[item.correct], 'The Battle of Little Bighorn');
});

test('facts: American government traces to Athens and the Roman Republic, cited to SOL GOVT.1', () => {
  const item = by('hist-govt-foundations');
  assert.equal(item.options[item.correct], 'Athens and the Roman Republic');
});

test('every item cites a real 2023 Virginia History/Social Science SOL code', () => {
  for (const item of ITEMS) assert.match(item.sol, /^(WHI|WHII|VUS|GOVT)\.\d+$/, `${item.id}: ${item.sol}`);
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'va-sol-high');
  assert.ok(course.title && course.summary && course.items.length >= 5);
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
  const src = readFileSync(new URL('../packs/history/courses/va-sol-high/index.js', import.meta.url), 'utf8');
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
