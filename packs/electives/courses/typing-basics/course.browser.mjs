// Browser suite for Typing / Keyboarding Basics
// (packs/electives/courses/typing-basics): boots into the electives pack,
// teaches before testing, the typing tool actually captures real keystrokes
// into a focused text input and reports live WPM/accuracy, a correct full
// pass is graded as correct, a short/wrong pass is graded as incorrect, the
// mastery grid updates, fits 1280x700 and 1440x760, no console errors, and
// the footer still carries the study-aid disclaimer.
//   node packs/electives/courses/typing-basics/course.browser.mjs <base-url> [shots]
import { appReady, selectCourse, scrollSize, standalone } from '../../../../test/lib/harness.mjs';

export default async function typingBasicsSuite(t) {
  const page = await t.newPage({ viewport: { width: 1280, height: 700 } }, { mocks: true });
  await page.goto(`${t.base}?pack=electives&seed=11#typing-basics`);
  await appReady(page);
  await selectCourse(page, 'typing-basics');

  const boot = await page.evaluate(() => ({ pack: window.groundSchool.pack.id, course: window.groundSchool.state.course.id }));
  t.check('boots into the electives pack on the typing-basics course', boot.pack === 'electives' && boot.course === 'typing-basics', JSON.stringify(boot));

  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('Space'); // Start

  // The first item is taught before it is tested.
  await page.waitForFunction(() => window.groundSchool.state.flow === 'intro', null, { timeout: 5000 });
  t.check('the first item is taught before it is tested (an intro card appeared)', true);
  await page.keyboard.press('Enter');

  await page.waitForFunction(() => window.groundSchool.state.flow === 'interactive', null, { timeout: 5000 });
  const passage = await page.evaluate(() => window.groundSchool.state.prompt.answer.options.passage);
  t.check('the typing tool receives the item\u2019s real passage', typeof passage === 'string' && passage.length > 10, passage);

  // ---- a real keystroke run: type the whole passage correctly, letter by letter
  const input = page.locator('.typing-input');
  await input.focus();
  await input.pressSequentially(passage, { delay: 5 });
  const afterTyping = await page.evaluate(() => {
    const el = document.querySelector('.typing-input');
    return { value: el.value, toolDone: window.groundSchool.state.tool?.value?.done, accuracy: window.groundSchool.state.tool?.value?.accuracy };
  });
  t.check('every keystroke lands in the input (real keypress capture, not a mock)', afterTyping.value === passage, JSON.stringify(afterTyping));
  t.check('the tool reports the run as done with full accuracy', afterTyping.toolDone === true && afterTyping.accuracy === 100, JSON.stringify(afterTyping));

  const statsText = await page.locator('.typing-stats').innerText();
  t.check('live WPM and accuracy are shown on screen', /WPM/.test(statsText) && /accuracy/.test(statsText), statsText);

  const serialBefore = await page.evaluate(() => window.groundSchool.state.serial);
  await page.keyboard.press('Enter'); // the tool itself clicks Check when done
  await page.waitForFunction((n) => window.groundSchool.state.answered || window.groundSchool.state.serial > n, serialBefore, { timeout: 5000 }).catch(() => {});
  const graded = await page.evaluate(() => ({ answered: window.groundSchool.state.answered, text: document.getElementById('feedback').textContent }));
  t.check('a correct, fully-typed, high-accuracy pass is graded as correct', graded.answered && /\u2713|nice work/i.test(graded.text), JSON.stringify(graded));

  // ---- a wrong run: a second item, typed with every character wrong, is graded as incorrect
  await page.waitForFunction(() => window.groundSchool.state.answered === false, null, { timeout: 5000 }).catch(() => {});
  let flow = await page.evaluate(() => window.groundSchool.state.flow);
  if (flow === 'intro') { await page.keyboard.press('Enter'); await page.waitForFunction(() => window.groundSchool.state.flow === 'interactive', null, { timeout: 5000 }).catch(() => {}); }
  flow = await page.evaluate(() => window.groundSchool.state.flow);
  if (flow === 'interactive') {
    const badPassage = await page.evaluate(() => window.groundSchool.state.prompt.answer.options.passage);
    const wrongTyped = badPassage.replace(/[a-zA-Z]/g, (c) => (c === 'z' ? 'q' : 'z'));
    await page.locator('.typing-input').focus();
    await page.locator('.typing-input').pressSequentially(wrongTyped, { delay: 3 });
    await page.waitForFunction(() => window.groundSchool.state.tool?.value?.done, null, { timeout: 5000 }).catch(() => {});
    const beforeMiss = await page.evaluate(() => window.groundSchool.state.serial);
    await page.keyboard.press('Enter');
    await page.waitForFunction((n) => window.groundSchool.state.answered, beforeMiss, { timeout: 5000 }).catch(() => {});
    const miss = await page.evaluate(() => ({ answered: window.groundSchool.state.answered, text: document.getElementById('feedback').textContent }));
    t.check('a fully-wrong pass is graded as incorrect, not a free pass', miss.answered && !/\u2713/.test(miss.text), JSON.stringify(miss));
  } else {
    t.log('second item was not an interactive prompt on this run; skipping the wrong-pass check');
  }

  const gridBoxes = await page.evaluate(() => [...document.querySelectorAll('#grid [data-box]')].map((e) => e.dataset.box));
  t.check('the mastery grid updated: at least one card moved past box 0', gridBoxes.some((b) => Number(b) > 0), JSON.stringify(gridBoxes));

  for (const size of [{ width: 1280, height: 700 }, { width: 1440, height: 760 }]) {
    await page.setViewportSize(size);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const f = await scrollSize(page);
    t.check(`fits ${size.width}x${size.height} without scrolling`, f.h <= f.ih && f.w <= f.iw, JSON.stringify(f));
  }

  const foot = await page.evaluate(() => document.querySelector('footer.foot').innerText);
  t.check('the footer states the study-aid-only disclaimer in plain language', /study aid only/i.test(foot) && /required assessment/i.test(foot), foot);

  t.check('no page errors', page.errors.length === 0, page.errors.join(' | '));
}

standalone(import.meta, typingBasicsSuite);
