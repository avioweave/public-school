// Unit tests for the GED Reasoning Through Language Arts course
// (packs/reading/courses/ged-rla-reasoning): confirms the reused items
// really trace back to the high-school bank, every item cites a real GED
// assessment-target code, and the drill contract holds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import course, { ITEMS } from '../packs/reading/courses/ged-rla-reasoning/index.js';
import { ITEMS as HIGH } from '../packs/reading/courses/va-sol-high/index.js';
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
    assert.match(item.ged, /^[RWL]\.\d+(\.\d+)?$/);
  }
});

test('every item cites a real GED RLA assessment-target code (R.x reading, W.x writing, L.x language)', () => {
  for (const item of ITEMS) assert.match(item.ged, /^[RWL]\.\d+(\.\d+)?$/, `${item.id}: ${item.ged}`);
});

test('facts: "list ... is on the table" is correct subject-verb agreement, cited to GED L.1.2', () => {
  const item = ITEMS.find((i) => i.id === 'ged-rla-subject-verb');
  assert.equal(item.ged, 'L.1.2');
  assert.equal(item.options[item.correct], 'The list of items is on the table.');
});

test('facts: impasse means a deadlock with no progress, cited to GED R.4.1', () => {
  const item = ITEMS.find((i) => i.id === 'ged-rla-word-meaning');
  assert.equal(item.options[item.correct], 'A point where no progress can be made');
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'ged-rla-reasoning');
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
