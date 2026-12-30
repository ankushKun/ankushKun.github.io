---
title: "Bloodshot vs Blender vs three.js: three scenes, five renderers"
description: "I rendered a glass PC, a memory leak with rubber ducks and 512 GB of ram in Bloodshot, Blender and three.js, and measured speed, noise and memory. The winner changes."
date: 2026-12-30
tags: ["graphics", "benchmark", "bloodshot", "blender", "threejs"]
cover: ./cover.jpg
coverAlt: "Three renders side by side: a rubber duck in a tank of water, a liquid cooled PC, and a ram in sunglasses and a scarf"
links:
  - label: "Source and all renders"
    url: "https://github.com/ankushKun/glass-pc-render-bench"
  - label: "Issue for the Bloodshot team"
    url: "https://github.com/anomalyco/bloodshot/issues/801"
---

I make the short films for [Spitfire](https://spitfire.lol/?utm_source=ankushkun.com&utm_medium=referral&utm_campaign=blog) with [Bloodshot](https://github.com/anomalyco/bloodshot), a movie studio where you write the movie in code. It was released on 25 December. I kept thinking it was just Blender running in the background, but it has its own ray tracer for Apple's graphics chips, and in my first test it was about twice as fast as Blender on the same room.

So I asked my agent to run a real benchmark: Bloodshot stable, Bloodshot dev, Blender and three.js, all rendering the same scenes, with every number we could get. three.js is in there twice, once with a real path tracer and once the normal way.

The first scene was that room, a desk at night, and it was way too easy. So we made three that are way harder and way more stupid.

- **The glass PC** is a water cooled computer in a glass case. 1.48 million triangles, 28 lights, coolant flowing through glass, woven cables and spinning fans, and the camera flies through it all.
- **The memory leak** is a memory stick that says 64 GB (47 GB) and leaks into a glass tank full of rubber ducks. A sticky note on the glass says "TODO: fix memory leak (since 2019)". The water is a real simulation, so every frame has a brand new surface with around 350,000 triangles.
- **512 GB of RAM** is a real ram. It's wearing sunglasses and a scarf and standing on a memory stick in front of a PC fan. The wool is nearly 75,000 strands, all of them moving in the wind.

Each scene was made once and loaded into every renderer, so the only thing we compare is the rendering.

## Results

Comparing render times alone doesn't tell you much, because any ray tracer becomes faster when you tell it to stop at a noisy image. So every renderer first made a very clean image for itself, and then we looked for the sample count that brought it equally close to that. The times below are at equal noise.

| Seconds for the whole clip | Glass PC | Water | Wool |
| --- | --- | --- | --- |
| **Bloodshot 0.1.1** | **288** | 270 | 1,944 |
| **Bloodshot dev** | 355 | 308 | 2,097 |
| **Blender 5.3** | 379 | **240** | **299** |
| **three.js path traced** | 860 | 690 | 2,294 |
| **three.js fast** | 56 | 29 | 73 |

Each clip is 96 frames at 960x540, timed from launch to finished MP4. Bloodshot dev is the version from the evening of 29 December.

<figure>

![Bar charts of the clip times in all three scenes. Bloodshot 0.1.1 wins the glass PC, Blender wins the water and the wool](./scenes.png)

</figure>

In the videos below, each frame appears at the time it was actually rendered, just sped up. When a renderer finishes, its clip plays once, then it turns grey and shows its time.

### The glass PC

<figure class="my-6">
  <video autoplay muted playsinline controls poster="/media/render-race-poster.webp" width="1280" height="720" aria-label="All five renderers drawing the PC clip at their real speed, 40 times faster">
    <source src="/media/render-race.mp4" type="video/mp4" />
  </video>
  <figcaption>The glass PC, 40 times faster</figcaption>
</figure>

Bloodshot 0.1.1, the stable version, takes this one. It needed 24% less time than Blender and less than half the graphics memory. The dev version was slower than the stable one, which I didn't expect.

The three.js path tracer also gets the image right. It takes three times as long as Bloodshot, but it does it in a browser. Still blows my mind.

Normal three.js took 56 seconds, but it plays a different game. It fakes the glass and reflections instead of tracing the light. I added it because that's what most people mean when they say three.js, and for some movies it's all you need.

<figure>

![Line chart of noise against seconds per picture for all five renderers at 8, 32 and 128 samples. Bloodshot 0.1.1 is the lowest and furthest left of the ray tracers](./noise.png)

</figure>

<figure>

![Bar chart of extra graphics memory at full HD: Bloodshot 0.1.1 5.5 GB, Bloodshot dev 5.2 GB, Blender 12.7 GB, three.js path traced 6.1 GB, three.js fast 2.4 GB](./memory.png)

</figure>

### The memory leak

<figure class="my-6">
  <video preload="none" muted playsinline controls poster="/media/render-race-leak-poster.webp" width="1280" height="720" aria-label="All five renderers drawing the water clip at their real speed, 40 times faster">
    <source src="/media/render-race-leak.mp4" type="video/mp4" />
  </video>
  <figcaption>The memory leak, 40 times faster</figcaption>
</figure>

Blender wins the water, 240 seconds vs 270 for Bloodshot 0.1.1. Bloodshot loses its memory win here too: it has to load the water for all 96 frames before it can even start, and that took over 11 GB.

### 512 GB of RAM

<figure class="my-6">
  <video preload="none" muted playsinline controls poster="/media/render-race-ram-poster.webp" width="1280" height="720" aria-label="All five renderers drawing the wool clip at their real speed, 100 times faster">
    <source src="/media/render-race-ram.mp4" type="video/mp4" />
  </video>
  <figcaption>512 GB of RAM, 100 times faster</figcaption>
</figure>

The wool isn't even close. Blender took 299 seconds, and Bloodshot took more than half an hour. At first I thought we'd done something wrong, so we tore it apart. In Bloodshot, a sample of wool costs more the more samples you ask for: 0.31 seconds each at 8 samples, 2.7 seconds each at 256. In Blender it always costs about the same.

<figure>

![Line chart of seconds per sample on the wool. Bloodshot dev climbs from 0.31 to 2.7, with a workaround to 1.3, Blender stays flat at 0.1](./wool.png)

</figure>

The three.js path tracer can't do hair at all, so we gave it 4.5 million triangles instead, and it still finished close to Bloodshot. In a browser.

## How do they look?

This is the same frame of every scene in all five renderers. On the right is the difference to Blender, five times brighter, so black means the same and bright means different.

<figure>

![The same close-up of the PC in all five renderers, each next to its difference to Blender. Normal three.js is far off, the others differ mostly around the coolant tank](./compare-pc.jpg)

<figcaption>The glass PC</figcaption>
</figure>

<figure>

![The same frame of the duck tank in all five renderers, each next to its difference to Blender. Normal three.js loses most of the water](./compare-leak.jpg)

<figcaption>The memory leak</figcaption>
</figure>

<figure>

![The same close-up of the ram in all five renderers, each next to its difference to Blender. The differences are mostly in the wool](./compare-ram.jpg)

<figcaption>512 GB of RAM</figcaption>
</figure>

The four ray tracers look almost the same, and it would be hard to tell them apart. What's left is mostly in the coolant, the water surface and the wool. The three.js path tracer comes closest to Blender on the PC and the water, and on the wool it's about even with Bloodshot.

Normal three.js is where it falls apart. See-through objects can't see each other, so the coolant looks like an empty glass, the water almost disappears and the reflections are guesswork.

<figure>

![The same corner of the coolant tank in all five renderers](./glass.jpg)

<figcaption>The edge of the coolant tank at full HD</figcaption>
</figure>

At first Bloodshot looked bad at glass, because it drew a dark band around the edge of the tank that Blender didn't. Turns out it was our lamps. Blender lets light pass through the back of a lamp. In Bloodshot the back of a lamp is a solid black panel, and two of those stood right next to the tank. Without those two, Bloodshot came about as close to Blender as the three.js path tracer. So if your glass looks weirdly dark around the edges in Bloodshot, check your lamps first.

## Pros and cons

| | Good | Not so good |
| --- | --- | --- |
| **Bloodshot 0.1.1** | Fastest ray tracer on the PC, barely uses the processor, same frame every single time | Very slow on hair. You write films in Blood, a new language. Updates can break them. No 16-bit pictures with a camera lens |
| **Bloodshot dev** | Does 16-bit, gets new things every day | Slower than stable in all three scenes, by 8 to 23% |
| **Blender** | Wins on water and wool, you can build everything in it by hand | Around 12 GB of graphics memory at full HD |
| **three.js path traced** | Runs in a browser, glass is right | Slowest, no motion blur of its own, frames differ a bit each time, its WebGPU version isn't stable yet |
| **three.js fast** | Done in 29 to 73 seconds, least memory | Glass, water and reflections are wrong, and it takes the most hand tuning |

## What we found in Bloodshot

gsimone from Bloodshot read my X post and asked for one giant issue with everything we found, so [I wrote one](https://github.com/anomalyco/bloodshot/issues/801).

### Dev got slower

The dev version traces about 22% slower than 0.1.1. We took five versions from in between and timed each one twice to see where it came from. The biggest jump, 12%, came with the light tree, a smarter way to pick which lamps matter at each spot. The strange thing is that it turns itself on at 16 lamps, and with our 28 lamps it costs time and gives nothing back. In my old room with 6 lamps it cuts noise by 22%, and there it's off by default.

<figure>

![Bar chart of trace time per Bloodshot build, from 8.5 s in 0.1.1 to 10.4 s in dev, with the biggest step at the light tree commit](./commits.png)

</figure>

### They fixed one in 46 minutes

On dev, every sample cost more the more samples you asked for. A very clean picture of the PC took 111 seconds on dev and 59 on stable. I posted the issue at 11:18 pm, and 46 minutes later they had found the cause and [merged a fix](https://github.com/anomalyco/bloodshot/pull/813). I ran it that night and the picture took 73 seconds. I've waited longer for a pizza.

<figure>

![Line chart of milliseconds per sample on the PC: Bloodshot dev climbed from 82 to 145 before the fix, and stays between 81 and 94 after it](./samples.png)

<figcaption>Dev before and after the fix, on the night of 30 December</figcaption>
</figure>

And then some of it came back. Dev keeps changing every few hours. I tried again on the morning of 30 December, 17 changes later, and the same picture took 85 seconds. At our normal 32 samples, that dev version is about 30% slower than stable. I don't know yet which change was the culprit.

### The wool is still slow

It looks like the same kind of problem, just much worse, and it's still there in the version from the morning of 30 December. But we did find a way around it: if you set `BLOODSHOT_ADAPTIVE_ERROR` to `0.0001`, Bloodshot runs through the samples in a different way, and the wool takes half the time at the same quality.

### Shiny white looks darker

gsimone also asked for amplified differences between the renderers, and that gave us one more finding. White panels with a clear coat look a little darker in Bloodshot than in Blender. Without the coat, they match.

<figure>

![The PC in Blender, and the difference of the other renderers to it, five times brighter](./delta.jpg)

<figcaption>The difference to Blender, five times brighter</figcaption>
</figure>

There are a few smaller ones in the issue as well. None of it is a complaint, Bloodshot stable already beats Blender on the PC.

## How we measured

- **Machine:** MacBook with an M3 Pro (14 graphics cores, 18 GB), macOS 27.2.1, one job at a time.
- **Noise:** how far a frame is from the same renderer's own very clean one, averaged over two or three frames.
- **Same for everyone:** Open Image Denoise on the graphics chip, up to 16 bounces, the same lens, shutter and colours.
- **Repeats:** the 1920x1080 frames ran in three rounds with a changing order. The clip ran once per renderer.
- **The simulations** ran once, before the test. Everyone renders the same water and the same wool, and simulating them isn't part of the times.
- **Not perfect:** it's one Mac, and my regular apps were open. Hair isn't the same everywhere: Bloodshot and Blender have their own, three.js gets thin triangles. On the water, the three.js path tracer stayed a bit noisier than the others. It also has no motion blur, so every frame averages four or eight moments.

## So which one?

If your movie is a room, some things, glass and lots of lights, and you're fine with writing it in code, give Bloodshot a go, and start with the stable version. For water, and especially for hair and fur, use Blender, and give it enough memory. If it has to run in a browser, give the three.js path tracer a spin. And if there's no glass, water or crazy reflections in it, normal three.js is awesome. One of my Spitfire films was just a bunch of simple shapes in the dark, and normal three.js was about three times as fast as Bloodshot there and looked almost as good.

Bloodshot had only been out for five days when I ran this, and they fixed one of my findings in 46 minutes, so I expect these numbers to look nothing like this in a month or so.

The scenes, the source, the results and every frame of the clips are [on GitHub](https://github.com/ankushKun/glass-pc-render-bench) (MIT), so you can run it on your own Mac and point out where I was wrong.
