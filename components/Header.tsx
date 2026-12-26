"use client";

import { useEffect, useState } from "react";
import { play } from "tonette";
import { setTheme, useTheme } from "@/lib/theme";
import { Machine } from "./Machine";
import { SoundSwitch } from "./Sound";

export function Header() {
  const theme = useTheme();
  const [away, setAway] = useState(false), [low, setLow] = useState(false);

  useEffect(() => { // out of the way going down, back when you scroll up
    let last = scrollY;
    const on = () => { const y = scrollY; setLow(y > 40); if (Math.abs(y - last) > 6) { setAway(y > last && y > 200); last = y; } };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  /** The new theme spreads out from the switch. */
  const swap = ({ x, y }: { x: number; y: number }) => {
    const next = theme === "dark" ? "light" : "dark", click = () => play("toggle", next === "light" ? { transpose: -5 } : {});
    // browsers allow no sound until a finger has let go, so the very first tap waits for that
    if (navigator.userActivation?.isActive === false) addEventListener("pointerup", click, { once: true, capture: true }); else click();
    const go = document.startViewTransition;
    if (!go || matchMedia("(prefers-reduced-motion: reduce)").matches) return setTheme(next);
    go.call(document, () => setTheme(next)).ready.then(() => {
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
      );
    }, () => {});
  };

  return (
    <>
    <header className="top" data-away={away} data-low={low}>
      <a href="#top" className="me">Ajay PV</a>
      <nav aria-label="Main">
        <a href="#work">Work</a>
        <a href="#posts">Posts</a>
        <a href="#about">About</a>
        <a href="#contact">Say hi</a>
      </nav>
      <SoundSwitch />
    </header>
    <Machine name="toggle" eager on={theme === "dark"} onPress={swap} label="Dark mode" className={`switch ${away ? "away" : ""}`} />
    </>
  );
}
