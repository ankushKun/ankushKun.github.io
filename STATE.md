# Redesign state

Work is on local `main` (the `landing-redesign` branch was merged and deleted). Nothing is pushed; pushing `main` deploys.

## Goal (the user's words, 2026-12-19)

1. Every page gets the landing page's look and feel (wallpaper from the Pinterest board, pixel title, mono type, pixel link icons, no glass).
2. The Mii plaza becomes an extra: a guestbook. Visitors make a Mii, add a nickname, a message, an optional email, some text and links, and their Mii lives on the plaza from then on. The plaza's speech bubbles show those messages.
3. The plaza only showcases apps and things to play, no blogs or timeline (the main site is for those). Its apps, games and the Mii page keep the plaza's Wii TV chrome, never the main site's.
4. The DJ (Miku, Triple Baka and the rest of the routine) and the music stay.

## Phases

- [x] A. Shared shell: the landing page's wallpaper, title, type and spacing as components; every page but the plaza's side renders through it.
- [~] B. Restyle each main-site page in the shell, from scratch (no Wii U components mixed in).
- [x] C. Plaza blocks: the original ten places, all apps and games plus Home (src/data/plaza.ts CUBES). No feature slot, no entry bubbles; Paint's drawings are said under the Paint block.
- [ ] D. Plaza crowd and bubbles from the guestbook: signers' Miis walk the plaza, their messages are the bubbles (DJ's now-playing and announcements stay).
- [ ] E. Signing flow: make a Mii (editor on top of rig.ts), nickname, message, optional email, text, links; stored on the GUN relay as today.

## Decisions and locked values

- Spacing: `--pad` 16px, `--gap` 24px, `--edge` 48px. Wallpaper `--dim` 0.27. No glass panels, no text shadows.
- Emails on the relay are public (the relay has no private storage). The form must say so.
- Every icon comes from the registry (src/icons/): pixel art in pixel.ts (drawn by `node scripts/icons.mjs` into public/icons/), line icons from Hugeicons in index.ts, all used as `<Icon name>`.
- `/apps/`, `/games/` and `/mii/` render on the plaza's TV (Base.astro `plazaSide`, ui/Frame.astro), with the music widget; the TV menu and Chat's rail list the plaza's blocks.
- The only location removed is the profile's "India"; "Arweave India" and posts stay as written.

## Progress on B

Done in the shell's vocabulary: Page header, blog/projects/timeline lists, Entry and the entry routes, About
(work logos, highlights), Resume (work logos, X details), Contact.

Still Wii U on the main site: 404, Newsletter. Then delete the Phase B overrides in styles/shell.css that no
longer match anything.

## Next step

Text legibility on busy wallpapers (proposed: drop opacity from `.light` and secondary text, set strength by
color with plus-lighter; detail-aware extra blur and dim for busy wallpapers). Then finish B, then D and E.
