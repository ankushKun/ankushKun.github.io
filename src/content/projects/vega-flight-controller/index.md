---
title: "Quadcopter Flight Controller"
description: "C++ drone flight-controller firmware for C-DAC's RISC-V VEGA Aries V2 board that won 1st prize at IIT Guwahati's GCON Vegathon."
date: 2023-06-10
cover: ./cover.webp
coverAlt: "RISC-V VEGA quadcopter flight controller demo"
tags: ["hardware", "hackathon"]
status: archived
stack: ["C++", "RISC-V", "VEGA Aries V2", "IMU", "PID Control"]
links:
  - label: "GitHub"
    url: "https://github.com/ankushKun/vega-fc-sketch"
related: ["/timeline/vegathon"]
---

In April 2023 I submitted a proposal to C-DAC's GCON Vegathon to build custom quadcopter flight-controller firmware from scratch on their indigenous RISC-V VEGA Aries V2 board. They accepted it and shipped the hardware, so I spent the next month writing IMU calibration, attitude estimation and multi-axis PID stabilization loops in C++.

In May the prototype made the top 6 shortlist for the proof-of-concept round, and in June I flew out to IIT Guwahati for the IEEE GCON finals and took 1st prize. Code is on GitHub.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/wUQSdlbZMoU" title="VEGA RISC-V Quadcopter Flight Controller demo" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>
