// Course: High school math (Algebra 1, Geometry, Algebra 2), Virginia 2023
// Mathematics Standards of Learning. A sample across the 9-12 band, not the
// full course sequence. Study aid only -- not a substitute for school, a
// diploma, the GED exam itself, or Virginia's required homeschool annual
// assessment.
//
// Every item cites the real 2023 Virginia Mathematics SOL code it studies
// for. Fetched live from the VDOE's own published document: "Mathematics
// Standards of Learning for Virginia Public Schools" (August 2023); the
// Algebra 2 item's standard text also cross-checked against VDOE's "2023
// Algebra 2 Mathematics SOL -- Summary of Changes". See docs/SOURCES.md.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'high-a1-factor', course: 'Algebra 1', sol: 'A.EO.2', label: 'Factoring a trinomial (A.EO.2)',
    text: 'Algebra 1 (SOL A.EO.2) has students factor first- and second-degree polynomials in one variable with integer coefficients.',
    question: 'Factor completely: x\u00b2 + 5x + 6',
    options: ['(x + 2)(x + 3)', '(x + 1)(x + 6)', '(x - 2)(x - 3)', '(x + 6)(x - 1)'], correct: 0,
    detail: '2 and 3 multiply to 6 and add to 5, so x\u00b2 + 5x + 6 = (x + 2)(x + 3) (SOL A.EO.2).' },

  { id: 'high-a1-exponents', course: 'Algebra 1', sol: 'A.EO.3', label: 'Laws of exponents (A.EO.3)',
    text: 'Algebra 1 (SOL A.EO.3) has students derive and apply the laws of exponents, including quotients of powers with the same base.',
    question: 'Simplify: x\u2075 \u00f7 x\u00b2',
    options: ['x\u00b3', 'x\u2077', 'x\u00b2\u2cc5', 'x\u00b9\u2070'], correct: 0,
    detail: 'Dividing powers with the same base subtracts exponents: 5 - 2 = 3, so x\u00b3 (SOL A.EO.3).' },

  { id: 'high-a1-linear-eq', course: 'Algebra 1', sol: 'A.EI.1', label: 'Multistep linear equations (A.EI.1)',
    text: 'Algebra 1 (SOL A.EI.1) has students solve multistep linear equations in one variable.',
    question: 'Solve for x: 3x - 7 = 11',
    options: ['6', '4', '-6', '8/3'], correct: 0,
    detail: '3x = 18, so x = 6 (SOL A.EI.1).' },

  { id: 'high-a1-quadratic-roots', course: 'Algebra 1', sol: 'A.EI.3', label: 'Real solutions of a quadratic (A.EI.3)',
    text: 'Algebra 1 (SOL A.EI.3) has students determine and justify whether a quadratic equation in one variable has no real solutions, one real solution, or two real solutions.',
    question: 'How many real solutions does x\u00b2 = -4 have?',
    options: ['0', '1', '2', 'Infinitely many'], correct: 0,
    detail: 'x\u00b2 = -4 has no real solution, since no real number squared is negative (SOL A.EI.3).' },

  { id: 'high-a1-slope', course: 'Algebra 1', sol: 'A.F.1', label: 'Slope of a linear function (A.F.1)',
    text: 'Algebra 1 (SOL A.F.1) has students determine the slope, intercepts, domain and range of a linear function presented algebraically or graphically.',
    question: 'What is the slope of the line through (2, 1) and (5, 10)?',
    options: ['3', '6', '2', '1/3'], correct: 0,
    detail: 'Slope = (10 - 1) / (5 - 2) = 9 / 3 = 3 (SOL A.F.1).' },

  { id: 'high-a1-quad-intercepts', course: 'Algebra 1', sol: 'A.F.2', label: 'x-intercepts of a quadratic (A.F.2)',
    text: 'Algebra 1 (SOL A.F.2) has students determine key characteristics of a quadratic function, including x-intercepts, from its equation or graph.',
    question: 'For f(x) = (x - 3)(x + 1), what are the x-intercepts?',
    options: ['3 and -1', '-3 and 1', '3 and 1', '-3 and -1'], correct: 0,
    detail: 'Each factor set to zero gives x = 3 and x = -1 (SOL A.F.2).' },

  { id: 'high-geo-transversal', course: 'Geometry', sol: 'G.RLT.2', label: 'Parallel lines and a transversal (G.RLT.2)',
    text: 'Geometry (SOL G.RLT.2) has students prove and justify the angle-pair relationships formed by two parallel lines and a transversal.',
    question: 'Two parallel lines are cut by a transversal. Which angle pair is always congruent?',
    options: ['Alternate interior angles', 'Same-side interior angles', 'A linear pair', 'None of these'], correct: 0,
    detail: 'Alternate interior angles formed by a transversal across parallel lines are always congruent (SOL G.RLT.2).' },

  { id: 'high-geo-triangle-inequality', course: 'Geometry', sol: 'G.TR.1', label: 'Triangle inequality (G.TR.1)',
    text: 'Geometry (SOL G.TR.1) has students determine the range in which a triangle\u2019s third side must lie, given the other two sides.',
    question: 'Two sides of a triangle measure 5 and 9. Which length could NOT be the third side?',
    options: ['3', '6', '10', '13'], correct: 0,
    detail: 'The third side must be greater than 9 - 5 = 4 and less than 9 + 5 = 14; 3 is outside that range (SOL G.TR.1).' },

  { id: 'high-geo-pythagorean', course: 'Geometry', sol: 'G.TR.4', label: 'The Pythagorean theorem (G.TR.4)',
    text: 'Geometry (SOL G.TR.4) has students solve problems involving right triangles using the Pythagorean theorem.',
    question: 'A right triangle has legs 6 and 8. What is the length of the hypotenuse?',
    options: ['10', '14', '48', '2'], correct: 0,
    detail: '6\u00b2 + 8\u00b2 = 36 + 64 = 100, and the square root of 100 is 10 (SOL G.TR.4).' },

  { id: 'high-geo-circle', course: 'Geometry', sol: 'G.PC.3', label: 'Circle circumference (G.PC.3)',
    text: 'Geometry (SOL G.PC.3) has students solve problems, including those in context, by applying properties of circles.',
    question: 'A circle has radius 7. What is its circumference, using \u03c0 \u2248 3.14?',
    options: ['43.96', '21.98', '153.86', '14'], correct: 0,
    detail: 'Circumference = 2\u03c0r = 2 x 3.14 x 7 = 43.96 (SOL G.PC.3).' },

  { id: 'high-a2-radicals', course: 'Algebra 2', sol: 'A2.EO.2', label: 'Simplifying a radical expression (A2.EO.2)',
    text: 'Algebra 2 (SOL A2.EO.2) has students simplify and determine equivalent radical expressions, including square roots that are not already in simplest form.',
    question: 'Simplify: the square root of 50',
    options: ['5\u221a2', '10\u221a5', '25\u221a2', '2\u221a25'], correct: 0,
    detail: '50 = 25 x 2, and the square root of 25 is 5, so \u221a50 = 5\u221a2 (SOL A2.EO.2).' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const COURSE_COLOR = { 'Algebra 1': '#4fd1a5', Geometry: '#f2a900', 'Algebra 2': '#2fb8c9' };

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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A high-school-math badge' });
  const color = COURSE_COLOR[scene.course] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#1a1f2b' }));
  svg.append(el('rect', { x: 36, y: 36, width: 48, height: 48, rx: 8, fill: color, transform: 'rotate(45 60 60)' }));
  container.append(svg);
}

export default {
  id: 'va-sol-high',
  kind: 'visual',
  title: 'High school math (9-12 Virginia SOL: Algebra 1, Geometry, Algebra 2)',
  summary: 'Linear and quadratic functions, triangle congruence/similarity and right-triangle trigonometry, plus a radical-expressions Algebra 2 item -- a sample across the high school Virginia Mathematics Standards of Learning (2023).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'High school math', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.course.replace('Algebra ', 'A').replace('Geometry', 'G'), small: item.sol }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { course: item.course }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Virginia Department of Education: Mathematics Standards of Learning for Virginia Public Schools (August 2023)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/mathematics' },
    { title: 'Virginia Department of Education: 2023 Algebra 2 Mathematics SOL \u2014 Summary of Changes', url: 'https://www.doe.virginia.gov/home/showpublisheddocument/49329/638325360068970000' }
  ]
};
