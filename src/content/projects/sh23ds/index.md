---
title: "sh23ds: Silent Hill 2 for Nintendo 3DS"
description: "I rebuilt Silent Hill 2 in C from the 2002 PC Director's Cut executable to run natively on the Nintendo 3DS, with Enhanced Edition fixes and a browser packer."
date: 2026-10-18
tags: ["hardware", "game-dev"]
featured: true
status: active
stack: ["C", "libctru", "Citro3D", "Python", "WebAssembly", "Ghidra"]
links:
  - label: "SH2 3DS + Install Guide"
    url: "https://ankush.one/sh23ds/"
  - label: "GitHub"
    url: "https://github.com/ankushKun/sh23ds"
cover: ./cover.jpg
coverAlt: "sh23ds banner showing Silent Hill 2 running natively on the Nintendo 3DS"
related: ["/blogs/silent-hill-2-3ds-port", "/blogs/nintendo-3ds-homebrew", "/projects/3dsfm", "/projects/3dsdl"]
faq:
  - q: "Where do I get the game files?"
    a: "From your own copy of the PC game, *Silent Hill 2: Director's Cut*. sh23ds doesn't host, link to or share game files, and the repository refuses commits that contain any."
  - q: "Can I use the v1.0 PC release or the Enhanced Edition?"
    a: "Not v1.0: the converters read tables from the Director's Cut executable, so the packer only accepts that build (MD5 `f3f5360298b6d0f6f2e09cf24a0925d1`). The Enhanced Edition's packs work, and the packer uses them when it finds your `sh2e` folder. Put the original Director's Cut exe back first, since the Enhanced Edition's setup replaces it."
  - q: "Is this the 2024 remake, or an emulator?"
    a: "Neither. It's the 2001 game, rebuilt from the PC Director's Cut and running as native code on the 3DS's own CPU and GPU. The PC game's data is converted once, on your computer."
  - q: "Why is there no sound?"
    a: "The 3DS needs a dump of its DSP firmware at `sdmc:/3ds/dspfirm.cdc` before any homebrew can play sound. Run [DSP1](https://github.com/zoogie/DSP1/releases) once from the Homebrew Launcher and restart sh23ds."
  - q: "Does it run on an original 3DS or 2DS?"
    a: "Yes, with a lighter profile: fewer fog sprites and streamed town tiles, no character shadows and a 30 fps cap, in the normal 64 MB memory mode. It plays through in the emulator's Old 3DS model, but nobody has run it on a real original 3DS yet, so reports are very welcome."
---

After writing [3dsDL](/projects/3dsdl/) and [3dsFM](/projects/3dsfm/) for my New 3DS, I wanted to see whether the same console could hold a whole game from 2001. My initial research plan estimated 12 to 24 months part-time to reverse-engineer Silent Hill 2; with Ghidra, the REA MCP server and Claude Code agents translating functions with every PC address cited in a comment, version 0.1.0 ran from the restroom mirror to all six endings between October 16 and October 18, 2026.

It is not an emulator and not the 2024 remake. Every system (camera, room lighting, fog, enemies, events and cutscenes) is native C on the 3DS's ARM11 CPU and PICA200 GPU. All 17 areas, every puzzle and boss, all 128 in-engine cutscenes and movies, the six endings, New Game+ and Born From a Wish are in. You bring your own PC Director's Cut files: a packer converts them in your browser (using Pyodide, ffmpeg.wasm and WebAssembly texture encoders, uploading nothing) or with Docker, and the app installs from a QR code in FBI.

The full reverse-engineering log (6,620 functions, SecuROM import recovery, PS2 debug symbols and the hardware bugs Azahar never caught) is in [Porting Silent Hill 2 to the Nintendo 3DS](/blogs/silent-hill-2-3ds-port/).

![The restroom from the start of the game on the top screen, with the play page on the touch screen: the map of the Observation Deck with James' position, his condition as a heartbeat line, and his healing items](./play-page.jpg "The play page on the touch screen: the map with James' position, his condition, the weapon in hand and the healing items as quick slots.")

## What is ported

- Every area, cutscene, puzzle, boss and ending of the 2001 game, plus Born From a Wish and New Game+
- The PC's 100-function camera module driven by each room's own `.cam` data
- Room lighting, fog and drifting fog particles computed from the executable's own `DrawEnvData` tables, plus James' flashlight as a per-pixel spotlight with stencil shadows
- [Enhanced Edition](https://enhanced.townofsilenthill.com/SH2/) fixes built in (PS2 flashlight, corrected fog and lighting, tap-to-kick / hold-to-stomp), plus Enhanced Edition packs used automatically if present
- PC music, sound effects and voices, with layered AIX music decoded on the New 3DS's spare core
- Dual-screen UI: touch screen for lists, live map and healing quick slots, top screen for 3D item models and gameplay
- Remappable New 3DS (C-Stick, ZL, ZR) and original 3DS controls, with Directional and Rotational styles, ten save slots and a diagnostic setup screen if game data is missing

![The Items screen: a health drink's turning model and name on the top screen, and the item list with Use, Examine, Mark and Back on the touch screen](./items.jpg "Items: the list on the touch screen, the item's model on top.")

## What you need

- A New 3DS, New 3DS XL, New 2DS XL, or any original 3DS, 3DS XL or 2DS running [Luma3DS](https://3ds.hacks.guide/) with FBI installed
- Your own unmodified PC copy of *Silent Hill 2: Director's Cut* (`sh2pc.exe` and the `data` folder)
- A desktop browser (Chrome, Edge, Firefox or Safari) for the browser packer, or Docker
- About 1.3 GB free on the SD card, and about 1.5 GB free on your computer while packing

The whole install takes under an hour with the browser packer, most of it waiting.

## Install

### 1. Build the game data

Open the [packer page](https://ankush.one/sh23ds/) in a desktop browser, pick your `Silent Hill 2` folder (the one holding `sh2pc.exe`) and press Start. When it finishes, save the zip. Nothing is uploaded or installed. Plan for 10 minutes to 2 hours depending on your machine: three workers in Chrome on an 11-core Mac packed all 5,750 files in about seven minutes, while the "Same as Docker" texture quality adds an hour or more.

If you prefer Docker, verify your executable hash first, then run the packer image (the first run pulls about 900 MB):

```sh
# should print f3f5360298b6d0f6f2e09cf24a0925d1 (on Linux: md5sum)
md5 -q "/path/to/Silent Hill 2/sh2pc.exe"

mkdir -p sd
docker run --rm \
  -v "/path/to/Silent Hill 2:/game:ro" \
  -v "$PWD/sd:/out" \
  ghcr.io/ankushkun/sh23ds-packer
```

On Windows use PowerShell backticks for line breaks and `"${PWD}\sd:/out"`; on Linux add `--user "$(id -u):$(id -g)"`. If a run stops partway, run it again and finished steps are skipped. The [install guide](https://ankush.one/sh23ds/) generates the exact command for your OS and folder.

### 2. Copy it to the SD card

Power off the 3DS and put its SD card in your computer, or copy over Wi-Fi with ftpd. Copy the `3ds` folder from the zip (or `sd`) to the root of the card so it merges with the existing `3ds` folder:

```text
sdmc:/
  3ds/
    dspfirm.cdc     from DSP1, needed for any sound
    sh23ds/         from the packer: bg, chr, demo, events, map, movie, pic, sound, ui
      save.dat      your saves, once you have played
```

Without `3ds/dspfirm.cdc` on your card, the game will be silent; run [DSP1](https://github.com/zoogie/DSP1/releases) once from the Homebrew Launcher. When updating game data later, back up your `save*.dat` files first.

### 3. Install the app

Open FBI on the 3DS, choose Remote Install -> Scan QR Code, and scan the code on the [install guide](https://ankush.one/sh23ds/) to install the latest `sh23ds.cia`. Without Wi-Fi, download [`sh23ds.cia`](https://github.com/ankushKun/sh23ds/releases/latest/download/sh23ds.cia) and install it from FBI's SD browser.

Use the `.cia` on a New 3DS so it gets the 804 MHz clock, L2 cache and 124 MB memory mode. [`sh23ds.3dsx`](https://github.com/ankushKun/sh23ds/releases/latest/download/sh23ds.3dsx) also works from `sdmc:/3ds/` via the Homebrew Launcher, though it only gets extra memory if the launcher started with it.

### 4. Play

Launch Silent Hill 2 from the HOME Menu. Options carries the PC's settings, and Advanced Options adds the hardware profile, quality and frame rate. If anything is missing or in the wrong folder, sh23ds shows a diagnostic screen listing every missing file and a QR code to the install guide.

## Controls

| | New 3DS | Original 3DS |
| --- | --- | --- |
| Walk and turn | Circle Pad or D-Pad | Circle Pad, or D-Pad left and right |
| Check, open, attack | A | A |
| Run (hold) | B | B |
| Aim (hold) | R | R |
| Look around (hold) | ZL | L |
| Next weapon | L | D-Pad up |
| Quick turn | ZR | D-Pad down |
| Flashlight / items | X / Y | X / Y |
| Map, items, menus | touch screen | touch screen |
| Pause | START | START |

The C-Stick is unbound by default, though strafing and the map can be mapped to it (or the D-Pad) on the Buttons page. Directional movement is the default; Rotational (tank controls) is under Control Options, where every action is remappable. Against a downed enemy, R + tap A kicks and R + hold A (0.2 s) stomps. Cheats in Options includes Infinite Stamina (on by default) and Infinite Ammo.

## Updating

Install the new `sh23ds.cia` over the old one; saves carry over. When a release adds a data file (like the boat in 0.1.2 or the car-seat map in 0.2.0), the [release notes](https://github.com/ankushKun/sh23ds/releases) say so: re-run the packer and copy your saves back.

## If something goes wrong

- **"sh2pc.exe is not the Director's Cut build".** Your exe is another version, or Enhanced Edition setup replaced it. Restore the original Director's Cut exe; `sh2e` packs stay and get used.
- **The setup screen appears instead of the title.** Data must sit at `sdmc:/3ds/sh23ds/` containing `bg`, `chr` and the rest.
- **No sound.** Run DSP1 once, as in step 2.
- **Crash or visual bug.** Open an [issue](https://github.com/ankushKun/sh23ds/issues) with your console model, Luma3DS version and location. Pressing SELECT twice brings up a debug screen worth photographing.

## Original 3DS profile and current status

sh23ds detects the console on launch. Original 3DS, 3DS XL and 2DS models run in 64 MB memory mode with 72 fog sprites instead of 144, two streamed town tiles instead of four, no character shadows, fewer character lights and a 30 fps cap (plus optional half-size movies in the packer). Every room holds 30 fps in [Azahar](https://azahar-emu.org)'s Old 3DS model, though it hasn't been tested on a real original 3DS yet.

Version 0.2.2 is a development build verified in Docker with devkitARM and tested headlessly in Azahar across a full playthrough suite, all 570 door warps and every room's frame time. Some fixes from the first New 3DS runs still need a hardware retest, and the renderer lacks PC water, specular highlights, blur and rain. No game files live in the repo or releases.

*GPLv3. Fan project, not affiliated with or endorsed by Konami or Nintendo.*
