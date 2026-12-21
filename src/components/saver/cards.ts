// What shows up around the screen saver's clock: my latest posts on X and repos on GitHub, entries from the
// site, bits about me, 88x31 buttons, my Mii, and what the plaza's Miis say (the chat's latest messages and
// drawings, and Paint's days). They come round as the plaza's bubbles do (plaza/rotation.ts): every kind gets
// an equal share, never the same one twice running. Each lands somewhere free, clear of the clock, the title,
// the buttons and the others, fades in, stays a while and fades out, never moving, so the clock keeps the eye.
// Pointed at or focused, it waits.
import { extAttrs } from '../../lib/external';
import { recentTweets } from '../../scripts/recent-tweets';
import { SOCIALS } from '../../site';
import type { Chatter } from '../plaza/chatter';
import { Rotation } from '../plaza/rotation';
import type { PlazaPost } from '../plaza/types';

export interface Card {
  /** What kind of thing it is, for its share of turns. */
  kind: string;
  /** How it's drawn: a note (a line on where it's from, a title, words) unless said otherwise. */
  look?: 'mii' | 'paper' | 'button' | 'banner';
  href: string;
  icon?: string;
  label: string;
  /** When it's from (ms), said as how long ago. */
  when?: number;
  title?: string;
  text?: string;
  /** What a post quotes, and whose it is. */
  quote?: { author: string; text: string };
  image?: string;
  /** `image` is a chat drawing: black ink with no paper of its own. */
  ink?: string;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Most up at once, on a phone and on a big screen, and how long each stays (ms, at least, and up to as much again of `MORE`). */
const MOST = { phone: 1, desktop: 3 };
const STAY = 20_000;
const MORE = 10_000;
/** Between one and the next (ms), as above. */
const EVERY = 5_000;
const EVERY_MORE = 4_000;
/** How long one takes to fade in or out (ms). */
const FADE = 1_600;
/** Kept clear around each card and along the edges of the screen (px). */
const GAP = 28;
/** Paint's drawings a visit reads. */
const SKETCHES = 4;
/** The chat and Paint, with the relay and the Mii maker behind them, load once the first cards are up. */
const LATER = 6_000;

const deck = new Rotation<Card>((c) => c.kind);

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_557_600],
  ['month', 2_629_800],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];
const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });
function ago(when: number) {
  const seconds = Math.max(0, (Date.now() - when) / 1000);
  const [unit, size] = UNITS.find(([, s]) => seconds >= s) ?? ['minute', 60];
  return relative.format(-Math.floor(seconds / size), unit);
}

type Repo = { name: string; description: string | null; html_url: string; pushed_at: string; fork: boolean; archived: boolean };
/** My repos, the one pushed to last first (GitHub's public API, 60 asks an hour for each visitor). */
async function repos(): Promise<Card[]> {
  const user = SOCIALS.find((s) => s.platform === 'GitHub')!.handle.slice(1);
  const res = await fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=20`);
  if (!res.ok) throw new Error(`GitHub: ${res.status}`);
  return ((await res.json()) as Repo[])
    .filter((r) => !r.fork && !r.archived && r.description)
    .slice(0, 8)
    .map((r) => ({ kind: 'github', href: r.html_url, icon: '/icons/github.png', label: 'github', when: Date.parse(r.pushed_at), title: r.name, text: r.description! }));
}

async function tweets(): Promise<Card[]> {
  return (await recentTweets()).map((p) => ({
    kind: 'tweet',
    href: p.url,
    icon: '/icons/twitter.png',
    label: 'twitter',
    when: p.date * 1000,
    text: p.text,
    quote: p.quote,
    image: p.image,
  }));
}

/** The sources read once a visit, each joining as it arrives; the newest of the site's entries, my posts and my repos go first. */
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  const join = (name: string, cards: Promise<Card[]>) =>
    cards.then(
      (list) => list.forEach((c, i) => deck.add(c, i === 0)),
      (err: unknown) => console.warn(`Screen saver: no ${name}`, err),
    );
  void join('posts', tweets());
  void join('repos', repos());
  void join('cards', fetch('/saver.json').then((r) => r.json()));
}

let sketched = false;
function sketch() {
  if (sketched) return;
  sketched = true;
  import('../plaza/sketch')
    .then(({ sketches }) => sketches(SKETCHES, (s) => deck.add({ kind: 'paint', look: 'paper', href: s.href, label: s.prompt, image: s.wide })))
    .catch((err: unknown) => console.warn('Screen saver: no drawings', err));
}

/** A chat message as the plaza would say it, by its sender's Mii. */
const said = (post: PlazaPost): Card => ({
  kind: 'chat',
  look: 'mii',
  href: post.href,
  label: post.tag,
  text: post.drawing ? undefined : post.text,
  image: post.thumb,
  ink: post.drawing?.src,
});

/** The chat's latest, and whatever is said while the clock is up. */
function listen(signal: AbortSignal) {
  let chatter: Chatter | null = null;
  import('../plaza/chatter')
    .then(({ Chatter }) => {
      if (signal.aborted) return;
      chatter = new Chatter(0, '/apps/chat/', {
        mix: (_kind, posts) => deck.set('chat', posts.map(said)),
        hurry: (post) => deck.add(said(post), true),
      });
    })
    .catch((err: unknown) => console.warn('Screen saver: no chat', err));
  signal.addEventListener('abort', () => {
    if (!chatter) return;
    chatter.stop();
    void import('../chat/portraits').then(({ releasePortraits }) => releasePortraits());
  });
}

/** Text only ever goes in as text: posts and messages come from elsewhere. */
function make<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

/** The card's element, once its pictures are in, so it's measured at its full size. */
async function build(card: Card) {
  const el = make('a', `saver-card is-${card.look ?? 'note'}`);
  el.href = card.href;
  Object.assign(el, extAttrs(card.href));
  el.draggable = false;
  const pictures: HTMLImageElement[] = [];
  const picture = (src: string, className: string, alt = '') => {
    const img = make('img', className);
    img.alt = alt;
    img.src = src;
    pictures.push(img);
    return img;
  };

  if (card.look === 'button' || card.look === 'banner') el.append(picture(card.image!, '', card.label));
  else if (card.look === 'paper') el.append(picture(card.image!, 'saver-art'), make('span', 'saver-caption', card.label));
  else if (card.look === 'mii') {
    if (card.image) el.append(picture(card.image, 'saver-mii'));
    const words = make('span', 'saver-says');
    words.append(make('b', '', card.label), card.ink ? picture(card.ink, 'saver-ink', 'a drawing') : make('span', 'saver-text', card.text));
    el.append(words);
  } else {
    const head = make('span', 'saver-head');
    if (card.icon) head.append(picture(card.icon, ''));
    head.append(make('span', '', card.label));
    if (card.when) head.append(make('time', '', ago(card.when)));
    el.append(head);
    if (card.image) el.append(picture(card.image, 'saver-art'));
    if (card.title) el.append(make('b', '', card.title));
    if (card.text) el.append(make('span', 'saver-text', card.text));
    if (card.quote) {
      const quote = make('span', 'saver-text saver-quote');
      quote.append(make('b', '', `@${card.quote.author}`), ` ${card.quote.text}`);
      el.append(quote);
    }
  }
  await Promise.all(pictures.map((img) => img.decode()));
  return el;
}

/** Somewhere at random for a box this size that keeps clear of `taken`, or null if there's no room. */
function spot(w: number, h: number, taken: Box[]) {
  const [roomX, roomY] = [innerWidth - w - GAP * 2, innerHeight - h - GAP * 2];
  if (roomX < 0 || roomY < 0) return null;
  for (let i = 0; i < 150; i++) {
    const left = GAP + Math.random() * roomX;
    const top = GAP + Math.random() * roomY;
    if (taken.every((b) => left > b.right + GAP || left + w < b.left - GAP || top > b.bottom + GAP || top + h < b.top - GAP)) return { left, top };
  }
  return null;
}

/** Brings cards up in `layer` until `signal` aborts, keeping clear of whatever `avoid` finds. */
export function startCards(layer: HTMLElement, avoid: string, signal: AbortSignal) {
  const up = new Map<Card, HTMLElement>();
  let timer = 0;

  function drop(card: Card) {
    const el = up.get(card);
    if (!el) return;
    if (el.matches(':hover, :focus')) return void setTimeout(() => drop(card), 2_000);
    // It keeps its place until it's gone.
    el.animate([{}, { opacity: 0 }], { duration: FADE, easing: 'ease', fill: 'forwards' }).finished.then(() => {
      el.remove();
      up.delete(card);
    });
  }

  async function show(card: Card) {
    const el = await build(card);
    if (signal.aborted) return;
    layer.append(el);
    const size = { w: el.offsetWidth, h: el.offsetHeight };
    const taken = [...document.querySelectorAll(avoid), ...up.values()].map((b) => b.getBoundingClientRect());
    const at = spot(size.w, size.h, taken);
    if (!at) return el.remove();
    up.set(card, el);
    Object.assign(el.style, { left: `${at.left}px`, top: `${at.top}px` });
    el.animate([{ opacity: 0 }, {}], { duration: FADE, easing: 'ease' });
    setTimeout(() => drop(card), STAY + Math.random() * MORE);
  }

  async function next() {
    const most = innerWidth < 720 ? MOST.phone : MOST.desktop;
    const card = up.size < most && !document.hidden ? deck.peek() : null;
    if (card) {
      deck.skip();
      // One whose picture won't load is passed over.
      if (!up.has(card)) await show(card).catch(() => {});
    }
    if (!signal.aborted) timer = window.setTimeout(next, EVERY + Math.random() * EVERY_MORE);
  }

  load();
  // Once the title and the clock are in place.
  timer = window.setTimeout(next, 1_400);
  const later = window.setTimeout(() => {
    sketch();
    listen(signal);
  }, LATER);
  // Another size of window (going full screen is one): the places picked no longer hold.
  addEventListener(
    'resize',
    () => {
      for (const el of up.values()) el.remove();
      up.clear();
    },
    { signal },
  );
  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    clearTimeout(later);
    // Gone once the layer they're in has faded out (Saver.astro).
    setTimeout(() => up.forEach((el) => el.remove()), 600);
  });
}
