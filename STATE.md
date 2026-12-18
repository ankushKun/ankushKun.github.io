# Redesign state

Branch `landing-redesign`. Checkpoint commit `2ae8ac7` (landing page at `/`, plaza at `/plaza/`). `main` is untouched; nothing is pushed.

## Goal (the user's words, 2026-12-19)

1. Every page gets the landing page's look and feel (wallpaper from the Pinterest board, pixel title, mono type, pixel link icons, no glass).
2. The Mii plaza becomes an extra: a guestbook. Visitors make a Mii, add a nickname, a message, an optional email, some text and links, and their Mii lives on the plaza from then on. The plaza's speech bubbles show those messages.
3. The plaza's glass blocks are only: chat, paint, Quake 3 Arena, Last Cat Standing, home, music.
4. The DJ (Miku, Triple Baka and the rest of the routine) and the music stay.

## Phases

- [x] A. Shared shell: extract the landing page's wallpaper, title, type and spacing into components; render every non-plaza page through it instead of the TV frame (Frame.astro); the landing page renders through Base too, so music, search, analytics and the router work on `/`.
- [~] B. Restyle each page type in the shell. First pass (commit 88735de) only flattened the Wii U components with CSS; the user rejected mixing the two styles (2026-12-19). Redo: rebuild Page, Entry and every index page from scratch in the landing page's vocabulary (mono text, rows like Recent Activity, pixel icons, highlights, banners), with no channel grids, Mii stage or speech-bubble notes. Remove the /apps/ and /games/ index pages and their nav links.
- [x] C. Plaza blocks: only the six above, no feature slot (src/data/plaza.ts CUBES and SLOTS). Blog/project bubbles are gone with their blocks; D replaces them.
- [ ] D. Plaza crowd and bubbles from the guestbook: signers' Miis walk the plaza, their messages are the bubbles (DJ's now-playing and announcements stay).
- [ ] E. Signing flow: make a Mii (editor on top of rig.ts), nickname, message, optional email, text, links; stored on the GUN relay as today.

## Decisions and locked values

- Spacing: `--pad` 16px, `--gap` 24px, `--edge` 48px. Wallpaper `--dim` 0.27. No glass panels.
- Emails on the relay are public (the relay has no private storage). The form must say so.

## Progress on B (the from-scratch redo)

Done, in the shell's vocabulary: Page.astro header, blog/projects/timeline lists (shell/Rows, shell/Filters,
lib/filters.ts), Entry.astro and the three entry routes (shell/Links), About, Resume. Apps and Games index
pages removed.

Still Wii U, to rebuild the same way:
- Contact (src/pages/contact.astro): mii-note, MenuButton grid, "Link to me" card.
- Game pages (src/pages/games/[game].astro) and app placeholders (components/AppCover.astro): glossy frame,
  green Play button, BackButton.
- 404 (src/pages/404.astro): Mii with a speech bubble and BackButton.
- Newsletter, Mii page (/mii/, components/mii/Viewer.astro), the five apps' own chrome (AppBar etc.).
- Then delete the Phase B overrides in styles/shell.css that no longer match anything.

## Next step

Finish B (list above), then D and E.
