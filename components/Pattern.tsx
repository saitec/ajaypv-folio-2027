import { links, pattern, patternEnd } from "@/content/site";
import { Machine } from "./Machine";

export function Pattern() {
  return (
    <section className="pattern">
      <blockquote cite={links.linkedin}>
        <p>
          {pattern.map((b) => (
            <span key={b.m} className="was">
              <span>{b.text} </span>
              <Machine name={b.m} label={`Play with the small ${b.m} toy`} className="inline" />
            </span>
          ))}
        </p>
        <p className="turn">{patternEnd[0]}</p>
        <p>{patternEnd[1]}</p>
      </blockquote>
    </section>
  );
}
