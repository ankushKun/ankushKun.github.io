---
title: "Subspace"
description: "A Discord-style chat platform on Arweave and AO, rewritten from scratch on HyperBEAM in late 2025 before the node went offline."
date: 2025-06-10
tags: ["arweave", "web3"]
status: archived
stack: ["TypeScript", "React", "Arweave", "AO", "HyperBEAM"]
cover: ./cover.jpg
coverAlt: "Subspace logo and tagline: Group chat with your friends"
links:
  - label: "Subspace (static bundle, node offline)"
    url: "https://subspace.arweave.net"
  - label: "GitHub"
    url: "https://github.com/subspace-dev/app"
  - label: "Subspace demo on X"
    url: "https://x.com/use_subspace/status/1982168682064212271"
related: ["/projects/wauth"]
---

I built Subspace to see if a full Discord-style chat app (servers, channels, direct messages and permanent history) could run directly on Arweave and AO instead of centralized servers. Onboarding people who didn't own a crypto wallet was the first wall I hit, which is what pushed me to build [WAuth](/projects/wauth/) alongside it so users could sign in with Google, X, GitHub or Discord.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/8TsBYd6FcQc" title="Subspace demo" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>

Between September and November 2025 I rewrote Subspace from scratch on HyperBEAM, adding a waitlist, DMs, temporary conversations and guest accounts. Both the app and SDK repos are archived now; `subspace.arweave.net` still serves the static frontend bundle, though the HyperBEAM node behind it is offline.
