"use client";

import { useRef, type ReactNode } from "react";
import { play } from "tonette";
import { weekend } from "@/content/site";
import { asset } from "@/lib/asset";
import { Cursors } from "./cursors/Cursors";

/** Something loose on the desk. Drag it, throw it, or move it with the arrow keys. */
function Loose({ at, tilt = 0, className = "", label, children }: { at: string; tilt?: number; className?: string; label: string; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const s = useRef({ x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0, t: 0, moved: 0, side: 0, up: false, raf: 0 });
  const put = () => { const e = el.current!; e.style.translate = `${s.current.x}px ${s.current.y}px`; e.style.rotate = `${tilt + Math.max(-9, Math.min(9, s.current.vx * 5))}deg`; };
  const keep = () => { // never lose anything off the edge
    const b = el.current!.getBoundingClientRect(), d = el.current!.parentElement!.getBoundingClientRect(), c = s.current;
    const over = (a: number, z: number, A: number, Z: number) => (a < A ? A - a : z > Z ? Z - z : 0);
    const ox = over(b.left, b.right, d.left, d.right), oy = over(b.top, b.bottom, d.top, d.bottom);
    if (ox) { c.x += ox; c.vx *= -0.4; }
    if (oy) { c.y += oy; c.vy *= -0.4; }
  };
  const glide = () => {
    const c = s.current;
    c.x += c.vx * 16; c.y += c.vy * 16; c.vx *= 0.92; c.vy *= 0.92;
    keep(); put();
    c.raf = Math.hypot(c.vx, c.vy) > 0.01 ? requestAnimationFrame(glide) : 0;
    if (!c.raf) { c.vx = 0; put(); }
  };
  return (
    <div ref={el} role="group" aria-label={label} tabIndex={0} className={`loose ${className}`} style={{ rotate: `${tilt}deg` }} data-at={at}
      onPointerDown={(e) => {
        if (e.button) return;
        const c = s.current, id = e.pointerId; cancelAnimationFrame(c.raf);
        Object.assign(c, { px: e.clientX, py: e.clientY, t: e.timeStamp, vx: 0, vy: 0, moved: 0, side: 0, up: false });
        el.current!.style.zIndex = String(++top);
        // listen on the window: a fast hand leaves the item behind before the next move arrives
        const move = (m: PointerEvent) => {
          if (m.pointerId !== id) return;
          const dx = m.clientX - c.px, dy = m.clientY - c.py, dt = Math.max(1, m.timeStamp - c.t);
          c.moved += Math.hypot(dx, dy); c.side += dx;
          // a finger going up or down may only be scrolling, and scrolling is silent
          if (!c.up && (m.pointerType === "touch" ? Math.abs(c.side) > 8 : c.moved > 4)) { c.up = true; play("lift"); }
          c.x += dx; c.y += dy; c.vx = c.vx * 0.6 + (dx / dt) * 0.4; c.vy = c.vy * 0.6 + (dy / dt) * 0.4;
          c.px = m.clientX; c.py = m.clientY; c.t = m.timeStamp; put();
        };
        const up = (m: PointerEvent) => {
          if (m.pointerId !== id) return;
          removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
          if (c.up && m.type === "pointerup") play(Math.hypot(c.vx, c.vy) > 0.7 ? "swipe" : "drop"); // thrown, or put down
          if (matchMedia("(prefers-reduced-motion: reduce)").matches) c.vx = c.vy = 0;
          glide();
        };
        addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
      }}
      onClickCapture={(e) => { if (s.current.moved > 4) { e.preventDefault(); e.stopPropagation(); } }}
      onKeyDown={(e) => {
        const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
        if (!d || e.target !== el.current) return;
        e.preventDefault(); s.current.x += d[0]; s.current.y += d[1]; keep(); put(); if (!e.repeat) play("step");
      }}
    >{children}</div>
  );
}
let top = 10;

export function Desk() {
  const { builds, quiz, buffett, life } = weekend;
  return (
    <section className="weekend">
      <h2 className="big">{weekend.title}</h2>
      <p className="small">{weekend.hint}</p>
      <div className="desk">
        {builds.map((b, i) => (
          <Loose key={b.href} at={`film${i}`} tilt={i ? 5 : -4} className="film" label={b.title}>
            <img src={asset(b.img)} width={b.w} height={b.h} alt="" loading="lazy" draggable={false} />
            <a href={b.href} draggable={false}>{b.title}</a>
          </Loose>
        ))}
        <Loose at="quiz" tilt={3} className="slip a" label={quiz.title}><strong>{quiz.title}</strong><span>{quiz.text}</span><a href={quiz.href} draggable={false}>Take it</a></Loose>
        <Loose at="buffett" tilt={-5} className="slip b" label={buffett.title}><strong>{buffett.title}</strong><span>{buffett.text}</span><a href={buffett.href} draggable={false}>See it</a></Loose>
        {life.map((l, i) => <Loose key={l} at={`life${i}`} tilt={[-7, 5, -3, 8, -6, 4][i]} className="tag" label={l}>{l}</Loose>)}
        <Cursors only={4} className="mover" />
      </div>
    </section>
  );
}
