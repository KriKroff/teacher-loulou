"use client";

import { useState } from "react";
import { PasAPas, type EtapePas } from "@/components/fiche/PasAPas";
import { cn } from "@/lib/utils";

/** `copie` = the line the student writes on the paper at this step. */
interface Etape extends EtapePas {
  copie: string;
}

const CAS: { id: string; nom: string; enonce: string; etapes: Etape[] }[] = [
  {
    id: "hypotenuse",
    nom: "Le grand côté",
    enonce: "ABC est rectangle en A, AB = 5 cm et AC = 12 cm. Calcule BC.",
    etapes: [
      {
        titre: "Je justifie",
        texte: "Je dis **pourquoi** j'ai le droit d'utiliser le théorème : le triangle est rectangle.",
        copie: "Le triangle ABC est rectangle en A, donc d'après le théorème de Pythagore :",
      },
      {
        titre: "J'écris l'égalité",
        texte: "L'hypoténuse, en face de l'angle droit, est **seule** d'un côté du signe égal.",
        copie: "BC² = AB² + AC²",
      },
      {
        titre: "Je remplace",
        texte: "Je mets les longueurs, puis je calcule les **carrés** : 5² = 5 × 5.",
        voix: "Je mets les longueurs, puis je calcule les carrés : 5 au carré, c'est 5 fois 5.",
        copie: "BC² = 5² + 12² = 25 + 144 = 169",
      },
      {
        titre: "Je prends la racine carrée",
        texte: "169, c'est BC **au carré**. Pour trouver BC, je tape √169 à la calculatrice.",
        voix: "169, c'est B C au carré. Pour trouver B C, je tape racine carrée de 169 à la calculatrice.",
        copie: "BC = √169 = 13 cm",
      },
    ],
  },
  {
    id: "petit-cote",
    nom: "Un petit côté",
    enonce: "ABC est rectangle en A, BC = 10 cm et AB = 6 cm. Calcule AC.",
    etapes: [
      {
        titre: "Je justifie",
        texte: "Toujours la même phrase : le triangle est rectangle.",
        copie: "Le triangle ABC est rectangle en A, donc d'après le théorème de Pythagore :",
      },
      {
        titre: "J'écris l'égalité",
        texte: "Elle ne change pas : l'hypoténuse BC reste **seule** d'un côté.",
        copie: "BC² = AB² + AC²",
      },
      {
        titre: "Je remplace",
        texte: "Je connais BC et AB. AC² reste **inconnu**.",
        voix: "Je connais B C et A B. A C au carré reste inconnu.",
        copie: "10² = 6² + AC², donc 100 = 36 + AC²",
      },
      {
        titre: "Je soustrais",
        texte: "Pour trouver un **petit** côté, je fais une **soustraction**.",
        copie: "AC² = 100 − 36 = 64",
      },
      {
        titre: "Je prends la racine carrée",
        texte: "Je vérifie : 8 est plus petit que l'hypoténuse 10. C'est **logique**.",
        copie: "AC = √64 = 8 cm",
      },
    ],
  },
];

export function RedactionGuidee() {
  const [cas, setCas] = useState(CAS[0]);
  return (
    <div>
      <div role="group" aria-label="Quel côté je cherche ?" className="mt-4 grid grid-cols-2 gap-2">
        {CAS.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === cas.id}
            onClick={() => setCas(c)}
            className={cn(
              "rounded-xl border-2 px-3 py-3 font-bold transition-colors",
              c.id === cas.id ? "border-blue-700 bg-blue-700 text-white" : "border-blue-200 bg-white text-blue-800"
            )}
          >
            {c.nom}
          </button>
        ))}
      </div>
      {/* key: start again at step 1 when the case changes */}
      <PasAPas key={cas.id} etapes={cas.etapes} color="blue">
        {(_, index) => (
          <div className="rounded-xl bg-white p-3 ring-1 ring-warm-200 sm:p-4">
            <p className="text-sm text-warm-700">{cas.enonce}</p>
            <p className="mt-3 text-xs font-bold uppercase tracking-wider text-warm-600">✍️ Sur ta copie</p>
            <ol className="mt-1 space-y-2">
              {cas.etapes.map((e, i) => (
                <li
                  key={i}
                  aria-hidden={i > index}
                  className={cn(
                    "rounded-lg px-2 py-1 text-warm-900 transition-all duration-500",
                    i > 0 && "font-bold",
                    i === index && "bg-amber-100",
                    i > index && "opacity-0"
                  )}
                >
                  {e.copie}
                </li>
              ))}
            </ol>
          </div>
        )}
      </PasAPas>
    </div>
  );
}
