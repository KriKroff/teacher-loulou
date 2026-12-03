"use client";

import { useId, useState } from "react";
import { InlineMarkdown } from "@/components/quiz/InlineMarkdown";

/**
 * A written-answer exercise (brevet-style "étude de documents") for MDX fiches.
 *
 *   <QuestionOuverte numero="2" consigne="Relevez deux difficultés…" bareme="2 pts">
 *   **Réponse attendue :** …
 *   </QuestionOuverte>
 *
 * The student writes in the box (or on paper and ticks the box), THEN the correction
 * (children) can be opened: it is hidden by default and never shown before an attempt.
 * Nothing is saved.
 */
export function QuestionOuverte({
  numero,
  consigne,
  bareme,
  children,
}: {
  numero?: string;
  consigne: string;
  bareme?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [onPaper, setOnPaper] = useState(false);
  const [open, setOpen] = useState(false);
  const tried = text.trim().length >= 3 || onPaper;

  return (
    <div className="my-4 rounded-xl border-2 border-warm-200 bg-white p-3 sm:p-4">
      <label htmlFor={`${id}-answer`} className="block font-bold text-warm-900">
        {numero && <span className="mr-1 text-accent-700">Question {numero}.</span>}
        <InlineMarkdown text={consigne} />
        {bareme && <span className="ml-1 text-sm font-normal text-warm-500">({bareme})</span>}
      </label>
      <textarea
        id={`${id}-answer`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Écris ta réponse ici…"
        className="mt-2 w-full rounded-lg border-2 border-warm-200 bg-warm-50 p-2 text-warm-900 focus:border-accent-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm text-warm-700">
          <input type="checkbox" checked={onPaper} onChange={(e) => setOnPaper(e.target.checked)} className="h-4 w-4 accent-accent-500" />
          J&apos;ai répondu sur une feuille
        </label>
        <button
          type="button"
          disabled={!tried}
          aria-expanded={open}
          aria-controls={`${id}-corrige`}
          onClick={() => setOpen((o) => !o)}
          className="rounded-xl bg-accent-500 px-4 py-2 font-semibold text-white transition-all hover:bg-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-warm-300"
        >
          {open ? "Cacher le corrigé" : "Voir le corrigé"}
        </button>
      </div>
      {!tried && <p className="mt-1 text-xs text-warm-500">Le corrigé s&apos;ouvre quand tu as essayé de répondre.</p>}
      <div id={`${id}-corrige`} hidden={!open}>
        {open && (
          <div className="mt-3 rounded-lg border-l-4 border-l-green-500 bg-green-50 px-3 py-2 text-warm-800 [&>p]:my-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-green-800">✔️ Corrigé</p>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
