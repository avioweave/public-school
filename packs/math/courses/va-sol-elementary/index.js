// Course: Elementary math (K-5), Virginia 2023 Mathematics Standards of Learning.
// A sample across the K-5 band (Kindergarten, Grade 3, Grade 4, Grade 5), not
// the full grade-by-grade curriculum. Study aid only: this does not replace
// classroom instruction, issue any credential, or satisfy Virginia's required
// homeschool annual assessment (Code of Virginia S 22.1-254.1).
//
// Every item cites the real 2023 Virginia Mathematics SOL code it studies for.
// Fetched live from the VDOE's own published document (not from memory):
// "Mathematics Standards of Learning for Virginia Public Schools" (August
// 2023), https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/mathematics
// The Grade 4 items were added from the grade-specific "2023 Grade 4" PDF
// (VDOE showpublisheddocument/48926), fetched live via a Wayback Machine
// snapshot for the same reason as below. See docs/SOURCES.md for the exact
// URLs used and the dates fetched.
//
// K-2 addition/subtraction items (k-add-sub-fact, k-dot-count-fact,
// g1-add-sub-fact, g2-add-sub-fact) are a PROCEDURAL item type: each draw
// calls rollFact() to pick a fresh random fact instead of reading a fixed
// array entry, so the same item never shows the identical pair of numbers
// twice in a row (checked against the previous draw for that item id).
// The number ranges cite the real 2023 VDOE Computation and Estimation (CE)
// standard for each grade (fetched live from the same VDOE document above):
//   K.CE.1  "...addition and subtraction with whole numbers within 10."
//   1.CE.1  "...addition and subtraction facts within 10 ... using addition
//            and subtraction with whole numbers within 20."
//   2.CE.1  "...addition and subtraction facts within 20 ... using addition
//            and subtraction with whole numbers where addends or minuends
//            do not exceed 100."
// k-dot-count-fact additionally renders the two operands as SVG dot groups
// (renderDots(), reusing the renderScene() picture slot below) with no
// numbers or text baked into the image, so a kindergartner can count dots
// instead of reading digits; its on-screen question is number-free too
// ("How many in all?" / "How many are left?").
//
// It imports nothing, so it can be copied as-is into another pack.

// ---- items: one thing to learn each, in teaching order --------------------
export const ITEMS = [
  { id: 'elem-k-counting', grade: 'K', sol: 'K.NS.1', label: 'Counting blocks (K.NS.1)',
    text: 'You will count blocks. First count a group of ten. Then count the extra ones. Add them together.',
    question: 'You have 2 groups of ten blocks. You have 7 more blocks. How many blocks in all?',
    options: ['27', '72', '20', '9'], correct: 0,
    detail: '2 groups of ten is 20. 20 and 7 more is 27 (SOL K.NS.1).' },

  { id: 'elem-k-shapes', grade: 'K', sol: 'K.MG.2', label: 'Naming shapes (K.MG.2)',
    text: 'You will look at a shape. Count its sides. Count its corners. Then name the shape.',
    question: 'This shape has 3 sides and 3 corners. What shape is it?',
    options: ['Triangle', 'Square', 'Circle', 'Rectangle'], correct: 0,
    detail: 'A triangle has 3 sides and 3 corners (SOL K.MG.2).' },

  { id: 'elem-k-compare-groups', grade: 'K', sol: 'K.NS.2', label: 'Comparing groups (K.NS.2)',
    text: 'You will look at two groups. Count each group. Find out which group has more.',
    question: 'One group has 8 apples. One group has 5 apples. Which group has more?',
    options: ['The group with 8', 'The group with 5', 'They are the same', 'Neither group'], correct: 0,
    detail: '8 is more than 5, so the group with 8 apples has more (SOL K.NS.2).' },

  { id: 'elem-k-compare-size', grade: 'K', sol: 'K.MG.1', label: 'Comparing size (K.MG.1)',
    text: 'You will look at two things. Compare them. Tell which one is longer, shorter, heavier or lighter.',
    question: 'A pencil is 6 inches long. A crayon is 3 inches long. Which one is longer?',
    options: ['The pencil', 'The crayon', 'They are the same', 'Neither one'], correct: 0,
    detail: '6 inches is longer than 3 inches, so the pencil is longer (SOL K.MG.1).' },

  { id: 'elem-k-sorting', grade: 'K', sol: 'K.PS.1', label: 'Sorting objects (K.PS.1)',
    text: 'You will look at a group of objects. Pick one way they are alike, like color or shape. Sort them into groups.',
    question: 'You have red buttons and blue buttons. You want to sort them by color. How many groups will you make?',
    options: ['2', '1', '4', '6'], correct: 0,
    detail: 'Sorting by 2 colors makes 2 groups: one red group and one blue group (SOL K.PS.1).' },

  { id: 'elem-k-calendar', grade: 'K', sol: 'K.MG.3', label: 'Days of the week (K.MG.3)',
    text: 'You will look at a calendar. A calendar shows the days of the week. Count how many days are in one week.',
    question: 'How many days are in one week?',
    options: ['7', '5', '12', '30'], correct: 0,
    detail: 'There are 7 days in one week (SOL K.MG.3).' },

  { id: 'elem-3-fractions', grade: '3', sol: '3.NS.3', label: 'Equivalent fractions (3.NS.3)',
    text: 'Grade 3 math (SOL 3.NS.3) has students represent and compare fractions using region, length and set models, including recognizing when two fractions name the same amount.',
    question: 'Which fraction is equivalent to 2/4?',
    options: ['1/2', '1/3', '3/4', '2/3'], correct: 0,
    detail: '2/4 simplifies to 1/2 -- both name the same amount (SOL 3.NS.3).' },

  { id: 'elem-3-mult-facts', grade: '3', sol: '3.CE.2', label: 'Multiplication facts through 10x10 (3.CE.2)',
    text: 'Grade 3 math (SOL 3.CE.2) has students recall multiplication and division facts through 10x10 with automaticity.',
    question: 'What is 7 x 8?',
    options: ['56', '54', '64', '48'], correct: 0,
    detail: '7 x 8 = 56 (SOL 3.CE.2).' },

  { id: 'elem-3-polygons', grade: '3', sol: '3.MG.4', label: 'Naming polygons by side count (3.MG.4)',
    text: 'Grade 3 math (SOL 3.MG.4) has students identify and name polygons -- triangles, quadrilaterals, pentagons, hexagons and octagons -- by their number of sides.',
    question: 'A closed figure made of exactly 5 straight sides that do not cross is called a:',
    options: ['pentagon', 'hexagon', 'quadrilateral', 'octagon'], correct: 0,
    detail: 'A 5-sided polygon is a pentagon (SOL 3.MG.4).' },

  { id: 'elem-3-measure-units', grade: '3', sol: '3.MG.1', label: 'Choosing a standard unit (3.MG.1)',
    text: 'Grade 3 math (SOL 3.MG.1) has students estimate and measure objects using standard U.S. Customary and metric units, choosing the right unit for the attribute being measured.',
    question: 'Which unit would you use to measure the weight of a backpack?',
    options: ['pound', 'inch', 'gallon', 'minute'], correct: 0,
    detail: 'Weight/mass is measured in pounds (U.S. Customary) or kilograms (metric) (SOL 3.MG.1).' },

  { id: 'elem-4-mult-facts', grade: '4', sol: '4.CE.2', label: 'Multiplication facts through 12x12 (4.CE.2)',
    text: 'Grade 4 math (SOL 4.CE.2) has students recall with automaticity the multiplication facts through 12 x 12 and the corresponding division facts.',
    question: 'What is 9 x 12?',
    options: ['108', '96', '120', '99'], correct: 0,
    detail: '9 x 12 = 108 (SOL 4.CE.2).' },

  { id: 'elem-4-fraction-compare', grade: '4', sol: '4.NS.3', label: 'Comparing fractions with the same numerator (4.NS.3)',
    text: 'Grade 4 math (SOL 4.NS.3) has students compare fractions with like numerators and unlike denominators by reasoning about the size of the parts: the same number of pieces from a smaller whole is a smaller amount.',
    question: 'Two fractions both have a numerator of 3. One has denominator 4, the other has denominator 8. Which fraction is greater?',
    options: ['The one with denominator 4', 'The one with denominator 8', 'They are equal', 'Cannot be compared'], correct: 0,
    detail: 'Both have 3 parts, but fourths are bigger pieces than eighths, so the fraction with denominator 4 (3/4) is greater than the one with denominator 8 (3/8) (SOL 4.NS.3).' },

  { id: 'elem-4-area-perimeter', grade: '4', sol: '4.MG.3', label: 'Area of a rectangle (4.MG.3)',
    text: 'Grade 4 math (SOL 4.MG.3) has students develop and use a formula to find the area of a rectangle: multiply its length by its width.',
    question: 'A rectangle is 6 inches long and 4 inches wide. What is its area?',
    options: ['24 square inches', '20 square inches', '10 square inches', '48 square inches'], correct: 0,
    detail: 'Area = length x width = 6 x 4 = 24 square inches (SOL 4.MG.3).' },

  { id: 'elem-4-solid-figures', grade: '4', sol: '4.MG.6', label: 'Identifying solid figures (4.MG.6)',
    text: 'Grade 4 math (SOL 4.MG.6) has students identify and describe solid figures by their number of faces, edges and vertices.',
    question: 'A solid figure has 6 faces that are all squares, 12 edges, and 8 vertices. What solid figure is it?',
    options: ['Cube', 'Square pyramid', 'Sphere', 'Cone'], correct: 0,
    detail: 'A cube has 6 equal square faces, 12 edges and 8 vertices -- a square pyramid has only 1 square face, a sphere and a cone have no flat faces like this (SOL 4.MG.6).' },

  { id: 'elem-5-prime', grade: '5', sol: '5.NS.2', label: 'Prime and composite numbers (5.NS.2)',
    text: 'Grade 5 math (SOL 5.NS.2) has students classify whole numbers up to 100 as prime or composite and determine prime factorization.',
    question: 'Which of these numbers is prime?',
    options: ['17', '21', '24', '9'], correct: 0,
    detail: '17 has only two factors, 1 and 17, so it is prime; 21, 24 and 9 each have more factors (SOL 5.NS.2).' },

  { id: 'elem-5-fraction-add', grade: '5', sol: '5.CE.2', label: 'Adding fractions with unlike denominators (5.CE.2)',
    text: 'Grade 5 math (SOL 5.CE.2) has students add and subtract fractions with like and unlike denominators, simplifying the result.',
    question: 'What is 5/8 + 1/4, written in simplest form?',
    options: ['7/8', '6/12', '3/4', '1'], correct: 0,
    detail: '1/4 = 2/8, so 5/8 + 2/8 = 7/8, already in simplest form (SOL 5.CE.2).' },

  { id: 'elem-5-order-ops', grade: '5', sol: '5.CE.4', label: 'Order of operations (5.CE.4)',
    text: 'Grade 5 math (SOL 5.CE.4) has students simplify numerical expressions with whole numbers using the order of operations.',
    question: 'Using the order of operations, what is 3 + 4 x 2?',
    options: ['11', '14', '10', '9'], correct: 0,
    detail: 'Multiply before adding: 4 x 2 = 8, then 3 + 8 = 11 (SOL 5.CE.4).' },

  { id: 'elem-5-multi-digit', grade: '5', sol: '5.CE.1', label: 'Multi-digit multiplication (5.CE.1)',
    text: 'Grade 5 math (SOL 5.CE.1) has students solve single-step and multistep problems using addition, subtraction, multiplication and division of whole numbers.',
    question: 'What is 24 x 13?',
    options: ['312', '288', '302', '325'], correct: 0,
    detail: '24 x 13 = 24 x 10 + 24 x 3 = 240 + 72 = 312 (SOL 5.CE.1).' },

  // ---- procedural K-2 addition/subtraction facts (see the file header) ----
  // fact: true marks these for makePrompt(); there is no fixed text/options/correct
  // -- rollFact()/proceduralFactPrompt() below generate a new pair of numbers
  // (and the four answer choices) every time the item is drawn.
  { id: 'k-add-sub-fact', grade: 'K', sol: 'K.CE.1', fact: true, max: 10, capKind: 'sum',
    label: 'Addition and subtraction within 10 (K.CE.1)' },
  { id: 'k-dot-count-fact', grade: 'K', sol: 'K.CE.1', fact: true, max: 10, capKind: 'sum', dots: true,
    label: 'Counting dots to add and subtract within 10 (K.CE.1)' },
  { id: 'g1-add-sub-fact', grade: '1', sol: '1.CE.1', fact: true, max: 20, capKind: 'sum',
    label: 'Addition and subtraction facts within 20 (1.CE.1)' },
  { id: 'g2-add-sub-fact', grade: '2', sol: '2.CE.1', fact: true, max: 100, capKind: 'operand',
    label: 'Addition and subtraction, addends and minuends to 100 (2.CE.1)' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const GRADE_COLOR = { K: '#4fd1a5', 1: '#8a6fd1', 2: '#d16f9e', 3: '#f2a900', 4: '#c9542f', 5: '#2fb8c9' };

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
    items: [item.id], label: item.label, topic: `Grade ${item.grade} math`,
    question: item.question, hint: 'Press 1-4.',
    scene: { grade: item.grade, itemId: item.id, label: item.label }, answer: { type: 'choose', options },
    text: item.options[item.correct], solution: right,
    check: (i) => ({ correct: i === right, expected: right, detail: item.detail })
  };
}
function makePrompt(item, rng) { return item.fact ? proceduralFactPrompt(item, rng) : factPrompt(item, rng); }

// ---- procedural K-2 addition/subtraction facts ----------------------------
// A fresh random fact every draw (see the file header for the real SOL
// ranges). lastFact remembers the previous pair per item id (in-memory only,
// not persisted) so the same item never asks the identical numbers twice in
// a row.
const lastFact = new Map();

// Spelled out, not a digit: a K-2 fact's answer (0-9) can equal the grade's
// own number, so a heading like "Grade 1 math" would leak answer "1".
const FACT_TOPIC = { K: 'Kindergarten addition and subtraction', 1: 'Grade one addition and subtraction', 2: 'Grade two addition and subtraction' };

function randInt(rng, min, max) { return min + Math.floor(rng() * (max - min + 1)); }

function rollFact(item, rng) {
  const op = rng() < 0.5 ? '+' : '-';
  let a, b;
  if (item.capKind === 'operand') {
    // 2.CE.1: addends or minuends do not exceed item.max (100). Both operands
    // are at least 1 so a plain sum/difference never equals either operand.
    a = randInt(rng, 1, item.max);
    b = op === '+' ? randInt(rng, 1, item.max) : randInt(rng, 1, a);
  } else {
    // K.CE.1 / 1.CE.1: the sum or difference itself stays within item.max.
    a = randInt(rng, 1, item.max - 1);
    b = op === '+' ? randInt(rng, 1, item.max - a) : randInt(rng, 1, a);
  }
  return { a, b, op, answer: op === '+' ? a + b : a - b };
}

// True when the answer's digits would show up verbatim in the question text
// (e.g. subtraction where a = 2b leaves the answer sitting in the question
// as the other operand) -- the same "no question answers itself" rule every
// other course here follows (test/leak-rule.mjs).
function factLeaks(item, a, b, op, answer) {
  if (item.dots) return false; // the dot picture carries the numbers; the question text has none
  return new RegExp(`(^|[^0-9])${answer}([^0-9]|$)`).test(` ${a} ${op} ${b} = ? `);
}

function proceduralFactPrompt(item, rng) {
  let fact, key, tries = 0;
  do {
    fact = rollFact(item, rng);
    key = `${fact.op}:${fact.a}:${fact.b}`;
    tries++;
  } while (tries < 40 && (key === lastFact.get(item.id) || factLeaks(item, fact.a, fact.b, fact.op, fact.answer)));
  lastFact.set(item.id, key);
  const { a, b, op, answer } = fact;
  const question = item.dots ? (op === '+' ? 'How many in all?' : 'How many are left?') : `${a} ${op} ${b} = ?`;
  const distractors = new Set();
  for (let guard = 0; distractors.size < 3 && guard < 60; guard++) {
    const delta = randInt(rng, 1, 3) * (rng() < 0.5 ? -1 : 1);
    const d = answer + delta;
    if (d >= 0 && d !== answer) distractors.add(d);
  }
  const values = shuffle([answer, ...distractors], rng);
  const right = values.indexOf(answer);
  const options = values.map((v) => ({ label: String(v) }));
  const scene = item.dots ? { dots: true, a, b, op, itemId: item.id } : { grade: item.grade, itemId: item.id, label: item.label };
  return {
    items: [item.id], label: item.label, topic: FACT_TOPIC[item.grade] || 'Addition and subtraction',
    question, hint: 'Press 1-4.',
    scene, answer: { type: 'choose', options }, text: String(answer), solution: right,
    check: (i) => ({ correct: i === right, expected: right, detail: `${a} ${op} ${b} = ${answer} (SOL ${item.sol}).` })
  };
}

// ---- drawing ----------------------------------------------------------------
// A plain badge: the grade band's color, no text (the label never leaks the
// answer -- the badge is just a colored shape, shown only after the answer).
const SVG = 'http://www.w3.org/2000/svg';
function el(name, attrs = {}) {
  const n = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}
// Real per-item diagrams live at art/items/<item-id>.png. When one exists for
// this item it's shown instead of the plain colored badge; if the image is
// missing (404) or hasn't landed yet, renderBadge() below is the fallback.
function renderBadge(container, scene, s) {
  container.innerHTML = '';
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'An elementary-math badge' });
  const color = GRADE_COLOR[scene.grade] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#1a1f2b' }));
  svg.append(el('circle', { cx: 60, cy: 60, r: 28, fill: color }));
  container.append(svg);
}
// K.CE.1 dot-counting variant (k-dot-count-fact): two groups of plain filled
// circles, one per operand, with a dashed divider between them -- no digits
// or text baked into the image, so a kindergartner counts dots instead of
// reading numbers. Up to 5 dots per row before wrapping to a second row.
function renderDots(container, scene, s) {
  container.innerHTML = '';
  const group = (n, color) => {
    const g = el('g', {});
    for (let i = 0; i < n; i++) {
      const col = i % 5, row = Math.floor(i / 5);
      g.append(el('circle', { cx: 12 + col * 20, cy: 16 + row * 20, r: 8, fill: color }));
    }
    return g;
  };
  const svg = el('svg', { viewBox: '0 0 220 100', width: s, height: Math.round(s * 100 / 220), role: 'img', 'aria-label': 'Two groups of dots to count' });
  const left = group(scene.a, '#4fd1a5');
  const right = group(scene.b, '#f2a900');
  right.setAttribute('transform', 'translate(112,0)');
  svg.append(left, right);
  svg.append(el('line', { x1: 105, y1: 4, x2: 105, y2: 92, stroke: '#9aa7ad', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
  container.append(svg);
}
function renderScene(container, scene, { size = 240, thumb = false } = {}) {
  container.innerHTML = '';
  if (!scene) return;
  const s = thumb ? Math.min(size, 110) : size;
  if (scene.dots) { renderDots(container, scene, s); return; }
  if (scene.itemId) {
    const img = document.createElement('img');
    // Pack-relative, matching this pack's existing art/ convention (see
    // packs/math/art/640|1280/*.webp for the course-cover images).
    img.src = `packs/math/art/items/${scene.itemId}.png`;
    img.alt = scene.label || 'Item diagram';
    img.width = s; img.height = s;
    img.style.width = `${s}px`; img.style.height = `${s}px`;
    img.style.objectFit = 'contain';
    img.onerror = () => renderBadge(container, scene, s);
    container.append(img);
    return;
  }
  renderBadge(container, scene, s);
}

// ---- the course -----------------------------------------------------------
export default {
  id: 'va-sol-elementary',
  kind: 'visual',
  title: 'Elementary math (K-5 Virginia SOL)',
  summary: 'Counting and shapes through fractions, area, solid figures and order of operations -- a sample across the K-5 Virginia Mathematics Standards of Learning (2023).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id), k: ITEMS.filter((i) => i.grade === 'K').map((i) => i.id),
    g1: ITEMS.filter((i) => i.grade === '1').map((i) => i.id), g2: ITEMS.filter((i) => i.grade === '2').map((i) => i.id) },
  startSet: { all: 3, k: 3, g1: 1, g2: 1 },
  levels: [
    { id: 'all', title: 'Elementary math (all grades)', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) },
    { id: 'k', title: 'Kindergarten only', pool: 'k', single: true, make: (ctx) => makePrompt(ctx.pick('k'), ctx.rng) },
    { id: 'g1', title: 'Grade 1 addition & subtraction', pool: 'g1', single: true, make: (ctx) => makePrompt(ctx.pick('g1'), ctx.rng) },
    { id: 'g2', title: 'Grade 2 addition & subtraction', pool: 'g2', single: true, make: (ctx) => makePrompt(ctx.pick('g2'), ctx.rng) }
  ],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.grade, small: item.sol }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    if (item.fact) {
      const sample = rollFact(item, Math.random);
      const text = item.dots
        ? 'You will see two groups of dots. Count each group. Then add or take away to answer.'
        : `You will add or subtract two numbers. For example: ${sample.a} ${sample.op} ${sample.b} = ${sample.answer}.`;
      const scene = item.dots ? { dots: true, a: sample.a, b: sample.b, op: sample.op, itemId: item.id } : { grade: item.grade, itemId: item.id, label: item.label };
      return { title: item.label, text, scene, answer: String(sample.answer) };
    }
    return { title: item.label, text: item.text, scene: { grade: item.grade, itemId: item.id, label: item.label }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Virginia Department of Education: Mathematics Standards of Learning for Virginia Public Schools (August 2023)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/mathematics' },
    { title: 'Virginia Department of Education: 2023 Grade 4 Mathematics Standards of Learning (grade-specific PDF)', url: 'https://www.doe.virginia.gov/home/showpublisheddocument/48926/638603401650470000' },
    { title: 'Code of Virginia \u00a7 22.1-254.1 \u2014 homeschool annual assessment requirement', url: 'https://law.lis.virginia.gov/vacode/22.1-254.1/' }
  ]
};
