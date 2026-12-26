import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Days } from "@/components/Days";
import { Desk } from "@/components/Desk";
import { Drift } from "@/components/Drift";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Pattern } from "@/components/Pattern";
import { Posts } from "@/components/Posts";
import { Startups } from "@/components/Startups";
import { Toys } from "@/components/Toys";
import { Work } from "@/components/Work";

export default function Page() {
  return (
    <>
      <Drift />
      <Header />
      <main id="top">
        <Hero />
        <Toys />
        <Work />
        <Pattern />
        <Posts />
        <Startups />
        <Days />
        <About />
        <Desk />
        <Contact />
      </main>
    </>
  );
}
