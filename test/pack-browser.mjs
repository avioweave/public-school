// Platform suite: training packs, rounds with a break card, "All caught up",
// and the Progress view. Uses the starter pack (?pack=starter, one course) and
// this site's math pack; it never sweeps every course.
//   node test/pack-browser.mjs http://127.0.0.1:PORT/ [screenshot-dir]
import { appReady, selectCourse, scrollSize, standalone } from './lib/harness.mjs';

export default async function platformSuite(t) {
  const SIZES = [{ width: 1280, height: 700 }, { width: 1440, height: 760 }];

  async function snap(page) {
    return page.evaluate(() => { const s = window.groundSchool.state; return { serial: s.serial, flow: s.flow, answered: s.answered, solution: s.prompt?.solution, round: s.round.answered, card: s.roundCard }; });
  }
  async function nextSerial(page, s, timeout = 5000) {
    return page.waitForFunction((n) => window.groundSchool.state.serial > n, s, { timeout }).then(() => true, () => false);
  }
  async function answer(page, miss = false) {
    await page.waitForFunction(() => { const s = window.groundSchool.state; return s.roundCard || (s.prompt && !s.answered); }, null, { timeout: 5000 }).catch(() => {});
    const st = await snap(page);
    if (st.card) return st;
    if (st.flow === 'intro') await page.keyboard.press('Enter');
    else if (st.flow === 'key') await page.keyboard.press(miss ? (st.solution === 'R' ? 'b' : 'r') : String(st.solution).toLowerCase());
    else if (st.flow === 'choose') await page.keyboard.press(String(miss ? ((st.solution + 1) % 2) + 1 : st.solution + 1));
    if (miss && st.flow !== 'intro') { await page.waitForFunction(() => window.groundSchool.state.answered, null, { timeout: 3000 }).catch(() => {}); await page.keyboard.press('Enter'); }
    await nextSerial(page, st.serial);
    return st;
  }

  const page = await t.newPage({ viewport: SIZES[0], deviceScaleFactor: 1 }, { mocks: true });

  // ---- the starter pack boots from its own manifest
  await page.goto(t.base + '?pack=starter');
  await appReady(page);
  const boot = await page.evaluate(() => ({ pack: window.groundSchool.pack.id, title: document.title, brand: document.getElementById('landing-title').textContent,
    intro: document.getElementById('landing-intro').textContent, cards: [...document.querySelectorAll('#course-cards .course-card')].map((c) => [c.dataset.course, c.tagName]),
    accent: getComputedStyle(document.documentElement).getPropertyValue('--l-accent').trim() }));
  t.check('starter pack: manifest, title and brand come from pack.json', boot.pack === 'starter' && boot.title === 'Starter Pack' && boot.brand === 'Starter Pack' && /mixing paint/.test(boot.intro), JSON.stringify(boot));
  t.check('starter pack: its palette is applied', boot.accent === '#f6c90e', boot.accent);
  t.check('starter pack: landing shows its two catalog entries (one released, one coming soon)', JSON.stringify(boot.cards) === JSON.stringify([['colors', 'A'], ['tints', 'DIV']]), JSON.stringify(boot.cards));
  const leak = await page.evaluate(() => /driv|license|permit|dmv/i.test(document.body.innerText));
  t.check('starter pack: no driving-school words anywhere on its landing page', !leak);

  // ---- a round of 10 ends on the break card
  await page.goto(t.base + '?pack=starter&seed=4&breaks#colors');
  await appReady(page);
  await selectCourse(page, 'colors');
  await page.selectOption('#round', '10');
  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('Space');
  let st, answered = 0, missed = false;
  for (let i = 0; i < 60; i++) {
    st = await snap(page);
    if (st.card) break;
    const miss = !missed && st.flow !== 'intro' && answered === 3;
    if (miss) missed = true;
    const done = await answer(page, miss);
    if (done.flow !== 'intro' && !done.card) answered++;
  }
  st = await snap(page);
  t.check('break card after 10 answered prompts (intro cards do not count)', st.card === 'break' && st.flow === 'break' && answered === 10, JSON.stringify({ st, answered }));
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const f = await scrollSize(page);
    t.check(`break card fits ${size.width}x${size.height}`, f.h <= f.ih && f.w <= f.iw, JSON.stringify(f));
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !window.groundSchool.state.roundCard, null, { timeout: 3000 }).catch(() => {});
  st = await snap(page);
  t.check('Enter: keep going starts a new round', !st.card && st.round === 0 && st.flow !== 'break', JSON.stringify(st));

  // ---- All caught up
  await page.evaluate(() => {
    const s = window.groundSchool.state, now = Date.now();
    for (const item of s.course.items) {
      const c = { id: item.id, box: 4, due: now + 2 * 3600e3 + 60e3, seen: 6, right: 6, wrong: 0, lapses: 0, streak: 6, avgMs: 900, last: now - 1000, introducedAt: now - 9e6 };
      s.cards[item.id] = c; s.allCards[`${s.course.id}:${item.id}`] = c;
    }
  });
  await page.evaluate(() => document.getElementById('level').dispatchEvent(new Event('change')));
  await page.waitForFunction(() => window.groundSchool.state.roundCard === 'caught-up', null, { timeout: 3000 }).catch(() => {});
  const cu = await page.evaluate(() => ({ card: window.groundSchool.state.roundCard, title: document.getElementById('round-title').textContent, line: document.getElementById('round-line').textContent }));
  t.check('All caught up: shows when everything is met and nothing is due, with the next due time', cu.card === 'caught-up' && cu.title === 'All caught up' && /in about 2 hours/.test(cu.line), JSON.stringify(cu));

  // ---- the math pack is the default; header has a Progress link
  await page.goto(t.base + '?seed=3#va-sol-elementary');
  await appReady(page);
  const dr = await page.evaluate(() => ({ pack: window.groundSchool.pack.id, title: document.title, home: document.getElementById('home-link').textContent, link: document.getElementById('progress-link')?.getAttribute('href') }));
  t.check('math is the default pack; header has a Progress link', dr.pack === 'math' && /AvioWeave Public School/.test(dr.title) && /AvioWeave Public School/.test(dr.home) && dr.link === '#/progress', JSON.stringify(dr));
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const f = await scrollSize(page);
    const wrap = await page.evaluate(() => { const top = document.querySelector('.top'), set = document.querySelector('.settings'); return { top: top.getBoundingClientRect().height, set: set.getBoundingClientRect().height }; });
    t.check(`math course view fits ${size.width}x${size.height} (no wrapped header)`, f.h <= f.ih && f.w <= f.iw && wrap.top < 70 && wrap.set < 60, JSON.stringify({ f, wrap }));
  }
  const foot = await page.evaluate(() => document.querySelector('footer.foot').innerText);
  t.check('footer states the study-aid-only disclaimer', /study aid only/i.test(foot) && /GED exam/i.test(foot) && /required assessment/i.test(foot), foot);
  await page.goto(t.base + '#/progress');
  await appReady(page);
  const pv = await page.evaluate(() => ({ view: window.groundSchool.state.view, title: document.title, rows: document.querySelectorAll('.prog-row').length }));
  t.check('math #/progress: opens and shows one row per released course (all 5)', pv.view === 'progress' && /AvioWeave Public School/.test(pv.title) && pv.rows === 5, JSON.stringify(pv));
  await page.goto(t.base);
  await appReady(page);
  const bars = await page.evaluate(() => [...document.querySelectorAll('#course-cards a.course-card')].map((c) => !!c.querySelector('.pbar-wrap')));
  t.check('math landing: released cards have a progress bar', bars.length >= 1 && bars.every(Boolean), JSON.stringify(bars));

  t.check('no page errors', page.errors.length === 0, page.errors.join(' | '));
}

standalone(import.meta, platformSuite);
