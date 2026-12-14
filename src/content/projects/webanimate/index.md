---
title: "WebAnimate"
description: "A Chrome extension for picking any element on a live web page, keyframing animations on a PixiJS timeline and exporting video with FFmpeg."
date: 2026-01-06
cover: ./cover.webp
coverAlt: "WebAnimate browser animation studio logo"
tags: ["web", "developer-tools"]
status: active
stack: ["React", "PixiJS", "FFmpeg", "Chrome Extension"]
links:
  - label: "GitHub"
    url: "https://github.com/ankushKun/webanimate"
  - label: "WebAnimate Releases"
    url: "https://github.com/ankushKun/webanimate/releases"
---

I built WebAnimate as a Chrome extension for animating live web pages straight in the browser instead of rebuilding UI clips in an external editor. Click any element on a page to select it, keyframe its motion on a PixiJS timeline, preview playback right over the site and export the finished clip through FFmpeg.

<figure class="my-6">
<video controls muted preload="metadata">
  <source src="https://github.com/user-attachments/assets/520cded8-32e8-475a-84b4-69ceef17727d" type="video/mp4">
  Your browser does not support the video tag.
</video>
</figure>

It installs unpacked from GitHub Releases rather than the Chrome Web Store: download and extract `webanimate.zip` from [releases](https://github.com/ankushKun/webanimate/releases), open `chrome://extensions`, turn on Developer mode, and pick the folder under Load unpacked.
