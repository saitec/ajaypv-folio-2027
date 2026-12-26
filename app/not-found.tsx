import { Machine } from "@/components/Machine";
import { lost } from "@/content/site";
import { asset } from "@/lib/asset";

export default function NotFound() {
  return (
    <main className="lost">
      <h1 className="name">{lost.title}</h1>
      <Machine name="polygon" label="Roll the balls about" />
      <p>{lost.text}</p>
      <a href={asset("/")}>{lost.back}</a>
    </main>
  );
}
