---
title: "Cheap Saber"
description: "A zero-hardware VR Beat Saber clone for Android using Google Cardboard and Vuforia paper AR markers for 6DOF hand tracking."
date: 2020-06-14
cover: ./cover.webp
coverAlt: "Cheap Saber VR rhythm game demo"
tags: ["game-dev", "mobile"]
status: archived
stack: ["Unity", "C#", "Google Cardboard SDK", "Vuforia AR", "Android"]
links:
  - label: "Amazon Appstore"
    url: "https://www.amazon.in/ATC-Technologies-Cheap-Saber/dp/B088M2P69V"
---

In 2020 I wanted to play *Beat Saber* and did not own a VR headset. What I had was an Android phone, a Google Cardboard viewer and a printer.

I built a clone in Unity and C# using the Google Cardboard SDK for stereo VR and Vuforia to track printed paper AR markers held in each hand, giving full 6-degrees-of-freedom sabers with practically $0 in extra hardware. Later I patched in YouTube audio loading (because a rhythm game with no songs isn't much of a game) and a no-AR head-tracking mode for when holding paper targets got old.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/q86asyDYh1Q" title="Cheap Saber demo" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>

<div class="my-6 grid gap-4 sm:grid-cols-2">
  <figure>
    <div class="aspect-video w-full overflow-hidden">
      <iframe src="https://www.youtube-nocookie.com/embed/VLgw6VjH8kE" title="Cheap Saber YouTube audio update" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
    </div>
    <figcaption>Updated to load tracks from YouTube (what's a rhythm game without music?)</figcaption>
  </figure>
  <figure>
    <div class="aspect-video w-full overflow-hidden">
      <iframe src="https://www.youtube-nocookie.com/embed/uhrVrsE0qvA" title="Cheap Saber head-tracking mode" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
    </div>
    <figcaption>Added a no-AR mode playable by moving your head</figcaption>
  </figure>
</div>

Somehow it is still live on the Amazon Appstore years later. The source code was lost on my dad's old computer.
