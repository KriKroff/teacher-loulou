"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const AB = 6;
const AC = 8;
const SOMME = AB * AB + AC * AC;
const VUE = { x: -4.2, y: -7, l: 13.4, h: 8.4 };

function Point({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <span
      style={{ left: `${((x - VUE.x) / VUE.l) * 100}%`, top: `${((y - VUE.y) / VUE.h) * 100}%` }}
      className="absolute -translate-x-1/2 -translate-y-1/2 font-bold text-warm-900"
    >
      {children}
    </span>
  );
}

/** Opens and closes the angle A: AB and AC stay 6 and 8 cm, BC² is compared with AB² + AC². */
export function RectangleOuPas() {
  const [angle, setAngle] = useState(70);
  const rad = (angle * Math.PI) / 180;
  const bx = AB * Math.cos(rad);
  const by = -AB * Math.sin(rad);
  const bc2 = Math.round(SOMME - 2 * AB * AC * Math.cos(rad));
  const droit = angle === 90;
  const signe = droit ? "=" : bc2 < SOMME ? "<" : ">";

  return (
    <div className="my-6 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-3 sm:p-5">
      <p className="text-lg font-bold text-warm-900">Ouvre et ferme l&apos;angle A</p>
      <p className="text-warm-800">AB = 6 cm et AC = 8 cm ne changent pas. Trouve quand le triangle devient rectangle.</p>

      <div className="mt-3 grid items-center gap-4 sm:grid-cols-2">
        <div className="relative mx-auto w-full max-w-sm" style={{ aspectRatio: `${VUE.l} / ${VUE.h}` }}>
          <svg viewBox={`${VUE.x} ${VUE.y} ${VUE.l} ${VUE.h}`} className="h-full w-full" aria-hidden>
            <polygon
              points={`0,0 ${AC},0 ${bx},${by}`}
              fill={droit ? "#a7f3d0" : "#ffffff"}
              stroke="#2D2D2D"
              strokeWidth={0.12}
              strokeLinejoin="round"
            />
            {droit ? (
              <path d="M0.8,0 V-0.8 H0" fill="none" stroke="#e11d48" strokeWidth={0.14} />
            ) : (
              <path d={`M1.2,0 A1.2,1.2 0 0 0 ${1.2 * Math.cos(rad)},${-1.2 * Math.sin(rad)}`} fill="none" stroke="#e11d48" strokeWidth={0.14} />
            )}
          </svg>
          <Point x={-0.6} y={0.6}>A</Point>
          <Point x={bx - 0.6} y={by - 0.3}>B</Point>
          <Point x={AC + 0.6} y={0.5}>C</Point>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl bg-white p-3 text-center" aria-live="polite">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 font-bold text-warm-900">
              <span>
                <span className="block text-sm">BC²</span>
                <span className="text-2xl">{bc2}</span>
              </span>
              <span className="text-3xl">{signe}</span>
              <span>
                <span className="block text-sm">AB² + AC²</span>
                <span className="text-2xl">{SOMME}</span>
              </span>
            </div>
            <p className={cn("mt-2 rounded-lg px-2 py-1 font-bold", droit ? "bg-emerald-700 text-white" : "bg-warm-100 text-warm-800")}>
              {droit ? "✔ Égalité : il est rectangle en A !" : "✘ Pas égal : il n'est pas rectangle"}
            </p>
          </div>
          <label className="block text-sm font-semibold text-warm-800">
            Angle A : {angle}°
            <input
              type="range"
              min={60}
              max={120}
              step={5}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="h-10 w-full accent-emerald-700"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
