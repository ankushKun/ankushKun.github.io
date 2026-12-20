---
title: "88x31.gif"
description: "Before algorithms decided who you met online, people did it by hand with tiny 88x31 buttons. Where they came from, why everyone copied them, and how to make your own."
date: 2026-12-21
tags: ["web", "internet-history", "indie-web"]
cover: ./cover.jpg
coverAlt: "A wall of classic 88x31 web buttons"
links:
  - label: "This post on X"
    url: "https://x.com/ankushKun_/status/2134734750468469181"
---

Before algorithms decided who you met online, people used to do it by hand. They would put a tiny 88x31 GIF or PNG on their site that linked to a friend's site, or to any site they thought was cool, often exchanging links between them.

Some sites went further and joined a *webring*, which is basically a loop of sites where each one linked to the next, so you could keep clicking next until you ended up back where you started.

[xkcd 3338](https://xkcd.com/3338/) came out this week and made a lot of people nostalgic for their early internet days. This is the story of one of the smallest things from those days, **the 88x31 button**.

The first time I came across an 88x31 button was on a website by [@dimden](https://x.com/dimden) (who made the OldTwitter extension), where I also discovered Nekoweb, WebTiles, Neocities, and a whole new world of personal sites, webrings, Internet neighbours and whatnot.

<figure>

![The Netscape Now! button](./netscape-now-1995.png)

<figcaption>First ever 88x31 button from Netscape browsers homepage (1995)</figcaption>
</figure>

The first ever known use of 88x31 buttons goes back to the early days when Netscape (1995 onwards) was the most popular web browser, long before Google Chrome even existed.

Fun fact: on the specs page for Netscape the button resolution is mentioned 88x32, but the actual button image was 88x31 for some reason

For companies at the time, the buttons started as a promotional deal, they signed contracts to put the button up. Netscape turned this into a partner program through which the partner sites who showed off Netscape features like javascript, frames and stuff, got displayed on a dedicated page and in ads. By 1997, this had turned into a product by the ad industry and the Internet Advertising Bureau (IAB) had released a standard for adverts, one of which was ofcourse the **88x31 Micro Button.** Yahoo's 1997 deal with Netscape literally says "Yahoo shall display the 'Netscape Now' button."

<figure>

![The IAB list of existing banner units, ending with the 88 x 31 IMU Micro Button](./iab-ad-sizes.png)

<figcaption>IAB advert standards</figcaption>
</figure>

Regular people started copying the format because it was inexpensive and it said something about the site being linked to. I mean who would click on a boring old text link, if they see a beautifully designed gif which give you an idea of what you are visiting.

I mention inexpensive because this was the era of dial up connections, slow and shitty af and every slow second of loading data counted towards your internet/hosting bill, so bandwidth mattered a lot. Imagine you serving your button through your hosting, and a website getting millions of visits adds your button to their page, and now every visit to their site is loading data from your hosting which may cost you. Another reason is 88x31 is a pretty small resolution and the gifs are usually super small in size so it loads fast and quick.

Soon everyone started designing their own custom buttons and gifs and it became a trend. The GeoCities archive holds around 30,000 unique buttons. People even made parodies to Netscape Now like 'BOLLOCKS Now!' or literally Anything+NOW! which is why even today a lot of these still existing button still say now! referring to the first version of the button, which is cool.

<figure>

![A graph of personal sites linked to each other by 88x31 buttons, from eightyeightthirty.one](./eightyeightthirty-one-graph.jpg)

<figcaption>eightyeightthirty.one</figcaption>
</figure>

Neocities- an indie web community and free hosting platform launched in 2013, then recently in 2023 [eightyeightthirty.one](https://eightyeightthirty.one) crawled about thousands of such sites connected by buttons, and found the links form a small world network, shaped like a real social network.

<figure>

![Panels from xkcd 3338 where the friends build a net between their forums](./xkcd-3338.png)

<figcaption>xkcd 3338</figcaption>
</figure>

Pretty much like the friends in this xkcd build a web of trust, manually by hand.

## My button and how you can get your own?

<figure>
  <img src="/88x31.gif" alt="My 88x31 button, weeblet" width="88" height="31" style="width: 100%; max-width: 704px; height: auto; image-rendering: pixelated;" />
  <figcaption>ankushkun.com</figcaption>
</figure>

My first button was made in the [88x31 Button Generator](https://88x31.datakra.sh/) by datakra.sh, a free browser tool with layers, pixel drawing, animation frames and 34 pixel fonts. A great starting point is the templates on the site, and let your creativity take you from there, for inspiration you can checkout [88x31.nl](https://88x31.nl/) which has a bunch of buttons for you to reference and explore.

The art on my button is an OC I commissioned couple of years ago, and the rest of the texts and animations is just edited on top of the button.

You can put it on your site too if you wanna <span style="font-family: system-ui, sans-serif;">( ͡° ͜ʖ ͡°)</span>

```html
<a href="https://ankushkun.com/" target="_blank">
<img src="https://ankushkun.com/88x31.gif"
    alt="Ankush Kun" width="88" height="31"
    style="image-rendering: -moz-crisp-edges; image-rendering: crisp-edges; image-rendering: pixelated;">
</a>
```

<figure class="my-6">
  <video autoplay loop muted playsinline poster="/media/88x31-buttons-poster.webp" width="452" height="216" style="image-rendering: pixelated;" aria-label="The 88x31 buttons scrolling by on my website">
    <source src="/media/88x31-buttons.mp4" type="video/mp4" />
  </video>
  <figcaption>buttons on my website</figcaption>
</figure>

Algorithms still decide most of who we see and meet online. But a tiny 88x31 GIF is still the easiest way to say "this person is cool, go visit them". So if you have a site, reply with your button, I might add it to my site if I like it and you can add me back ;)
