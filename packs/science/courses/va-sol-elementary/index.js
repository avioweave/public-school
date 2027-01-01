// Course: Elementary science (K-5), Virginia 2018 Science Standards of
// Learning. A sample across the K-5 band (Kindergarten, Grade 3, Grade 5),
// not the full grade-by-grade curriculum. Study aid only: this does not
// replace classroom instruction, issue any credential, or satisfy
// Virginia's required homeschool annual assessment (Code of Virginia
// S 22.1-254.1).
//
// Every item cites the real 2018 Virginia Science SOL code it studies for.
// Fetched live from the VDOE's own published documents (not from memory):
// "Science Standards of Learning for Virginia Public Schools" (October
// 2018) and the matching Science Standards of Learning Curriculum
// Framework, https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/science/standards-of-learning
// See docs/SOURCES.md for the exact URLs used and the date fetched.
//
// It imports nothing, so it can be copied as-is into another pack.

// ---- items: one thing to learn each, in teaching order --------------------
export const ITEMS = [
  { id: 'sci-k-push-pull', grade: 'K', sol: 'K.2', label: 'Pushes and pulls affect motion (K.2)',
    text: 'Kindergarten science (SOL K.2) has students investigate that pushes and pulls affect the motion of objects -- they can start, stop or change the direction of an object, and a bigger push or pull makes a bigger change.',
    question: 'Which of these best describes a push?',
    options: ['A force that moves an object away from you', 'A force that moves an object toward you', 'The weight of an object', 'The color of an object'], correct: 0,
    detail: 'A push moves an object away from the person or thing applying the force; a pull moves it toward them (SOL K.2).' },

  { id: 'sci-k-senses', grade: 'K', sol: 'K.5', label: 'The five senses and body structures (K.5)',
    text: 'Kindergarten science (SOL K.5) has students investigate that the five basic senses correspond to specific human body structures, and that senses are used to seek, find, take in and react to information.',
    question: 'Which body structure is mainly used to detect sound?',
    options: ['Ears', 'Eyes', 'Skin', 'Tongue'], correct: 0,
    detail: 'Ears are the body structure that detects sound; each of the five senses corresponds to a specific structure (SOL K.5).' },

  { id: 'sci-3-simple-machines', grade: '3', sol: '3.2', label: 'Simple machines (3.2)',
    text: 'Grade 3 science (SOL 3.2) has students investigate that simple machines increase or change the direction of a force -- levers, inclined planes, wedges, wheels and axles, screws and pulleys all make a task easier without changing the amount of work.',
    question: 'Which simple machine is a flat surface set at an angle, used to raise a heavy object with less effort?',
    options: ['An inclined plane', 'A lever', 'A pulley', 'A wedge'], correct: 0,
    detail: 'An inclined plane is a flat surface set at an angle; it lets a heavy object be raised with less effort over a longer distance (SOL 3.2).' },

  { id: 'sci-3-water-cycle', grade: '3', sol: '3.7', label: 'The water cycle (3.7)',
    text: 'Grade 3 science (SOL 3.7) has students investigate that there is a water cycle, and that the energy from the sun drives it, moving water through specific processes such as evaporation, condensation and precipitation.',
    question: 'What provides the energy that drives the water cycle?',
    options: ['The sun', 'The moon', 'Wind alone', 'Soil'], correct: 0,
    detail: 'The energy from the sun drives the water cycle, evaporating water and keeping it moving through Earth\u2019s reservoirs (SOL 3.7).' },

  { id: 'sci-5-electricity', grade: '5', sol: '5.4', label: 'Conductors and insulators (5.4)',
    text: 'Grade 5 science (SOL 5.4) has students investigate that electricity is transmitted and used in daily life -- it flows easily through conductors but not through insulators, and only flows through a closed circuit.',
    question: 'Electricity flows easily through which of these?',
    options: ['A conductor, such as a copper wire', 'An insulator, such as rubber', 'A vacuum', 'Dry wood'], correct: 0,
    detail: 'A conductor (like a copper wire) lets electricity flow easily; an insulator (like rubber) does not (SOL 5.4).' },

  { id: 'sci-5-light', grade: '5', sol: '5.6', label: 'Visible light (5.6)',
    text: 'Grade 5 science (SOL 5.6) has students investigate that visible light has certain characteristics and behaves in predictable ways -- it is radiant energy that moves in transverse waves, and matter influences the path it takes.',
    question: 'Visible light is a form of energy that moves as what kind of wave?',
    options: ['A transverse wave', 'A sound wave', 'A seismic wave', 'A static charge'], correct: 0,
    detail: 'Visible light is radiant energy that moves in transverse waves (SOL 5.6).' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const GRADE_COLOR = { K: '#3fc6e8', 3: '#f2a900', 5: '#2fd98a' };

function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- prompts ----------------------------------------------------------------
function factPrompt(item, rng) {
  const order = shuffle(item.options.map((_, i) => i), rng);
  const options = order.map((i) => ({ label: item.options[i] }));
  const right = order.indexOf(item.correct);
  return {
    items: [item.id], label: item.label, topic: `Grade ${item.grade} science`,
    question: item.question, hint: 'Press 1-4.',
    scene: { grade: item.grade }, answer: { type: 'choose', options },
    text: item.options[item.correct], solution: right,
    check: (i) => ({ correct: i === right, expected: right, detail: item.detail })
  };
}
function makePrompt(item, rng) { return factPrompt(item, rng); }

// ---- drawing ----------------------------------------------------------------
// A plain badge: the grade band's color, no text (the label never leaks the
// answer -- the badge is just a colored shape, shown only after the answer).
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'An elementary-science badge' });
  const color = GRADE_COLOR[scene.grade] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#0b1d25' }));
  svg.append(el('circle', { cx: 60, cy: 60, r: 28, fill: color }));
  container.append(svg);
}

// ---- the course -----------------------------------------------------------
export default {
  id: 'va-sol-elementary',
  kind: 'visual',
  title: 'Elementary science (K-5 Virginia SOL)',
  summary: 'Pushes and pulls, the five senses, simple machines, the water cycle, electricity and visible light -- a sample across the K-5 Virginia Science Standards of Learning (2018).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Elementary science', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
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
    { title: 'Virginia Department of Education: Science Standards of Learning for Virginia Public Schools (October 2018)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/science/standards-of-learning' },
    { title: 'Code of Virginia \\u00a7 22.1-254.1 \\u2014 homeschool annual assessment requirement', url: 'https://law.lis.virginia.gov/vacode/22.1-254.1/' }
  ]
};
