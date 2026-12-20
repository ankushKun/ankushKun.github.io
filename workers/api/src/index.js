// The site's small API, at api.ankushkun.com (also api.ankush.one and its workers.dev address). Nothing of
// it sits on the site itself, which is GitHub Pages.
//
// /gif/search, /gif/trending: the chat's GIF search (src/components/chat/gifs.ts), forwarded to Klipy's
// v2 API with the key added here, so it never reaches the page. Browsers on other sites get a 403.
// Origin can be forged outside a browser, so this keeps the key off other pages, not out of every script.
//
// /x/recent: the COUNT latest posts on X by HANDLE (not reposts or replies), newest first, for the home
// page; /x/latest: just the newest. Found in FxTwitter's public timeline, or when that's down (it often is)
// in a Nitter feed (FEEDS). Kept for an hour, so the sources are asked at most about once an hour per
// Cloudflare location (browsers are told ten minutes), and the newest good list is kept for a month,
// served when every source is down. Open to any origin: it's public.

// /spot/*: PostHog, for every site in the project (posthog.com/docs/advanced/proxy/cloudflare). The SDK and
// remote config come from the assets host (the SDK kept at the edge); events, recordings and flags go to the API host
// with cookies dropped and the visitor's IP passed on, so locations stay right. It lives on the site's own domain,
// on Cloudflare's addresses with no CNAME to PostHog, so blockers have no tracker name to match.
const SPOT = '/spot';
const PH_API = 'https://eu.i.posthog.com';
const PH_ASSETS = 'https://eu-assets.i.posthog.com';

async function spot(req, url, ctx) {
  const path = url.pathname.slice(SPOT.length) || '/';
  // The versioned SDK files never change and allow any origin, so one copy serves every site.
  if (path.startsWith('/static/')) {
    const upstream = `${PH_ASSETS}${path}${url.search}`;
    const cached = await caches.default.match(upstream);
    if (cached) return cached;
    const res = await fetch(upstream);
    if (res.ok) ctx.waitUntil(caches.default.put(upstream, res.clone()));
    return res;
  }
  // The remote config (/array/) answers each site with its own CORS headers and changes with the project's
  // settings, so it goes through uncached like everything else.
  const headers = new Headers(req.headers);
  headers.delete('cookie');
  headers.delete('host');
  if (!/^Bearer ph[csx]_/.test(headers.get('authorization') ?? '')) headers.delete('authorization');
  headers.set('X-Forwarded-For', req.headers.get('CF-Connecting-IP') ?? '');
  const body = req.method === 'GET' || req.method === 'HEAD' ? null : await req.arrayBuffer();
  const target = path.startsWith('/array/') ? PH_ASSETS : PH_API;
  return fetch(`${target}${path}${url.search}`, { method: req.method, headers, body, redirect: 'manual' });
}

// ankush.one now redirects to ankushkun.com; it stays here for tabs opened before the move.
const SITES = ['https://ankushkun.com', 'https://ankush.one'];
const KLIPY = 'https://api.klipy.com/v2';
// Only the copies gifs.ts reads, which keeps each page of results small.
const FORMATS = 'tinygif,nanogif,mediumgif,gif,mp4,loopedmp4';
const ROUTES = { '/gif/search': 'search', '/gif/trending': 'featured' };

const HANDLE = 'ankushKun_';
/** Nitter feeds that still serve X without an account, tried in turn. */
const FEEDS = ['https://teapawt.org', 'https://ruf.st'];
/** The feeds answer only something that looks like a browser. */
const BROWSER = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const COUNT = 5;
const HOUR = 3600;
/** How long a browser may keep an answer. */
const CLIENT = 600;
const MONTH = 30 * 24 * HOUR;
/** Cache keys: the posts as served this hour, and the newest list the sources gave. */
const FRESH = 'https://api.ankush.one/x/recent';
const LAST_GOOD = 'https://api.ankush.one/x/recent/last-good';

const corsFor = (site) => ({ 'Access-Control-Allow-Origin': site, 'Access-Control-Allow-Methods': 'GET', Vary: 'Origin' });
const open = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET' };

/** The site a request comes from, or undefined for any other page. */
const siteOf = (req) => {
  const origin = req.headers.get('Origin');
  if (origin) return SITES.find((site) => site === origin);
  const referer = req.headers.get('Referer') ?? '';
  return SITES.find((site) => referer.startsWith(`${site}/`));
};

const json = (body, maxAge, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...open, 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${maxAge}` } });

/** A post as the site shows it, from FxTwitter's status object. */
function shape(post) {
  const photo = post.media?.photos?.[0]?.url.replace(/name=orig$/, 'name=small');
  const image = photo ?? post.media?.videos?.[0]?.thumbnail_url;
  return {
    url: post.url,
    text: post.text,
    date: Number(post.created_timestamp),
    ...(image && { image }),
    ...(post.quote && { quote: { author: post.quote.author.screen_name, text: post.quote.text } }),
  };
}

/** The newest original posts from FxTwitter's timeline; throws if it fails or comes back empty. */
async function fromTimeline() {
  const res = await fetch(`https://api.fxtwitter.com/2/profile/${HANDLE}/statuses`, { headers: { 'User-Agent': 'ankushkun.com' } });
  if (!res.ok) throw new Error(`FxTwitter answered ${res.status}`);
  const posts = (await res.json()).results ?? [];
  if (!posts.length) throw new Error('FxTwitter gave no posts');
  return posts.filter((p) => !p.reposted_by && !p.replying_to).slice(0, COUNT).map(shape);
}

/** Text from a bit of a feed's HTML: line breaks kept, tags gone, entities read. */
function plain(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

/** Where a t.co link goes, written as X shows it (no scheme, no trailing slash); the short link if t.co won't say. */
async function unshorten(code) {
  try {
    const to = (await fetch(`https://t.co/${code}`, { redirect: 'manual' })).headers.get('Location');
    if (to) return to.replace(/^https?:\/\//, '').replace(/\/$/, '');
  } catch {}
  return `https://t.co/${code}`;
}

/** A feed's text with its t.co links (which it writes through itself, https://<feed>/t.co/...) shown as where they go. */
async function expandLinks(text) {
  const links = /https?:\/\/(?:[^\s/]+\/)?t\.co\/(\w+)/g;
  const codes = [...new Set([...text.matchAll(links)].map((m) => m[1]))];
  const to = Object.fromEntries(await Promise.all(codes.map(async (code) => [code, await unshorten(code)])));
  return text.replace(links, (_, code) => to[code]);
}

/**
 * The newest original posts in a Nitter feed: its own (not reposts, "RT by"), not replies ("R to"), each read
 * from its item: its words, first photo and the post it quotes.
 */
async function fromFeeds() {
  for (const feed of FEEDS) {
    try {
      const res = await fetch(`${feed}/${HANDLE}/rss`, { headers: { 'User-Agent': BROWSER } });
      if (!res.ok) continue;
      const xml = await res.text();
      const posts = [];
      for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
        if (posts.length >= COUNT) break;
        const title = item.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
        const creator = item.match(/<dc:creator>([\s\S]*?)<\/dc:creator>/)?.[1] ?? '';
        // From the item's own link: its text can link to a post it quotes first.
        const id = item.match(/<link>[^<]*\/status\/(\d+)/)?.[1];
        if (!id || creator.toLowerCase() !== `@${HANDLE}`.toLowerCase() || /^(RT by|R to) /.test(title)) continue;
        const body = (item.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? '').replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '');
        const [own, quoted = ''] = body.split(/<blockquote>/);
        const image = own.match(/<img src="(https:\/\/pbs\.twimg\.com\/(?:media|amplify_video_thumb|ext_tw_video_thumb)\/[^"]+)"/)?.[1];
        const author = quoted.match(/\(@(\w+)\)/)?.[1];
        const quoteText = quoted.match(/<p>\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? quoted.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '';
        const date = Date.parse(item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? '');
        posts.push({
          url: `https://x.com/${HANDLE}/status/${id}`,
          text: plain(own.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? title),
          date: Number.isFinite(date) ? Math.round(date / 1000) : Math.round(Date.now() / 1000),
          ...(image && { image: `${image}${image.includes('?') ? '&' : '?'}name=small` }),
          ...(author && { quote: { author, text: plain(quoteText) } }),
        });
      }
      if (posts.length)
        return Promise.all(
          posts.map(async (p) => ({
            ...p,
            text: await expandLinks(p.text),
            ...(p.quote && { quote: { ...p.quote, text: await expandLinks(p.quote.text) } }),
          })),
        );
    } catch {
      // The next feed.
    }
  }
  throw new Error('No feed answered');
}

/** The latest posts as the site shows them, newest first (maybe none). Throws if every source fails. */
async function recentPosts() {
  try {
    return await fromTimeline();
  } catch {
    return fromFeeds();
  }
}

const store = (body, age) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${age}` } });

/** The latest posts, `{ posts }`, or `{ error }`: from this location's cache when there, else the sources. */
async function recent(ctx) {
  const cache = caches.default;
  const hit = await cache.match(FRESH);
  if (hit) return hit.json();
  const last = await cache.match(LAST_GOOD).then((r) => r?.json()).catch(() => null);
  let posts;
  try {
    posts = await recentPosts();
  } catch {
    // Every source down: the newest list kept, or an error, held a few minutes (one for an error) so the
    // sources aren't asked on every request meanwhile, and are asked again soon.
    const body = last?.posts?.length ? { posts: last.posts } : { error: 'X is unreachable' };
    ctx.waitUntil(cache.put(FRESH, store(body, body.posts ? 300 : 60)));
    return body;
  }
  if (!posts.length) return { error: 'No post' };
  // Never older than the newest kept: a source that missed a newer post doesn't take the page back.
  if ((last?.posts?.[0]?.date ?? 0) > posts[0].date) posts = last.posts;
  const body = { posts };
  const same = last?.posts?.length === posts.length && last.posts.every((p, i) => p.url === posts[i].url);
  ctx.waitUntil(Promise.all([cache.put(FRESH, store(body, HOUR)), same ? null : cache.put(LAST_GOOD, store(body, MONTH))]));
  return body;
}

// /.well-known/search?q=: search the site for agents, named by the agent:endpoint meta on every page. The results
// come from the site's Cloudflare AI Search index, best chunk per page, as Markdown with each page's link; the same
// query is answered from the edge for ten minutes.
// Hybrid search (meaning and keywords) without the reranker or a rewritten query: in a test of ten questions it put
// the right page first or second for nine, where the reranker buried exact titles.
const SEARCH_RESULTS = 8;
const SEARCH_CACHE = 600;
const SEARCH_VERSION = 3;

async function search(url, env, ctx) {
  const q = (url.searchParams.get('q') ?? '').trim().replace(/\s+/g, ' ').slice(0, 300);
  // Markdown for agents; `format=json` gives the site's own pages (the 404's suggestions) the same results as data.
  const asJson = url.searchParams.get('format') === 'json';
  const reply = (body, status = 200, maxAge = SEARCH_CACHE) =>
    new Response(asJson ? JSON.stringify(body) : body, {
      status,
      headers: {
        ...open,
        'Content-Type': asJson ? 'application/json' : 'text/markdown; charset=utf-8',
        'Cache-Control': `public, max-age=${maxAge}`,
        'X-Robots-Tag': 'noindex',
      },
    });
  if (!q) return reply(asJson ? { error: 'Missing q' } : '# Search ankushkun.com\n\nAdd `?q=` with keywords or a question, for example `?q=3ds homebrew`.\n', 400, 0);
  // Bump SEARCH_VERSION when the search options change, so no answer from the old ones is served.
  const key = `https://api.ankushkun.com/.well-known/search?v=${SEARCH_VERSION}${asJson ? '&format=json' : ''}&q=${encodeURIComponent(q.toLowerCase())}`;
  const hit = await caches.default.match(key);
  if (hit) return hit;
  let chunks;
  try {
    ({ chunks } = await env.SEARCH.search({ query: q, ai_search_options: { retrieval: { max_num_results: 20 }, query_rewrite: { enabled: false }, reranking: { enabled: false } } }));
  } catch {
    return reply(asJson ? { error: 'Search is unavailable' } : '# Search is unavailable\n\nTry again in a minute, or read https://ankushkun.com/llms.txt.\n', 503, 0);
  }
  const best = new Map();
  for (const c of chunks) if (!best.has(c.item.key) || best.get(c.item.key).score < c.score) best.set(c.item.key, c);
  const pages = [...best.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, SEARCH_RESULTS)
    .map(({ item, text, score }) => {
      const meta = item.metadata ?? {};
      // Images say nothing to an agent, and a relative link only works on its own page.
      const excerpt = text
        .replace(/^---[\s\S]*?---\s*/, '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\]\(([^)\s]+)\)/g, (all, href) => {
          try {
            return `](${new URL(href, item.key).href})`;
          } catch {
            return all;
          }
        })
        .trim()
        .slice(0, 700);
      const title = String(meta.title || item.key).replace(/&(amp|lt|gt|quot|#39);/g, (e, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[n]);
      return { url: item.key, title, description: meta.description ?? '', excerpt, score: Math.round(score * 1000) / 1000 };
    });
  const res = asJson
    ? reply({ query: q, results: pages })
    : reply(
        `# Search results for "${q.replace(/"/g, "'")}" on ankushkun.com\n\n${
          pages.length
            ? pages.map((p) => `## [${p.title}](${p.url})\n\n${p.description ? `${p.description}\n\n` : ''}${p.excerpt}\n`).join('\n')
            : 'Nothing on the site matches. Try other words, or read https://ankushkun.com/llms.txt.\n'
        }`,
      );
  ctx.waitUntil(caches.default.put(key, res.clone()));
  return res;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);

    if (url.pathname === '/.well-known/search' && (req.method === 'GET' || req.method === 'HEAD')) return search(url, env, ctx);

    if (url.pathname === SPOT || url.pathname.startsWith(`${SPOT}/`)) return spot(req, url, ctx);

    if (url.pathname === '/x/recent' || url.pathname === '/x/latest') {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...open, 'Access-Control-Max-Age': '86400' } });
      if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: open });
      const { posts, error } = await recent(ctx);
      if (!posts) return json({ error }, 60, error === 'No post' ? 404 : 503);
      return json(url.pathname === '/x/latest' ? posts[0] : posts, CLIENT);
    }

    const route = ROUTES[url.pathname];
    if (!route) return new Response('Not found', { status: 404 });
    const site = siteOf(req);
    if (!site) return new Response('Forbidden', { status: 403 });
    const cors = corsFor(site);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Max-Age': '86400' } });
    if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });

    const q = url.searchParams.get('q')?.trim().slice(0, 100) ?? '';
    if (route === 'search' && !q) return new Response('Missing q', { status: 400, headers: cors });
    const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 30, 1), 50);

    const upstream = new URL(`${KLIPY}/${route}`);
    if (q) upstream.searchParams.set('q', q);
    upstream.searchParams.set('limit', String(limit));
    const pos = url.searchParams.get('pos');
    if (pos) upstream.searchParams.set('pos', pos.slice(0, 100));
    upstream.searchParams.set('media_filter', FORMATS);
    upstream.searchParams.set('contentfilter', 'medium');
    upstream.searchParams.set('key', env.KLIPY_KEY);

    const res = await fetch(upstream, { cf: { cacheTtl: route === 'search' ? 3600 : 600, cacheEverything: true } });
    if (!res.ok) return new Response('GIF search failed', { status: 502, headers: cors });
    return new Response(res.body, {
      headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${route === 'search' ? 3600 : 600}` },
    });
  },
};
