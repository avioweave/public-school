// Course: Middle school history/social science (6-8), Virginia 2023
// History and Social Science Standards of Learning. A sample across Grade
// 6 (US History 1865-present), Grade 7 (Civics and Economics) and Grade 8
// (World Geography), not the full grade-by-grade curriculum. Study aid
// only -- not a substitute for school, a diploma, the GED exam itself, or
// Virginia's required homeschool annual assessment.
//
// Every item cites the real 2023 Virginia History and Social Science SOL
// code it studies for. Fetched live from the VDOE's own published
// document: "History and Social Science Standards of Learning for
// Virginia Public Schools" (approved April 20, 2023). See docs/SOURCES.md.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'hist-usii-westward', course: 'US History II', sol: 'USII.1', label: 'Westward expansion (USII.1)',
    text: 'US History 1865-present (SOL USII.1) has students examine westward expansion after the mid-19th century, including the motivations for it.',
    question: 'Which of these was one major motivation for westward expansion after the mid-19th century?',
    options: ['The search for land and economic opportunity', 'A treaty ending the Revolutionary War', 'The founding of Jamestown', 'The invention of the printing press'], correct: 0,
    detail: 'The search for land and economic opportunity was a major motivation for westward expansion (SOL USII.1b).' },

  { id: 'hist-usii-reconstruction', course: 'US History II', sol: 'USII.2', label: 'The effects of Reconstruction (USII.2)',
    text: 'US History 1865-present (SOL USII.2) has students understand the ongoing effects of Reconstruction, including the impact of the assassination of Abraham Lincoln.',
    question: 'Which US president was assassinated just as Reconstruction began?',
    options: ['Abraham Lincoln', 'George Washington', 'Andrew Jackson', 'Theodore Roosevelt'], correct: 0,
    detail: 'Abraham Lincoln was assassinated in 1865, just as Reconstruction began (SOL USII.2a).' },

  { id: 'hist-ce-constitution', course: 'Civics and Economics', sol: 'CE.1', label: 'Foundations of constitutional government (CE.1)',
    text: 'Civics and Economics (SOL CE.1) has students explain the foundations of American constitutional democracy, including the purpose of the Constitution as stated in its Preamble.',
    question: 'Which document begins with the words "We the People"?',
    options: ['The Constitution of the United States', 'The Magna Carta', 'The Mayflower Compact', 'The Emancipation Proclamation'], correct: 0,
    detail: 'The US Constitution\u2019s Preamble begins "We the People" (SOL CE.1d).' },

  { id: 'hist-ce-citizenship', course: 'Civics and Economics', sol: 'CE.6', label: 'First Amendment rights (CE.6)',
    text: 'Civics and Economics (SOL CE.6) has students define citizenship, including the rights and privileges guaranteed by the First Amendment.',
    question: 'Which of these is a right guaranteed by the First Amendment?',
    options: ['Freedom of speech', 'The right to a jury trial', 'The right to bear arms', 'Protection from unreasonable search'], correct: 0,
    detail: 'Freedom of speech is guaranteed by the First Amendment (SOL CE.6b); the other options are real rights guaranteed by other amendments.' },

  { id: 'hist-ce-economics', course: 'Civics and Economics', sol: 'CE.11', label: 'Opportunity cost (CE.11)',
    text: 'Civics and Economics (SOL CE.11) has students analyze how economic decisions are made, including that every choice has an opportunity cost because of scarcity.',
    question: 'What term describes the value of the next-best alternative given up when making a choice?',
    options: ['Opportunity cost', 'Inflation', 'Supply', 'Scarcity'], correct: 0,
    detail: 'Opportunity cost is the value of the next-best alternative given up in a choice (SOL CE.11a).' },

  { id: 'hist-wg-regions', course: 'World Geography', sol: 'WG.6', label: 'Regions of Russia and Central Asia (WG.6)',
    text: 'World Geography (SOL WG.6) has students analyze the characteristics of the regions of Russia and Central Asia.',
    question: 'World Geography\u2019s WG.6 standard studies the regions of which part of the world?',
    options: ['Russia and Central Asia', 'South America', 'Western Europe', 'Antarctica'], correct: 0,
    detail: 'WG.6 covers the regions of Russia and Central Asia (SOL WG.6).' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const COURSE_COLOR = { 'US History II': '#caa23a', 'Civics and Economics': '#e0683f', 'World Geography': '#b0431f' };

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
    items: [item.id], label: item.label, topic: item.course,
    question: item.question, hint: 'Press 1-4.',
    scene: { course: item.course }, answer: { type: 'choose', options },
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A middle-school-history badge' });
  const color = COURSE_COLOR[scene.course] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#1c0d04' }));
  svg.append(el('polygon', { points: '60,22 98,92 22,92', fill: color }));
  container.append(svg);
}

export default {
  id: 'va-sol-middle',
  kind: 'visual',
  title: 'Middle school history/social science (6-8 Virginia SOL)',
  summary: 'Westward expansion and Reconstruction (US History 1865-present), the Constitution, citizenship and economics (Civics and Economics), and world regions (World Geography) -- a sample across the 6-8 Virginia History/Social Science Standards of Learning (2023).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Middle school history', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.course === 'US History II' ? 'US2' : item.course === 'Civics and Economics' ? 'CE' : 'WG', small: item.sol }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { course: item.course }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Virginia Department of Education: History and Social Science Standards of Learning for Virginia Public Schools (approved April 20, 2023)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/history-and-social-science/standards-of-learning-1276' }
  ]
};
