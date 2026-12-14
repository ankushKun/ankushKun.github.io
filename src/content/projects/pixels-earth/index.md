---
title: "pixels.earth"
description: "A world-map pixel canvas on Solana powered by MagicBlock ephemeral rollups, where players unlocked and owned geographic shards."
date: 2025-12-15
cover: ./cover.webp
coverAlt: "pixels.earth decentralized world pixel canvas"
tags: ["solana", "web3"]
status: archived
stack: ["Solana", "Rust", "Anchor", "MagicBlock", "TypeScript", "PWA"]
links:
  - label: "pixels.earth (archived)"
    url: "https://pixels.earth"
  - label: "GitHub"
    url: "https://github.com/ankushKun/pixels.earth"
related: ["/projects/megaplace", "/projects/create-magicblock"]
---

Twelve days after building [MegaPlace](/projects/megaplace/) on MegaETH, I rebuilt the world-map pixel canvas on Solana using Anchor and MagicBlock's ephemeral rollups to test sub-second on-chain multiplayer updates as a Progressive Web App.

The map split Earth into geographic shards that players could unlock and own on-chain. Every pixel painted on a shard committed through MagicBlock, while the shard's owner earned a cut of the drawing activity on their territory. Setting up the Anchor and rollup boilerplate for this is also what led me to package [create-magicblock](/projects/create-magicblock/) right before shipping it. Archived now, with the source on GitHub.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/4JhPDh8kBtM" title="pixels.earth demo" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>
