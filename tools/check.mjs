// Opens the built site like a visitor and tries things. `npm run build` first.
// node tools/check.mjs          everything
// node tools/check.mjs theme    only the checks whose name contains "theme"
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { serve } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const base = process.env.NEXT_PUBLIC_BASE ?? "", only = process.argv[2] ?? "";
const words = readFileSync("content/site.ts", "utf8");
const s = await serve(base), b = await chromium.launch();
const ok = (v, why) => { if (!v) throw new Error(why); };
const until = async (p, f, why, arg) => { try { await p.waitForFunction(f, arg, { timeout: 12000 }); } catch { throw new Error(why); } };
const go = (p, sel) => p.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center", behavior: "instant" }), sel);

const checks = {
  async "every baked picture is there"() {
    let n = 0;
    const there = (f) => { n++; ok(existsSync(`out/toys/${f}.webp`), `missing ${f}.webp`); };
    for (const [toy, parts] of Object.entries(JSON.parse(readFileSync("lib/toys.json", "utf8")))) {
      if (toy !== "scroll") there(toy);
      for (const [part, l] of Object.entries(parts)) if (part !== "info") { if (l.glow !== 2) there(`${toy}-${part}`); if (l.glow) there(`${toy}-${part}-glow`); }
    }
    ok(n > 60, `only ${n} pictures listed`);
  },
  async "words: no long dashes, posts are linked"() {
    ok(!/\u2014|\u2013/.test(words), "there is a long dash in content/site.ts");
    ok((words.match(/post\("\d{19}"\)/g) ?? []).length >= 12, "some posts lost their link");
  },
  async "opens in light, with no errors, even when the computer is dark"(open) {
    const p = await open({ colorScheme: "dark" });
    ok((await p.evaluate(() => document.documentElement.dataset.theme)) === "light", "did not start in light");
    for (const q of ["#sloosh", "#polygon", ".posts", ".days", ".about", "#contact"]) { await go(p, q); await p.waitForTimeout(250); }
  },
  async "typing ajay works"(open) {
    const p = await open();
    await p.waitForSelector('[data-machine="y"] canvas[data-live]', { state: "attached" });
    await p.keyboard.type("ajay", { delay: 90 });
    await until(p, () => document.querySelector(".hint").textContent === "That's me. Hi.", "typing the name got no answer");
  },
  async "typing the wrong name does not count"(open) {
    const p = await open();
    await p.keyboard.type("jaya", { delay: 60 });
    await p.waitForTimeout(500);
    ok((await p.textContent(".hint")).startsWith("Press"), "it accepted jaya");
  },
  async "a key goes down and comes back up"(open) {
    const p = await open();
    await p.waitForSelector('[data-machine="j"] canvas[data-live]', { state: "attached" });
    const at = await p.evaluate(() => { const r = document.querySelector('[data-machine="j"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await p.mouse.move(...at); await p.mouse.down();
    await until(p, () => +document.querySelector('[data-machine="j"]').dataset.p > 0.9, "J did not go down");
    await p.mouse.up(); await p.mouse.move(5, 5);
    await until(p, () => +document.querySelector('[data-machine="j"]').dataset.p < 0.05, "J got stuck");
  },
  async "theme switch works and is remembered"(open) {
    const p = await open();
    await p.click('[data-machine="toggle"]', { position: { x: 75, y: 46 } });
    await until(p, () => document.documentElement.dataset.theme === "dark", "did not go dark");
    await p.reload();
    ok((await p.evaluate(() => document.documentElement.dataset.theme)) === "dark", "forgot the theme");
  },
  async "the seven machines answer"(open) {
    const p = await open();
    const frame = (m) => p.evaluate((m) => +document.querySelector(`.piece [data-machine="${m}"]`).dataset.p, m);
    for (const m of ["sloosh", "shopos", "spuddish", "polygon", "flipkart", "scapic", "cisco"]) {
      const sel = `.piece [data-machine="${m}"]`;
      await go(p, sel);
      await until(p, (q) => document.querySelector(q + " canvas").dataset.live !== undefined, `${m} never loaded`, sel);
      const swing = async (ms) => { const seen = []; for (let t = 0; t < ms; t += 60) { seen.push(await frame(m)); await p.waitForTimeout(60); } return Math.max(...seen) - Math.min(...seen); };
      await p.waitForTimeout(600); ok((await swing(1500)) > 0.02, `${m} just sits there`);
      await p.focus(sel); await p.keyboard.press("Enter");
      ok((await swing(1200)) > 0.3, `${m} did nothing when pressed`);
    }
  },
  async "the page is only ever white, grey or black"(open) {
    const p = await open(), page = () => p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    for (const t of ["light", "dark"]) {
      await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, t);
      const seen = new Set();
      for (const q of [".hero", ...[...words.matchAll(/^    id: "(\w+)"/gm)].map((m) => "#" + m[1]), ".posts", "#about", "#contact"]) {
        await go(p, q); await p.evaluate(() => { window.__n = 0; }); await p.waitForFunction(() => { const c = getComputedStyle(document.documentElement).backgroundColor, same = window.__c === c; window.__n = same ? (window.__n ?? 0) + 1 : 0; window.__c = c; return window.__n > 25; }, null, { polling: 40 });
        const c = await page(), [r, g, b] = c.match(/[\d.]+/g).map(Number);
        ok(Math.max(r, g, b) - Math.min(r, g, b) <= 4, `${q} at ${t} has a coloured page: ${c}`); seen.add(c);
      }
      ok(seen.size === 2, `expected two shades by ${t}, got ${[...seen].join(" and ")}`);
    }
  },
  async "the marble shows where you are"(open) {
    const p = await open(), at = () => p.evaluate(() => { const t = document.querySelector(".tube").getBoundingClientRect(), m = document.querySelector(".marble").getBoundingClientRect(); return (m.top - t.top) / t.height; });
    const colour = () => p.evaluate(() => [...document.querySelectorAll(".marble span")].filter((e) => +getComputedStyle(e).opacity > 0.9).map((e) => e.dataset.for).join());
    await p.waitForTimeout(900); ok((await at()) < 0.06, "it does not start at the top"); ok((await colour()) === "plain", "it starts coloured");
    await go(p, "#polygon"); await p.waitForTimeout(1500);
    ok((await colour()) === "polygon", `it is ${await colour()} at Polygon`);
    const t = await p.locator(".tube").boundingBox(), x = t.x + t.width / 2;
    await p.mouse.move(x, t.y + t.height / 2); await p.mouse.down(); await p.mouse.move(x, t.y + t.height - 2, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(1500);
    ok((await at()) > 0.94, "dragging it down did not work");
    ok(await p.evaluate(() => scrollY + innerHeight > document.documentElement.scrollHeight - 4), "dragging it did not move the page");
  },
  async "lights off lights the keys"(open) {
    const p = await open();
    await p.click('[data-machine="toggle"]', { position: { x: 75, y: 46 } });
    await p.mouse.move(5, 500); await p.waitForTimeout(3500);
    const lamps = () => p.evaluate(() => ["a1", "j", "a2", "y"].map((k) => {
      const c = document.querySelector(`[data-machine="${k}"] canvas`), d = c.getContext("2d").getImageData(c.width * 0.46, c.height * 0.36, c.width * 0.08, c.height * 0.06).data;
      let v = 0; for (let i = 0; i < d.length; i += 4) v += (d[i] + d[i + 1] + d[i + 2]) / 3; return Math.round(v / (d.length / 4));
    }));
    const night = await lamps();
    await p.focus('[data-machine="toggle"]'); await p.keyboard.press("Enter");
    await until(p, () => document.documentElement.dataset.theme === "light", "did not go back to light"); await p.waitForTimeout(2500);
    const day = await lamps();
    ok(night.every((v, i) => v > day[i] + 20), `the lamps are not on: ${night} at night, ${day} by day`);
  },
  async "the six cursors play"(open) {
    const p = await open();
    await go(p, ".grid6");
    await until(p, () => document.querySelector(".grid6").dataset.state === "live", "cursors never came alive");
    const ink = () => p.evaluate(() => { const c = document.querySelector(".grid6 canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0, h = 0; for (let i = 3; i < d.length; i += 4) { if (d[i] > 40) n++; h = (h * 31 + d[i - 1] + d[i - 2]) | 0; } return { part: n / (d.length / 4), h }; });
    const a = await ink();
    ok(a.part > 0.05, "the cursors are blank");
    await p.click(".grid6 .toy >> nth=0"); let moved = false;
    for (let i = 0; i < 20 && !moved; i++) { await p.waitForTimeout(150); moved = (await ink()).h !== a.h; }
    ok(moved, "nothing moved");
    ok((await p.locator(".grid6 .toy").count()) === 6, "there should be six");
  },
  async "the caret types the next post, word for word"(open) {
    const p = await open();
    await go(p, ".page");
    const first = await p.textContent(".post:not(.ghost) .sr");
    await p.click("text=Type another");
    await until(p, (t) => { const [a, b] = document.querySelectorAll(".post:not(.ghost) > span"); return a.textContent !== t && a.textContent === b.textContent; }, "the next post never finished typing", first);
    ok(words.includes(await p.textContent(".post:not(.ghost) .sr")), "the typed post is not one of the real ones");
  },
  async "things on the desk can be dragged, but not lost"(open) {
    const p = await open();
    await go(p, ".desk");
    const q = '[data-at="life2"]', box = () => p.locator(q).boundingBox();
    const a = await box();
    await p.mouse.move(a.x + 20, a.y + 20); await p.mouse.down(); await p.mouse.move(a.x - 200, a.y + 140, { steps: 8 }); await p.mouse.up();
    await p.waitForTimeout(900);
    const c = await box();
    ok(Math.abs(c.x - a.x) > 100, "it did not move");
    await p.mouse.move(c.x + 20, c.y + 20); await p.mouse.down(); await p.mouse.move(-400, c.y, { steps: 6 }); await p.mouse.up();
    await p.waitForTimeout(900);
    ok((await box()).x > -20, "it fell off the desk");
  },
  async "enter copies the email"(open) {
    const p = await open({ permissions: ["clipboard-read", "clipboard-write"] });
    await go(p, '[data-machine="enter"]'); await p.waitForTimeout(300);
    await p.keyboard.press("Enter");
    await until(p, () => document.querySelector("#contact [aria-live]").textContent.startsWith("Copied"), "it never said copied");
    ok((await p.evaluate(() => navigator.clipboard.readText())) === "ajay@shopos.ai", "wrong thing copied");
  },
  async "nothing pushes the page sideways"(open) {
    for (const [width, height] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
      const p = await open({ viewport: { width, height } });
      const over = await p.evaluate(() => { scrollTo(999, 0); return Math.max(scrollX, document.documentElement.scrollWidth - innerWidth); });
      ok(over <= 0, `${over}px too wide at ${width}`);
      await p.context().close();
    }
  },
  async "less motion means it holds still"(open) {
    const p = await open({ reducedMotion: "reduce" });
    await go(p, '.piece [data-machine="shopos"]');
    await until(p, () => document.querySelector('.piece [data-machine="shopos"] canvas').dataset.live !== undefined, "shopos never loaded");
    const at = () => p.evaluate(() => document.querySelector('.piece [data-machine="shopos"]').dataset.p);
    const a = await at(); await p.waitForTimeout(700);
    ok(a === (await at()), "it kept moving");
  },
  async "still readable without JavaScript"(open) {
    const p = await open({ javaScriptEnabled: false });
    ok(await p.isVisible("h1"), "no headline"); ok(await p.isVisible("text=ajay@shopos.ai"), "no email");
    ok(await p.isVisible('[data-machine="a1"] img'), "no keys");
  },
  async "a photo stands in when there is no WebGL"(open) {
    const p = await open({ noGL: true });
    await go(p, ".grid6");
    await until(p, () => document.querySelector(".grid6 > img")?.naturalWidth > 0, "nothing stood in");
  },
};

const run = async ([name, f]) => {
  const errors = [], pages = [];
  const open = async ({ noGL, ...o } = {}) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 }, ...o }), p = await c.newPage(); pages.push(c);
    p.setDefaultTimeout(15000);
    if (noGL) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === "webgl2" ? null : g.call(this, t, ...a); }; });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    p.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await p.goto(s.url, { waitUntil: "load" });
    return p;
  };
  try { await f(open); if (errors.length) throw new Error([...new Set(errors)].slice(0, 3).join(" | ")); console.log("ok   ", name); return 0; }
  catch (e) { console.log("FAIL ", name, "\n      ", e.message.split("\n")[0]); return 1; }
  finally { await Promise.all(pages.map((c) => c.close().catch(() => {}))); } // or they go on playing behind the next check
};

// These two watch things move, so they get the computer to themselves
const heavy = ["the seven machines answer", "the six cursors play"];
const all = Object.entries(checks).filter(([n]) => n.includes(only)), queue = all.filter(([n]) => !heavy.includes(n));
let bad = 0;
const work = async (q) => { while (q.length) { const n = await run(q.shift()); bad += n; } };
await Promise.all([queue, queue, queue].map(work));
await work(all.filter(([n]) => heavy.includes(n)));
await b.close(); s.close();
console.log(bad ? `\n${bad} failed` : "\nAll good.");
process.exit(bad ? 1 : 0);
