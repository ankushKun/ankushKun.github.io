---
title: "MegaPlace"
description: "A world-map r/place on MegaETH testnet where every pixel click fires a real-time on-chain transaction through session keys."
date: 2025-12-03
cover: ./cover.webp
coverAlt: "MegaPlace collaborative world pixel map over Apple Park"
tags: ["web3"]
status: archived
stack: ["Solidity", "Hardhat", "MegaETH", "Bun", "Express", "React", "Leaflet"]
links:
  - label: "MegaPlace demo"
    url: "https://ankushkun.com/megaplace/"
  - label: "GitHub"
    url: "https://github.com/ankushKun/megaplace"
  - label: "MegaPlace demo on X"
    url: "https://x.com/ankushKun_/status/1996342708559073581"
related: ["/projects/pixels-earth"]
---

I built MegaPlace to test whether MegaETH's sub-millisecond block times could actually make an on-chain `r/place` feel like a normal web app. Instead of a flat square, I mapped the canvas onto Earth in Web Mercator using Leaflet and put every pixel placement permanently on-chain.

Nobody wants a MetaMask popup on every single pixel, so session keys handled signing silently in the background, with a `0.01 ETH` pass unlocking two hours without rate limits. A Bun and Express backend cached canvas state and pushed live updates to browsers over SSE.

Twelve days later I rebuilt the world-map pixel idea on Solana with MagicBlock ephemeral rollups as [pixels.earth](/projects/pixels-earth/). MegaPlace is archived now, with the code and demo on GitHub and X.
