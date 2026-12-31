// The "no question answers itself" rule, shared by test/answer-leak.test.mjs
// (every course, level and prompt type, from the prompt data) and
// test/leak-browser.mjs (the same rule on the text the real page shows).
//
// Before answering, the heading, the question, the hint and (for picture
// options) the option captions must not contain the answer's label: the
// prompt's `text`, the right option's caption, or, for picture options, the
// item's name. The heading must not name the item either, unless the level
// holds only that item.

export const norm = (s) => String(s ?? '').toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Key ranges ("Press 1-4.") are key help, not content.
const keyHelp = (t) => String(t ?? '').replace(/\bPress \d(?:\s*(?:-|or)\s*\d)?\b/g, ' ');
// Whole-word match, so the answer "12" is not found in "121°".
export function has(text, needle, exact = false) {
  if (!needle) return false;
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${esc(exact ? String(needle) : norm(needle))}($|[^\\p{L}\\p{N}])`, 'u');
  return re.test(exact ? keyHelp(text).replace(/\s+/g, ' ') : norm(keyHelp(text)));
}
// Answers in capitals (TO, FROM, VFR) match only in capitals: "set to 060" is not "TO".
const caps = (s) => /^[A-Z0-9 /]+$/.test(s) && /[A-Z]/.test(s);
export const hasAnswer = (text, a) => (caps(String(a)) ? has(text, a, true) : has(text, a));
export const generic = (l) => /^(picture|map|option|choice) \d+$/i.test(String(l ?? '').trim());

export function optionsOf(p) {
  if (p.answer?.type === 'choose' && Array.isArray(p.answer.options)) return p.answer.options;
  if (p.answer?.type === 'keys' && Array.isArray(p.answer.choices)) return p.answer.choices.filter(Boolean);
  return [];
}

// The facts about a prompt the rule needs (plain data, so a page can send it).
export function promptInfo(course, p) {
  const item = course.itemById(p.items[0]) || {};
  const opts = optionsOf(p);
  const right = p.answer?.type === 'choose' ? opts[Number(p.solution)] : p.answer?.type === 'keys' ? opts.find((c) => c.id === p.solution) : null;
  const lv = course.levels.find((l) => l.id === p.level);
  return {
    text: p.text == null ? null : String(p.text),
    // An on-screen tool's answer is a placement, not a label (its text says what to do).
    placement: p.answer?.type === 'interactive' && typeof p.solution === 'object' && p.solution !== null,
    right: right ? String(right.label) : null,
    others: opts.filter((o) => o !== right).map((o) => String(o.label)),
    pictures: opts.length > 0 && opts.every((o) => o.scene),
    captions: opts.map((o) => String(o.label)),
    itemLabel: item.label || null,
    itemTitle: item.title || null,
    onlyItem: !!(lv && course.pools?.[lv.pool]?.length === 1)
  };
}

// What the page shows before the answer, as the prompt describes it.
export const promptView = (p, info) => ({ heading: p.topic ?? p.label, question: p.question, hint: p.hint, captions: info.pictures ? info.captions : [] });

export function leaksInView(info, view) {
  const answers = [...new Set([info.placement ? null : info.text, info.right].filter((x) => x != null && !generic(x)).map((x) => x.trim()))];
  // A picture answer has no caption of its own: its label is the item's name.
  const names = info.pictures ? [info.itemLabel, info.itemTitle].filter(Boolean) : [];
  const others = info.others.filter((o) => !generic(o));
  // A key legend ("1 for TO, 2 for FROM", "Enter for not turning") maps keys to
  // every option; it gives nothing away.
  const legend = (text) => (others.length > 0 && others.every((o) => hasAnswer(text, o))) || /(←|→|↑|↓|\bEnter for\b|\b\d for\b)/.test(text);
  const out = [];
  for (const a of [...answers, ...names, info.onlyItem ? null : info.itemLabel]) if (a && hasAnswer(view.heading, a)) out.push(`heading "${view.heading}" names "${a}"`);
  for (const [where, text] of [['question', view.question], ['hint', view.hint]]) {
    if (!text || legend(text)) continue;
    for (const a of answers) if (hasAnswer(text, a)) out.push(`${where} "${text}" contains "${a}"`);
    if (where === 'hint') for (const a of names) if (hasAnswer(text, a)) out.push(`hint "${text}" names "${a}"`);
  }
  for (const c of view.captions || []) for (const a of [...answers, ...names]) if (hasAnswer(c, a)) out.push(`option caption "${c}" contains "${a}"`);
  return [...new Set(out)];
}
