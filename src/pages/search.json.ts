// /search.json: everything the quick search (src/components/ui/Search.astro) can open, built with
// the site and fetched the first time the search is opened. Each item is a page with its title,
// what kind of thing it is, a small picture, and the words it answers to beyond its title.
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { APPS } from '../data/apps';
import { GAMES } from '../data/games';
import { getAllEntries, getEntries, getPage, urlOf, type Section } from '../lib/content';
import { gameArt } from '../lib/games';
import type { SearchItem, SearchKind } from '../lib/search';
import { artPath, channelFor, tileFor } from '../lib/tiles';
import { SITE } from '../site';

const KIND: Record<Section, SearchKind> = { blog: 'Blog', projects: 'Project', timeline: 'Timeline' };

const thumb = async (image: ImageMetadata) => (await getImage({ src: image, width: 80, height: 80, fit: 'cover', format: 'webp' })).src;
const tile = (href: string) => tileFor(href)?.src ?? '';
/** A cover for the search page's results, its shape kept, at twice the width it's shown. */
const small = async (image: ImageMetadata) => (await getImage({ src: image, width: Math.min(400, image.width), format: 'webp' })).src;
/** A page's picture, whole: the channel banner painted for it if it has one (the others are crops of its block
 *  art), else its block art, as the plaza's own 512px original rather than the tiles' small copy. */
const picture = (href: string) => {
  const channel = channelFor(href);
  if (channel?.banner) return channel.src;
  return tileFor(href)?.src.replace(/^\/art\/icon\//, '/plaza/icons/');
};
/** The paths on the site's domain an entry links to, such as another repo's site. */
const sitesOf = (links: { url: string }[]) =>
  links.filter((l) => l.url.startsWith(`${SITE.url}/`)).map((l) => new URL(l.url).pathname).filter((p) => p !== '/');

export async function GET() {
  const items: SearchItem[] = [];
  const seen = new Set<string>();
  const add = (item: SearchItem) => {
    if (seen.has(item.href)) return;
    seen.add(item.href);
    items.push(item);
  };

  for (const app of APPS) {
    if (!app.href || app.soon) continue;
    add({ title: app.label, href: app.href, kind: app.href.startsWith('/apps/') || app.href === '/mii/' ? 'App' : 'Page', icon: tile(app.href), thumb: picture(app.href), words: app.description });
  }

  const projects = await getEntries('projects');
  for (const game of GAMES) {
    const entry = game.project ? projects.find((p) => p.id === game.project) : undefined;
    const image = entry?.data.cover ?? gameArt(game.id);
    add({
      title: game.label ?? entry?.data.title ?? game.id,
      href: `/games/${game.id}/`,
      kind: 'Game',
      icon: image ? await thumb(image) : entry ? artPath(entry) : tile('/games/'),
      thumb: image ? await small(image) : entry ? artPath(entry) : picture('/games/'),
      words: [game.description ?? entry?.data.description ?? '', game.by ?? '', ...(entry?.data.tags ?? [])].join(' '),
    });
  }

  // Page ids, where each goes, and (for a section of the home page) the old page whose tile it keeps.
  const pages: [string, string, string?][] = [
    ['blog', '/blogs/'],
    ['projects', '/projects/'],
    ['timeline', '/timeline/'],
    ['about', '/#more', '/about/'],
    ['resume', '/resume/'],
    ['contact', '/#reach', '/contact/'],
    ['newsletter', '/newsletter/'],
    ['credits', '/credits/'],
    ['privacy', '/privacy/'],
  ];
  for (const [id, href, art] of pages) {
    const page = await getPage(id);
    add({ title: page.data.title, href, kind: 'Page', icon: tile(art ?? href), thumb: picture(art ?? href), words: page.data.description });
  }
  add({ title: 'Plaza', href: '/plaza/#0', kind: 'Page', icon: '/apple-touch-icon.png', thumb: '/media/plaza-preview.jpg', words: 'plaza start' });

  for (const entry of await getAllEntries()) {
    add({
      title: entry.data.title,
      href: urlOf(entry),
      kind: KIND[entry.collection],
      icon: entry.data.cover ? await thumb(entry.data.cover) : artPath(entry),
      thumb: entry.data.cover ? await small(entry.data.cover) : artPath(entry),
      sites: sitesOf(entry.data.links),
      words: [entry.data.description, ...entry.data.tags].join(' '),
      date: entry.data.date.valueOf(),
    });
  }

  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
