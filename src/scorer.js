// Turns whatever the learner typed or said into a list of tokens, then lines
// it up against the expected tokens and reports each one.

const ALIASES = {
  alfa: 'alfa', alpha: 'alfa', al: null,
  bravo: 'bravo', charlie: 'charlie', charly: 'charlie', delta: 'delta', echo: 'echo',
  foxtrot: 'foxtrot', fox: null, golf: 'golf', hotel: 'hotel', india: 'india',
  juliett: 'juliett', juliet: 'juliett', julie: null, kilo: 'kilo', keelo: 'kilo', lima: 'lima', leema: 'lima',
  mike: 'mike', november: 'november', oscar: 'oscar', papa: 'papa', quebec: 'quebec', kebec: 'quebec',
  romeo: 'romeo', sierra: 'sierra', tango: 'tango', uniform: 'uniform', victor: 'victor',
  whiskey: 'whiskey', whisky: 'whiskey', xray: 'xray', 'x-ray': 'xray', exray: 'xray',
  yankee: 'yankee', zulu: 'zulu',
  zero: '0', oh: null, one: '1', wun: '1', won: '1', two: '2', too: '2', to: null, three: '3', tree: '3',
  four: '4', fower: '4', fower_: '4', for: null, five: '5', fife: '5', six: '6', seven: '7', eight: '8', ait: '8',
  nine: '9', niner: '9',
  decimal: 'decimal', point: 'decimal', dot: 'decimal', thousand: 'thousand', tousand: 'thousand',
  hundred: 'hundred', heading: 'heading', squawk: 'squawk', flight: 'flight', level: 'level', fl: null
};

// Spoken path only. Speech recognizers return dictionary words, never the
// radio forms, so "fower" arrives as "for", "flower" or "power". Each group
// lists what the recognizer writes when someone says the token, plus the
// radio and plain words themselves. Typed answers never use this table, so
// a typed "for" is still ignored. Multi-word entries match whole phrases.
export const SPOKEN_SOUNDALIKES = {
  // "fower" is heard as for/fore, or as flower/power/tower; "four" is the plain word.
  4: ['fower', 'four', 'for', 'fore', 'flower', 'power', 'tower'],
  // "tree" is heard as free or tea; "three" is the plain word.
  3: ['tree', 'three', 'free', 'tea'],
  // "fife" is heard as fight, fifth or life; "five" is the plain word.
  5: ['fife', 'five', 'fight', 'fifth', 'life'],
  // "niner" is heard as nina, minor or liner; "nine" is the plain word.
  9: ['niner', 'nine', 'nina', 'minor', 'liner'],
  // "wun" is heard as won; "one" is the plain word.
  1: ['wun', 'won', 'one'],
  // "ait" is heard as ate; "eight" is the plain word.
  8: ['ait', 'ate', 'eight'],
  // "two" is heard as to or too.
  2: ['two', 'to', 'too'],
  // "zero" is often said (and written back) as "oh".
  0: ['zero', 'oh'],
  // Letters: common spellings and mishearings of the radio words.
  alfa: ['alfa', 'alpha'],            // ALFA is written "alpha" by recognizers
  charlie: ['charlie', 'charly'],
  golf: ['golf', 'gulf'],             // golf heard as gulf
  juliett: ['juliett', 'juliet'],     // JULIETT is written "juliet"
  kilo: ['kilo', 'keylo', 'keelo'],   // KEY-loh spelled as heard
  mike: ['mike', 'mic'],              // mike written as mic
  papa: ['papa', 'pop a'],            // pa-PAH split into "pop a"
  quebec: ['quebec', 'kebeck', 'kebec', 'kay beck'], // keh-BECK spelled as heard
  whiskey: ['whiskey', 'whisky'],
  xray: ['xray', 'x ray', 'x-ray', 'exray']
};

const SPOKEN_WORDS = new Map();
const SPOKEN_PHRASES = [];
for (const [token, words] of Object.entries(SPOKEN_SOUNDALIKES)) {
  for (const w of words) {
    if (/[\s-]/.test(w)) SPOKEN_PHRASES.push([w.split(/[\s-]+/), token]);
    else SPOKEN_WORDS.set(w, token);
  }
}
SPOKEN_PHRASES.sort((a, b) => b[0].length - a[0].length);

const LETTER_TOKENS = {
  A: 'alfa', B: 'bravo', C: 'charlie', D: 'delta', E: 'echo', F: 'foxtrot', G: 'golf', H: 'hotel', I: 'india',
  J: 'juliett', K: 'kilo', L: 'lima', M: 'mike', N: 'november', O: 'oscar', P: 'papa', Q: 'quebec', R: 'romeo',
  S: 'sierra', T: 'tango', U: 'uniform', V: 'victor', W: 'whiskey', X: 'xray', Y: 'yankee', Z: 'zulu'
};

// Speech recognizers sometimes return number words for whole numbers.
const NUMBER_WORDS = {
  ten: '10', eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15', sixteen: '16',
  seventeen: '17', eighteen: '18', nineteen: '19', twenty: '20', thirty: '30', forty: '40', fifty: '50',
  sixty: '60', seventy: '70', eighty: '80', ninety: '90'
};

function charsToTokens(text) {
  const out = [];
  for (const ch of text) {
    if (/[0-9]/.test(ch)) out.push(ch);
    else if (/[A-Za-z]/.test(ch)) out.push(LETTER_TOKENS[ch.toUpperCase()]);
    else if (ch === '.') out.push('decimal');
  }
  return out;
}

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

// A small typo in a spelled word ("bravoo", "sierrra") still counts.
// One edit for words of 4-6 letters, two for longer words.
function closestWord(word) {
  let best = null, bestD = Infinity, tie = false;
  for (const [alias, tok] of Object.entries(ALIASES)) {
    if (!tok || alias.length < 4) continue;
    const dd = distance(word, alias);
    if (dd < bestD) { best = tok; bestD = dd; tie = false; } else if (dd === bestD && tok !== best) tie = true;
  }
  const limit = word.length >= 7 ? 2 : 1;
  return bestD <= limit && !tie ? best : null;
}

/**
 * normalize("N123AB") -> ['november','1','2','3','alfa','bravo']
 * normalize("november one two tree alpha bravo") -> same
 * Returns {tokens, words, heard}: words=true when the answer used spelled
 * words. With {spoken: true} (speech recognition) sound-alike words count
 * (SPOKEN_SOUNDALIKES) and digit runs are split ("42" -> 4 2, "9er" -> 9);
 * heard lists [{word, tokens}] so the page can show what counted.
 */
export function normalize(input, { spoken = false } = {}) {
  const text = String(input || '')
    .toLowerCase()
    .replace(/(\d),(\d{3})/g, '$1$2')       // 12,500 -> 12500
    .replace(/[‐-―]/g, '-');
  const parts = (spoken ? text : text.replace(/x-ray/g, 'xray'))
    .split(spoken ? /[\s,;:!?/-]+/ : /[\s,;:!?/]+|-(?![a-z])/).filter(Boolean);
  const tokens = [];
  const heard = [];
  let words = false;
  const clean = (raw) => raw.replace(/^[^a-z0-9.]+|[^a-z0-9.]+$/g, '');
  const cleaned = parts.map(clean).filter(Boolean);
  for (let k = 0; k < cleaned.length; k++) {
    const raw = cleaned[k];
    const start = tokens.length;
    let word = raw;
    const bare = raw.replace(/\.+$/, '');
    const add = (...ts) => { tokens.push(...ts); };
    if (spoken) {
      const phrase = SPOKEN_PHRASES.find(([ws]) => ws.every((w, i) => (cleaned[k + i] || '').replace(/\.+$/, '') === w));
      if (phrase) {
        add(phrase[1]);
        words = true;
        word = cleaned.slice(k, k + phrase[0].length).join(' ');
        k += phrase[0].length - 1;
      } else if (SPOKEN_WORDS.has(bare)) {
        add(SPOKEN_WORDS.get(bare));
        words = true;
      } else if (/^\d+(st|nd|rd|th|er|ers|s)$/.test(bare)) {
        add(...charsToTokens(bare.replace(/\D+$/, '')));     // "9er" -> 9, "5th" -> 5
      } else if (/^\d+$/.test(bare)) {
        add(...charsToTokens(bare));                         // "42" -> 4 2
      }
      if (tokens.length > start) {
        heard.push({ word, tokens: tokens.slice(start) });
        continue;
      }
    }
    if (Object.hasOwn(ALIASES, bare)) {
      if (ALIASES[bare]) {
        add(ALIASES[bare]);
        words = true;
      }
    } else if (Object.hasOwn(NUMBER_WORDS, bare)) {
      add(...charsToTokens(NUMBER_WORDS[bare]));
      words = true;
    } else if (/^fl\d+$/.test(bare)) {
      add('flight', 'level', ...charsToTokens(bare.slice(2)));
    } else {
      const near = /^[a-z]{4,}$/.test(bare) ? closestWord(bare) : null;
      if (near) {
        add(near);
        words = true;
      } else {
        add(...charsToTokens(raw.endsWith('.') ? bare : raw));
      }
    }
    if (tokens.length > start) heard.push({ word, tokens: tokens.slice(start) });
  }
  return { tokens, words, heard };
}

// Edit-distance alignment. Returns one row per position:
// {status:'ok'|'wrong'|'missing'|'extra', expected, got}
export function align(expected, got) {
  const n = expected.length, m = got.length;
  const d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) d[i][0] = i;
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const sub = d[i - 1][j - 1] + (expected[i - 1] === got[j - 1] ? 0 : 1);
      d[i][j] = Math.min(sub, d[i - 1][j] + 1, d[i][j - 1] + 1);
    }
  }
  const rows = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (expected[i - 1] === got[j - 1] ? 0 : 1)) {
      rows.push({ status: expected[i - 1] === got[j - 1] ? 'ok' : 'wrong', expected: expected[i - 1], got: got[j - 1] });
      i--; j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      rows.push({ status: 'missing', expected: expected[i - 1], got: null });
      i--;
    } else {
      rows.push({ status: 'extra', expected: null, got: got[j - 1] });
      j--;
    }
  }
  return rows.reverse();
}

const OPTIONAL_PREFIXES = [['heading'], ['squawk'], ['flight', 'level']];

/**
 * score(prompt, input, {requireWords, spoken}) ->
 *   {correct, rows, tokens, heard, accuracy, wrongTokens}
 * spoken: true for speech recognition transcripts (see normalize).
 * prompt.tokens is the expected spoken sequence; prompt.alternatives holds
 * other sequences that also count. Prefix words such as "heading" may be
 * left out.
 */
export function score(prompt, input, { requireWords = false, spoken = false } = {}) {
  const { tokens, words, heard } = normalize(input, { spoken });
  const candidates = [prompt.tokens, ...(prompt.alternatives || [])];
  const withoutPrefix = [];
  for (const c of candidates) {
    for (const p of OPTIONAL_PREFIXES) {
      if (p.every((t, k) => c[k] === t)) withoutPrefix.push(c.slice(p.length));
    }
  }
  const all = [...candidates, ...withoutPrefix];
  const same = (a, b) => a.length === b.length && a.every((t, k) => t === b[k]);
  let correct = all.some((c) => same(c, tokens));
  const wordsMissing = requireWords && !words && tokens.length > 0;
  if (wordsMissing) correct = false;
  // Feedback against the closest candidate.
  let best = null;
  for (const c of all) {
    const rows = align(c, tokens);
    const errors = rows.filter((r) => r.status !== 'ok').length;
    if (!best || errors < best.errors) best = { rows, errors, expected: c };
  }
  const okCount = best.rows.filter((r) => r.status === 'ok').length;
  const expectedLen = best.expected.length || 1;
  const wrongTokens = best.rows.filter((r) => r.status === 'wrong' || r.status === 'missing').map((r) => r.expected);
  return {
    correct,
    rows: best.rows,
    tokens,
    heard,
    accuracy: correct ? 1 : okCount / Math.max(expectedLen, tokens.length || 1),
    wrongTokens,
    wordsMissing
  };
}
