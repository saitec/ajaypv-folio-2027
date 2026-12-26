import type { MachineName } from "@/lib/machines";

/** Every word on the site lives here. Change it here and nowhere else. */

export const site = {
  url: "https://ajaypv.com",
  title: "Ajay PV",
  description: "Ajay PV is the co-founder of ShopOS and Sloosh. Before that: Polygon, Flipkart Labs, Scapic, GridRaster and Cisco.",
};

export const links = {
  email: "ajay@shopos.ai",
  x: "https://x.com/ajaypv4",
  linkedin: "https://www.linkedin.com/in/ajaypv/",
  instagram: "https://www.instagram.com/ajaypv4/",
};

const post = (id: string) => `https://x.com/ajaypv4/status/${id}`;

export const hero = {
  line: "I build internet primitives that power commerce.",
  now: "Right now that's ShopOS and Sloosh.",
  hint: "Press the keys. Or type my name.",
  typed: "That's me. Hi.",
};

export const cursors = {
  before: "Every click was always a tiny machine.",
  note: "Go on, press one.",
  after: "So is every company I've worked on. Here are seven. They all work.",
};

export type Work = {
  id: string; machine: MachineName; name: string; when: string; role: string; text: string; how: string;
  /** How many letter-heights wide the name is, so it can fill the screen. */
  wide: number;
  link?: { href: string; label: string };
};

/** Newest first. */
export const work: Work[] = [
  {
    id: "sloosh", machine: "sloosh", name: "Sloosh", when: "2026 to now", role: "Co-founder",
    text: "An AI studio for video and images. You bring the idea. It gets you all the way to something you'd want to post.",
    how: "It's full. Give it a shake.",
    wide: 3.82, link: { href: "https://sloosh.ai", label: "Open Sloosh" },
  },
  {
    id: "shopos", machine: "shopos", name: "ShopOS", when: "2024 to now", role: "Co-founder",
    text: "The AI-native marketing agency for consumer brands. We started in 2024. A year later Binny Bansal's 3STATE Ventures put in $20M.",
    how: "Seven wires, one arrow. Press it and they all fire.",
    wide: 4.54, link: { href: "https://shopos.ai", label: "Open ShopOS" },
  },
  {
    id: "spuddish", machine: "spuddish", name: "Spuddish", when: "2024 to now", role: "Angel investor",
    text: "Making tech fun, by funding fun tech. This is where I back other people's odd ideas. Yes, it's a potato.",
    how: "Copper, zinc, potato. Press it and the bulb comes on.",
    wide: 5.19, link: { href: "https://spuddish.com", label: "Open Spuddish" },
  },
  {
    id: "polygon", machine: "polygon", name: "Polygon", when: "2023 to 2024", role: "SVP and head of Developer Studio",
    text: "So, zero-knowledge proofs. You prove you know the code to the lock, and you never say the code. That was two years of my life. By the way, we also ran a community grants program. 1 billion POL.",
    how: "The balls roll to wherever you point.",
    wide: 4.51, link: { href: "https://polygon.technology", label: "Open Polygon" },
  },
  {
    id: "flipkart", machine: "flipkart", name: "Flipkart", when: "2020 to 2023", role: "Head of Flipkart Labs",
    text: "3D and AR, inside a shopping app a lot of India already had open. Flipkart Camera went past a billion views in two years. Yes, billion.",
    how: "Press the bag. Fragile, probably.",
    wide: 4.27, link: { href: "https://www.flipkartlabs.com", label: "Open Flipkart Labs" },
  },
  {
    id: "scapic", machine: "scapic", name: "Scapic", when: "2017 to 2020", role: "Co-founder",
    text: "Make 3D and AR, write no code. We started in VR, moved to AR, then found the people who really needed it: shops. Flipkart bought the company. Before Scapic I was a founding engineer at GridRaster, streaming VR to phones.",
    how: "There's a magnet in the bottom half. Press the top one down.",
    wide: 3.88, link: { href: "https://www.linkedin.com/company/scapic", label: "See Scapic" },
  },
  {
    id: "cisco", machine: "cisco", name: "Cisco", when: "Before GridRaster", role: "Engineer, live video",
    text: "Live video. You cut it into tiny pieces and get every piece to every screen, in order, on time. I still think about it a lot.",
    how: "Run your finger across. It's live.",
    wide: 3.18,
  },
];

/** His own line, split so the machines can sit inside it. */
export const pattern: { m: MachineName; text: string }[] = [
  { m: "cisco", text: "HLS livestreaming at Cisco," },
  { m: "scapic", text: "GLTF 3D at Scapic," },
  { m: "polygon", text: "zk provers at Polygon." },
];
export const patternEnd = ["There's a pattern here.", "Every fast primitive on the internet gains momentum when it enables commerce."];

/** Real posts, word for word. Never edit one: link a different post instead. */
export const posts = [
  { text: "Hired her for growth. Didn't realise she meant our GPU bill 🙈", href: post("2128554496225939831") },
  { text: "I think a lot of us have found a very productive way to procrastinate.", href: post("2133187165073076428") },
  { text: "What happens when you give all of them enough tokens?", href: post("2134959569981841500"), set: "On people with great taste who never had the skills to build:" },
  { text: "1,000s of tutorials teach you to make AI influencers. No one teaches you to make them look real.", href: post("2116148087811199392") },
  { text: "We spend a lot of time understanding why people buy what they buy.", href: post("2134276970603241724") },
];

export const startups = {
  title: "Wait, that's a business?",
  text: "I keep a list of weird startups and post about them. Every one of these is real.",
  list: [
    { name: "Reflect Orbital", what: "sells sunlight after sunset", href: post("2125908448785391892") },
    { name: "Until Labs", what: "wants to freeze people", href: post("2128470398056702060") },
    { name: "Savor", what: "makes butter out of CO₂", href: post("2131698872086913395") },
    { name: "ARC Katena", what: "runs robot boxing", href: post("2133917811689025934") },
  ],
};

export const about = {
  title: "Hi, I'm Ajay.",
  text: [
    "I'm a techie by heart. I like tech that's a bit early and products that people use. Getting those two to meet is pretty much my whole career.",
    "I went to engineering college in Mysore. These days I'm somewhere between Mysore, Bangalore and Dubai.",
  ],
};

export const weekend = {
  title: "Nobody asked me to do any of this.",
  hint: "Drag anything. It's your desk now.",
  builds: [
    { img: "/me/bermuda.webp", w: 675, h: 900, title: "The Bermuda Triangle, as a film made in pure code", href: post("2135717403472621708") },
    { img: "/me/india.webp", w: 506, h: 900, title: "India through the eyes of Claude", href: post("2135336179088413166") },
  ],
  quiz: { title: "How Boris are you?", text: "A quiz. You'll find out.", href: "https://how-boris-are-you.vercel.app/" },
  buffett: { title: "Buffett at your age", text: "What Warren was up to when he was as old as you.", href: post("2128108666528350466") },
  life: ["Girl dad", "English retriever", "Cooking", "Tennis", "Paddle", "Bio hacker"],
};

export const days = {
  number: 483,
  text: "From raising $20M to launching Sloosh. Millions of brand images and videos later, here's what we learned.",
  quote: ["the model was never the hard part.", "Getting it right the 10,000th time is"],
  href: post("2113289683970973840"),
};

export const contact = {
  title: "Say hi.",
  text: "Press Enter. My email lands on your clipboard.",
  done: "Copied. Now paste it somewhere nice.",
  failed: "Your browser said no. Here it is to copy by hand.",
};

/** The button that mutes the page. */
export const sound = "Sound";

/** The page for a wrong address. */
export const lost = { title: "404", text: "Nothing here. It must have rolled off somewhere.", back: "Back to the start" };
