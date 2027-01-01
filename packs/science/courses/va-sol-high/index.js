// Course: High school science (Earth Science, Biology, Chemistry, Physics),
// Virginia 2018 Science Standards of Learning. A sample across the four
// high-school courses, not the full course sequence. Study aid only -- not
// a substitute for school, a diploma, the GED exam itself, or Virginia's
// required homeschool annual assessment.
//
// Every item cites the real 2018 Virginia Science SOL code it studies for.
// Fetched live from the VDOE's own published documents: "Science Standards
// of Learning for Virginia Public Schools" (October 2018) and the matching
// Science Standards of Learning Curriculum Framework documents for Earth
// Science, Biology, Chemistry and Physics. See docs/SOURCES.md.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'sci-es-measurement', course: 'Earth Science', sol: 'ES.1', label: 'Earth science measurement tools (ES.1)',
    text: 'Earth Science (SOL ES.1) has students plan and conduct investigations in which volume, mass, density and other quantities are calculated using the most appropriate tools.',
    question: 'Which of these would Earth science students use to determine the density of a rock sample?',
    options: ['Mass and volume measurements', 'Mass alone', 'Color alone', 'Elapsed time alone'], correct: 0,
    detail: 'Density is mass divided by volume, so both mass and volume must be measured (SOL ES.1a).' },

  { id: 'sci-bio-photosynthesis', course: 'Biology', sol: 'BIO.2', label: 'Photosynthesis and cellular respiration (BIO.2)',
    text: 'Biology (SOL BIO.2) has students investigate that chemical and biochemical processes are essential for life, including that photosynthesis and respiration capture, store and transform energy.',
    question: 'Which two processes capture, store and transform energy for life, according to BIO.2?',
    options: ['Photosynthesis and cellular respiration', 'Meiosis and mitosis', 'Evaporation and condensation', 'Erosion and deposition'], correct: 0,
    detail: 'Photosynthesis and cellular respiration are the processes that capture, store and transform energy for life (SOL BIO.2e).' },

  { id: 'sci-bio-dna', course: 'Biology', sol: 'BIO.5', label: 'DNA and protein synthesis (BIO.5)',
    text: 'Biology (SOL BIO.5) has students investigate that there are common mechanisms for inheritance, including that DNA has structure and is the foundation for protein synthesis.',
    question: 'Which molecule has a structure that serves as the foundation for protein synthesis?',
    options: ['DNA', 'ATP', 'Glucose', 'Chlorophyll'], correct: 0,
    detail: 'DNA\u2019s structure is the foundation for protein synthesis (SOL BIO.5a).' },

  { id: 'sci-bio-natural-selection', course: 'Biology', sol: 'BIO.7', label: 'Natural selection (BIO.7)',
    text: 'Biology (SOL BIO.7) has students investigate how populations change through time, including that natural selection is a mechanism of biological evolution.',
    question: 'What is the process by which traits that improve survival and reproduction become more common in a population over time?',
    options: ['Natural selection', 'Photosynthesis', 'Osmosis', 'Fermentation'], correct: 0,
    detail: 'Natural selection is the process by which helpful traits become more common in a population over time (SOL BIO.7c).' },

  { id: 'sci-ch-formulas', course: 'Chemistry', sol: 'CH.3', label: 'Chemical formulas (CH.3)',
    text: 'Chemistry (SOL CH.3) has students investigate that atoms are conserved in chemical reactions, including that chemical formulas are models representing the number of each type of atom in a substance.',
    question: 'What does a chemical formula model?',
    options: ['The number of each type of atom in a substance', 'The temperature of a reaction', 'The color of a compound', 'The mass of a beaker'], correct: 0,
    detail: 'A chemical formula is a model that represents the number of each type of atom in a substance (SOL CH.3a).' },

  { id: 'sci-ch-moles', course: 'Chemistry', sol: 'CH.4', label: "Avogadro's principle and molar relationships (CH.4)",
    text: 'Chemistry (SOL CH.4) has students investigate that molar relationships compare and predict chemical quantities, built on Avogadro\u2019s principle.',
    question: 'What is the basis for molar relationships in chemistry?',
    options: ["Avogadro's principle", 'Newton\u2019s second law', 'The periodic law of colors', 'The law of conservation of motion'], correct: 0,
    detail: "Avogadro's principle (a mole of a substance contains Avogadro's number of particles) is the basis for molar relationships (SOL CH.4a)." },

  { id: 'sci-ph-newton', course: 'Physics', sol: 'PH.3', label: "Newton's laws of motion (PH.3)",
    text: 'Physics (SOL PH.3) has students investigate that there are relationships among force, mass and acceleration, described by Newton\u2019s laws of motion and his law of universal gravitation.',
    question: "Which set of laws describes the relationship between a body, the forces acting on it, and its resulting motion?",
    options: ["Newton's laws of motion", "Mendel's laws of inheritance", "The laws of thermodynamics", "Kepler's laws of planetary color"], correct: 0,
    detail: "Newton's laws of motion describe how a body responds to the forces acting on it (SOL PH.3a)." },

  { id: 'sci-ph-momentum', course: 'Physics', sol: 'PH.4', label: 'Conservation of momentum (PH.4)',
    text: 'Physics (SOL PH.4) has students investigate that conservation laws govern all interactions, including that momentum is conserved unless an impulse acts on the system.',
    question: 'Momentum in a system stays conserved unless what acts on it?',
    options: ['An impulse', 'A color change', 'A temperature increase alone', 'A change in volume alone'], correct: 0,
    detail: 'Momentum is conserved unless an impulse (a force acting over time) acts on the system (SOL PH.4a).' },

  { id: 'sci-ph-waves', course: 'Physics', sol: 'PH.5', label: 'Waves transmit energy (PH.5)',
    text: 'Physics (SOL PH.5) has students investigate mathematically and experimentally how waves transmit energy in predictable patterns, including light and sound as waves.',
    question: 'What do waves transmit, in predictable patterns?',
    options: ['Energy', 'Mass only', 'Electric charge only', 'Chemical reactions'], correct: 0,
    detail: 'Waves transmit energy in predictable patterns, including light and sound (SOL PH.5).' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const COURSE_COLOR = { 'Earth Science': '#2fb8c9', Biology: '#2fd98a', Chemistry: '#f2a900', Physics: '#7b3fb5' };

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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A high-school-science badge' });
  const color = COURSE_COLOR[scene.course] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#0b1d25' }));
  svg.append(el('rect', { x: 36, y: 36, width: 48, height: 48, rx: 8, fill: color, transform: 'rotate(45 60 60)' }));
  container.append(svg);
}

export default {
  id: 'va-sol-high',
  kind: 'visual',
  title: 'High school science (9-12 Virginia SOL: Earth Science, Biology, Chemistry, Physics)',
  summary: 'Earth-science measurement tools, photosynthesis/DNA/natural selection in Biology, chemical formulas and molar relationships in Chemistry, and Newton\u2019s laws/momentum/waves in Physics -- a sample across the high school Virginia Science Standards of Learning (2018).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'High school science', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.course.slice(0, 2).toUpperCase(), small: item.sol }),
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
