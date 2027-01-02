// Course: GED Science. Reuses high-school-tier items where the skill
// already overlaps (tagged with their GED Science Practice/Content Topic
// code alongside their original VA SOL code) and adds GED-specific items
// testing Science Practices the VA high-school bank doesn't already cover
// (describing a data set statistically, probability via a Punnett square,
// independent/dependent variables, reasoning from data to a conclusion,
// reading a non-textual presentation, applying a formula).
//
// GED's own content split for the Science test: 40% life science, 40%
// physical science, 20% Earth and space science, each item aligned to one
// Science Practice (SP.1-SP.8) AND one Content Topic (L.a-L.f physical,
// P.a-P.c, ES.a-ES.c). Reference codes fetched live from GED Testing
// Service's own "Assessment Guide for Educators: Science" (October 2020
// edition), not from memory. See docs/SOURCES.md for the exact URL used
// and the date fetched.
//
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or Virginia's required homeschool annual assessment.
import { ITEMS as HIGH } from '../va-sol-high/index.js';

const highById = new Map(HIGH.map((i) => [i.id, i]));

// Reused high-school items, each mapped to the GED Science Practice code
// (sp) the skill exercises and the Content Topic code (topic) it covers.
const REUSED = [
  { id: 'sci-bio-photosynthesis', sp: 'SP.7.a', topic: 'L.b.1' },
  { id: 'sci-bio-dna', sp: 'SP.7.a', topic: 'L.e.1' },
  { id: 'sci-bio-natural-selection', sp: 'SP.7.a', topic: 'L.f.2' },
  { id: 'sci-ph-newton', sp: 'SP.7.a', topic: 'P.b.2' }
].map((r) => ({ ...highById.get(r.id), sp: r.sp, topic: r.topic, reused: true }));

// GED-specific items: Science Practices the VA high-school sample above
// doesn't already cover (describing a data set statistically, probability
// via a Punnett square, independent/dependent variables, reasoning from
// data to a conclusion, reading a non-textual presentation, applying a
// formula from a scientific theory).
const NEW = [
  { id: 'ged-sci-mean', sp: 'SP.8.a', topic: 'L.a.1', label: 'Describe a data set statistically (SP.8.a)',
    text: 'GED Science (Science Practice SP.8.a) covers describing a data set statistically, including calculating the mean of a data set.',
    question: 'A student times five trials of a reflex test: 0.18s, 0.22s, 0.21s, 0.24s, 0.15s. What is the mean reaction time?',
    options: ['0.20s', '0.18s', '0.24s', '1.00s'], correct: 0,
    detail: 'Sum = 0.18 + 0.22 + 0.21 + 0.24 + 0.15 = 1.00s; mean = 1.00 \u00f7 5 = 0.20s (GED SP.8.a).' },

  { id: 'ged-sci-punnett', sp: 'SP.8.c', topic: 'L.e.2', label: 'Probability via a Punnett square (SP.8.c)',
    text: 'GED Science (Science Practice SP.8.c) covers determining the probability of events, including offspring ratios using a Punnett square.',
    question: 'Two pea plants that are both heterozygous (Tt) for tall (T, dominant) are crossed. What fraction of their offspring is expected to be short (tt)?',
    options: ['1/4', '1/2', '3/4', '0'], correct: 0,
    detail: 'A Tt x Tt cross gives a 1 TT : 2 Tt : 1 tt ratio, so 1/4 of offspring are expected to be short (tt) (GED SP.8.c).' },

  { id: 'ged-sci-variables', sp: 'SP.2.e', topic: 'P.a.1', label: 'Independent and dependent variables (SP.2.e)',
    text: 'GED Science (Science Practice SP.2.e) covers identifying and interpreting independent and dependent variables in scientific investigations.',
    question: 'A student heats water to different starting temperatures and measures how long each takes to boil. Which is the independent variable?',
    options: ['The starting temperature of the water', 'The time it takes to boil', 'The container the water is heated in', 'The room temperature'], correct: 0,
    detail: 'The independent variable is the one deliberately manipulated -- here, the starting temperature the student sets (GED SP.2.e).' },

  { id: 'ged-sci-reason-data', sp: 'SP.3.b', topic: 'ES.a.2', label: 'Reasoning from data to a conclusion (SP.3.b)',
    text: 'GED Science (Science Practice SP.3.b) covers reasoning from data or evidence to a conclusion.',
    question: 'A town\u2019s rainfall records show flooding events increased sharply after a nearby wetland was paved over for parking. Which conclusion is best supported by this data?',
    options: ['The wetland had been absorbing excess rainfall that now runs off instead', 'Rainfall amounts in the region increased after the paving', 'The parking lot caused more rain to fall', 'Flooding is unrelated to land use changes'], correct: 0,
    detail: 'Wetlands absorb and slow runoff; removing one while flooding increases afterward supports the conclusion that the wetland had been absorbing that runoff (GED SP.3.b).' },

  { id: 'ged-sci-graph', sp: 'SP.1.c', topic: 'P.a.3', label: 'Reading a non-textual presentation (SP.1.c)',
    text: 'GED Science (Science Practice SP.1.c) covers understanding and explaining a non-textual scientific presentation, such as interpreting a graph.',
    question: 'A graph plots a ball\u2019s height over time as it is thrown upward and falls back down, forming a downward-opening curve that peaks partway through. What does the peak of the curve represent?',
    options: ['The moment the ball is at its maximum height', 'The moment the ball has the most kinetic energy', 'The moment the ball is thrown', 'The moment the ball hits the ground'], correct: 0,
    detail: 'The peak of a height-vs-time curve for a thrown object is the instant it reaches its maximum height, where its vertical velocity is momentarily zero (GED SP.1.c).' },

  { id: 'ged-sci-formula', sp: 'SP.7.b', topic: 'P.b.1', label: 'Applying a formula from a scientific theory (SP.7.b)',
    text: 'GED Science (Science Practice SP.7.b) covers applying formulas from scientific theories to solve for an unknown variable.',
    question: 'A car travels 150 miles in 3 hours at a constant speed. Using speed = distance \u00f7 time, what is its speed?',
    options: ['50 mph', '450 mph', '147 mph', '3 mph'], correct: 0,
    detail: 'Speed = distance \u00f7 time = 150 miles \u00f7 3 hours = 50 mph (GED SP.7.b).' }
];

export const ITEMS = [...REUSED, ...NEW];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const DOMAIN_COLOR = { L: '#2fd98a', P: '#f2a900', E: '#7b3fb5' };
const domainOf = (item) => (item.topic.startsWith('ES') ? 'E' : item.topic[0].toUpperCase());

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
  const domain = domainOf(item);
  const topicName = domain === 'L' ? 'Life science' : domain === 'P' ? 'Physical science' : 'Earth and space science';
  return {
    items: [item.id], label: item.label, topic: topicName,
    question: item.question, hint: 'Press 1-4.',
    scene: { domain }, answer: { type: 'choose', options },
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A GED Science badge' });
  const color = DOMAIN_COLOR[scene.domain] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 40, fill: '#0b1d25' }));
  svg.append(el('circle', { cx: 60, cy: 60, r: 26, fill: color }));
  container.append(svg);
}

export default {
  id: 'ged-science',
  kind: 'visual',
  title: 'GED Science',
  summary: 'Science Practices (data description, Punnett-square probability, independent/dependent variables, reasoning from data, reading a graph, applying a formula) paired with life, physical and Earth/space science content, reusing high-school-tier items where the skill already overlaps.',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'GED Science', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: domainOf(item), small: item.sp }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { domain: domainOf(item) }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'GED Testing Service: Assessment Guide for Educators \u2014 Science (October 2020 edition)', url: 'https://ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-science.pdf' },
    { title: 'Virginia Department of Education: Science Standards of Learning for Virginia Public Schools (October 2018) \u2014 items reused from the high-school bank', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/science/standards-of-learning' }
  ]
};
