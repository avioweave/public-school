// Course: Elementary reading (K-5), Virginia 2024 English Standards of
// Learning. A sample across the K-5 band (Kindergarten, Grade 3, Grade 5),
// not the full grade-by-grade curriculum. Study aid only: this does not
// replace classroom instruction, issue any credential, or satisfy
// Virginia's required homeschool annual assessment (Code of Virginia
// S 22.1-254.1).
//
// Every item cites the real 2024 Virginia English SOL code it studies for.
// Fetched live from the VDOE's own published document (not from memory):
// "English Standards of Learning for Virginia Public Schools" (March 2024),
// https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/english-reading-literacy/standards-of-learning
// See docs/SOURCES.md for the exact URL used and the date fetched.
//
// It imports nothing, so it can be copied as-is into another pack.

// ---- items: one thing to learn each, in teaching order --------------------
export const ITEMS = [
  { id: 'read-k-sequence', grade: 'K', sol: 'K.RL.1', label: 'Retelling a story in order (K.RL.1)',
    text: 'Kindergarten reading (SOL K.RL.1) has students retell a familiar story in sequential order: beginning, middle and end.',
    question: 'A seed was planted in the ground. Next, rain fell and the sun shone. Finally, a small plant grew out of the soil. What happened first in the story?',
    options: ['A seed was planted.', 'A plant grew out of the soil.', 'The sun shone.', 'Rain fell.'], correct: 0,
    detail: 'The story begins with planting the seed, before the rain, sun and growth (SOL K.RL.1).' },

  { id: 'read-k-literal', grade: 'K', sol: 'K.RI.1', label: 'Literal who/what/where questions (K.RI.1)',
    text: 'Kindergarten reading (SOL K.RI.1) has students ask and answer literal (who, what, when, where) questions about an informational text read aloud.',
    question: "A text says: 'Ants live in small tunnels under the ground.' Where do ants live, according to the text?",
    options: ['In tunnels under the ground', 'In nests in trees', 'In water', 'In caves on mountains'], correct: 0,
    detail: 'The text states ants live in tunnels under the ground (SOL K.RI.1).' },

  { id: 'read-3-conflict', grade: '3', sol: '3.RL.1', label: 'Central conflict and resolution (3.RL.1)',
    text: 'Grade 3 reading (SOL 3.RL.1) has students identify the central conflict and resolution of a story using events from the plot.',
    question: 'In a story, a boy loses his dog, searches all day, and finally finds the dog hiding under the porch. What is the resolution of the story?',
    options: ['The boy finds the dog under the porch.', 'The boy loses his dog.', 'The boy searches all day.', 'The dog runs away.'], correct: 0,
    detail: 'The resolution is how the conflict (the lost dog) is resolved: finding the dog (SOL 3.RL.1).' },

  { id: 'read-3-mainidea', grade: '3', sol: '3.RI.1', label: 'Main idea of a paragraph (3.RI.1)',
    text: 'Grade 3 reading (SOL 3.RI.1) has students determine the main idea of multi-paragraph texts as well as specific paragraphs within them.',
    question: 'A paragraph describes how bees collect pollen, make honey and live in hives with a queen bee. What is the main idea?',
    options: ['Bees live and work together in organized ways.', 'Bees only make honey.', 'Bees live alone in the wild.', 'Bees cannot fly.'], correct: 0,
    detail: "The paragraph's details (collecting pollen, making honey, living in hives) all support the main idea that bees live and work together (SOL 3.RI.1)." },

  { id: 'read-3-context', grade: '3', sol: '3.RV.1', label: 'Using context clues (3.RV.1)',
    text: 'Grade 3 reading and vocabulary (SOL 3.RV.1) has students use strategies to infer word meanings from the context of a sentence.',
    question: "'The arid desert had not seen rain in months, and cracks spread across the baked ground.' What does arid most likely mean?",
    options: ['Dry', 'Wet', 'Cold', 'Green'], correct: 0,
    detail: 'The context (no rain in months, cracked, baked ground) shows arid means dry (SOL 3.RV.1).' },

  { id: 'read-3-commas', grade: '3', sol: '3.LU.2', label: 'Commas in a series (3.LU.2)',
    text: 'Grade 3 language usage (SOL 3.LU.2) has students use commas in series, dates, addresses, and in greetings and closings of letters.',
    question: 'Which sentence uses commas correctly in a series?',
    options: ['I packed apples, bananas, and grapes for the trip.', 'I packed apples bananas, and grapes for the trip.', 'I packed apples, bananas and, grapes for the trip.', 'I packed apples bananas and grapes, for the trip.'], correct: 0,
    detail: 'A series of three or more items needs a comma after each item except the last (SOL 3.LU.2).' },

  { id: 'read-5-figurative', grade: '5', sol: '5.RL.2', label: 'Figurative language: simile (5.RL.2)',
    text: "Grade 5 reading (SOL 5.RL.2) has students analyze an author's use of language, including figurative language such as similes, and their impact on meaning.",
    question: 'Which sentence contains a simile?',
    options: ['The waves crashed like thunder against the rocks.', 'The waves crashed against the rocks.', 'The waves were loud.', 'The rocks were wet from the waves.'], correct: 0,
    detail: "A simile compares two things using 'like' or 'as': here, waves are compared to thunder using 'like' (SOL 5.RL.2)." },

  { id: 'read-5-structure', grade: '5', sol: '5.RI.2', label: 'Organizational text structure (5.RI.2)',
    text: "Grade 5 reading (SOL 5.RI.2) has students describe a text's overall organizational pattern (e.g., cause/effect, comparison/contrast, problem/solution, description, sequence, chronological).",
    question: 'A passage explains that because factories released smoke, the air became polluted, which then caused more people to get sick. Which organizational pattern does this passage use?',
    options: ['Cause and effect', 'Compare and contrast', 'Chronological order', 'Problem and solution'], correct: 0,
    detail: 'The passage links one event to causing another (smoke -> pollution -> sickness), which is a cause-and-effect structure (SOL 5.RI.2).' },

  { id: 'read-5-roots', grade: '5', sol: '5.RV.1', label: 'Greek and Latin roots (5.RV.1)',
    text: 'Grade 5 reading and vocabulary (SOL 5.RV.1) has students analyze the morphological relationships between words, including how Greek and Latin affixes and roots impact meaning.',
    question: "The root 'bio' means 'life.' What does the word 'biography' most likely describe?",
    options: ["The story of a person's life", 'A type of plant', 'A math equation', 'A weather pattern'], correct: 0,
    detail: "'Bio' (life) plus 'graphy' (writing) means 'the writing of a life' -- a biography (SOL 5.RV.1)." },

  { id: 'read-5-adverbs', grade: '5', sol: '5.LU.1', label: 'Adverbs of degree and frequency (5.LU.1)',
    text: 'Grade 5 language usage (SOL 5.LU.1) has students use adverbs to express time, frequency, degree and level of certainty when speaking and writing.',
    question: "Which word in the sentence 'She rarely arrives late to practice' is the adverb?",
    options: ['Rarely', 'Arrives', 'Late', 'Practice'], correct: 0,
    detail: "'Rarely' tells how often she arrives late -- an adverb of frequency (SOL 5.LU.1)." }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const GRADE_COLOR = { K: '#e6a14f', 3: '#d2691e', 5: '#b5651d' };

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
    items: [item.id], label: item.label, topic: `Grade ${item.grade} reading`,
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'An elementary-reading badge' });
  const color = GRADE_COLOR[scene.grade] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#201506' }));
  svg.append(el('rect', { x: 36, y: 36, width: 48, height: 48, rx: 4, fill: color }));
  container.append(svg);
}

// ---- the course -----------------------------------------------------------
export default {
  id: 'va-sol-elementary',
  kind: 'visual',
  title: 'Elementary reading (K-5 Virginia SOL)',
  summary: 'Story sequence and literal questions through main idea, context clues and commas in a series -- a sample across the K-5 Virginia English Standards of Learning (2024).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Elementary reading', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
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
    { title: 'Virginia Department of Education: English Standards of Learning for Virginia Public Schools (March 2024)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/english-reading-literacy/standards-of-learning' },
    { title: 'Code of Virginia \u00a7 22.1-254.1 \u2014 homeschool annual assessment requirement', url: 'https://law.lis.virginia.gov/vacode/22.1-254.1/' }
  ]
};
