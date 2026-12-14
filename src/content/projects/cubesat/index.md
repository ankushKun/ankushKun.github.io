---
title: "Arduino CubeSat"
description: "A scratch-built 1U 3D-printed miniature satellite prototype with working 433 MHz continuous-wave Morse telemetry."
date: 2018-12-20
cover: ./cover.webp
coverAlt: "3D-printed Arduino CubeSat prototype demo"
tags: ["hardware"]
status: archived
stack: ["Arduino", "C++", "433 MHz RF", "3D Printing"]
---

In late 2018 I wanted to see how small satellite subsystems and telemetry actually worked, so I printed a standard 1U frame on a 3D printer and built a budget prototype around two Arduinos.

I started by sending continuous-wave (CW) Morse telemetry between the boards over plain sound to verify the encoding, then swapped audio out for a cheap 433 MHz RF transmitter and receiver pair. Six years later I pulled the whole concept back out for a college build.

<div class="my-6 grid gap-4 sm:grid-cols-2">
  <figure>
    <div class="aspect-video w-full overflow-hidden">
      <iframe src="https://www.youtube-nocookie.com/embed/6v6g2rKZthI" title="Arduino CW telemetry over sound" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
    </div>
    <figcaption>CW telemetry between two Arduinos over Morse and sound</figcaption>
  </figure>
  <figure>
    <div class="aspect-video w-full overflow-hidden">
      <iframe src="https://www.youtube-nocookie.com/embed/aKaxJP3DqhQ" title="Arduino CW telemetry over 433MHz RF" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
    </div>
    <figcaption>Swapping sound for a 433 MHz RF transmitter</figcaption>
  </figure>
  <figure>
    <div class="aspect-video w-full overflow-hidden">
      <iframe src="https://www.youtube-nocookie.com/embed/qmPECBvJPpE" title="College CubeSat revisit" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
    </div>
    <figcaption>Six years later, revisiting it for a college build</figcaption>
  </figure>
</div>
