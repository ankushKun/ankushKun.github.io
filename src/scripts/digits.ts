// Plain block digits, three by five squares each, drawn as the pixel title is (lib/ascii.ts): the screen saver's
// clock (components/saver/clock.ts) and the launch countdown (components/launch/Launches.astro). When one changes,
// only the squares that differ flicker through the title's shades into place.
import { asciiShapes } from '../lib/ascii';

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

/** A digit in an SVG holding one path per shade. */
export class Digit {
  /** What it shows, or nothing yet. */
  value = '';
  private rows: string[] = [];
  private timer = 0;

  constructor(
    private svg: SVGSVGElement,
    private calm: boolean,
  ) {}

  /** Turns it into another, square by square, after `delay`; at once when motion is turned down. */
  set(value: string, delay = 0) {
    if (value === this.value) return;
    clearTimeout(this.timer);
    const from = this.rows;
    const to = (this.rows = DIGITS[value]);
    this.value = value;
    if (this.calm) return this.draw(to);
    const turns = to.map((row) => [...row].map(() => Math.random()));
    let step = 0;
    const next = () => {
      const p = ++step / STEPS;
      this.draw(
        to.map((row, y) =>
          [...row]
            .map((c, x) => {
              const same = c === (from[y]?.[x] ?? ' ');
              return same || turns[y][x] < p || p >= 1 ? c : pick('▓▒░');
            })
            .join(''),
        ),
      );
      if (step < STEPS) this.timer = window.setTimeout(next, STEP_MS);
    };
    this.timer = window.setTimeout(next, delay);
  }

  stop() {
    clearTimeout(this.timer);
  }

  /** Each square is two characters wide, a character being half as wide as it's tall. */
  private draw(rows: string[]) {
    const art = new Map(asciiShapes(rows.map((row) => row.replace(/./g, '$&$&')).join('\n').replaceAll('#', '█')).paths.map((p) => [p.level, p.d]));
    this.svg.querySelectorAll('path').forEach((path, level) => path.setAttribute('d', art.get(level) ?? ''));
  }
}
