"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "tonette";
import { contact, links } from "@/content/site";
import { Machine, type MachineHandle } from "./Machine";

export function Contact() {
  const root = useRef<HTMLElement>(null), key = useRef<MachineHandle>(null);
  const [said, setSaid] = useState(contact.text);
  const say = (worked: boolean) => { setSaid(worked ? contact.done : contact.failed); play(worked ? "copy" : "failure"); };
  const copy = () => navigator.clipboard?.writeText(links.email).then(() => say(true), () => say(false)) ?? say(false);

  useEffect(() => { // the real Enter key works too, once this is on screen and nothing else has focus
    const down = (e: KeyboardEvent) => {
      const b = root.current!.getBoundingClientRect();
      if (e.key !== "Enter" || e.repeat || document.activeElement !== document.body || b.top > innerHeight * 0.6 || b.bottom < 0) return;
      key.current?.tap(); copy();
    };
    addEventListener("keydown", down);
    return () => removeEventListener("keydown", down);
  }, []);

  return (
    <section id="contact" className="contact" ref={root}>
      <h2 className="name">{contact.title}</h2>
      <Machine ref={key} name="enter" label="Copy my email address" onPress={copy} />
      <div className="words">
        <p aria-live="polite">{said}</p>
        <a className="mail" href={`mailto:${links.email}`}>{links.email}</a>
        <p className="where"><a href={links.x}>X</a><a href={links.linkedin}>LinkedIn</a><a href={links.instagram}>Instagram</a></p>
      </div>
    </section>
  );
}
