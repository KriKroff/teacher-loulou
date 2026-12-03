import { DiagramFrame } from "../Diagrams";
import { ConnectedDiagram, DiagramNode } from "./ConnectedDiagram";
import { Frise } from "./Frise";

// ── Histoire 3e — Civils et militaires dans la Première Guerre mondiale ──────
// HTML-first diagrams: text is real HTML (keeps its size, wraps), lines are
// computed from the boxes' positions. Checked with `npm run check-diagrams`.

/* ── L'engrenage de l'été 1914 ────────────────────────────────────────────── */

const ENGRENAGE: { id: string; date: string; text: string }[] = [
  { id: "e1", date: "28 juin 1914", text: "Un étudiant serbe assassine l'archiduc François-Ferdinand, héritier de l'Autriche-Hongrie, à Sarajevo." },
  { id: "e2", date: "28 juillet", text: "L'Autriche-Hongrie déclare la guerre à la Serbie." },
  { id: "e3", date: "30 juillet", text: "La Russie, alliée de la Serbie, mobilise son armée." },
  { id: "e4", date: "1er août", text: "L'Allemagne, alliée de l'Autriche-Hongrie, déclare la guerre à la Russie." },
  { id: "e5", date: "3 août", text: "L'Allemagne déclare la guerre à la France, alliée de la Russie." },
  { id: "e6", date: "4 août", text: "Le Royaume-Uni, allié de la France, déclare la guerre à l'Allemagne." },
];

/** One column, top → bottom: each step causes the next (jeu des alliances). */
export function Engrenage1914Diagram() {
  return (
    <DiagramFrame
      title="L'engrenage de l'été 1914"
      caption="Le jeu des alliances transforme un conflit local (Autriche-Hongrie contre Serbie) en guerre européenne en 5 semaines."
    >
      <ConnectedDiagram
        edges={ENGRENAGE.slice(1).map((e, i) => ({ from: ENGRENAGE[i].id, to: e.id, route: "straight" as const, color: "#B91C1C" }))}
        ariaLabel={ENGRENAGE.map((e) => `${e.date} : ${e.text}`).join(" ")}
      >
        <div className="mx-auto flex max-w-md flex-col gap-6 py-1">
          {ENGRENAGE.map((e, i) => (
            <DiagramNode
              key={e.id}
              id={e.id}
              className={`rounded-xl border-2 px-3 py-2 ${
                i === 0 ? "border-red-600 bg-red-50" : i === ENGRENAGE.length - 1 ? "border-stone-600 bg-stone-100" : "border-warm-300 bg-white"
              }`}
            >
              <p className="text-sm font-extrabold text-red-700">{e.date}</p>
              <p className="text-sm leading-snug text-warm-900">{e.text}</p>
            </DiagramNode>
          ))}
        </div>
      </ConnectedDiagram>
    </DiagramFrame>
  );
}

/* ── Guerre totale = 4 mobilisations ──────────────────────────────────────── */

const MOBILISATIONS: { id: string; name: string; text: string }[] = [
  { id: "eco", name: "Économique", text: "Les usines se reconvertissent dans l'armement (obus, canons)." },
  { id: "hum", name: "Humaine", text: "Les hommes au front ; les femmes aux champs et à l'usine (munitionnettes)." },
  { id: "fin", name: "Financière", text: "Hausse des impôts, emprunts auprès de la population et des banques américaines." },
  { id: "mor", name: "Des esprits", text: "Propagande (affiches, journaux, école) et censure." },
];

export function GuerreTotaleDiagram() {
  return (
    <DiagramFrame
      title="Une guerre totale : tout le pays est mobilisé"
      caption="Guerre totale : guerre où tous les moyens (humains, économiques, financiers) sont mobilisés."
    >
      <ConnectedDiagram
        edges={MOBILISATIONS.map((m) => ({ from: "total", to: m.id, color: "#1D4ED8" }))}
        ariaLabel={`Guerre totale : ${MOBILISATIONS.map((m) => `mobilisation ${m.name.toLowerCase()} : ${m.text}`).join(" ")}`}
      >
        <DiagramNode id="total" className="mx-auto mb-9 max-w-xs rounded-xl border-2 border-blue-600 bg-blue-50 px-3 py-2 text-center">
          <p className="text-base font-extrabold text-blue-900">GUERRE TOTALE</p>
          <p className="text-[0.8125rem] leading-snug text-blue-900">l&apos;arrière travaille pour le front</p>
        </DiagramNode>
        <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:grid-cols-4 sm:gap-x-3">
          {MOBILISATIONS.map((m) => (
            <DiagramNode key={m.id} id={m.id} className="rounded-xl border-2 border-blue-300 bg-white px-2 py-2 text-center">
              <p className="text-sm font-extrabold leading-tight text-blue-800">{m.name}</p>
              <p className="mt-1 text-[0.8125rem] leading-snug text-warm-900">{m.text}</p>
            </DiagramNode>
          ))}
        </div>
      </ConnectedDiagram>
    </DiagramFrame>
  );
}

/* ── Frise 1914-1919 + les 3 phases ───────────────────────────────────────── */

function Phases() {
  return (
    <div className="mt-3" aria-label="Les trois phases : guerre de mouvement (août-octobre 1914), guerre de position (novembre 1914 - mars 1918), guerre de mouvement (mars-novembre 1918)">
      <div className="flex gap-1 text-center text-[0.8125rem] font-bold text-white">
        <div className="flex-1 rounded-lg bg-emerald-700 px-1 py-2">Mouvement</div>
        <div className="flex-[1.8] rounded-lg bg-amber-800 px-1 py-2">Position (tranchées)</div>
        <div className="flex-1 rounded-lg bg-emerald-700 px-1 py-2">Mouvement</div>
      </div>
      <div className="mt-1 flex gap-1 text-center text-xs leading-tight text-warm-600">
        <div className="flex-1">août-oct. 1914</div>
        <div className="flex-[1.8]">nov. 1914 - mars 1918</div>
        <div className="flex-1">mars-nov. 1918</div>
      </div>
    </div>
  );
}

export function Frise1914Diagram() {
  return (
    <DiagramFrame title="La frise de la Première Guerre mondiale" caption="Les 3 phases ne sont pas à l'échelle : la guerre de position dure plus de 3 ans.">
      <Frise
        start={1914}
        end={1920}
        step={1}
        majorStep={1}
        events={[
          { year: 1914.49, date: "28 juin 1914", label: "Attentat de Sarajevo", kind: "neutre" },
          { year: 1914.6, date: "3 août 1914", label: "L'Allemagne déclare la guerre à la France", kind: "neutre" },
          { year: 1915.5, date: "1915-1916", label: "Génocide des Arméniens", kind: "neutre" },
          { year: 1916.3, date: "Févr.-déc. 1916", label: "Bataille de Verdun", kind: "neutre" },
          { year: 1917.15, date: "Févr. 1917", label: "Chute du tsar", kind: "neutre" },
          { year: 1917.27, date: "Avril 1917", label: "Entrée en guerre des États-Unis", kind: "neutre" },
          { year: 1917.8, date: "Oct. 1917", label: "Révolution bolchevique", kind: "neutre" },
          { year: 1918.86, date: "11 nov. 1918", label: "Armistice", kind: "neutre" },
          { year: 1919.49, date: "28 juin 1919", label: "Traité de Versailles", kind: "neutre" },
        ]}
      />
      <Phases />
    </DiagramFrame>
  );
}

/* ── Carte mentale du chapitre ────────────────────────────────────────────── */

const BRANCHES: { id: string; title: string; color: string; items: string[] }[] = [
  {
    id: "mil",
    title: "Guerre totale pour les militaires",
    color: "border-amber-700 bg-amber-50 text-amber-900",
    items: ["4 ans, plusieurs fronts", "Tranchées = guerre de position", "Boue, rats, poux, obus", "Violence de masse : obus, mitrailleuses, gaz", "Verdun 1916 : 300 000 morts", "Mutineries de 1917", "≈ 10 millions de soldats morts"],
  },
  {
    id: "civ",
    title: "Les civils bouleversés",
    color: "border-blue-700 bg-blue-50 text-blue-900",
    items: ["Mobilisation de l'arrière : femmes, usines, emprunts", "Propagande et censure", "Pénuries, bombardements, occupation", "Génocide des Arméniens", "Révolutions russes et allemande"],
  },
  {
    id: "eur",
    title: "Fin de la guerre = Europe recomposée",
    color: "border-emerald-700 bg-emerald-50 text-emerald-900",
    items: ["Armistice du 11 nov. 1918", "Traité de Versailles 1919", "Allemagne punie : territoires, armée, réparations", "4 empires disparaissent", "Nouveaux États, SDN"],
  },
];

function BrancheCard({ b }: { b: (typeof BRANCHES)[number] }) {
  return (
    <>
      <p className="text-sm font-extrabold leading-tight">{b.title}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[0.8125rem] leading-snug text-warm-900">
        {b.items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </>
  );
}

const CORE_LABEL = "1914-1918 : une guerre totale";

export function CarteMentale1gmDiagram() {
  return (
    <DiagramFrame title="La carte mentale du chapitre" caption="Sur le modèle de la fiche de synthèse de ton professeur.">
      {/* Phones: one column, short connectors between the cards (no line over the text). */}
      <div className="sm:hidden">
        <div className="mx-auto max-w-xs rounded-full bg-warm-800 px-4 py-2 text-center">
          <p className="text-base font-extrabold text-white">{CORE_LABEL}</p>
        </div>
        {BRANCHES.map((b) => (
          <div key={b.id}>
            <div className="mx-auto h-5 w-0.5 bg-stone-500" aria-hidden />
            <div className={`rounded-xl border-2 px-3 py-2 ${b.color}`}>
              <BrancheCard b={b} />
            </div>
          </div>
        ))}
      </div>
      {/* From sm: the centre with three branches. */}
      <div className="hidden sm:block">
        <ConnectedDiagram
          edges={BRANCHES.map((b) => ({ from: "core", to: b.id, color: "#57534E" }))}
          ariaLabel={`${CORE_LABEL}. ${BRANCHES.map((b) => `${b.title} : ${b.items.join(", ")}`).join(". ")}.`}
        >
          <DiagramNode id="core" className="mx-auto mb-8 max-w-xs rounded-full bg-warm-800 px-4 py-2 text-center">
            <p className="text-base font-extrabold text-white">{CORE_LABEL}</p>
          </DiagramNode>
          <div className="grid grid-cols-3 gap-3">
            {BRANCHES.map((b) => (
              <DiagramNode key={b.id} id={b.id} className={`rounded-xl border-2 px-3 py-2 ${b.color}`}>
                <BrancheCard b={b} />
              </DiagramNode>
            ))}
          </div>
        </ConnectedDiagram>
      </div>
    </DiagramFrame>
  );
}

/* ── Méthode : analyser un document en 4 gestes ───────────────────────────── */

const GESTES: { name: string; text: string }[] = [
  { name: "Lire la consigne", text: "Lire toutes les questions d'abord et repérer le verbe : relever, décrire, expliquer…" },
  { name: "Présenter", text: "Nature, auteur, date, sujet du document." },
  { name: "Citer", text: "Recopier les mots exacts du document « entre guillemets »." },
  { name: "Expliquer avec le cours", text: "Seulement si la consigne le demande (expliquer, justifier, montrer) : une date, un mot, un exemple." },
];

export function MethodeDocumentDiagram() {
  return (
    <DiagramFrame title="Analyser un document : 4 gestes" caption="Le verbe de la consigne dit jusqu'où aller : relever s'arrête au geste 3.">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="Les 4 gestes de l'analyse de document">
        {GESTES.map((g, i) => (
          <li key={g.name} className="flex gap-2 rounded-xl border-2 border-blue-300 bg-white px-3 py-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-700 text-sm font-extrabold text-white" aria-hidden>
              {i + 1}
            </span>
            <span>
              <span className="block text-sm font-extrabold text-blue-900">{g.name}</span>
              <span className="block text-[0.8125rem] leading-snug text-warm-900">{g.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </DiagramFrame>
  );
}
