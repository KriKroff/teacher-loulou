import path from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  output: "export",
  // basePath will be set to "/teacher-loulou" for GitHub Pages in CI
  // Locally, we don't need it
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: {
    unoptimized: true, // Required for static export
  },
  turbopack: {
    // Default list + .mdx, so lib/load-fiche.ts finds fiche.mdx or fiche.tsx
    resolveExtensions: [".tsx", ".ts", ".jsx", ".js", ".mjs", ".json", ".mdx"],
  },
};

// Fiches (fiche.mdx) are compiled like any other component: imports and {…} props work.
// Turbopack needs plugins given by name or path, not as functions.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm", "remark-math"],
    rehypePlugins: ["rehype-katex", path.join(process.cwd(), "src/lib/rehype-syllabify.mjs")],
  },
});

export default withMDX(nextConfig);
