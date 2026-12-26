"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { play } from "tonette";
import { asset } from "@/lib/asset";
import { toys } from "@/lib/machines";

/** Where you are on the page: a marble in a glass tube. It rolls as you scroll and takes the colour of the company on screen. You can drag it. */
const { tube, ...marbles } = toys.scroll;
const pic = (name: string, l: { w: number; h: number }) => [name, `${name}-glow`].map((f, i) => (
  <img key={f} src={asset(`/toys/scroll-${f}.webp`)} alt="" draggable={false} className={i ? "glow" : ""} style={{ width: `calc(${l.w} * var(--u))`, height: `calc(${l.h} * var(--u))` }} />
));

export function Marble() {
  const root = useRef<HTMLDivElement>(null), ball = useRef<HTMLDivElement>(null), held = useRef(false), notch = useRef(-1);

  useEffect(() => {
    const html = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)");
    let at = 0, v = 0, raf = 0, last = 0, idle = 0;
    const goal = () => { const room = html.scrollHeight - innerHeight; return room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 0; };
    const tick = (now: number) => {
      raf = 0; const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016), to = goal(); last = now;
      if (calm.matches) { at = to; v = 0; }
      else { v += ((to - at) * 190 - v * 21) * dt; at += v * dt; if (at < 0 || at > 1) { at = at < 0 ? 0 : 1; v *= -0.3; } } // it has a little weight, and stops at the ends
      ball.current!.style.setProperty("--at", at.toFixed(4));
      if (Math.abs(to - at) > 0.0004 || Math.abs(v) > 0.002) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      root.current!.dataset.on = ""; clearTimeout(idle); idle = window.setTimeout(() => { delete root.current?.dataset.on; }, 1100);
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    };
    html.dataset.marble = ""; at = goal(); wake();
    addEventListener("scroll", wake, { passive: true }); addEventListener("resize", wake);
    return () => { delete html.dataset.marble; removeEventListener("scroll", wake); removeEventListener("resize", wake); cancelAnimationFrame(raf); clearTimeout(idle); };
  }, []);

  const go = (e: PointerEvent) => {
    const b = root.current!.getBoundingClientRect(), end = b.height * (15 / 420); // half a marble at each end
    const to = Math.min(1, Math.max(0, (e.clientY - b.top - end) / (b.height - end * 2))), n = Math.round(to * 20);
    if (n !== notch.current) { notch.current = n; play("tick", { transpose: n / 2 - 5 }); } // only by hand: scrolling is silent
    scrollTo({ top: to * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" });
  };
  return (
    <div
      ref={root} className="tube" aria-hidden
      onPointerDown={(e) => { if (e.button) return; held.current = true; e.currentTarget.setPointerCapture(e.pointerId); go(e); }}
      onPointerMove={(e) => { if (held.current) go(e); }} onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }}
    >
      {pic("tube", tube)}
      <div ref={ball} className="marble">
        {Object.entries(marbles).map(([name, l]) => <span key={name} data-for={name}>{pic(name, l)}</span>)}
      </div>
    </div>
  );
}
