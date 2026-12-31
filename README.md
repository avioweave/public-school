# AvioWeave Public School: Math

> **Working codename \u2014 not yet confirmed by Lewis Moten.** "AvioWeave Public School" follows this
> repo's own `project-naming` convention (namespace-qualified under `avioweave/`, lighter vetting,
> labeled unconfirmed everywhere) and may be renamed before it's considered final.

<img src="icon.svg" width="72" height="72" alt="icon" align="right">

![AvioWeave Public School social preview: a math badge on a dark background](docs/social-preview-640.jpg)

**A study aid for what Virginia's Standards of Learning (SOL), the GED exam and a homeschool
achievement test actually expect in math \u2014 never actual educational material, a classroom
substitute, or a test substitute.** Built on the same drill engine as
[AvioWeave Ground School](https://github.com/avioweave/ground-school) (flight training),
[AvioWeave Boating School](https://github.com/avioweave/boating-school) (boating safety) and
[AvioWeave Driving School](https://github.com/avioweave/driving-school) (driver licensing). Each
course drills one skill until it sticks, every item citing the real Virginia 2023 Mathematics SOL
code or GED Mathematical Reasoning assessment-target code it studies for.

Live: https://avioweave.github.io/public-school/

**Every page and every course footer says so in plain language: study aid only \u2014 not a substitute
for school, a diploma, the GED exam, or any required assessment.** See
[docs/SOURCES.md](docs/SOURCES.md) for exactly which VDOE and GED Testing Service documents were
fetched live (not from memory) and the real standard/assessment-target code behind every item.

## Why this repo exists

[Ground School](https://github.com/avioweave/ground-school) pulled a generic "packs drive the
page" course engine out of its aviation-only code; [Boating School](https://github.com/avioweave/boating-school)
and [Driving School](https://github.com/avioweave/driving-school) proved it generalizes to
unrelated subjects. This repo is the first slice of a planned academic-study-aid family, scoped in
`avioweave/avioweave`'s `PUBLIC-EDUCATION-PLAN.md`: Math now; Reading/Language Arts, Science and
History/Social Science queued next, along with the full GED 4-subject set and a VA
homeschool-annual-assessment practice track.

**This repo's `src/` and `vendor/` folders are copies of the shared engine, not a dependency yet.**
A fix or feature added to one engine copy has to be ported to the others by hand until the planned
platform-package extraction happens.

## Why there's no attendance or bell schedule

By explicit instruction, this repo has **no attendance tracking, no bell schedule, and no truancy
concept anywhere.** The only record kept is a per-subject growth-over-time view: what was mastered,
and when (see `#/progress` in the running site, or `src/progress-view.js`). That's a transcript, not
an attendance log.

## Courses

### Elementary math (K-5 Virginia SOL) \u2014 `va-sol-elementary`

Counting and shapes through fractions, prime numbers and order of operations \u2014 a sample across
Kindergarten, Grade 3 and Grade 5 (not every grade in the band). See
[docs/SOURCES.md](docs/SOURCES.md) for the exact SOL codes and source document.

### Middle school math (6-8 Virginia SOL) \u2014 `va-sol-middle`

Integers, scientific notation, proportional reasoning and similar figures \u2014 a sample across Grade
6 and Grade 7.

### High school math (9-12 Virginia SOL) \u2014 `va-sol-high`

Algebra 1, Geometry and one Algebra 2 item: factoring, linear and quadratic functions, triangle
relationships, right-triangle trigonometry, and simplifying radical expressions.

### Math test-out ladder (K-12) \u2014 `test-out-ladder`

The "are you smarter than a 5th grader" hook, but with real placement instead of a binary
pass/fail: one rising climb strung from the three courses above (stage 1 = K, stage 2 = 3-5, stage
3 = 6-8, stage 4 = 9-12), so an adult or student finds exactly where they place. It adds no new
facts of its own \u2014 every item is the same object (same id, same SOL citation) as its source course.

### GED Mathematical Reasoning \u2014 `ged-math-reasoning`

GED Testing Service's own assessment-target codes (Q.1\u2013Q.8 quantitative, A.1\u2013A.7 algebraic),
reusing four high-school-tier items where the skill already overlaps and adding six new items for
skills the high-school sample doesn't already cover (unit rates, percent word problems, area,
mean, linear word problems, inequalities).

## Roadmap (not built yet)

Per `PUBLIC-EDUCATION-PLAN.md`: Reading/Language Arts, Science, and History/Social Science by VA
SOL grade band; the full GED 4-subject set (Reasoning Through Language Arts, Science, Social
Studies); a VA homeschool annual-assessment practice track (reading/language arts + math only,
styled after a nationally-normed achievement test's format); cross-links to Blue Ridge Technical
Center / CTE pathways already covered by sibling repos (automotive \u2192 `driving-school`, etc); and
an "age mode" concept for the shared drill engine itself, since a 2nd-grader learning phonics needs
different pacing/feedback than an adult GED learner \u2014 flagged as a genuine new engine capability,
not something any existing course already has.

## Files duplicated from the other AvioWeave schools (to collapse into a shared dependency later)

Copied as-is from `avioweave/driving-school` (itself copied from `avioweave/boating-school`, from
`avioweave/ground-school`'s platform engine):

- `src/app.js`, `src/catalog-view.js`, `src/catalog-data.js`, `src/progress-view.js`, `src/progress.js`,
  `src/session.js`, `src/pack.js`, `src/storage.js`, `src/keys.js`, `src/scheduler.js`, `src/drill.js`,
  `src/scorer.js`, `src/audio.js`, `src/figures.js` \u2014 the whole pack-neutral engine.
- `src/tools/index.js` and `src/tools/dial/` \u2014 the tool registry and the one reference tool; not
  used by this pack's courses yet, kept for parity with the other schools.
- `vendor/anywhere-store/` \u2014 the IndexedDB/localStorage progress store.
- `style.css`, `index.html`.
- `templates/starter-pack/` \u2014 the copy-me example pack, used as-is.
- `test/lib/harness.mjs`, `test/leak-rule.mjs` \u2014 the browser-test harness and the "no question
  answers itself" rule, shared verbatim.
- `scripts/pack-meta.mjs` \u2014 writes `index.html`'s `<head>` meta block from the default pack.
- `docs/COURSE-API.md`, `docs/BUILD-YOUR-OWN.md` \u2014 the course-authoring and pack-authoring guides
  (lightly adapted for this repo's pack id).

**Written new for this repo:** `packs/math/` (pack, catalog, all five courses and their tests),
`test/pack.test.mjs` (adapted word-leak regex for this pack's terms), `test/pack-browser.mjs` and
`scripts/test.mjs` (adapted for this repo's courses), `icon.svg`, `docs/SOURCES.md`,
`docs/social-preview*.jpg`, this README, the footer disclaimer in `index.html`.

## Build your own training pack

See [docs/BUILD-YOUR-OWN.md](docs/BUILD-YOUR-OWN.md). `packs/math/` is this pack;
`templates/starter-pack/` is the tiny example pack to copy for a new one. The full
course-authoring contract is [docs/COURSE-API.md](docs/COURSE-API.md).

## Running it locally

```sh
python3 -m http.server 8000      # or any static file server
# open http://localhost:8000/
```

## Tests

```sh
npm test                                           # unit tests: pack manifests + every course's facts and contract
npm run test:course -- va-sol-elementary           # + a course's own browser suite (needs Playwright + Chromium)
npm run test:framework                             # the platform suite (packs, rounds, breaks, Progress) on the starter pack
npm run test:all                                   # everything
```

MIT licensed (see [LICENSE](LICENSE)). **Study aid only \u2014 not a substitute for school, a diploma,
the GED exam, or any required assessment.**
