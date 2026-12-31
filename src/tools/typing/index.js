// Typing: a continuous-keystroke tool. Unlike every other tool/answer mode
// in this engine (one key press, one choice, one typed-and-Enter guess),
// this tool scores a WHOLE passage as the learner types it in real time:
// every keystroke is compared against the target passage the moment it
// happens, and the tool reports live words-per-minute and accuracy, not a
// single right/wrong flag. A course's `check()` decides how good is good
// enough (its own accuracy threshold); this tool only measures and shows.
//
// Tool contract (src/tools/index.js / docs/COURSE-API.md):
//   mount(container, { value, size, options, onChange }) -> handle
//   handle = { get value(), set(v), key(key, shift), focus(), onResult(result, prompt), destroy() }
//
// options.passage: the text to type (required).
// value reported through onChange and .value: { typed, total, correctChars,
//   errors, accuracy, wpm, done }.

/** Words-per-minute from correctly-typed characters and elapsed time (ms). A "word" is 5 characters, the standard typing-test convention. */
export function computeWpm(correctChars, elapsedMs) {
  if (elapsedMs <= 0 || correctChars <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return minutes > 0 ? (correctChars / 5) / minutes : 0;
}

/** Percent of typed characters that matched the passage at their position. */
export function computeAccuracy(correctChars, totalTyped) {
  if (totalTyped <= 0) return 100;
  return Math.max(0, Math.min(100, (correctChars / totalTyped) * 100));
}

export default {
  name: 'typing',
  title: 'Type the passage',
  pure: { computeWpm, computeAccuracy },
  mount(container, { size = 260, options = {}, onChange } = {}) {
    const passage = String(options.passage || '');
    const wrap = document.createElement('div');
    wrap.className = 'tool tool-typing';
    // Fit the width the page already budgets for a scene/tool (the same
    // auto-sized grid column every other course's picture uses), so a long
    // passage wraps onto a few lines instead of squeezing the question text
    // in the next column down to nothing.
    wrap.style.width = Math.max(size, 220) + 'px';

    const display = document.createElement('div');
    display.className = 'typing-passage';
    display.setAttribute('role', 'img');
    display.setAttribute('aria-label', 'The passage to type, shown character by character');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'typing-input';
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', 'Type the passage shown above, then press Enter when done');

    const stats = document.createElement('div');
    stats.className = 'typing-stats';

    wrap.append(display, input, stats);
    container.append(wrap);

    let startedAt = 0;
    let finishedAt = 0;
    let current = { typed: '', total: passage.length, correctChars: 0, errors: 0, accuracy: 100, wpm: 0, done: passage.length === 0 };

    function paintPassage(typed) {
      display.innerHTML = '';
      for (let i = 0; i < passage.length; i++) {
        const span = document.createElement('span');
        span.textContent = passage[i];
        if (i < typed.length) span.className = typed[i] === passage[i] ? 'ok' : 'bad';
        else if (i === typed.length) span.className = 'cur';
        display.append(span);
      }
    }

    function paintStats(v) {
      stats.textContent = `${Math.round(v.wpm)} WPM \u00b7 ${Math.round(v.accuracy)}% accuracy${v.done ? ' \u00b7 done -- press Enter' : ''}`;
    }

    function recompute(typed) {
      if (!startedAt && typed.length) startedAt = performance.now();
      let correctChars = 0;
      for (let i = 0; i < typed.length && i < passage.length; i++) if (typed[i] === passage[i]) correctChars++;
      const errors = typed.length - correctChars;
      const done = typed.length >= passage.length && passage.length > 0;
      if (done && !finishedAt) finishedAt = performance.now();
      const now = done ? finishedAt : performance.now();
      const elapsed = now - (startedAt || now);
      current = { typed, total: passage.length, correctChars, errors, accuracy: computeAccuracy(correctChars, typed.length), wpm: computeWpm(correctChars, elapsed), done };
      paintPassage(typed);
      paintStats(current);
      onChange?.(current);
    }

    input.addEventListener('input', () => {
      // A few extra keystrokes past the passage length still count as errors
      // (the learner kept typing after finishing); the box never grows past that.
      recompute(input.value.slice(0, passage.length + 20));
    });
    // Enter normally bubbles to the page as a generic key, but an <input>
    // focused in the tool area is never routed by the global key handler
    // (see src/keys.js: any key inside an input/select/textarea is left to
    // the browser). Click Check for the learner once the passage is done.
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && current.done) {
        e.preventDefault();
        document.getElementById('tool-check')?.click();
      }
    });

    paintPassage('');
    paintStats(current);

    return {
      get value() { return current; },
      set() { /* not settable from outside: it tracks real keystrokes */ },
      key() { return false; }, // arrow keys are not part of this tool's contract
      focus: () => input.focus(),
      onResult(result) {
        display.classList.toggle('typing-miss', !result.correct);
      },
      destroy: () => wrap.remove()
    };
  }
};
