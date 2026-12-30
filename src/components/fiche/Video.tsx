"use client";

import { useState, type ReactNode } from "react";
import { assetPath } from "@/lib/asset-path";

interface Props {
  titre: string;
  /** Channel or author, always credited. */
  auteur?: string;
  /** YouTube video id (the part after v=). */
  youtube?: string;
  /** Or a video file under public/, e.g. /videos/svt/mitose.mp4 */
  src?: string;
  /** Excerpt limits, "1:30" (minutes:seconds). Prefer short excerpts. */
  debut?: string;
  fin?: string;
  /** What to look for, shown before the video. */
  question?: string;
  /** Answer to `question`, folded under a button. */
  children?: ReactNode;
}

/** "1:30" → 90 */
function secondes(t?: string): number | undefined {
  if (!t) return undefined;
  return t.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/**
 * A video in a fiche: one question to guide the watching, the video, the folded answer.
 * The YouTube player is only loaded when the student presses play.
 */
export function Video({ titre, auteur, youtube, src, debut, fin, question, children }: Props) {
  const [lecture, setLecture] = useState(false);
  const start = secondes(debut);
  const end = secondes(fin);
  const params = new URLSearchParams({ autoplay: "1", rel: "0", hl: "fr" });
  if (start) params.set("start", String(start));
  if (end) params.set("end", String(end));
  const fragment = start || end ? `#t=${start ?? 0}${end ? `,${end}` : ""}` : "";

  return (
    <figure className="my-6 rounded-2xl border-2 border-warm-200 bg-white p-3 sm:p-4">
      {question && (
        <p className="mb-3 text-warm-800">
          <strong className="text-warm-900">👀 Pendant la vidéo, cherche :</strong> {question}
        </p>
      )}
      <div className="relative mx-auto aspect-video w-full max-w-2xl overflow-hidden rounded-xl bg-warm-900">
        {src && (
          <video src={assetPath(src) + fragment} controls preload="metadata" className="h-full w-full" aria-label={titre} />
        )}
        {youtube && lecture && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtube}?${params}`}
            title={titre}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="h-full w-full"
          />
        )}
        {youtube && !lecture && (
          <button type="button" onClick={() => setLecture(true)} aria-label={`Lire la vidéo : ${titre}`} className="group h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${youtube}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="rounded-full bg-accent-600 px-6 py-3 text-lg font-bold text-white shadow-lg transition-transform group-hover:scale-105">
                ▶ Regarder
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-center text-sm text-warm-600">
        {titre}
        {auteur && ` — ${auteur}`}
        {youtube && (
          <>
            {" · "}
            <a
              href={`https://www.youtube.com/watch?v=${youtube}${start ? `&t=${start}s` : ""}`}
              target="_blank"
              rel="noopener"
              className="font-semibold text-accent-700 underline"
            >
              Ouvrir sur YouTube
            </a>
          </>
        )}
      </figcaption>
      {children && (
        <details className="mt-3 rounded-lg bg-green-50 px-3 py-2">
          <summary className="cursor-pointer select-none py-1 font-bold text-green-800">Voir la réponse</summary>
          <div className="text-warm-800 [&>p]:my-1.5">{children}</div>
        </details>
      )}
    </figure>
  );
}
