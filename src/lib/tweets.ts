// The latest post on X, read at build for the home page from the site's API (/x/latest on GIF_PROXY,
// workers/api), which takes it from FxTwitter's public API (X's own endpoints refuse an unsigned
// request) and keeps it an hour. Reposts and replies are passed over there.
//
// FxTwitter's timeline is often down for a while, so each read that works is kept in
// src/data/latest-tweet.json (commit it), and a build that can't get one shows that one instead.
import { readFileSync, writeFileSync } from 'node:fs';
import { GIF_PROXY } from '../site';

export interface Tweet {
  url: string;
  text: string;
  date: Date;
  /** The first photo, or a video's still, sized for a narrow column. */
  image?: string;
  /** The post it quotes, if any. */
  quote?: { author: string; text: string };
}

/** As kept on disk: the date in seconds. */
type Saved = Omit<Tweet, 'date'> & { date: number };

const SAVED = 'src/data/latest-tweet.json';
const sleep = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/** The latest post from the site's API, tried three times a moment apart. */
async function fetchLatest(): Promise<Saved | null> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(`${GIF_PROXY}/x/latest`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`The API answered ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt >= 2) throw err;
      await sleep(1500 * (attempt + 1));
    }
  }
}

function readSaved(): Saved | null {
  try {
    return JSON.parse(readFileSync(SAVED, 'utf8'));
  } catch {
    return null;
  }
}

let latest: Promise<Tweet | null> | undefined;

export function latestTweet() {
  latest ??= (async () => {
    let post: Saved | null = null;
    try {
      post = await fetchLatest();
      // A newer one than kept: kept from now on.
      if (post && post.url !== readSaved()?.url) writeFileSync(SAVED, `${JSON.stringify(post, null, 2)}\n`);
    } catch (err) {
      console.warn('Latest tweets failed, showing the one kept', err);
    }
    post ??= readSaved();
    return post && { ...post, date: new Date(post.date * 1000) };
  })();
  return latest;
}
