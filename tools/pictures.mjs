// Retakes the share picture and the README's pictures: npm run build && node tools/pictures.mjs
import { mkdirSync } from "node:fs";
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
await shot("public/og.jpg", "light", ".hero", { width: 600, height: 315 }, `.top, .switch, .hero h1, .now, .hint, .drift { display: none !important } .hero { display: grid !important; place-items: center; padding: 0 !important; min-height: 315px !important; height: 315px; grid-template: 1fr / 1fr !important } .keys { --k: 122px !important; flex-wrap: nowrap !important; margin: 0 !important }`);
await b.close(); s.close();
