// Course: GED Reasoning Through Language Arts (RLA). Reuses high-school-tier
// items where the skill already overlaps (tagged with their GED
// assessment-target code alongside their original VA SOL code) and adds
// GED-specific items for skills the VA high-school bank doesn't already
// cover (main-idea comprehension, author's purpose, subject-verb and
// pronoun agreement, word meaning in context, standard English
// conventions).
//
// Per GED Testing Service's own guide, the RLA test's texts are about 75%
// informational and 25% literary, and the test covers three essential
// skills: close reading, clear writing, and editing/understanding standard
// written English in context. Reference codes (R.x reading, W.x writing,
// L.x language) fetched live from that document, not from memory. See
// docs/SOURCES.md for the exact URL used and the date fetched.
//
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or Virginia's required homeschool annual assessment.
import { ITEMS as HIGH } from '../va-sol-high/index.js';

const highById = new Map(HIGH.map((i) => [i.id, i]));

// Reused high-school items, each mapped to the GED assessment-target code
// its skill overlaps with.
const REUSED = [
  { id: 'read-high-rhetoric', ged: 'R.6.4' },
  { id: 'read-high-evidence', ged: 'R.8.3' },
  { id: 'read-high-clauses', ged: 'L.1.6' },
  { id: 'read-high-connotation', ged: 'R.4.2' }
].map((r) => ({ ...highById.get(r.id), ged: r.ged, reused: true }));

// GED-specific items: skills the VA high-school sample above doesn't
// already cover (main idea comprehension, author's purpose,
// subject-verb/pronoun agreement, word meaning in context, standard
// English conventions).
const NEW = [
  { id: 'ged-rla-main-idea', ged: 'R.2.1', label: 'Comprehending explicit main ideas (R.2.1)',
    text: 'GED Reasoning Through Language Arts (assessment target R.2.1) covers comprehending explicit details and main ideas stated directly in a text.',
    question: "A passage states: 'The company's profits rose 12% last year, driven mainly by higher sales in its online store.' What is the main idea?",
    options: ['The company\u2019s profits grew due to higher online sales.', 'The company lost money last year.', 'The company closed its online store.', 'The company has no physical stores.'], correct: 0,
    detail: 'The passage directly states profits rose due to higher online sales (GED R.2.1).' },

  { id: 'ged-rla-purpose', ged: 'R.6.1', label: "Determining an author's purpose (R.6.1)",
    text: "GED Reasoning Through Language Arts (assessment target R.6.1) covers determining an author's point of view or purpose of a text.",
    question: 'An article lists statistics on rising energy costs and ends by urging readers to contact their representatives. What is the author\u2019s primary purpose?',
    options: ['To persuade readers to take action', 'To entertain readers with a story', 'To give step-by-step instructions', 'To summarize a work of fiction'], correct: 0,
    detail: "Urging readers to take a specific action (contacting representatives) reveals a persuasive purpose (GED R.6.1)." },

  { id: 'ged-rla-subject-verb', ged: 'L.1.2', label: 'Subject-verb agreement (L.1.2)',
    text: 'GED Reasoning Through Language Arts (assessment target L.1.2) covers editing to correct errors in straightforward subject-verb agreement.',
    question: 'Which sentence has correct subject-verb agreement?',
    options: ['The list of items is on the table.', 'The list of items are on the table.', 'The list of items were on the table.', 'The list of items being on the table.'], correct: 0,
    detail: "The subject is 'list' (singular), so the verb must be singular: 'is' (GED L.1.2)." },

  { id: 'ged-rla-pronoun', ged: 'L.1.3', label: 'Pronoun-antecedent agreement (L.1.3)',
    text: 'GED Reasoning Through Language Arts (assessment target L.1.3) covers editing to correct errors in pronoun usage, including pronoun-antecedent agreement.',
    question: 'Which sentence has correct pronoun-antecedent agreement?',
    options: ['Each employee must submit his or her timesheet by Friday.', 'Each employee must submit their timesheet by Friday.', 'Each employee must submit its timesheet by Friday.', 'Each employees must submit his timesheet by Friday.'], correct: 0,
    detail: "'Each employee' is singular, so it needs a singular pronoun like 'his or her' (GED L.1.3)." },

  { id: 'ged-rla-word-meaning', ged: 'R.4.1', label: 'Determining word meaning in context (R.4.1)',
    text: 'GED Reasoning Through Language Arts (assessment target R.4.1) covers determining the meaning of words and phrases as they are used in a text.',
    question: "'The negotiations reached an impasse, with neither side willing to compromise.' What does impasse most likely mean?",
    options: ['A point where no progress can be made', 'A quick agreement', 'A type of contract', 'A financial loss'], correct: 0,
    detail: 'The context (neither side willing to compromise) shows impasse means a deadlock where no progress is made (GED R.4.1).' },

  { id: 'ged-rla-clear-writing', ged: 'W.3', label: 'Standard English conventions (W.3)',
    text: 'GED Reasoning Through Language Arts (assessment target W.3) covers writing clearly and demonstrating sufficient command of standard English conventions.',
    question: 'Which sentence is written most clearly, using standard English conventions?',
    options: ['The manager reviewed the report and approved the budget.', 'The manager, reviewing the report approved, the budget.', 'The manager review the report and approve the budget.', 'The manager the report reviewed and the budget approved.'], correct: 0,
    detail: 'The first sentence uses correct grammar, punctuation and word order, as GED Writing target W.3 expects (GED W.3).' }
];

export const ITEMS = [...REUSED, ...NEW];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const AREA_COLOR = { R: '#e6a14f', W: '#2fb8c9', L: '#7b3fb5' };
const areaOf = (item) => item.ged.split('.')[0];
const AREA_NAME = { R: 'Reading comprehension', W: 'Writing', L: 'Language/editing' };

function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function factPrompt(item, rng) {
  const order = shuffle(item.options.map((_, i) => i), rng);
  const options = order.map((i) => ({ label: item.options[i] }));
  const right = order.indexOf(item.correct);
  return {
    items: [item.id], label: item.label, topic: AREA_NAME[areaOf(item)],
    question: item.question, hint: 'Press 1-4.',
    scene: { area: areaOf(item) }, answer: { type: 'choose', options },
    text: item.options[item.correct], solution: right,
    check: (i) => ({ correct: i === right, expected: right, detail: item.detail })
  };
}
function makePrompt(item, rng) { return factPrompt(item, rng); }

const SVG = 'http://www.w3.org/2000/svg';
function el(name, attrs = {}) {
  const n = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}
function renderScene(container, scene, { size = 240, thumb = false } = {}) {
  container.innerHTML = '';
  if (!scene) return;
  const s = thumb ? Math.min(size, 110) : size;
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A GED Reasoning Through Language Arts badge' });
  const color = AREA_COLOR[scene.area] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 40, fill: '#201506' }));
  svg.append(el('circle', { cx: 60, cy: 60, r: 26, fill: color }));
  container.append(svg);
}

export default {
  id: 'ged-rla-reasoning',
  kind: 'visual',
  title: 'GED Reasoning Through Language Arts (RLA)',
  summary: "Reading comprehension, author's purpose and standard-English editing in GED Testing Service\u2019s own assessment-target codes, reusing high-school-tier items where the skill already overlaps.",
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'GED Reasoning Through Language Arts', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: areaOf(item), small: item.ged }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { area: areaOf(item) }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'GED Testing Service: Assessment Guide for Educators \u2014 Reasoning Through Language Arts', url: 'https://www.ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-rla.pdf' },
    { title: 'Virginia Department of Education: English Standards of Learning for Virginia Public Schools (March 2024) \u2014 items reused from the high-school bank', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/english-reading-literacy/standards-of-learning' }
  ]
};
