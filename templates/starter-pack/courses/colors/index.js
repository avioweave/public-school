// Primary & secondary colors: the example course of the starter pack.
//
// It uses only the two core answer modes: `key` (press one key) and `choose`
// (press 1-4). It imports nothing, so you can copy this folder as-is and
// change the data. Read docs/COURSE-API.md for every field.
//
// Facts: the traditional painter's color wheel (red, yellow, blue). Mixing
// two primary paints gives a secondary color.

// ---- items: one thing to learn each, in teaching order --------------------
export const ITEMS = [
  { id: 'red', label: 'Red', short: 'R', key: 'R', hex: '#d7263d', group: 'primary',
    text: 'Red is a primary color: you cannot mix it from other paints. Press R when you see it.' },
  { id: 'yellow', label: 'Yellow', short: 'Y', key: 'Y', hex: '#f6c90e', group: 'primary',
    text: 'Yellow is a primary color too. Press Y when you see it.' },
  { id: 'blue', label: 'Blue', short: 'B', key: 'B', hex: '#1b4fd8', group: 'primary',
    text: 'Blue is the third primary color. Press B when you see it.' },
  { id: 'orange', label: 'Orange', short: 'O', key: 'O', hex: '#f17a12', group: 'secondary', mix: ['red', 'yellow'],
    text: 'Orange is a secondary color: mix red and yellow paint. Press O when you see it.' },
  { id: 'green', label: 'Green', short: 'G', key: 'G', hex: '#2e9e44', group: 'secondary', mix: ['yellow', 'blue'],
    text: 'Green is a secondary color: mix yellow and blue paint. Press G when you see it.' },
  { id: 'purple', label: 'Purple', short: 'P', key: 'P', hex: '#7b3fb5', group: 'secondary', mix: ['blue', 'red'],
    text: 'Purple is a secondary color: mix blue and red paint. Press P when you see it.' }
];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const KEYS = ITEMS.map((i) => i.key).join(', ');
const MIXES = ITEMS.filter((i) => i.mix);
const mixText = (item) => item.mix.map((id) => BY_ID.get(id).label.toLowerCase()).join(' + ');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// A small seeded shuffle: always use ctx.rng, never Math.random.
function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- prompts ----------------------------------------------------------------
// Every prompt: { items, label, question, hint, scene, answer, text, solution, check }.
// The question and hint must never contain the answer (`text`).

function namePrompt(item) {
  return {
    items: [item.id], label: item.label, topic: 'Name the color',
    question: 'Which color is this?', hint: `Press its first letter: ${KEYS}.`,
    scene: { swatch: item.hex }, answer: { type: 'key' },
    text: `${item.label} (${item.key})`, solution: item.key,
    check: (key) => ({ correct: String(key).toUpperCase() === item.key, expected: item.key, detail: item.text.split('. ')[0] + '.' })
  };
}

function groupPrompt(item, rng) {
  const options = shuffle(['Primary', 'Secondary'], rng);
  const right = item.group === 'primary' ? 'Primary' : 'Secondary';
  return {
    items: [item.id], label: item.label, topic: 'Kinds of color',
    question: 'Which kind of color is this?', hint: 'Press 1 or 2.',
    scene: { swatch: item.hex }, answer: { type: 'choose', options: options.map((label) => ({ label })) },
    text: right, solution: options.indexOf(right),
    check: (i) => ({ correct: options[i] === right, expected: right,
      detail: item.mix ? `It is mixed from ${mixText(item)}.` : 'It cannot be mixed from other paints.' })
  };
}

function mixPrompt(item, rng) {
  const options = shuffle(MIXES.map((m) => cap(mixText(m))), rng);
  const right = cap(mixText(item));
  return {
    items: [item.id], label: item.label, topic: 'Mixing paint',
    question: 'Which two paints mix to make this color?', hint: 'Press 1, 2 or 3.',
    scene: { swatch: item.hex }, answer: { type: 'choose', options: options.map((label) => ({ label })) },
    text: right, solution: options.indexOf(right),
    check: (i) => ({ correct: options[i] === right, expected: right, detail: `${item.label} = ${mixText(item)}.` })
  };
}

function makePrompt(item, rng) {
  const roll = rng();
  if (roll < 0.5) return namePrompt(item);
  if (item.mix && roll < 0.8) return mixPrompt(item, rng);
  return groupPrompt(item, rng);
}

// ---- drawing ----------------------------------------------------------------
// renderScene draws into an empty container. Inline SVG, no text on the swatch.
const SVG = 'http://www.w3.org/2000/svg';
function renderScene(container, scene, { size = 240, thumb = false } = {}) {
  container.innerHTML = '';
  if (!scene || !scene.swatch) return;
  const svg = document.createElementNS(SVG, 'svg');
  const s = thumb ? Math.min(size, 110) : size;
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('width', s);
  svg.setAttribute('height', s);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'A paint swatch');
  svg.dataset.swatch = scene.swatch;
  const blob = document.createElementNS(SVG, 'path');
  blob.setAttribute('d', 'M50 8 C74 6 94 24 92 50 C90 76 72 94 48 92 C22 90 6 72 8 48 C10 24 28 9 50 8 Z');
  blob.setAttribute('fill', scene.swatch);
  blob.setAttribute('stroke', 'rgba(255,255,255,.35)');
  blob.setAttribute('stroke-width', '1.5');
  svg.append(blob);
  container.append(svg);
}

// ---- the course -----------------------------------------------------------
export default {
  id: 'colors',
  kind: 'visual',
  title: 'Primary & secondary colors',
  summary: 'Name the six colors of the painter\'s color wheel and which two paints make each mix.',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Colors', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.short, small: item.label }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: `${item.label}: a ${item.group} color`, text: item.text, scene: { swatch: item.hex }, answer: item.key };
  },
  renderScene,
  keysLine: `Keys: ${KEYS} name a color · 1-3 pick an answer · ?: show the answer · Esc: pause`,
  sources: [{ title: 'RYB color model (the traditional painter\'s color wheel)', url: 'https://en.wikipedia.org/wiki/RYB_color_model' }]
};
