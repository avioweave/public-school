#!/usr/bin/env node
// Public School test runner (every pack). Copied from driving-school: serves
// the checkout itself, runs unit tests and every *.browser.mjs suite with
// one Chromium. Pack-agnostic: it reads packs/index.json and walks each
// listed pack's own courses/ folder (the starter pack is skipped -- it has
// no browser suites of its own), so adding a pack needs no edit here.
//
//   npm run test:course     -- va-sol-elementary    one course's own browser suite + unit tests
//   npm run test:framework                          the platform (pack-browser) suite
//   npm run test:all                                unit + every browser suite, every pack
//   npm run test:live       [-- va-sol-elementary]   after a release: against the live Pages URL
//
// Options: --base URL, --shots DIR, --out DIR, --no-unit.
import { spawn } from 'node:child_process';
import { readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { REPO, loadChromium, serve, runSuite } from '../test/lib/harness.mjs';

const argv = process.argv.slice(2);
const mode = argv[0];
if (!['course', 'framework', 'all', 'live'].includes(mode)) {
  console.error('usage: node scripts/test.mjs course|framework|all|live [-- <id>] [--base URL]');
  process.exit(64);
}
const opt = (name, dflt) => { const i = argv.indexOf(name); return i > 0 ? argv[i + 1] : dflt; };
const flag = (name) => argv.includes(name);
const ids = argv.slice(1).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--base' && all[i - 1] !== '--out' && all[i - 1] !== '--shots');

async function main() {
  const started = Date.now();
  const out = opt('--out', join(tmpdir(), `public-school-tests-${new Date().toISOString().replace(/[:.]/g, '-')}`));
  const shotsRoot = opt('--shots', '');
  mkdirSync(out, { recursive: true });

  let unitPassed = 0, unitFailed = 0, unitLines = '';
  if (!flag('--no-unit') && mode !== 'live') {
    const files = readdirSync(join(REPO, 'test')).filter((n) => n.endsWith('.test.mjs')).map((n) => `test/${n}`);
    const res = await new Promise((ok) => {
      const child = spawn(process.execPath, ['--test', ...files], { cwd: REPO });
      let text = '';
      child.stdout.on('data', (d) => { text += d; });
      child.stderr.on('data', (d) => { text += d; });
      child.on('exit', (code) => ok({ code, text }));
    });
    unitPassed = Number((res.text.match(/ℹ pass (\d+)/) || [])[1] || 0);
    unitFailed = Number((res.text.match(/ℹ fail (\d+)/) || [])[1] || 0) || (res.code ? 1 : 0);
    unitLines = res.text;
    writeFileSync(join(out, 'unit.log'), unitLines);
    console.log(`${unitFailed ? '✗' : '✓'} unit: ${unitPassed} ok${unitFailed ? `, ${unitFailed} FAIL` : ''}`);
    if (unitFailed) console.log(unitLines.split('\n').filter((l) => /^\s*✖|not ok/.test(l)).slice(0, 20).join('\n'));
  }

  const suiteFiles = [];
  if (mode === 'course' || mode === 'all' || mode === 'live') {
    const registry = JSON.parse(readFileSync(join(REPO, 'packs/index.json'), 'utf8'));
    const packDirs = Object.entries(registry.packs)
      .filter(([id]) => id !== 'starter')
      .map(([, path]) => join(REPO, path, '..', 'courses'));
    const courseDirs = [];
    for (const coursesDir of packDirs) {
      let names;
      try { names = readdirSync(coursesDir).filter((n) => !n.endsWith('.js')); } catch { continue; }
      for (const id of names) courseDirs.push(join(coursesDir, id));
    }
    const wanted = ids.length ? new Set(ids) : null;
    for (const dir of courseDirs) {
      if (wanted && !wanted.has(dir.split('/').pop())) continue;
      try { for (const n of readdirSync(dir)) if (n.endsWith('.browser.mjs')) suiteFiles.push(join(dir, n)); } catch { /* none */ }
    }
  }
  if (mode === 'framework' || mode === 'all') suiteFiles.push(join(REPO, 'test/pack-browser.mjs'));

  let base = opt('--base', '');
  let server = null;
  if (!base) { server = await serve(REPO); base = server.base; }
  if (!base.endsWith('/')) base += '/';
  console.log(`site: ${base}${server ? ' (served from ' + REPO + ')' : ''}; ${suiteFiles.length} browser suite(s) [${mode}]`);

  let passed = unitPassed, failed = unitFailed;
  if (suiteFiles.length) {
    const browser = await loadChromium().launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
    try {
      for (const file of suiteFiles) {
        const mod = await import(pathToFileURL(file).href);
        const s = mod.default;
        const name = file.split('/').pop().replace(/\.mjs$/, '');
        const shots = shotsRoot ? join(shotsRoot, name) : '';
        const res = await runSuite(s, { browser, base, shots, seed: 11, name });
        writeFileSync(join(out, name + '.log'), res.lines.join('\n'));
        console.log(`${res.failed ? '✗' : '✓'} ${name.padEnd(28)} ${(res.ms / 1000).toFixed(1).padStart(6)} s  ${res.passed} ok${res.failed ? `, ${res.failed} FAIL` : ''}`);
        if (res.failed) console.log(res.lines.filter((l) => /^FAIL/.test(l)).join('\n'));
        passed += res.passed; failed += res.failed;
      }
    } finally {
      await browser.close();
      if (server) await server.close();
    }
  } else if (server) await server.close();

  const total = (Date.now() - started) / 1000;
  console.log(`\n${passed} passed, ${failed} failed | elapsed ${total.toFixed(1)} s | logs ${out}`);
  process.exit(failed ? 1 : 0);
}
await main();
