// Course: Typing / Keyboarding Basics (packs/electives/courses/typing-basics).
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or any required assessment.
//
// Different from every other course in this pack (and in this repo): this is
// a real touch-typing practice drill, not a flashcard. It uses the
// `interactive` answer mode with the new `typing` tool (src/tools/typing/),
// which captures actual keystrokes as you type a passage and scores live
// words-per-minute and accuracy -- continuous performance measurement, not
// a single key press or multiple-choice pick. See this pack's README,
// "Why typing is built differently", for why.
//
// Typing itself is not a standalone course in Warren County Public Schools'
// own published 2026-27 Program of Studies. It IS a named prerequisite
// skill for WCPS's own Business/Tech sequence: "Computer Information
// Systems -- Microsoft Office Suite" lists "Keyboarding course(s) or
// teacher-approved documentation of touch keyboarding skills" as its
// prerequisite, and the middle-school business courses ("Make it Your
// Business", "Coding and Digital Technology") say "Basic touch keyboarding
// instruction is provided early in this semester course." Fetched live from
// WCPS's own published Program of Studies PDFs (wcpsva.org/programofstudies),
// not from memory. See docs/SOURCES.md.
//
// It imports nothing but the shared drill engine conventions, so it can be
// copied as-is into another pack.

export const ITEMS = [
  { id: 'home-row', title: 'Home row (ASDF JKL;)', label: 'Home row (ASDF JKL;)', short: 'HR', minAccuracy: 85,
    intro: 'The home row is where every touch typist\u2019s fingers rest: left hand on A S D F, right hand on J K L ;. Each finger always returns here between keys, without looking at the keyboard.',
    passage: 'asdf jkl; asdf jkl; fjfj dkdk slsl a;a; sad lad flask dallas fall jalal' },
  { id: 'top-row', title: 'Top row (QWERTY)', label: 'Top row (QWERTY)', short: 'TR', minAccuracy: 82,
    intro: 'The top row sits just above home row: Q W E R T Y U I O P. Reach up from home row and back, one finger at a time, without moving your wrists.',
    passage: 'qwer tyui op qwer tyui op quiet write type your wet rope tower quote' },
  { id: 'bottom-row', title: 'Bottom row (ZXCVBNM)', label: 'Bottom row (ZXCVBNM)', short: 'BR', minAccuracy: 80,
    intro: 'The bottom row sits just below home row: Z X C V B N M. It is the row learners find hardest at first, since the stretch down is less natural than reaching up.',
    passage: 'zxcv bnm, zxcv bnm, can vex man zoom box van exam zinc climb next cave' },
  { id: 'common-words', title: 'Common short words', label: 'Common short words', short: 'CW', minAccuracy: 88,
    intro: 'Fluent typing means typing whole common words as a single motion, not letter by letter. These are some of the shortest, most frequent words in English.',
    passage: 'the and you that was for are with his they this have from one had word' },
  { id: 'speed-sprint', title: 'Speed & accuracy sprint', label: 'Speed & accuracy sprint', short: 'SS', minAccuracy: 90,
    intro: 'A timed sprint mixes letters, common words and punctuation -- the same way real typing does. Go for your best accuracy first; speed comes with practice.',
    passage: 'the quick brown fox jumps over the lazy dog, and the dog barely stirs.' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

function typingPrompt(item) {
  return {
    items: [item.id], label: item.title, topic: 'Typing practice',
    question: 'Type the passage shown, exactly as you see it.',
    hint: `Backspace fixes a mistake. Keep going until every character is typed, then press Enter. Aim for at least ${item.minAccuracy}% accuracy.`,
    scene: null,
    answer: { type: 'interactive', tool: 'typing', options: { passage: item.passage } },
    // This prompt's "answer" is a passage you must see to type, not a secret
    // to guess -- showing it is the whole point, unlike every other course's
    // hidden answer. text/solution carry the pass/fail target as an object
    // (never a bare string), which this engine's leak rule already treats as
    // a placement, not a label, so this never trips the "no leaking" check.
    text: `Typed with at least ${item.minAccuracy}% accuracy`,
    solution: { done: true, accuracy: Math.max(item.minAccuracy, 95), wpm: 30 },
    check: (value) => {
      const v = value && typeof value === 'object' ? value : {};
      const ok = !!v.done && Number(v.accuracy) >= item.minAccuracy;
      const wpm = Math.round(Number(v.wpm) || 0);
      const acc = Math.round(Number(v.accuracy) || 0);
      return {
        correct: ok,
        expected: `at least ${item.minAccuracy}% accuracy, passage finished`,
        detail: ok
          ? `${wpm} WPM at ${acc}% accuracy -- nice work.`
          : v.done
            ? `Finished at ${acc}% accuracy; this drill wants at least ${item.minAccuracy}%. Try again, a little slower.`
            : `Finish typing the whole passage first (you had ${acc}% accuracy so far).`
      };
    }
  };
}

export default {
  id: 'typing-basics',
  kind: 'visual',
  title: 'Typing / Keyboarding Basics',
  summary: 'A real touch-typing drill: home row, top row, bottom row, common words and a timed speed/accuracy sprint, scored live from your actual keystrokes (words per minute and accuracy), not a flashcard.',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 1 },
  levels: [{ id: 'all', title: 'Typing practice', pool: 'all', single: true, make: (ctx) => typingPrompt(ctx.pick('all')) }],
  autoLevel() { return this.levels[0]; },
  gridLabel: (item) => ({ big: item.short, small: item.title }),
  itemById: (id) => BY_ID.get(id) || null,
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.title, text: item.intro, scene: null, answer: `Passage: \u201c${item.passage}\u201d` };
  },
  renderScene() { /* this course draws nothing of its own: the typing tool draws the passage */ },
  keysLine: 'Type the passage shown \u00b7 Backspace fixes a typo \u00b7 Enter: check once finished \u00b7 Esc: pause',
  sources: [
    { title: 'Warren County Public Schools, 2026-27 Program of Studies (High School): Computer Information Systems prerequisite', url: 'https://www.wcpsva.org/programofstudies' },
    { title: 'Warren County Public Schools, 2026-27 Program of Studies (Middle School): "Make it Your Business" and "Coding and Digital Technology"', url: 'https://www.wcpsva.org/programofstudies' }
  ]
};
