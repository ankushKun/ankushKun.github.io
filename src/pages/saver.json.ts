// /saver.json: the cards the landing page's screen saver (components/saver/) shows that are known when the
// site is built, fetched the first time it starts. Posts on X, GitHub, the chat and Paint join in the browser.
import { getImage } from 'astro:assets';
import type { Card } from '../components/saver/cards';
import BANNERS from '../data/banners.json';
import { SAVER_LINES } from '../data/saver';
import { pixelFor, pixelSrc, type PixelName } from '../icons';
import { getAllEntries, getPage, urlOf, type Section } from '../lib/content';
import { AUTHOR, BUTTONS_88, LANDING_SOCIAL_LABELS, LANDING_SOCIALS, MY_BUTTONS_88, SOCIALS } from '../site';

const ICON: Record<Section, PixelName> = { blog: 'blog', projects: 'projects', timeline: 'timeline' };
const LABEL: Record<Section, string> = { blog: 'blog', projects: 'project', timeline: 'timeline' };

export async function GET() {
  const entries = (await getAllEntries()).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const cards: Card[] = await Promise.all(
    entries.map(async (e): Promise<Card> => ({
      kind: e.collection,
      href: urlOf(e),
      icon: pixelSrc(ICON[e.collection]),
      label: LABEL[e.collection],
      when: e.data.date.valueOf(),
      title: e.data.title,
      text: e.data.description,
      image: e.data.cover && (await getImage({ src: e.data.cover, width: Math.min(520, e.data.cover.width), format: 'webp' })).src,
    })),
  );

  // The phrases highlighted on the home page, each with what its card says there.
  const facts = new Map([...((await getPage('landing')).data.highlights ?? []), ...((await getPage('about')).data.highlights ?? [])].map((h) => [h.title, h]));
  for (const h of facts.values()) cards.push({ kind: 'fact', href: h.href ?? '/#more', icon: pixelSrc(h.icon), label: h.text, title: h.title, text: h.line });

  for (const s of SOCIALS.filter((x) => LANDING_SOCIALS.includes(x.platform))) {
    const label = LANDING_SOCIAL_LABELS[s.platform] ?? s.platform;
    cards.push({ kind: 'social', href: s.url, icon: pixelSrc(pixelFor(label)), label: label.toLowerCase(), title: s.handle });
  }

  for (const text of SAVER_LINES) cards.push({ kind: 'mii', look: 'mii', href: '/plaza/', label: AUTHOR.name.split(' ')[0], text, image: '/mii/me-happy.webp' });

  for (const b of [...BUTTONS_88, ...MY_BUTTONS_88]) cards.push({ kind: 'sticker', look: 'button', href: b.href, label: b.label, image: b.src });
  for (const b of BANNERS) cards.push({ kind: 'sticker', look: 'banner', href: b.href, label: `${b.name}: ${b.line}`, image: `/banners/${b.slug}.png` });
  cards.push({ kind: 'sticker', href: '/plaza/', icon: pixelSrc('weeblet'), label: 'mii plaza', image: '/media/plaza-preview.jpg' });

  return new Response(JSON.stringify(cards), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
