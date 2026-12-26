import { about } from "@/content/site";
import { asset } from "@/lib/asset";
import { Cursors } from "./cursors/Cursors";

export function About() {
  return (
    <section id="about" className="about">
      <div className="photo">
        <img src={asset("/me/ajay.webp")} width={1080} height={1253} loading="lazy" alt="Ajay smiling, in a black T-shirt with keyboard keys printed on it" />
        <Cursors only={1} className="poke" />
      </div>
      <div>
        <h2 className="big">{about.title}</h2>
        {about.text.map((t) => <p key={t}>{t}</p>)}
      </div>
    </section>
  );
}
