import fs from "node:fs";
import path from "node:path";
import { compile } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { visit } from "unist-util-visit";

interface JsxNode {
  type: string;
  name?: string | null;
  url?: string;
  position?: { start: { line: number } };
  attributes?: { type: string; name?: string; value?: unknown }[];
  data?: { estree?: { body: { type: string; specifiers?: { local: { name: string } }[] }[] } };
}

export interface FicheVocabulary {
  /** Components available without import in every fiche.mdx */
  components: string[];
  colors: string[];
}

/**
 * Checks what neither the MDX compiler nor TypeScript reports with a useful message:
 * unknown components, unknown colours, missing images/videos, broken anchors of the summary.
 * Returns one "line N: …" message per problem.
 */
export async function checkFicheMdx(file: string, { components, colors }: FicheVocabulary): Promise<string[]> {
  const problems: string[] = [];
  const known = new Set(components);
  const ids = new Set<string>();
  const anchors: { id: string; line: number }[] = [];

  const inspect = () => (tree: Parameters<typeof visit>[0]) => {
    visit(tree, (n) => {
      const node = n as unknown as JsxNode;
      const line = node.position?.start.line ?? 0;
      if (node.type === "mdxjsEsm") {
        for (const s of node.data?.estree?.body ?? []) for (const sp of s.specifiers ?? []) known.add(sp.local.name);
      }
      if (node.type === "link" && node.url?.startsWith("#")) anchors.push({ id: node.url.slice(1), line });
      if (node.type !== "mdxJsxFlowElement" && node.type !== "mdxJsxTextElement") return;

      const name = node.name ?? "";
      if (/^[A-Z]/.test(name) && !known.has(name.split(".")[0])) {
        problems.push(`line ${line}: <${name}> is unknown (not in components/fiche, not imported in the fiche)`);
      }
      for (const a of node.attributes ?? []) {
        if (typeof a.value !== "string") continue;
        if (a.name === "id") ids.add(a.value);
        if (a.name === "color" && !colors.includes(a.value)) {
          problems.push(`line ${line}: <${name} color="${a.value}"> — colours: ${colors.join(", ")}`);
        }
        if (a.name === "src" && a.value.startsWith("/") && !fs.existsSync(path.join(process.cwd(), "public", a.value))) {
          problems.push(`line ${line}: <${name}> file not found: public${a.value}`);
        }
      }
    });
  };

  try {
    await compile(fs.readFileSync(file, "utf-8"), { remarkPlugins: [remarkGfm, remarkMath, inspect] });
  } catch (e) {
    const err = e as { line?: number; reason?: string; message: string };
    return [`line ${err.line ?? "?"}: ${err.reason ?? err.message}`];
  }
  for (const a of anchors) if (!ids.has(a.id)) problems.push(`line ${a.line}: link #${a.id} has no <Section id="${a.id}">`);
  return problems;
}
