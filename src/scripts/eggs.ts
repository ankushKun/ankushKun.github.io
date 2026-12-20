// Easter eggs on the landing page: type a word anywhere (not in a field) and something happens.
// - badapple: the wallpaper gives way to the Bad Apple!! shadow-art video, its song with it.
// - tetris: the Game Boy theme plays while everything on screen drops into a stack, piece by piece,
//   faster as it goes, until the last lands or the stack reaches the top; then it all goes back.
// - dvd: the title bounces round the screen like an idle DVD player's logo, a new color at every wall,
//   for as long as you let it, with a victory jingle on the rare time it hits a corner exactly.
// Videos and songs play in the radio's one player (music/engine.ts `borrow`), which waits and comes back
// after. Esc, the word again, or leaving the page ends one. With motion turned down the songs still play,
// but nothing moves.
import { track } from './analytics';
import { FRAME, borrow, giveBack, stage } from './music/engine';
import { play } from './sfx';

type Egg = (signal: AbortSignal, done: () => void) => void;

const BAD_APPLE = 'FtutLA63Cp8';
/** An hour of the Game Boy's A-Type; the egg ends long before. */
const TETRIS = 'EnnPWJRhOcA';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The video in the player laid over the whole window behind the page, dimmed like a wallpaper: its
    picture (`aspect` wide to 1 tall, inside the player's 16:9 with bars beside it) filling the window. */
function cover(opacity: number, aspect: number) {
  const s = Math.max(innerWidth / (FRAME.height * aspect), innerHeight / FRAME.height);
  const x = (innerWidth - FRAME.width * s) / 2;
  const y = (innerHeight - FRAME.height * s) / 2;
  stage(`translate(${x}px, ${y}px) scale(${s})`, `filter:brightness(var(--dim));opacity:${opacity};transition:opacity 0.6s ease`);
}

/** Plays `id` in the radio's player until the egg ends; given its picture's `aspect`, that is the wallpaper. */
function music(id: string, signal: AbortSignal, done: () => void, aspect?: number) {
  let on = false;
  const playing = () => {
    if (!aspect || on || signal.aborted) return;
    on = true;
    cover(1, aspect);
  };
  void borrow(id, { playing, ended: done }).then((ok) => {
    if (!ok) return done();
    if (signal.aborted) return giveBack();
    if (aspect) cover(0, aspect);
  });
  if (aspect) addEventListener('resize', () => on && cover(1, aspect), { signal });
  signal.addEventListener('abort', () => {
    giveBack();
    if (!aspect) return;
    cover(0, aspect);
    setTimeout(() => stage(null), 600);
  });
}

// The PV is 4:3.
const badApple: Egg = (signal, done) => music(BAD_APPLE, signal, done, calm() ? undefined : 4 / 3);

/** A box on screen, in the window's pixels. */
type Box = { x: number; y: number; w: number; h: number };
const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

const tetris: Egg = (signal, done) => {
  music(TETRIS, signal, done);
  if (calm()) return;
  const html = document.documentElement;
  // What falls: every piece of the page on screen, the smallest whole things (a line of text, a row, a
  // block in a side column).
  const pieces = [
    ...document.querySelectorAll<HTMLElement>(
      '.title-art, .title-search, .about > img, .about p .line, .recent-head, .recent li, .story h2, .story p .line, .work h2, .work li, .work-more, .banner, .plaza-col > *, .links li, .wallpapers, .shuffle',
    ),
  ].filter((el) => {
    const b = boxOf(el);
    return b.w > 0 && b.h > 0 && b.y < innerHeight && b.y + b.h > 0;
  });
  if (!pieces.length) return;
  const overflow = html.style.overflow;
  html.style.overflow = 'hidden';
  const falls: Animation[] = [];
  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  // The stack's top across the window, in columns of COL pixels.
  const COL = 8;
  const stack = new Array<number>(Math.ceil(innerWidth / COL)).fill(innerHeight);
  const span = (x: number, w: number) => stack.slice(Math.floor(x / COL), Math.ceil((x + w) / COL));
  // Lowest first, as they'd reach the floor.
  pieces.sort((a, b) => boxOf(b).y + boxOf(b).h - (boxOf(a).y + boxOf(a).h));

  let i = 0;
  const drop = () => {
    if (signal.aborted) return;
    if (i >= pieces.length) return later(back, 1500);
    const el = pieces[i++];
    const b = boxOf(el);
    const w = Math.min(b.w, innerWidth);
    // Steered, as a player would: where it lands lowest, nearest where it was.
    let best = { x: Math.max(0, Math.min(b.x, innerWidth - w)), y: -Infinity };
    for (let x = 0; x <= innerWidth - w; x += COL * 2) {
      const y = Math.min(...span(x, w)) - b.h;
      if (y > best.y || (y === best.y && Math.abs(x - b.x) < Math.abs(best.x - b.x))) best = { x, y };
    }
    // Topped out: game over, everything goes back.
    if (best.y < 0) return back();
    const c0 = Math.floor(best.x / COL);
    for (let c = c0; c < c0 + Math.ceil(w / COL) && c < stack.length; c++) stack[c] = best.y;
    const dx = best.x - b.x;
    const dy = best.y - b.y;
    // Faster as the stack grows, like the levels; in whole cells, as the pieces drop.
    const speed = 700 + i * 45;
    const ms = Math.max(160, (Math.abs(dy) / speed) * 1000);
    const cells = Math.max(1, Math.round(Math.abs(dy) / 24));
    const fall = el.animate(
      [{ transform: 'translate(0, 0)' }, { transform: `translate(${dx}px, 0)`, offset: 0.15 }, { transform: `translate(${dx}px, ${dy}px)` }],
      { duration: ms, easing: `steps(${cells}, end)`, fill: 'forwards' },
    );
    falls.push(fall);
    fall.finished.then(() => !signal.aborted && play('tick'), () => {});
    later(drop, ms * 0.55);
  };

  // Everything rises back to where it was, last fallen first.
  let going = false;
  function back() {
    if (going || signal.aborted) return;
    going = true;
    falls.toReversed().forEach((f, n) => {
      const el = (f.effect as KeyframeEffect).target as HTMLElement;
      const now = getComputedStyle(el).transform;
      f.cancel();
      el.animate([{ transform: now === 'none' ? 'translate(0, 0)' : now }, { transform: 'translate(0, 0)' }], {
        duration: 600,
        delay: n * 25,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        fill: 'backwards',
      });
    });
    later(done, 600 + falls.length * 25);
  }

  signal.addEventListener('abort', () => {
    timers.forEach(clearTimeout);
    for (const f of falls) f.cancel();
    html.style.overflow = overflow;
  });
  drop();
};

/** A title palette in one hue, light to dark, as the wallpaper's are (--art-0 to --art-4). */
const palette = (hue: number) => [`hsl(${hue} 90% 72%)`, `hsl(${hue} 85% 62%)`, `hsl(${hue} 80% 52%)`, `hsl(${hue} 75% 42%)`, `hsl(${hue} 70% 32%)`];
const HUES = [0, 40, 60, 130, 190, 220, 275, 320];

const dvd: Egg = (signal, done) => {
  const art = document.querySelector<HTMLElement>('h1.title .title-art');
  if (!art || calm()) return done();
  const home = boxOf(art);
  // Logo sized, a quarter of the window or so, bouncing in a copy over everything.
  const w = Math.min(home.w, Math.max(200, innerWidth * 0.26));
  const h = (home.h / home.w) * w;
  const logo = art.cloneNode(true) as HTMLElement;
  logo.removeAttribute('href');
  logo.setAttribute('aria-hidden', 'true');
  Object.assign(logo.style, { position: 'fixed', left: '0', top: '0', width: `${w}px`, height: `${h}px`, margin: '0', zIndex: '40', pointerEvents: 'none' });
  // Its picture sized by the copy, as the title's own rule (.title svg) would inside the title.
  Object.assign(logo.querySelector('svg')!.style, { display: 'block', width: '100%', height: '100%' });
  document.body.append(logo);
  art.style.visibility = 'hidden';
  let hue = HUES[0];
  const paint = () => {
    hue = HUES.filter((x) => x !== hue)[Math.floor(Math.random() * (HUES.length - 1))];
    palette(hue).forEach((c, n) => logo.style.setProperty(`--art-${n}`, c));
  };
  paint();

  // A speed a little different each way, so its path never quite repeats: it meets a corner only now and
  // then, as an idle DVD player's logo does. Each way is a line folded back into the room at the walls.
  type Axis = { size: number; v: number; d0: number; t0: number; walls: number; at: number };
  const vx = Math.max(140, innerWidth * 0.12);
  const room = () => ({ x: Math.max(1, innerWidth - w), y: Math.max(1, innerHeight - h) });
  const axis = (size: number, from: number, v: number): Axis => ({ size, v, d0: Math.max(0, Math.min(from, size)), t0: 0, walls: 0, at: -1 });
  const ax = axis(room().x, home.x + (home.w - w) / 2, vx);
  const ay = axis(room().y, home.y + (home.h - h) / 2, vx * (0.62 + Math.random() * 0.3));
  /** Where a point running on along a line folds back into a room `size` long, and how many walls it met. */
  const fold = (d: number, size: number) => {
    const m = ((d % (2 * size)) + 2 * size) % (2 * size);
    return { at: m <= size ? m : 2 * size - m, walls: Math.floor(d / size) };
  };
  /** Where `a` is at `t` seconds, and whether it has just met a wall (the exact time kept in `a.at`). */
  const move = (a: Axis, t: number) => {
    const f = fold(a.d0 + a.v * (t - a.t0), a.size);
    const hit = f.walls !== a.walls;
    if (hit) {
      a.walls = f.walls;
      a.at = a.t0 + (a.walls * a.size - a.d0) / a.v;
    }
    return { at: f.at, hit };
  };
  /** A new room size (the window resized): on from where it is, the same way it was going. */
  const refit = (a: Axis, size: number, t: number) => {
    const d = a.d0 + a.v * (t - a.t0);
    const ahead = Math.floor(d / a.size) % 2 === 0;
    const at = Math.min(fold(d, a.size).at, size);
    a.size = size;
    a.d0 = ahead ? at : 2 * size - at;
    a.t0 = t;
    a.walls = Math.floor(a.d0 / size);
  };
  /** Both walls within this many seconds of each other (about 2px) is a corner, and none counts in the first
      GRACE seconds: about one every half hour, the first after a quarter of an hour or so. */
  const CORNER = 0.01;
  const GRACE = 120;
  const start = performance.now();
  const clock = () => (performance.now() - start) / 1000;
  let frame = 0;
  const step = () => {
    if (signal.aborted) return;
    const t = clock();
    const x = move(ax, t);
    const y = move(ay, t);
    logo.style.transform = `translate(${x.at}px, ${y.at}px)`;
    if (x.hit || y.hit) {
      if (ax.at >= GRACE && ay.at >= GRACE && Math.abs(ax.at - ay.at) <= CORNER) corner();
      else {
        play('bump');
        paint();
      }
    }
    frame = requestAnimationFrame(step);
  };
  // A corner: a victory jingle while it flashes through every color, and on it goes.
  function corner() {
    play('fanfare');
    let n = 0;
    const flash = window.setInterval(() => {
      paint();
      if (++n >= 16) clearInterval(flash);
    }, 120);
    signal.addEventListener('abort', () => clearInterval(flash));
  }
  addEventListener(
    'resize',
    () => {
      const t = clock();
      refit(ax, room().x, t);
      refit(ay, room().y, t);
    },
    { signal },
  );
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    logo.remove();
    art.style.visibility = '';
  });
  frame = requestAnimationFrame(step);
};

const EGGS: Record<string, Egg> = { badapple: badApple, tetris, dvd };

/** Listens for the words while `signal` lasts; one egg at a time. */
export function startEggs(signal: AbortSignal) {
  let typed = '';
  let current: { word: string; ctl: AbortController } | null = null;
  const stop = () => {
    current?.ctl.abort();
    current = null;
  };
  addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'Escape') return stop();
      if (!/^[a-z0-9]$/i.test(e.key)) return;
      typed = (typed + e.key.toLowerCase()).slice(-12);
      const word = Object.keys(EGGS).find((w) => typed.endsWith(w));
      if (!word) return;
      typed = '';
      const again = current?.word === word;
      stop();
      if (again) return;
      const ctl = new AbortController();
      current = { word, ctl };
      track('easter_egg_found', { egg: word });
      EGGS[word](ctl.signal, () => {
        if (current?.ctl !== ctl) return;
        ctl.abort();
        current = null;
      });
    },
    { signal },
  );
  // Leaving the page ends one before the next page comes in.
  document.addEventListener('astro:before-preparation', stop, { signal });
  signal.addEventListener('abort', stop);
}
