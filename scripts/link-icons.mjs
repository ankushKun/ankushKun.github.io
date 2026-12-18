// The landing page's link icons: 16x16 pixel art, saved 8x as 128x128 PNGs in public/links/, one per
// link (named after its label in lowercase). Run `node scripts/link-icons.mjs` after changing one. The
// social links' icons are not made here: they are the 128px files of Boxpix Studio's Social Icons Pack,
// copied in as public/links/<platform>.png (see the Credits page).
//
// Each page icon is drawn the way the social ones are: a bold tile in one color ramp (an outline in a dark
// shade of it, darker along the bottom, a light top row and a shaded foot, its corners rounded a pixel
// in) carrying one simple white glyph, tinted where it reaches the lower half.
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

/** Outline, bottom outline, light, base, shade. */
const RAMPS = {
  orange: ['6a2710', '46190a', 'ff7d38', 'fa5920', 'ab340e'],
  blue: ['0b2a5c', '061c40', '5aa9ff', '2d7ff0', '1a52b0'],
  teal: ['0d3b47', '08262e', '4fd1e6', '1fa3bd', '137a8f'],
  green: ['0f4a1e', '0a3314', '6ee27a', '2fbf4a', '1d8a33'],
  purple: ['3a1d5c', '26123f', 'b98cff', '8a55e6', '5c30a8'],
  slate: ['2c3845', '202931', '8fa3b8', '64788e', '4f5e70'],
  pink: ['5c1a3a', '3d1027', 'ff8fc8', 'f0569f', 'b0336f'],
  red: ['470a0a', '3b0606', 'ff6b6b', 'e23c3c', '9e1f1f'],
  yellow: ['5c3d05', '402a03', 'ffd24a', 'e8a710', 'b37a0a'],
};
const WHITE = 'ffffff';
const TINT = 'e3ebf3';

/** Each link's tile color and glyph ('#' is the glyph, '.' lets the tile show). */
const ICONS = {
  // A pencil.
  blog: ['orange', ['.......###', '......####', '.....####.', '....####..', '...####...', '..####....', '..#.##....', '.###......', '.##.......', '#.........']],
  // A rocket with its window.
  projects: ['blue', ['...##...', '..####..', '..#..#..', '..#..#..', '..####..', '.######.', '##.##.##', '#..##..#', '...##...']],
  // An hourglass, the sand run down.
  timeline: ['teal', ['########', '.#....#.', '..#..#..', '...##...', '...##...', '..####..', '.######.', '########']],
  // Four apps.
  apps: ['green', ['####..####', '####..####', '####..####', '####..####', '..........', '..........', '####..####', '####..####', '####..####', '####..####']],
  // A gamepad: its d-pad and two buttons.
  games: ['purple', ['.########.', '##.####.##', '#...####.#', '##.#######', '##########', '###....###', '.##....##.']],
  // A head and shoulders.
  resume: ['slate', ['..####..', '..####..', '..####..', '........', '.######.', '########', '########']],
  // The support links (SUPPORT in src/site.ts), named after the platform; Ko-fi's is Boxpix's.
  // A heart.
  'github-sponsors': ['pink', ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...']],
  // A cup of coffee, steaming.
  'buy-me-a-coffee': ['yellow', ['.#.#.#...', '#.#.#....', '.........', '#######..', '#######.#', '#######.#', '#######..', '.#####...']],
};

/** The about text's highlighted phrases' icons (src/content/pages/landing.md), for their hover cards: public/highlights/. */
const MARKS = {
  face: ['pink', ['.######.', '#......#', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.######.']],
  robot: ['blue', ['...##...', '########', '#.#..#.#', '########', '#.####.#', '.######.', '.#....#.']],
  wrench: ['teal', ['......##', '.....#.#', '....###.', '...###..', '..###...', '.###....', '###.....', '##......']],
  handheld: ['red', ['########', '#......#', '#......#', '########', '........', '########', '#.#....#', '###..#.#', '########']],
  sparkle: ['purple', ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...']],
  cube: ['green', ['##.##.##', '##.##.##', '........', '##.##.##', '##.##.##', '........', '##.##.##', '##.##.##']],
};

const SIZE = 16;
const SCALE = 8;

/** The 16x16 icon as hex colors (null is clear): the tile from (1,1) to (14,14), the glyph centered in it. */
function icon(name, [ramp, glyph]) {
  const [outline, bottom, light, base, shade] = RAMPS[ramp];
  const out = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const T = 14;
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      const corner = (x === 0 || x === T - 1) && (y === 0 || y === T - 1);
      if (corner) continue;
      const edge = x === 0 || x === T - 1 || y === 0 || y === T - 1;
      // A pixel in from each corner is outline too, so the corners round like the social tiles.
      const inner = (x === 1 || x === T - 2) && (y === 1 || y === T - 2);
      const lower = y >= T / 2;
      out[y + 1][x + 1] = edge || inner ? (lower ? bottom : outline) : y === 1 ? light : y >= T - 3 ? shade : base;
    }
  }
  const h = glyph.length;
  const w = Math.max(...glyph.map((r) => r.length));
  if (w > T - 4 || h > T - 4) throw new Error(`${name}: glyph is ${w}x${h}, more than ${T - 4}`);
  const ox = 1 + Math.floor((T - w) / 2);
  const oy = 1 + Math.floor((T - h) / 2);
  glyph.forEach((row, gy) => [...row].forEach((c, gx) => c === '#' && (out[oy + gy][ox + gx] = oy + gy >= 1 + T / 2 ? TINT : WHITE)));
  return out;
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

/** An RGBA PNG of the icon, each cell SCALE pixels square. */
function png(cells) {
  const px = SIZE * SCALE;
  const raw = Buffer.alloc(px * (px * 4 + 1));
  for (let y = 0; y < px; y++) {
    const row = y * (px * 4 + 1);
    for (let x = 0; x < px; x++) {
      const hex = cells[Math.floor(y / SCALE)][Math.floor(x / SCALE)];
      if (hex) raw.writeUInt32BE(((parseInt(hex, 16) << 8) | 0xff) >>> 0, row + 1 + x * 4);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(px, 0);
  ihdr.writeUInt32BE(px, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

for (const [dir, set] of [
  ['public/links', ICONS],
  ['public/highlights', MARKS],
]) {
  mkdirSync(dir, { recursive: true });
  for (const [name, spec] of Object.entries(set)) {
    writeFileSync(`${dir}/${name}.png`, png(icon(name, spec)));
    console.log(`${dir}/${name}.png`);
  }
}
