"use client";

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useState } from "react";

/**
 * Flashcards for MDX fiches (vocabulary, dates, people).
 *
 *   <Flashcards title="Les mots du chapitre">
 *     <Flashcard recto="Guerre totale">Guerre où **tous les moyens** sont mobilisés.</Flashcard>
 *   </Flashcards>
 *
 * Only string attributes are used (MDX expressions are stripped by next-mdx-remote).
 * Each card registers itself with the deck (document order), so the back of a card can
 * hold any markdown. The student answers in their head (or aloud) BEFORE flipping, then
 * marks the card "Je savais" or "À revoir"; "Revoir mes erreurs" replays only the
 * "À revoir" cards. Nothing is saved: leaving the page starts over (said in the UI).
 */

type Status = "acquis" | "revoir";

interface DeckContext {
  register: (id: string) => () => void;
  currentId: string | null;
  flipped: boolean;
  flip: () => void;
  mark: (status: Status) => void;
}

const Ctx = createContext<DeckContext | null>(null);

const BTN =
  "rounded-xl px-4 py-2.5 font-semibold transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2";

export function Flashcards({ title = "Flashcards", children }: { title?: string; children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [queue, setQueue] = useState<string[] | null>(null); // null = all cards, in order
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const register = useCallback((id: string) => {
    setIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    return () => setIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const order = queue ?? ids;
  const done = pos >= order.length && order.length > 0;
  const currentId = done ? null : (order[pos] ?? null);
  const acquis = ids.filter((id) => status[id] === "acquis").length;
  const revoir = ids.filter((id) => status[id] === "revoir");

  const mark = useCallback(
    (s: Status) => {
      if (!currentId) return;
      setStatus((prev) => ({ ...prev, [currentId]: s }));
      setFlipped(false);
      setPos((p) => p + 1);
    },
    [currentId],
  );

  const restart = (onlyErrors: boolean) => {
    setQueue(onlyErrors ? revoir : null);
    if (!onlyErrors) setStatus({});
    setPos(0);
    setFlipped(false);
  };

  const value = useMemo(
    () => ({ register, currentId, flipped, flip: () => setFlipped(true), mark }),
    [register, currentId, flipped, mark],
  );

  return (
    <section className="my-6 rounded-2xl border-2 border-accent-200 bg-accent-50/60 p-3 sm:p-5" aria-label={title}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-extrabold text-warm-900">🃏 {title}</h3>
        {order.length > 0 && (
          <p className="text-sm text-warm-700" aria-live="polite">
            {done ? "Paquet terminé" : `Carte ${pos + 1} / ${order.length}`} · ✅ {acquis} · 🔁 {revoir.length}
          </p>
        )}
      </div>

      <Ctx.Provider value={value}>{children}</Ctx.Provider>

      {done && (
        <div className="rounded-xl bg-white p-4 text-center">
          <p className="font-bold text-warm-900">
            {revoir.length === 0 ? "🎉 Tout est acquis !" : `${revoir.length} carte${revoir.length > 1 ? "s" : ""} à revoir.`}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {revoir.length > 0 && (
              <button type="button" onClick={() => restart(true)} className={`${BTN} bg-accent-500 text-white hover:bg-accent-600`}>
                🔁 Revoir mes erreurs ({revoir.length})
              </button>
            )}
            <button type="button" onClick={() => restart(false)} className={`${BTN} border-2 border-warm-300 bg-white text-warm-800 hover:bg-warm-50`}>
              Tout recommencer
            </button>
          </div>
        </div>
      )}

      {!done && pos > 0 && (
        <div className="mt-2 text-right">
          <button
            type="button"
            onClick={() => {
              setPos((p) => Math.max(0, p - 1));
              setFlipped(false);
            }}
            className="text-sm text-warm-600 underline hover:text-warm-800"
          >
            ← Carte précédente
          </button>
        </div>
      )}

      <p className="mt-2 text-xs text-warm-500">
        Réponds dans ta tête (ou à voix haute) avant de retourner la carte. Rien n&apos;est enregistré : si tu quittes la page, le paquet recommence.
      </p>
    </section>
  );
}

export function Flashcard({ recto, children }: { recto: string; children: React.ReactNode }) {
  const deck = useContext(Ctx);
  const id = useId();
  const register = deck?.register;

  useEffect(() => register?.(id), [register, id]);

  // Outside a deck (or before hydration of a lone card): show the card as a simple pair.
  if (!deck) {
    return (
      <div className="my-2 rounded-xl border border-warm-200 bg-white p-3">
        <p className="font-bold text-warm-900">{recto}</p>
        <div className="text-warm-800">{children}</div>
      </div>
    );
  }
  if (deck.currentId !== id) return null;

  return (
    <div className="rounded-xl border-2 border-warm-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-warm-500">{deck.flipped ? "Réponse" : "Question"}</p>
      <p className="mt-1 text-xl font-extrabold text-warm-900">{recto}</p>
      {!deck.flipped ? (
        <button type="button" onClick={deck.flip} className={`${BTN} mt-4 w-full bg-accent-500 text-white hover:bg-accent-600`}>
          J&apos;ai ma réponse → retourner la carte
        </button>
      ) : (
        <>
          <div className="mt-3 border-t border-warm-200 pt-3 text-warm-800 [&>p]:my-1">{children}</div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => deck.mark("acquis")} className={`${BTN} bg-green-600 text-white hover:bg-green-700`}>
              ✅ Je savais
            </button>
            <button type="button" onClick={() => deck.mark("revoir")} className={`${BTN} bg-amber-500 text-white hover:bg-amber-600`}>
              🔁 À revoir
            </button>
          </div>
        </>
      )}
    </div>
  );
}
