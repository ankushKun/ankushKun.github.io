// The screen saver's clock, in block digits (scripts/digits.ts), over the date and the year as a meter.
import { Digit } from '../../scripts/digits';

export function startClock(root: HTMLElement, signal: AbortSignal) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cells = [...root.querySelectorAll<SVGSVGElement>('[data-digit]')].map((svg) => new Digit(svg, calm));

  const part = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`)!;
  const face = part('face');
  const months = [...root.querySelectorAll<HTMLElement>('[data-month]')];
  const two = (n: number) => String(n).padStart(2, '0');

  let minute = '';
  let timer = 0;
  function tick() {
    const now = new Date();
    const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map(two).join(':');
    // The first time, one after another from the left.
    cells.forEach((cell, i) => cell.set(time[i], cell.value ? 0 : i * 70));
    if (time.slice(0, 5) !== minute) {
      minute = time.slice(0, 5);
      face.setAttribute('aria-label', minute);
      part('weekday').textContent = now.toLocaleDateString('en-US', { weekday: 'long' });
      part('day').textContent = `${now.getDate()} ${now.toLocaleDateString('en-US', { month: 'long' })}`;
      part('year').textContent = String(now.getFullYear());
      months.forEach((el, m) => {
        const [start, end] = [0, 1].map((n) => new Date(now.getFullYear(), m + n, 1).getTime());
        el.style.setProperty('--gone', `${Math.min(Math.max((now.getTime() - start) / (end - start), 0), 1) * 100}%`);
        el.toggleAttribute('data-now', m === now.getMonth());
      });
    }
    timer = window.setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();

  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    for (const cell of cells) cell.stop();
  });
}
