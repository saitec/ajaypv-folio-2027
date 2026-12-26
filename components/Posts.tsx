"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "tonette";
import { links, posts } from "@/content/site";
import { Cursors } from "./cursors/Cursors";

const chars = posts.map((p) => Array.from(p.text));

/** The caret toy is the actual text cursor: it types each post out. */
export function Posts() {
  const [i, setI] = useState(0), [n, setN] = useState(chars[0].length), [beat, setBeat] = useState(0);
  const timer = useRef(0), page = useRef<HTMLDivElement>(null), clicked = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** The typing, quietly. Not every letter, and not once you have scrolled away. */
  const clack = () => {
    const now = performance.now(), b = page.current!.getBoundingClientRect();
    if (now - clicked.current < 85 || b.bottom < 0 || b.top > innerHeight) return;
    clicked.current = now; play("type", { gain: 0.6 });
  };

  const next = () => {
    clearTimeout(timer.current);
    const to = (i + 1) % posts.length, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setBeat((b) => b + 1);
    if (calm) { setI(to); setN(chars[to].length); play("type"); return; }
    let k = n;
    const rub = () => { k = Math.max(0, k - 3); setN(k); if (k) timer.current = window.setTimeout(rub, 12); else { setI(to); timer.current = window.setTimeout(type, 260); } };
    const type = () => {
      k++; setN(k);
      const c = chars[to][k - 1];
      if (c !== " ") clack();
      if (k < chars[to].length) timer.current = window.setTimeout(type, c === "." || c === "?" ? 380 : c === " " ? 46 : 22 + Math.random() * 40);
    };
    rub();
  };

  const p = posts[i];
  return (
    <section id="posts" className="posts">
      <h2 className="small">I post on X. Mostly this kind of thing.</h2>
      <div ref={page} className="page" onClick={(e) => { if (!(e.target as HTMLElement).closest("button,a")) next(); }}>
        {/* the longest post keeps the space open, so nothing below jumps */}
        <p className="post ghost" aria-hidden>{posts.reduce((a, b) => (b.text.length > a.length ? b.text : a), "")}<i className="slot" /></p>
        <blockquote className="post" cite={p.href}>
          <span className="sr" aria-live="polite">{p.text}</span>
          <span aria-hidden>{chars[i].slice(0, n).join("")}</span>
          <i className="slot"><Cursors only={2} play={beat} /></i>
        </blockquote>
      </div>
      <div className="under">
        <button type="button" className="go" data-sound="none" data-plays="type" onClick={next}>Type another</button>
        <a className="go" href={p.href}>Read it on X</a>
        <a className="go" href={links.x}>Follow @ajaypv4</a>
        {p.set && <p className="set">{p.set}</p>}
      </div>
    </section>
  );
}
