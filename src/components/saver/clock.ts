// The screen saver's clock: plain block digits, three by five squares each, drawn as the pixel title is
// (lib/ascii.ts). When one changes, only the squares that differ flicker through the title's shades into place.
import { asciiShapes } from '../../lib/ascii';

const DIGITS: Record<string, string[]> = {
  '0': ['###', '# #', '# #', '# #', '###'],
  '1': ['## ', ' # ', ' # ', ' # ', '###'],
  '2': ['###', '  #', '###', '#  ', '###'],
  '3': ['###', '  #', '###', '  #', '###'],
  '4': ['# #', '# #', '###', '  #', '  #'],
  '5': ['###', '#  ', '###', '  #', '###'],
  '6': ['###', '#  ', '###', '# #', '###'],
  '7': ['###', '  #', '  #', '  #', '  #'],
  '8': ['###', '# #', '###', '# #', '###'],
  '9': ['###', '# #', '###', '  #', '###'],
  ':': [' ', '#', ' ', '#', ' '],
};
const STEPS = 5;
const STEP_MS = 40;

const pick = (chars: string) => chars[Math.floor(Math.random() * chars.length)];

export function startClock(root: HTMLElement, signal: AbortSignal) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cells = [...root.querySelectorAll<SVGSVGElement>('[data-digit]')].map((svg) => ({ svg, digit: '', rows: [] as string[], timer: 0 }));
  type Cell = (typeof cells)[number];

  /** Each square is two characters wide, a character being half as wide as it's tall. */
  function draw(cell: Cell, rows: string[]) {
    const art = new Map(asciiShapes(rows.map((row) => row.replace(/./g, '$&$&')).join('\n').replaceAll('#', '█')).paths.map((p) => [p.level, p.d]));
    cell.svg.querySelectorAll('path').forEach((path, level) => path.setAttribute('d', art.get(level) ?? ''));
  }

  /** Turns a digit into the next, square by square. */
  function change(cell: Cell, digit: string, delay: number) {
    clearTimeout(cell.timer);
    const from = cell.rows;
    const to = (cell.rows = DIGITS[digit]);
    cell.digit = digit;
    if (calm) return draw(cell, to);
    const turns = to.map((row) => [...row].map(() => Math.random()));
    let step = 0;
    const next = () => {
      const p = ++step / STEPS;
      draw(
        cell,
        to.map((row, y) =>
          [...row]
            .map((c, x) => {
              const same = c === (from[y]?.[x] ?? ' ');
              return same || turns[y][x] < p || p >= 1 ? c : pick('▓▒░');
            })
            .join(''),
        ),
      );
      if (step < STEPS) cell.timer = window.setTimeout(next, STEP_MS);
    };
    cell.timer = window.setTimeout(next, delay);
  }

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
    cells.forEach((cell, i) => cell.digit !== time[i] && change(cell, time[i], cell.digit ? 0 : i * 70));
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
    for (const cell of cells) clearTimeout(cell.timer);
  });
}
