// Social cards (og:image), made at build time for every page and entry, in two looks.
//
// The shell card, for every page on the wallpaper shell and every entry: one of the board's wallpapers
// (src/assets/og/walls/, picked by the page so it stays put), dimmed as the site dims it, the pixel
// ANKUSH KUN in that wallpaper's colors as the site's title takes them, a mono tag, the title, the
// description and a mono footer, beside the drawn portrait or, for an entry with a cover, the cover.
//
// The plaza card, for the plaza's side (the plaza, its apps, games and the Mii page): your Mii up close
// among friends (a real frame of the plaza, src/assets/og/plaza.jpg, from `pnpm og:capture`), with the
// name tag the plaza shows over a Mii, saying the page in a Miiverse post beside them.
//
// Satori lays them out, Sharp draws them; finished cards are cached in node_modules/.cache.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { AUTHOR, SITE } from '../site';
import { asciiShapes, TITLE_ART } from './ascii';
import { formatDate, readingMinutes, SECTION_PATH, type Entry } from './content';
import { color } from './wallpapers';
import frame from '../assets/og/plaza.json';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** Bump when the design changes, to throw away cached cards. */
const TEMPLATE_VERSION = 'v7-shell';

/**
 * How the plaza frame sits on the card: scaled up and moved so your Mii stands right of center,
 * the room on the left for the post. `head` is where the top of its head lands (from plaza.json).
 */
const SCALE = 1.45;
const CROP = { left: 0, top: 57 };
const HEAD = { x: Math.round(frame.head[0] * SCALE - CROP.left), y: Math.round(frame.head[1] * SCALE - CROP.top) };
const POST = { left: 48, width: 712 };

const INK = '#2c3134';
const SOFT = '#5f6b72';
const MUTED = '#8a959b';

export interface OgSpec {
  /** Which card: the plaza's, the shell's, or the home page's (the shell's, with the title large). */
  look: 'plaza' | 'shell' | 'landing';
  seed: string;
  /** The plaza card's pill (the section, or who is talking); the shell card's mono line over the title. */
  tag: string;
  title: string;
  subtitle?: string;
  /** A short line at the foot: a date, a year, a read time. */
  meta?: string;
  /** The plaza card's block art, from public/plaza/icons/, by file name without `.webp`. */
  art?: string;
  /** The shell card's footer: the page's path. */
  path?: string;
  /** The shell card's picture in place of the portrait: an entry's cover, as a file path. */
  cover?: string;
}

/** The plaza's side of the site, whose cards are the plaza's: pages by id. */
const PLAZA_PAGES = new Set(['home', 'apps', 'chat', 'games', 'guestbook', 'mii', 'music', 'paint', 'terminal']);

const require = createRequire(import.meta.url);
const CACHE_DIR = join(process.cwd(), 'node_modules', '.cache', 'ankush-og');

type Font = { name: string; data: ArrayBuffer; weight: 400 | 500 | 700 | 800; style: 'normal' };
let fonts: Font[] | null = null;
let backdrop: Promise<string> | null = null;
const arts = new Map<string, Promise<string>>();

const bytes = (buf: Buffer) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
const dataUrl = (buf: Buffer, type: string) => `data:${type};base64,${buf.toString('base64')}`;

function getFonts(): Font[] {
  fonts ??= [
    ...([400, 500, 700, 800] as const).map((weight) => ({
      name: 'M PLUS 1p',
      data: bytes(readFileSync(require.resolve(`@fontsource/m-plus-1p/files/m-plus-1p-latin-${weight}-normal.woff`))),
      weight,
      style: 'normal' as const,
    })),
    // The plaza's name tags.
    { name: 'Monocraft', data: bytes(readFileSync(join(process.cwd(), 'public/fonts/monocraft-latin.otf'))), weight: 400, style: 'normal' },
    // The shell's.
    ...([400, 700] as const).map((weight) => ({
      name: 'Inter',
      data: bytes(readFileSync(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`))),
      weight,
      style: 'normal' as const,
    })),
    ...([400, 500] as const).map((weight) => ({
      name: 'JetBrains Mono',
      data: bytes(readFileSync(require.resolve(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${weight}-normal.woff`))),
      weight,
      style: 'normal' as const,
    })),
  ];
  return fonts;
}

/**
 * The plaza frame cropped to the card, with a pale haze over its left side so the crowd stays
 * behind the post rather than in its way.
 */
function getBackdrop() {
  backdrop ??= (async () => {
    const src = join(process.cwd(), 'src/assets/og/plaza.jpg');
    const wide = Math.round(OG_WIDTH * SCALE);
    const haze = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}">
        <defs><linearGradient id="h" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#eef5f7" stop-opacity="0.82"/>
          <stop offset="0.5" stop-color="#eef5f7" stop-opacity="0.55"/>
          <stop offset="0.7" stop-color="#eef5f7" stop-opacity="0"/>
        </linearGradient></defs>
        <rect width="100%" height="100%" fill="url(#h)"/>
      </svg>`,
    );
    const jpg = await sharp(src)
      .resize({ width: wide })
      .extract({ left: CROP.left, top: CROP.top, width: OG_WIDTH, height: OG_HEIGHT })
      .composite([{ input: haze }])
      .jpeg({ quality: 88 })
      .toBuffer();
    return dataUrl(jpg, 'image/jpeg');
  })();
  return backdrop;
}

function getArt(name: string) {
  let art = arts.get(name);
  if (!art) {
    const file = join(process.cwd(), 'public/plaza/icons', `${name}.webp`);
    art = sharp(existsSync(file) ? file : join(process.cwd(), 'public/plaza/icons/about.webp'))
      .resize(176, 176)
      .png()
      .toBuffer()
      .then((b) => dataUrl(b, 'image/png'));
    arts.set(name, art);
  }
  return art;
}

function cleanText(raw: string): string {
  return raw
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/️/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function clampText(raw: string, maxChars: number): string {
  const clean = cleanText(raw);
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxChars * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:!?-]+$/, '')}...`;
}

function titleSize(len: number): number {
  if (len <= 22) return 52;
  if (len <= 40) return 44;
  if (len <= 64) return 38;
  return 34;
}

export function ogPathForEntry(entry: Entry): string {
  return `/og/${entry.collection}/${entry.id}.jpg`;
}

export function ogPathForPage(id: string): string {
  return `/og/pages/${id}.jpg`;
}

/** Whether a card is the plaza's, from its path (/og/pages/<id>.jpg). */
export function isPlazaCard(path: string): boolean {
  const id = /\/og\/pages\/([^/]+)\.jpg$/.exec(path)?.[1];
  return Boolean(id && PLAZA_PAGES.has(id));
}

/** What a generated card shows, for og:image:alt. */
export function ogAlt(title: string, look: 'plaza' | 'shell' | 'cover' = 'shell'): string {
  const text = cleanText(title);
  if (look === 'plaza') return `${AUTHOR.name}'s Mii in a Wii U style plaza, beside a post that reads "${text}"`;
  const beside = look === 'cover' ? 'its cover picture' : `${AUTHOR.name}'s drawn portrait`;
  return `"${text}" under the pixel title ${SITE.title} on a dimmed wallpaper, beside ${beside}`;
}

/** An entry's cover as a file, from its `cover:` line (Astro hands over only the built image). */
function coverFile(entry: Entry): string | undefined {
  if (!entry.data.cover || !entry.filePath) return undefined;
  const file = join(process.cwd(), entry.filePath);
  const line = /^cover:\s*['"]?([^'"\n]+?)['"]?\s*$/m.exec(readFileSync(file, 'utf8'))?.[1];
  const cover = line && resolve(dirname(file), line);
  return cover && existsSync(cover) ? cover : undefined;
}

export function specForEntry(entry: Entry): OgSpec {
  const { data } = entry;
  const date = formatDate(data.date);
  const base = { look: 'shell' as const, seed: `${entry.collection}/${entry.id}`, title: data.title, subtitle: data.description, path: SECTION_PATH[entry.collection], cover: coverFile(entry) };
  switch (entry.collection) {
    case 'blog':
      return { ...base, tag: 'blog', meta: `${date}  ${readingMinutes(entry)} min read` };
    case 'projects':
      return { ...base, tag: entry.data.status === 'archived' ? 'project  archived' : 'project', meta: String(data.date.getUTCFullYear()) };
    default:
      return { ...base, tag: entry.data.kind.join(', '), meta: date };
  }
}

/** Block art for pages whose name isn't their art's: the apps' are named after their paths. */
const PAGE_ART: Record<string, string> = { home: 'about', blog: 'blogs', chat: 'apps-chat', music: 'apps-music' };

export function specForPage(id: string, title: string, description: string): OgSpec {
  if (id === 'home') return { look: 'plaza', seed: 'pages/home', tag: AUTHOR.name, title: SITE.title, subtitle: description, meta: AUTHOR.worksFor.name, art: PAGE_ART.home };
  if (PLAZA_PAGES.has(id)) return { look: 'plaza', seed: `pages/${id}`, tag: title, title, subtitle: description, art: PAGE_ART[id] ?? id };
  if (id === 'landing') return { look: 'landing', seed: 'pages/landing', tag: '', title: SITE.title, subtitle: description, path: '/' };
  const path = (SECTION_PATH as Record<string, string>)[id] ?? `/${id}/`;
  return { look: 'shell', seed: `pages/${id}`, tag: '', title, subtitle: description, path };
}

const div = (style: Record<string, unknown>, children?: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const img = (src: string, width: number, height: number, style: Record<string, unknown> = {}) => ({ type: 'img', props: { src, width, height, style } });

export async function renderOg(spec: OgSpec): Promise<Buffer> {
  const files = spec.look === 'plaza' ? [join(process.cwd(), 'src/assets/og/plaza.jpg')] : [wallFile(spec.seed), PORTRAIT, ...(spec.cover ? [spec.cover] : [])];
  const hash = createHash('sha256').update(JSON.stringify({ v: TEMPLATE_VERSION, spec, frame }));
  for (const f of files) hash.update(readFileSync(f));
  const cachePath = join(CACHE_DIR, `${hash.digest('hex').slice(0, 24)}.jpg`);
  if (existsSync(cachePath)) return readFileSync(cachePath);

  const tree = spec.look === 'plaza' ? await plazaCard(spec) : await shellCard(spec);
  const svg = await satori(tree as Parameters<typeof satori>[0], { width: OG_WIDTH, height: OG_HEIGHT, fonts: getFonts() });
  const jpg = await sharp(Buffer.from(svg)).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(cachePath, jpg);
  return jpg;
}

// The shell card.

const WALLS_DIR = join(process.cwd(), 'src/assets/og/walls');
const WALLS = ['earth', 'city', 'hallway', 'flowers', 'pylons', 'castle', 'dusk', 'cat'];
const PORTRAIT = join(process.cwd(), 'src/assets/home/portrait.png');
const EDGE = 64;
const host = SITE.url.replace(/^https?:\/\/|\/$/g, '');

/** The page's wallpaper, the same one build after build. */
function wallFile(seed: string) {
  const n = createHash('sha256').update(seed).digest().readUInt32BE(0);
  return join(WALLS_DIR, `${WALLS[n % WALLS.length]}.jpg`);
}

type Wall = { src: string; ink: string; art: string[] };
const walls = new Map<string, Promise<Wall>>();

/**
 * A wallpaper dimmed as the site dims it (a little less, so a small card still shows it), darker on
 * the left under the words, and its colors as the site's title takes them on a dark wallpaper
 * (artColors in shell/Wallpaper.astro): near-white letters with a touch of its hue, drips through it.
 */
function getWall(file: string) {
  let wall = walls.get(file);
  if (!wall) {
    wall = (async () => {
      const { data, info } = await sharp(file).resize(128).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const { hue: h, sat } = color(data, info.width * info.height);
      const s = sat < 10 ? 0 : Math.round(Math.min(Math.max(sat * 1.2, 30), 80));
      const shade = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}">
          <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stop-color="#000" stop-opacity="0.55"/>
            <stop offset="0.6" stop-color="#000" stop-opacity="0.2"/>
            <stop offset="1" stop-color="#000" stop-opacity="0"/>
          </linearGradient></defs>
          <rect width="100%" height="100%" fill="url(#g)"/>
        </svg>`,
      );
      const jpg = await sharp(file)
        .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover' })
        .blur(1.2)
        .modulate({ brightness: 0.42 })
        .composite([{ input: shade }])
        .jpeg({ quality: 88 })
        .toBuffer();
      return {
        src: dataUrl(jpg, 'image/jpeg'),
        ink: `hsl(${h} ${s ? 40 : 0}% 97%)`,
        art: [`hsl(${h} ${s ? 40 : 0}% 97%)`, `hsl(${h} ${s}% 82%)`, `hsl(${h} ${s}% 66%)`, `hsl(${h} ${s}% 50%)`],
      };
    })();
    walls.set(file, wall);
  }
  return wall;
}

/** ANKUSH KUN in a wallpaper's colors, as an SVG picture, and its height at a width. */
function wordmark(colors: string[], width: number) {
  const art = asciiShapes(TITLE_ART);
  const paths = art.paths.map((p) => `<path d="${p.d}" fill="${colors[p.level]}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${art.width} ${art.height}" shape-rendering="crispEdges">${paths}</svg>`;
  return { src: dataUrl(Buffer.from(svg), 'image/svg+xml'), height: Math.round((width * art.height) / art.width) };
}

let portrait: Promise<{ src: string; width: number }> | null = null;
const PORTRAIT_HEIGHT = 640;

function getPortrait() {
  portrait ??= sharp(PORTRAIT)
    .resize({ height: PORTRAIT_HEIGHT })
    .png()
    .toBuffer({ resolveWithObject: true })
    .then(({ data, info }) => ({ src: dataUrl(data, 'image/png'), width: info.width }));
  return portrait;
}

/** An entry's cover fitted into a box, at most `w` by `h`. */
async function getCover(file: string, w: number, h: number) {
  const { data, info } = await sharp(file).resize(w * 2, h * 2, { fit: 'inside' }).jpeg({ quality: 86 }).toBuffer({ resolveWithObject: true });
  const scale = Math.min(w / info.width, h / info.height);
  return { src: dataUrl(data, 'image/jpeg'), width: Math.round(info.width * scale), height: Math.round(info.height * scale) };
}

function shellTitleSize(len: number): number {
  if (len <= 24) return 64;
  if (len <= 44) return 54;
  if (len <= 70) return 44;
  return 38;
}

async function shellCard(spec: OgSpec) {
  const landing = spec.look === 'landing';
  const wall = await getWall(wallFile(spec.seed));
  const me = await getPortrait();
  const cover = spec.cover ? await getCover(spec.cover, 470, 420) : null;
  const soft = 'rgba(255, 255, 255, 0.66)';
  const mono = 'JetBrains Mono';
  const column = cover ? OG_WIDTH - EDGE * 2 - cover.width - 48 : 680;
  const mark = wordmark(wall.art, landing ? 640 : 280);
  const title = clampText(spec.title, 90);
  const subtitle = spec.subtitle ? clampText(spec.subtitle, landing || cover ? 110 : 150) : '';
  const footer = [...(spec.meta?.split('  ') ?? []), `${host}${spec.path && spec.path !== '/' ? spec.path : ''}`];
  // Words two spaces apart, as the site sets them in mono (Satori would fold the spaces into one).
  const spaced = (text: string, style: Record<string, unknown>) => div({ gap: 14, ...style }, text.split('  ').map((t) => div({}, t)));

  return div({ position: 'relative', width: OG_WIDTH, height: OG_HEIGHT, backgroundColor: '#111', color: wall.ink, fontFamily: 'Inter' }, [
    img(wall.src, OG_WIDTH, OG_HEIGHT, { position: 'absolute', top: 0, left: 0 }),
    // The portrait as a bust, off the bottom edge; for an entry with a cover, the cover instead.
    cover
      ? img(cover.src, cover.width, cover.height, {
          position: 'absolute',
          right: EDGE,
          top: (OG_HEIGHT - cover.height) / 2,
          boxShadow: '0 0 0 1px rgba(255, 255, 255, 0.22), 0 24px 60px rgba(0, 0, 0, 0.55)',
        })
      : img(me.src, me.width, PORTRAIT_HEIGHT, { position: 'absolute', right: -20, top: landing ? 30 : 40 }),
    img(mark.src, landing ? 640 : 280, mark.height, { position: 'absolute', left: EDGE, top: landing ? 72 : 54 }),
    div(
      {
        position: 'absolute',
        left: EDGE,
        top: landing ? 72 + mark.height + 40 : 130,
        bottom: 110,
        width: column,
        flexDirection: 'column',
        justifyContent: landing ? 'flex-start' : 'center',
        gap: 18,
      },
      [
        spec.tag ? spaced(spec.tag, { fontFamily: mono, fontSize: 22, color: wall.art[2] }) : null,
        landing ? null : div({ fontSize: Math.round(shellTitleSize(title.length) * Math.min(1, column / 640)), fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em' }, title),
        subtitle ? div({ fontFamily: mono, fontSize: landing ? 30 : 23, lineHeight: 1.5, color: landing ? wall.ink : soft }, subtitle) : null,
      ].filter(Boolean),
    ),
    div({ position: 'absolute', left: EDGE, bottom: 52, gap: 14, fontFamily: mono, fontSize: 20, color: soft }, [
      ...footer.slice(0, -1).map((m) => div({}, m)),
      div({ marginLeft: footer.length > 1 ? 14 : 0, color: wall.art[1] }, footer.at(-1)),
    ]),
  ]);
}

// The plaza card.

async function plazaCard(spec: OgSpec) {
  const title = clampText(spec.title, 90);
  const subtitle = spec.subtitle ? clampText(spec.subtitle, 150) : '';
  const tag = clampText(spec.tag, 28);
  const [bg, art] = await Promise.all([getBackdrop(), getArt(spec.art ?? 'about')]);
  const firstName = AUTHOR.name.split(' ')[0];

  // Where the post's tail points: your Mii's face.
  const faceY = HEAD.y + 40;

  const tree = div(
    { position: 'relative', width: OG_WIDTH, height: OG_HEIGHT, fontFamily: 'M PLUS 1p', color: INK, backgroundColor: '#e4f0f2' },
    [
      { type: 'img', props: { src: bg, width: OG_WIDTH, height: OG_HEIGHT, style: { position: 'absolute', top: 0, left: 0 } } },
      // The name tag over your Mii, square and see-through in a pixel font, as in the plaza.
      div(
        {
          position: 'absolute',
          left: HEAD.x - 70,
          top: HEAD.y - 150,
          width: 140,
          justifyContent: 'center',
        },
        div({ padding: '2px 12px 6px', backgroundColor: 'rgba(0, 0, 0, 0.42)', color: '#fff', fontFamily: 'Monocraft', fontSize: 30 }, firstName),
      ),
      // The post: a white card with the plaza's soft shadow, its tail pointing at your Mii.
      div(
        {
          position: 'absolute',
          left: POST.left,
          top: 0,
          bottom: 0,
          width: POST.width + 40,
          alignItems: 'center',
        },
        [
          div(
            {
              position: 'relative',
              flexDirection: 'column',
              width: POST.width,
              padding: '44px 44px 34px',
              backgroundColor: '#fbfcfc',
              borderRadius: 40,
              boxShadow: '0 18px 44px rgba(42, 74, 88, 0.26), 0 2px 6px rgba(42, 74, 88, 0.12)',
            },
            [
              // The name on a dark pill over the post's corner, as the plaza's bubbles carry it.
              div(
                {
                  position: 'absolute',
                  top: -22,
                  left: -10,
                  padding: '4px 22px 6px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(66, 70, 72, 0.94)',
                  color: '#fff',
                  fontSize: 24,
                  fontWeight: 500,
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
                },
                tag,
              ),
              div({ gap: 30, alignItems: 'flex-start' }, [
                {
                  type: 'img',
                  props: {
                    src: art,
                    width: 132,
                    height: 132,
                    style: { borderRadius: 30, boxShadow: '0 0 0 2px rgba(0, 0, 0, 0.05), 0 6px 14px rgba(42, 74, 88, 0.18)' },
                  },
                },
                div({ flexDirection: 'column', flex: 1, gap: 12 }, [
                  div({ fontSize: titleSize(title.length), fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em' }, title),
                  subtitle ? div({ fontSize: 23, lineHeight: 1.42, color: SOFT }, subtitle) : null,
                ].filter(Boolean)),
              ]),
              div({ marginTop: 26, paddingTop: 18, borderTop: '2px solid rgba(42, 74, 88, 0.08)', justifyContent: 'space-between', fontSize: 21, color: MUTED }, [
                div({}, spec.meta ?? ''),
                div({ fontWeight: 800, color: INK }, host),
              ]),
            ],
          ),
          // The tail: a rounded square turned on its corner, half tucked under the post's edge.
          div({
            width: 50,
            height: 50,
            marginLeft: -28,
            marginTop: (faceY - OG_HEIGHT / 2) * 2,
            borderRadius: 9,
            backgroundColor: '#fbfcfc',
            transform: 'rotate(45deg)',
            boxShadow: '5px -5px 10px rgba(42, 74, 88, 0.16)',
          }),
        ],
      ),
    ],
  );

  return tree;
}
