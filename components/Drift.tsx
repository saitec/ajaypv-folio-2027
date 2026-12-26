"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";

const SHEETS = ["screw", "spring", "nut", "washer", "knob"], FRAMES = 32, COLS = 8, CELL = 180;
/** kind, across (0..1), down (0..1), size, depth (0 is far, 1 rides with the page), turns per second */
const FAR = [
  [0, 0.07, 0.3, 124, 0.42, 0.05], [1, 0.93, 0.62, 118, 0.5, -0.04], [2, 0.61, 0.08, 66, 0.22, 0.07], [3, 0.36, 0.86, 74, 0.3, -0.06],
  [0, 0.8, 1.12, 84, 0.26, -0.05], [4, 0.17, 1.02, 78, 0.34, 0.05], [1, 0.45, 1.34, 72, 0.2, 0.06], [2, 0.95, 0.12, 82, 0.4, 0.05],
  [3, 0.7, 0.72, 52, 0.16, 0.08], [0, 0.28, 0.5, 58, 0.14, 0.07], [2, 0.03, 1.4, 70, 0.36, -0.07],
] as const;
const NEAR = [[1, 1.0, 0.5, 300, 1.45, 0.03], [0, 0.0, 1.5, 330, 1.6, -0.03]] as const;

type Part = { k: number; x: number; y: number; size: number; depth: number; turn: number; dx: number; dy: number; vx: number; vy: number; spin: number; near: boolean; seen: number };

/**
 * Loose screws and springs, floating down the page behind everything, so you see them through the plastic.
 * They keep clear of the words, and they get knocked about by the pointer.
 */
export function Drift() {
  const back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cs = [back.current!, front.current!], cx = cs.map((c) => c.getContext("2d")!);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const sheets = SHEETS.map((s) => Object.assign(new Image(), { src: asset(`/parts/${s}.webp`) }));
    let W = 0, H = 0, D = 1, raf = 0, last = 0, y0 = scrollY, fall = 0, dead = false, words: DOMRect[] = [], beat = 0;
    let parts: Part[] = [];
    const mouse = { x: -999, y: -999, vx: 0, vy: 0 };

    const make = ([k, x, y, size, depth, turn]: readonly number[], near: boolean): Part => ({ k, x, y, size, depth, turn, near, dx: 0, dy: 0, vx: 0, vy: 0, spin: (x * 7 + y * 3) % 1, seen: 1 });
    const fit = () => {
      W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1);
      cs.forEach((c) => { c.width = W * D; c.height = H * D; });
      const phone = W < 800;
      parts = [...FAR.slice(0, phone ? 7 : 11).map((p) => make(p, false)), ...(phone ? [] : NEAR.map((p) => make(p, true)))];
      if (phone) parts.forEach((p) => { p.size *= 0.62; });
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016), sy = scrollY, still = calm.matches;
      const moved = sy - y0; y0 = sy; last = now;
      if (!still) fall += dt * 9;
      if (beat++ % 6 === 0) words = [...document.querySelectorAll(".me, .top nav, .words, .now, .hint, .small, .under, .list, .about p")].map((e) => e.getBoundingClientRect()).filter((r) => r.bottom > -80 && r.top < H + 80);
      cx.forEach((c) => { c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); });
      for (const p of parts) {
        const span = H * 1.55, img = sheets[p.k];
        // the page climbs at full speed, these climb slower: next to it they look like they are sinking
        const home = { x: p.x * W, y: ((((p.y * H - sy * p.depth + fall * (p.near ? 0 : 1)) % span) + span) % span) - H * 0.27 };
        let over = false; // no way round the words? then fade until it is past them
        for (const r of words) {
          const X = home.x + p.dx, Y = home.y + p.dy, m = p.size * 0.42;
          if (X > r.left - m && X < r.right + m && Y > r.top - m && Y < r.bottom + m) { over = true; break; }
        }
        p.seen += ((over ? 0.1 : 1) - p.seen) * (still ? 1 : Math.min(1, dt * 7));
        if (!still) {
          let fx = -p.dx * 5, fy = -p.dy * 5;
          const X = home.x + p.dx, Y = home.y + p.dy;
          const mx = X - mouse.x, my = Y - mouse.y, md = Math.hypot(mx, my), reach = p.size * 0.8 + 50;
          if (md < reach && !p.near) { const f = (1 - md / reach) * 1500; fx += (mx / (md || 1)) * f + mouse.vx * 14; fy += (my / (md || 1)) * f + mouse.vy * 14; }
          for (const r of words) {
            const m = p.size * 0.6, L = X - (r.left - m), R = r.right + m - X, T = Y - (r.top - m), B = r.bottom + m - Y;
            if (L > 0 && R > 0 && T > 0 && B > 0) fx += (L < R ? -1 : 1) * Math.min(1, Math.min(T, B) / 60) * (W < 800 ? 700 : p.near ? 5200 : 2600) * Math.min(1, Math.min(L, R) / 60 + 0.2);
          }
          p.vx += (fx - p.vx * 3.2) * dt; p.vy += (fy - p.vy * 3.2) * dt;
          p.dx += p.vx * dt; p.dy += p.vy * dt;
          p.spin += p.turn * dt + moved * 0.00055 * Math.sign(p.turn) + (Math.abs(p.vx) + Math.abs(p.vy)) * dt * 0.0016;
        }
        if (!img.naturalWidth) continue;
        const f = Math.floor((((p.spin % 1) + 1) % 1) * FRAMES), c = cx[p.near ? 1 : 0], s = p.size * 1.35;
        c.save(); c.globalAlpha = p.seen; c.translate(home.x + p.dx, home.y + p.dy); c.rotate(p.spin * 0.9);
        c.drawImage(img, (f % COLS) * CELL, Math.floor(f / COLS) * CELL, CELL, CELL, -s / 2, -s / 2, s, s); c.restore();
      }
      mouse.vx *= 0.8; mouse.vy *= 0.8;
      back.current!.dataset.y = String(Math.round(sy));
      raf = still || dead || document.hidden ? 0 : requestAnimationFrame(draw);
    };
    const wake = () => { if (!raf && !dead) { last = 0; raf = requestAnimationFrame(draw); } };
    const move = (e: PointerEvent) => { mouse.vx = e.clientX - mouse.x; mouse.vy = e.clientY - mouse.y; if (Math.abs(mouse.vx) > 200) mouse.vx = mouse.vy = 0; mouse.x = e.clientX; mouse.y = e.clientY; };
    const size = () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 140) fit(); wake(); };

    fit(); sheets.forEach((s) => s.decode().then(wake, () => {})); wake();
    addEventListener("resize", size); addEventListener("scroll", wake, { passive: true });
    addEventListener("pointermove", move, { passive: true }); document.addEventListener("visibilitychange", wake);
    return () => {
      dead = true; cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("scroll", wake);
      removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return <><canvas ref={back} className="drift" aria-hidden /><canvas ref={front} className="drift near" aria-hidden /></>;
}
