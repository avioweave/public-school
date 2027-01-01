// Unit tests for the history test-out ladder (packs/history/courses/test-out-ladder):
// reuses items from the three band courses, the drill contract, and "no question answers itself".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/history/courses/test-out-ladder/index.js';
import { ITEMS as ELEM } from '../packs/history/courses/va-sol-elementary/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

test('the ladder reuses the same item objects as its source courses (same id, same sol)', () => {
  const elemItem = ELEM.find((i) => i.id === 'hist-k-community');
  const ladderItem = course.itemById('hist-k-community');
  assert.equal(ladderItem.sol, elemItem.sol);
  assert.equal(ladderItem.options[ladderItem.correct], elemItem.options[elemItem.correct]);
});

test('four stages are present, rising from K through high school', () => {
  const stages = new Set(ITEMS.map((i) => i.stage));
  assert.deepEqual([...stages].sort(), [1, 2, 3, 4]);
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

test('the course imports the three band courses only (no new item facts)', () => {
  const src = readFileSync(new URL('../packs/history/courses/test-out-ladder/index.js', import.meta.url), 'utf8');
  assert.match(src, /import \{ ITEMS as ELEM \} from '\.\.\/va-sol-elementary\/index\.js'/);
  assert.match(src, /import \{ ITEMS as MID \} from '\.\.\/va-sol-middle\/index\.js'/);
  assert.match(src, /import \{ ITEMS as HIGH \} from '\.\.\/va-sol-high\/index\.js'/);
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
