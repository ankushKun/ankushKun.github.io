---
title: "BetterIDEa"
description: "A browser IDE and dev toolkit for Arweave and AO that started at a Bangalore hackerhouse, debuted at AO's launch and was acquired by Forward Research."
date: 2023-12-01
tags: ["arweave", "developer-tools", "hackathon"]
featured: true
status: active
stack: ["TypeScript", "Next.js", "Lua", "Arweave", "AO", "HyperBEAM"]
cover: ./cover.jpg
coverAlt: "Ankush presenting BetterIDEa during the AO global launch"
links:
  - label: "BetterIDEa"
    url: "https://betteridea.arweave.net"
  - label: "BetterIDEa HyperBEAM IDE"
    url: "https://hyper_betteridea.arweave.net"
  - label: "GitHub: ide"
    url: "https://github.com/betteridea-dev/ide"
  - label: "GitHub: ao-package-manager"
    url: "https://github.com/betteridea-dev/ao-package-manager"
related: ["/projects/apm", "/timeline/hackerhouse"]
---

In December 2023 I took a sponsored Arweave Scholar ticket to Bangalore for Arweave India's first hackerhouse, right in the middle of my university exams. Writing SmartWeave contracts back then meant fighting local CLI setups before you could test ten lines of code, so I built a rough IDE that ran straight in the browser. It took first place.

Two months later AO was about to launch, and nobody had a simple way to write and run Lua processes without living in a terminal. I tore out the SmartWeave layer, rebuilt the editor around AO notebook cells and ended up demoing it live during the [AO testnet global launch](https://www.youtube.com/watch?v=9snJSH9CdUs) in February 2024.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/9snJSH9CdUs" title="BetterIDEa debut at the AO Global Launch" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>

After launch it stopped being a hackathon project. I added CLI tooling, npm integrations and the [AO Package Manager](/projects/apm/), and more than 1,000 developers built inside it.

In late 2024 Forward Research (the core team behind Arweave and AO) acquired BetterIDEa and brought me on as Entrepreneur in Residence. I spent almost a year there rewriting the IDE for HyperBEAM before [leaving in October 2025](/timeline/left-forward-research/) to go back to building on my own. Both IDE deployments and the repos are still online, though I am no longer maintaining them.
