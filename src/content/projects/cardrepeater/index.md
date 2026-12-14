---
title: "CardRepeater"
description: "ESP-IDF firmware turning an M5Stack Cardputer into a pocket WiFi repeater with a retro CRT terminal UI and phone setup page."
date: 2025-10-24
cover: ./cover.webp
coverAlt: "M5Stack Cardputer running Card WiFi Repeater"
tags: ["hardware"]
status: active
stack: ["C++", "ESP-IDF", "PlatformIO", "ESP32-S3"]
links:
  - label: "CardRepeater v0.1.0 (GitHub Releases)"
    url: "https://github.com/ankushKun/cardputer-wifi-repeater/releases/tag/0.1.0"
  - label: "GitHub"
    url: "https://github.com/ankushKun/cardputer-wifi-repeater"
related: ["/timeline/left-forward-research"]
---

Right after leaving Forward Research I wanted a small hardware build to clear my head, and I had an M5Stack Cardputer sitting on my desk. So I wrote ESP-IDF firmware to run it in simultaneous station and access-point mode, bridging traffic between an upstream WiFi network and its own hotspot with NAPT and DNS forwarding.

The tiny screen runs a CRT-green status readout showing uplink signal strength (RSSI), connected clients and a real ping-based internet check (green, yellow, red), because being associated with an access point doesn't mean packets are actually getting out.

Setup happens from your phone: join the open `CardRepeater` network, open `192.168.4.1`, and type in the upstream credentials plus your repeater SSID and password. I went with a captive web page for one honest reason: I couldn't get the Cardputer's built-in keyboard matrix cooperating. Prebuilt binaries are on GitHub Releases.
