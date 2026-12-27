"use client";

// Loaded only by this fiche (a direct import would put them in the JS of every fiche).
import dynamic from "next/dynamic";
export const CarresPythagore = dynamic(() => import("./CarresPythagore").then((m) => m.CarresPythagore));
export const RectangleOuPas = dynamic(() => import("./RectangleOuPas").then((m) => m.RectangleOuPas));
export const RedactionGuidee = dynamic(() => import("./RedactionGuidee").then((m) => m.RedactionGuidee));
