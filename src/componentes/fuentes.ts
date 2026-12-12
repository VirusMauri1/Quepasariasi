import type { CSSProperties } from "react";
import { loadFont as cargarLilita } from "@remotion/google-fonts/LilitaOne";
import { loadFont as cargarNunito } from "@remotion/google-fonts/Nunito";

/** Títulos, onomatopeyas y carteles: gruesa y redondeada, estilo caricatura. */
export const FUENTE_TITULO = cargarLilita("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] }).fontFamily;

/** Subtítulos y textos: muy legible en celular. */
export const FUENTE_TEXTO = cargarNunito("normal", { weights: ["800", "900"], subsets: ["latin", "latin-ext"] }).fontFamily;

export const TINTA = "#1F1B2E";
export const AMARILLO = "#FFD93D";

/** Texto con contorno grueso (se ve bien sobre cualquier fondo). */
export const contorno = (grosor: number, color = TINTA): CSSProperties => ({
  WebkitTextStroke: `${grosor}px ${color}`,
  paintOrder: "stroke fill",
});
