// Course: High school history/social science (World History I/II,
// Virginia and US History, Government), Virginia 2023 History and Social
// Science Standards of Learning. A sample across the high-school course
// sequence, not the full course content. Study aid only -- not a
// substitute for school, a diploma, the GED exam itself, or Virginia's
// required homeschool annual assessment.
//
// Every item cites the real 2023 Virginia History and Social Science SOL
// code it studies for. Fetched live from the VDOE's own published
// document: "History and Social Science Standards of Learning for
// Virginia Public Schools" (approved April 20, 2023). See docs/SOURCES.md.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'hist-whi-paleolithic', course: 'World History I', sol: 'WHI.1', label: 'Paleolithic to Neolithic (WHI.1)',
    text: 'World History I (SOL WHI.1) has students describe the period from the Paleolithic Era into the Neolithic Era, including how technological and social developments gave rise to settled life.',
    question: 'What allowed early hunter-gatherer societies to eventually form settled communities?',
    options: ['Technological and social developments, such as farming', 'The invention of the printing press', 'The founding of Rome', 'The discovery of electricity'], correct: 0,
    detail: 'Technological and social developments, such as farming, allowed hunter-gatherer societies to form settled communities (SOL WHI.1d).' },

  { id: 'hist-whii-1500', course: 'World History II', sol: 'WHII.1', label: 'The world around 1500 A.D. (WHII.1)',
    text: 'World History II (SOL WHII.1) has students analyze conditions in the world around 1500 A.D., including the beliefs and traditions of major world religions.',
    question: 'Which of these is one of the major world religions named in WHII.1\u2019s study of the world around 1500 A.D.?',
    options: ['Islam', 'Zoroastrianism only', 'No major religion existed yet', 'Shinto only'], correct: 0,
    detail: 'WHII.1 names Buddhism, Christianity, Hinduism, Islam, Judaism and Sikhism among the world\u2019s major religions around 1500 A.D. (SOL WHII.1b).' },

  { id: 'hist-vus-explorers', course: 'Virginia and US History', sol: 'VUS.1', label: 'Early explorers of the Americas (VUS.1)',
    text: 'Virginia and US History (SOL VUS.1) has students describe early North America, including the entrepreneurial early explorers such as Ponce de Le\u00f3n.',
    question: 'Which explorer named in VUS.1 searched for the legendary "Fountain of Youth" in Florida?',
    options: ['Ponce de Le\u00f3n', 'Christopher Columbus', 'Francisco V\u00e1zquez de Coronado', 'George Washington'], correct: 0,
    detail: 'Ponce de Le\u00f3n, one of the explorers named in VUS.1, searched for the Fountain of Youth in Florida (SOL VUS.1b).' },

  { id: 'hist-vus-littlebighorn', course: 'Virginia and US History', sol: 'VUS.10', label: "Westward expansion's effect on Indigenous peoples (VUS.10)",
    text: 'Virginia and US History (SOL VUS.10) has students analyze the effect of westward movement on Indigenous peoples, including conflicts such as the Battle of Little Bighorn.',
    question: 'At which battle did Lakota and allied warriors defeat Lt. Col. George Custer\u2019s forces?',
    options: ['The Battle of Little Bighorn', 'The Battle of Gettysburg', 'The Battle of Yorktown', 'The Battle of Antietam'], correct: 0,
    detail: 'The Battle of Little Bighorn (1876), named in VUS.10a, was a major conflict of westward expansion.' },

  { id: 'hist-govt-foundations', course: 'Government', sol: 'GOVT.1', label: 'Ancient foundations of American government (GOVT.1)',
    text: 'Government (SOL GOVT.1) has students understand the foundations of American constitutional government, including its roots in ancient forms of democratic rule.',
    question: 'GOVT.1 traces the foundations of American constitutional government to forms of democracy from which two ancient civilizations?',
    options: ['Athens and the Roman Republic', 'Ancient Egypt and Babylon', 'The Aztec and Inca Empires', 'Ancient China and Japan'], correct: 0,
    detail: 'GOVT.1 describes features of a democratic republic as influenced by forms of Athenian democracy and the Roman Republic (SOL GOVT.1a).' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const COURSE_COLOR = { 'World History I': '#caa23a', 'World History II': '#e0683f', 'Virginia and US History': '#b0431f', Government: '#8a4a28' };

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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A high-school-history badge' });
  const color = COURSE_COLOR[scene.course] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#1c0d04' }));
  svg.append(el('rect', { x: 36, y: 36, width: 48, height: 48, rx: 8, fill: color, transform: 'rotate(45 60 60)' }));
  container.append(svg);
}

export default {
  id: 'va-sol-high',
  kind: 'visual',
  title: 'High school history/social science (9-12 Virginia SOL: World History I/II, Virginia and US History, Government)',
  summary: 'The Paleolithic-to-Neolithic transition and the world around 1500 A.D. (World History I/II), early explorers and westward expansion\u2019s effect on Indigenous peoples (Virginia and US History), and the ancient roots of American government (Government) -- a sample across the high school Virginia History/Social Science Standards of Learning (2023).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'High school history', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.sol.split('.')[0], small: item.sol }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { course: item.course }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Virginia Department of Education: History and Social Science Standards of Learning for Virginia Public Schools (approved April 20, 2023)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/history-and-social-science/standards-of-learning-1276' }
  ]
};
