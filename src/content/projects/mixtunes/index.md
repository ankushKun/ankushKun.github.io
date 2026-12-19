---
title: "Mixtunes"
description: "A free Chrome and Firefox extension that skins YouTube Music with classic iTunes Cover Flow, a sidebar library and sortable tracks."
date: 2026-08-24
cover: ./cover.webp
coverAlt: "Mixtunes Cover Flow theme for streaming music"
tags: ["web", "graphics"]
status: active
stack: ["TypeScript", "Chrome Extension", "Firefox Add-on", "CSS"]
links:
  - label: "Mixtunes"
    url: "https://ankushkun.com/mixtunes/"
  - label: "GitHub"
    url: "https://github.com/ankushKun/mixtunes"
  - label: "Chrome Web Store"
    url: "https://chromewebstore.google.com/detail/kaeebfmnanocpkfedmfgbkgjlihenjpm"
  - label: "Firefox Add-ons"
    url: "https://addons.mozilla.org/firefox/addon/mixtunes/"
---

After building Cover Flow for the Music app on my previous website, I wanted the same thing over the music I actually listen to every day, so it turned into a browser extension.

Mixtunes draws a classic iTunes window directly over YouTube Music: Cover Flow with reflections, virtualized lists so long libraries stay smooth, a sidebar with Music, Liked Songs, Albums, Artists and playlists, plus a sortable track table with Plays and Last Played columns. YouTube Music still handles playback underneath. It ships with Metal, Graphite and system themes, needs no Mixtunes account and never phones home.

Only YouTube Music works today, though v0.2.0 split the extension into one adapter per service so Spotify, Apple Music and SoundCloud can plug in later. Free and open source under GPL-3.0.
