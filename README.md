# ajaypv

The personal site of Ajay PV, co-founder of ShopOS and Sloosh.

**Hosted version:** https://saitec.github.io/ajaypv-folio-2027/

Seven of the companies Ajay has worked on are small see-through machines you can press, push or slide. Each one is the company's real logo, opened up. Sloosh is full of something yellow, and it slops about. ShopOS is a black star with seven springs feeding one white arrow. Spuddish is a potato that lights a bulb.

The page itself is only paper white, or black with the lights off. The type is thin and lowercase, with hairlines between the sections. All the colour comes from the machines, and each machine is in its company's own colour: yellow for Sloosh, black and white for ShopOS, purple for Polygon, yellow and blue for Flipkart, red for Scapic, blue for Cisco.

![Typing Ajay's name on the see-through keys, then turning the lights off](docs/tour.gif)

## What's on the page

1. **Seven small machines and four keys that spell AJAY.** Every company is there to poke, and its name takes you down to it. Each letter rides on two steel rods and lands on two springs. Press them with a mouse or a thumb. Or type "ajay" on your real keyboard and see what happens.
2. **Six cursors.** The arrow, the hand, the text caret, the magnifier, the move arrows and the hourglass, each one a little toy with springs in it. These are the original transparent cursors by ozzyx that the whole site grew from.
3. **Seven companies, seven machines.** Newest first.
   - **Sloosh.** The letters are full. Scroll, and it sloshes. The eyes are loose, and they look at you.
   - **ShopOS.** Lights run down seven sprung rods into the middle. Press it and they all go at once.
   - **Spuddish.** A copper plate, a zinc nail and a potato really do make a battery. Press it and the bulb comes on.
   - **Polygon.** Eleven steel balls on a purple track with steel rails. They roll towards your mouse and bump into each other.
   - **Flipkart.** The shopping bag, with four parcels loose inside.
   - **Scapic.** There's a copper coil in the bottom half, so the top half floats.
   - **Cisco.** Nine tubes, nine beads, one live signal.
4. **The pattern.** Ajay's own line about what connects them, with three of the machines sitting inside the sentence.
5. **Posts.** Real ones from X. The orange caret types them out.
6. **Unusual startups.** From the series Ajay posts. Sunlight after sunset, butter out of CO₂.
7. **483 days.** How long it took to get from the raise to Sloosh.
8. **About.** A photo, and two short paragraphs.
9. **The desk.** Weekend projects and life things, all loose. Drag them, throw them. They can't fall off.
10. **Say hi.** Press Enter, and the email address is on your clipboard.

At the right edge there's a marble in a glass tube. It rolls down as you scroll, so you always know how far you are, and it takes the colour of the company you're looking at. You can drag it. On a phone it only shows while the page is moving.

The switch at the top right turns the lights off. It's a machine too. Every letter is a little lamp. In the dark they light up one after the other, and flare when you press them. The machines light up along their edges.

![The same page at night](docs/hero-dark.jpg)

| Sloosh | ShopOS |
| --- | --- |
| ![The Sloosh logo as a yellow see-through tank, half full, with googly eyes](docs/sloosh.jpg) | ![The ShopOS star in smoked black plastic, with steel springs and a white arrow](docs/shopos.jpg) |

| Polygon, at night | On a phone |
| --- | --- |
| ![The Polygon logo as a purple track with steel balls in it](docs/polygon-dark.jpg) | ![The top of the page on a phone](docs/phone.jpg) |

There's a picture of every part, in light, dark and on a phone, in [the gallery](docs/gallery.md).

## Run it

You need [Node](https://nodejs.org) 22 or newer. Nothing else: no accounts, no keys.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

To make the finished site, which is a folder of plain files called `out`:

```bash
npm run build
```

## Change the words

All the words are in one file, `content/site.ts`. The headline, each company, the posts, the about text, the email address. Change them there and nowhere else.

One rule. **Nothing on this site is made up.** The posts are copied word for word from X, and each one links to the original. The numbers come from public pages. If you add something, add its link.

The sentences written as "I" were drafted from what Ajay has said in public. Ajay should read them before the address changes over.

## How the machines work

They look like 3D running in your browser. They're pictures of 3D, with real physics on top.

Each thing was built as a model in Blender, then lit and photographed from straight above. The body and the loose parts are separate pictures: the bag is one, each parcel is another. The page puts them back together sixty times a second and works out where everything should be. Springs, gravity, bumps, water. That's in `components/rigs.ts`, one short piece of code for each machine.

**Why you can see through them.** Every picture is taken twice, once on white paper and once on black. Whatever changed between the two is what you'd see through the plastic. So each picture knows exactly how clear it is at every point, coloured shadow included. The same file works on a white page, on a black one, and over another machine. That trick, and the way the models are built, came from [Shreyas Karanth's site](THIRD-PARTY.md).

**Why they glow.** There's a third picture with the room dark and only the lamps on. At night the page adds that light on top. When you press something, it adds more.

Nothing runs while it's off the screen.

### Change a machine

The models are in `tools/oven/toys.py`. Logos are read from the real files in `tools/oven/logos/`. You need [uv](https://docs.astral.sh/uv/) and Python 3.13:

```bash
uv venv oven --python 3.13 && uv pip install --python oven/bin/python bpy==5.3.1 shapely pillow scipy scikit-image svgpathtools fonttools brotli
```

A quick rough look, which lands in `tools/oven/out/`:

```bash
oven/bin/python tools/oven/bake.py --draft polygon
```

The real thing:

```bash
oven/bin/python tools/oven/bake.py polygon
```

```bash
oven/bin/python tools/oven/stills.py
```

One big picture takes three to five minutes on four processor cores. All of them take a bit under two hours. Leave the name off and it only bakes what's missing, so you can stop it and start it again. The second command makes the plain pictures that show before everything has loaded.

## How the cursors work

The six cursors are real 3D-looking toys drawn by the graphics chip from one photo, cut into parts. The code came from ozzyx and the motion, timing, sizes and colours are as they were written.

Two things were added:

- **One engine for the whole page.** Browsers only allow a few of these drawings at once. Here one hidden drawing does all the work and copies the result wherever a cursor appears.
- **A night version.** The photo was taken on white. At night the code lifts the white out, keeps the tint and the shine, and turns the coloured shadow into a faint glow.

If a browser can't run it, a still photo shows instead.

## What's in the box

```
app/              the page, its styles and its font
components/       one file for each part of the page
  cursors/        the six cursors
content/site.ts   all the words
lib/              small helpers: theme, file paths, the list of pictures
public/           pictures
tools/            the checks, the screenshots and the 3D models
docs/             pictures for this file
```

## The sounds

Everything you press has a sound, made by code with [Tonette](https://github.com/maybepratikk/tonette). There are no audio files. Nothing sounds on its own, on scrolling or on pointing. **Sound** at the top of the page turns it all off, and the browser remembers.

| What you do | What you hear |
| --- | --- |
| Press A, J, A, Y, or type them | A real key, four rising notes. Finish the name and it opens |
| Press a company | Its own sound: juice, a rush of signals, a buzzing bulb, steel balls, falling boxes, something floating up, glass beads |
| Press one of the six cursors | One each. The hourglass is sand |
| Type another post | Quiet typing, for as long as it types |
| Drag something on the desk | Picked up, then put down or thrown |
| Copy the email | A key, or a low sound if the browser refuses |
| Flip the lights | A switch, lower for off |
| Drag the marble | Ticks that rise as you go down the page |

To tune them, run `npm run dev` and use the small button at the bottom right. **Save** there writes to the code. Our own sounds are in `lib/sounds.ts`.

## The checks

```bash
npm run build && npm run check
```

This opens the finished site in a real browser and behaves like a visitor. It types the name, holds a key down, works all seven machines, flips the lights, drags things off the desk and tries to lose them, listens that every moment has its own sound and that scrolling has none, and pastes the email address to see if it's right. It also checks that nothing pushes the page sideways at six screen sizes, that the page is readable with JavaScript off, and that everything holds still for people who ask their computer for less motion.

If something breaks it says what, in a sentence.

For pictures of any part of the page, at any size:

```bash
node tools/shots.mjs laptop light .hero
```

Sizes are `laptop`, `phone`, `small` and `wide`. They land in `shots/`. To retake the pictures in this file and the one people see when they share the link, run `node tools/pictures.mjs`.

The checks use Playwright. If you don't have it:

```bash
npm install --no-save playwright && npx playwright install chromium
```

## Put it live

The site is plain files, so it can live anywhere. This repo is set up for GitHub Pages.

Push to `main`. That's all. GitHub builds the site, runs every check, and puts it on a branch called `gh-pages` only if they all pass. Then it downloads every file from the live address and compares it with what was built.

Pages is already switched on. If you copy this to a new repo and the address doesn't answer after ten minutes, open Settings, then Pages, choose **Deploy from a branch**, and pick `gh-pages` and `/ (root)`.

**If a bad version gets out:** find the commit on GitHub, press Revert, and merge it. The old version is back in a few minutes.

### Moving ajaypv.com here

The address points at the old site until someone changes it. When Ajay is happy:

1. Add a file called `public/CNAME` with one line in it: `ajaypv.com`. Push.
2. In Settings, then Pages, type `ajaypv.com` as the custom domain.
3. Where the domain was bought, point it at GitHub. [GitHub's page on this](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) has the exact values.
4. Wait for the change to spread, then tick **Enforce HTTPS**.

Do step 3 before step 1 if you can't do them together. Once the CNAME file is in, the github.io address sends everyone to ajaypv.com, and until the domain moves that's still the old site.

Keep the old site until the new one answers at the address.

## Keep in mind

- **It starts light for everyone.** If someone flips the switch, their browser remembers. It ignores the computer's own dark setting on purpose.
- **The mouse pointer is a tiny version of the toys.** Some browsers show their normal pointer instead. That's fine.
- **Old numbers go stale.** "Right now" says ShopOS and Sloosh. If that changes, change it in `content/site.ts`, and the description at the top of the same file.
- **The email address is public**, so expect some spam.

## Helping out

[CONTRIBUTING.md](CONTRIBUTING.md) has the short version for people. [AGENTS.md](AGENTS.md) has it for AI helpers.

## Thanks

The six transparent cursors are by [ozzyx](https://ozzyx.xyz). The typeface is Inter Tight. The full list of what came from where is in [THIRD-PARTY.md](THIRD-PARTY.md).
