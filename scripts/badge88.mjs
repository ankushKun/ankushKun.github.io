// My 88x31 button, animated from my drawing (design/88x31-art.png) and saved as public/88x31.gif. Run
// `node scripts/badge88.mjs` after changing NAME or ROLES (needs ffmpeg). Light sweeps across my glasses every
// 6s and I blink 3.5s later, clouds drift behind my head, the things I do type out one by one in the sky, and
// my name sits big in the bottom right. Every text is centred in the sky it has room in.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const NAME = 'weeblet';
const ROLES = ['AI AGENTS', 'DEVTOOLS', '3DS', 'HOMEBREW', 'APPS', 'OLD WEB']; // 9 letters at most each
const ART = 'design/88x31-art.png';
const OUT = 'public/88x31.gif';

const W = 88, H = 31, FPS = 20, N = 360; // an 18s loop
const dir = mkdtempSync(join(tmpdir(), 'badge88-'));
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', ART, '-f', 'rawvideo', '-pix_fmt', 'rgba', join(dir, 'art.rgba')]);
const art = readFileSync(join(dir, 'art.rgba'));

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const get = (f, x, y) => { const i = (y * W + x) * 4; return [f[i], f[i + 1], f[i + 2]]; };
const set = (f, x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; f[i] = c[0]; f[i + 1] = c[1]; f[i + 2] = c[2]; f[i + 3] = 255; };
const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
const lum = ([r, g, b]) => (r + g + b) / 3;

// The name's font: bold, 2px strokes, rows 0-2 for ascenders and 3-9 for the x-height.
const ASC = ['##....', '##....', '##....'], LOW = ['......', '......', '......'];
const BIG = {
  a: [...LOW, '.####.', '....##', '.#####', '##..##', '##..##', '##..##', '.#####'],
  b: [...ASC, '#####.', '##..##', '##..##', '##..##', '##..##', '##..##', '#####.'],
  e: [...LOW, '.####.', '##..##', '##..##', '######', '##....', '##....', '.#####'],
  h: [...ASC, '#####.', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##'],
  k: [...ASC, '##..##', '##.##.', '####..', '###...', '####..', '##.##.', '##..##'],
  l: ['##.', '##.', '##.', '##.', '##.', '##.', '##.', '##.', '##.', '.##'],
  n: [...LOW, '#####.', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##'],
  s: [...LOW, '.#####', '##....', '##....', '.####.', '....##', '....##', '#####.'],
  t: ['.....', '.##..', '.##..', '#####', '.##..', '.##..', '.##..', '.##..', '.##..', '..###'],
  u: [...LOW, '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.#####'],
  w: ['........', '........', '........', '##....##', '##....##', '##....##', '##.##.##', '##.##.##', '########', '.##..##.'],
};
// The roles' font: condensed caps, 3px wide (M and W 5px, N 4px) and 7px tall, so E, S, G, B and R stay
// distinct at 1x.
const CAPS = {
  A: ['.#.', '#.#', '#.#', '###', '#.#', '#.#', '#.#'], B: ['##.', '#.#', '#.#', '##.', '#.#', '#.#', '##.'],
  D: ['##.', '#.#', '#.#', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '#..', '##.', '#..', '#..', '###'],
  G: ['.##', '#..', '#..', '#.#', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '#.#', '###', '#.#', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'], L: ['#..', '#..', '#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], N: ['#..#', '##.#', '##.#', '#.##', '#.##', '#..#', '#..#'],
  O: ['.#.', '#.#', '#.#', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '#.#', '##.', '#..', '#..', '#..'],
  R: ['##.', '#.#', '#.#', '##.', '#.#', '#.#', '#.#'], S: ['.##', '#..', '#..', '.#.', '..#', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '.#.'], V: ['#.#', '#.#', '#.#', '#.#', '#.#', '.#.', '.#.'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'], 3: ['##.', '..#', '..#', '.#.', '..#', '..#', '##.'],
  ' ': ['..', '..', '..', '..', '..', '..', '..'],
};
const CAPS_H = 7;

/** The pixels of `str` set in `font` from (x, top), the width it takes, and the x after it. */
function layout(font, str, x, top) {
  const px = [];
  let cx = x;
  for (const ch of str) {
    const g = font[ch];
    if (!g) throw new Error(`No glyph for "${ch}"`);
    g.forEach((row, gy) => [...row].forEach((p, gx) => p === '#' && px.push([cx + gx, top + gy])));
    cx += Math.max(...g.map((r) => r.length)) + 1;
  }
  return { px, width: cx - x - 1, end: cx };
}
/** `px` with a 1px ring around them. */
const grow = (px) => { const s = new Map(); for (const [a, b] of px) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) s.set(`${a + dx},${b + dy}`, [a + dx, b + dy]); return [...s.values()]; };

// The sky: on each row, everything right of the last non-sky pixel of me.
const isSky = (c) => c[0] + c[1] + c[2] > 600 && c[2] >= c[0] - 6;
const EDGE = Array.from({ length: H }, (_, y) => { let e = 0; for (let x = 0; x < 60; x++) if (!isSky(get(art, x, y))) e = x; return e + 1; });
// Repainted as a gradient with two clouds drifting left, a pixel every 3 frames, wrapping once a loop.
const SKY = Array.from({ length: H }, (_, y) => mix(hex('#e4f3fe'), hex('#a6d3f1'), y / 30));
const CLOUDS = [
  { x: 0, y: 3, shape: ['.....###.......', '...#######.....', '..###########..', '.#############.', '###############', '.#############.'] },
  { x: 55, y: 15, shape: ['...###....', '.#######..', '#########.', '##########', '.########.'] },
];
const SPAN = N / 3;
function sky(f, t) {
  for (let y = 0; y < H; y++) for (let x = EDGE[y]; x < W; x++) set(f, x, y, SKY[y]);
  for (const c of CLOUDS) {
    const cx = ((c.x - Math.floor(t / 3)) % SPAN + SPAN) % SPAN - c.shape[0].length + 8;
    c.shape.forEach((row, ry) => [...row].forEach((p, rx) => {
      const x = cx + rx, y = c.y + ry;
      if (p !== '#' || y >= H || x < 0 || x >= W || x < EDGE[y]) return;
      const top = ry === 0 || c.shape[ry - 1][rx] !== '#';
      set(f, x, y, ry === c.shape.length - 1 ? hex('#d3eaf9') : top ? hex('#ffffff') : hex('#f2f9fe'));
    }));
  }
}

// My glasses, traced row by row from the rims as [y, x0, x1] (the right lens runs down to row 14 with my head's
// tilt). The bangs over the tops of the lenses stay unlit.
const LENS_ROWS = [
  [0, 14, 25], [1, 14, 25], [2, 15, 25], [3, 15, 25], [4, 15, 25], [5, 15, 26], [6, 15, 26], [7, 15, 26],
  [8, 15, 25], [9, 15, 24], [10, 15, 23], [11, 15, 21],
  [0, 29, 38], [1, 29, 38], [2, 29, 39], [3, 29, 39], [4, 29, 39], [5, 29, 39], [6, 29, 39], [7, 29, 38],
  [8, 30, 38], [9, 30, 38], [10, 31, 38], [11, 31, 38], [12, 32, 38], [13, 33, 38], [14, 35, 37],
];
const LENS = LENS_ROWS.flatMap(([y, x0, x1]) => Array.from({ length: x1 - x0 + 1 }, (_, k) => [x0 + k, y]))
  .filter(([x, y]) => { const c = get(art, x, y); return !(y <= 2 && lum(c) < 60 && c[2] <= c[0] + 10); });
// The glint: a thick "/" streak with a thin one behind it, 2px a frame, from before the left lens to past the
// right one, so every lens pixel lights up once.
const SLOPE = 0.7, MAIN = 2.2, THIN = [-3.6, -2.6], STEP = 2;
const along = ([x, y]) => x + (y - 7) * SLOPE;
const G0 = Math.min(...LENS.map(along)) - MAIN, G1 = Math.max(...LENS.map(along)) - THIN[0];
const GLINT_FRAMES = Math.ceil((G1 - G0) / STEP) + 1;
function glint(f, step) {
  const pos = G0 + step * STEP;
  for (const p of LENS) {
    const d = along(p) - pos;
    const k = d >= 0 && d < MAIN ? 0.85 : d >= THIN[0] && d < THIN[1] ? 0.6 : 0;
    if (k) set(f, p[0], p[1], mix(get(f, p[0], p[1]), [255, 255, 255], k));
  }
}

// A blink: each eye column takes the skin just below the eye, a shade darker for the lid, then a lash curve.
const LASH = hex('#3a1f1a');
const EYES = [{ x0: 15, x1: 20, y0: 2, y1: 6 }, { x0: 31, x1: 36, y0: 2, y1: 7 }];
function blink(f, amount) {
  for (const e of EYES) {
    const lashY = amount >= 1 ? e.y1 - 1 : Math.round((e.y0 + e.y1) / 2);
    for (let x = e.x0; x <= e.x1; x++) {
      const below = get(art, x, e.y1 + 1), ly = lashY - (x === e.x0 || x === e.x1 ? 1 : 0);
      for (let y = e.y0; y < ly; y++) set(f, x, y, mix(below, [0, 0, 0], 0.08));
      set(f, x, ly, LASH);
      if (amount >= 1) for (let y = ly + 1; y <= e.y1; y++) set(f, x, y, below);
    }
  }
}

// Where text can go: the sky, a pixel clear of me and a pixel in from the button's edges.
const free = (x, y) => y >= 1 && y <= H - 2 && x <= W - 2 && x >= EDGE[y] + 1;
const mid = (vals) => Math.round((Math.min(...vals) + Math.max(...vals)) / 2);
const range = (n) => Array.from({ length: n }, (_, i) => i);

// The name: white, outlined, as big as fits. Only the low, wide sky has room, so it goes in the middle of the
// rows it fits in, then the middle of the columns there.
const nameShape = grow(layout(BIG, NAME, 0, 0).px);
const fitsName = (ox, oy) => nameShape.every(([a, b]) => free(a + ox, b + oy));
const nameRows = range(H).filter((oy) => range(W).some((ox) => fitsName(ox, oy)));
if (!nameRows.length) throw new Error(`"${NAME}" does not fit beside the drawing`);
const NY = mid(nameRows);
const NX = mid(range(W).filter((ox) => fitsName(ox, NY)));

// The roles: each word centred both ways in the open sky above the name, typed a letter a frame, held, then
// erased a letter a frame, with a blinking cursor. Each word gets 3s.
const SLOT = N / ROLES.length;
const nameTop = Math.min(...nameShape.map(([, b]) => b + NY));
const RY = Math.round((1 + (nameTop - 2) - (CAPS_H - 1)) / 2);
const RLEFT = Math.max(...range(CAPS_H).map((k) => EDGE[RY + k] + 1)), RRIGHT = W - 2;
const INK = hex('#14203d');
const roleX = (word) => {
  const w = layout(CAPS, word, 0, 0).width;
  if (w > RRIGHT - RLEFT + 1) throw new Error(`"${word}" is too wide for the sky above the name`);
  return RLEFT + Math.floor((RRIGHT - RLEFT + 1 - w) / 2);
};
function roles(f, t) {
  const word = ROLES[Math.floor(t / SLOT)], s = t % SLOT, rx = roleX(word);
  const typed = Math.min(word.length, s);
  const erased = Math.max(0, s - (SLOT - word.length - 2));
  const shown = word.slice(0, Math.max(0, typed - erased));
  const { px, end } = layout(CAPS, shown || ' ', rx, RY);
  if (shown) for (const [a, b] of px) set(f, a, b, INK);
  const typing = typed < word.length || erased > 0;
  const cx = shown ? end : rx;
  if ((typing || Math.floor(s / 6) % 2 === 0) && cx + 1 <= RRIGHT) for (let y = RY; y < RY + CAPS_H; y++) { set(f, cx, y, INK); set(f, cx + 1, y, INK); }
}

function frame(t) {
  const f = Buffer.from(art);
  sky(f, t);
  const g = t % 120;
  if (g < GLINT_FRAMES) glint(f, g);
  if (g >= 70 && g <= 73) blink(f, g === 70 || g === 73 ? 0.5 : 1);
  roles(f, t);
  const name = layout(BIG, NAME, NX, NY).px;
  for (const [a, b] of grow(name)) set(f, a, b, hex('#1c1424'));
  for (const [a, b] of name) set(f, a, b, hex('#ffffff'));
  return f;
}

writeFileSync(join(dir, 'frames.rgba'), Buffer.concat(range(N).map(frame)));
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', join(dir, 'frames.rgba'), '-filter_complex', '[0]split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none', '-loop', '0', OUT]);
rmSync(dir, { recursive: true, force: true });
console.log(`${OUT}: "${NAME}" at ${NX},${NY}, ${ROLES.length} roles, ${N} frames`);
