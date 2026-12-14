---
title: "3dsDL"
description: "Nintendo 3DS homebrew that scans a QR code or takes a URL and streams files straight to the SD card over verified HTTPS with resume."
date: 2026-10-12
tags: ["hardware", "game-dev"]
featured: true
status: active
stack: ["C", "C++", "libctru", "Citro2D", "libcurl", "mbedTLS"]
links:
  - label: "3dsDL"
    url: "https://ankush.one/3dsDL/"
  - label: "GitHub"
    url: "https://github.com/ankushKun/3dsDL"
cover: ./cover.jpg
coverAlt: "3dsDL SD card download banner"
related: ["/blogs/nintendo-3ds-homebrew", "/projects/3dsfm"]
---

I picked up a New 3DS in Thailand to play the Pokemon games I missed, and it turned into my favorite thing to carry around. The one part I hated was getting files onto it. Every homebrew guide starts with the same chore: power off the console, pop the SD card out, hunt down a reader.

I wanted the version where you point the 3DS camera at a QR code on your phone, pick a folder, and the file lands straight on the SD card while the console stays on. [Multidownload](https://github.com/hax0kartik/Multidownload) did something close back in 2017, so I rebuilt the idea around libcurl, mbedTLS, quirc for QR decoding and a Citro2D interface that matches the HOME Menu.

Writing a downloader for a 2011 handheld has a few constraints you never think about on a laptop:

- **No holding files in RAM.** The app checks free space first and streams straight to the SD card, showing live speed and time left. If the 3DS WiFi drops mid-transfer, it confirms the server's file hasn't changed and resumes where it stopped.
- **Wrong clock, broken HTTPS.** TLS verification fails the moment a console's date is off, which happens constantly on an old 3DS. 3dsDL pulls internet time over NTP before verifying certificates against a bundled Mozilla CA store, keeps redirects on HTTPS and warns you before touching plain HTTP.
- **No PC step after the download.** It unzips archives on the console, asks before overwriting anything and keeps a History list so you can retry a link without typing it again on a tiny resistive screen.

To avoid debugging network code by swapping SD cards all afternoon, the download engine runs integration tests against local HTTP, HTTPS and NTP servers, and both the `.3dsx` and `.cia` (with a 3D HOME Menu banner and animated icon) build reproducibly in Docker through GitHub Actions.

It's at version 0.3.1, tested on a New 3DS. The same toolchain went on to power [3dsFM](/projects/3dsfm/), and the whole hardware debugging log is in [What I learned writing two Nintendo 3DS apps in 2026](/blogs/nintendo-3ds-homebrew/). GPLv3, like the project it grew from.
