// Course: Math test-out ladder (K-12). Strings items from the elementary,
// middle and high-school item banks into one rising-difficulty climb, so a
// learner -- adult or student -- can find exactly where they place instead
// of a single pass/fail grade check. It adds no new facts of its own: every
// item here is the same object (same id, same SOL citation) as in its
// source course, just reused in climbing order.
//
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or Virginia's required homeschool annual assessment.
import { ITEMS as ELEM } from '../va-sol-elementary/index.js';
import { ITEMS as MID } from '../va-sol-middle/index.js';
import { ITEMS as HIGH } from '../va-sol-high/index.js';

const elemById = new Map(ELEM.map((i) => [i.id, i]));
const midById = new Map(MID.map((i) => [i.id, i]));
const highById = new Map(HIGH.map((i) => [i.id, i]));

// Stage 1: early elementary (K) -- Stage 2: upper elementary (3-5) --
// Stage 3: middle school (6-8) -- Stage 4: high school (Algebra 1/Geometry/Algebra 2)
const RUNGS = [
  { stage: 1, id: 'elem-k-counting' },
  { stage: 1, id: 'elem-k-shapes' },
  { stage: 2, id: 'elem-3-fractions' },
  { stage: 2, id: 'elem-3-mult-facts' },
  { stage: 2, id: 'elem-4-mult-facts' },
  { stage: 2, id: 'elem-4-area-perimeter' },
  { stage: 2, id: 'elem-5-prime' },
  { stage: 2, id: 'elem-5-fraction-add' },
  { stage: 3, id: 'mid-6-integers' },
  { stage: 3, id: 'mid-7-sci-notation' },
  { stage: 3, id: 'mid-7-proportion' },
  { stage: 3, id: 'mid-7-similar-triangles' },
  { stage: 4, id: 'high-a1-linear-eq' },
  { stage: 4, id: 'high-a1-slope' },
  { stage: 4, id: 'high-geo-pythagorean' },
  { stage: 4, id: 'high-a2-radicals' }
];
const STAGE_NAME = { 1: 'Early elementary (K)', 2: 'Upper elementary (3-5)', 3: 'Middle school (6-8)', 4: 'High school (9-12)' };
const STAGE_COLOR = { 1: '#4fd1a5', 2: '#f2a900', 3: '#7b3fb5', 4: '#2fb8c9' };

function sourceItem(id) { return elemById.get(id) || midById.get(id) || highById.get(id); }

export const ITEMS = RUNGS.map((r) => ({ ...sourceItem(r.id), stage: r.stage }));
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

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
    items: [item.id], label: item.label, topic: STAGE_NAME[item.stage],
    question: item.question, hint: 'Press 1-4.',
    scene: { stage: item.stage }, answer: { type: 'choose', options },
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
// Draws four rungs of a ladder, the current stage's rung lit -- the same
// idea as driving-school's license-ladder badge.
function renderScene(container, scene, { size = 240, thumb = false } = {}) {
  container.innerHTML = '';
  if (!scene) return;
  const s = thumb ? Math.min(size, 110) : size;
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A test-out ladder stage marker' });
  const color = STAGE_COLOR[scene.stage] || '#9aa7ad';
  for (let i = 1; i <= 4; i++) {
    const y = 100 - (i - 1) * 24;
    svg.append(el('rect', { x: 20, y: y - 6, width: 80, height: 10, rx: 3, fill: i === scene.stage ? color : '#2a2a30' }));
  }
  svg.append(el('rect', { x: 14, y: 10, width: 6, height: 100, fill: '#555' }));
  svg.append(el('rect', { x: 100, y: 10, width: 6, height: 100, fill: '#555' }));
  svg.append(el('circle', { cx: 60, cy: 100 - (scene.stage - 1) * 24 - 1, r: 11, fill: color, stroke: '#0a0a0c', 'stroke-width': 2 }));
  container.append(svg);
}

export default {
  id: 'test-out-ladder',
  kind: 'visual',
  title: 'Math test-out ladder (K-12)',
  summary: 'One rising climb strung from the K-5, 6-8 and 9-12 item banks, so a learner finds exactly where they place instead of a single pass/fail grade check.',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'The ladder', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: String(item.stage), small: STAGE_NAME[item.stage].split(' ')[0] }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { stage: item.stage }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Virginia Department of Education: Mathematics Standards of Learning for Virginia Public Schools (August 2023)', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/mathematics' }
  ]
};
