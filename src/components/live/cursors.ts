// Other visitors' cursors on the home page, live over the GUN relay (relay.ts), and how many are here.
// Built to stay light on the relay and on every browser:
//   - Each tab is a random id under a soul for today (live/cursors/<page>/<UTC day>), so a visitor only ever
//     syncs the people here today, not everyone who ever came. A reload keeps the tab's id (`tabId`), so it
//     takes its own cursor back instead of leaving a second one until the first goes stale.
//   - Only a mouse sends where it is: x and y and the time, at most every MOVE_MS and only when it moved.
//     The name, color and layout go once and then with a heartbeat every BEAT_MS, merged into the same
//     node, which also counts the people on touch screens.
//   - Leaving, or hiding the tab, clears the node; anyone silent for STALE_MS is dropped.
//   - Positions are fractions of the page's layout box, so they line up between desktop windows of any
//     size; a cursor shows only to people on the same layout (wide or narrow), where it means the same spot.
// A name shows only for someone who has joined the live apps, which tell them their name is public.
// Turned off (`off()`), you see no one's cursor and send none of yours, but still count as here.
import { agreed, store, STORE } from './store';
import { clampTime, node, parse, str } from './relay';

const MOVE_MS = 120;
const BEAT_MS = 5000;
const STALE_MS = 12000;
const MAX_SHOWN = 30;

interface Peer {
  x: number;
  y: number;
  t: number;
  name: string;
  hue: number;
  wide: boolean;
  el?: HTMLElement;
}

// The classic arrow pointer, as pixels: X its outline, # its fill.
const ARROW = [
  'X..........',
  'XX.........',
  'X#X........',
  'X##X.......',
  'X###X......',
  'X####X.....',
  'X#####X....',
  'X######X...',
  'X#######X..',
  'X########X.',
  'X#####XXXXX',
  'X##X##X....',
  'X#X.X##X...',
  'XX..X##X...',
  'X....X##X..',
  '.....X##X..',
  '......XX...',
];
const pathOf = (mark: string) =>
  ARROW.flatMap((row, y) => [...row].flatMap((c, x) => (c === mark ? [`M${x} ${y}h1v1h-1z`] : []))).join('');
const SVG = `<svg viewBox="0 0 11 17" width="11" height="17" shape-rendering="crispEdges" aria-hidden="true"><path fill="var(--cursor)" d="${pathOf('#')}"/><path fill="#111" d="${pathOf('X')}"/></svg>`;

/** A hue for an id, the same in every browser. */
function hueOf(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}

const day = () => new Date().toISOString().slice(0, 10);

/**
 * This tab's id, the same after a reload or a trip to another page and back: it's kept in the tab's session
 * storage only while the page goes (`keep`), and taken out again on load, so a tab duplicated meanwhile,
 * which copies that storage, starts with an id of its own. The leave said as a page unloads often never
 * reaches the relay; with the same id the reloaded page simply carries on as the same cursor.
 */
const TAB_KEY = 'cursor_tab';
function tabId() {
  let id: string | null = null;
  try {
    id = sessionStorage.getItem(TAB_KEY);
    sessionStorage.removeItem(TAB_KEY);
  } catch {}
  const me = id && /^[\w-]{8,64}$/.test(id) ? id : crypto.randomUUID();
  const keep = () => {
    try {
      sessionStorage.setItem(TAB_KEY, me);
    } catch {}
  };
  const unkeep = () => {
    try {
      sessionStorage.removeItem(TAB_KEY);
    } catch {}
  };
  return { me, keep, unkeep };
}
const unit = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 1 ? n : null;
};

/**
 * Shows the others' cursors over `box` (the layout, which must be positioned) and sends this one's, until
 * `signal` aborts. `onCount` hears how many are here, you included, as it changes.
 */
export function startCursors(page: string, box: HTMLElement, signal: AbortSignal, onCount: (n: number) => void, off: () => boolean) {
  const { me, keep, unkeep } = tabId();
  const hue = hueOf(me);
  const name = agreed() ? str(store.get(STORE.nick), 16) : '';
  const canPoint = matchMedia('(pointer: fine)').matches;
  const wide = () => innerWidth > 960;
  const peers = new Map<string, Peer>();
  const layer = box.appendChild(document.createElement('div'));
  layer.className = 'cursors';
  layer.setAttribute('aria-hidden', 'true');

  let bucket = day();
  let soul = node(`live/cursors/${page}/${bucket}`);
  let sub = soul.map();

  // Drawing: once a frame at most, however many updates arrive.
  let frame = 0;
  const draw = () => {
    frame = 0;
    const now = Date.now();
    let shown = 0;
    for (const [id, p] of peers) {
      const live = now - p.t < STALE_MS;
      if (!live) {
        p.el?.remove();
        peers.delete(id);
        continue;
      }
      if (p.wide !== wide() || p.x < 0 || shown >= MAX_SHOWN) {
        if (p.el) p.el.hidden = true;
        continue;
      }
      shown++;
      if (!p.el) {
        p.el = layer.appendChild(document.createElement('div'));
        p.el.className = 'cursor';
        p.el.innerHTML = SVG;
        p.el.style.setProperty('--cursor', `hsl(${p.hue} 85% 65%)`);
      }
      p.el.hidden = false;
      p.el.style.left = `${p.x * 100}%`;
      p.el.style.top = `${p.y * 100}%`;
      if (p.el.dataset.name !== p.name) {
        p.el.dataset.name = p.name;
        p.el.querySelector('span')?.remove();
        if (p.name) p.el.appendChild(Object.assign(document.createElement('span'), { textContent: p.name }));
      }
    }
    onCount(1 + [...peers.values()].filter((p) => now - p.t < STALE_MS).length);
  };
  const redraw = () => (frame ||= requestAnimationFrame(draw));

  const listen = () =>
    sub.on((data, id) => {
      if (id === me || signal.aborted) return;
      const d = parse(data);
      if (!d) {
        if (peers.get(id)?.el) peers.get(id)!.el!.remove();
        peers.delete(id);
        return redraw();
      }
      const t = clampTime(d.t);
      if (Date.now() - t > STALE_MS) return;
      if (!peers.has(id) && peers.size >= MAX_SHOWN * 3) return;
      const before = peers.get(id);
      const x = unit(d.x);
      const y = unit(d.y);
      peers.set(id, {
        el: before?.el,
        t,
        x: x ?? before?.x ?? -1,
        y: y ?? before?.y ?? -1,
        name: typeof d.n === 'string' ? str(d.n, 16) : (before?.name ?? ''),
        hue: Number.isFinite(Number(d.h)) ? Math.abs(Number(d.h)) % 360 : (before?.hue ?? 0),
        wide: d.w === undefined ? (before?.wide ?? true) : d.w === 1,
      });
      redraw();
    });
  listen();

  // Sending: the heartbeat, and where the mouse is.
  let hidden = document.hidden;
  const beat = () => {
    if (hidden) return;
    // A new day starts a new soul: leave yesterday's and listen to today's.
    if (day() !== bucket) {
      soul.get(me).put(null);
      sub.off();
      bucket = day();
      soul = node(`live/cursors/${page}/${bucket}`);
      sub = soul.map();
      peers.forEach((p) => p.el?.remove());
      peers.clear();
      listen();
    }
    soul.get(me).put({ t: Date.now(), n: name, h: hue, w: wide() ? 1 : 0 });
    redraw();
  };
  beat();
  const timer = window.setInterval(beat, BEAT_MS);

  let last = 0;
  let lastX = -1;
  let lastY = -1;
  let pending = 0;
  let at: [number, number] | null = null;
  const send = () => {
    pending = 0;
    if (!at || hidden || off()) return;
    const [x, y] = at;
    if (Math.abs(x - lastX) < 0.002 && Math.abs(y - lastY) < 0.002) return;
    [lastX, lastY, last] = [x, y, Date.now()];
    soul.get(me).put({ x: Math.round(x * 10000) / 10000, y: Math.round(y * 10000) / 10000, t: last });
  };
  if (canPoint) {
    document.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = box.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        if (x < 0 || x > 1 || y < 0 || y > 1) return;
        at = [x, y];
        const wait = MOVE_MS - (Date.now() - last);
        if (wait <= 0) send();
        else pending ||= window.setTimeout(send, wait);
      },
      { signal },
    );
  }

  // Gone from view, or gone: off everyone's screen at once.
  const leave = () => soul.get(me).put(null);
  document.addEventListener(
    'visibilitychange',
    () => {
      hidden = document.hidden;
      if (hidden) leave();
      else beat();
    },
    { signal },
  );
  addEventListener(
    'pagehide',
    () => {
      keep();
      leave();
    },
    { signal },
  );
  // Back from the back-forward cache, the page carries on: its id isn't for a new page to take.
  addEventListener('pageshow', (e) => e.persisted && unkeep(), { signal });
  // Others fall silent without saying so; they go once stale.
  const sweep = window.setInterval(redraw, 2000);

  signal.addEventListener('abort', () => {
    clearInterval(timer);
    clearInterval(sweep);
    clearTimeout(pending);
    cancelAnimationFrame(frame);
    keep();
    leave();
    sub.off();
    layer.remove();
  });
}
