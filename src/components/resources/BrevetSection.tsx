import Link from "next/link";
import { BREVET_THEMES, LEVEL_NAMES, type Resource } from "@/types";

/** Brevet resources grouped by theme (Français, Mathématiques, Histoire, Géographie, EMC), themes without resources skipped. */
function byTheme(resources: Resource[]) {
  return BREVET_THEMES.map((theme) => ({
    ...theme,
    items: resources.filter((r) => r.brevet === theme.id),
  })).filter((t) => t.items.length > 0);
}

const THEME_COLORS: Record<string, string> = {
  francais: "border-violet-200 bg-violet-50/70",
  mathematiques: "border-amber-200 bg-amber-50/70",
  histoire: "border-rose-200 bg-rose-50/70",
  geographie: "border-emerald-200 bg-emerald-50/70",
  emc: "border-blue-200 bg-blue-50/70",
};

/** Home page: the "Spécial Brevet" fiches, by theme, as compact tiles. */
export function BrevetHome({ resources }: { resources: Resource[] }) {
  const fiches = resources.filter((r) => r.type !== "quiz");
  const themes = byTheme(fiches);
  if (themes.length === 0) return null;

  return (
    <section aria-labelledby="brevet-home">
      <h2 id="brevet-home" className="mb-4 text-lg font-bold text-warm-800">
        🎓 Révisions Brevet
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {themes.map((theme) => (
          <div key={theme.id} className={`rounded-2xl border p-3 ${THEME_COLORS[theme.id]}`}>
            <p className="mb-2 text-sm font-bold text-warm-700">
              {theme.icon} {theme.name}
            </p>
            <ul className="space-y-2">
              {theme.items.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/${r.level}/${r.subject}/${r.slug}`}
                    className="block rounded-xl border border-warm-200 bg-white px-3 py-2.5 font-semibold text-warm-900 transition-colors hover:border-accent-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  >
                    {shortTitle(r)}
                    <span className="block text-xs font-normal text-warm-600">
                      Fiche Brevet · {LEVEL_NAMES[r.level]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Short title for a tile: drops the "Fiche Brevet — " / "Quiz Brevet — " prefix. */
function shortTitle(r: Resource) {
  return r.title.replace(/^(Fiche|Quiz) Brevet — /, "");
}

const LINK =
  "flex items-center gap-2 rounded-xl border border-warm-200 bg-white px-3 py-2.5 font-semibold text-warm-900 transition-colors hover:border-accent-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500";

/** Subject page: the "Spécial Brevet" block above the chapters (fiches + quiz), one tile per theme. */
export function BrevetSubject({ resources }: { resources: Resource[] }) {
  const themes = byTheme(resources);
  if (themes.length === 0) return null;

  return (
    <section aria-labelledby="brevet-subject" className="rounded-2xl border-2 border-accent-200 bg-accent-50/50 p-3 sm:p-4">
      <h2 id="brevet-subject" className="mb-3 text-lg font-extrabold text-warm-900">
        🎓 Spécial Brevet
      </h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {themes.map((theme) => (
          <div key={theme.id} className={`rounded-2xl border p-3 ${THEME_COLORS[theme.id]}`}>
            <p className="mb-2 text-sm font-bold text-warm-700">
              {theme.icon} {theme.name}
            </p>
            <ul className="space-y-2">
              {theme.items.map((r) => (
                <li key={r.slug}>
                  <Link href={`/${r.level}/${r.subject}/${r.slug}`} className={LINK}>
                    <span aria-hidden className="text-lg">{r.type === "quiz" ? "🎯" : "📄"}</span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold uppercase tracking-wide text-warm-500">
                        {r.type === "quiz" ? "Quiz" : "Fiche"}
                      </span>
                      {shortTitle(r)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
