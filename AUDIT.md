# Audit (2027-01-01)

An honest pass over `avioweave/public-school` checking for the exact bug class just fixed
(`electives/typing-basics` missing `item.label`, which showed literal "New: undefined" on the
live intro card), structural consistency against the established AvioWeave school-repo pattern
(`ground-school` -> `boating-school` -> `driving-school`), and thin-content coverage against a
real public-school curriculum.

## What was checked live

Loaded the real live site (`https://avioweave.github.io/public-school/`), not just the test
suite, for all three packs (`math`, `reading`, `electives`) and every route: the landing/catalog
page, `#/catalog`, `#/progress`, and the drill screen for at least one course per pack (including
clicking into every course's very first item, which is exactly where the fixed bug showed up).
Checked `document.body.innerText` for the literal string `"undefined"` at each stop.

**Result: none found.** Every course's intro card now reads "NEW: `<real item name>`" (e.g. "NEW:
COUNTING BY TENS AND ONES (K.NS.1)", "NEW: HOME ROW (ASDF JKL;)"). Grepped every course module's
item list programmatically (`node -e "import(...)"` over all 12 courses) for any item missing a
`.label` field -- zero missing. The earlier fix was the only instance of this bug class; it does
not recur anywhere else in the current catalog.

## Structural consistency fix made

Compared this repo's test coverage against `driving-school` (the most recently built sibling):
every one of driving-school's released/building courses ships its own `course.browser.mjs`
suite. `public-school` only had one per pack (`va-sol-elementary` in math and reading, plus both
electives courses) -- 4 of its 12 courses had no course-specific browser suite at all
(`va-sol-middle`, `va-sol-high`, `test-out-ladder`, `ged-math-reasoning` in math; the same four
ids in reading). The generic `pack-browser.mjs` framework suite covered the platform mechanics on
the starter pack only, so these four-per-pack courses had zero browser-level proof their own
catalog entry, intro card, choose-answer flow and mastery grid actually work end-to-end.

**Fixed:** added `course.browser.mjs` for all 8 missing courses, following the exact pattern of
the existing `va-sol-elementary` suites (boots into the right pack/course, teaches before testing,
exercises the choose-answer flow including a deliberate miss, checks the mastery grid updates,
checks two viewport sizes fit without scroll, checks no cross-subject word leakage, checks the
footer disclaimer, checks zero console errors). All now pass:

```
npm run test:all
-> unit: 89 ok
-> 13 course.browser suites: 11-13 checks each, all passing
-> pack-browser (framework): 16 ok
-> 241 passed, 0 failed
```

No other structural inconsistency found: `packs/index.json`, each `pack.json`, each
`catalog.json` and each `courses/index.js` all follow the shared-engine schema identically to
`driving-school`/`boating-school`; every course module has the required fields, unique item ids,
an intro and a grid label (unit-tested already, reconfirmed here); no `node_modules` or stray
symlinks are tracked; GitHub Pages is enabled and live (`status: built`).

## Thin-content coverage vs. a real public-school curriculum

This is the one genuine, already-partially-acknowledged gap, and it's out of scope to silently
"fix" by fabricating two new subject packs in an audit pass:

- **Math and Reading/Language Arts are real, sourced, and reasonably deep** (K-5, 6-8, 9-12 bands,
  a cross-grade test-out ladder, and a GED track each, all citing live-fetched VDOE/GED Testing
  Service codes -- see `docs/SOURCES.md`).
- **Science and History/Social Science -- two of the other core K-12 subjects -- are completely
  absent.** No pack, no catalog entries, not even a "planned" stub course. The README's own
  Roadmap section already says this plainly ("Science and History/Social Science by VA SOL grade
  band... queued next"), so this isn't a hidden gap, but it is real and it is the largest
  remaining hole relative to "what a real public school covers." Virginia's own homeschool
  annual-assessment statute (Code of Virginia S 22.1-254.1) that this repo cites only requires a
  nationally-normed test covering reading/language arts and math, which is why those two were
  built first and why this repo is not simply incomplete by accident -- but it does mean a learner
  using this site alone gets no science or social-studies practice at all.
- **Electives is exactly two courses** (Typing, Public Speaking) out of the much larger elective
  catalog a real school offers (art, music, foreign language, PE/health, CTE pathways). The
  README documents this honestly as sourced narrowly from Warren County Public Schools' own
  published Program of Studies rather than invented broadly.
- **No art/cover images for Reading or Electives** -- only the Math pack has
  `packs/math/art/{640,1280}/*.webp`; `packs/reading/pack.json` and `packs/electives/pack.json`
  have no `"art"` key and every course in both catalogs is `"art": false`. This isn't a bug (the
  engine handles `art: false` gracefully, confirmed live -- no broken image, no layout shift) but
  it is thinner visual polish than the Math pack, which does have real cover art per course.

**Left out of scope for this pass, by design:** building Science and/or History/Social Science
packs is a multi-course, sourced-content build (VDOE standard lookups, GED assessment-target
mapping, item authorship, art) on the scale of the existing Math/Reading packs -- not a bug fix.
Doing that honestly (live-fetched sourcing, not fabricated standard codes) needs its own
dedicated build pass, tracked the same way Math and Reading were. This audit's job was to find and
fix genuine defects and structural gaps in what already exists, and to report the curriculum gap
plainly rather than paper over it with invented content. Generating cover art for Reading/
Electives is a smaller, purely cosmetic follow-up that could reasonably be picked up on its own
without the sourcing work Science/Social Studies needs.

## Net changes in this pass

- Added 8 missing `course.browser.mjs` suites (`packs/math/courses/{va-sol-middle,va-sol-high,
  test-out-ladder,ged-math-reasoning}/` and the same four ids under `packs/reading/courses/`).
- Committed `package-lock.json` (untracked locally; every sibling school repo tracks it).
- This `AUDIT.md`.
- No source/content files changed -- the `item.label` fix that prompted this audit already landed
  and was reconfirmed live; no new instance of that bug exists anywhere in the current catalog.

## 2027-01-01 follow-up: Science and History/Social Science packs built

Built the two subject packs this repo's own README roadmap named as queued next: `packs/science/`
and `packs/history/` (`?pack=science`, `?pack=history`), each with the same four-course shape as
Math/Reading (`va-sol-elementary`, `va-sol-middle`, `va-sol-high`, `test-out-ladder`) and wired
into `packs/index.json` the same way. `npm run test:all` now passes 391 checks (151 unit + 20
`course.browser` suites, 11-13 checks each, + 16 framework checks), 0 failures. Both packs were
also loaded live against a local static server (console-error-checked) before pushing: landing
pages, catalog groupings and a drill screen on each pack render correctly with no stray
"undefined" text and no console errors.

### Sourcing

Every item cites a real Virginia SOL code, fetched live via web search against VDOE's own
published standards/curriculum-framework documents (2018 Science SOL; 2023 History and Social
Science SOL, approved April 20, 2023) -- not from memory, and not invented. Exact codes and
citations are in `docs/SOURCES.md`. Distinct, checked against a code's real content before an
item was written around it (e.g. `USII.2`'s real subject is Reconstruction/Lincoln's
assassination, not guessed; `CE.11`'s real subject is opportunity cost, not guessed).

### Grade-band sampling decisions (same convention as Math/Reading, made explicit here)

- **Science elementary band** samples Kindergarten (K.2, K.5), Grade 3 (3.2, 3.7) and Grade 5
  (5.4, 5.6) -- not every grade K-5. Virginia's actual K-5 science sequence is one course per
  grade; this mirrors the exact K/3/5 sampling pattern Math and Reading already use.
- **Science middle band** samples Grade 6 (6.2, 6.7) plus the Life Science course (LS.5, LS.10)
  and the Physical Science course (PS.8, PS.9). This is a genuine structural difference from
  Math/Reading's middle band (which samples grades 6 and 7 directly): Virginia's own middle-school
  science sequence is NOT divided into "grade 7 science"/"grade 8 science" the way math and
  English are -- it runs Grade 6 Science by grade, then a Life Science course and a Physical
  Science course as two further, division-ordered school years (not strictly tied to grade 7 vs.
  grade 8). Documented plainly in both the catalog and README rather than forcing a false
  grade-7/grade-8 split that VDOE's own standards don't use.
- **Science high band** samples across all four separate high-school courses (Earth Science,
  Biology, Chemistry, Physics) rather than a single course sequence like Math's Algebra
  1/Geometry/Algebra 2 -- because Virginia's science high-school sequence genuinely is four
  separate year-long courses, not stages of one subject. 9 items total (2-3 per course), matching
  Math/Reading's high-band item count.
- **History elementary band** samples Kindergarten (K.5, K.7, civics/geography skills -- Virginia
  K-3 history standards are organized by skill strand, not a single yearly "history course" the
  way grades 4+ are), Grade 4 Virginia Studies (VS.1, VS.5) and Grade 5 US History to 1865
  (USI.5/6, USI.9). This intentionally skips Grades 1-3's own standards (K is enough to represent
  the K-3 skill-strand era; VS/USI are the first two full history *courses* a Virginia student
  takes) -- the same kind of deliberate, disclosed sampling choice Math/Reading make for their own
  elementary bands.
- **History middle band** samples Grade 6 (USII.1, USII.2), Grade 7 Civics and Economics (CE.1,
  CE.6, CE.11) and Grade 8 World Geography (WG.6) -- one course per grade, matching Virginia's
  real grade-to-course assignment for 6-8 history/social science (unlike science's band, which
  does NOT map one course per grade at 7-8).
- **History high band** samples across World History I, World History II, Virginia and US
  History, and Government -- four separate courses, each normally a distinct year/semester,
  mirroring the same "sample across the real separate high-school courses" approach Math (Algebra
  1/Geometry/Algebra 2) and Science (Earth Science/Biology/Chemistry/Physics) both use.

### Genuine content gaps and scope decisions (documented, not silently fixed)

- **No GED Science or GED Social Studies track in either new pack.** The task explicitly scoped
  the full GED 4-subject set as a still-open item (Math's `ged-math-reasoning` and Reading's
  `ged-rla-reasoning` already exist; GED Science and GED Social Studies -- Reasoning Through
  Social Studies -- do not). Building those honestly needs the same live-fetched GED Testing
  Service assessment-target-code sourcing the existing two GED tracks used, which is out of scope
  for this pass per the task's own instruction to leave the GED 4-subject set open. Each pack's
  catalog, pack.json and README section say this plainly rather than silently shipping a
  four-course pack and calling it complete.
- **No cover art.** Like Reading and Electives (and unlike Math), neither new pack has
  `art/{640,1280}/*.webp` cover images; every course catalog entry is `"art": false`. Confirmed
  live that the engine handles this gracefully (no broken image, no layout shift) -- this is a
  cosmetic follow-up, not a defect, consistent with the prior audit's note about Reading/Electives.
- **Warren County Public Schools cross-check:** WCPS's own published Program of Studies
  (Middle and High School PDFs at wcpsva.org/programofstudies, the same source the Electives pack
  used) is a K-12 *course catalog*, not a standards document -- it does not publish its own
  Science or History/Social Science standards; it teaches the state VDOE SOL directly. One real,
  worth-noting difference found: a WCPS course-catalog document locally labels its Civics and
  Economics course "Civics and Economics (Grade 8) SOL" (course code 2357C, prerequisite "U.S.
  History to 1865"), while VDOE's own statewide 2023 standards place Civics and Economics at
  Grade 7 (and World Geography at Grade 8). This repo's `hist-ce-*` items are built from VDOE's
  statewide CE.1/CE.6/CE.11 standard content either way (the content doesn't change by grade
  number), so the items are unaffected, but the grade label used in this repo's own course
  summaries/README ("Grade 7 Civics and Economics") follows VDOE's statewide assignment, not
  WCPS's locally shifted sequence -- flagged here rather than silently assumed to match.
- **Sample depth, not full coverage.** Like every existing course in this repo, each new course
  is a representative sample (6-9 items) of its SOL strand/grade band, not the full
  standard-by-standard curriculum. This matches the established Math/Reading convention and is
  stated in every course's own `notes`/`summary` field.

### Net changes in this follow-up pass

- New: `packs/science/` and `packs/history/` (pack.json, catalog.json, 4 courses each with
  `index.js` + `course.browser.mjs`, `courses/index.js`).
- New: 8 unit test files (`test/science-*.test.mjs`, `test/history-*.test.mjs`).
- Edited: `packs/index.json` (wired both new packs in), `README.md` (roadmap + two new course
  sections + top-line subject list), `docs/SOURCES.md` (citations for both new packs),
  `package.json` (description + keywords), this `AUDIT.md`.

## 2027-01-02: Hero banner wired in (first integration)

A site-wide hero banner was never scoped/generated before this change.
This is the repo's **first** hero banner, not a replacement.

- Source art: `heroes/public-school-hub_hero-hero.png` (2560x1097, 21:9,
  ChatGPT-generated) from the 2027-01-02 image batch.
- Converted to two JPEGs (flat illustration, no real alpha needed) and
  committed at:
  - `docs/hero.jpg` — 1600x686, quality 86
  - `docs/hero-800.jpg` — 800x343, quality 85
- Wired into `index.html` as a new `.landing-hero` block at the top of
  `#landing-view`, above the existing `.landing-head` block:
  ```html
  <div class="landing-hero">
    <img class="landing-hero-img" src="docs/hero-800.jpg"
         srcset="docs/hero-800.jpg 800w, docs/hero.jpg 1600w"
         sizes="(max-width: 700px) 100vw, 1500px"
         width="1600" height="686" loading="eager"
         alt="An open notebook, a compass and a small stack of books on a sunny desk by a window">
  </div>
  ```
  The alt text avoids this repo's own `test/pack.test.mjs` `PACK_WORDS`
  vocabulary (Virginia SOL, standards of learning, homeschool, algebra,
  geometry, etc.) since engine files including `index.html` (outside the
  generated `pack-meta` block) must stay topic-generic.
- Styled in `style.css` (`.landing-hero`, `.landing-hero-img`): full-width,
  `aspect-ratio: 21/9`, `object-fit: cover`, rounded corners + themed border
  matching the existing card styling.
- Verified: `npm run test:all` passes clean (391/391) on a fresh clone;
  live Pages demo (`https://avioweave.github.io/public-school/`) shows the
  real banner at the top of the landing page with zero console errors.
