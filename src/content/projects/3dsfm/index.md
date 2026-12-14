---
title: "3dsFM"
description: "An offline music player for the Nintendo 3DS playing MP3, Ogg, Opus and WAV with Cover Flow, a queue, visualizer and lid-closed playback."
date: 2026-10-13
tags: ["hardware", "game-dev"]
status: active
stack: ["C++17", "libctru", "Citro2D", "Citro3D", "NDSP"]
links:
  - label: "3dsFM"
    url: "https://ankush.one/3dsFM/"
  - label: "GitHub"
    url: "https://github.com/ankushKun/3dsFM"
cover: ./cover.jpg
coverAlt: "3dsFM logo and disc icon on a dark dot-grid background"
related: ["/blogs/nintendo-3ds-homebrew", "/projects/3dsdl"]
---

I had a folder of 600 downloaded songs and a New 3DS sitting next to my bed. Nintendo's built-in sound app is from 2011 and acts like it, so I reused the toolchain from [3dsDL](/projects/3dsdl/) and wrote my own. Drop files under `sdmc:/Music`, loose or in folders, and 3dsFM decodes MP3, Ogg Vorbis, Opus and WAV on the console (via mpg123, Tremor and libopus), reads ID3, Vorbis and WAV INFO tags, strips video-site junk like `(Official Video)` off titles and sorts everything into songs, artists and a play queue.

The bottom screen is the controller: a cover flow with flick physics, a grid or a list, loading art for what is on screen first so long libraries stay smooth. The top screen stays on the player, with the cover art fogged behind the title and a visualizer underneath. Close the lid and the music keeps going with the screens off, like an iPod with a hinge.

Reading hundreds of files off a 3DS SD card on every launch was slow, so 3dsFM writes a library index to the SD card after the first scan and comes up fast every time after that. The tag reader, scanner and queue have host-side tests running under AddressSanitizer, the 3D HOME Menu banner (with its own jingle) builds from a glTF model in the repo, and Docker plus GitHub Actions handle reproducible `.3dsx` and `.cia` builds.

It is a development build tested on a New 3DS. The whole story of getting audio, threads and the 3D banner to stop freezing real hardware is in [the blog post](/blogs/nintendo-3ds-homebrew/). GPLv3.
