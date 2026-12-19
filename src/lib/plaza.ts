// Build-time data for the plaza: its blocks (src/data/plaza.ts) and who stands on it.
import type { PlazaCube, PlazaData, PlazaMii, PlazaPost } from '../components/plaza/types';
import { getImage } from 'astro:assets';
import { BACKUP, BOOMBOX, CROWD, CUBES, DJ, HERO, LOOKS, ME, POLKA, TETORIS, WELCOME } from '../data/plaza';
import { existsSync } from 'node:fs';
import { GAMES } from '../data/games';
import { gameArt } from './games';
import { AUTHOR, FOOTER_NAV, NAV } from '../site';
import { getEntries } from './content';
import { folderMiis, resolveMii } from './miis';

/** The plaza's blocks (src/data/plaza.ts), each with its art: for the plaza and the TV's menu on its apps. */
export async function plazaBlocks(): Promise<PlazaCube[]> {
  const links = [...NAV, ...FOOTER_NAV];
  const projects = await getEntries('projects');
  return (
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
}

export async function getPlazaData(): Promise<PlazaData> {
  const cubes = await plazaBlocks();
  const cubeOf = (href: string) => cubes.findIndex((c) => !c.feature && c.href === href);
  // Each block in its own place (CUBES order).
  const wide = cubes.map((_, i) => i);

  // No entry bubbles: the plaza is the interactive side of the site, so its blocks speak for the apps
  // (Paint's drawings, chat, the DJ's tracks) and the posts stay on the main site.
  const posts: PlazaPost[] = [];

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

  return { cubes, wide, posts, welcome, hero, pool, dj, backup, polka: POLKA, tetoris: TETORIS, boombox: BOOMBOX, crowd: CROWD, featured: [] };
}
