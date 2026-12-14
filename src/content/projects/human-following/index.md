---
title: "Human Following Robot"
description: "A LEGO and Arduino rover steered in real time over Bluetooth by a phone running Python, OpenCV and YOLO person detection."
date: 2020-04-01
cover: ./cover.webp
coverAlt: "A LEGO and Arduino robot car with a smartphone strapped to the front with rubber bands"
tags: ["hardware", "machine-learning"]
status: archived
stack: ["Python", "OpenCV", "YOLO", "Arduino", "Bluetooth Serial"]
related: ["/projects/tinkerfest"]
---

Right after venue lighting wrecked the color detection at [Tinkerfest](/projects/tinkerfest/), I wanted to prove I could actually get computer vision steering a robot cleanly.

I strapped a smartphone to the front of a LEGO and Arduino chassis with rubber bands, ran Python, OpenCV and YOLO person detection on the live video feed and streamed steering commands over Bluetooth serial straight to the motors. Unlike Tinkerfest, this one locked onto a person and followed them around the room on the first real run.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/DqkEf7dYk4U" title="Human Following Robot demo" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>
