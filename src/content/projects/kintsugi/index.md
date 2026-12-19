---
title: "KINTSUGI"
description: "An 89-second anime teaser I made in 96 hours for Higgsfield's RUN:TIME Sakuga hackathon, about the secret order that invented the Midas touch."
date: 2026-12-19
cover: ./cover.webp
coverAlt: "KINTSUGI key art: one face split down a crack of molten gold, Iris on the left and the Eldest on the right, in falling rain"
tags: ["hackathon", "anime", "ai-video"]
status: active
stack: ["Kling 4.5", "Seedream 5.0", "GPT Image 2.6", "ElevenLabs Music", "Qwen3-TTS", "Python", "ffmpeg"]
links:
  - label: "Watch on YouTube"
    url: "https://www.youtube.com/watch?v=VsLF3nSa3QQ"
  - label: "Higgsfield project"
    url: "https://higgsfield.ai/@ankushkun/projects/@id__0263705c-ff13-4cf1-a7bf-815cc86ae125"
  - label: "X post"
    url: "https://x.com/ankushKun_/status/2134379235221676097"
  - label: "Instagram"
    url: "https://www.instagram.com/p/DhJK_HKSErM/"
---

The brief for Higgsfield's RUN:TIME Sakuga hackathon was one word, yellow, and 96 hours to answer it. Mine is a teaser for a longer story: the Midas touch was never a curse but a power a secret order of alchemists engineered and ruled with, and the last of them are now hunted by the Concord, a government of very old men who watch every street through a million yellow lenses.

<figure class="my-6">
  <div class="aspect-video w-full overflow-hidden">
    <iframe src="https://www.youtube-nocookie.com/embed/VsLF3nSa3QQ" title="KINTSUGI teaser" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="h-full w-full border-0"></iframe>
  </div>
</figure>

Each 45-second act is a single Kling 4.5 generation. I planned them as storyboard sheets of twelve numbered panels under a character strip, fed the sheets in as the first and last frames with a prompt that times every panel to the second, and Kling landed within a quarter second of the plan. I rendered both acts twice, graded all 96 beats A, B or C, and cut the better take of each moment together frame by frame.

![A production page: the first storyboard sheet of Act 1 with its reference strip of Iris, Silas and her gloved hand, beside the six steps from look to sound](./storyboard.webp "The sheet Kling read as a timed plan for the opening.")

Sound came last. The Japanese voices were designed with Qwen3-TTS and Whisper picked the best take of each line, the ElevenLabs score is cut so every drop lands on an impact frame, and htdemucs stripped the stray English words Kling had voiced into the effects. 254 generations and 10 cuts later, every prompt, storyboard and take is public in the [Higgsfield project](https://higgsfield.ai/@ankushkun/projects/@id__0263705c-ff13-4cf1-a7bf-815cc86ae125).

![The four leads side by side: Iris, Silas Aurel, the Eldest and the Hounds, each with their Japanese name](./characters.webp "Iris, Silas, the Eldest and the Hounds.")
