// Figure slots: real-world pictures (AI-made, scene-setting only) that a
// course can ask for before they exist. A scene declares `figure: '<slot>'`;
// data/figures.json lists every slot with status wanted | delivered.
//
// - Delivered: the page shows assets/figures/800/<course>/<slot>.webp (320
//   for option thumbnails), always 4:3.
// - Wanted, scene has only `figure`: a neutral striped 4:3 placeholder that
//   says "picture coming" (never the slot title: that could be the answer).
// - Wanted, scene also has the course's own drawing keys: the course drawing
//   shows until the picture arrives ("upgrade slot").
// Standard and workflow: docs/FIGURES.md.

export const FIGURE_RATIO = 4 / 3;
export const FIGURE_SIZES = { master: [1200, 900], large: [800, 600], thumb: [320, 240] };

async function loadManifest() {
  try {
    if (typeof window === 'undefined') {
      const { readFile } = await import('node:fs/promises');
      return JSON.parse(await readFile(new URL('../data/figures.json', import.meta.url), 'utf8'));
    }
    const res = await fetch(new URL('../data/figures.json', import.meta.url));
    return res.ok ? await res.json() : [];
  } catch {
    return []; // no manifest: every slot is a placeholder, nothing breaks
  }
}

export const FIGURES = await loadManifest();
const BY_KEY = new Map(FIGURES.map((f) => [`${f.course}/${f.slot}`, f]));

export const figureEntry = (course, slot) => BY_KEY.get(`${course}/${slot}`) || null;
export const figureFile = (course, slot, thumb = false) => `assets/figures/${thumb ? 320 : 800}/${course}/${slot}.webp`;
export const isDelivered = (course, slot) => figureEntry(course, slot)?.status === 'delivered';

// Does this scene show the figure (picture or placeholder) instead of the
// course's own drawing?
export function showsFigure(course, scene) {
  if (!scene || !scene.figure) return false;
  if (isDelivered(course, scene.figure)) return true;
  return Object.keys(scene).every((k) => k === 'figure');
}

// The scene without its figure key, for the course's renderScene.
export function withoutFigure(scene) {
  if (!scene || !('figure' in scene)) return scene;
  const { figure, ...rest } = scene;
  return rest;
}

// HTML for a figure. `reveal` = intro card or after the answer: the alt text
// may describe the picture; on a question it stays generic (no leaks).
export function figureHtml(course, slot, { size = 280, thumb = false, reveal = false } = {}) {
  const w = Math.round(size), h = Math.round(size / FIGURE_RATIO);
  const f = figureEntry(course, slot);
  if (f?.status === 'delivered') {
    const alt = reveal && f.alt ? f.alt : 'Picture for this question';
    return `<img class="fig" src="${figureFile(course, slot, thumb)}" width="${w}" height="${h}" alt="${esc(alt)}" data-figure="${esc(slot)}" decoding="async">`;
  }
  return `<div class="fig fig-ph${thumb ? ' thumb' : ''}" role="img" aria-label="Picture coming soon" data-figure="${esc(slot)}" style="width:${w}px;height:${h}px"><span>picture coming</span></div>`;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
