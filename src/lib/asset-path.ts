/**
 * Prepends the Next.js basePath (from NEXT_PUBLIC_BASE_PATH) to a public asset path.
 * Use this for raw <img> tags or any URL that isn't going through next/image or next/link,
 * as those components handle basePath automatically.
 *
 * @example assetPath('/images/svt/foo.jpg') => '/teacher-loulou/images/svt/foo.jpg' (prod)
 * @example assetPath('/images/svt/foo.jpg') => '/images/svt/foo.jpg' (dev)
 */
export function assetPath(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}

/**
 * URL of a standalone HTML page from /public (resource type "html").
 * Vercel strips the ".html" extension of every page of a static export
 * (pages/x/index.html is served at /pages/x/index), and GitHub Pages also
 * serves /pages/x/index from index.html — so in production we link without
 * the extension. The dev server serves public files as-is, so it keeps it.
 */
export function staticPageHref(htmlPath: string): string {
  const path = process.env.NODE_ENV === "development" ? htmlPath : htmlPath.replace(/\.html$/, "");
  return assetPath(path);
}
