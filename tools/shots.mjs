// Pictures of every section: node tools/shots.mjs [laptop|phone] [light|dark] [section class ...]
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { serve } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [size = "laptop", theme = "light", ...only] = process.argv.slice(2);
const view = { laptop: { width: 1440, height: 900 }, phone: { width: 390, height: 844, }, small: { width: 360, height: 640 }, wide: { width: 1920, height: 1080 } }[size];
const s = await serve(), b = await chromium.launch();
const p = await b.newPage({ viewport: view, deviceScaleFactor: +(process.env.DPR ?? 1), hasTouch: size !== "laptop" && size !== "wide" });
p.on("pageerror", (e) => console.log("ERROR", e.message));
await p.addInitScript((t) => localStorage.setItem("theme", t), theme);
await p.goto(s.url, { waitUntil: "load" });
mkdirSync("shots", { recursive: true });
const all = [".hero", ".toys", ...["sloosh", "shopos", "spuddish", "polygon", "flipkart", "scapic", "cisco"].map((i) => "#" + i), ".pattern", ".posts", ".odd", ".days", ".about", ".weekend", ".contact"];
for (const q of only.length ? only : all) {
  const el = p.locator(q).first();
  const box = await el.evaluate((e) => ({ y: e.getBoundingClientRect().top + scrollY, h: e.offsetHeight }));
  const n = Math.max(1, Math.ceil((box.h - view.height * 0.25) / view.height));
  for (let i = 0; i < n; i++) {
    const y = n === 1 ? box.y + (box.h - view.height) / 2 : box.y + (i * (box.h - view.height)) / (n - 1);
    await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
    await p.waitForTimeout(+(process.env.WAIT ?? 1500));
    await p.screenshot({ path: `shots/${size}-${theme}-${q.replace(/\W/g, "")}${n > 1 ? i : ""}.jpg`, quality: 88, type: "jpeg" });
  }
}
await b.close(); s.close();
