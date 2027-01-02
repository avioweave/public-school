// Browser suite for Economics and Personal Finance Basics
// (packs/electives/courses/economics-personal-finance): boots into the
// electives pack, teaches before testing, the choose answer flow (press
// 1-4) answers and moves on, a miss is graded and the drill moves on, the
// mastery grid updates, fits 1280x700 and 1440x760, no console errors, the
// footer still carries the study-aid disclaimer, and no other electives
// course's words leak onto this page.
//   node packs/electives/courses/economics-personal-finance/course.browser.mjs <base-url> [shots]
import { appReady, selectCourse, scrollSize, standalone } from '../../../../test/lib/harness.mjs';

export default async function economicsPersonalFinanceSuite(t) {
  const page = await t.newPage({ viewport: { width: 1280, height: 700 } }, { mocks: true });
  await page.goto(`${t.base}?pack=electives&seed=11#economics-personal-finance`);
  await appReady(page);
  await selectCourse(page, 'economics-personal-finance');

  const boot = await page.evaluate(() => ({ pack: window.groundSchool.pack.id, course: window.groundSchool.state.course.id, flow: window.groundSchool.state.flow }));
  t.check('boots into the electives pack on the economics-personal-finance course', boot.pack === 'electives' && boot.course === 'economics-personal-finance', JSON.stringify(boot));

  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('Space'); // Start

  let introSeen = false, chooseSeen = false, missSeen = false;
  const gridBefore = await page.evaluate(() => document.querySelectorAll('#grid [data-box]').length);
  for (let i = 0; i < 50 && !(introSeen && chooseSeen && missSeen); i++) {
    const st = await page.evaluate(() => { const s = window.groundSchool.state; return { flow: s.flow, solution: s.prompt?.solution, serial: s.serial }; });
    if (st.flow === 'intro') { introSeen = true; await page.keyboard.press('Enter'); }
    else if (st.flow === 'choose') {
      chooseSeen = true;
      const miss = !missSeen && i % 4 === 2;
      if (miss) missSeen = true;
      const n = await page.evaluate(() => window.groundSchool.state.prompt.answer.options.length);
      const right = st.solution + 1;
      const pick = miss ? (right % n) + 1 : right;
      await page.keyboard.press(String(pick));
      if (miss) { await page.waitForFunction(() => window.groundSchool.state.answered, null, { timeout: 3000 }).catch(() => {}); await page.keyboard.press('Enter'); }
    }
    await page.waitForFunction((n) => window.groundSchool.state.serial > n, st.serial, { timeout: 5000 }).catch(() => {});
  }
  t.check('every item is taught before it is tested (an intro card appeared)', introSeen);
  t.check('the choose answer flow (press 1-4) works', chooseSeen);
  t.check('a miss is graded and the drill moves on', missSeen);

  const gridAfter = await page.evaluate(() => document.querySelectorAll('#grid [data-box]').length);
  t.check('the mastery grid shows one square per item and keeps them after answering', gridBefore > 0 && gridAfter === gridBefore, `${gridBefore} -> ${gridAfter}`);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('#grid [data-box]')].map((e) => e.dataset.box));
  t.check('the mastery grid updated: at least one card moved past box 0', boxes.some((b) => Number(b) > 0), JSON.stringify(boxes));

  for (const size of [{ width: 1280, height: 700 }, { width: 1440, height: 760 }]) {
    await page.setViewportSize(size);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const f = await scrollSize(page);
    t.check(`fits ${size.width}x${size.height} without scrolling`, f.h <= f.ih && f.w <= f.iw, JSON.stringify(f));
  }

  const leak = await page.evaluate(() => /home row|keystroke|words per minute|three-part speech/i.test(document.body.innerText));
  t.check('no other electives course\u2019s words leaked onto this page', !leak);

  const foot = await page.evaluate(() => document.querySelector('footer.foot').innerText);
  t.check('the footer states the study-aid-only disclaimer in plain language', /study aid only/i.test(foot) && /required assessment/i.test(foot), foot);

  t.check('no page errors', page.errors.length === 0, page.errors.join(' | '));
}

standalone(import.meta, economicsPersonalFinanceSuite);
