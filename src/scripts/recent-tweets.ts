// My recent posts on X, fresh from the site's API (/x/recent on GIF_PROXY, kept an hour there) and kept in
// this browser for TTL, so a visit asks at most every few minutes. Shown on the home page and on the search
// page when a search finds nothing.
import { GIF_PROXY } from '../site';

export type Post = { url: string; text: string; date: number; image?: string; quote?: { author: string; text: string } };

const KEY = 'recent_tweets';
const TTL = 10 * 60 * 1000;

const valid = (p: Post) => typeof p?.url === 'string' && p.url.startsWith('https://x.com/') && typeof p.text === 'string';

function cached(): { at: number; posts: Post[] } | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? '');
    return Array.isArray(c?.posts) && c.posts.length && c.posts.every(valid) ? c : null;
  } catch {
    return null;
  }
}

export async function recentTweets(): Promise<Post[]> {
  const c = cached();
  if (c && Date.now() - c.at < TTL) return c.posts;
  try {
    const res = await fetch(`${GIF_PROXY}/x/recent`);
    if (!res.ok) throw new Error(String(res.status));
    const posts: Post[] = await res.json();
    if (!Array.isArray(posts) || !posts.length || !posts.every(valid)) throw new Error('bad posts');
    try {
      localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), posts }));
    } catch {}
    return posts;
  } catch {
    // Unreachable: what this browser last had, however old, else nothing.
    return c?.posts ?? [];
  }
}
