// Highlighted phrases in a page's text (the `highlights` of a page in src/content/pages/): each is marked
// with a marker swipe and gets a card on hover (src/components/shell/HighlightCards.astro).
import type { PixelName } from '../icons';
import { isExternal } from './external';

export interface Highlight {
  text: string;
  icon: PixelName;
  title: string;
  line: string;
  href?: string;
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Marks each highlight's phrase in HTML, where it first appears in the text (never inside a tag). A phrase
 * already inside a link stays in it; one with its own href becomes a link. A phrase that isn't there fails
 * the build, naming `source`.
 */
export function markHighlights(html: string, highlights: Highlight[], source: string) {
  let out = html;
  highlights.forEach((h, i) => {
    const t = escape(h.text);
    const parts = out.split(/(<[^>]+>)/);
    let inLink = 0;
    const at = parts.findIndex((p) => {
      if (p.startsWith('<')) {
        if (/^<a[\s>]/i.test(p)) inLink++;
        else if (/^<\/a>/i.test(p)) inLink--;
        return false;
      }
      return p.includes(t);
    });
    if (at < 0) throw new Error(`${source}: the highlight "${h.text}" is not in the text`);
    const linked = h.href && !inLink;
    const mark = linked
      ? `<a class="hl" data-hl="${i}" href="${h.href}"${isExternal(h.href) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`
      : `<span class="hl" data-hl="${i}">${t}</span>`;
    parts[at] = parts[at].replace(t, () => mark);
    out = parts.join('');
  });
  return out;
}
