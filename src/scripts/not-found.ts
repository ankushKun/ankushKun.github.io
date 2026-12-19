// The 404 page's search (pages/404.astro). The address it was sent to becomes a few words for the site's
// AI Search, whose matches are listed in the shell's rows, tagged by what /search.json says they are. The
// closest known page by spelling becomes a "did you mean". Addresses that are only bots probing for
// WordPress or secrets never reach the search.
import { track } from './analytics';
import type { SearchItem } from '../lib/search';

const PROBE = /(^|\/)(wp-|wordpress|xmlrpc|cgi-bin|phpmyadmin|vendor\/|\.git|\.env|\.aws|\.ds_store)|\.(php|asp|aspx|jsp|cgi|sql|bak|ini|log|ya?ml)$/i;
const STOP = new Set(['index', 'html', 'htm', 'the', 'and', 'for', 'www', 'amp', 'utm']);
const SHOWN = 5;
/** Results this far below the best one are left out: search scores every page, and a clear match should stand alone. */
const NEAR = 0.12;
/** Words taken from an address are often noise, so their search is shown only when its best match is this good. */
const SURE = 0.6;
/** How alike two addresses must be (0 to 1) to be offered as "did you mean". */
const LIKE = 0.6;

const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** A few words from the address to search with, or null for a probe or an address with no words. */
export function queryFrom(path: string): string | null {
  const text = decode(path);
  if (PROBE.test(text)) return null;
  const words = text
    .toLowerCase()
    .replace(/\.[a-z0-9]{1,5}$/, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => /[a-z]/.test(w) && w.length > 1 && !STOP.has(w) && !/^[0-9a-f]{12,}$/.test(w));
  const unique = [...new Set(words)].slice(0, 8);
  return unique.some((w) => w.length > 2) ? unique.join(' ') : null;
}

/** An address as compared: lowercase, no hash, index or extension, no trailing slash. */
const norm = (path: string) => {
  const p = decode(path)
    .toLowerCase()
    .replace(/#.*$/, '')
    .replace(/[\s_]+/g, '-')
    .replace(/\/{2,}/g, '/')
    .replace(/\.(html?|php|aspx?)$/, '')
    .replace(/\/index$/, '');
  return p.length > 1 ? p.replace(/\/$/, '') : p;
};

function distance(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length];
}
const alike = (a: string, b: string) => 1 - distance(a, b) / Math.max(a.length, b.length, 1);
const last = (p: string) => p.slice(p.lastIndexOf('/') + 1);

/** The known page spelled most like the address, or the section it sits under. */
export function suggestionFor(path: string, items: SearchItem[]): { item: SearchItem; kind: 'match' | 'section' } | null {
  const here = norm(path);
  if (here === '/') return null;
  let best: { item: SearchItem; score: number } | null = null;
  for (const item of items) {
    const there = norm(item.href);
    if (there === '/') continue;
    // The whole address counts a little more than its last part, so an exact path wins a tie.
    const score = Math.max(alike(here, there), alike(last(here), last(there)) - 0.01);
    if (!best || score > best.score) best = { item, score };
  }
  if (best && best.score >= LIKE) return { item: best.item, kind: 'match' };
  const section = items.find((i) => norm(i.href) !== '/' && here.startsWith(`${norm(i.href)}/`));
  return section ? { item: section, kind: 'section' } : null;
}

interface Found {
  url: string;
  title: string;
  score: number;
}

function init() {
  const root = document.querySelector<HTMLElement>('[data-not-found]');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';
  const api = root.dataset.search ?? '';
  const form = root.querySelector<HTMLFormElement>('[data-lost-form]')!;
  const input = form.querySelector('input')!;
  const found = root.querySelector<HTMLElement>('[data-lost-found]')!;
  const list = root.querySelector<HTMLElement>('[data-lost-list]')!;
  const recent = root.querySelector<HTMLElement>('[data-lost-recent]')!;
  const suggest = root.querySelector<HTMLElement>('[data-lost-suggest]')!;
  const path = location.pathname;

  root.querySelector('[data-lost-path]')!.textContent = decode(path);
  form.hidden = false;

  const known: Promise<SearchItem[]> = fetch('/search.json')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []);
  const byPath = known.then((items) => new Map(items.map((i) => [norm(i.href), i])));

  const link = (href: string, text: string, via: 'suggestion' | 'result', rank: number) => {
    const a = document.createElement('a');
    a.href = href;
    a.addEventListener('click', () => track('not_found_followed', { href, via, rank }));
    a.textContent = text;
    return a;
  };

  const row = (href: string, tag: string, title: string, rank: number) => {
    const li = document.createElement('li');
    const a = link(href, '', 'result', rank);
    for (const [cls, text] of [
      ['rows-tag light', tag],
      ['rows-title light', title],
    ]) {
      const span = document.createElement('span');
      span.className = cls;
      span.textContent = text;
      a.append(span);
    }
    li.append(a);
    return li;
  };

  let asked = 0;
  async function search(query: string, typed: boolean) {
    const mine = ++asked;
    found.hidden = false;
    found.setAttribute('aria-busy', 'true');
    list.replaceChildren(
      ...Array.from({ length: SHOWN }, () => {
        const li = document.createElement('li');
        li.className = 'rows-wait';
        return li;
      }),
    );
    let results: Found[] = [];
    let failed = false;
    try {
      const res = await fetch(`${api}?format=json&q=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`search answered ${res.status}`);
      results = (await res.json()).results ?? [];
    } catch {
      failed = true;
    }
    const items = await byPath;
    if (mine !== asked) return;
    const here = norm(path);
    const top = results[0]?.score ?? 0;
    if (!typed && top < SURE) results = [];
    const rows = results
      .filter((r) => (r.score ?? top) >= top - NEAR)
      .map((r) => new URL(r.url, location.origin).pathname)
      .filter((p, i, all) => norm(p) !== here && all.indexOf(p) === i)
      .slice(0, SHOWN)
      .map((p, i) => {
        const item = items.get(norm(p));
        const title = item?.title ?? results.find((r) => new URL(r.url, location.origin).pathname === p)?.title ?? p;
        const tag = item ? item.kind.toLowerCase() : (p.split('/')[1] ?? 'page');
        return row(p, tag, title, i + 1);
      });
    found.removeAttribute('aria-busy');
    track('not_found_searched', { query, results: rows.length, typed, failed });
    if (rows.length) {
      list.replaceChildren(...rows);
      recent.hidden = true;
      return;
    }
    // Nothing to show: an address's own words that found nothing say nothing; a typed search says so.
    recent.hidden = false;
    if (!typed) {
      found.hidden = true;
      list.replaceChildren();
      return;
    }
    const none = document.createElement('li');
    none.className = 'rows-none light';
    none.textContent = failed ? "Search isn't answering right now. The newest pages are below." : `Nothing on the site matches "${query}".`;
    list.replaceChildren(none);
  }

  known.then((items) => {
    const hit = suggestionFor(path, items);
    if (!hit) return;
    suggest.replaceChildren(
      document.createTextNode(hit.kind === 'match' ? ' Did you mean ' : ' Try '),
      link(hit.item.href, hit.item.title, 'suggestion', 1),
      document.createTextNode(hit.kind === 'match' ? '?' : ' instead.'),
    );
    suggest.hidden = false;
  });

  const query = queryFrom(path);
  if (query) {
    input.value = query;
    search(query, false);
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) search(q, true);
    else input.focus();
  });
}

document.addEventListener('astro:page-load', init);
