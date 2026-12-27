"use client";

import { useEffect, useState, type ReactNode } from "react";
import { InlineMarkdown } from "@/components/quiz/InlineMarkdown";
import { cn } from "@/lib/utils";
import { speak, stopSpeaking, useCanSpeak } from "@/lib/speech";
import { COLOR_CLASSES, type FicheColor } from "./colors";

export interface EtapePas {
  titre: string;
  /** One or two short sentences (**bold** and *italic* allowed). */
  texte: string;
  /** What the voice says when it differs from `texte` (formulas: « 3 au carré »). */
  voix?: string;
}

interface Props<E extends EtapePas> {
  etapes: E[];
  color?: FicheColor;
  /** Draws the figure for the current step. Change opacity/position, keep elements mounted: transitions do the animation. */
  children: (etape: E, index: number) => ReactNode;
}

/**
 * Animated explanation, one idea at a time, at the student's pace.
 * Use it inside a "use client" component placed next to the fiche:
 *
 *   <PasAPas etapes={ETAPES}>{(etape) => <svg>…</svg>}</PasAPas>
 *
 * « Écouter » reads the step aloud, then the following ones as the student moves on.
 * All texts share one grid cell, so the buttons never move between steps.
 */
export function PasAPas<E extends EtapePas>({ etapes, color = "blue", children }: Props<E>) {
  const [index, setIndex] = useState(0);
  const [lecture, setLecture] = useState(false);
  const voixDisponible = useCanSpeak();
  const c = COLOR_CLASSES[color];
  const etape = etapes[index];

  useEffect(() => stopSpeaking, []);

  const lire = (e: E) => speak((e.voix ?? e.texte).replace(/\*/g, ""));

  const aller = (n: number) => {
    setIndex(n);
    if (lecture) lire(etapes[n]);
  };

  const basculerLecture = () => {
    if (lecture) stopSpeaking();
    else lire(etape);
    setLecture(!lecture);
  };

  return (
    <div className={cn("my-6 rounded-2xl border-2 p-3 sm:p-5", c.border, c.bg)}>
      <div className="grid items-center gap-4 sm:grid-cols-[1.1fr_1fr] sm:gap-6">
        <div className="min-w-0">{children(etape, index)}</div>

        <div className="min-w-0 space-y-3">
          <div className="grid" aria-live="polite">
            {etapes.map((e, i) => (
              <div key={i} className={cn("[grid-area:1/1]", i !== index && "invisible")} aria-hidden={i !== index}>
                <p className={cn("text-sm font-semibold", c.text)}>
                  Étape {i + 1} sur {etapes.length}
                </p>
                <p className="text-lg font-bold text-warm-900">{e.titre}</p>
                <p className="mt-1 leading-relaxed text-warm-800">
                  <InlineMarkdown text={e.texte} />
                </p>
              </div>
            ))}
          </div>

          <div className="flex gap-2 text-sm sm:text-base [&>button]:flex-1 [&>button]:whitespace-nowrap [&>button]:rounded-xl [&>button]:px-2 [&>button]:py-3 [&>button]:font-bold">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => aller(index - 1)}
              className="border border-warm-300 bg-white text-warm-800 disabled:opacity-40"
            >
              ← Avant
            </button>
            {voixDisponible && (
              <button
                type="button"
                onClick={basculerLecture}
                aria-pressed={lecture}
                className={cn("border-2 bg-white", c.border, c.text)}
              >
                {lecture ? "🔇 Couper" : "🔊 Écouter"}
              </button>
            )}
            {index < etapes.length - 1 ? (
              <button
                type="button"
                onClick={() => aller(index + 1)}
                className="bg-accent-600 text-white transition-colors hover:bg-accent-700"
              >
                Suite →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => aller(0)}
                className="border-2 border-accent-600 bg-white text-accent-700"
              >
                ↺ Revoir
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
