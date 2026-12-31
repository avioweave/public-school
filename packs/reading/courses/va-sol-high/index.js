// Course: High school reading/language arts (9-12), Virginia 2024 English
// Standards of Learning. A sample across the 9-12 band (grades 9, 10, 11
// and 12), not the full course sequence. Study aid only -- not a
// substitute for school, a diploma, the GED exam itself, or Virginia's
// required homeschool annual assessment.
//
// Every item cites the real 2024 Virginia English SOL code it studies for.
// Fetched live from the VDOE's own published document: "English Standards
// of Learning for Virginia Public Schools" (March 2024). See
// docs/SOURCES.md for the exact URL used and the date fetched.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'read-high-rhetoric', grade: '9', sol: '9.RI.2', label: 'Ethos, logos, pathos (9.RI.2)',
    text: 'Grade 9 reading (SOL 9.RI.2) has students analyze how authors use rhetorical devices to create ethos, logos and pathos and impact the reader.',
    question: "A speaker says, 'As a doctor with 20 years of experience, I can tell you this treatment works.' Which rhetorical appeal is primarily used?",
    options: ['Ethos (credibility)', 'Logos (logic)', 'Pathos (emotion)', 'None of these'], correct: 0,
    detail: 'Citing professional credentials to establish credibility is an appeal to ethos (SOL 9.RI.2).' },

  { id: 'read-high-voice', grade: '9', sol: '9.LU.1', label: 'Active and passive voice (9.LU.1)',
    text: 'Grade 9 language usage (SOL 9.LU.1) has students use and apply the active and passive voice as appropriate when speaking and writing.',
    question: 'Which sentence is written in the active voice?',
    options: ['The committee approved the proposal.', 'The proposal was approved by the committee.', 'The proposal was approved.', 'Approval was given to the proposal.'], correct: 0,
    detail: "In the active voice, the subject performs the action: 'the committee approved' (SOL 9.LU.1)." },

  { id: 'read-high-paradox', grade: '10', sol: '10.RL.2', label: 'Literary devices: paradox (10.RL.2)',
    text: 'Grade 10 reading (SOL 10.RL.2) has students analyze how authors use literary devices and figurative language, including allusion, allegory and paradox.',
    question: 'Which statement is a paradox?',
    options: ['\u201cLess is more.\u201d', '\u201cThe sky is blue.\u201d', '\u201cShe ran quickly.\u201d', '\u201cThe book is on the table.\u201d'], correct: 0,
    detail: "A paradox is a statement that seems contradictory but reveals a deeper truth, like 'less is more' (SOL 10.RL.2)." },

  { id: 'read-high-colon', grade: '10', sol: '10.LU.2', label: 'Using a colon (10.LU.2)',
    text: 'Grade 10 language usage (SOL 10.LU.2) has students know and apply the rules for the use of a colon, including joining independent clauses and introducing a list.',
    question: 'Which sentence uses a colon correctly to introduce a list?',
    options: ['Pack these items: a map, a flashlight, and water.', 'Pack these items, a map, a flashlight, and water.', 'Pack these items; a map, a flashlight, and water.', 'Pack: these items a map, a flashlight, and water.'], correct: 0,
    detail: 'A colon can introduce a list after a complete independent clause (SOL 10.LU.2).' },

  { id: 'read-high-connotation', grade: '11', sol: '11.RV.1', label: 'Nuances among synonyms (11.RV.1)',
    text: 'Grade 11 reading and vocabulary (SOL 11.RV.1) has students analyze the nuances in the meaning of words with similar denotations.',
    question: "Which word suggests the most negative judgment of someone's intelligence, compared to the others?",
    options: ['Cunning', 'Clever', 'Brainy', 'Smart'], correct: 0,
    detail: "'Cunning' implies deceptive cleverness, a more negative connotation than 'clever,' 'brainy' or 'smart' (SOL 11.RV.1)." },

  { id: 'read-high-evidence', grade: '11', sol: '11.RI.1', label: 'Evaluating the quality of evidence (11.RI.1)',
    text: "Grade 11 reading (SOL 11.RI.1) has students evaluate the relevance and quality of an author's premises, claims, counterclaims and evidence by corroborating or challenging them with other information.",
    question: 'An author claims a new policy will reduce costs, supporting it with a detailed study from an independent research firm. Is this strong evidence?',
    options: ['Yes, an independent study is credible, relevant evidence.', 'No, studies are never credible.', 'No, because the claim is about costs.', 'Yes, but only because it is long.'], correct: 0,
    detail: 'An independent, detailed study is generally credible and directly relevant evidence for the claim (SOL 11.RI.1).' },

  { id: 'read-high-wordchoice', grade: '12', sol: '12.RI.2', label: 'Cumulative impact of word choice (12.RI.2)',
    text: "Grade 12 reading (SOL 12.RI.2) has students analyze the cumulative impact of specific word choices on meaning, an author's attitude toward the subject, and mood.",
    question: "An author repeatedly describes a factory as 'grim,' 'suffocating,' and 'lifeless.' What overall mood do these word choices build?",
    options: ['A bleak, oppressive mood', 'A cheerful, lively mood', 'A neutral, factual mood', 'A humorous mood'], correct: 0,
    detail: 'Repeated bleak word choices (grim, suffocating, lifeless) build an oppressive mood (SOL 12.RI.2).' },

  { id: 'read-high-clauses', grade: '12', sol: '12.LU.1', label: 'Independent, dependent and relative clauses (12.LU.1)',
    text: 'Grade 12 language usage (SOL 12.LU.1) has students use various clauses -- independent, dependent, noun, relative and adverbial -- to infuse sentence variety, add interest and enhance meaning.',
    question: "In the sentence 'The book, which won an award, became a bestseller,' what type of clause is 'which won an award'?",
    options: ['A relative clause', 'An independent clause', 'A noun clause', 'An adverbial clause'], correct: 0,
    detail: "'Which won an award' modifies 'the book' and begins with a relative pronoun, making it a relative clause (SOL 12.LU.1)." }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const GRADE_COLOR = { 9: '#e6a14f', 10: '#d2691e', 11: '#c96a2f', 12: '#a85f16' };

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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A high-school-reading badge' });
  const color = GRADE_COLOR[scene.grade] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#201506' }));
  svg.append(el('rect', { x: 36, y: 36, width: 48, height: 48, rx: 8, fill: color, transform: 'rotate(45 60 60)' }));
  container.append(svg);
}

export default {
  id: 'va-sol-high',
  kind: 'visual',
  title: 'High school reading/language arts (9-12 Virginia SOL)',
  summary: 'Rhetorical appeals, active/passive voice, literary devices, nuanced vocabulary and clause types -- a sample across the high school Virginia English Standards of Learning (2024).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'High school reading', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: `G${item.grade}`, small: item.sol }),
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
