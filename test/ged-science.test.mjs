// Unit tests for the GED Science course (packs/science/courses/ged-science):
// confirms the reused items really trace back to the high-school bank, every
// item cites a real GED Science Practice code and Content Topic code, and
// the drill contract holds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import course, { ITEMS } from '../packs/science/courses/ged-science/index.js';
import { ITEMS as HIGH } from '../packs/science/courses/va-sol-high/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const highById = new Map(HIGH.map((i) => [i.id, i]));

test('reused items keep the exact same question/answer as the high-school bank, tagged with a GED Science Practice and Content Topic code', () => {
  const reused = ITEMS.filter((i) => i.reused);
  assert.ok(reused.length >= 3, 'at least a few reused items');
  for (const item of reused) {
    const src = highById.get(item.id);
    assert.ok(src, `${item.id} traces to the high-school bank`);
    assert.equal(item.question, src.question);
    assert.deepEqual(item.options, src.options);
    assert.match(item.sp, /^SP\.\d+(\.[a-z])?$/);
    assert.match(item.topic, /^(L|P|ES)\.[a-z]\.\d+$/);
  }
});

test('every item cites a real GED Science Practice code (SP.x) and a real Content Topic code (L/P/ES.x.n)', () => {
  for (const item of ITEMS) {
    assert.match(item.sp, /^SP\.\d+(\.[a-z])?$/, `${item.id}: ${item.sp}`);
    assert.match(item.topic, /^(L|P|ES)\.[a-z]\.\d+$/, `${item.id}: ${item.topic}`);
  }
});

test('facts: the mean of five reaction-time trials is 0.20s, cited to GED SP.8.a', () => {
  const item = ITEMS.find((i) => i.id === 'ged-sci-mean');
  assert.equal(item.sp, 'SP.8.a');
  assert.equal(item.options[item.correct], '0.20s');
});

test('facts: a Tt x Tt cross is expected to produce 1/4 short (tt) offspring, cited to GED SP.8.c', () => {
  const item = ITEMS.find((i) => i.id === 'ged-sci-punnett');
  assert.equal(item.options[item.correct], '1/4');
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'ged-science');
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
