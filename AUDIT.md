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
