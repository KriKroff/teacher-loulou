"use client";

import { InlineMarkdown } from "@/components/quiz/InlineMarkdown";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";

/**
 * Flashcards for MDX fiches (vocabulary, dates, people).
 *
 *   <Flashcards title="Les mots du chapitre">
 *     <Flashcard recto="Guerre totale" exemple="les munitionnettes">Guerre où **tous les moyens** sont mobilisés.</Flashcard>
 *   </Flashcards>
 *
 * Only string attributes are used (MDX expressions are stripped by next-mdx-remote).
 * Each card registers itself with the deck (document order), so the back of a card can
 * hold any markdown.
 *
 * Layout is stable on purpose (DYS/ADHD): the card keeps its place, the word sits in the
 * middle like a paper card, and every button is always in the same spot (the « À revoir »
 * / « Je connais » buttons are only disabled until the card is turned). Focus stays on
 * the card when it is turned or when the next one comes. Nothing is saved.
 */

type Status = "acquis" | "revoir";

interface DeckContext {
  register: (id: string) => () => void;
  currentId: string | null;
  flipped: boolean;
  toggle: () => void;
}

const Ctx = createContext<DeckContext | null>(null);

const FOCUS = "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2";
const BTN = `rounded-xl border-2 px-4 py-2.5 font-semibold transition-colors ${FOCUS}`;

export function Flashcards({ title = "Flashcards", children }: { title?: string; children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [queue, setQueue] = useState<string[] | null>(null); // null = all cards, in order
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const doneRef = useRef<HTMLDivElement | null>(null);
  const moveFocus = useRef(false); // set by an action, consumed after the next render

  const register = useCallback((id: string) => {
    setIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    return () => setIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const order = queue ?? ids;
  const done = order.length > 0 && pos >= order.length;
  const currentId = done ? null : (order[pos] ?? null);
  const acquis = ids.filter((id) => status[id] === "acquis").length;
  const revoir = ids.filter((id) => status[id] === "revoir");

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (done ? doneRef.current : sectionRef.current?.querySelector<HTMLElement>("[data-flashcard]"))?.focus();
  }, [pos, done, queue]);

  const go = (next: number) => {
    setFlipped(false);
    setPos(Math.max(0, Math.min(next, order.length)));
    moveFocus.current = true;
  };

  const mark = (s: Status) => {
    if (!currentId || !flipped) return;
    setStatus((prev) => ({ ...prev, [currentId]: s }));
    go(pos + 1);
  };

  const restart = (onlyErrors: boolean) => {
    setQueue(onlyErrors ? revoir : null);
    if (!onlyErrors) setStatus({});
    setFlipped(false);
    setPos(0);
    moveFocus.current = true;
  };

  const toggle = useCallback(() => setFlipped((f) => !f), []);
  const value = useMemo(() => ({ register, currentId, flipped, toggle }), [register, currentId, flipped, toggle]);

  return (
    <section ref={sectionRef} className="my-6 rounded-2xl border-2 border-accent-200 bg-accent-50/60 p-3 sm:p-5" aria-label={title}>
      <h3 className="text-lg font-extrabold text-warm-900">🃏 {title}</h3>

      <div className="mt-2 flex items-baseline justify-between gap-2 text-sm text-warm-700" aria-live="polite">
        <span>{order.length === 0 ? " " : done ? "Paquet terminé" : `Carte ${pos + 1} sur ${order.length}${queue ? " (à revoir)" : ""}`}</span>
        <span>
          ✅ {acquis} maîtrisée{acquis > 1 ? "s" : ""}
          {revoir.length > 0 && ` · 🔁 ${revoir.length} à revoir`}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white" aria-hidden>
        <div
          className="h-full rounded-full bg-accent-500 transition-[width] duration-300"
          style={{ width: `${order.length ? (Math.min(pos, order.length) / order.length) * 100 : 0}%` }}
        />
      </div>

      <div className="mt-3">
        <Ctx.Provider value={value}>{children}</Ctx.Provider>

        {done && (
          <div
            ref={doneRef}
            tabIndex={-1}
            className={`flex min-h-[12rem] flex-col items-center justify-center rounded-2xl border-2 border-warm-200 bg-white p-4 text-center shadow-sm sm:min-h-[14rem] ${FOCUS}`}
          >
            <p className="text-xl font-extrabold text-warm-900">
              {revoir.length === 0 ? "🎉 Tout est maîtrisé !" : `${revoir.length} carte${revoir.length > 1 ? "s" : ""} à revoir`}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {revoir.length > 0 && (
                <button type="button" onClick={() => restart(true)} className={`${BTN} border-accent-500 bg-accent-500 text-white hover:bg-accent-600`}>
                  🔁 Revoir mes erreurs
                </button>
              )}
              <button type="button" onClick={() => restart(false)} className={`${BTN} border-warm-300 bg-white text-warm-800 hover:bg-warm-50`}>
                Tout recommencer
              </button>
            </div>
          </div>
        )}
      </div>

      {!done && order.length > 0 && (
        <>
          <button type="button" onClick={toggle} className={`${BTN} mt-3 w-full border-warm-300 bg-white text-warm-800 hover:bg-warm-50`}>
            {flipped ? "Masquer la définition" : "Voir la définition"}
          </button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!flipped}
              onClick={() => mark("revoir")}
              className={`${BTN} border-amber-400 bg-white text-amber-800 hover:bg-amber-50 disabled:cursor-not-allowed disabled:border-warm-200 disabled:text-warm-400 disabled:hover:bg-white`}
            >
              🔁 À revoir
            </button>
            <button
              type="button"
              disabled={!flipped}
              onClick={() => mark("acquis")}
              className={`${BTN} border-green-600 bg-green-600 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:border-warm-200 disabled:bg-warm-100 disabled:text-warm-400`}
            >
              ✅ Je connais
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => go(pos - 1)}
              disabled={pos === 0}
              className={`rounded-lg px-2 py-1.5 font-semibold text-warm-700 hover:text-warm-900 disabled:invisible ${FOCUS}`}
            >
              ‹ Précédente
            </button>
            <button type="button" onClick={() => go(pos + 1)} className={`rounded-lg px-2 py-1.5 font-semibold text-warm-700 hover:text-warm-900 ${FOCUS}`}>
              Suivante ›
            </button>
          </div>
        </>
      )}

      <p className="mt-2 text-xs text-warm-500">
        Dis ta réponse (dans ta tête ou à voix haute) avant de retourner la carte. Rien n&apos;est enregistré : si tu quittes la page, le paquet recommence.
      </p>
    </section>
  );
}

export function Flashcard({
  recto,
  exemple,
  precision,
  children,
}: {
  recto: string;
  /** Shown under the definition as « Exemple : … » (vocabulary). */
  exemple?: string;
  /** Shown under the definition as « À savoir aussi : … » (dates, people). */
  precision?: string;
  children: React.ReactNode;
}) {
  const extra = exemple ? { label: "Exemple", text: exemple } : precision ? { label: "À savoir aussi", text: precision } : null;
  const deck = useContext(Ctx);
  const id = useId();
  const register = deck?.register;

  useEffect(() => register?.(id), [register, id]);

  // Outside a deck: show the card as a simple pair.
  if (!deck) {
    return (
      <div className="my-2 rounded-xl border border-warm-200 bg-white p-3">
        <p className="font-bold text-warm-900">{recto}</p>
        <div className="text-warm-800">{children}</div>
        {extra && (
          <p className="text-sm text-warm-600">
            {extra.label} : {extra.text}
          </p>
        )}
      </div>
    );
  }
  if (deck.currentId !== id) return null;

  const { flipped, toggle } = deck;
  const face =
    "flex flex-col items-center justify-center rounded-2xl border-2 bg-white px-4 py-6 text-center shadow-sm [backface-visibility:hidden] [grid-area:card]";

  return (
    <div
      data-flashcard
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
      className={`cursor-pointer rounded-2xl [perspective:1200px] ${FOCUS}`}
    >
      <div
        className={`grid min-h-[12rem] transition-transform duration-500 [grid-template-areas:'card'] [transform-style:preserve-3d] motion-reduce:transition-none sm:min-h-[14rem] ${
          flipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        <div className={`${face} border-warm-200`} aria-hidden={flipped}>
          <p className="text-2xl font-extrabold text-warm-900 sm:text-3xl">{recto}</p>
          <p className="mt-3 text-sm text-warm-500">Explique-le avant de retourner la carte.</p>
        </div>
        <div className={`${face} border-accent-300 [transform:rotateY(180deg)]`} aria-hidden={!flipped}>
          <p className="text-xs font-bold uppercase tracking-wider text-accent-700">{recto}</p>
          <div className="mt-2 text-lg leading-relaxed text-warm-900 [&>p]:my-1">{children}</div>
          {extra && (
            <p className="mt-3 border-t border-warm-200 pt-2 text-sm text-warm-600">
              <span className="font-semibold">{extra.label} :</span> <InlineMarkdown text={extra.text} />
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
