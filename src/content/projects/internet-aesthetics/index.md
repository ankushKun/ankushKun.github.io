---
title: "Internet Aesthetics"
description: "A free library of 168 named visual styles, from Frutiger Aero to Bauhaus, with the real references, palettes and type an AI agent needs to design in them."
date: 2026-12-11
cover: ./cover.webp
coverAlt: "The Internet Aesthetics home page: its title over a desktop of floating windows holding Y2K futurism, cottagecore, 8-bit, Bauhaus and weirdcore pictures, with palette swatches and folders"
tags: ["web", "design", "ai-agents", "mcp", "developer-tools"]
featured: true
status: active
stack: ["Astro", "TypeScript", "Cloudflare Workers", "MCP", "Transformers.js", "MobileCLIP"]
links:
  - label: "Internet Aesthetics"
    url: "https://internetaesthetics.com/?utm_source=ankush.one&utm_medium=referral&utm_campaign=project"
  - label: "Set up your agent"
    url: "https://internetaesthetics.com/agents/?utm_source=ankush.one&utm_medium=referral&utm_campaign=project"
  - label: "MCP server"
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
**Every visual style the internet has a name for, written down with real references, so you or your AI agent can build in it.**

Ask an AI agent for a site in Frutiger Aero and it has to guess what that means. I wanted it to look the style up first, the way a designer pulls references before starting, so I made the place it looks things up.

There are 168 styles from the web and print, from Frutiger Aero and vaporwave to Bauhaus and Memphis, in 12 families. Each one has its own page: what it is and where it came from, its palette and typefaces, what to include and what to avoid, real websites and work in the style credited to their makers, images and prompts. This site is in there too, as a reference for [Technozen](https://internetaesthetics.com/aesthetics/technozen/).

![The Frutiger Aero page: its name, other names, a short description, its era and who named it, beside a window of dolphins under a clear sea and a white Wii Remote](./style.webp "Each style opens with what it is, when it was around and who named it.")

## For agents
Agents get the same entries in forms they can read. The MCP server has ten tools: it can search the styles, read one in full, pull its references, build a moodboard, match a palette, compare two styles, and send me feedback. There's also an Agent Skill, a plugin for Claude Code and Gemini CLI, a JSON and Markdown API, and a DESIGN.md of tokens and rules for every style. It's all free, with no key and no sign-in.

![The agents page with the setup prompt in a terminal window: install the skill, then connect the MCP server](./agents.webp "One prompt sets up the skill and the MCP server in most agents.")

## What's in it
- 770 screenshots of websites and design work in the styles, each credited to its maker and linked
- 497 images, each credited with its licence and source. Nothing on the site is AI generated
- An identify page that guesses a picture's style in your browser, and says how often it's right: first guess 30% of the time on 1,267 tagged images it never saw
- Compare pages for styles people mix up
- A submit form and GitHub issue forms for new websites, images, styles and corrections

## Stack
An Astro static site served by a Cloudflare Worker, which also runs the MCP server. The collection is JSON in the repo, and a checker holds every built page to the site's rules before it deploys. Identify runs MobileCLIP-S0 through Transformers.js and ONNX Runtime Web, all served from the site's own domain. The pictures live in a separate assets repo so the main one stays light to clone. The code is MIT and the written entries are CC BY 4.0.
