# AvioWeave Public School: Math, Reading/Language Arts, Electives, Science & History/Social Science

> **Working codename \u2014 not yet confirmed by Lewis Moten.** "AvioWeave Public School" follows this
> repo's own `project-naming` convention (namespace-qualified under `avioweave/`, lighter vetting,
> labeled unconfirmed everywhere) and may be renamed before it's considered final.

<img src="icon.svg" width="72" height="72" alt="icon" align="right">

![AvioWeave Public School social preview: a math badge on a dark background](docs/social-preview-640.jpg)

**A study aid for what Virginia's Standards of Learning (SOL), the GED exam and a homeschool
achievement test actually expect across math, reading/language arts, science and history/social
science \u2014 never actual educational material, a classroom substitute, or a test substitute.** Built
on the same drill engine as
[AvioWeave Ground School](https://github.com/avioweave/ground-school) (flight training),
[AvioWeave Boating School](https://github.com/avioweave/boating-school) (boating safety) and
[AvioWeave Driving School](https://github.com/avioweave/driving-school) (driver licensing). Each
course drills one skill until it sticks, every item citing the real Virginia SOL code or GED
assessment-target code it studies for.

Live: https://avioweave.github.io/public-school/

**Every page and every course footer says so in plain language: study aid only \u2014 not a substitute
for school, a diploma, the GED exam, or any required assessment.** See
[docs/SOURCES.md](docs/SOURCES.md) for exactly which VDOE and GED Testing Service documents were
fetched live (not from memory) and the real standard/assessment-target code behind every item.

## Why this repo exists

[Ground School](https://github.com/avioweave/ground-school) pulled a generic "packs drive the
page" course engine out of its aviation-only code; [Boating School](https://github.com/avioweave/boating-school)
and [Driving School](https://github.com/avioweave/driving-school) proved it generalizes to
unrelated subjects. This repo is a planned academic-study-aid family, scoped in
`avioweave/avioweave`'s `PUBLIC-EDUCATION-PLAN.md`: Math, Reading/Language Arts, Electives,
Science and History/Social Science are now live; the full GED 4-subject set (Mathematical
Reasoning, RLA and Science exist so far; Social Studies still queued) and a VA
homeschool-annual-assessment practice track are still queued next. Reading/Language Arts was the
second subject built because
Virginia's homeschool annual-assessment exemption (Code of Virginia \u00a7 22.1-254.1)
requires a nationally-normed achievement test or evaluator letter covering core subjects, and
reading/language arts plus math are exactly those two core subjects. Electives (section 8 of the
education plan) is sourced from Warren County Public Schools' own published Program of Studies.
Science and History/Social Science (this pass) round out the other two core K-12 subjects,
each by Virginia SOL grade band (K-5, 6-8, 9-12), with no GED track of their own yet.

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

### GED Mathematical Reasoning — `ged-math-reasoning`

GED Testing Service's own assessment-target codes (Q.1–Q.8 quantitative, A.1–A.7 algebraic),
reusing four high-school-tier items where the skill already overlaps and adding six new items for
skills the high-school sample doesn't already cover (unit rates, percent word problems, area,
mean, linear word problems, inequalities).

## Reading/Language Arts courses (`packs/reading/`, `?pack=reading`)

Same engine, same pattern, a second subject pack alongside Math. The site defaults to Math;
add `?pack=reading` to the address to open this one.

### Elementary reading (K-5 Virginia SOL) — `va-sol-elementary`

Story sequence and literal questions through main idea, context clues and commas in a series — a
sample across Kindergarten, Grade 3 and Grade 5 (not every grade in the band).

### Middle school reading (6-8 Virginia SOL) — `va-sol-middle`

Internal/external conflict, tracing an argument's claims, connotation vs. denotation and sentence
types — a sample across Grade 6 and Grade 7.

### High school reading/language arts (9-12 Virginia SOL) — `va-sol-high`

Rhetorical appeals (ethos/logos/pathos), active/passive voice, literary devices (paradox),
nuanced vocabulary and clause types — a sample across grades 9 through 12.

### Reading test-out ladder (K-12) — `test-out-ladder`

Same idea as the math ladder: one rising climb strung from the three reading courses above (stage
1 = K, stage 2 = 3-5, stage 3 = 6-8, stage 4 = 9-12). Adds no new facts of its own.

### GED Reasoning Through Language Arts (RLA) — `ged-rla-reasoning`

GED Testing Service's own assessment-target codes (R.x reading, W.x writing, L.x language/editing),
reusing four high-school-tier items where the skill already overlaps and adding six new items for
skills the high-school sample doesn't already cover (main-idea comprehension, author's purpose,
subject-verb/pronoun agreement, word meaning in context, standard English conventions).

## Science courses (`packs/science/`, `?pack=science`)

Same engine, same pattern, a fourth subject pack by Virginia's 2018 Science Standards of
Learning grade band, plus a GED Science track. Sourced live from the Virginia Department of
Education's own published Science SOL and curriculum framework documents, and from GED Testing
Service's own published Assessment Guide for Educators: Science; see
[docs/SOURCES.md](docs/SOURCES.md) for the exact codes and documents used.

### Elementary science (K-5 Virginia SOL) — `va-sol-elementary`

Pushes and pulls, the five senses, simple machines, the water cycle, electricity and visible
light — a sample across Kindergarten, Grade 3 and Grade 5.

### Middle school science (6-8 Virginia SOL) — `va-sol-middle`

The solar system and properties of air (Grade 6), ecosystem matter cycles and genetics (Life
Science), and Newton's laws and static electricity (Physical Science). Virginia's middle-school
sequence is not split by grade the way K-6 are: grades 7-8 run a Life Science course and a
Physical Science course, not "grade 7 science"/"grade 8 science" by name.

### High school science (9-12 Virginia SOL: Earth Science, Biology, Chemistry, Physics) — `va-sol-high`

Earth-science measurement tools, photosynthesis/DNA/natural selection in Biology, chemical
formulas and molar relationships in Chemistry, and Newton's laws/momentum/waves in Physics.

### Science test-out ladder (K-12) — `test-out-ladder`

Same idea as the math and reading ladders: one rising climb strung from the three science
courses above. Adds no new facts of its own.

## History/Social Science courses (`packs/history/`, `?pack=history`)

A fifth subject pack by Virginia's 2023 History and Social Science Standards of Learning grade
band, approved by the Virginia Board of Education April 20, 2023, plus a GED Social Studies
course. Sourced live from VDOE's own published standards document and GED Testing Service's own
assessment guide; see [docs/SOURCES.md](docs/SOURCES.md).

### Elementary history/social science (K-5 Virginia SOL) — `va-sol-elementary`

Community roles and maps (Kindergarten), Virginia's geography and the Revolutionary War
(Virginia Studies, Grade 4), and the Declaration of Independence and the Civil War (US History
to 1865, Grade 5).

### Middle school history/social science (6-8 Virginia SOL) — `va-sol-middle`

Westward expansion and Reconstruction (US History 1865-present, Grade 6), the Constitution,
citizenship and economics (Civics and Economics, Grade 7), and world regions (World Geography,
Grade 8).

### High school history/social science (9-12 Virginia SOL) — `va-sol-high`

World History I/II (the Paleolithic-to-Neolithic transition and the world around 1500 A.D.),
Virginia and US History (early explorers, westward expansion's effect on Indigenous peoples),
and Government (the ancient roots of American constitutional government).

### History/social science test-out ladder (K-12) — `test-out-ladder`

Same idea as the other ladders: one rising climb strung from the three history courses above.
Adds no new facts of its own.

### GED Social Studies — `ged-social-studies`

Reuses three Virginia high-school-tier items where the skill already overlaps (the ancient roots
of American government, early explorers of the Americas, U.S. Indian policy and westward
expansion), plus new items for Social Studies Practices and content domains the VA high-school
bank doesn't cover on its own: reading an explicit detail from the First Amendment's text,
distinguishing fact from opinion about the Emancipation Proclamation, reading a U.S. GDP growth
table, opportunity cost, the 1930 Smoot-Hawley Tariff Act's cause-and-effect, an author's point of
view in MLK's "Letter from Birmingham Jail," and a region defined by shared economic traits (the
"Rust Belt"). Sourced live from GED Testing Service's own Assessment Guide for Educators: Social
Studies; see [docs/SOURCES.md](docs/SOURCES.md).

## Electives pack — `packs/electives/` (`?pack=electives`)

A third, separate pack: Business/Tech, Communication, Finance and Cybersecurity elective skills,
sourced from Warren County Public Schools' own published Program of Studies. Open it at
https://avioweave.github.io/public-school/?pack=electives. Full detail, sourcing and why its
typing course is built differently from every flashcard/quiz course in this repo:
[packs/electives/README.md](packs/electives/README.md).

- **Typing / Keyboarding Basics** — `typing-basics`: a real touch-typing drill (home row, top
  row, bottom row, common words, a timed sprint) scored live from actual keystrokes
  (words-per-minute and accuracy), using a new `typing` tool — a different interaction style from
  every other course here, disclosed plainly in that pack's README.
- **Public Speaking Basics** — `public-speaking-basics`: flashcard/quiz style, like every math
  and reading course, covering speech structure, audience awareness, delivery and WCPS's own
  Theatre/Drama course descriptions (WCPS has no standalone Public Speaking elective).
- **Economics and Personal Finance Basics** — `economics-personal-finance`: flashcard/quiz style,
  covering the five roles WCPS names (consumer, saver, investor, entrepreneur, active citizen),
  markets, global interconnection and human capital, grounded in WCPS's own standalone Economics
  and Personal Finance course (6120C, Grades 11-12, a graduation requirement).
- **Cybersecurity Basics** — `cybersecurity-basics`: flashcard/quiz style, covering strong
  passwords, multi-factor authentication, phishing, malware, updates, public Wi-Fi risk, social
  engineering, backups and privacy settings, grounded in WCPS's own Fundamentals of Cybersecurity
  course (6302C).

## Roadmap (not built yet)

Per `PUBLIC-EDUCATION-PLAN.md`: Science and History/Social Science by VA SOL grade band are now
live (this pass), and all four GED subjects (Mathematical Reasoning, RLA, Science, Social Studies)
are now built. Still open: a VA homeschool annual-assessment practice
track (reading/language arts + math only, styled after a nationally-normed achievement test's
format); cross-links to Blue Ridge Technical Center / CTE pathways already covered by sibling
repos (automotive \u2192 `driving-school`, etc); and an "age mode" concept for the shared drill
engine itself, since a 2nd-grader learning phonics needs different pacing/feedback than an adult
GED learner \u2014 flagged as a genuine new engine capability, not something any existing course
already has.

## Files duplicated from the other AvioWeave schools (to collapse into a shared dependency later)

Copied as-is from `avioweave/driving-school` (itself copied from `avioweave/boating-school`, from
`avioweave/ground-school`'s platform engine):

- `src/app.js`, `src/catalog-view.js`, `src/catalog-data.js`, `src/progress-view.js`, `src/progress.js`,
  `src/session.js`, `src/pack.js`, `src/storage.js`, `src/keys.js`, `src/scheduler.js`, `src/drill.js`,
  `src/scorer.js`, `src/audio.js`, `src/figures.js` \u2014 the whole pack-neutral engine.
- `src/tools/index.js` and `src/tools/dial/` — the tool registry and the dial reference tool,
  copied in but not used by any course yet, kept for parity with the other schools.
- `vendor/anywhere-store/` \u2014 the IndexedDB/localStorage progress store.
- `style.css`, `index.html`.
- `templates/starter-pack/` \u2014 the copy-me example pack, used as-is.
- `test/lib/harness.mjs`, `test/leak-rule.mjs` \u2014 the browser-test harness and the "no question
  answers itself" rule, shared verbatim.
- `scripts/pack-meta.mjs` \u2014 writes `index.html`'s `<head>` meta block from the default pack.
- `docs/COURSE-API.md`, `docs/BUILD-YOUR-OWN.md` \u2014 the course-authoring and pack-authoring guides
  (lightly adapted for this repo's pack id).

**Written new for this repo:** `packs/math/`, `packs/reading/`, `packs/electives/`,
`packs/science/` and `packs/history/` (pack, catalog, courses and their tests),
`src/tools/typing/` (the typing tool `electives/typing-basics` uses, the first tool this repo's
courses actually use), `test/pack.test.mjs` (adapted word-leak regex for this pack's terms),
`test/pack-browser.mjs` and `scripts/test.mjs` (pack-agnostic: walks every pack listed in
`packs/index.json`), `icon.svg`, `docs/SOURCES.md`, `docs/social-preview*.jpg`, this README, the
footer disclaimer in `index.html`.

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
npm run test:all                                   # everything, every pack
```

MIT licensed (see [LICENSE](LICENSE)). **Study aid only \u2014 not a substitute for school, a diploma,
the GED exam, or any required assessment.**
