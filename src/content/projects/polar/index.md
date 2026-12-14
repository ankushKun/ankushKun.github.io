---
title: "Polar"
description: "Vercel-style Git deployments for Walrus Sites on Sui: connect a GitHub repo and publish without touching a wallet or buying WAL."
date: 2026-05-10
cover: ./cover.webp
coverAlt: "Polar glacial canyon backdrop and logo for Walrus Sites deployments on Sui"
tags: ["web3", "developer-tools", "cloudflare"]
status: archived
stack: ["React", "Hono", "Cloudflare Workers", "Cloudflare Containers", "D1", "Sui", "Walrus"]
links:
  - label: "GitHub"
    url: "https://github.com/ankushKun/polar"
  - label: "walrus-deploy CLI"
    url: "https://github.com/ankushKun/walrus-deploy"
related: ["/projects/dumdumdeploy"]
---

I built Polar as [DumDumDeploy](/projects/dumdumdeploy/) for Sui. Sign in with GitHub, pick a repo, and Polar detected the framework (Next.js, Vite, Astro, Nuxt, SvelteKit, Remix, Angular and monorepos), built it inside a throwaway Cloudflare Container, checked that the output was a safe static site, calculated the exact WAL and SUI cost and published from a platform wallet so users never had to touch crypto.

GitHub webhooks redeployed on every push to `main` with commit-pinned deploys, encrypted project secrets and live build logs, and a hosted MCP server with API keys let AI agents deploy too. The deploy step itself lives in a small public CLI, [walrus-deploy](https://github.com/ankushKun/walrus-deploy), which wraps Mysten's `site-builder` and handles SPA routing, MIME types and cache headers.

The hosted version isn't running anymore, so both repos on GitHub are the place to look.
