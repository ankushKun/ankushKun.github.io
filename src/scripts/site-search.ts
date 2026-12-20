// The search page (pages/search.astro). Its form goes through the router to /search/?q=, and each time the
// page loads with a query this asks Cloudflare's Search for Agents (SITE_SEARCH), whose answer is Markdown:
// the best passages of the site, each under a "## <url> (score: n)" line. They're gathered by page (it
// indexed some under more than one address), titled and pictured from /search.json where it
// knows the page, and shown with the passage around the words searched for, which are bolded. "I'm feeling
// lucky" goes straight to the first page, or with nothing typed to an entry at random. Under every search, after
// its results or in their place when it finds nothing, comes recent activity: the newest entries (in the page)
// and the latest tweets, in one list by date. The field suggests as you type (search-suggest.ts), and every
// search that found something is kept for those suggestions.
import { navigate } from 'astro:transitions/client';
import { track } from './analytics';
import { recentTweets } from './recent-tweets';
import { attachSuggest, remember, siteItems } from './search-suggest';
import type { SearchItem } from '../lib/search';

interface Hit {
  /** The page's address as indexed, and its path here. */
  url: URL;
  path: string;
  /** Its passages, best first, as plain text. */
  texts: string[];
  /** From a passage's front matter, where it has one; `image` is the page's share picture. */
  title?: string;
  description?: string;
  image?: string;
}

const HEAD = /^## (https?:\/\/\S+) \(score: [\d.]+\)\s*$/;
/** How many tweets join recent activity. */
const TWEETS = 5;
/** How much of a passage is shown around the first word found, in characters. */
const SNIPPET = 220;
const BEFORE = 70;

/** A path as compared: lowercase, no trailing slash. */
const norm = (path: string) => path.toLowerCase().replace(/\/+$/, '') || '/';

/** Markdown down to the words a reader would see. */
function plain(md: string) {
  return md
    .replace(/```[\s\S]*?(```|$)/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\(opens in a new tab\)/g, '')
    .replace(/^\s{0,3}(#{1,6}|[*+-]|\d+\.|>)\s+/gm, '')
    .replace(/(\*\*|__|\*|`)(.+?)\1/g, '$2')
    .replace(/\\([\\`*_{}[\]()#+\-.!|])/g, '$1')
    .replace(/\bSkip to content\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The Markdown answer as pages, in the order of their best passage. */
export function parse(md: string): Hit[] {
  const pages = new Map<string, Hit>();
  let hit: Hit | null = null;
  let lines: string[] = [];
  const field = (front: string, name: string) =>
    new RegExp(`^${name}:\\s*(.+)$`, 'm').exec(front)?.[1].trim().replace(/^(['"])(.*)\1$/, '$2');
  // A passage's lines, once the next one starts. Those before the first (the answer's own heading) go.
  const flush = () => {
    let text = lines.join('\n').trim();
    lines = [];
    if (!hit) return;
    const front = /^---\n([\s\S]*?)\n---\n?/.exec(text);
    if (front) {
      hit.title ??= field(front[1], 'title');
      hit.description ??= field(front[1], 'description');
      hit.image ??= field(front[1], 'image');
      text = text.slice(front[0].length);
    }
    hit.title ??= /^# (.+)$/m.exec(text)?.[1].trim();
    const words = plain(text);
    if (words) hit.texts.push(words);
  };
  for (const line of md.split('\n')) {
    const head = HEAD.exec(line);
    if (!head) {
      lines.push(line);
      continue;
    }
    flush();
    const url = new URL(head[1]);
    // One page however it was reached: a folder with or without its slash or its index.html, and a page
    // with or without .html, as GitHub Pages serves them all. Its link is the folder with its slash
    // when that was indexed, else the address as indexed.
    const path = url.pathname.replace(/\/index\.html?$/i, '/');
    const key = norm(path.replace(/\.html?$/i, ''));
    hit = pages.get(key) ?? null;
    if (!hit) {
      hit = { url, path, texts: [] };
      pages.set(key, hit);
    } else if (path.endsWith('/') && !hit.path.endsWith('/')) hit.path = path;
  }
  flush();
  return [...pages.values()];
}

/** The words searched for, to find and bold. */
const wordsOf = (query: string) => [...new Set(query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1))];

/** The part of a page's passages that shows the words searched for, or its description, or its start. */
function snippetOf(hit: Hit, words: string[]) {
  for (const text of hit.texts) {
    const lower = text.toLowerCase();
    const at = Math.min(...words.map((w) => lower.indexOf(w)).filter((i) => i >= 0));
    if (!Number.isFinite(at)) continue;
    // From a word boundary a little before the first word found, to one about a snippet's length on.
    let start = Math.max(0, at - BEFORE);
    if (start > 0) start = Math.min(at, text.indexOf(' ', start) + 1 || start);
    let end = Math.min(text.length, start + SNIPPET);
    if (end < text.length) end = Math.max(text.lastIndexOf(' ', end), at + 1);
    return `${start > 0 ? '... ' : ''}${text.slice(start, end)}${end < text.length ? ' ...' : ''}`;
  }
  const text = hit.description ?? hit.texts[0] ?? '';
  return text.length > SNIPPET ? `${text.slice(0, Math.max(text.lastIndexOf(' ', SNIPPET), 1))} ...` : text;
}

/** Text with the words searched for in bold, as nodes. */
function bolded(text: string, words: string[]) {
  if (!words.length) return [document.createTextNode(text)];
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return text.split(new RegExp(`((?<![\\p{L}\\p{N}])(?:${escaped.join('|')})[\\p{L}\\p{N}]*)`, 'giu')).map((part, i) => {
    if (i % 2 === 0) return document.createTextNode(part);
    return Object.assign(document.createElement('b'), { textContent: part });
  });
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, ...children: (Node | string)[]) => {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
};

const dateOf = (ms: number) => new Date(ms).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

interface Known {
  /** The site's pages by path. A page's own item wins over a section of it (/#reach is a part of the home
   *  page, /plaza/#0 is the plaza), and the home page is left to the site's name. */
  pages: Map<string, SearchItem>;
  /** Other sites under the domain (/3dsDL/), each with the entry about it, longest path first. */
  sites: [string, SearchItem][];
}

let known: Promise<Known> | null = null;
const knownPages = () =>
  (known ??= siteItems().then((items) => {
      const pages = new Map<string, SearchItem>();
      for (const item of [...items].sort((a, b) => Number(a.href.includes('#')) - Number(b.href.includes('#')))) {
        const path = norm(new URL(item.href, location.origin).pathname);
        if (path !== '/' && !pages.has(path)) pages.set(path, item);
      }
      const sites = items
        .flatMap((item) => (item.sites ?? []).map((path) => [`${norm(path)}/`, item] as [string, SearchItem]))
        .sort((a, b) => b[0].length - a[0].length);
      return { pages, sites };
    }));

/** A result's picture: the site's own for its pages (`home` for the home page); for a page of another site
 *  under the domain, the picture of the entry about that site; else the share picture the page names. */
function pictureOf(hit: Hit, { pages, sites }: Known, home?: string) {
  const path = norm(hit.path);
  if (path === '/') return home ?? hit.image;
  const page = pages.get(path);
  if (page) return page.thumb ?? hit.image;
  return sites.find(([site]) => `${path}/`.startsWith(site))?.[1].thumb ?? hit.image;
}

/** Answers already had this visit, so going back to a search shows it at once. */
const answers = new Map<string, Promise<Hit[]>>();
function ask(api: string, query: string) {
  const key = query.toLowerCase();
  let answer = answers.get(key);
  if (!answer) {
    answer = fetch(`${api}?q=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(10000) })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`search answered ${r.status}`))))
      .then(parse);
    answers.set(key, answer);
    answer.catch(() => answers.delete(key));
  }
  return answer;
}

/** Recent activity shown, and the latest tweets slotted in among its entries by date, newest first, each in
 *  the results' shape: the picture (or the pixel bird) beside the post, what it quotes, and its address. */
async function showRecent(root: HTMLElement) {
  const block = root.querySelector<HTMLElement>('[data-find-more]')!;
  const list = block.querySelector<HTMLElement>('[data-find-recent]')!;
  block.hidden = false;
  if (block.dataset.tweets) return;
  block.dataset.tweets = 'in';
  const posts = (await recentTweets()).slice(0, TWEETS);
  if (!root.isConnected) return;
  if (!posts.length) return void delete block.dataset.tweets;
  for (const post of posts) {
    const link = el('a', 'find-tweet', post.text || 'A photo');
    Object.assign(link, { href: post.url, target: '_blank', rel: 'noopener' });
    const text = el('div', 'find-text', link);
    if (post.quote) text.append(el('p', 'find-quote', el('b', '', `@${post.quote.author}`), ` ${post.quote.text}`));
    text.append(el('p', 'find-url', `${post.url.replace(/^https:\/\//, '')} - ${dateOf(post.date * 1000)}`));
    const img = Object.assign(new Image(), { src: post.image ?? block.dataset.icon ?? '', alt: '', decoding: 'async', loading: 'lazy' });
    const thumb = el('a', post.image ? 'find-thumb' : 'find-thumb is-icon', img);
    Object.assign(thumb, { href: post.url, target: '_blank', rel: 'noopener', tabIndex: -1 });
    thumb.setAttribute('aria-hidden', 'true');
    img.addEventListener('error', () => thumb.remove());
    const item = el('li', 'find-item', text, thumb);
    item.dataset.date = String(post.date * 1000);
    const later = [...list.children].find((li) => Number((li as HTMLElement).dataset.date) < post.date * 1000);
    list.insertBefore(item, later ?? null);
  }
}

let asked = 0;

async function run(root: HTMLElement, query: string, lucky: boolean) {
  const mine = ++asked;
  const stats = root.querySelector<HTMLElement>('[data-find-stats]')!;
  const list = root.querySelector<HTMLElement>('[data-find-list]')!;
  const more = root.querySelector<HTMLElement>('[data-find-more]')!;
  more.hidden = true;
  stats.replaceChildren();
  list.replaceChildren(...Array.from({ length: 3 }, () => el('li', 'find-wait')));
  root.querySelector('[data-find-results]')!.setAttribute('aria-busy', 'true');

  const started = performance.now();
  let hits: Hit[] = [];
  let failed = false;
  try {
    hits = await ask(root.dataset.api ?? '', query);
  } catch {
    failed = true;
  }
  const known = await knownPages();
  const { pages } = known;
  if (mine !== asked || !root.isConnected) return;
  const seconds = ((performance.now() - started) / 1000).toFixed(2);
  root.querySelector('[data-find-results]')!.removeAttribute('aria-busy');
  track('site_searched', { query: query.slice(0, 100), results: hits.length, lucky, failed });
  remember(query, hits.length);

  const first = hits[0];
  if (lucky && first) {
    track('site_search_followed', { href: first.path, rank: 1, lucky: true });
    // Pages of the site go through the router; the other repos under the domain load as themselves.
    if (pages.has(norm(first.path))) void navigate(first.path, { history: 'replace' });
    else location.replace(first.path);
    return;
  }

  if (failed || !hits.length) {
    if (failed) stats.textContent = "Search isn't answering right now. Try again in a moment.";
    else stats.replaceChildren('Your search - ', el('b', '', query), ' - did not match any pages.');
    list.replaceChildren();
    void showRecent(root);
    return;
  }

  const words = wordsOf(query);
  stats.replaceChildren(`results 1 - ${hits.length} for `, el('b', '', query), ` (${seconds} seconds)`);
  list.replaceChildren(
    ...hits.map((hit, i) => {
      const page = pages.get(norm(hit.path));
      const title = page?.title ?? hit.title ?? (hit.path === '/' ? (root.dataset.site ?? hit.url.host) : decodeURIComponent(hit.path.split('/').filter(Boolean).pop()!).replace(/\.html?$/i, ''));
      const follow = () => track('site_search_followed', { href: hit.path, rank: i + 1, lucky: false });
      const link = el('a', 'find-title', title);
      link.href = hit.path;
      link.addEventListener('click', follow);
      const address = `${hit.url.host}${hit.path}${page?.date ? ` - ${dateOf(page.date)}` : ''}`;
      const item = el('li', 'find-item', el('div', 'find-text', link, el('p', 'find-snippet', ...bolded(snippetOf(hit, words), words)), el('p', 'find-url', address)));
      // Its picture beside it, at its own shape, as a second way in that the keyboard and screen readers skip.
      const src = pictureOf(hit, known, root.dataset.home);
      if (src) {
        const thumb = el('a', 'find-thumb', Object.assign(new Image(), { src, alt: '', decoding: 'async', loading: 'lazy' }));
        thumb.href = hit.path;
        thumb.tabIndex = -1;
        thumb.setAttribute('aria-hidden', 'true');
        thumb.addEventListener('click', follow);
        thumb.querySelector('img')!.addEventListener('error', () => thumb.remove());
        item.append(thumb);
      }
      return item;
    }),
  );
  void showRecent(root);
}

/** "I'm feeling lucky" with nothing typed: one of the site's entries, at random. */
async function anyEntry(root: HTMLElement) {
  const entries = (await siteItems()).filter((item) => item.date);
  const entry = entries[Math.floor(Math.random() * entries.length)];
  if (!entry || !root.isConnected) return;
  track('site_search_followed', { href: entry.href, rank: 0, lucky: true });
  void navigate(entry.href, { history: 'replace' });
}

document.addEventListener('astro:page-load', () => {
  const root = document.querySelector<HTMLElement>('[data-find]');
  if (!root) return;
  const params = new URLSearchParams(location.search);
  const query = (params.get('q') ?? '').trim().replace(/\s+/g, ' ');
  const input = root.querySelector<HTMLInputElement>('input[name="q"]')!;
  input.value = query;
  root.dataset.state = query ? 'results' : 'home';
  attachSuggest(root);
  if (!query) {
    if (params.has('lucky')) return void anyEntry(root);
    if (matchMedia('(pointer: fine)').matches) input.focus();
    return;
  }
  document.title = `${query} - ${document.title}`;
  void run(root, query, params.has('lucky'));
});
