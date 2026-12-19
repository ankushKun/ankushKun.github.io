// IndexNow (indexnow.org): tells Bing, Yandex, Seznam, Naver and the other IndexNow engines which pages changed, so
// they recrawl them soon rather than whenever they next read the sitemap. Google doesn't take part; it reads the
// sitemap. Every URL has to be on this site's host, where INDEXNOW_KEY is served (/indexnow.txt).
//
//   node scripts/indexnow.mjs changed   prints the request body for the pages in dist/sitemap.xml that are new, or
//                                       whose lastmod changed, since the live sitemap (nothing if none); the deploy
//                                       workflow sends it once the new build is live
//   node scripts/indexnow.mjs all       sends every page of every sitemap the live robots.txt lists
import { readFileSync } from 'node:fs';
import { INDEXNOW_KEY, SITE } from '../src/site.ts';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const host = new URL(SITE.url).host;

/** Each <url> in a sitemap, as loc -> lastmod ('' when it has none). */
const pages = (xml) =>
  new Map(
    [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, url]) => [
      url.match(/<loc>\s*([^<\s]+)\s*<\/loc>/)?.[1],
      url.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/)?.[1] ?? '',
    ]),
  );

const body = (urls) =>
  JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE.url}/indexnow.txt`, urlList: urls.slice(0, 10000) });

const text = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
};

const mode = process.argv[2];

if (mode === 'changed') {
  const next = pages(readFileSync('dist/sitemap.xml', 'utf8'));
  // Without the live sitemap there's nothing to compare with, so send nothing rather than everything.
  const live = await text(`${SITE.url}/sitemap.xml`).then(pages, () => null);
  const urls = live ? [...next].filter(([loc, mod]) => live.get(loc) !== mod).map(([loc]) => loc) : [];
  if (urls.length) process.stdout.write(body(urls));
} else if (mode === 'all') {
  const robots = await text(`${SITE.url}/robots.txt`);
  const sitemaps = [...robots.matchAll(/^Sitemap:\s*(\S+)/gim)].map(([, url]) => url);
  const urls = [];
  for (const sitemap of sitemaps) urls.push(...pages(await text(sitemap)).keys());
  const mine = [...new Set(urls)].filter((url) => new URL(url).host === host);
  const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: body(mine) });
  console.log(`IndexNow: ${res.status} for ${mine.length} pages from ${sitemaps.length} sitemaps`);
  if (!res.ok) process.exit(1);
} else {
  console.error('Usage: node scripts/indexnow.mjs changed|all');
  process.exit(2);
}
