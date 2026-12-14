---
title: "CommentKit"
description: "A two-line drop-in comment widget for static sites with nested threads, reactions and magic-link auth on Cloudflare Workers and D1."
date: 2026-01-01
cover: ./cover.webp
coverAlt: "CommentKit embeddable comments demo"
tags: ["cloudflare", "developer-tools", "web"]
status: archived
stack: ["Cloudflare Workers", "Hono", "D1", "React", "Tailwind CSS", "Resend"]
links:
  - label: "GitHub"
    url: "https://github.com/ankushKun/commentkit"
  - label: "CommentKit (Wayback Machine)"
    url: "https://web.archive.org/web/20260120162554/https://commentkit.ankush.one/"
---

I had written a handful of blog posts and wanted a comment section. My first thought was Disqus, because I had seen it everywhere, except the free tier runs ads and the paid plans felt absurd for a personal blog. I looked at Commento, Giscus and a few others, and none of them fit what I wanted.

So I built CommentKit.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/98HBWGddT6o" title="Demo video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>

## The two-line integration

Once you register and verify a site on CommentKit's dashboard, adding comments to any static page is two tags:

```html
<!-- Include the CommentKit bundle -->
<script src="https://commentkit.ankush.one/bundle.js"></script>

<!-- Add a div where you want comments -->
<div data-commentkit></div>
```

The hosted instance at `commentkit.ankush.one` is offline now, so that snippet only works if you self-host it. When active, the script reads the page URL, creates a page entry on first visit, loads nested replies and handles sign-in with no API keys in your frontend code.

## How the auth bridge works

```text
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────┐
│   Your Website  │◄───►│  Cloudflare Workers  │◄───►│ D1 Database │
│   (bundle.js)   │     │      (API Layer)     │     │  (SQLite)   │
└─────────────────┘     └──────────────────────┘     └─────────────┘
```

The tricky part of a drop-in comment widget is authentication. The widget renders on your site (`myblog.com`), while session cookies have to live on the CommentKit domain. Cookies don't work cross-domain, so `bundle.js` spawns a hidden iframe on the CommentKit host and talks to it over `postMessage`:

```text
Your Website (bundle.js)
    │
    ├── Creates hidden iframe -> commentkit.ankush.one/widget
    │
    ├── Sends messages via postMessage:
    │     { action: 'loadComments', domain: 'myblog.com', pageId: '/post' }
    │
    └── Receives responses:
          { action: 'commentsLoaded', data: [...] }
```

All API calls happen inside the iframe using HttpOnly cookies that JavaScript on the parent page (or the iframe itself) cannot read. The entire vanilla `bundle.js` comes out to about 70 KB minified (12 KB gzipped) with zero runtime dependencies.

## Backend and security

The API runs on [Cloudflare Workers](https://www.cloudflare.com/products/workers/) with [Hono](https://hono.dev/) and stores sites, pages, users, comments, reactions and sessions in [Cloudflare D1](https://developers.cloudflare.com/d1/). Login uses magic links through [Resend](https://resend.com/) so there are no passwords to store or leak. Write requests check HMAC-signed CSRF tokens, input sanitization strips all HTML, and CSP headers block inline scripts; every comment is treated as plain text, not code. A React dashboard handled site verification and moderation.

The hosted service is shut down now, and I am no longer maintaining it. The full codebase is on [GitHub](https://github.com/ankushKun/commentkit) if you want to read it or self-host your own instance.
