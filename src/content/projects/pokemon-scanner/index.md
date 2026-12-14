---
title: "MyPokemonScanner"
description: "An offline Pokemon card scanner running YOLO11n and MobileCLIP-S2 straight in the browser, built because existing apps choked on non-English cards."
date: 2026-01-19
cover: ./cover.webp
coverAlt: "MyPokemonScanner browser card scanner demo"
tags: ["machine-learning", "web"]
status: archived
stack: ["YOLO11", "MobileCLIP", "ONNX Runtime Web", "WebGPU", "React", "Vite"]
links:
  - label: "MyPokemonScanner (Wayback Machine)"
    url: "https://web.archive.org/web/20260227180613/https://mypokemonscanner.com/"
related: ["/blogs/pokemon-scanner"]
---

I ended up with around 350 to 400 Pokemon cards across English, Japanese, Thai, Korean and Chinese sets, and every scanning app I tried either choked on non-English text or hid basic scanning behind a subscription. So I built one that matched artwork instead of reading words.

My first prototype ran on a CPU-only VPS and took several seconds per card, which ruined the point. Moving the whole pipeline into the browser fixed it: a fine-tuned ~5 MB YOLO11n model detects the card in about 10 ms, a quantized FP16 MobileCLIP-S2 model embeds the crop in 50 to 80 ms on a laptop (int8 broke ONNX export, so I stuck with FP16), and cosine similarity searches 20,000 pre-computed card embeddings locally over WebGPU or WebAssembly. Card data merged TCGdex and LimitlessTCG, with pricing synced through PocketBase from TCGplayer, and no card image ever left the device.

<figure class="my-6">
  <video autoplay loop muted playsinline poster="/media/mypokemonscanner-poster.webp" width="332" height="670" aria-label="Scanner Demo">
    <source src="/media/mypokemonscanner.mp4" type="video/mp4">
  </video>
</figure>

`mypokemonscanner.com` is offline now. The Wayback snapshot and the full build write-up in [Pokemon Card Scanner in the Browser](/blogs/pokemon-scanner/) are still up.
