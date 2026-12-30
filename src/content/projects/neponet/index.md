---
title: "NepoNet"
description: "Finds warm intro chains from you to anyone on X, scores every hop, drafts the ask and exposes a remote MCP server for coding agents."
date: 2026-09-18
cover: ./cover.webp
coverAlt: "NepoNet warm intro graph on X"
tags: ["ai-agents", "construct", "cloudflare", "web", "product-hunt"]
featured: true
status: active
stack: ["TypeScript", "Hono", "Cloudflare Workers", "React", "SQLite", "MCP"]
showcase:
  order: 3
  name: "Nepotism Network"
  image: ./showcase.webp
  icon: ./icon.png
  line: "Find a warm intro on X"
  note: "#9 Product of the Day"
  clip: /media/showcase-neponet.mp4
links:
  - label: "nepotism.network"
    url: "https://nepotism.network"
  - label: "Product Hunt"
    url: "https://www.producthunt.com/products/nepo-network"
  - label: "Agent setup (agents.md)"
    url: "https://nepotism.network/agents.md"
related: ["/timeline/neponet-product-hunt", "/projects/construct-computer"]
---

Every intro that mattered during Construct's Product Hunt launch came through a friend of a friend, and digging through follower lists by hand took weeks. So I teamed up with Vibhansh Alok (who handled the design) and built NepoNet to automate it. It launched on Product Hunt in September 2026 as Nepotism Network and finished [#9 Product of the Day](/timeline/neponet-product-hunt/).

Give NepoNet any X handle and it searches public follow lists for chains where each person already follows the previous one. It scores every route from 0 to 100 for warmth, explains each hop, drafts the first message and points out who to get closer to first. It never sends anything on your behalf. A Plan tab researches everyone along a route, an Outreach board tracks who you've contacted, and you can bring your own model through OpenRouter or your own key.

## For agents too
NepoNet exposes a remote MCP server with OAuth, an HTTP tools API with an OpenAPI spec, an `llms.txt` and an installable Agent Skill so Claude Code, Codex or Cursor can pull warm-intro routes the same way you do in the browser.

## Stack
A TypeScript monorepo on Cloudflare: React with canvas route rendering up front, and a Hono + SQLite API behind a Worker. The day after launch, the follow graph outgrew its Durable Object, so I moved the API onto a dedicated server while keeping it behind the same Cloudflare Worker.

Free to start; Premium is $6.99 a month for 100 searches a day.
