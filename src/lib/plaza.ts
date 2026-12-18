// Build-time data for the home page plaza: cubes from the site nav, speech bubbles from every entry.
import type { PlazaCube, PlazaData, PlazaMii, PlazaPost } from '../components/plaza/types';
import { getImage } from 'astro:assets';
import { BACKUP, BOOMBOX, CROWD, CUBES, DJ, FEATURED, HERO, LOOKS, ME, POLKA, SLOTS, TETORIS, WELCOME } from '../data/plaza';
import { existsSync } from 'node:fs';
import { GAMES } from '../data/games';
import { gameArt } from './games';
import { APPS } from '../data/apps';
import { AUTHOR, FOOTER_NAV, NAV } from '../site';
import { SECTION_PATH, getEntries, isoDate, urlOf, type Section } from './content';
import { folderMiis, resolveMii } from './miis';
import { timelineKindMeta } from './timeline';

export async function getPlazaData(): Promise<PlazaData> {
  const links = [...NAV, ...FOOTER_NAV];
  const projects = await getEntries('projects');
  const sections: PlazaCube[] = (
    await Promise.all(
      Object.entries(CUBES).map(async ([href, { art: file, ...style }]): Promise<PlazaCube[]> => {
        const label = style.label ?? links.find((l) => l.href === href)?.label;
        if (!label) return [];
        // Painted title art lives in public/plaza/icons/, named after the href or given by `art`; a
        // game's block shows the game's own art, or its project's cover.
        const slug = file ?? `${href.replace(/^\/|\/$/g, '').replace(/[/#]+/g, '-')}.webp`;
        if (existsSync(`public/plaza/icons/${slug}`)) return [{ ...style, label, href, art: `/plaza/icons/${slug}` }];
        const game = href.match(/^\/games\/([^/]+)\/$/)?.[1];
        const project = game ? GAMES.find((g) => g.id === game)?.project : undefined;
        const cover = game ? (gameArt(game) ?? projects.find((p) => p.id === project)?.data.cover) : undefined;
        if (cover) return [{ ...style, label, href, art: (await getImage({ src: cover, width: 512, height: 512, fit: 'cover', format: 'webp', quality: 80 })).src }];
        return [{ ...style, label, href }];
      }),
    )
  ).flat();

  // What the feature slots turn through: the site's real things, as the bubbles are. Entries with
  // cover art, square-cropped; other people's games (yours are projects already); apps with block
  // art that aren't blocks already. Pages that only explain the site are left out.
  const square = async (src: ImageMetadata | string) => (await getImage({ src, width: 512, height: 512, fit: 'cover', format: 'webp', quality: 80 })).src;
  const featured: PlazaCube[] = [];
  for (const section of Object.keys(SECTION_PATH) as Section[]) {
    const style = CUBES[SECTION_PATH[section]] ?? CUBES['/blogs/'];
    for (const e of await getEntries(section)) {
      if (!e.data.cover) continue;
      featured.push({ ...style, label: e.data.title, href: urlOf(e), art: await square(e.data.cover), feature: true, kind: section });
    }
  }
  for (const game of GAMES) {
    const art = !game.project && gameArt(game.id);
    if (art) featured.push({ ...CUBES['/games/'], label: game.label ?? game.id, href: `/games/${game.id}/`, art: await square(art), feature: true, kind: 'games' });
  }
  for (const app of APPS) {
    if (!app.href || sections.some((c) => c.href === app.href)) continue;
    // Block art is named after the href (`/apps/paint/` is `apps-paint.webp`).
    const file = `${app.href.replace(/^\/|\/$/g, '').replace(/[/#]+/g, '-')}.webp`;
    if (existsSync(`public/plaza/icons/${file}`)) featured.push({ ...CUBES['/apps/'], label: app.label, href: app.href, art: `/plaza/icons/${file}`, feature: true, kind: 'apps' });
  }
  // Without JavaScript the slots show the first few; the plaza swaps in a random pick on each visit.
  const cubes: PlazaCube[] = [...featured.slice(0, FEATURED), ...sections];
  const cubeOf = (href: string) => cubes.findIndex((c) => !c.feature && c.href === href);
  // Which place each block takes, on a wide screen and a tall one (SLOTS).
  const wide = cubes.map((_, i) => SLOTS.wide[i] ?? i);
  const tall = cubes.map((_, i) => SLOTS.tall[i] ?? i);

  // Bubbles: every entry on the site (posts, projects, the timeline), each said by someone near its
  // section's block, in a new order on every visit (bubbles.ts).
  const entries = (await Promise.all((Object.keys(SECTION_PATH) as Section[]).map((s) => getEntries(s)))).flat();
  // A bubble's icon is about 45px, so a 144px square of the entry's cover stays sharp at 3x.
  const posts: PlazaPost[] = (
    await Promise.all(
      entries.map(async (e): Promise<PlazaPost[]> => {
        const cube = cubeOf(SECTION_PATH[e.collection]);
        if (cube < 0) return [];
        const { cover } = e.data;
        const thumb = cover && (await getImage({ src: cover, width: 144, height: 144, fit: 'cover', format: 'webp', quality: 80 })).src;
        // A timeline event is dated by a little calendar page, as on the timeline board.
        const date = e.collection === 'timeline' ? { iso: isoDate(e.data.date), color: timelineKindMeta(e.data.kind[0]).color } : undefined;
        return [{ cube, tag: cubes[cube].label, text: e.data.title, href: urlOf(e), kind: e.collection, ...(thumb && { thumb }), ...(date && { date }) }];
      }),
    )
  ).flat();

  // Your own Mii opens with a welcome, one of WELCOME picked on each visit, from the About block.
  const aboutCube = cubeOf('/');
  const me = AUTHOR.name.split(' ')[0];
  const welcome: PlazaPost[] =
    aboutCube < 0
      ? []
      : WELCOME.map((w) => ({ cube: aboutCube, tag: me, text: typeof w === 'string' ? w : w.text, href: typeof w === 'string' ? '/about/' : w.href, me: true }));

  // A Mii from a QR image is named after its file: "Steve Jobs.png" is Steve Jobs.
  const files = await folderMiis();
  const named = (code: string, file: string | undefined, fallback: string): PlazaMii => ({
    code,
    name: file ? file.replace(/\.[^.]+$/, '') : fallback,
    ...(file ? LOOKS[file] : undefined),
  });
  const fileOf = (code: string) => [...files].find(([, c]) => c === code)?.[0];
  const heroCodes = await Promise.all([ME, ...HERO].map((ref, i) => resolveMii(ref, i ? `HERO[${i - 1}]` : 'ME')));
  const hero = heroCodes.map((code, i) => named(code, fileOf(code), i ? '' : AUTHOR.name.split(' ')[0]));
  const djCode = DJ ? await resolveMii(DJ, 'DJ') : null;
  const dj = djCode ? named(djCode, fileOf(djCode), '') : null;
  const pool = [...files].filter(([, code]) => !heroCodes.includes(code) && code !== djCode).map(([file, code]) => named(code, file, ''));

  const backup = await Promise.all(BACKUP.map(async ({ from, ...made }) => ({ ...made, code: await resolveMii(from, made.name) })));

  return { cubes, wide, tall, posts, welcome, hero, pool, dj, backup, polka: POLKA, tetoris: TETORIS, boombox: BOOMBOX, crowd: CROWD, featured };
}
