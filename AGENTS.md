# For agents

Ajay PV's personal site. Next.js, exported as plain files. No server, no database, no keys.

## Before you say it's done

```bash
npm run build && npm run check
```

Then look at pictures of what you changed, in light and dark, on a laptop and a phone:

```bash
node tools/shots.mjs phone dark .hero
```

## Where things are

- Words: `content/site.ts`. All of them.
- Looks: `app/globals.css`. One file.
- A machine: `components/Machine.tsx` loads the pictures, draws them on one canvas and tells the rig about the pointer, the scroll and the theme. `components/rigs.ts` is how each one moves. Pictures are in `public/toys/`, their sizes and positions in `lib/toys.json` (written by the oven, never by hand).
- Which company is on screen: `components/Work.tsx` sets `data-room` on `<html>`, and the marble takes its colour.
- The scroll marker: `components/Marble.tsx`, a marble in a glass tube. It replaces the browser's own scrollbar. Its colour follows `data-room`, in `globals.css`.
- Sounds: `lib/sounds.ts` has ours, the rest are Tonette's. A machine plays the sound with its own name. Buttons sound by themselves; `play()` is only for what Tonette can't see: typed keys, dragging, copying, the theme.
- The six cursors: `components/cursors/`. `Cursors.tsx` puts one or all of them on the page.
- Baking machines: `tools/oven/` (`toys.py` is the designs, `bake.py --draft <name>` a quick look).

- Going live: `.github/workflows/deploy.yml` runs the checks, then `tools/deploy.sh` (puts `out/` on `gh-pages`) and `tools/verify-live.mjs` (compares every live file). Don't edit `gh-pages` by hand.
- After a visible change: `node tools/pictures.mjs` retakes the README's pictures, `docs/gallery.md`, the moving picture and the share picture. Look at them before you commit.

## Rules

1. **Never invent anything about Ajay.** No made-up posts, numbers, quotes or dates. Posts are copied word for word and linked.
2. Keep the original cursor motion, timing, sizes and colours. `gl.ts`, `math.ts`, `rigs.ts` and `sand.ts` are untouched. In `shaders.ts` only the lines about `uDark` were added, and they do nothing by day.
3. No gears, no flat filled shapes, nothing empty. Dark walls, a pale floor, and parts you can read from across the room: white blocks, steel rods, real springs, screws. Each machine is the real logo with one thing in it that really works. Thick rounded walls, thin floor, steel and copper parts, a coloured shadow. Next to the six cursors it must not look like the cheap one.
4. Nothing floats about behind the words. There used to be loose screws and springs, and they looked bad.
5. Company colours only, from the real logos. No pink on ShopOS. The page itself is only paper white or black, and so are the words. One typeface, Inter Tight: headings at 250, lowercase, words at 350, and hairlines between sections.
6. Light is the default, whatever the computer prefers.
7. Every file path in code goes through `asset()` so the site works from a sub-folder.
8. Plain words. No long dashes. If you would not say it out loud, rewrite it.
9. Every new machine needs a keyboard way to use it and must hold still for people who ask for less motion.
10. A baked picture has room round it for its shadow and light (the `margin` in `bake.py`). `frame()` gives the size with that room, so a machine's box is bigger than it looks.
11. `World.time` stands still and `calm` is true when somebody asks for less motion. A rig must return early then, and the lamps may still fade.
12. One press, one sound. Silent on load, on scrolling, on pointing, and when a machine shows itself off. A new thing to press gets its own sound, and the check "each moment has its own sound" must cover it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
