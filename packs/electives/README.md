# Electives: Typing / Keyboarding, Public Speaking, Economics/Personal Finance & Cybersecurity Basics

> **Working codename -- not yet confirmed by Lewis Moten.** Part of
> [AvioWeave Public School](../../README.md) (working codename), scoped in
> `avioweave/avioweave`'s `PUBLIC-EDUCATION-PLAN.md` sections 8 (electives)
> and 9 (sports).

Open it with `?pack=electives` on the live site:
https://avioweave.github.io/public-school/?pack=electives

**Study aid only -- not a substitute for school, a diploma, the GED exam, or
any required assessment.** No attendance tracking anywhere; only a
per-subject growth-over-time view (`#/progress`).

## Why these courses

Warren County Public Schools' own published 2026-27 Program of Studies
(wcpsva.org/programofstudies, fetched live for both the High School and
Middle School PDFs, not from memory) lists real Business/Tech electives
(Accounting, Entrepreneurship Education, Computer Information Systems and
more) and names touch keyboarding as a skill those courses assume or teach
early on -- but it does not list typing itself as a standalone elective, and
it has **no standalone "Public Speaking" elective** either. These courses
are built honestly around what WCPS's real document actually says, not
around an assumed course catalog:

- **Typing / Keyboarding Basics** is not itself a WCPS course, but touch
  keyboarding is a named prerequisite for WCPS's own "Computer Information
  Systems -- Microsoft Office Suite" ("Keyboarding course(s) or
  teacher-approved documentation of touch keyboarding skills"), and the
  middle-school business courses ("Make it Your Business", "Coding and
  Digital Technology") say touch-keyboarding instruction is taught early in
  the course. It fits naturally under Business/Tech as the skill underneath
  those courses.
- **Public Speaking Basics** draws on WCPS's own Theatre/Drama course
  descriptions (Exploratory Drama/Theatre I-III, grades 6-8, and Theatre I,
  grades 9-12), which explicitly name "public speaking" as a skill taught
  there -- that is the real, cited WCPS source, since WCPS has no standalone
  Public Speaking elective -- combined with general, uncontroversial
  public-speaking fundamentals (structure, audience awareness, delivery),
  cross-checked against Virginia's Community Colleges' published CST 100
  course description. See each course's `sources` for the exact citations.
- **Economics and Personal Finance Basics** is different from the other
  two: WCPS *does* publish a standalone "Economics and Personal Finance"
  elective (course code 6120C, Grades 11-12, 1 credit, no prerequisite),
  fetched live from the same High School Program of Studies PDF (page 22).
  Every item quotes or closely paraphrases that real, published course
  description and its graduation-requirement note (the board-approved CTE
  credential requirement for students entering ninth grade 2013-14 or
  later, plus this specific course's own state-approved industry-credential
  requirement).
- **Cybersecurity Basics** draws on WCPS's own "Fundamentals of
  Cybersecurity" course (6302C, grades 9-12, Business and Information
  Technology), whose description names "the principles of cybersecurity"
  and "threats and protective measures" -- the real items are general,
  uncontroversial cybersecurity fundamentals (passwords, MFA, phishing,
  malware, updates, public Wi-Fi, social engineering, backups, privacy
  settings) cross-checked against CISA's published consumer guidance.

## Why typing is built differently (and the other courses are not)

Every other course in this entire repo -- every Math course, and this
pack's own Public Speaking, Economics/Personal Finance and Cybersecurity
Basics courses -- is a **flashcard/quiz**: one fact or skill per item,
answered with a single key press or a multiple-choice pick (`key` or
`choose`), checked once, then the next prompt. That fits testing
*knowledge* (do you know the fact?).

Touch typing is not knowledge to recall; it is a **continuous motor skill**
you get better at by doing, and the only honest way to measure it is to
watch you actually do it: capture real keystrokes as you type a whole
passage, and score your words-per-minute and accuracy from those keystrokes
-- not from a single graded guess. So Typing / Keyboarding Basics uses:

- a new **`typing` tool** (`src/tools/typing/`), the second tool in this
  shared engine (after the unused `dial`), mounted through the existing
  `interactive` answer mode;
- a plain, focused `<input type="text">` the learner types into for real,
  with every keystroke read through the browser's own `input` event (no
  simulated or sampled input);
- live, continuously-updating feedback (the passage highlighted correct/
  wrong character by character, plus a running WPM and accuracy readout),
  not feedback shown only after a single submit; and
- a `check()` that grades the *whole run* (finished the passage, met a
  minimum accuracy for that drill stage) rather than a single right/wrong
  answer.

Concretely: every other course's prompt shows a *hidden* answer and checks
whether you guessed it. Typing's prompt shows the *target passage in full*
(you must see it to type it -- that is the entire point) and checks how well
you reproduced it. This is a deliberate, disclosed break from the "never
show the answer" rule the rest of the engine follows -- not an oversight.
It still fits the engine's wider contract (one level, teach-before-test
intro cards, the same mastery grid and spaced-repetition boxes, the same
Progress view, the same Export/Import), so Typing / Keyboarding Basics
behaves like any other course everywhere except inside its own drill
screen. See `docs/COURSE-API.md`, section 5 ("Tools"), for the tool
contract `src/tools/typing/index.js` implements.

## Courses

### Typing / Keyboarding Basics -- `typing-basics`

Home row (ASDF JKL;), top row, bottom row, common short words, and a timed
speed/accuracy sprint -- five real drill stages, each scored from live
keystrokes (words-per-minute and accuracy), not flashcards.

### Public Speaking Basics -- `public-speaking-basics`

Ten flashcard/quiz items: the three-part speech structure, the three
classic speech purposes, audience awareness, organizational patterns,
delivery modes, vocal and nonverbal delivery, managing speech anxiety,
using visual aids well, and where WCPS's own published Program of Studies
actually names "public speaking" as a skill taught.

### Economics and Personal Finance Basics -- `economics-personal-finance`

Seven flashcard/quiz items, all drawn from WCPS's own standalone
Economics and Personal Finance course listing (6120C, Grades 11-12): the
five roles it names (consumer, saver, investor, entrepreneur, active
citizen), how economies and markets operate, the U.S. economy's global
interconnection, human capital as your most valuable resource, the
course's own code/grade-band/credit facts, and its graduation-requirement
note (the board-approved CTE credential requirement plus this course's own
state-approved industry-credential requirement).

### Cybersecurity Basics -- `cybersecurity-basics`

Ten flashcard/quiz items: strong passwords, multi-factor authentication,
phishing, malware types, software updates, public Wi-Fi risk, social
engineering, backups, privacy settings, and WCPS's own Fundamentals of
Cybersecurity course description.

## Tests

```sh
npm test                                          # unit tests: this pack's manifest + all four courses' facts and contracts
npm run test:course -- typing-basics              # + the typing course's own browser suite (real keystroke capture)
npm run test:course -- public-speaking-basics
npm run test:course -- economics-personal-finance
npm run test:course -- cybersecurity-basics
npm run test:all                                  # everything, across every pack
```

`test/typing-basics.test.mjs`, `test/public-speaking-basics.test.mjs`,
`test/economics-personal-finance.test.mjs` and
`test/cybersecurity-basics.test.mjs` are this pack's unit tests;
`packs/electives/courses/typing-basics/course.browser.mjs`,
`packs/electives/courses/public-speaking-basics/course.browser.mjs`,
`packs/electives/courses/economics-personal-finance/course.browser.mjs` and
`packs/electives/courses/cybersecurity-basics/course.browser.mjs`
are its browser suites. `scripts/test.mjs` discovers every pack's courses
from each pack's own `courses/index.js` registry (not a hardcoded list),
so `npm run test:all` exercises this pack automatically.
