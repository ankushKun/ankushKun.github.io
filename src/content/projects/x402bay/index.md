---
title: "x402bay"
description: "A digital goods marketplace on Base Sepolia where clicking download triggers HTTP 402, settles USDC and returns the file with no checkout page."
date: 2025-11-16
tags: ["web3"]
status: archived
stack: ["Next.js", "React", "Tailwind CSS", "Coinbase x402", "Wagmi", "MongoDB"]
links:
  - label: "GitHub"
    url: "https://github.com/ankushKun/x402bay"
---

HTTP `402 Payment Required` sat unused for almost thirty years until Coinbase shipped `x402`. Over a couple of days in November 2025 I built x402bay on Base Sepolia testnet to see what a real digital-goods store felt like when payment lived inside the HTTP status code itself.

When you requested a paid file, the server replied with HTTP `402` and a USDC price; `x402-fetch` and `x402-next` settled payment from your wallet and replayed the request, returning the file with no checkout form in between. Listings, previews, search and likes lived in MongoDB Atlas, with Sign-In with Ethereum via RainbowKit, wagmi, viem and NextAuth.

The hosted testnet site is offline now; the full source is on GitHub.
