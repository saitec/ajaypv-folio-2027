# Changing the site

You need Node 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. Edit, save, and the page updates.

## The smallest job: fix a sentence

You don't need any of the above. Open `content/site.ts` on GitHub, press the pencil, change the words, and open a pull request.

## What gets a yes

A wrong fact put right, with its link. A new machine that does something real. Something that makes it work better on an old phone.

## What gets a no

Anything about Ajay without a source. Coloured backgrounds. Gears. Trackers or cookies.

## Common jobs

**Change some words.** Open `content/site.ts`, change them, save.

**Add a post.** Copy it from X exactly, with its link, into `posts` in the same file. Short ones look best.

**Add a company.** Add it to `work`, pick a machine, and give it a place in `app/globals.css` next to the other `[data-at="..."]` lines.

**Change the photo.** Replace `public/me/ajay.webp`.

## Before you push

```bash
npm run build
```

```bash
npm run check
```

The check needs Playwright once: `npm install --no-save playwright && npx playwright install chromium`.

Make a branch and open a pull request. The same checks run there. When it is merged into `main`, the site goes live by itself in a few minutes.
