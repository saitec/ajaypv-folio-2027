"use client";

import { useState } from "react";
import { startups } from "@/content/site";
import { Cursors } from "./cursors/Cursors";

export function Startups() {
  const [beat, setBeat] = useState(0);
  const look = () => setBeat((b) => b + 1);
  return (
    <section className="odd">
      <h2 className="big">{startups.title}</h2>
      <Cursors only={3} play={beat} className="lens" />
      <div className="list">
        <p>{startups.text}</p>
        <ul>
          {startups.list.map((s) => (
            <li key={s.name}><a href={s.href} onPointerEnter={look} onFocus={look}><strong>{s.name}</strong> {s.what}</a></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
