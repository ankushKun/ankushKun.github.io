---
title: "APM: AO Package Manager"
description: "A permanent package registry and CLI installer for AO Lua processes, adopted to load by default in every aos process."
date: 2024-07-01
cover: ./cover.webp
coverAlt: "APM CLI ASCII banner and interactive package manager prompt"
tags: ["arweave", "developer-tools"]
status: archived
stack: ["Lua", "TypeScript", "Arweave", "AO"]
links:
  - label: "APM"
    url: "https://apm_betteridea.arweave.net"
  - label: "GitHub: ao-package-manager"
    url: "https://github.com/betteridea-dev/ao-package-manager"
  - label: "GitHub: apm-cli"
    url: "https://github.com/ankushKun/apm-cli"
related: ["/projects/betteridea", "/projects/luax"]
---

Early AO builders kept copying and pasting the same Lua helpers from one process into another because there was nowhere to publish shared modules. I built APM to fix that: a versioned registry stored permanently on Arweave, paired with a CLI and one-click installs inside [BetterIDEa](/projects/betteridea/), roughly doing for AO what npm or LuaRocks does everywhere else.

The biggest win came while I was at Forward Research: core AO tooling adopted APM and made it load by default in every `aos` process. I no longer maintain it after leaving Forward Research, so it's archived here, with the registry and both repos still up.
