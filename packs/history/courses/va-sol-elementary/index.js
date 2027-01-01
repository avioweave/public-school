// Course: Elementary history/social science (K-5), Virginia 2023 History
// and Social Science Standards of Learning. A sample across Kindergarten,
// Grade 4 (Virginia Studies) and Grade 5 (US History to 1865), not the
// full grade-by-grade curriculum. Study aid only: this does not replace
// classroom instruction, issue any credential, or satisfy Virginia's
// required homeschool annual assessment (Code of Virginia S 22.1-254.1).
//
// Every item cites the real 2023 Virginia History and Social Science SOL
// code it studies for. Fetched live from the VDOE's own published
// document (not from memory): "History and Social Science Standards of
// Learning for Virginia Public Schools" (approved April 20, 2023),
// https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/history-and-social-science/standards-of-learning-1276
// See docs/SOURCES.md for the exact URL used and the date fetched.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'hist-k-community', grade: 'K', sol: 'K.5', label: 'Important roles in a community (K.5)',
    text: 'Kindergarten history/social science (SOL K.5) has students explain the roles of important community members, such as medical personnel, first responders, teachers and business leaders.',
    question: 'Which of these is an example of an important community role named in Virginia\u2019s Kindergarten standards?',
    options: ['A firefighter', 'A video game streamer', 'A cartoon character', 'A movie superhero'], correct: 0,
    detail: 'Firefighters and other first responders are named examples of important community roles (SOL K.5a).' },

  { id: 'hist-k-maps', grade: 'K', sol: 'K.7', label: 'Maps and globes (K.7)',
    text: 'Kindergarten history/social science (SOL K.7) has students identify the similarities and differences between a map and a globe, and basic map symbols.',
    question: 'What is one real difference between a map and a globe?',
    options: ['A map is flat; a globe is a round model of Earth', 'A map shows only the moon', 'A globe has no land or water shown', 'A map is only used at night'], correct: 0,
    detail: 'A map is a flat representation; a globe is a round model of Earth (SOL K.7a).' },

  { id: 'hist-vs-geography', grade: '4', sol: 'VS.1', label: "Virginia's five geographic regions (VS.1)",
    text: 'Virginia Studies (SOL VS.1) has students locate and describe the relative location and physical characteristics of Virginia\u2019s five geographic regions on a map.',
    question: 'Which of these is one of Virginia\u2019s five actual geographic regions?',
    options: ['The Blue Ridge', 'The Rocky Mountains', 'The Great Plains', 'The Mojave Desert'], correct: 0,
    detail: 'The Blue Ridge is one of Virginia\u2019s five geographic regions, along with the Coastal Plain, Piedmont, Valley and Ridge, and Appalachian Plateau (SOL VS.1b).' },

  { id: 'hist-vs-revolution', grade: '4', sol: 'VS.5', label: "Virginia's role in the American Revolution (VS.5)",
    text: 'Virginia Studies (SOL VS.5) has students identify the importance of the American victory at a battle fought in Virginia that ended the Revolutionary War in America.',
    question: 'At which battle, fought in Virginia, did the American victory help end the Revolutionary War?',
    options: ['Yorktown', 'Gettysburg', 'Bull Run', 'New Orleans'], correct: 0,
    detail: 'The American victory at Yorktown, Virginia, was decisive in ending the Revolutionary War (SOL VS.5c).' },

  { id: 'hist-usi-declaration', grade: '5', sol: 'USI.5', label: 'The Declaration of Independence (USI.5)',
    text: 'US History to 1865 (SOL USI.5, Colonial America and the American Revolution) has students study the founding documents that laid the foundation for American ideals, including the document announcing separation from Great Britain.',
    question: 'Which document, adopted in 1776, announced the thirteen colonies\u2019 separation from Great Britain?',
    options: ['The Declaration of Independence', 'The US Constitution', 'The Magna Carta', 'The Bill of Rights'], correct: 0,
    detail: 'The Declaration of Independence, adopted in 1776, announced the colonies\u2019 separation from Great Britain (USI.5, Colonial America and the American Revolution).' },

  { id: 'hist-usi-civilwar', grade: '5', sol: 'USI.9', label: 'The Civil War begins (USI.9)',
    text: 'US History to 1865 (SOL USI.9, The Civil War) covers the war between the Union and the Confederacy that relates directly to this course\u2019s own end date.',
    question: 'In which year did the American Civil War begin?',
    options: ['1861', '1775', '1812', '1941'], correct: 0,
    detail: 'The Civil War began in 1861 (USI.9, The Civil War).' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const GRADE_COLOR = { K: '#e0683f', 4: '#caa23a', 5: '#b0431f' };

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
    items: [item.id], label: item.label, topic: `Grade ${item.grade} history`,
    question: item.question, hint: 'Press 1-4.',
    scene: { grade: item.grade }, answer: { type: 'choose', options },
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'An elementary-history badge' });
  const color = GRADE_COLOR[scene.grade] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#1c0d04' }));
  svg.append(el('circle', { cx: 60, cy: 60, r: 28, fill: color }));
  container.append(svg);
}

export default {
  id: 'va-sol-elementary',
  kind: 'visual',
  title: 'Elementary history/social science (K-5 Virginia SOL)',
  summary: 'Community roles and maps (Kindergarten), Virginia\u2019s geography and the Revolutionary War (Virginia Studies), and the Declaration of Independence and the Civil War (US History to 1865) -- a sample across the K-5 Virginia History/Social Science Standards of Learning (2023).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Elementary history', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.grade, small: item.sol }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { grade: item.grade }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Virginia Department of Education: History and Social Science Standards of Learning for Virginia Public Schools (approved April 20, 2023)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/history-and-social-science/standards-of-learning-1276' },
    { title: 'Code of Virginia \\u00a7 22.1-254.1 \\u2014 homeschool annual assessment requirement', url: 'https://law.lis.virginia.gov/vacode/22.1-254.1/' }
  ]
};
