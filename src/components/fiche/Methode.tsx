import { COLOR_CLASSES, type FicheColor } from "./colors";

/**
 * Side-by-side method cards for MDX fiches (« lequel j'utilise ? »).
 *
 *   <ChoixMethode>
 *   <Carte color="orange" titre="Le théorème → calculer une longueur">
 *
 *   - On **sait** que le triangle est rectangle.
 *
 *   </Carte>
 *   <Carte titre="La réciproque → prouver qu'il est rectangle">…</Carte>
 *   </ChoixMethode>
 *
 * One column on phones, two from `sm`. The first list of each card is shown as a
 * check-list (☐ boxes) — it is the "when do I use it" list the student ticks mentally.
 * Leave blank lines around the markdown inside a card.
 */
export function ChoixMethode({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-4 grid gap-3 sm:grid-cols-2">
      {children}
    </div>
  );
}

export function Carte({
  titre,
  color = "blue",
  children,
}: {
  titre: string;
  color?: FicheColor;
  children: React.ReactNode;
}) {
  const c = COLOR_CLASSES[color];
  return (
    <div
      className={`min-w-0 rounded-xl border border-warm-200 border-t-4 bg-white px-3 py-2 sm:px-4 ${c.border}
        [&>ul:first-of-type]:ml-0 [&>ul:first-of-type]:list-none
        [&>ul:first-of-type>li]:relative [&>ul:first-of-type>li]:pl-7
        [&>ul:first-of-type>li]:before:absolute [&>ul:first-of-type>li]:before:left-0 [&>ul:first-of-type>li]:before:content-['☐']`}
    >
      <h4 className={`mt-1 mb-1 font-bold ${c.text}`}>{titre}</h4>
      {children}
    </div>
  );
}

/** A worked answer written as on the copy (tinted box inside a card or alone). */
export function Redaction({ titre = "Exemple rédigé", children }: { titre?: string; children: React.ReactNode }) {
  return (
    <div className="my-3 rounded-lg bg-warm-50 px-3 py-2 text-warm-800 ring-1 ring-warm-200 [&>p]:my-1.5">
      <p className="text-xs font-bold uppercase tracking-wider text-warm-600">✍️ {titre}</p>
      {children}
    </div>
  );
}

/**
 * Step-by-step equation solving: each line, with the operation done « des deux côtés »
 * written under it (always at the same place, phone or computer).
 *
 *   <Etapes>
 *   <Etape op="on enlève 1 des deux côtés">$2x + 1 = 7$</Etape>
 *   <Etape>$2x = 6$</Etape>
 *   </Etapes>
 */
export function Etapes({ children }: { children: React.ReactNode }) {
  return <div className="my-3 space-y-1.5 rounded-lg bg-cyan-50/60 px-3 py-2 ring-1 ring-cyan-200">{children}</div>;
}

export function Etape({ op, children }: { op?: string; children: React.ReactNode }) {
  return (
    <div className="[&>p]:my-0">
      <div className="min-w-0 text-lg text-warm-900 [&>p]:my-0">{children}</div>
      {op && <p className="my-0 text-sm font-semibold text-cyan-800">↓ {op}</p>}
    </div>
  );
}
