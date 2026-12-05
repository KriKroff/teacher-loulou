import { DiagramFrame } from "../Diagrams";
import { ConnectedDiagram, DiagramNode } from "./ConnectedDiagram";

// ── Géographie 3e — Les aires urbaines (Thème 1) ─────────────────────────────
// HTML-first diagrams: text is real HTML (keeps its size, wraps), shapes are CSS.

/* ── L'aire urbaine en cercles ────────────────────────────────────────────── */

const RINGS = [
  { n: "4", name: "Espace rural", text: "Les campagnes hors de l'influence de la ville.", color: "#E7E0D2", ink: "#57534e" },
  { n: "3", name: "Couronne périurbaine", text: "Villages et pavillons : les habitants vont travailler dans le pôle.", color: "#F8D9A8", ink: "#92400e" },
  { n: "2", name: "Banlieue", text: "Les communes urbaines collées à la ville-centre.", color: "#F3A06A", ink: "#9a3412" },
  { n: "1", name: "Ville-centre", text: "La commune principale, la plus dense.", color: "#D9534F", ink: "#991b1b" },
];

/** Concentric circles (numbers only on the drawing) + an HTML legend that says what each ring is. */
export function AireUrbaineDiagram() {
  return (
    <DiagramFrame
      title="Le modèle de l'aire urbaine"
      caption="Les flèches : chaque jour, les habitants de la couronne et de la banlieue vont travailler dans le pôle (mobilités pendulaires)."
    >
      <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <div
          className="relative mx-auto aspect-square w-full max-w-[15rem]"
          role="img"
          aria-label="Quatre cercles emboîtés : au centre la ville-centre (1), puis la banlieue (2), la couronne périurbaine (3) et l'espace rural (4)."
        >
          {RINGS.map((r, i) => (
            <div
              key={r.n}
              className="absolute flex justify-center rounded-full"
              style={{ inset: `${[0, 12, 24, 36][i]}%`, background: r.color, alignItems: i === 3 ? "center" : "flex-start" }}
            >
              <span
                className="mt-[3%] flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm font-extrabold shadow"
                style={{ color: r.ink, marginTop: i === 3 ? 0 : undefined }}
              >
                {r.n}
              </span>
            </div>
          ))}
          {/* commuting arrows from the couronne towards the centre */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
            <defs>
              <marker id="aire-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="#1e3a8a" />
              </marker>
            </defs>
            {[
              [20, 72, 37, 61],
              [80, 72, 63, 61],
              [16, 40, 34, 45],
              [84, 40, 66, 45],
            ].map(([x1, y1, x2, y2], k) => (
              <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e3a8a" strokeWidth="1.4" markerEnd="url(#aire-arrow)" />
            ))}
          </svg>
        </div>

        <div className="space-y-2 text-[15px] leading-snug">
          {[...RINGS].reverse().map((r) => (
            <p key={r.n} className="flex items-start gap-2">
              <span
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white"
                style={{ background: r.n === "4" ? "#78716c" : r.ink }}
              >
                {r.n}
              </span>
              <span>
                <b>{r.name}</b> : {r.text}
              </span>
            </p>
          ))}
          <div className="rounded-xl border-2 border-blue-300 bg-blue-50 px-3 py-2">
            <p>
              <b>1 + 2</b> = le <b>pôle urbain</b>
            </p>
            <p>
              <b>1 + 2 + 3</b> = l&apos;<b>aire urbaine</b> (avant 2020) ou l&apos;<b>aire d&apos;attraction</b> (depuis 2020)
            </p>
          </div>
        </div>
      </div>
    </DiagramFrame>
  );
}

/* ── L'étalement urbain : causes → conséquences ───────────────────────────── */

const ETALEMENT = [
  { id: "et1", tag: "Pourquoi ?", text: "Les familles veulent une maison avec jardin, moins chère qu'en ville. La voiture permet d'habiter loin.", cls: "border-blue-400 bg-blue-50", tagCls: "text-blue-800" },
  { id: "et2", tag: "Ce qui se passe", text: "La ville s'étale sur la campagne : lotissements de pavillons le long des routes (périurbanisation).", cls: "border-orange-400 bg-orange-50", tagCls: "text-orange-800" },
  { id: "et3", tag: "Tous les jours", text: "Allers-retours en voiture entre la couronne et le pôle (mobilités pendulaires).", cls: "border-amber-400 bg-amber-50", tagCls: "text-amber-900" },
  { id: "et4", tag: "Conséquences", text: "Embouteillages, temps perdu, pollution · terres agricoles et espaces naturels grignotés (mitage) → mauvais pour le développement durable.", cls: "border-red-400 bg-red-50", tagCls: "text-red-800" },
];

/** One column, top → bottom: cause → process → daily life → consequences. */
export function EtalementUrbainDiagram() {
  return (
    <DiagramFrame title="L'étalement urbain, de la cause aux conséquences">
      <ConnectedDiagram
        edges={ETALEMENT.slice(1).map((e, i) => ({ from: ETALEMENT[i].id, to: e.id, route: "straight" as const, color: "#9a3412" }))}
        ariaLabel={ETALEMENT.map((e) => `${e.tag} ${e.text}`).join(" ")}
      >
        <div className="mx-auto flex max-w-md flex-col gap-6 py-1">
          {ETALEMENT.map((e) => (
            <DiagramNode key={e.id} id={e.id} className={`rounded-xl border-2 px-3 py-2 ${e.cls}`}>
              <p className={`text-sm font-extrabold ${e.tagCls}`}>{e.tag}</p>
              <p className="text-[15px] leading-snug text-warm-900">{e.text}</p>
            </DiagramNode>
          ))}
        </div>
      </ConnectedDiagram>
    </DiagramFrame>
  );
}
