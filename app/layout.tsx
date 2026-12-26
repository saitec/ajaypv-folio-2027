import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Sound } from "@/components/Sound";
import { site } from "@/content/site";
import { BASE } from "@/lib/asset";
import "./globals.css";

const face = localFont({ src: "./fonts/archivo.woff2", variable: "--face", weight: "400 900", display: "swap", declarations: [{ prop: "font-stretch", value: "100% 125%" }] });

// Before ajaypv.com moves, the share picture has to come from wherever the site is for now
const home = process.env.NEXT_PUBLIC_URL || site.url;

export const metadata: Metadata = {
  metadataBase: new URL(home),
  title: site.title,
  description: site.description,
  openGraph: { title: site.title, description: site.description, url: home, type: "website", images: [{ url: `${home}/og.jpg`, width: 1200, height: 630, alt: "Four see-through keyboard keys that spell Ajay" }] },
  twitter: { card: "summary_large_image", creator: "@ajaypv4", images: [`${home}/og.jpg`] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

/** The real mouse pointers are cut from the same photo as the big ones. Numbers are where the tip is. */
const tips = { arrow: "6 5", hand: "15 4", text: "20 20", zoom: "17 16", move: "20 20", wait: "20 20" };
const pointers = Object.entries(tips).map(([k, tip]) =>
  `--c-${k}:image-set(url("${BASE}/cur/${k}@1x.png") 1x,url("${BASE}/cur/${k}@2x.png") 2x) ${tip},${{ arrow: "default", hand: "pointer", text: "text", zoom: "zoom-in", move: "move", wait: "wait" }[k]}`).join(";");

// Runs before anything paints. Light unless this person picked dark last time.
const boot = `(()=>{const d=document.documentElement;let t;try{t=localStorage.getItem("theme")}catch{}d.dataset.theme=t||d.dataset.theme||"light"})()`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={face.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <style dangerouslySetInnerHTML={{ __html: `:root{${pointers}}` }} />
      </head>
      <body>{children}<Sound /></body>
    </html>
  );
}
