---
title: "Construct Computer"
description: "AI employees that each get their own cloud computer (browser, terminal, files, email and memory) on a desktop you can watch and take over."
date: 2026-02-20
updated: 2026-11-13
cover: ./cover.webp
coverAlt: "Construct Computer workspace and AI employees"
tags: ["ai-agents", "construct", "cloudflare", "product-hunt"]
featured: true
status: active
stack: ["TypeScript", "Cloudflare Workers", "Durable Objects", "React", "Hono", "MCP"]
links:
  - label: "Construct Computer"
    url: "https://construct.computer"
  - label: "Product Hunt"
    url: "https://www.producthunt.com/products/construct-computer"
  - label: "Construct Status"
    url: "https://status.construct.computer"
  - label: "CWAB benchmark"
    url: "https://github.com/construct-computer/cloud-workspace-agent-benchmark"
related: ["/blogs/running-ai-agents-on-cloudflare-not-vms", "/blogs/grokbot-alternative", "/blogs/clef-vs-jev-benchmark", "/blogs/jev-ai-agents", "/blogs/cheap-llm-for-ai-agents", "/blogs/ai-search-recommends-ai-employees"]
---

Nischal Naik and I started Construct in February 2026 around a straightforward bet; if you want an AI agent to finish real work, stop stuffing it into a chat box and hand it its own computer. Most of the code has my fingerprints on it.

The first build did the obvious thing: a browser desktop OS backed by a Bun and Elysia monolith on a VPS, about 1,300 lines of container plumbing and one Docker container per user. It worked, and the economics were terrible. Someone who signed up once and never came back cost as much as someone using Construct all day.

So on March 30 I moved the whole backend onto Cloudflare. The split is simple: the agent loop, chats, memory and WebSockets live in Durable Objects that hibernate when nothing is happening, and the Linux machine only wakes up when a task actually needs a shell. Paid plans opened right after, starting at $9 a month.

The rest of 2026 was mostly building, benchmarking and throwing away what didn't hold up:

- **April to May:** shipped an open source [app SDK](https://www.npmjs.com/package/@construct-computer/app-sdk) for MCP apps, a macOS notch companion and [CWAB](https://github.com/construct-computer/cloud-workspace-agent-benchmark), running Construct, OpenClaw and Hermes Agent through the same invoice reconciliation tasks across five models. Construct was the only one to hit 100% pass@3 on all five.
- **July to August:** rewrote the backend from scratch, ported the React desktop (window manager, Launchpad, Mission Control, Spotlight) over and migrated every existing user without dropping them.
- **August 23:** launched on Product Hunt and finished #1 Product of the Day and #5 Product of the Week in Productivity.
- **September to October:** shipped Zen Mode at [app.construct.computer](https://app.construct.computer/?utm_source=ankush.one&utm_medium=referral&utm_campaign=project) for people who want a calmer chat-first interface that works on a phone, alongside the full desktop at `os.construct.computer`, plus a small decision layer that started on [Jev](/blogs/jev-ai-agents/) and is moving to Cloudflare's Clef after [Clef beat it in my benchmark](/blogs/clef-vs-jev-benchmark/).
- **Late October:** rebuilt the core again into three Workers (`construct-web`, `construct-api`, `construct-agents`) with Cloudflare Containers that pack `/workspace` to R2 and sleep after 10 idle minutes. A sleeping computer costs nothing, waking one takes under a second, and running it flat out is roughly $0.074 an hour. The full breakdown is in [Running AI agents on Cloudflare without always-on VMs](/blogs/running-ai-agents-on-cloudflare-not-vms/).

The core platform is closed source. The public pieces are the [app SDK](https://github.com/construct-computer/app-sdk), [CWAB](https://github.com/construct-computer/cloud-workspace-agent-benchmark) and Foxwatch, the monitoring tool behind Construct's [status page](https://status.construct.computer).
