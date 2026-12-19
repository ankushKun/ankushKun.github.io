// Block-character ASCII art drawn as solid shapes instead of text: each character becomes exact
// rectangles on a grid, so blocks meet flush with no gaps or overlaps between rows or letters.
// A cell is 6 by 10 units, about a monospace character's shape.

const W = 6;
const H = 10;

/**
 * Each character as [x, y, width, height] in cell units, and its level: 0 for the solid blocks, then 1 to
 * 3 for the shades from dark to light. Each level is drawn in one flat color (index.astro), so nothing
 * shows through anything else.
 */
const SHAPES: Record<string, { rect: [number, number, number, number]; level: number }> = {
  '█': { rect: [0, 0, W, H], level: 0 },
  '▀': { rect: [0, 0, W, H / 2], level: 0 },
  '▄': { rect: [0, H / 2, W, H / 2], level: 0 },
  '▌': { rect: [0, 0, W / 2, H], level: 0 },
  '▐': { rect: [W / 2, 0, W / 2, H], level: 0 },
  '▓': { rect: [0, 0, W, H], level: 1 },
  '▒': { rect: [0, 0, W, H], level: 2 },
  '░': { rect: [0, 0, W, H], level: 3 },
};

/** The art's size in units and one path per level, for an SVG with `viewBox="0 0 width height"`. */
export function asciiShapes(art: string) {
  const lines = art.split('\n');
  const paths = new Map<number, string>();
  lines.forEach((line, row) => {
    [...line].forEach((ch, col) => {
      if (ch === ' ') return;
      const shape = SHAPES[ch];
      if (!shape) throw new Error(`ASCII art: no shape for "${ch}" (line ${row + 1})`);
      const [x, y, w, h] = shape.rect;
      paths.set(shape.level, `${paths.get(shape.level) ?? ''}M${col * W + x} ${row * H + y}h${w}v${h}h${-w}z`);
    });
  });
  return {
    width: Math.max(...lines.map((l) => [...l].length)) * W,
    height: lines.length * H,
    paths: [...paths].sort(([a], [b]) => a - b).map(([level, d]) => ({ level, d })),
  };
}

/** The site's title, ANKUSH KUN, drawn by shell/Title.astro and on the social cards (src/lib/og.ts). */
export const TITLE_ART = ` ▄▄▄       ███▄    █  ██ ▄█▀ █    ██   ██████  ██░ ██     ██ ▄█▀ █    ██  ███▄    █ 
▒████▄     ██ ▀█   █  ██▄█▒  ██  ▓██▒▒██    ▒ ▓██░ ██▒    ██▄█▒  ██  ▓██▒ ██ ▀█   █ 
▒██  ▀█▄  ▓██  ▀█ ██▒▓███▄░ ▓██  ▒██░░ ▓██▄   ▒██▀▀██░   ▓███▄░ ▓██  ▒██░▓██  ▀█ ██▒
░██▄▄▄▄██ ▓██▒  ▐███▒▓██ █▄ ▓▓█  ░██░  ▒   ██▒░▓█ ░██    ▓██ █▄ ▓▓█  ░██░▓██▒  ▐███▒
 ▓█   ▓██▒▒██░   ▓██░▒██▒ █▄▒▒█████▓ ▒██████▒▒░▓█▒░██▓   ▒██▒ █▄▒▒█████▓ ▒██░   ▓██░
 ▒▒   ▓▒█░░ ▒░   ▒ ▒ ▒ ▒▒ ▓▒░▒▓▒ ▒ ▒ ▒ ▒▓▒ ▒ ░ ▒ ░░▒░▒   ▒ ▒▒ ▓▒░▒▓▒ ▒ ▒ ░ ▒░   ▒ ▒ 
  ▒   ▒▒ ░░ ░░   ░ ▒░░ ░▒ ▒░░░▒░ ░ ░ ░ ░▒  ░ ░ ▒ ░▒░ ░   ░ ░▒ ▒░░░▒░ ░ ░ ░ ░░   ░ ▒░
  ░   ▒      ░   ░ ░ ░ ░░ ░  ░░░ ░ ░ ░  ░  ░   ░  ░░ ░   ░ ░░ ░  ░░░ ░ ░    ░   ░ ░ 
      ░  ░         ░ ░  ░      ░           ░   ░  ░  ░   ░  ░      ░              ░`;
