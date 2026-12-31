// Dial: a round card the learner turns to a direction (0-359 degrees).
// Drag around the center, use the mouse wheel, or the arrow keys when it has
// focus (Shift = 10 degrees). The value is the bearing at the top index.
//
// Tool contract (every tool in src/tools/ follows it):
//   export default {
//     name, title,
//     pure: { ... },                         // optional math, unit tested without a DOM
//     mount(container, { value, size, options, onChange }) -> handle
//   }
//   handle = { get value(), set(v), key(key, shift) -> bool, focus(), onResult(result, prompt), destroy() }
//   key() lets the page forward arrow keys while the tool is on screen.

const wrap360 = (d) => ((Math.round(d) % 360) + 360) % 360;

/** Bearing (0 = up, clockwise) of a point relative to the center. */
export function bearingFrom(cx, cy, x, y) {
  return wrap360((Math.atan2(x - cx, cy - y) * 180) / Math.PI);
}

/** Smallest difference between two bearings, 0-180. */
export function bearingError(a, b) {
  return Math.abs(((a - b + 540) % 360) - 180);
}

function draw(ctx, size, value, options, answer = null) {
  const r = size / 2 - 6;
  const c = size / 2;
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(c, c);
  ctx.fillStyle = '#0c1015';
  ctx.beginPath(); ctx.arc(0, 0, r + 4, 0, Math.PI * 2); ctx.fill();
  // The card turns: the value sits under the fixed index at the top.
  ctx.rotate((-value * Math.PI) / 180);
  ctx.strokeStyle = '#a3b1bf';
  ctx.fillStyle = '#e6edf3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let d = 0; d < 360; d += 5) {
    const major = d % 30 === 0;
    ctx.lineWidth = major ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, -r + (major ? 12 : d % 10 === 0 ? 8 : 5));
    ctx.stroke();
    if (major) {
      const label = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[d] ?? String(d / 10);
      ctx.font = `${label.length === 1 && /[NESW]/.test(label) ? 700 : 500} ${Math.round(size / 15)}px system-ui, sans-serif`;
      ctx.fillText(label, 0, -r + 26);
    }
    ctx.rotate((5 * Math.PI) / 180);
  }
  ctx.restore();
  if (answer !== null) {
    // After a miss: a green mark on the card where the right setting is.
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(((answer - value) * Math.PI) / 180);
    ctx.fillStyle = '#3fb950';
    ctx.beginPath(); ctx.moveTo(0, -r + 2); ctx.lineTo(-9, -r + 18); ctx.lineTo(9, -r + 18); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Fixed index at the top and the value in the middle.
  ctx.fillStyle = options.color || '#e3b341';
  ctx.beginPath();
  ctx.moveTo(c, 2); ctx.lineTo(c - 8, 16); ctx.lineTo(c + 8, 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e6edf3';
  ctx.font = `600 ${Math.round(size / 9)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(value).padStart(3, '0') + '°', c, c);
}

export default {
  name: 'dial',
  title: 'Turn the dial',
  pure: { bearingFrom, bearingError, wrap360 },
  mount(container, { value = 0, size = 240, options = {}, onChange } = {}) {
    let v = wrap360(value);
    const canvas = document.createElement('canvas');
    const dpr = globalThis.devicePixelRatio || 1;
    canvas.width = size * dpr; canvas.height = size * dpr;
    canvas.style.width = size + 'px'; canvas.style.height = size + 'px';
    canvas.className = 'tool tool-dial';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'slider');
    canvas.setAttribute('aria-label', options.label || 'Dial: drag or use the arrow keys');
    canvas.setAttribute('aria-valuemin', '0');
    canvas.setAttribute('aria-valuemax', '359');
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    container.append(canvas);
    let grab = null; // bearing under the pointer when the drag started, and the value then
    let answer = null; // the right setting, shown after a miss (onResult)
    const paint = () => {
      draw(ctx, size, v, options, answer);
      canvas.setAttribute('aria-valuenow', String(v));
      canvas.dataset.value = String(v);
    };
    const set = (nv, fire = true) => {
      v = wrap360(nv);
      paint();
      if (fire) onChange?.(v);
    };
    const at = (e) => {
      const r = canvas.getBoundingClientRect();
      return bearingFrom(r.left + r.width / 2, r.top + r.height / 2, e.clientX, e.clientY);
    };
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture?.(e.pointerId);
      grab = { start: at(e), value: v };
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!grab) return;
      // Dragging the card clockwise moves smaller numbers under the index.
      set(grab.value - (at(e) - grab.start));
    });
    const end = () => { grab = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); set(v + (e.deltaY > 0 ? 1 : -1) * (e.shiftKey ? 10 : 1)); }, { passive: false });
    const handle = {
      get value() { return v; },
      set: (nv) => set(nv, false),
      key(key, shift = false) {
        const step = shift ? 10 : 1;
        if (key === 'ArrowRight' || key === 'ArrowUp') { set(v + step); return true; }
        if (key === 'ArrowLeft' || key === 'ArrowDown') { set(v - step); return true; }
        return false;
      },
      focus: () => canvas.focus(),
      // The page calls this after it checks the answer. On a miss, mark where the right setting is.
      onResult(result, prompt) {
        if (result.correct || prompt?.solution === undefined) return;
        answer = wrap360(Number(prompt.solution));
        canvas.dataset.answer = String(answer);
        paint();
      },
      destroy: () => canvas.remove()
    };
    canvas.addEventListener('keydown', (e) => {
      if (handle.key(e.key, e.shiftKey)) { e.preventDefault(); e.stopPropagation(); }
    });
    paint();
    return handle;
  }
};
