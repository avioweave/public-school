// Course: Public Speaking Basics (packs/electives/courses/public-speaking-basics).
// Study aid only -- not a substitute for school, a diploma, the GED exam
// itself, or any required assessment.
//
// Flashcard/quiz style, like every other course in this repo except typing-
// basics (see that course's header for why typing is built differently).
//
// Warren County Public Schools has no standalone "Public Speaking" elective
// in its own published 2026-27 Program of Studies -- checked live
// (wcpsva.org/programofstudies), not assumed from memory. WCPS's own
// Theatre/Drama course descriptions (Exploratory Drama/Theatre I-III,
// grades 6-8, and Theatre I, grades 9-12) explicitly name "public speaking"
// as one of the skills taught there, alongside acting, improvisation and
// theatre history. That is the real, cited WCPS source behind this course's
// `ps-wcps-source` item; every other item is a general, uncontroversial
// public-speaking fundamental (structure, purposes, audience awareness,
// delivery), cross-checked against Virginia's Community Colleges' published
// CST 100 "Principles of Public Speaking" course description. See
// docs/SOURCES.md.
//
// It imports nothing, so it can be copied as-is into another pack.

export const ITEMS = [
  { id: 'ps-structure', label: 'The three-part speech structure',
    text: 'Almost every speech is built from three parts: an introduction that gets attention and previews the topic, a body that develops the main points, and a conclusion that summarizes and closes.',
    question: 'What are the three parts nearly every speech is built from?',
    options: ['Introduction, body, conclusion', 'Hook, joke, thank-you', 'Title, outline, bibliography', 'Opening, climax, cliffhanger'], correct: 0,
    detail: 'Introduction (preview), body (develop the points) and conclusion (summarize and close) -- the structure behind almost every public speaking course.' },

  { id: 'ps-purposes', label: 'The three classic speech purposes',
    text: 'A speech almost always has one main purpose: to inform (teach something new), to persuade (change a belief or action) or to entertain (amuse or celebrate).',
    question: 'A toast at a wedding is mainly which kind of speech?',
    options: ['Entertain (and celebrate)', 'Inform', 'Persuade', 'Debate'], correct: 0,
    detail: 'A wedding toast mainly entertains and celebrates; a classroom lecture mainly informs; a campaign speech mainly persuades.' },

  { id: 'ps-audience', label: 'Audience awareness',
    text: 'Before writing a speech, a speaker should ask what the audience already knows, what they care about, and why they are listening -- the same content lands very differently with experts versus newcomers.',
    question: 'Before writing a speech, what should a speaker think about first?',
    options: ['What the audience already knows and cares about', 'The longest words they can use', 'How to speak as fast as possible', 'Memorizing the dictionary definition of the topic'], correct: 0,
    detail: 'Adapting the content, vocabulary and examples to the actual audience is called audience awareness or audience analysis.' },

  { id: 'ps-organization', label: 'Organizational patterns',
    text: 'A speech\u2019s body can be organized several ways: chronological (in time order), topical (by category), spatial (by location) or problem-solution (a problem, then a fix).',
    question: 'A speech that walks through "first, next, then, finally" steps uses which organizational pattern?',
    options: ['Chronological', 'Spatial', 'Problem-solution', 'Alphabetical'], correct: 0,
    detail: 'Chronological order organizes points by time sequence; it fits a how-to or a history well.' },

  { id: 'ps-delivery-modes', label: 'Delivery modes',
    text: 'Speeches are delivered in different modes: impromptu (little to no preparation), extemporaneous (practiced from notes, not memorized word for word), manuscript (read word for word) and memorized.',
    question: 'A speech practiced from brief notes, not memorized or read word for word, is which delivery mode?',
    options: ['Extemporaneous', 'Impromptu', 'Manuscript', 'Memorized'], correct: 0,
    detail: 'Extemporaneous delivery is practiced and organized ahead of time but spoken freshly from notes, not read or memorized -- the mode most public speaking courses teach first.' },

  { id: 'ps-vocal', label: 'Vocal delivery: rate, volume, pitch, pauses',
    text: 'Vocal variety -- changing speaking rate, volume, pitch and using deliberate pauses -- keeps a speech from sounding flat and helps emphasize the most important points.',
    question: 'What is it called when a speaker varies rate, volume, pitch and pauses on purpose?',
    options: ['Vocal variety', 'Monotone delivery', 'Filibustering', 'Subvocalization'], correct: 0,
    detail: 'Vocal variety is the deliberate use of changing rate, volume, pitch and pauses; its opposite, a flat unchanging voice, is monotone delivery.' },

  { id: 'ps-nonverbal', label: 'Nonverbal delivery',
    text: 'Eye contact, posture, gestures and facial expression are nonverbal delivery: they carry meaning and confidence alongside the words themselves.',
    question: 'Which of these is part of a speaker\u2019s nonverbal delivery?',
    options: ['Eye contact and posture', 'The words in the outline', 'The citation format used', 'The room\u2019s wall color'], correct: 0,
    detail: 'Eye contact, posture, gestures and facial expression are nonverbal delivery -- they can support or undercut the spoken words.' },

  { id: 'ps-anxiety', label: 'Managing speech anxiety',
    text: 'Speech anxiety (sometimes called stage fright) is extremely common. Preparation and practice -- rehearsing out loud, knowing the material well, practicing in front of a friend or a mirror -- are the most consistently recommended ways to reduce it.',
    question: 'What is the most consistently recommended way to reduce speech anxiety?',
    options: ['Preparation and practice', 'Avoiding eye contact entirely', 'Speaking as quietly as possible', 'Memorizing a joke to open with, regardless of the audience'], correct: 0,
    detail: 'Being well prepared and practiced -- out loud, more than once -- is the single most consistently recommended way to reduce speech anxiety.' },

  { id: 'ps-visual-aids', label: 'Using visual aids well',
    text: 'A visual aid (a slide, a chart, an object) should support the spoken words, not replace them or repeat them word for word -- the speaker, not the slide, should be the main source of the message.',
    question: 'What is a visual aid\u2019s job in a speech?',
    options: ['Support the spoken words, not replace them', 'Contain every word the speaker will say', 'Be the main thing the audience looks at the whole time', 'Replace the need to practice the speech'], correct: 0,
    detail: 'A good visual aid supports the speaker\u2019s words (a chart, a photo, a short phrase) -- it is not a script read aloud or the main event.' },

  { id: 'ps-wcps-source', label: 'Where WCPS itself teaches public speaking',
    text: 'Warren County Public Schools has no standalone "Public Speaking" elective in its own published Program of Studies. Its Theatre/Drama course descriptions (grades 6-12) explicitly list "public speaking" as one of the skills taught there, alongside acting, improvisation and theatre history.',
    question: 'In Warren County Public Schools\u2019 own published Program of Studies, which course\u2019s description explicitly names "public speaking" as a skill it teaches?',
    options: ['Theatre / Drama', 'Public Speaking (a standalone elective)', 'Journalism', 'Fundamentals of Cybersecurity'], correct: 0,
    detail: 'WCPS does not offer a standalone Public Speaking course; its Theatre/Drama course descriptions (Exploratory Drama/Theatre I-III and Theatre I) are the real, published place "public speaking" is named.' }
];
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
    items: [item.id], label: item.label, topic: 'Public speaking',
    question: item.question, hint: 'Press 1-4.',
    scene: { kind: item.id }, answer: { type: 'choose', options },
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
// A plain speech-bubble badge: decorative only, no text on it (so it never leaks the answer).
function renderScene(container, scene, { size = 240, thumb = false } = {}) {
  container.innerHTML = '';
  if (!scene) return;
  const s = thumb ? Math.min(size, 110) : size;
  const svg = el('svg', { viewBox: '0 0 120 120', width: s, height: s, role: 'img', 'aria-label': 'A speech-bubble badge' });
  svg.append(el('path', { d: 'M20 25 h80 a8 8 0 0 1 8 8 v40 a8 8 0 0 1 -8 8 h-50 l-18 18 v-18 h-12 a8 8 0 0 1 -8 -8 v-40 a8 8 0 0 1 8 -8 z', fill: '#e8a33d' }));
  svg.append(el('circle', { cx: 42, cy: 53, r: 5, fill: '#1a1100' }));
  svg.append(el('circle', { cx: 60, cy: 53, r: 5, fill: '#1a1100' }));
  svg.append(el('circle', { cx: 78, cy: 53, r: 5, fill: '#1a1100' }));
  container.append(svg);
}

export default {
  id: 'public-speaking-basics',
  kind: 'visual',
  title: 'Public Speaking Basics',
  summary: 'Structure, audience awareness, organization, delivery, anxiety and visual aids -- the fundamentals behind most public-speaking courses, including where Warren County Public Schools itself names "public speaking" as a skill taught (its Theatre/Drama courses, not a standalone elective).',
  items: ITEMS,
  pools: { all: ITEMS.map((i) => i.id) },
  startSet: { all: 3 },
  levels: [{ id: 'all', title: 'Public speaking', pool: 'all', single: true, make: (ctx) => makePrompt(ctx.pick('all'), ctx.rng) }],
  autoLevel() { return this.levels[0]; },
  itemById: (id) => BY_ID.get(id) || null,
  gridLabel: (item) => ({ big: item.id.replace('ps-', '').slice(0, 2).toUpperCase(), small: item.label }),
  intro(itemId) {
    const item = BY_ID.get(itemId);
    return { title: item.label, text: item.text, scene: { kind: item.id }, answer: item.options[item.correct] };
  },
  renderScene,
  keysLine: 'Keys: 1-4 pick an answer \u00b7 ?: show the answer \u00b7 Esc: pause',
  sources: [
    { title: 'Warren County Public Schools, 2026-27 Program of Studies (Middle and High School): Theatre/Drama course descriptions naming "public speaking"', url: 'https://www.wcpsva.org/programofstudies' },
    { title: "Virginia's Community Colleges: CST 100 Principles of Public Speaking, published course description", url: 'https://courses-test.vccs.edu/courses/CST100-PrinciplesofPublicSpeaking/detail' }
  ]
};
