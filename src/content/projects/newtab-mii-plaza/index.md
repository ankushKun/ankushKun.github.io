---
title: "New Tab Mii Plaza"
description: "A browser extension that turns every new tab into a Wii U style Mii plaza, with your favorite sites pinned as glass blocks around the edge."
date: 2026-11-25
cover: ./cover.webp
coverAlt: "New Tab Mii Plaza in dark mode: a crowd of Miis in the middle of the plaza with GitHub, X and Construct pinned as glass blocks"
tags: ["web", "graphics"]
featured: true
status: active
stack: ["TypeScript", "WXT", "Three.js", "WebGL", "FFL.js", "Chrome Extension", "Firefox Add-on"]
links:
  - label: "New Tab Mii Plaza"
    url: "https://ankushkun.com/newtab-mii-plaza/"
  - label: "Chrome Web Store"
    url: "https://chromewebstore.google.com/detail/iomoadjdgikohalaohjpabppalbomibk"
  - label: "GitHub"
    url: "https://github.com/ankushKun/newtab-mii-plaza"
  - label: "Support"
    url: "https://ankushkun.com/newtab-mii-plaza/support/"
faq:
  - q: "Which browsers does New Tab Mii Plaza work in?"
    a: "Chrome and browsers built on it, like Edge, Brave, Opera and Vivaldi, install it from the Chrome Web Store. Firefox 140 or newer is supported too and installs from the project page while the Firefox Add-ons listing is in review. Safari and phones aren't supported."
  - q: "Can I put my own Miis in the plaza?"
    a: "Yes. Open Settings, go to Miis and drop in a picture of a Mii QR code from a 3DS or Wii U, and that Mii joins the crowd."
  - q: "Does it track what I do?"
    a: "No. There's no account, no ads and no analytics. Your pins sync through your browser's own account, and custom pictures and Miis stay on your computer."
related: ["/projects/mixtunes"]
---

The home page of this site is a 3D Mii plaza modeled on the Wii U's. I wanted to see it more often than whenever I opened my own website, and a new tab is the page I open more than any other, so that's where it went.

Ten glass blocks float around the plaza, each holding a pinned site with its own icon and color, or any custom picture or animated GIF. Click a block to dive into the site, right-click to edit it, or drag it to give it a spin. Miis wander between them chatting in little voices, and you can pick them up and throw them. You can also drop in 3DS or Wii U Mii QR codes to add your own crowd, switch light, dark or automatic themes, show a corner clock and export or import your pins as a backup. No account, no ads and no tracking; pins sync through your browser's own account.

![The plaza in light mode with the first-run tip from my Mii, empty blocks along the top and GitHub, my Mii, Construct and X pinned below](./plaza-light.webp "Light mode, with the tip a new install shows on its first tab.")

![Settings: the ten blocks to drag and swap, theme, corner clock, Mii voices, corner links and backup](./settings.webp "Settings: drag blocks to swap them, pick a theme and back up your pins.")

## Keeping a new tab fast
A new tab has to open instantly, which a full 3D scene doesn't do on its own. The extension runs the same plaza and character engine as this site, minus the opening sequence, sounds, speech bubbles and DJ, and caps the crowd at 40 Miis instead of 110 (24 on a weak device). Settings and the Mii manager only load when you open them. After five minutes without input the plaza stops drawing, and a tab left in the background for three minutes gives its graphics memory back. That last piece matters more than it sounds: Chrome runs every page of an extension in one process with a hard cap of 16 WebGL contexts, so a dozen open new tabs would otherwise start losing their plazas.

## Announcements
When I ship a launch or a new post, my Mii says it as a bubble on the plaza. The extension checks at most every six hours, with no cookies or tracking, and each announcement shows once.

## Stack
TypeScript on [WXT](https://wxt.dev/) building one codebase for Chrome and Firefox, Three.js for the plaza, and [FFL.js](https://github.com/ariankordi/FFL.js) for rendering Miis in WebAssembly. Because FFL.js is AGPL, so is the extension, and every GitHub release ships both the store builds and the source archive.

*New Tab Mii Plaza is a fan project, not affiliated with or endorsed by Nintendo. Mii, Wii U and Nintendo 3DS are trademarks of Nintendo.*
