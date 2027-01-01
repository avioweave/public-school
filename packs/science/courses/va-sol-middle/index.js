// Course: Middle school science (6-8), Virginia 2018 Science Standards of
// Learning. A sample across Grade 6 and the middle-school Life Science /
// Physical Science courses, not the full grade-by-grade curriculum. Study
// aid only -- not a substitute for school, a diploma, the GED exam itself,
// or Virginia's required homeschool annual assessment.
//
// Every item cites the real 2018 Virginia Science SOL code it studies for.
// Fetched live from the VDOE's own published document: "Science Standards
// of Learning for Virginia Public Schools" (October 2018). See
// docs/SOURCES.md for the exact URL used and the date fetched.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'sci-6-solar-system', course: 'Grade 6', sol: '6.2', label: 'The solar system (6.2)',
    text: 'Grade 6 science (SOL 6.2) has students investigate that the solar system is organized and its bodies interact -- planets have different sizes and orbit at different distances from the sun.',
    question: 'Which of these is true about the planets in our solar system?',
    options: ['They have different sizes and orbit at different distances from the sun', 'They are all the same size', 'They all orbit at the same distance from the sun', 'They do not orbit the sun'], correct: 0,
    detail: 'Planets in the solar system have different sizes and orbit the sun at different distances (SOL 6.2).' },

  { id: 'sci-6-air', course: 'Grade 6', sol: '6.7', label: 'Properties of air (6.7)',
    text: 'Grade 6 science (SOL 6.7) has students investigate that air has properties that can be measured and described, including that it has mass and takes up space.',
    question: 'Which of these is a property of air?',
    options: ['Air has mass and takes up space', 'Air has no mass', 'Air cannot be compressed', 'Air is a liquid'], correct: 0,
    detail: 'Air is matter: it has mass and takes up space, even though it cannot usually be seen (SOL 6.7).' },

  { id: 'sci-ls-ecosystem-cycles', course: 'Life Science', sol: 'LS.5', label: 'Ecosystem matter cycles (LS.5)',
    text: 'Middle school Life Science (SOL LS.5) has students investigate that biotic and abiotic factors affect an ecosystem, including that matter moves through ecosystems via specific cycles.',
    question: 'Matter moves through ecosystems via which three cycles?',
    options: ['The carbon, water and nitrogen cycles', 'The rock, oxygen and sound cycles', 'The carbon, sodium and wind cycles', 'The nitrogen, iron and light cycles'], correct: 0,
    detail: 'Matter moves through ecosystems via the carbon, water and nitrogen cycles (SOL LS.5a).' },

  { id: 'sci-ls-genetics', course: 'Life Science', sol: 'LS.10', label: 'Punnett squares and inherited traits (LS.10)',
    text: 'Middle school Life Science (SOL LS.10) has students investigate that organisms reproduce and transmit genetic information, and that a mathematical model is used to predict the probability of inherited traits.',
    question: 'What tool is used to predict the probability of a trait appearing in offspring?',
    options: ['A Punnett square', 'A food web', 'A periodic table', 'A phylogenetic chart'], correct: 0,
    detail: 'A Punnett square is a mathematical model used to predict the probability of traits in offspring (SOL LS.10c).' },

  { id: 'sci-ps-newton', course: 'Physical Science', sol: 'PS.8', label: "Newton's laws of motion (PS.8)",
    text: 'Middle school Physical Science (SOL PS.8) has students investigate that work, force and motion are related -- motion is described using position and time, and by Newton\u2019s laws.',
    question: "Whose three laws describe how an object's motion results from the forces acting on it?",
    options: ["Newton's laws", "Darwin's laws", "Mendel's laws", "Einstein's laws"], correct: 0,
    detail: "Newton's laws of motion describe how force, mass and motion are related (SOL PS.8b)." },

  { id: 'sci-ps-static', course: 'Physical Science', sol: 'PS.9', label: 'Static electricity (PS.9)',
    text: 'Middle school Physical Science (SOL PS.9) has students investigate that there are basic principles of electricity and magnetism, including that an imbalance of charge generates static electricity.',
    question: 'What generates static electricity?',
    options: ['An imbalance of electric charge', 'A balanced electric charge', 'A magnetic field alone', 'Gravity'], correct: 0,
    detail: 'An imbalance of charge between objects generates static electricity (SOL PS.9a).' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const COURSE_COLOR = { 'Grade 6': '#7b3fb5', 'Life Science': '#2fd98a', 'Physical Science': '#3fc6e8' };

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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A middle-school-science badge' });
  const color = COURSE_COLOR[scene.course] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#0b1d25' }));
  svg.append(el('polygon', { points: '60,22 98,92 22,92', fill: color }));
  container.append(svg);
}

export default {
  id: 'va-sol-middle',
  kind: 'visual',
  title: 'Middle school science (6-8 Virginia SOL)',
  summary: 'The solar system and properties of air (Grade 6), ecosystem matter cycles and genetics (Life Science), and Newton\u2019s laws and static electricity (Physical Science) -- a sample across the 6-8 Virginia Science Standards of Learning (2018).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Middle school science', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.course === 'Grade 6' ? '6' : item.course === 'Life Science' ? 'LS' : 'PS', small: item.sol }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { course: item.course }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Virginia Department of Education: Science Standards of Learning for Virginia Public Schools (October 2018)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/science/standards-of-learning' }
  ]
};
