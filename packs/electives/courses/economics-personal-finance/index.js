// Course: Economics and Personal Finance (packs/electives/courses/economics-personal-finance).
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or any required assessment.
//
// Flashcard/quiz style, like every other course in this repo except typing-
// basics (see that course's header for why typing is built differently).
//
// Unlike typing-basics and public-speaking-basics, Warren County Public
// Schools DOES publish a standalone "Economics and Personal Finance"
// elective in its own 2026-27 High School Program of Studies (course code
// 6120C, Grades 11-12, 1 credit, no prerequisite) -- fetched live
// (wcpsva.org/programofstudies -> "High School Program of Studies (PDF)",
// page 22 of the Google Drive-hosted PDF), not assumed from memory. Every
// item below quotes or closely paraphrases that real, published course
// description and its graduation-requirement note. See docs/SOURCES.md.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'epf-roles', label: 'What the course prepares students to do',
    text: 'WCPS\u2019s own course description says instruction in economics and personal finance "prepares students to function effectively as consumers, savers, investors, entrepreneurs, and active citizens."',
    question: 'Per WCPS\u2019s own published course description, which five roles does Economics and Personal Finance prepare a student to function effectively in?',
    options: ['Consumer, saver, investor, entrepreneur, active citizen', 'Employee, manager, shareholder, lender, regulator', 'Buyer, seller, banker, broker, auditor', 'Taxpayer, voter, juror, volunteer, neighbor'], correct: 0,
    detail: 'The published description names exactly these five roles: consumer, saver, investor, entrepreneur, and active citizen.' },

  { id: 'epf-markets', label: 'How economies and markets operate',
    text: 'The course teaches how economies and markets operate -- the basic mechanics behind how goods, services, money and resources move.',
    question: 'Beyond personal finance, what broader topic does the course description say students learn?',
    options: ['How economies and markets operate', 'How to file a federal tax return line by line', 'How to read a corporate 10-K filing', 'How central banks set interest rates week to week'], correct: 0,
    detail: 'The course description pairs personal-finance skills with the broader question of how economies and markets operate.' },

  { id: 'epf-global', label: 'The U.S. economy and the global economy',
    text: 'Students learn how the United States\u2019 economy is interconnected with the global economy -- domestic economic activity does not happen in isolation from the rest of the world.',
    question: 'Per the course description, how is the United States\u2019 economy described?',
    options: ['Interconnected with the global economy', 'Fully self-sufficient and isolated', 'Regulated only at the state level', 'Identical in structure to every other economy'], correct: 0,
    detail: 'The published description explicitly calls the U.S. economy interconnected with the global economy.' },

  { id: 'epf-human-capital', label: 'Human capital: your most valuable resource',
    text: 'On a personal level, the course description says students learn that their own human capital -- their knowledge and skills -- is their most valuable resource.',
    question: 'Per the course description, what is named as a person\u2019s own most valuable resource?',
    options: ['Their human capital (knowledge and skills)', 'Their starting salary', 'Their credit card limit', 'Their inherited property'], correct: 0,
    detail: 'The description specifically names human capital -- a person\u2019s own knowledge and skills -- as their most valuable resource, distinct from money or property.' },

  { id: 'epf-course-facts', label: 'Course code, grade band, and credit',
    text: 'WCPS lists Economics and Personal Finance as course code 6120C, for Grades 11-12, worth 1 credit, with no prerequisite.',
    question: 'Per WCPS\u2019s own Program of Studies, what is true of the Economics and Personal Finance course?',
    options: ['Grades 11-12, 1 credit, no prerequisite', 'Grades 6-8, 0.5 credit, requires Accounting', 'Grades 9-10, 2 credits, requires Algebra', 'A college-only dual-enrollment course'], correct: 0,
    detail: 'The listing reads: "Economics and Personal Finance (Grades 11-12), 6120C, 1 Credit, Prerequisite: None."' },

  { id: 'epf-graduation-requirement', label: 'A statewide graduation requirement',
    text: 'WCPS\u2019s own note under this course says a new state requirement applies to all students entering ninth grade for the first time in 2013-14 (or later): they must earn a board-approved career and technical education credential to graduate with a standard diploma.',
    question: 'Per WCPS\u2019s own note, which students does the board-approved CTE credential requirement apply to?',
    options: ['All students entering ninth grade for the first time in 2013-14 or later', 'Only students who choose a CTE concentration', 'Only students planning to attend a four-year college', 'Only students who fail the SOL economics test'], correct: 0,
    detail: 'The note specifically scopes the requirement to students entering ninth grade for the first time in 2013-14 or later -- not every student in every cohort.' },

  { id: 'epf-industry-credential', label: 'A state-approved industry credential',
    text: 'As a requirement of the Economics and Personal Finance course itself, WCPS\u2019s note says students will take a state-approved industry credential.',
    question: 'Per WCPS\u2019s own note, what will students take as a requirement of this specific course?',
    options: ['A state-approved industry credential', 'A second foreign-language proficiency exam', 'An out-of-state bar exam', 'A federal civil-service exam'], correct: 0,
    detail: 'The note ties a state-approved industry credential directly to this course, separate from the broader graduation credit count.' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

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
    items: [item.id], label: item.label, topic: 'Economics and personal finance',
    question: item.question, hint: 'Press 1-4.',
    scene: { kind: item.id }, answer: { type: 'choose', options },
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
// A plain coin badge: decorative only, no text on it (so it never leaks the answer).
function renderScene(container, scene, { size = 240, thumb = false } = {}) {
  container.innerHTML = '';
  if (!scene) return;
  const s = thumb ? Math.min(size, 110) : size;
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A plain coin badge' });
  svg.append(el('circle', { cx: 60, cy: 60, r: 42, fill: '#2f7a4f', stroke: '#c9a227', 'stroke-width': 6 }));
  svg.append(el('circle', { cx: 60, cy: 60, r: 28, fill: 'none', stroke: '#c9a227', 'stroke-width': 3 }));
  container.append(svg);
}

export default {
  id: 'economics-personal-finance',
  kind: 'visual',
  title: 'Economics and Personal Finance Basics',
  summary: 'The five roles (consumer, saver, investor, entrepreneur, active citizen), how economies and markets operate, the U.S. economy\u2019s global interconnection, human capital as your most valuable resource, and WCPS\u2019s own course facts and graduation-requirement note -- all drawn from its real, published Economics and Personal Finance course listing.',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Economics and personal finance', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.id.replace('epf-', '').slice(0, 2).toUpperCase(), small: item.label }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { kind: item.id }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Warren County Public Schools, 2026-27 High School Program of Studies (PDF): Economics and Personal Finance (Grades 11-12), 6120C, 1 Credit, page 22', url: 'https://www.wcpsva.org/programofstudies' }
  ]
};
