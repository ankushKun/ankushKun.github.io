---
title: "I catalogued 168 internet aesthetics for AI agents"
description: "I had AI agents make UI kits for 168 internet aesthetics and threw them all out. What I built instead is a library of real, credited references that agents read over MCP."
date: 2026-12-13
tags: ["ai-agents", "design", "web", "mcp"]
cover: ./cover.webp
coverAlt: "The UI kit my agent made for Frutiger Aero: a blue music app called Orbit with a glossy settings window, a song library table and a storage meter, in sky blue gradients with green gel buttons"
related: ["/projects/internet-aesthetics"]
draft: false
---
For part of December 12, every style on [Internet Aesthetics](https://internetaesthetics.com/?utm_source=ankush.one&utm_medium=referral&utm_campaign=internet-aesthetics) had a UI kit that an AI agent made. Then I took all 168 down. The one above is the Frutiger Aero kit, and putting it next to the real Frutiger Aero is how the site ended up as a library of references.

Internet Aesthetics collects the visual styles the internet has named, from Frutiger Aero and vaporwave to Bauhaus and Memphis, and I built it for AI agents. Ask one for a site in Frutiger Aero and you get the style's surface, glossy buttons and bubbles in sky blue, laid over whatever layout it would have made anyway. I wanted it to start the way a designer does, with a pile of references.

## Three rounds of agent-made kits

My first idea was to have agents make the material themselves. On day one I tried an image model on three styles, with a hero, a moodboard, a UI kit and a wallpaper for each: 12 pictures for 79 cents. I decided the same day that no picture on the site would be AI generated.

The second try was code. An agent ran overnight writing a stylesheet and a set of components for each style. My note on the first Frutiger Aero kit just said "sloppy", and my verdict on the next round was "AI generated slop", because they came out as illustrated posters you couldn't build anything with.

For the third round I tightened everything. Every style filled in the same specimen, an app screen plus a sheet of components, under a fixed contract of colour and type tokens, with body text at 4.5:1 contrast, visible focus states and layouts that held up at phone width. All 168 passed those checks and still looked like slop, so I hid them.

The cover is a 2020s settings screen painted sky blue, down to the toggle switch and the storage meter. Here's Frutiger Aero from when it was around:

![Two websites from 2007 on Internet Aesthetics: the Windows Vista product page, an aurora green to blue gradient behind a glass framed panel, and the Skype homepage, white cloud cutouts around a photo with a glossy lime download button](./01-websites.webp)
![Two websites from 2007 on Internet Aesthetics: the Windows Vista product page, an aurora green to blue gradient behind a glass framed panel, and the Skype homepage, white cloud cutouts around a photo with a glossy lime download button](./01-websites.dark.webp)

Microsoft's Vista page is an aurora gradient behind a glass-framed panel, with a dark gel tab bar and Segoe type. Skype's homepage is white cloud cutouts around a photo and a glossy lime download button. Each one is built around its own picture and layout, while the third round put every style into the same modern app screen and changed the colours and type. Every rule I added made that screen tidier without bringing it any closer to 2007.

## What I built instead

Each style has a page with what it is, where it came from and who named it, its palette in hex, the typefaces you'd have seen plus a free one to use, and what to include and avoid, followed by websites and design work in the style, images and prompts.

![The Frutiger Aero page on Internet Aesthetics: its name and other names, a short description, its era and who named it, beside pictures of dolphins under a clear sea and a white Wii Remote](./02-style.webp)
![The Frutiger Aero page on Internet Aesthetics: its name and other names, a short description, its era and who named it, beside pictures of dolphins under a clear sea and a white Wii Remote](./02-style.dark.webp)

| What's in it | Count |
| :-- | --: |
| Styles | 168 |
| Families | 12 |
| Screenshots of websites and design work | 770 |
| Public domain and CC0 images | 497 |
| MCP tools | 10 |

Every reference is a primary source: the maker's own page, live or from the Wayback Machine, never Pinterest, social posts, fan wikis or reposts. The screenshots are ours, each credited to its maker and linked. Agents did the digging in batches, and I looked at every contact sheet before anything went in. Some styles barely exist online, so Festival Marketplace has only two references because nothing else met the rules. This site is in there too, as a reference for [Technozen](https://internetaesthetics.com/aesthetics/technozen/?utm_source=ankush.one&utm_medium=referral&utm_campaign=internet-aesthetics).

## How an agent reads it

Setting it up is one prompt from [the agents page](https://internetaesthetics.com/agents/?utm_source=ankush.one&utm_medium=referral&utm_campaign=internet-aesthetics) that you paste into Claude Code, Codex, Cursor or another agent. It installs the Agent Skill and connects the MCP server, which needs no key or sign-in. By hand, it's two commands:

```sh
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -g -y
npx add-mcp https://internetaesthetics.com/mcp -n internet-aesthetics -g -y
```

The server has ten tools. With them an agent can search the styles, read one in full, pull its references, build a moodboard, match a palette or compare two styles, and it can send me feedback, which lands in my Discord. Reading Frutiger Aero gets it this, trimmed:

```json
{
  "name": "Frutiger Aero",
  "era": { "start": 2004, "end": 2013 },
  "markers": [
    "glossy glass and gel buttons",
    "skeuomorphic interfaces",
    "sky blue to grass green gradients"
  ],
  "palette": [
    "#0a7bd6", "#5fc7f5", "#9be15d",
    "#2e8b3e", "#ffffff", "#d8f1ff"
  ],
  "type": {
    "seen": ["Frutiger", "Segoe UI", "Myriad", "Lucida Grande"],
    "free_display_face": "Mulish"
  },
  "avoid": ["dark or moody palettes", "flat icons with no gloss"]
}
```

Agents that can read images get the reference screenshots along with the text. Every style is also a DESIGN.md of tokens and rules, and the same data is a plain JSON and Markdown API for scripts and other tools.

## Guessing a style from a picture

The site also has an [identify page](https://internetaesthetics.com/identify/?utm_source=ankush.one&utm_medium=referral&utm_campaign=internet-aesthetics): drop in a picture and it guesses the style. The first version matched colours and said "97% sure" on its sample pictures, but that number was a bonus the code gave pictures it already knew. When I finally measured it, the matcher's first guess was right 1.3% of the time. Picking at random gets 0.6%.

Then I tested image models on the site's own 1,267 tagged pictures, each one judged by a model that had never seen it:

![Bar chart of how often each model guesses a picture's style. MobileCLIP-S0, 21 MB with a research-only licence: right first 29.5%, in its top five 57.4%. CLIP ViT-B/16, 83 MB, MIT: 30.8% and 57.5%. DINOv2-small, 14 MB, Apache 2.0: 15% and 35%. The colour matcher the site launched with: 1.3% and 6%. Picking at random: 0.6% and 3.1%.](./03-identify.webp)
![Bar chart of how often each model guesses a picture's style. MobileCLIP-S0, 21 MB with a research-only licence: right first 29.5%, in its top five 57.4%. CLIP ViT-B/16, 83 MB, MIT: 30.8% and 57.5%. DINOv2-small, 14 MB, Apache 2.0: 15% and 35%. The colour matcher the site launched with: 1.3% and 6%. Picking at random: 0.6% and 3.1%.](./03-identify.dark.webp)

MobileCLIP-S0 is the one that now runs in your browser. Its first guess is right 30% of the time, and the answer is in its top five for 57% of pictures. When it says "likely", it's right 63% of the time, and the page shows those numbers next to every answer.

MobileCLIP's weights are under Apple's research-only licence. CLIP ViT-B/16 is MIT licensed and scores about the same, but its image model is 83 MB, and Cloudflare Workers serves files of 25 MiB at most, while MobileCLIP-S0's is 21 MB. The licence and Apple's notice ship next to the weights, and swapping the model is a one-line change if it ever has to happen.

## How agents built it in 42 hours

The first commit went in late on December 11 with the site, the Worker and the MCP server already in it. By the evening of December 13 there were 337 commits, 298 of them on December 12. Claude Code wrote almost all of it, across about 20 sessions that shared one notes file of decisions and of questions waiting on me. I decided what to research first and which sources count, and I was the one saying "this is slop".

The rules an agent mustn't forget live in a checker that fails the build. Every page needs one heading, a unique title and description, and alt text on every picture. Links may only go to Wikimedia Commons, Creative Commons or a listed design reference, and no page may contain an em or en dash.

## Try it

[Internet Aesthetics](https://internetaesthetics.com/?utm_source=ankush.one&utm_medium=referral&utm_campaign=internet-aesthetics) is free and has no ads. Point your agent at the agents page, or browse the styles yourself. If a style is missing or you know a better example, [send it in](https://internetaesthetics.com/submit/?utm_source=ankush.one&utm_medium=referral&utm_campaign=internet-aesthetics) with a link and a credit. A bot checks each one and turns the accepted ones into a pull request for me to merge.
