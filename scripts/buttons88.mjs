// 88x31 buttons for my projects, each in its project's own look, drawn pixel by pixel at their real size and
// saved as looping GIFs in public/88x31/<name>.gif. Run `node scripts/buttons88.mjs` after changing one (needs
// ffmpeg for the GIFs). Construct: its two mascots, blue and purple with headphones, blinking beside the name
// on its cream page. NepoNet: its stepped logo and name on its navy dot grid, over a chain from you to them
// through a mutual, the dashes running along it.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { png } from './lib/png.mjs';
import { PIXEL } from '../src/icons/pixel.ts';

const W = 88;
const H = 31;
const OUT = 'public/88x31';

// A small pixel font: 7px capitals, 5px lowercase, rows from the cap line (0) to the baseline (6) and two
// below it for descenders. Bold draws each glyph twice, a pixel apart.
const FONT = {
  C: ['.###', '#...', '#...', '#...', '#...', '#...', '.###'],
  N: ['#..#', '##.#', '##.#', '#.##', '#.##', '#..#', '#..#'],
  a: ['....', '....', '.##.', '...#', '.###', '#..#', '.###'],
  c: ['....', '....', '.###', '#...', '#...', '#...', '.###'],
  e: ['....', '....', '.##.', '#..#', '####', '#...', '.###'],
  m: ['.....', '.....', '####.', '#.#.#', '#.#.#', '#.#.#', '#.#.#'],
  n: ['....', '....', '###.', '#..#', '#..#', '#..#', '#..#'],
  o: ['....', '....', '.##.', '#..#', '#..#', '#..#', '.##.'],
  p: ['....', '....', '###.', '#..#', '#..#', '#..#', '###.', '#...', '#...'],
  r: ['...', '...', '#.#', '##.', '#..', '#..', '#..'],
  s: ['....', '....', '.###', '#...', '.##.', '...#', '###.'],
  t: ['...', '.#.', '###', '.#.', '.#.', '.#.', '..#'],
  u: ['....', '....', '#..#', '#..#', '#..#', '#..#', '.###'],
};
/** Bold glyphs drawn by hand, where doubling the thin one would close it up. */
const BOLD = {
  N: ['##...##', '###..##', '####.##', '##.####', '##..###', '##...##', '##...##'],
};

/** A blank button: every pixel `bg(x, y)`, with a 1px border. */
function canvas(bg, border) {
  return Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? border : bg(x, y))));
}

const put = (c, x, y, hex) => {
  if (hex && x > 0 && y > 0 && x < W - 1 && y < H - 1) c[y][x] = hex;
};

/** Writes `str` with its cap line at `top`; returns the x after it. */
function text(c, str, x, top, hex, bold = false) {
  for (const ch of str) {
    const own = bold && BOLD[ch];
    const g = own || FONT[ch];
    if (!g) throw new Error(`No glyph for "${ch}"`);
    const thick = bold && !own ? 1 : 0;
    g.forEach((row, gy) => [...row].forEach((p, gx) => p === '#' && [0, thick].forEach((dx) => put(c, x + gx + dx, top + gy, hex))));
    x += Math.max(...g.map((r) => r.length)) + thick + 1;
  }
  return x;
}

/** Draws pixel art rows at (x, y), each character's color from `colors`; '.' and unknown are clear. */
function sprite(c, rows, colors, x, y) {
  rows.forEach((row, sy) => [...row].forEach((ch, sx) => put(c, x + sx, y + sy, colors[ch])));
}

const hex = (r, g, b) => [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => hex(...rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
/** A 2x2 ordered dither threshold, so stepped gradients blend like pixel art. */
const bayer = (x, y) => [0, 2, 3, 1][(y % 2) * 2 + (x % 2)] / 4;

// Construct ----------------------------------------------------------------------------------------

const MASCOT = PIXEL.construct.art;
/** The mascot with its eyes shut: each eye a line across its middle. */
const BLINK = MASCOT.map((row, y) => (y >= 6 && y <= 9 && y !== 8 ? row.replace(/[Ew]/g, 'B') : row.replace(/w/g, 'E')));
const BLUE = PIXEL.construct.colors;
const PURPLE = { O: '4b2a85', o: '361d63', L: 'efe6ff', B: 'bba3f5', D: '8e70dc', E: '2a1650', w: '6b4fb0' };
// Over-ear headphones, on the purple one: the band over its head and a cup over each side.
const PHONES = [
  '...##########...',
  '..#..........#..',
  '.#............#.',
  '#..............#',
  '#..............#',
  '#..............#',
  '#..............#',
  '##............##',
  'HH............HH',
  'HH............HH',
  'HH............HH',
  '##............##',
];
const PHONE_COLORS = { '#': '2c2c38', H: '55556a' };

function construct(blink) {
  const CREAM = 'f8f5ee';
  const GLOW = 'e4ecf6';
  // A soft blue glow behind the two of them, dithered out at its edge.
  const c = canvas((x, y) => {
    const d = Math.hypot((x - 17) / 19, (y - 18) / 14);
    return d < 0.75 ? GLOW : d < 1 && bayer(x, y) < 1 - (d - 0.75) * 4 ? GLOW : CREAM;
  }, 'd6cfbf');
  const art = blink ? BLINK : MASCOT;
  sprite(c, art, PURPLE, 2, 10);
  sprite(c, PHONES, PHONE_COLORS, 2, 7);
  sprite(c, art, BLUE, 15, 12);
  text(c, 'Construct', 33, 8, '111110', true);
  text(c, 'Computer', 33, 18, '8b8a84');
  return c;
}

// NepoNet ------------------------------------------------------------------------------------------

// Its logo: a line stepping down from a round start to a round end, cyan into green.
const LOGO = [
  '.##.........',
  '####........',
  '####........',
  '.######.....',
  '.....##.....',
  '.....######.',
  '.........##.',
  '.........###',
  '........####',
  '........####',
  '.........##.',
];
const NODE = ['.###.', '#####', '#####', '#####', '.###.'];

function neponet(step) {
  const [CYAN, GREEN] = ['61d0ff', '02fd6b'];
  // Navy, darker on the left, in four dithered steps, with a faint cyan dot every 4 pixels.
  const NAVY = ['0c1a29', '0f2234', '122b43', '143352'];
  const c = canvas((x, y) => {
    const t = (x / W) * 3;
    const base = NAVY[Math.min(3, Math.floor(t) + (bayer(x, y) < t % 1 ? 1 : 0))];
    return x % 4 === 2 && y % 4 === 2 ? mix(base, CYAN, 0.18) : base;
  }, '1f4566');
  LOGO.forEach((row, y) => [...row].forEach((ch, x) => ch === '#' && put(c, 5 + x, 5 + y, mix(CYAN, GREEN, (x + y) / 20))));
  text(c, 'NepoNet', 20, 7, 'ffffff', true);
  // You, a mutual, them: dashes running from one to the next, cyan into green.
  const Y = 22;
  const nodes = [5, 41, 77];
  sprite(c, NODE, { '#': 'ffffff' }, nodes[0], Y - 2);
  sprite(c, NODE, { '#': CYAN }, nodes[1], Y - 2);
  sprite(c, NODE, { '#': GREEN }, nodes[2], Y - 2);
  put(c, nodes[1] + 2, Y, '0c1a29');
  for (let x = nodes[0] + 7; x < nodes[2] - 1; x++) {
    if (x > nodes[1] - 2 && x < nodes[1] + 7) continue;
    if ((x - step + 50) % 5 < 3) put(c, x, Y, mix(CYAN, GREEN, (x - nodes[0]) / (nodes[2] - nodes[0])));
  }
  return c;
}

// Output -------------------------------------------------------------------------------------------

/** GIF frame delays are in hundredths of a second, so the frames run at a steady 10 a second and a longer hold
    repeats one: each [cells, tenths of a second]. */
function gif(name, frames) {
  const dir = mkdtempSync(join(tmpdir(), 'b88-'));
  let n = 0;
  for (const [cells, tenths] of frames) {
    const file = png(cells);
    for (let i = 0; i < tenths; i++) writeFileSync(join(dir, `${String(n++).padStart(4, '0')}.png`), file);
  }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '10', '-i', join(dir, '%04d.png'), '-filter_complex', '[0:v]split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none', '-loop', '0', `${OUT}/${name}.gif`]);
  rmSync(dir, { recursive: true });
  console.log(`${OUT}/${name}.gif`);
}

mkdirSync(OUT, { recursive: true });
// A slow double blink.
gif('construct', [
  [construct(false), 26],
  [construct(true), 1],
  [construct(false), 2],
  [construct(true), 1],
]);
// The dashes run toward them, a pixel a frame.
gif('neponet', [0, 1, 2, 3, 4].map((s) => [neponet(s), 1]));
