"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "tonette";
import { hero, work } from "@/content/site";
import { useTheme } from "@/lib/theme";
import { Machine, type MachineHandle } from "./Machine";

const KEYS = [["a1", "A"], ["j", "J"], ["a2", "A"], ["y", "Y"]] as const;

export function Hero() {
  const keys = useRef<(MachineHandle | null)[]>([]), at = useRef(0), busy = useRef(false);
  const [typed, setTyped] = useState(false);

  /** Keys count in order, from the mouse or the keyboard. Get to the end and it waves back. */
  const hit = (i: number) => {
    at.current = i === at.current ? at.current + 1 : i === 0 ? 1 : 0;
    if (at.current < 4 || busy.current) return;
    at.current = 0; busy.current = true;
    setTyped(true);
    setTimeout(() => play("unlock"), 320);
    KEYS.forEach((_, k) => setTimeout(() => keys.current[k]?.tap(), 320 + k * 95));
    setTimeout(() => { busy.current = false; }, 900);
  };

  /** Lights off: the keys light up one after the other. */
  const theme = useTheme(), before = useRef(theme);
  useEffect(() => {
    if (theme === before.current) return;
    before.current = theme;
    if (theme !== "dark" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ts = KEYS.map((_, k) => setTimeout(() => keys.current[k]?.tap(), 620 + k * 170));
    return () => ts.forEach(clearTimeout);
  }, [theme]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const c = e.key.toUpperCase();
      const i = KEYS[at.current]?.[1] === c ? at.current : KEYS.findIndex((k) => k[1] === c);
      if (i < 0) return;
      keys.current[i]?.tap(); play(KEYS[i][0]);
      hit(i);
    };
    addEventListener("keydown", down);
    return () => removeEventListener("keydown", down);
  }, []);

  return (
    <section className="hero">
      <div className="who">
        <h1>{hero.name}</h1>
        <p>{hero.line}</p>
        <p>{hero.now} <a href="#shopos">ShopOS</a> and <a href="#sloosh">Sloosh</a>.</p>
        <p className="hint" aria-live="polite">{typed ? hero.typed : hero.hint}</p>
      </div>
      <ul className="icons">
        {work.map((w) => (
          <li key={w.id} data-for={w.id}><Machine name={w.machine} className="icon" eager label={`Play with ${w.name}`} /><a href={`#${w.id}`}>{w.name}</a></li>
        ))}
      </ul>
      <div className="keys" role="group" aria-label="Four keys that spell Ajay">
        {KEYS.map(([name, letter], i) => (
          <Machine key={name} ref={(h) => { keys.current[i] = h; }} name={name} eager label={`Press ${letter}`} onPress={() => hit(i)} />
        ))}
      </div>
    </section>
  );
}
