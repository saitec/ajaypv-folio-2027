import { days } from "@/content/site";
import { Cursors } from "./cursors/Cursors";

export function Days() {
  return (
    <section className="days">
      <h2><span className="count">{days.number}</span> <span className="unit">days.</span></h2>
      <Cursors only={5} className="sandglass" />
      <div className="words">
        <p>{days.text}</p>
        <blockquote cite={days.href}><p>{days.quote[0]}</p><p>{days.quote[1]}</p></blockquote>
        <a className="go" href={days.href}>Read the post</a>
      </div>
    </section>
  );
}
