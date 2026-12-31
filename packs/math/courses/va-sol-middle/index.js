// Course: Middle school math (6-8), Virginia 2023 Mathematics Standards of
// Learning. A sample across the 6-8 band, not the full grade-by-grade
// curriculum. Study aid only -- not a substitute for school, a diploma, the
// GED exam itself, or Virginia's required homeschool annual assessment.
//
// Every item cites the real 2023 Virginia Mathematics SOL code it studies
// for. Fetched live from the VDOE's own published document: "Mathematics
// Standards of Learning for Virginia Public Schools" (August 2023). See
// docs/SOURCES.md for the exact URL used and the date fetched.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'mid-6-integers', grade: '6', sol: '6.NS.2', label: 'Comparing integers (6.NS.2)',
    text: 'Grade 6 math (SOL 6.NS.2) has students represent, compare and order integers using a number line and symbols.',
    question: 'Which symbol correctly compares -5 and -2?',
    options: ['-5 < -2', '-5 > -2', '-5 = -2', 'They cannot be compared'], correct: 0,
    detail: 'On a number line, -5 is farther left (smaller) than -2, so -5 < -2 (SOL 6.NS.2).' },

  { id: 'mid-6-equivalence', grade: '6', sol: '6.NS.1', label: 'Fraction-decimal-percent equivalence (6.NS.1)',
    text: 'Grade 6 math (SOL 6.NS.1) has students determine equivalencies among fractions, decimals and percents.',
    question: 'Which decimal is equivalent to 3/4?',
    options: ['0.75', '0.34', '0.43', '0.25'], correct: 0,
    detail: '3 \u00f7 4 = 0.75 (SOL 6.NS.1).' },

  { id: 'mid-6-squares', grade: '6', sol: '6.NS.3', label: 'Perfect squares (6.NS.3)',
    text: 'Grade 6 math (SOL 6.NS.3) has students recognize and represent patterns with whole-number exponents and perfect squares.',
    question: 'What is 6\u00b2?',
    options: ['36', '12', '18', '66'], correct: 0,
    detail: '6\u00b2 means 6 x 6 = 36 (SOL 6.NS.3).' },

  { id: 'mid-6-fraction-divide', grade: '6', sol: '6.CE.1', label: 'Dividing fractions (6.CE.1)',
    text: 'Grade 6 math (SOL 6.CE.1) has students multiply and divide fractions and mixed numbers.',
    question: 'What is 2/3 \u00f7 1/6?',
    options: ['4', '1/4', '2/18', '9'], correct: 0,
    detail: 'Dividing by a fraction multiplies by its reciprocal: 2/3 x 6/1 = 4 (SOL 6.CE.1).' },

  { id: 'mid-7-sci-notation', grade: '7', sol: '7.NS.1', label: 'Scientific notation (7.NS.1)',
    text: 'Grade 7 math (SOL 7.NS.1) has students convert between numbers written in scientific notation and standard decimal form.',
    question: 'Which is 4,500 written in scientific notation?',
    options: ['4.5 \u00d7 10\u00b3', '4.5 \u00d7 10\u2074', '45 \u00d7 10\u00b2', '0.45 \u00d7 10\u2074'], correct: 0,
    detail: '4,500 = 4.5 \u00d7 1,000 = 4.5 \u00d7 10\u00b3, with the first factor between 1 and 10 (SOL 7.NS.1).' },

  { id: 'mid-7-square-root', grade: '7', sol: '7.NS.3', label: 'Square roots of perfect squares (7.NS.3)',
    text: 'Grade 7 math (SOL 7.NS.3) has students determine the positive square root of a perfect square from 0 to 400.',
    question: 'What is the square root of 144?',
    options: ['12', '14', '72', '24'], correct: 0,
    detail: '12 x 12 = 144, so the square root of 144 is 12 (SOL 7.NS.3).' },

  { id: 'mid-7-proportion', grade: '7', sol: '7.CE.2', label: 'Proportional relationships (7.CE.2)',
    text: 'Grade 7 math (SOL 7.CE.2) has students write and solve proportions to find a missing value in a proportional relationship.',
    question: 'If 4 pencils cost $2, how much do 10 pencils cost at the same rate?',
    options: ['$5', '$4', '$8', '$20'], correct: 0,
    detail: '4 pencils for $2 is $0.50 per pencil; 10 pencils x $0.50 = $5 (SOL 7.CE.2).' },

  { id: 'mid-7-volume', grade: '7', sol: '7.MG.1', label: 'Volume of a rectangular prism (7.MG.1)',
    text: 'Grade 7 math (SOL 7.MG.1) has students determine the volume of rectangular prisms and right cylinders.',
    question: 'What is the volume of a rectangular prism 4 cm long, 3 cm wide, and 2 cm tall?',
    options: ['24 cm\u00b3', '9 cm\u00b3', '14 cm\u00b3', '20 cm\u00b3'], correct: 0,
    detail: 'Volume = length x width x height = 4 x 3 x 2 = 24 cm\u00b3 (SOL 7.MG.1).' },

  { id: 'mid-7-similar-triangles', grade: '7', sol: '7.MG.2', label: 'Similar triangles and scale factor (7.MG.2)',
    text: 'Grade 7 math (SOL 7.MG.2) has students use proportional reasoning to solve problems involving similar triangles.',
    question: 'Two triangles are similar with a scale factor of 2. A side of the smaller triangle is 5 cm. What is the corresponding side of the larger triangle?',
    options: ['10 cm', '7 cm', '2.5 cm', '25 cm'], correct: 0,
    detail: 'A scale factor of 2 doubles each corresponding side: 5 x 2 = 10 cm (SOL 7.MG.2).' },

  { id: 'mid-7-quadrilaterals', grade: '7', sol: '7.MG.3', label: 'Classifying quadrilaterals (7.MG.3)',
    text: 'Grade 7 math (SOL 7.MG.3) has students compare and contrast quadrilaterals by their properties, including parallel sides.',
    question: 'Which quadrilateral has exactly one pair of parallel sides?',
    options: ['Trapezoid', 'Parallelogram', 'Rectangle', 'Rhombus'], correct: 0,
    detail: 'A trapezoid has exactly one pair of parallel sides; the others have two pairs (SOL 7.MG.3).' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const GRADE_COLOR = { 6: '#7b3fb5', 7: '#d7263d' };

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
    items: [item.id], label: item.label, topic: `Grade ${item.grade} math`,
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A middle-school-math badge' });
  const color = GRADE_COLOR[scene.grade] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#1a1f2b' }));
  svg.append(el('polygon', { points: '60,22 98,92 22,92', fill: color }));
  container.append(svg);
}

export default {
  id: 'va-sol-middle',
  kind: 'visual',
  title: 'Middle school math (6-8 Virginia SOL)',
  summary: 'Integers, scientific notation, proportional reasoning and similar figures -- a sample across the 6-8 Virginia Mathematics Standards of Learning (2023).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Middle school math', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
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
    { title: 'Virginia Department of Education: Mathematics Standards of Learning for Virginia Public Schools (August 2023)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/mathematics' }
  ]
};
