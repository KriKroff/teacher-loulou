import { InlineMarkdown } from "@/components/quiz/InlineMarkdown";

/**
 * A brevet-style written question for MDX fiches, with its correction folded below.
 *
 *   <QuestionOuverte numero="2" consigne="Relevez deux difficultés…" bareme="2 pts">
 *   **Réponse attendue :** …
 *   </QuestionOuverte>
 *
 * The student answers on paper, then opens « Voir le corrigé » (closed by default,
 * always available). Native <details>: keyboard and screen readers work out of the box.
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
  return (
    <div className="my-4 rounded-xl border-2 border-warm-200 bg-white p-3 sm:p-4">
      <p className="font-bold text-warm-900">
        {numero && <span className="mr-1 text-accent-700">Question {numero}.</span>}
        <InlineMarkdown text={consigne} />
        {bareme && <span className="ml-1 text-sm font-normal text-warm-500">({bareme})</span>}
      </p>
      <details className="group mt-3">
        <summary className="inline-flex cursor-pointer select-none list-none items-center gap-2 rounded-xl bg-accent-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="transition-transform group-open:rotate-90">▸</span>
          <span className="group-open:hidden">Voir le corrigé</span>
          <span className="hidden group-open:inline">Cacher le corrigé</span>
        </summary>
        <div className="mt-3 rounded-lg border-l-4 border-l-green-500 bg-green-50 px-3 py-2 text-warm-800 [&>p]:my-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-green-800">✔️ Corrigé</p>
          {children}
        </div>
      </details>
    </div>
  );
}
