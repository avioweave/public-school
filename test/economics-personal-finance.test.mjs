// Unit tests for Economics and Personal Finance Basics
// (packs/electives/courses/economics-personal-finance).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course, { ITEMS } from '../packs/electives/courses/economics-personal-finance/index.js';
import { makeRng, nextPrompt } from '../src/drill.js';
import { newCard, review, introduce, needsIntro } from '../src/scheduler.js';
import { promptInfo, promptView, leaksInView } from './leak-rule.mjs';

const by = (id) => course.itemById(id);

test('facts: the course prepares students as consumers, savers, investors, entrepreneurs, active citizens', () => {
  const item = by('epf-roles');
  assert.equal(item.options[item.correct], 'Consumer, saver, investor, entrepreneur, active citizen');
});

test('facts: human capital (knowledge and skills) is named a person\u2019s most valuable resource', () => {
  const item = by('epf-human-capital');
  assert.equal(item.options[item.correct], 'Their human capital (knowledge and skills)');
});

test('facts: the course is 6120C, Grades 11-12, 1 credit, no prerequisite', () => {
  const item = by('epf-course-facts');
  assert.equal(item.options[item.correct], 'Grades 11-12, 1 credit, no prerequisite');
});

test('facts: the board-approved CTE credential requirement scopes to students entering 9th grade 2013-14+', () => {
  const item = by('epf-graduation-requirement');
  assert.equal(item.options[item.correct], 'All students entering ninth grade for the first time in 2013-14 or later');
  assert.match(item.text, /2013-14/);
});

test('the course module: required fields, unique item ids, an intro and grid label for every item', () => {
  assert.equal(course.id, 'economics-personal-finance');
  assert.ok(course.title && course.summary && course.items.length >= 7);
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
  const src = readFileSync(new URL('../packs/electives/courses/economics-personal-finance/index.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /^\s*import\s/m);
});

test('400 drills from a fresh profile: teach before test, accepts its own solution, rejects a wrong one, no leaks', () => {
  const rng = makeRng(9);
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
