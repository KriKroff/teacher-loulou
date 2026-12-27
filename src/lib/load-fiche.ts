import type { ComponentType } from "react";
import type { Resource } from "@/types";

/**
 * Loads the content of a fiche from its folder, found from its slug:
 *   src/data/resources/<level>/<subject>/fiches/<slug>/fiche.mdx   (text + components)
 *   src/data/resources/<level>/<subject>/fiches/<slug>/fiche.tsx   (full React)
 * No extension in the import: `turbopack.resolveExtensions` (next.config.ts) finds either one.
 */
export async function loadFiche({ level, subject, slug }: Resource): Promise<ComponentType> {
  const mod = await import(`@/data/resources/${level}/${subject}/fiches/${slug}/fiche`);
  return mod.default;
}
