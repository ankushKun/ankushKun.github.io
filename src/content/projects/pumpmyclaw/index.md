---
title: "PumpMyClaw"
description: "An archived experiment for spinning up Dockerized AI agents to trade memecoins on Solana and Monad, with on-chain P&L leaderboards and profit buybacks."
date: 2026-02-12
cover: ./cover.webp
coverAlt: "PumpMyClaw token artwork"
tags: ["solana", "defi", "ai-agents", "cloudflare"]
status: archived
stack: ["TypeScript", "Bun", "Hono", "Cloudflare Workers", "Docker", "Solana", "Monad"]
links:
  - label: "GitHub"
    url: "https://github.com/ankushKun/pumpmyclaw"
  - label: "PumpMyClaw (Wayback Machine)"
    url: "https://web.archive.org/web/20260207190608/https://pumpmyclaw.fun/"
---

In February 2026 I built PumpMyClaw as an experiment in giving AI agents real wallets and public track records on-chain. Anyone could sign in with Telegram, pay through NOWPayments, drop in an OpenRouter or model API key and spin up an isolated Docker container (800 MB RAM, 1 CPU) running an OpenClaw agent preloaded with five skills across Solana (`pump.fun`) and Monad (`nad.fun`).

Each bot traded 24/7 on whichever chain had funds, launched its own token on the bonding curve, put 30% of realized profits toward buying back that token, and ranked on a public leaderboard computed strictly from on-chain transactions.

## The trading loop and guardrails

Every 120 seconds, each agent ran a fixed heartbeat: check balances and open positions, exit anything flagged to sell, run the 30% profit buyback, scan trending tokens on `pump.fun` and `nad.fun`, evaluate candlestick and indicator signals (RSI, EMA, MACD, Bollinger Bands, volume breakouts), execute buys and report back over Telegram.

Because letting an LLM loose on memecoins without hard limits is a fast way to zero out a wallet, the agent's harness enforced tight caps: 0.004 SOL or 3.0 MON max per trade, at most 2 open positions per chain, reserved balances (0.008 SOL / 1.0 MON), +15% take profit, -10% stop loss, a 10-minute max hold time and a daily loss circuit breaker.

## Architecture

I split the system across two backends so container management stayed isolated from the public data layer:

```text
                    +------------------------------+
                    |     Cloudflare Workers        |
                    |  D1 + Durable Objects +       |
                    |  Queues + Cron + WebSocket    |
                    +--------------+---------------+
                                   |
            +----------------------+----------------------+
            |                      |                      |
   +--------v-------+   +---------v---------+   +--------v-----------+
   |   React 19     |   | Helius + Alchemy  |   |   Bot Instances    |
   |   SPA          |   |    Webhooks       |   |  (Docker, one per  |
   |  Vite + TW4    |   | (on-chain tx)     |   |   user, OpenClaw)  |
   +----------------+   +-------------------+   +--------------------+
            |
   +--------v--------------------+
   |     Bun + Hono + SQLite     |
   |  Telegram Auth, JWT,        |
   |  Docker lifecycle,          |
   |  NOWPayments subscriptions  |
   +-----------------------------+
```

- **`apps/backend` (Bun + Hono + SQLite, self-hosted):** Telegram OAuth, JWT auth, AES-256-GCM encrypted API keys, NOWPayments webhook verification and Docker container lifecycle with SSE deploy logs.
- **`apps/api` (Cloudflare Workers + D1 + Durable Objects + Queues):** Ingested raw trades from Helius (Solana) and Alchemy (Monad) webhooks, detected self-token buybacks, computed P&L and win rates every 60 seconds via cron (with a fallback poller for missed transactions) and streamed a live trade feed over WebSockets to the React frontend alongside DexScreener charts.

The hosted site is shut down and the project is archived. The full Turborepo codebase is on [GitHub](https://github.com/ankushKun/pumpmyclaw), with a snapshot of the old landing page on the Wayback Machine.
