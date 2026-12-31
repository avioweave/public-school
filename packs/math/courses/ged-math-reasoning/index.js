// Course: GED Mathematical Reasoning. Reuses high-school-tier items where
// the skill already overlaps (tagged with their GED assessment-target code
// alongside their original VA SOL code) and adds GED-specific items for
// skills the VA high-school bank doesn't already cover (unit rates, percent
// word problems, area/perimeter, mean, linear word problems, inequalities).
//
// GED's own content split: ~45% quantitative problem solving, ~55%
// algebraic problem solving (GED Testing Service, Assessment Guide for
// Educators: Mathematical Reasoning). Reference codes (Q.1-Q.8 quantitative,
// A.1-A.7 algebraic) fetched live from that document, not from memory. See
// docs/SOURCES.md for the exact URL used and the date fetched.
//
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or Virginia's required homeschool annual assessment.
import { ITEMS as HIGH } from '../va-sol-high/index.js';

const highById = new Map(HIGH.map((i) => [i.id, i]));

// Reused high-school items, each mapped to the GED assessment-target code
// its skill overlaps with.
const REUSED = [
  { id: 'high-a1-linear-eq', ged: 'A.2' },
  { id: 'high-a1-factor', ged: 'A.1.f' },
  { id: 'high-geo-pythagorean', ged: 'Q.4.e' },
  { id: 'high-a1-quadratic-roots', ged: 'A.4' }
].map((r) => ({ ...highById.get(r.id), ged: r.ged, reused: true }));

// GED-specific items: skills the VA high-school sample above doesn't
// already cover (unit rates, percent word problems, area/perimeter word
// problems, mean, linear word problems, inequalities).
const NEW = [
  { id: 'ged-unit-rate', ged: 'Q.3.a', label: 'Unit rate (Q.3.a)',
    text: 'GED Mathematical Reasoning (assessment target Q.3.a) covers computing unit rates, such as miles per gallon.',
    question: 'A car uses 1 gallon of gas every 25 miles. At that rate, how many miles can it go on 8 gallons?',
    options: ['200 miles', '175 miles', '33 miles', '8 miles'], correct: 0,
    detail: '25 miles per gallon x 8 gallons = 200 miles (GED Q.3.a).' },

  { id: 'ged-percent-tax', ged: 'Q.3.d', label: 'Percent increase: sales tax (Q.3.d)',
    text: 'GED Mathematical Reasoning (assessment target Q.3.d) covers two-step real-world percent problems, including sales tax.',
    question: 'An item costs $40 before an 8% sales tax. What is the total cost?',
    options: ['$43.20', '$40.08', '$48.00', '$32.00'], correct: 0,
    detail: '8% of $40 is $3.20; $40 + $3.20 = $43.20 (GED Q.3.d).' },

  { id: 'ged-area-rectangle', ged: 'Q.4.a', label: 'Area of a rectangle (Q.4.a)',
    text: 'GED Mathematical Reasoning (assessment target Q.4.a) covers computing the area and perimeter of triangles and rectangles.',
    question: 'A rectangle is 9 cm by 4 cm. What is its area?',
    options: ['36 cm\u00b2', '26 cm\u00b2', '13 cm\u00b2', '18 cm\u00b2'], correct: 0,
    detail: 'Area = length x width = 9 x 4 = 36 cm\u00b2 (GED Q.4.a).' },

  { id: 'ged-mean', ged: 'Q.7.a', label: 'Mean of a data set (Q.7.a)',
    text: 'GED Mathematical Reasoning (assessment target Q.7.a) covers calculating the mean, median, mode and range of a data set.',
    question: 'Find the mean of 1, 3, 5, 7, and 29.',
    options: ['9', '7', '5', '45'], correct: 0,
    detail: 'Sum = 1 + 3 + 5 + 7 + 29 = 45; mean = 45 \u00f7 5 = 9 (GED Q.7.a).' },

  { id: 'ged-linear-word', ged: 'A.2.b', label: 'Linear equation word problem (A.2.b)',
    text: 'GED Mathematical Reasoning (assessment target A.2.b) covers solving real-world problems involving linear equations.',
    question: 'A phone plan costs $20 plus $0.10 per text. If the total bill was $35, how many texts were sent?',
    options: ['150', '15', '350', '50'], correct: 0,
    detail: '$35 - $20 = $15 beyond the base cost; $15 \u00f7 $0.10 per text = 150 texts (GED A.2.b).' },

  { id: 'ged-inequality', ged: 'A.3.a', label: 'Linear inequality (A.3.a)',
    text: 'GED Mathematical Reasoning (assessment target A.3.a) covers solving linear inequalities in one variable.',
    question: 'Solve: 2x + 3 < 11',
    options: ['x < 4', 'x < 7', 'x < 5.5', 'x > 4'], correct: 0,
    detail: '2x < 8, so x < 4 (GED A.3.a).' }
];

export const ITEMS = [...REUSED, ...NEW];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const AREA_COLOR = { Q: '#4fd1a5', A: '#2fb8c9' };
const areaOf = (item) => (item.ged.startsWith('Q') ? 'Q' : 'A');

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
  const topic = areaOf(item) === 'Q' ? 'Quantitative problem solving' : 'Algebraic problem solving';
  return {
    items: [item.id], label: item.label, topic,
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A GED Mathematical Reasoning badge' });
  const color = AREA_COLOR[scene.area] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 40, fill: '#1a1f2b' }));
  svg.append(el('circle', { cx: 60, cy: 60, r: 26, fill: color }));
  container.append(svg);
}

export default {
  id: 'ged-math-reasoning',
  kind: 'visual',
  title: 'GED Mathematical Reasoning',
  summary: 'Quantitative and algebraic problem solving in GED Testing Service\u2019s own assessment-target codes, reusing high-school-tier items where the skill already overlaps.',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'GED Mathematical Reasoning', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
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
    { title: 'GED Testing Service: Assessment Guide for Educators \u2014 Mathematical Reasoning', url: 'https://ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-math.pdf' },
    { title: 'Virginia Department of Education: Mathematics Standards of Learning for Virginia Public Schools (August 2023) \u2014 items reused from the high-school bank', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/mathematics' }
  ]
};
