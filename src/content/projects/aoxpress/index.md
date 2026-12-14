---
title: "aoxpress"
description: "An Express-style routing library for AO Lua processes with middleware and HTTP-like inter-process requests."
date: 2025-05-01
cover: ./cover.webp
coverAlt: "aoxpress AO backend framework demo"
tags: ["arweave", "developer-tools"]
status: archived
stack: ["Lua", "JavaScript", "Node.js", "AO"]
links:
  - label: "GitHub"
    url: "https://github.com/ankushKun/aoxpress"
related: ["/projects/luax", "/projects/apm"]
---

Writing handlers on AO meant repeating the same raw Lua `Handlers.add` tag-matching blocks over and over. Coming from Node, I missed being able to write `app.get()` and `app.post()`, so I built `aoxpress` to put an Express-style router and middleware layer inside an AO process without bloating the Lua bundle.

It also shipped with `ao-fetch` for HTTP-style request and response calls between AO processes, and [LuaX](/projects/luax/) lived in the same repo for rendering HTML from handlers. Archived now since I moved off AO, though the code is still on GitHub.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/biCIDfhGky0" title="aoxpress walkthrough" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>
