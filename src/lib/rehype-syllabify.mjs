import Hypher from "hypher";
import frPatterns from "hyphenation.fr";
import { visit, SKIP } from "unist-util-visit";

// Plain JS on purpose: next.config.ts gives this file to the MDX loader by path.

const hyphenator = new Hypher(frPatterns);

/**
 * Splits a word into French syllables; punctuation stays on the first/last one.
 * @param {string} word
 * @returns {string[]}
 */
function syllabifyWord(word) {
  const match = word.match(/^([^a-zA-ZÀ-ÿ]*)([a-zA-ZÀ-ÿ'-]+)([^a-zA-ZÀ-ÿ]*)$/);
  if (!match) return [word];
  const [, prefix, core, suffix] = match;
  const syllables = hyphenator.hyphenate(core);
  if (syllables.length <= 1) return [word];
  return syllables.map((syl, i) => {
    if (i === 0) return prefix + syl;
    if (i === syllables.length - 1) return syl + suffix;
    return syl;
  });
}

/**
 * Wraps every syllable in a <span class="syllable-a|syllable-b"> alternation.
 * The actual color is applied via CSS rules guarded by
 * html[data-syllable-colors="true"] so the toggle stays reactive without
 * re-rendering the MDX tree.
 *
 * Skips nodes inside <code>, <pre>, <style> and KaTeX-rendered math
 * (.katex / .math classes), where syllabification would break the output.
 */
export default function rehypeSyllabify() {
  let parity = 0;
  const SKIP_TAGS = new Set(["code", "pre", "style", "script"]);
  const skipByClass = (el) => {
    const cls = el.properties?.className;
    if (!cls) return false;
    const classList = Array.isArray(cls) ? cls : [cls];
    return classList.some((c) => {
      const s = String(c);
      return s === "katex" || s === "math" || s.startsWith("katex");
    });
  };

  const isSyllableSpan = (el) => {
    if (el.tagName !== "span") return false;
    const cls = el.properties?.className;
    if (!cls) return false;
    const classList = Array.isArray(cls) ? cls : [cls];
    return classList.some((c) => {
      const s = String(c);
      return s === "syllable-a" || s === "syllable-b";
    });
  };

  return (tree) => {
    parity = 0;
    visit(tree, "element", (node) => {
      if (SKIP_TAGS.has(node.tagName)) return SKIP;
      if (skipByClass(node)) return SKIP;
      if (isSyllableSpan(node)) return SKIP;
      if (!node.children) return;

      const newChildren = [];
      for (const child of node.children) {
        if (child.type !== "text") {
          newChildren.push(child);
          continue;
        }
        const segments = child.value.split(/(\s+)/);
        for (const seg of segments) {
          if (seg.length === 0) continue;
          if (/^\s+$/.test(seg)) {
            newChildren.push({ type: "text", value: seg });
            continue;
          }
          const syllables = syllabifyWord(seg);
          if (syllables.length === 1) {
            const span = {
              type: "element",
              tagName: "span",
              properties: { className: [parity % 2 === 0 ? "syllable-a" : "syllable-b"] },
              children: [{ type: "text", value: seg }],
            };
            parity++;
            newChildren.push(span);
            continue;
          }
          for (const syl of syllables) {
            const span = {
              type: "element",
              tagName: "span",
              properties: { className: [parity % 2 === 0 ? "syllable-a" : "syllable-b"] },
              children: [{ type: "text", value: syl }],
            };
            parity++;
            newChildren.push(span);
          }
        }
      }
      node.children = newChildren;
    });
  };
}
