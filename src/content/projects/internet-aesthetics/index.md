---
title: "Internet Aesthetics"
description: "I threw out 168 AI-generated UI kits and built a free reference library instead: real websites, palettes, type and an MCP server for AI agents."
date: 2026-12-11
cover: ./cover.webp
coverAlt: "The Internet Aesthetics home page: its title over a desktop of floating windows holding Y2K futurism, cottagecore, 8-bit, Bauhaus and weirdcore pictures, with palette swatches and folders"
tags: ["web", "design", "ai-agents", "mcp", "developer-tools"]
featured: true
status: active
stack: ["Astro", "TypeScript", "Cloudflare Workers", "MCP", "Transformers.js", "MobileCLIP"]
links:
  - label: "Browse styles"
    url: "https://internetaesthetics.com/?utm_source=ankush.one&utm_medium=referral&utm_campaign=project"
  - label: "Set up your agent"
    url: "https://internetaesthetics.com/agents/?utm_source=ankush.one&utm_medium=referral&utm_campaign=project"
  - label: "MCP endpoint"
    url: "https://internetaesthetics.com/mcp"
  - label: "GitHub"
    url: "https://github.com/ankushKun/internetaesthetics.com"
  - label: "Discord"
    url: "https://discord.gg/EUjPc9M7Nq"
related: ["/blogs/internet-aesthetics"]
faq:
  - q: "Does Internet Aesthetics cost anything?"
    a: "No. The site, the JSON API and the MCP server are free, with no key, no sign-in and no ads. Sponsors pay for the hosting and research."
  - q: "How does my AI agent use it?"
    a: "Paste the setup prompt from the agents page into Claude Code, Codex, Cursor or another agent. It installs the Agent Skill and connects the MCP server, which lets the agent search the styles, read one in full, pull its references, build a moodboard and match a palette."
  - q: "Can I add a style or a website?"
    a: "Yes. Send a website, image, new style or correction with a link and a credit, on the site's submit page or as a GitHub issue. A bot checks each one and turns the accepted ones into a pull request."
---

Ask an AI agent for a Frutiger Aero website and it has to guess what that means. On day one I tried an image model on three styles (12 pictures for 79 cents), decided nothing on the site would be AI generated, and later tore down all 168 agent-built UI kits after realizing they still looked like slop. So I built the library around real references instead, across 42 hours and 337 commits.

Internet Aesthetics catalogs 168 styles from the web and print across 12 families, from Frutiger Aero and vaporwave to Bauhaus and Memphis. Each page covers where the style came from, its palette and typefaces, what to include and avoid, prompts, 770 screenshots of real websites and design work credited to their makers, and 497 licensed images. This site is listed too, as a reference for [Technozen](https://internetaesthetics.com/aesthetics/technozen/).

![The Frutiger Aero page: its name, other names, a short description, its era and who named it, beside a window of dolphins under a clear sea and a white Wii Remote](./style.webp "Each style opens with what it is, when it was around and who named it.")

## For agents
Agents get the same entries in forms they can read directly. The MCP server exposes ten tools to search styles, read one in full, pull references, build a moodboard, match a palette, compare two styles and send feedback. There is also an Agent Skill, a plugin for Claude Code and Gemini CLI, a JSON and Markdown API and a `DESIGN.md` of tokens and rules for every style. All of it is free, with no key and no sign-in.

![The agents page with the setup prompt in a terminal window: install the skill, then connect the MCP server](./agents.webp "One prompt sets up the skill and the MCP server in most agents.")

## Identify and build rules
The identify page guesses a picture's style straight in your browser. My first color-based matcher guessed right 1.3% of the time (random chance is 0.6%), so I switched to MobileCLIP-S0 (21 MB, small enough to fit under Cloudflare Workers' 25 MiB asset limit) running through Transformers.js and ONNX Runtime Web. It now hits 30% top-1 accuracy on 1,267 tagged images it never saw.

The site is Astro served by a Cloudflare Worker, with compare pages for styles people mix up, a separate assets repo so the main one stays light to clone, and a build checker that blocks deploys if any page misses alt text, uses an unlisted image host or slips in an em dash. Code is MIT, written entries are CC BY 4.0, and the full build story is in [I catalogued 168 internet aesthetics for AI agents](/blogs/internet-aesthetics/).
