// Retakes the share picture and the README's pictures: npm run build && node tools/pictures.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { serve } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const s = await serve(), b = await chromium.launch();
const shot = async (path, theme, q, view = { width: 1440, height: 900 }, more) => {
  const p = await b.newPage({ viewport: view, deviceScaleFactor: 2 });
  await p.addInitScript((t) => localStorage.setItem("theme", t), theme);
  await p.goto(s.url, { waitUntil: "load" });
  await p.evaluate((q) => { const e = document.querySelector(q), r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (q === ".hero" ? 0 : (r.height - innerHeight) / 2), behavior: "instant" }); }, q);
  if (more) await p.addStyleTag({ content: more });
  await p.waitForTimeout(4200);
  await p.screenshot({ path, type: "jpeg", quality: 86 }); await p.close(); console.log(path);
};
mkdirSync("docs", { recursive: true });
await shot("docs/hero-light.jpg", "light", ".hero"); await shot("docs/hero-dark.jpg", "dark", ".hero");
const bare = ".top, .switch { display: none !important }"; // the menu slides back in after a jump
await shot("docs/sloosh.jpg", "light", "#sloosh", undefined, bare); await shot("docs/shopos.jpg", "light", "#shopos", undefined, bare);
await shot("docs/polygon-dark.jpg", "dark", "#polygon", undefined, bare); await shot("docs/phone.jpg", "light", ".hero", { width: 390, height: 844 });
await shot("public/og.jpg", "light", ".hero", { width: 600, height: 315 }, `.top, .switch, .who, .icons, .tube { display: none !important } .hero { display: grid !important; place-items: center; padding: 0 !important; min-height: 315px !important; height: 315px; grid-template: 1fr / 1fr !important } .keys { --k: 122px !important; flex-wrap: nowrap !important; margin: 0 !important; width: auto; gap: 14px }`);

// Every section, twice on a laptop and once on a phone, and a page that shows them all
const parts = { top: ".hero", cursors: ".toys", sloosh: "#sloosh", shopos: "#shopos", spuddish: "#spuddish", polygon: "#polygon", flipkart: "#flipkart", scapic: "#scapic", cisco: "#cisco", pattern: ".pattern", posts: ".posts", startups: ".odd", days: ".days", about: ".about", desk: ".weekend", contact: ".contact" };
rmSync("docs/screens", { recursive: true, force: true }); mkdirSync("docs/screens", { recursive: true });
const looks = { light: [{ width: 1440, height: 900 }, "light"], dark: [{ width: 1440, height: 900 }, "dark"], phone: [{ width: 390, height: 844 }, "light"] };
for (const [look, [viewport, theme]] of Object.entries(looks)) {
  const p = await b.newPage({ viewport, deviceScaleFactor: look === "phone" ? 2 : 1 });
  await p.addInitScript((t) => localStorage.setItem("theme", t), theme); await p.goto(s.url, { waitUntil: "load" });
  for (const [name, q] of Object.entries(parts)) {
    if (name === "cursors") await p.addStyleTag({ content: bare });
    await p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (q === ".hero" ? 0 : (r.height - innerHeight) / 2), behavior: "instant" }); }, q);
    await p.waitForTimeout(3200); await p.screenshot({ path: `docs/screens/${name}-${look}.jpg`, type: "jpeg", quality: 82 });
  }
  await p.close();
}
const cap = (n) => ({ shopos: "ShopOS", days: "483 days", desk: "The desk", pattern: "The pattern", top: "The top", startups: "Unusual startups", contact: "Say hi" })[n] ?? n[0].toUpperCase() + n.slice(1);
writeFileSync("docs/gallery.md", `# Every part of the page\n\nMade by \`node tools/pictures.mjs\`. Don't edit this by hand.\n\n` + Object.keys(parts).map((n) => `## ${cap(n)}\n\n| Light | Dark | Phone |\n| --- | --- | --- |\n| ![${cap(n)}, light](screens/${n}-light.jpg) | ![${cap(n)}, dark](screens/${n}-dark.jpg) | ![${cap(n)}, on a phone](screens/${n}-phone.jpg) |\n`).join("\n"));

// The moving picture: type the name, then turn the lights off. Needs ffmpeg.
const tmp = "shots/tour"; rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const p = await b.newPage({ viewport: { width: 1200, height: 750 } }); await p.goto(s.url, { waitUntil: "load" }); await p.waitForTimeout(3000);
const t0 = Date.now(), at = []; let going = true;
const film = (async () => { while (going) { at.push(Date.now() - t0); await p.screenshot({ path: `${tmp}/${String(at.length).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 }); } })();
await p.waitForTimeout(500);
for (const k of "ajay") { await p.keyboard.press(k); await p.waitForTimeout(420); }
await p.waitForTimeout(700); await p.focus('[data-machine="toggle"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(2200);
await p.evaluate(() => document.activeElement.blur()); for (const k of "ajay") { await p.keyboard.press(k); await p.waitForTimeout(420); }
await p.waitForTimeout(900); going = false; await film;
writeFileSync(`${tmp}/list.txt`, at.map((t, i) => `file '${String(i + 1).padStart(4, "0")}.jpg'\nduration ${(((at[i + 1] ?? t + 100) - t) / 1000).toFixed(3)}`).join("\n"));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-i", `${tmp}/list.txt`, "-vf", "fps=14,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=4", "docs/tour.gif"]);
console.log("docs/tour.gif", at.length, "frames");
await b.close(); s.close();
