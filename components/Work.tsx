"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { work, type Work as Item } from "@/content/site";
import { Machine } from "./Machine";

/** Each company is a room. Walk in and the page goes a shade greyer, and at night its sign comes on. The colour is left to the machine. */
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
  return <div id="work" className="work" ref={root}>{work.map((w) => <Piece key={w.id} w={w} />)}</div>;
}

function Piece({ w }: { w: Item }) {
  return (
    <section id={w.id} className="piece" data-at={w.id} style={{ "--wide": w.wide } as CSSProperties}>
      {/* Two of the logos already say the name, so there the machine is the headline */}
      <h2 className={w.id === "sloosh" || w.id === "cisco" ? "sr" : "name"}>{w.name}</h2>
      <Machine name={w.machine} label={`${w.name}. ${w.how}`} />
      <div className="words">
        <p className="role">{w.role}, {w.when.replace(/^B/, "b")}</p>
        <p>{w.text}</p>
        <p className="how">{w.how}</p>
        {w.link && <a className="go" href={w.link.href}>{w.link.label}</a>}
      </div>
    </section>
  );
}
