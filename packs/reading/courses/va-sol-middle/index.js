// Course: Middle school reading (6-8), Virginia 2024 English Standards of
// Learning. A sample across the 6-8 band, not the full grade-by-grade
// curriculum. Study aid only -- not a substitute for school, a diploma, the
// GED exam itself, or Virginia's required homeschool annual assessment.
//
// Every item cites the real 2024 Virginia English SOL code it studies for.
// Fetched live from the VDOE's own published document: "English Standards
// of Learning for Virginia Public Schools" (March 2024). See
// docs/SOURCES.md for the exact URL used and the date fetched.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'read-6-conflict', grade: '6', sol: '6.RL.1', label: 'Internal vs. external conflict (6.RL.1)',
    text: 'Grade 6 reading (SOL 6.RL.1) has students differentiate between internal and external conflicts (e.g., individual vs. self, individual vs. society) and explain how they impact a story.',
    question: 'A character struggles with the decision of whether to tell the truth or lie to protect a friend. What kind of conflict is this?',
    options: ['Internal conflict (individual vs. self)', 'External conflict (individual vs. nature)', 'External conflict (individual vs. technology)', 'No conflict is present'], correct: 0,
    detail: "A struggle within a character's own mind is an internal conflict, individual vs. self (SOL 6.RL.1)." },

  { id: 'read-6-claims', grade: '6', sol: '6.RI.1', label: "Tracing an argument's claims (6.RI.1)",
    text: 'Grade 6 reading (SOL 6.RI.1) has students trace the argument and specific claims in texts, distinguishing claims supported by evidence from claims that are not.',
    question: "An author claims 'Recycling helps the environment' and supports it with data on reduced landfill waste. Is this claim supported by evidence?",
    options: ['Yes, it is supported by data.', 'No, it has no evidence at all.', 'It is an opinion with no claim.', 'It is unrelated to the topic.'], correct: 0,
    detail: 'The claim is backed by data on landfill waste, so it is supported by evidence (SOL 6.RI.1).' },

  { id: 'read-6-figurative', grade: '6', sol: '6.RV.1', label: 'Simile, metaphor, personification (6.RV.1)',
    text: 'Grade 6 reading and vocabulary (SOL 6.RV.1) has students explain the construction and meaning of figurative language, including simile, hyperbole, metaphor and personification.',
    question: "'The wind whispered through the trees.' Which figure of speech is used?",
    options: ['Personification', 'Simile', 'Hyperbole', 'Alliteration'], correct: 0,
    detail: 'Giving the wind a human action (whispering) is personification (SOL 6.RV.1).' },

  { id: 'read-6-dialogue', grade: '6', sol: '6.LU.2', label: 'Punctuating dialogue (6.LU.2)',
    text: 'Grade 6 language usage (SOL 6.LU.2) has students use and punctuate dialogue and direct quotations appropriately in writing.',
    question: 'Which sentence punctuates dialogue correctly?',
    options: ['"I am ready," said Maria.', '"I am ready, said Maria."', 'I am ready, said Maria.', '"I am ready" said Maria.'], correct: 0,
    detail: 'Dialogue needs quotation marks around the spoken words and a comma before the attribution tag (SOL 6.LU.2).' },

  { id: 'read-7-theme', grade: '7', sol: '7.RL.1', label: 'Analyzing theme development (7.RL.1)',
    text: 'Grade 7 reading (SOL 7.RL.1) has students describe stated or implied themes of texts and analyze their development throughout the text using specific details.',
    question: 'A story repeatedly shows a character helping neighbors despite personal cost. Which theme is most strongly developed?',
    options: ['The value of kindness and generosity', 'The danger of travel', 'The importance of math', 'The history of farming'], correct: 0,
    detail: 'Repeated acts of helping others at personal cost develop a theme of kindness and generosity (SOL 7.RL.1).' },

  { id: 'read-7-style', grade: '7', sol: '7.RL.2', label: "Author's style and tone (7.RL.2)",
    text: "Grade 7 reading (SOL 7.RL.2) has students analyze how elements of an author's style (word choice, sentence structure, dialogue, figurative language, imagery) are used to influence and develop tone.",
    question: "An author describes a room using words like 'gloomy,' 'cold,' and 'silent.' What tone does this word choice create?",
    options: ['A somber, unsettling tone', 'A joyful, bright tone', 'A humorous tone', 'An excited tone'], correct: 0,
    detail: 'Words like gloomy, cold and silent create a somber, unsettling tone (SOL 7.RL.2).' },

  { id: 'read-7-claims', grade: '7', sol: '7.RI.1', label: 'Assessing evidence in an argument (7.RI.1)',
    text: "Grade 7 reading (SOL 7.RI.1) has students trace an argument's specific claims and assess whether all the evidence presented is relevant.",
    question: "An author argues 'Our town needs a new library' and supports it only by saying 'Libraries are nice.' Is this evidence relevant and sufficient?",
    options: ['No, it is too vague to support the claim.', 'Yes, it is strong and specific evidence.', 'Yes, because libraries are always nice.', 'The claim needs no evidence.'], correct: 0,
    detail: "'Libraries are nice' is vague and does not give specific reasons the town needs one, so it is not sufficient evidence (SOL 7.RI.1)." },

  { id: 'read-7-connotation', grade: '7', sol: '7.RV.1', label: 'Connotation vs. denotation (7.RV.1)',
    text: 'Grade 7 reading and vocabulary (SOL 7.RV.1) has students distinguish among the nuances in the meaning of connotations of words with similar denotations.',
    question: "Which word has the most negative connotation, even though it has a similar denotation to 'thin'?",
    options: ['Scrawny', 'Slender', 'Slim', 'Lean'], correct: 0,
    detail: "'Scrawny' and 'slender' both denote thin, but 'scrawny' carries a negative connotation while 'slender' is neutral or positive (SOL 7.RV.1)." },

  { id: 'read-7-sentence-types', grade: '7', sol: '7.LU.1', label: 'Simple, compound, complex sentences (7.LU.1)',
    text: 'Grade 7 language usage (SOL 7.LU.1) has students construct simple, compound, complex and compound-complex sentences to communicate ideas clearly.',
    question: 'Which sentence is a complex sentence?',
    options: ['Because it rained, the game was canceled.', 'It rained, and the game was canceled.', 'It rained. The game was canceled.', 'It rained hard.'], correct: 0,
    detail: "A complex sentence has an independent clause and a dependent clause ('Because it rained'); this one fits (SOL 7.LU.1)." },

  { id: 'read-7-runons', grade: '7', sol: '7.LU.2', label: 'Avoiding comma splices and run-ons (7.LU.2)',
    text: 'Grade 7 language usage (SOL 7.LU.2) has students construct complete sentences with appropriate punctuation, avoiding comma splices and run-ons.',
    question: 'Which sentence avoids a comma splice?',
    options: ['I finished my homework, so I went outside to play.', 'I finished my homework, I went outside to play.', 'I finished my homework I went outside to play.', 'I finished my homework, went outside to play.'], correct: 0,
    detail: "Joining two independent clauses with just a comma is a comma splice; adding 'so' fixes it (SOL 7.LU.2)." }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const GRADE_COLOR = { 6: '#c96a2f', 7: '#e08a3c' };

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
    items: [item.id], label: item.label, topic: `Grade ${item.grade} reading`,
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A middle-school-reading badge' });
  const color = GRADE_COLOR[scene.grade] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#201506' }));
  svg.append(el('polygon', { points: '60,22 98,92 22,92', fill: color }));
  container.append(svg);
}

export default {
  id: 'va-sol-middle',
  kind: 'visual',
  title: 'Middle school reading (6-8 Virginia SOL)',
  summary: "Internal/external conflict, tracing an argument's claims, connotation vs. denotation and sentence types -- a sample across the 6-8 Virginia English Standards of Learning (2024).",
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Middle school reading', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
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
    { title: 'Virginia Department of Education: English Standards of Learning for Virginia Public Schools (March 2024)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/english-reading-literacy/standards-of-learning' }
  ]
};
