#!/usr/bin/env node
// Writes the <head> meta block of index.html (title, description, link
// preview tags) from the default pack's pack.json, so the topic text lives in
// the pack and link previews still work without JavaScript.
//   node scripts/pack-meta.mjs          rewrite index.html
//   node scripts/pack-meta.mjs --check  exit 1 when index.html is stale
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const START = '<!-- pack-meta:start (written from the default pack by node scripts/pack-meta.mjs; do not edit by hand) -->';
const END = '<!-- pack-meta:end -->';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function metaBlock(pack) {
  const m = pack.meta || {};
  const name = pack.title;
  const desc = pack.description || pack.tagline;
  const lines = [
    `<title>${esc(name)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${esc(name)}">`,
    `<meta property="og:title" content="${esc(name)}">`,
    `<meta property="og:description" content="${esc(desc)}">`
  ];
  if (m.url) lines.push(`<meta property="og:url" content="${esc(m.url)}">`);
  if (m.image) {
    lines.push(`<meta property="og:image" content="${esc(m.image)}">`);
    if (m.imageWidth) lines.push(`<meta property="og:image:width" content="${m.imageWidth}">`);
    if (m.imageHeight) lines.push(`<meta property="og:image:height" content="${m.imageHeight}">`);
    if (m.imageAlt) lines.push(`<meta property="og:image:alt" content="${esc(m.imageAlt)}">`);
  }
  lines.push(`<meta name="twitter:card" content="${m.image ? 'summary_large_image' : 'summary'}">`);
  lines.push(`<meta name="twitter:title" content="${esc(name)}">`);
  lines.push(`<meta name="twitter:description" content="${esc(desc)}">`);
  if (m.image) lines.push(`<meta name="twitter:image" content="${esc(m.image)}">`);
  return `${START}\n${lines.join('\n')}\n${END}`;
}

export function render(html, pack) {
  const i = html.indexOf(START), j = html.indexOf(END);
  if (i < 0 || j < 0) throw new Error('index.html has no pack-meta block');
  return html.slice(0, i) + metaBlock(pack) + html.slice(j + END.length);
}

export function defaultPack() {
  const reg = JSON.parse(readFileSync(new URL('packs/index.json', root), 'utf8'));
  return JSON.parse(readFileSync(new URL(reg.packs[reg.default], root), 'utf8'));
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const file = new URL('index.html', root);
  const html = readFileSync(file, 'utf8');
  const out = render(html, defaultPack());
  if (process.argv.includes('--check')) {
    if (out !== html) { console.error('index.html meta is stale: run node scripts/pack-meta.mjs'); process.exit(1); }
  } else writeFileSync(file, out);
}
