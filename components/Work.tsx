"use client";

import { useEffect, useRef } from "react";
import { work, type Work as Item } from "@/content/site";
import { Machine } from "./Machine";

/** Each company is a chapter: a hairline, a thin name, a few words and the machine. The marble takes its colour. */
export function Work() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const html = document.documentElement;
    const o = new IntersectionObserver((es) => {
      for (const e of es) {
        const id = e.target.id;
        if (e.isIntersecting) {
          html.dataset.room = id;
          (e.target as HTMLElement).dataset.lit = "";
        } else {
          delete (e.target as HTMLElement).dataset.lit;
          if (html.dataset.room === id) delete html.dataset.room;
        }
      }
    }, { rootMargin: "-50% 0px -49.9% 0px" });
    root.current!.querySelectorAll(".piece").forEach((s) => o.observe(s));
    return () => { o.disconnect(); delete html.dataset.room; };
  }, []);
  return <div id="work" className="work" ref={root}>{work.map((w, i) => <Piece key={w.id} w={w} n={i + 1} />)}</div>;
}

function Piece({ w, n }: { w: Item; n: number }) {
  return (
    <section id={w.id} className="piece" data-at={w.id}>
      <div className="title">
        <p className="num">{n}</p>
        <h2>{w.name}</h2>
        <p className="role">{w.role}</p>
      </div>
      <div className="words">
        <p>{w.text}</p>
        <dl>
          <div><dt>when</dt><dd>{w.when}</dd></div>
          <div className="how"><dt>try it</dt><dd>{w.how}</dd></div>
        </dl>
        {w.link && <a className="go" href={w.link.href}>{w.link.label}</a>}
      </div>
      <Machine name={w.machine} label={`${w.name}. ${w.how}`} />
    </section>
  );
}
