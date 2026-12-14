---
title: "TradeX (formerly PokePerps)"
description: "A non-custodial perpetual futures exchange for Pokemon card prices on Solana, independently audited before I shut the backend down in March 2026."
date: 2026-02-16
cover: ./cover.webp
coverAlt: "TradeX Pokemon card perpetual markets"
tags: ["solana", "defi", "ai-agents"]
status: archived
stack: ["Rust", "Pinocchio", "Solana", "TypeScript", "Elysia", "React", "MCP"]
links:
  - label: "TradeX (backend offline)"
    url: "https://tradex.cards"
  - label: "TradeX API Docs"
    url: "https://tradex.cards/docs"
  - label: "MCP Server (@tradexcards/mcp)"
    url: "https://www.npmjs.com/package/@tradexcards/mcp"
  - label: "Audit report (PDF)"
    url: "https://tradex.cards/audit-032026.pdf"
  - label: "GitHub"
    url: "https://github.com/tradexcards"
---

This started life as PokePerps: a Solana perpetuals exchange where you could go long or short on Pokemon card prices with up to 20x leverage. Prices were scraped from TCGPlayer every 30 seconds and published on-chain via a keeper oracle, with all positions, margin, liquidations and settlement handled non-custodially by a Rust and [Pinocchio](https://github.com/anza-xyz/pinocchio) Solana program.

On February 22, 2026 I renamed it TradeX, moved it to `tradex.cards` and its own GitHub org, and redeployed to a fresh mainnet address the next day. An independent auditor, `calc1f4r`, spent about eight days on the entire Solana program and found 1 high, 5 medium and 6 low severity issues. I fixed all 12 on March 4, shipped one follow-up the next day, and cut max leverage from 50x down to 20x at the same time. The [audit report](https://tradex.cards/audit-032026.pdf) is public.

I stopped working on it in March 2026 and turned the backend off, so you can no longer trade on it. The program, audit and write-up below are what remain.

## How it worked

```text
TCGPlayer.com                    Solana Blockchain
(card prices)                    (settlement layer)
      |                                |
      | scrape every 30s               |
      v                                v
+----------+    publish prices    +--------------+
| Backend  | ------------------> |   On-Chain   |
| (Elysia) |                     |   Program    |
|          | <------------------ |              |
|          |    read state       | (positions)  |
+----+-----+                     +--------------+
     | REST + WebSocket                 ^
     v                                  | sign txs
+----------+                            |
| Frontend | ---------------------------+
| (React)  |   Phantom wallet
+----------+
```

The backend ran on Bun, Elysia and SQLite, pushing live prices on-chain and streaming updates over WebSockets to a React 19 frontend connected through Phantom.

## AI agent integration

TradeX also shipped an [MCP server](https://www.npmjs.com/package/@tradexcards/mcp), [SKILL.md](https://tradex.cards/SKILL.md) and [llms.txt](https://tradex.cards/llms.txt) so Claude and other agents could trade programmatically (offline now with the backend):

```bash
# Claude Code (read-only)
claude mcp add tradex -- npx -y @tradexcards/mcp

# With trade execution
claude mcp add tradex -e TRADEX_KEYPAIR=/path/to/keypair.json -- npx -y @tradexcards/mcp
```

## Program addresses

| Network | Program ID |
| --- | --- |
| Mainnet | `TRDXCHHWWZdQXxkGFJxek1KU2hn19687xztNBy99Ca1` |
| Mainnet (PokePerps, old) | `8hH5CWo14R5QhaFUuXpxJytchS6NgrhRLHASyVeriEvN` |
| Devnet | `AzYLMDPsNDvzb8ShhVzNWBVv6k9ogCKpqdjWMhnkATdz` |

At the end of March 2026 my friend [internettrashh](https://github.com/internettrashh) built an autonomous trading agent on top of TradeX, and we entered it together in Protocol Labs' PL_Genesis hackathon ([repo](https://github.com/ankushKun/pl-hackathon)).
