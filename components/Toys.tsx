import { cursors } from "@/content/site";
import { Cursors } from "./cursors/Cursors";

export function Toys() {
  return (
    <section className="toys">
      <h2 className="big">{cursors.before}</h2>
      <p className="small">{cursors.note}</p>
      <Cursors className="grid6" />
      <p className="big after">{cursors.after}</p>
    </section>
  );
}
