// The search page's suggestions (pages/search.astro). As you type, a list drops from the field:
//   - what others searched for that starts the same way, with how many pages it found, kept on the live
//     apps' GUN relay under its first two characters (search/queries/<two>), each pair loaded only once
//     a search starts with it, so a visit reads a sliver of them,
//   - the word being typed completed from the site's own words (titles and descriptions in /search.json),
//   - the pages whose titles match, from the quick search, which open the page.
// Arrows move through it, filling the field with a search; Enter or a press searches it or opens the page.
// Only searches that found something are kept, and only ones made of the site's words are suggested, so
// nothing typed at random is shown to the next visitor.
import { navigate } from 'astro:transitions/client';
import { pagesMatching } from '../components/search/search';
import type { SearchItem } from '../lib/search';
import { track } from './analytics';

const SEARCHES = 4;
const WORDS = 4;
const PAGES = 3;
/** The longest search kept. */
const MAX = 60;

let items: Promise<SearchItem[]> | null = null;
/** /search.json, fetched once a visit. */
export const siteItems = () =>
  (items ??= fetch('/search.json')
    .then((r) => (r.ok ? (r.json() as Promise<SearchItem[]>) : []))
    .catch(() => []));

/** A search as kept and compared: lowercase, single spaces, at most MAX characters. */
export const normalize = (q: string) => q.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, MAX);

/** The words of a text worth completing to: lowercase, accents dropped, three letters or more. */
const wordsOf = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 3);

/** The site's words, most used first, a title's counting three times. */
let vocab: Promise<string[]> | null = null;
const vocabulary = () =>
  (vocab ??= siteItems().then((list) => {
    const count = new Map<string, number>();
    for (const item of list) {
      for (const w of wordsOf(item.title)) count.set(w, (count.get(w) ?? 0) + 3);
      for (const w of wordsOf(item.words)) count.set(w, (count.get(w) ?? 0) + 1);
    }
    return [...count].sort((a, b) => b[1] - a[1]).map(([w]) => w);
  }));

/** Whether every word of a search starts one of the site's words. */
const ofSite = (q: string, words: string[]) => wordsOf(q).every((w) => words.some((v) => v.startsWith(w)));

interface Past {
  q: string;
  /** Pages it found, and how many times it was searched. */
  n: number;
  c: number;
  at: number;
}

const relay = () => import('../components/live/relay');
const bucketOf = (q: string) => q.slice(0, 2).replace(/[^a-z0-9]/g, '_');

/** Past searches by their first two characters, each read from the relay the first time a search starts so. */
const buckets = new Map<string, Map<string, Past>>();
/** Shows the list again when a bucket's searches arrive, for the field on the page now. */
let refresh: (() => void) | null = null;

function bucket(pair: string) {
  let found = buckets.get(pair);
  if (found) return found;
  const searches = (found = new Map<string, Past>());
  buckets.set(pair, searches);
  void relay().then(({ node, parse, clampTime }) =>
    node(`search/queries/${pair}`)
      .map()
      .once((data, key) => {
        const fields = parse(data);
        const n = Number(fields?.n);
        const c = Number(fields?.c);
        if (!fields || key !== normalize(key) || key.length < 2 || !(n > 0) || !(c > 0)) return;
        searches.set(key, { q: key, n: Math.min(n, 99), c: Math.min(c, 1e6), at: clampTime(fields.at) });
        refresh?.();
      }),
  );
  return searches;
}

/** Searches this tab has already counted, so going back to one or reloading it doesn't count it again. */
const KEPT = 'searches_kept';
function counted(q: string) {
  try {
    const kept: string[] = JSON.parse(sessionStorage.getItem(KEPT) ?? '[]');
    if (kept.includes(q)) return true;
    sessionStorage.setItem(KEPT, JSON.stringify([...kept, q].slice(-50)));
  } catch {}
  return false;
}

/** Keeps a search that found something, counting it once more (once a session). */
export function remember(query: string, found: number) {
  const q = normalize(query);
  if (q.length < 2 || !found) return;
  // `pnpm dev` reads the live relay but writes to it only when pointed at another (PUBLIC_CHAT_RELAY).
  if (import.meta.env.DEV && !import.meta.env.PUBLIC_CHAT_RELAY) return;
  if (counted(q)) return;
  const pair = bucketOf(q);
  const before = buckets.get(pair)?.get(q);
  buckets.get(pair)?.set(q, { q, n: found, c: (before?.c ?? 0) + 1, at: Date.now() });
  void relay().then(({ node, parse }) => {
    const kept = node(`search/queries/${pair}`).get(q);
    kept.once((data) => {
      const c = Math.min(Number(parse(data)?.c) || 0, 1e6) + 1;
      kept.put({ n: found, c, at: Date.now() });
    });
  });
}

interface Option {
  kind: 'past' | 'word' | 'page';
  text: string;
  href?: string;
  tag?: string;
  found?: number;
}

const span = (className: string, ...children: (Node | string)[]) => {
  const el = document.createElement('span');
  el.className = className;
  el.append(...children);
  return el;
};

/** Wires the suggestions to the search page's field. */
export function attachSuggest(root: HTMLElement) {
  const input = root.querySelector<HTMLInputElement>('input[name="q"]')!;
  const list = root.querySelector<HTMLUListElement>('[data-find-suggest]')!;
  const icon = root.querySelector<HTMLTemplateElement>('[data-find-icon]')!.content;
  let typed = input.value;
  let options: Option[] = [];
  let active = -1;
  let asked = 0;

  const close = () => {
    asked++;
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  };

  /** Highlights an option; a search fills the field, as you'd type it, unless only pointed at. */
  const select = (i: number, fill = true) => {
    active = i;
    for (const li of list.children) li.setAttribute('aria-selected', String(Number((li as HTMLElement).dataset.index) === i));
    if (i >= 0) input.setAttribute('aria-activedescendant', `find-opt-${i}`);
    else input.removeAttribute('aria-activedescendant');
    if (!fill) return;
    const o = options[i];
    if (o && o.kind !== 'page') input.value = o.text;
    else if (i < 0) input.value = typed;
  };

  const render = () => {
    if (!options.length || document.activeElement !== input) return close();
    const q = normalize(typed);
    list.replaceChildren(
      ...options.map((o, i) => {
        const li = document.createElement('li');
        li.id = `find-opt-${i}`;
        li.className = o.kind === 'page' ? 'find-option find-option-page' : 'find-option';
        li.dataset.index = String(i);
        li.setAttribute('role', 'option');
        if (o.kind === 'page') li.append(span('find-option-tag', o.tag ?? ''), span('find-option-text', o.text));
        else {
          // What was typed stays plain and the rest is bold, as search engines suggested.
          const typedPart = o.text.startsWith(q) ? q : '';
          const text = span('find-option-text', typedPart, Object.assign(document.createElement('b'), { textContent: o.text.slice(typedPart.length) }));
          li.append(icon.cloneNode(true), text);
          if (o.found) li.append(span('find-option-count', `${o.found} result${o.found === 1 ? '' : 's'}`));
        }
        return li;
      }),
    );
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    select(active, false);
  };

  const update = async () => {
    const mine = ++asked;
    typed = input.value;
    const q = normalize(typed);
    if (!q) return close();
    const [words, pages] = await Promise.all([vocabulary(), pagesMatching(typed, PAGES)]);
    if (mine !== asked) return;
    const past = [...(q.length >= 2 ? bucket(bucketOf(q)).values() : [])]
      .filter((p) => p.q.startsWith(q) && p.q !== q && ofSite(p.q, words))
      .sort((a, b) => b.c - a.c || b.at - a.at)
      .slice(0, SEARCHES);
    // The last word, completed: the words before it kept as typed.
    const head = q.slice(0, q.lastIndexOf(' ') + 1);
    const last = q.slice(head.length);
    const taken = new Set(past.map((p) => p.q));
    const completed =
      last.length >= 2
        ? words
            .filter((w) => w.startsWith(last) && w !== last)
            .map((w) => head + w)
            .filter((s) => !taken.has(s))
            .slice(0, Math.max(WORDS - past.length, 2))
        : [];
    options = [
      ...past.map((p): Option => ({ kind: 'past', text: p.q, found: p.n })),
      ...completed.map((text): Option => ({ kind: 'word', text })),
      ...pages.map((p): Option => ({ kind: 'page', text: p.title, href: p.href, tag: p.kind.toLowerCase() })),
    ];
    active = -1;
    render();
  };

  const pick = (o: Option) => {
    track('search_suggestion_picked', { kind: o.kind });
    close();
    if (o.kind === 'page') {
      void navigate(o.href!);
      return;
    }
    input.value = o.text;
    input.form!.requestSubmit(input.form!.querySelector<HTMLButtonElement>('button[type="submit"]:not([name])'));
  };

  refresh = () => {
    if (document.activeElement === input && active < 0 && root.isConnected) void update();
  };

  input.addEventListener('input', () => void update());
  input.addEventListener('focus', () => input.value.trim() && void update());
  input.addEventListener('blur', close);
  input.form!.addEventListener('submit', close);
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (list.hidden) {
      if (e.key === 'ArrowDown' && input.value.trim()) {
        e.preventDefault();
        void update();
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      let i = active + (e.key === 'ArrowDown' ? 1 : -1);
      if (i >= options.length) i = -1;
      if (i < -1) i = options.length - 1;
      select(i);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      input.value = typed;
      close();
    } else if (e.key === 'Enter' && options[active]) {
      e.preventDefault();
      pick(options[active]);
    }
  });
  // A press on the list keeps the field focused, so the list stays until the press lands.
  list.addEventListener('pointerdown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const li = (e.target as Element).closest<HTMLElement>('.find-option');
    const o = li && options[Number(li.dataset.index)];
    if (o) pick(o);
  });
  list.addEventListener('pointermove', (e) => {
    const li = (e.target as Element).closest<HTMLElement>('.find-option');
    if (li && Number(li.dataset.index) !== active) select(Number(li.dataset.index), false);
  });
}
