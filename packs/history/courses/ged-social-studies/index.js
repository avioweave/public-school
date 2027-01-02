// Course: GED Social Studies. Reuses high-school-tier items where the
// skill already overlaps (tagged with their GED Social Studies Practice/
// Content Topic code alongside their original VA SOL code) and adds
// GED-specific items testing Social Studies Practices the VA high-school
// bank doesn't already cover (reading a primary-source excerpt for an
// explicit detail, distinguishing fact from opinion, reading a data
// table/graph, identifying a cause-and-effect relationship, reading an
// author's point of view in a primary source, and two content-only items
// for Economics and Geography, domains the VA high-school sample doesn't
// touch at all).
//
// GED's own content split for the Social Studies test: approximately 50%
// Civics and Government, 20% U.S. History, 15% Economics, 15% Geography
// and the World, each item aligned to one Social Studies Practice
// (SSP.1-SSP.11) AND one Content Topic (CG.a-CG.f civics/government,
// USH.a-USH.h U.S. history, E.a-E.h economics, G.a-G.d geography).
// Reference codes fetched live from GED Testing Service's own "Assessment
// Guide for Educators: Social Studies" (current edition). See
// docs/SOURCES.md for the exact URL used and the date fetched.
//
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or Virginia's required homeschool annual assessment.
import { ITEMS as HIGH } from '../va-sol-high/index.js';

const highById = new Map(HIGH.map((i) => [i.id, i]));

// Reused high-school items, each mapped to the GED Social Studies Practice
// code (ssp) the skill exercises and the Content Topic code (topic) it
// covers.
const REUSED = [
  { id: 'hist-govt-foundations', ssp: 'SSP.2.a', topic: 'CG.a.1' },
  { id: 'hist-vus-explorers', ssp: 'SSP.2.b', topic: 'USH.e' },
  { id: 'hist-vus-littlebighorn', ssp: 'SSP.3.a', topic: 'USH.b.7' }
].map((r) => ({ ...highById.get(r.id), ssp: r.ssp, topic: r.topic, reused: true }));

// GED-specific items: Social Studies Practices and content domains the VA
// high-school sample above doesn't already cover (a primary-source detail,
// fact vs. opinion, reading a data table, cause and effect, an author's
// point of view, and economics/geography content the VA high-school bank
// has no items for at all).
const NEW = [
  { id: 'ged-ss-first-amendment', ssp: 'SSP.1.a', topic: 'CG.d.1', label: 'A detail explicitly stated in a primary source (SSP.1.a)',
    text: 'GED Social Studies (Social Studies Practice SSP.1.a) covers determining the details of what is explicitly stated in a primary source, here the First Amendment to the U.S. Constitution (Content Topic CG.d.1, the Bill of Rights).',
    question: 'The First Amendment reads in part: "Congress shall make no law... abridging the freedom of speech, or of the press; or the right of the people peaceably to assemble, and to petition the Government for a redress of grievances." Which of these rights is NOT explicitly named in this text?',
    options: ['The right to a speedy trial', 'Freedom of speech', 'Freedom of the press', 'The right to peaceably assemble'], correct: 0,
    detail: 'The First Amendment’s text names freedom of speech, freedom of the press, the right to assemble, and the right to petition; the right to a speedy trial is a Sixth Amendment guarantee, not stated in this text (GED SSP.1.a, CG.d.1).' },

  { id: 'ged-ss-fact-opinion', ssp: 'SSP.7.a', topic: 'USH.c.1', label: 'Distinguishing fact from opinion (SSP.7.a)',
    text: 'GED Social Studies (Social Studies Practice SSP.7.a) covers distinguishing among fact, opinion, and reasoned judgment, here about the Emancipation Proclamation (Content Topic USH.c.1, slavery, within the Civil War and Reconstruction topic).',
    question: 'Which of these two statements about the Emancipation Proclamation is a verifiable FACT rather than an opinion? 1) "Lincoln issued the Emancipation Proclamation on January 1, 1863." 2) "The Emancipation Proclamation was the most courageous act of Lincoln’s presidency."',
    options: ['Statement 1 only', 'Statement 2 only', 'Both are facts', 'Neither is a fact'], correct: 0,
    detail: 'Statement 1 states a verifiable date and event; statement 2 is a value judgment ("most courageous") that can’t be checked the same way (GED SSP.7.a, USH.c.1).' },

  { id: 'ged-ss-gdp-graph', ssp: 'SSP.10', topic: 'E.d.9', label: 'Reading a data table (SSP.10)',
    text: 'GED Social Studies (Social Studies Practice SSP.10) covers reading and interpreting graphs, charts and other data, here a table of annual GDP growth rates (Content Topic E.d.9, GDP).',
    question: 'A table of a country\u2019s real GDP growth lists one year at -2.8% and two other years with positive growth. What does a -2.8% GDP growth rate mean happened to the size of that country\u2019s economy that year?',
    options: ['It shrank (contracted)', 'It grew, but more slowly than usual', 'It grew rapidly', 'It stayed exactly the same size'], correct: 0,
    detail: 'A negative GDP growth rate means the economy produced less than the year before -- it contracted (GED SSP.10, E.d.9).' },

  { id: 'ged-ss-opportunity-cost', ssp: 'SSP.2.a', topic: 'E.c.5', label: 'Opportunity cost (E.c.5)',
    text: 'GED Social Studies (Content Topic E.c.5) covers opportunity cost, a fundamental economic concept (Social Studies Practice SSP.2.a, determining the central idea of an economic scenario).',
    question: 'A farmer’s field can grow corn or soybeans, but not both in the same season. If she plants corn, the value of the soybean crop she gives up is called her...',
    options: ['Opportunity cost', 'Comparative advantage', 'Market equilibrium', 'Fiscal policy'], correct: 0,
    detail: 'Opportunity cost is the value of the next-best alternative given up when a choice is made -- here, the soybeans not planted (GED E.c.5).' },

  { id: 'ged-ss-tariff-cause', ssp: 'SSP.3.a', topic: 'E.d.11', label: 'Cause and effect in economic policy (SSP.3.a)',
    text: 'GED Social Studies (Social Studies Practice SSP.3.a) covers identifying cause-and-effect relationships, here the 1930 Smoot-Hawley Tariff Act (Content Topic E.d.11, tariffs).',
    question: 'In 1930 the United States sharply raised tariffs on imported goods (the Smoot-Hawley Tariff Act). Trading partners responded with retaliatory tariffs of their own. What was a direct effect of this exchange?',
    options: ['International trade fell sharply, deepening the Great Depression', 'U.S. exports increased because tariffs only affect imports', 'Other countries lowered their own tariffs in response', 'Domestic prices for imported goods fell'], correct: 0,
    detail: 'Retaliatory tariffs shrank international trade on both sides, which is widely cited as having deepened the Great Depression (GED SSP.3.a, E.d.11).' },

  { id: 'ged-ss-mlk-pov', ssp: 'SSP.5.a', topic: 'USH.d.3', label: "An author's point of view in a primary source (SSP.5.a)",
    text: 'GED Social Studies (Social Studies Practice SSP.5.a) covers identifying aspects of a historical document that reveal an author’s point of view, here Martin Luther King Jr.’s "Letter from Birmingham Jail" (Content Topic USH.d.3, the Civil Rights Movement).',
    question: 'King wrote: "For years now I have heard the word ‘Wait!’ It rings in the ear of every Negro with piercing familiarity. This ‘Wait’ has almost always meant ‘Never.’" What point of view does this passage most clearly reveal?',
    options: ['Frustration that calls for gradual, delayed change have denied real progress', 'Satisfaction that civil rights progress was moving at a reasonable pace', 'Indifference to how long civil rights reforms might take', 'Confidence that "Wait" was a temporary, good-faith request'], correct: 0,
    detail: 'King frames "Wait" as a word that in practice has meant permanent denial, revealing his frustration with calls for gradualism (GED SSP.5.a, USH.d.3).' },

  { id: 'ged-ss-rust-belt', ssp: 'SSP.2.b', topic: 'G.c.1', label: 'Concepts of region and place (G.c.1)',
    text: 'GED Social Studies (Content Topic G.c.1) covers concepts of region and place (Social Studies Practice SSP.2.b, describing places and environments).',
    question: 'The "Rust Belt" is a term for a group of U.S. states historically tied together by declining heavy manufacturing and steel industries. This is an example of which geographic concept?',
    options: ['A region defined by shared economic and industrial characteristics', 'A region defined only by state political boundaries', 'A region defined by a shared river system', 'A region defined by identical population density'], correct: 0,
    detail: 'A region can be defined by a shared functional trait such as industrial history, not just by political borders -- the "Rust Belt" is a classic economic/industrial region (GED SSP.2.b, G.c.1).' },

  { id: 'ged-ss-checks-balances', ssp: 'SSP.2.a', topic: 'CG.b.6', label: 'Separation of powers (CG.b.6)',
    text: 'GED Social Studies (Content Topic CG.b.6) covers separation of powers, one of the principles behind American constitutional democracy (Social Studies Practice SSP.2.a, determining the central idea of a description of government structure).',
    question: 'The Constitution gives Congress the power to declare war, while the President commands the armed forces as commander-in-chief. Dividing authority over war-making this way between two branches is an example of which constitutional principle?',
    options: ['Separation of powers', 'Popular sovereignty', 'Federalism', 'Judicial review'], correct: 0,
    detail: 'Separation of powers divides governmental functions among branches so no single branch holds total authority -- here, war-making power is split between Congress and the President (GED CG.b.6).' }
];

export const ITEMS = [...REUSED, ...NEW];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const DOMAIN_COLOR = { CG: '#8a4a28', USH: '#b0431f', E: '#caa23a', G: '#2fd98a' };
const domainOf = (item) => {
  const d = item.topic.split('.')[0];
  return d === 'USH' ? 'USH' : d === 'CG' ? 'CG' : d === 'E' ? 'E' : 'G';
};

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
  const topicName = domain === 'CG' ? 'Civics and Government' : domain === 'USH' ? 'U.S. History' : domain === 'E' ? 'Economics' : 'Geography and the World';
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
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A GED Social Studies badge' });
  const color = DOMAIN_COLOR[scene.domain] || '#9aa7ad';
  svg.append(el('rect', { x: 20, y: 20, width: 80, height: 80, rx: 14, fill: '#1c0d04' }));
  svg.append(el('rect', { x: 36, y: 36, width: 48, height: 48, rx: 8, fill: color, transform: 'rotate(45 60 60)' }));
  container.append(svg);
}

export default {
  id: 'ged-social-studies',
  kind: 'visual',
  title: 'GED Social Studies',
  summary: 'Social Studies Practices (reading a primary-source detail, distinguishing fact from opinion, reading a data table, reasoning about cause and effect, reading an author’s point of view) paired with civics/government, U.S. history, economics and geography content, reusing high-school-tier items where the skill already overlaps.',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'GED Social Studies', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: domainOf(item), small: item.ssp }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { domain: domainOf(item) }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'GED Testing Service: Assessment Guide for Educators \u2014 Social Studies', url: 'https://ged.com/content/dam/websites/ged/resources/en/assessment-guide-for-educators-social-studies.pdf' },
    { title: 'Virginia Department of Education: History and Social Science Standards of Learning for Virginia Public Schools (approved April 20, 2023) \u2014 items reused from the high-school bank', url: 'https://www.doe.virginia.gov/teaching-learning-assessment/k-12-standards-instruction/history-and-social-science/standards-of-learning-1276' }
  ]
};
