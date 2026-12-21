// The landing page as a screen saver: the button in the bottom right corner takes it full screen, the page
// fades away, the title shrinks where it is to its size on the other pages, and a clock (clock.ts) comes up in
// the middle with quiet cards fading in around it (cards.ts), the wallpaper turning behind it as ever. The button,
// Esc, leaving full screen or following a card on the site brings the page back as it was. The controls and the
// pointer hide while the mouse rests. Where a browser has no full screen (an iPhone), it fills the page instead.
// The looks are in Saver.astro, all under html[data-saver].
import { track } from '../../scripts/analytics';
import { startCards } from './cards';
import { startClock } from './clock';

/** The title's width on the other pages (Base.astro). */
const TITLE = 440;
/** How long the mouse rests before the controls hide. */
const REST = 2_500;
/** What the cards keep clear of. */
const AVOID = '.title-art, .saver-now, .saver-button, .shuffle';

const html = document.documentElement;

export function setUp(button: HTMLButtonElement, signal: AbortSignal) {
  const layer = document.querySelector<HTMLElement>('.saver')!;
  const title = document.querySelector<HTMLElement>('h1.title .title-art')!;
  let running: AbortController | null = null;
  button.hidden = false;

  /** The title's own box doesn't change with its scale, so this holds however often it's asked. */
  const fit = () => title.style.setProperty('--saver-title', String(Math.min(1, TITLE / title.offsetWidth)));

  const name = (label: string) => Object.assign(button, { ariaLabel: label, title: label });

  function enter() {
    const ctl = (running = new AbortController());
    const on = { signal: ctl.signal };
    const began = Date.now();
    const scrolled = scrollY;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Asked for within the click, or the browser refuses.
    html.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
    fit();
    addEventListener('resize', fit, on);
    name(button.dataset.leave!);
    // The title sits at the top of the page: back up to it as the rest fades, and there for sure once it has.
    scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
    const up = window.setTimeout(() => scrollTo({ top: 0, behavior: 'instant' }), 900);
    startClock(layer, ctl.signal);
    startCards(layer.querySelector<HTMLElement>('.saver-cards')!, AVOID, ctl.signal);

    let rest = 0;
    const wake = () => {
      html.dataset.saver = 'awake';
      clearTimeout(rest);
      rest = window.setTimeout(() => (html.dataset.saver = 'resting'), REST);
    };
    wake();
    for (const type of ['pointermove', 'pointerdown', 'keydown'] as const) addEventListener(type, wake, on);
    document.addEventListener('fullscreenchange', () => document.fullscreenElement || leave(), on);
    addEventListener('keydown', (e) => e.key === 'Escape' && !document.querySelector('dialog[open]') && leave(), on);
    // Following a card to a page of the site.
    document.addEventListener('astro:before-preparation', leave, on);
    track('saver_started');

    ctl.signal.addEventListener('abort', () => {
      running = null;
      clearTimeout(up);
      clearTimeout(rest);
      delete html.dataset.saver;
      name(button.dataset.enter!);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      scrollTo({ top: scrolled, behavior: 'instant' });
      track('saver_stopped', { seconds: Math.round((Date.now() - began) / 1000) });
    });
  }
  const leave = () => running?.abort();

  button.addEventListener('click', () => (running ? leave() : enter()), { signal });
  signal.addEventListener('abort', leave);
}
