// What each wallpaper on the board looks like (BACKGROUND_BOARD in src/site.ts), worked out at build from
// a small copy of it: how busy it is, since busy line art fights the text in front of it, so
// shell/Wallpaper.astro softens and dims a busy one a little more; and its color, for the title. Read here
// because Pinterest's images can't be read in the browser (they send no CORS header).
import sharp from 'sharp';
import { BACKGROUND_BOARD } from '../site';

const API = 'https://widgets.pinterest.com/v3/pidgets';
/** Mean change in brightness between neighboring pixels, on a 128px wide copy: calm under FROM, busiest at TO. */
const FROM = 18;
const TO = 40;
/** Mean colorfulness (0 to 255) under which a picture counts as grey: its title gets no hue. */
const GREY = 14;

export interface WallLook {
  /** How busy, from 0 (calm, left as it is) to 1. */
  busy: number;
  /** Its color's hue (0 to 360) and saturation (0 to 100); saturation 0 for a grey picture. */
  hue: number;
  sat: number;
}

type Pin = { id: string; images: Record<string, { url: string }> };

/** How busy a picture is: the mean change in brightness between neighbors, scaled from FROM to TO. */
function busyness(rgb: Buffer, w: number, h: number) {
  const lum = (i: number) => 0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2];
  let sum = 0;
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const i = y * w + x;
      sum += Math.abs(lum(i + 1) - lum(i)) + Math.abs(lum(i + w) - lum(i));
    }
  }
  const mean = sum / ((w - 1) * (h - 1));
  return Math.round(Math.min(Math.max((mean - FROM) / (TO - FROM), 0), 1) * 100) / 100;
}

/**
 * Its color, as people see it: every pixel votes for its hue as strongly as it is colorful, so a black sky
 * or a white page counts for nothing and the blue planet in it wins. The hue is the strongest band's
 * (of 24), and the saturation that of the pixels in and beside it. Pinterest's own dominant color is the
 * most common one instead, which for a planet in space is black, read as red.
 */
export function color(rgb: Buffer, n: number) {
  const bins = new Float64Array(24);
  const px: { h: number; s: number; c: number }[] = [];
  let colorful = 0;
  for (let i = 0; i < n; i++) {
    const [r, g, b] = [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const c = max - min;
    colorful += c;
    if (!c) continue;
    const h = ((max === r ? (g - b) / c + 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4) * 60) % 360;
    const l = (max + min) / 510;
    const s = c / 255 / (1 - Math.abs(2 * l - 1) || 1);
    bins[Math.floor(h / 15) % 24] += c;
    px.push({ h, s, c });
  }
  if (colorful / n < GREY) return { hue: 0, sat: 0 };
  const peak = bins.indexOf(Math.max(...bins));
  // The pixels in the strongest band and the two beside it, weighted by how colorful each is.
  let x = 0;
  let y = 0;
  let sat = 0;
  let weight = 0;
  for (const p of px) {
    const off = (Math.floor(p.h / 15) - peak + 24) % 24;
    if (off > 1 && off < 23) continue;
    x += Math.cos((p.h * Math.PI) / 180) * p.c;
    y += Math.sin((p.h * Math.PI) / 180) * p.c;
    sat += p.s * p.c;
    weight += p.c;
  }
  return { hue: Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360), sat: Math.round(Math.min((sat / weight) * 100, 100)) };
}

async function look(pin: Pin): Promise<WallLook> {
  const url = pin.images['564x'].url.replace('/564x/', '/236x/');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  const { data, info } = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(128)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { busy: busyness(data, info.width, info.height), ...color(data, info.width * info.height) };
}

let looks: Promise<Record<string, WallLook>> | undefined;

/** Each pin's look, by pin id. Empty if the board can't be read; a pin that can't be read is left out. */
export function wallpaperLooks() {
  looks ??= (async () => {
    try {
      const pins: Pin[] = (await (await fetch(`${API}/boards/${BACKGROUND_BOARD}/pins/`)).json()).data.pins;
      const all = await Promise.all(pins.map(async (p) => [p.id, await look(p).catch(() => null)] as const));
      return Object.fromEntries(all.filter((e): e is [string, WallLook] => e[1] !== null));
    } catch (err) {
      console.warn('Wallpaper looks failed', err);
      return {};
    }
  })();
  return looks;
}
