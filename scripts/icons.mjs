// Draws the pixel icons in src/icons/pixel.ts as public/icons/<name>.png, 16x16 at 8x (128px). Run
// `node scripts/icons.mjs` after changing one. The `file` entries are kept as they are; this only checks
// they are there.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { png as encode } from './lib/png.mjs';
import { PIXEL, RAMPS } from '../src/icons/pixel.ts';

const SIZE = 16;
const SCALE = 8;
const WHITE = 'ffffff';
const TINT = 'e3ebf3';
const DIR = 'public/icons';

/** A tile icon: the tile from (1,1) to (14,14) in its ramp, the glyph centered on it in white. */
function tile(name, { tile: ramp, glyph }) {
  const [outline, bottom, light, base, shade] = RAMPS[ramp];
  const out = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const T = 14;
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      if ((x === 0 || x === T - 1) && (y === 0 || y === T - 1)) continue;
      const edge = x === 0 || x === T - 1 || y === 0 || y === T - 1;
      // A pixel in from each corner is outline too, so the corners round like the pack's.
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

/** A drawn icon, checked: 16 rows of 16, every character but '.' given a color. */
function art(name, { art: rows, colors }) {
  if (rows.length !== SIZE) throw new Error(`${name}: ${rows.length} rows, not ${SIZE}`);
  return rows.map((row, y) => {
    if (row.length !== SIZE) throw new Error(`${name}: row ${y} is ${row.length} wide, not ${SIZE}`);
    return [...row].map((c) => {
      if (c === '.') return null;
      if (!colors[c]) throw new Error(`${name}: no color for "${c}" (row ${y})`);
      return colors[c];
    });
  });
}

mkdirSync(DIR, { recursive: true });
for (const [name, spec] of Object.entries(PIXEL)) {
  const path = `${DIR}/${name}.png`;
  if ('file' in spec) {
    if (!existsSync(path)) throw new Error(`${path} is missing (${spec.file})`);
    continue;
  }
  writeFileSync(path, encode('tile' in spec ? tile(name, spec) : art(name, spec), SCALE));
  console.log(path);
}
