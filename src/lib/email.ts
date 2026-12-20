// The site's address in Markdown: write {email}, in text or in a link's mailto:, and it becomes AUTHOR.email
// from src/site.ts on the page (siteEmail, a Sätteri plugin in astro.config.mjs), in its Markdown twin
// (twins.ts) and in the Terminal's copy (pages/apps/terminal/fs.json.ts). Change the address there and
// every page follows. Astro caches rendered Markdown: after changing this file, delete
// node_modules/.astro/data-store.json before building.
import type { satteri } from '@astrojs/markdown-satteri';
import { AUTHOR } from '../site';

type Entry = NonNullable<NonNullable<Parameters<typeof satteri>[0]>['hastPlugins']>[number];
type Plugin = Extract<Entry, { name: string; element?: unknown }>;

/** {email} as written, or as a link's address escapes it. */
const TOKEN = /\{email\}|%7Bemail%7D/gi;

export const withEmail = (text: string) => text.replace(TOKEN, AUTHOR.email);

export const siteEmail: Plugin = {
  name: 'site-email',
  text(node, ctx) {
    const value = withEmail(node.value);
    if (value !== node.value) ctx.setField(node, 'value', value);
  },
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = node.properties.href;
      if (typeof href === 'string' && withEmail(href) !== href) ctx.setProperty(node, 'href', withEmail(href));
    },
  },
};
