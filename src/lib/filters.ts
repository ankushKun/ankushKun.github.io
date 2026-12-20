// How the blog, projects and timeline lists sort entries into the filters at their top.
import type { Entry, TimelineItem } from './content';
import { kindsOf, timelineKindMeta } from './timeline';

export const BLOG_TOPICS = [
  { id: 'ai', label: 'AI & infra' },
  { id: 'games', label: '3DS & graphics' },
  { id: 'craft', label: 'guides & tools' },
];

export function blogTopics(entry: Entry): string[] {
  const t = new Set(entry.data.tags);
  const out = new Set<string>();
  if (t.has('ai-agents') || t.has('machine-learning') || t.has('construct') || t.has('cloudflare') || t.has('product-hunt')) out.add('ai');
  if (t.has('game-dev') || t.has('handheld') || t.has('pokemon') || t.has('doom') || t.has('hardware')) out.add('games');
  if (t.has('developer-tools') || t.has('web') || t.has('tutorial') || t.has('productivity') || t.has('graphics')) out.add('craft');
  if (out.size === 0) out.add('craft');
  return [...out];
}

export const PROJECT_KINDS = [
  { id: 'ai', label: 'AI & agents' },
  { id: 'games', label: '3DS & games' },
  { id: 'web3', label: 'web3 & AO' },
  { id: 'hardware', label: 'hardware' },
  { id: 'anime', label: 'anime & video' },
  { id: 'tools', label: 'tools & web' },
  { id: 'archived', label: 'archived' },
];

export function projectKinds(entry: Entry): string[] {
  const tags = new Set(entry.data.tags);
  const cats = new Set<string>();
  if (tags.has('ai-agents') || tags.has('machine-learning') || tags.has('construct')) cats.add('ai');
  if (tags.has('game-dev') || tags.has('handheld') || tags.has('pokemon') || tags.has('tcg') || tags.has('doom')) cats.add('games');
  if (tags.has('web3') || tags.has('arweave') || tags.has('ao') || tags.has('solana')) cats.add('web3');
  if (tags.has('hardware')) cats.add('hardware');
  if (tags.has('anime') || tags.has('animation') || tags.has('ai-video')) cats.add('anime');
  if (tags.has('developer-tools') || tags.has('web') || tags.has('cloudflare') || tags.has('productivity')) cats.add('tools');
  if (entry.collection === 'projects' && entry.data.status === 'archived') cats.add('archived');
  if (cats.size === 0) cats.add('tools');
  return [...cats];
}

/** A timeline item's kinds, and the first one's label for its row. */
export const timelineKinds = (e: TimelineItem) => kindsOf(e);
export const timelineLabel = (e: TimelineItem) => timelineKindMeta(kindsOf(e)[0]).label.toLowerCase();
