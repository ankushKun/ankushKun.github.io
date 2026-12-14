---
title: "WAuth"
description: "Social-login SDK with invisible non-custodial Arweave wallets behind Google, X, GitHub and Discord login (~5,300 npm downloads)."
date: 2025-06-29
cover: ./cover.webp
coverAlt: "WAuth social-login invisible wallet logo"
tags: ["arweave", "developer-tools"]
status: archived
stack: ["TypeScript", "React", "Next.js", "Arweave", "OIT"]
links:
  - label: "WAuth (archived web app)"
    url: "https://wauth_subspace.arweave.net/"
  - label: "GitHub"
    url: "https://github.com/subspace-dev/wauth"
  - label: "npm (@wauth/sdk)"
    url: "https://www.npmjs.com/package/@wauth/sdk"
related: ["/projects/subspace"]
---

Most web3 apps lose people at the "Connect Wallet" screen. While building [Subspace](/projects/subspace/) as Entrepreneur in Residence at Forward Research, I built WAuth so users could sign into Arweave apps with Google, X, GitHub or Discord without installing a browser extension or copying down a seed phrase.

Under the hood it used OIT authentication to generate and manage a non-custodial wallet quietly in the background, wrapped in a drop-in React and Next.js SDK (`@wauth/sdk`). It passed 5,300 npm downloads and was later adopted by ArLink Labs. Archived here since I moved off Arweave tooling.
