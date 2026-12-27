"use client";

import { useState, type ReactNode } from "react";
import { PasAPas, type EtapePas } from "@/components/fiche/PasAPas";
import { cn } from "@/lib/utils";

interface Etape extends EtapePas {
  petits?: boolean;
  grand?: boolean;
  somme?: boolean;
  libre?: boolean;
}

const ETAPES: Etape[] = [
  {
    titre: "Un triangle rectangle",
    texte: "L'angle droit est en rouge, au point A. Le côté **en face** est le plus long : c'est l'**hypoténuse** [BC].",
    voix: "L'angle droit est en rouge, au point A. Le côté en face est le plus long : c'est l'hypoténuse, B C.",
  },
  {
    titre: "Un carré sur chaque petit côté",
    texte: "AB mesure 3 cm, son carré a **9** cases. AC mesure 4 cm, son carré a **16** cases.",
    voix: "A B mesure 3 centimètres, son carré a 9 cases. A C mesure 4 centimètres, son carré a 16 cases.",
    petits: true,
  },
  {
    titre: "Un carré sur l'hypoténuse",
    texte: "On fait pareil sur le grand côté. Son aire est de **25** cases.",
    petits: true,
    grand: true,
  },
  {
    titre: "Le secret",
    texte: "9 + 16 = 25. Les deux petits carrés **ensemble** ont la même aire que le grand : **AB² + AC² = BC²**.",
    voix: "9 plus 16 égale 25. Les deux petits carrés ensemble ont la même aire que le grand : A B au carré, plus A C au carré, égale B C au carré.",
    petits: true,
    grand: true,
    somme: true,
  },
  {
    titre: "À toi de vérifier",
    texte: "Change les longueurs avec les curseurs : l'égalité reste vraie **à chaque fois**.",
    petits: true,
    grand: true,
    somme: true,
    libre: true,
  },
];

/** Longest AB / AC of the sliders: the drawing is framed for it. */
const MAX = 4;
/** Visible square of the drawing, in cm of the figure. */
const VUE = { x: -4.8, y: -8.7, taille: 13.5 };
const pct = (v: number, origine: number) => `${((v - origine) / VUE.taille) * 100}%`;

function Texte({ x, y, masque, cadre, children }: { x: number; y: number; masque?: boolean; cadre?: boolean; children: ReactNode }) {
  return (
    <span
      style={{ left: pct(x, VUE.x), top: pct(y, VUE.y) }}
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-warm-900 transition-opacity duration-500",
        cadre && "rounded-md bg-white/90 px-1.5",
        masque && "opacity-0"
      )}
    >
      {children}
    </span>
  );
}

function Quadrillage({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g stroke="white" strokeWidth={0.07}>
      {Array.from({ length: n - 1 }, (_, i) => i + 1).map((i) => (
        <path key={i} d={`M${x + i},${y} v${n} M${x},${y + i} h${n}`} />
      ))}
    </g>
  );
}

export function CarresPythagore() {
  const [ab, setAb] = useState(3);
  const [ac, setAc] = useState(4);

  return (
    <PasAPas etapes={ETAPES} color="orange">
      {(etape) => {
        // The guided steps always talk about the 3-4-5 triangle
        const b = etape.libre ? ab : 3;
        const c = etape.libre ? ac : 4;
        const somme = b * b + c * c;
        const bc = Math.sqrt(somme);
        const fondu = (visible?: boolean) => cn("transition-opacity duration-700", !visible && "opacity-0");
        return (
          <div>
            <div className="relative mx-auto aspect-square w-full max-w-sm">
              <svg viewBox={`${VUE.x} ${VUE.y} ${VUE.taille} ${VUE.taille}`} className="h-full w-full" aria-hidden>
                <g className={fondu(etape.petits)}>
                  <rect x={-b} y={-b} width={b} height={b} fill="#0e7490" />
                  <Quadrillage x={-b} y={-b} n={b} />
                  <rect width={c} height={c} fill="#7c3aed" />
                  <Quadrillage x={0} y={0} n={c} />
                </g>
                <polygon className={fondu(etape.grand)} points={`${c},0 0,${-b} ${b},${-b - c} ${b + c},${-c}`} fill="#c2410c" />
                <polygon points={`0,0 ${c},0 0,${-b}`} fill="#fffdf8" stroke="#2D2D2D" strokeWidth={0.16} strokeLinejoin="round" />
                <path d="M0.6,0 V-0.6 H0" fill="none" stroke="#e11d48" strokeWidth={0.14} />
              </svg>
              {/* In the empty corner of the drawing, so the figure and the buttons fit on a phone */}
              <p className={cn("absolute left-0 top-0 whitespace-nowrap rounded-xl bg-white px-2 py-1 text-sm font-bold text-warm-900 sm:text-base", fondu(etape.somme))} aria-hidden={!etape.somme}>
                <span className="text-cyan-700">{b * b}</span> + <span className="text-violet-700">{c * c}</span> = <span className="text-orange-700">{somme}</span>
                <span className="block text-xs font-normal text-warm-700 sm:text-sm">
                  BC {Number.isInteger(bc) ? "=" : "≈"} {bc.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} cm
                </span>
              </p>
              <Texte x={-0.6} y={0.7}>A</Texte>
              <Texte x={-0.6} y={-b - 0.6}>B</Texte>
              <Texte x={c + 0.7} y={0.6}>C</Texte>
              <Texte x={-b / 2} y={-b / 2} masque={!etape.petits} cadre>{b * b}</Texte>
              <Texte x={c / 2} y={c / 2} masque={!etape.petits} cadre>{c * c}</Texte>
              <Texte x={(b + c) / 2} y={-(b + c) / 2} masque={!etape.grand} cadre>{somme}</Texte>
            </div>

            <div className={cn("mt-2 grid grid-cols-2 gap-3", !etape.libre && "invisible")}>
              <Curseur nom="AB" valeur={ab} onChange={setAb} />
              <Curseur nom="AC" valeur={ac} onChange={setAc} />
            </div>
          </div>
        );
      }}
    </PasAPas>
  );
}

function Curseur({ nom, valeur, onChange }: { nom: string; valeur: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-sm font-semibold text-warm-800">
      {nom} = {valeur} cm
      <input
        type="range"
        min={1}
        max={MAX}
        value={valeur}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-10 w-full accent-orange-700"
      />
    </label>
  );
}
