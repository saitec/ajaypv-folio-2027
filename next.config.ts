import type { NextConfig } from "next";

// NEXT_PUBLIC_BASE: "" on ajaypv.com, "/repo-name" on GitHub Pages.
const base = process.env.NEXT_PUBLIC_BASE ?? "";
export default {
  output: "export",
  basePath: base.startsWith("/") ? base : "",
  images: { unoptimized: true },
  devIndicators: false,
} satisfies NextConfig;
