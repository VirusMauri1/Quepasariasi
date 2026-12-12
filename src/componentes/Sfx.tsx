import { Audio } from "@remotion/media";
import React from "react";
import { getStaticFiles, Sequence, staticFile } from "remotion";

/** Nombres del catálogo scripts/sfx.json (archivos en public/sfx/). */
export type NombreSfx =
  | "boom"
  | "whoosh"
  | "pop"
  | "boing"
  | "golpe"
  | "congelar"
  | "glitch"
  | "ding"
  | "barrido"
  | "mareo"
  | "tension"
  | "voto";

/**
 * Efecto de sonido en el frame `desde`. Si el archivo no existe todavía, no rompe el render:
 * avisa en consola (genéralo con `npm run sfx`).
 */
export const Sfx: React.FC<{ nombre: NombreSfx; desde: number; volumen?: number }> = ({ nombre, desde, volumen = 0.8 }) => {
  const ruta = `sfx/${nombre}.mp3`;
  if (!getStaticFiles().some((f) => f.name === ruta)) {
    console.warn(`Falta public/${ruta}. Genéralo con: npm run sfx -- ${nombre}`);
    return null;
  }
  return (
    <Sequence from={desde} name={`sfx ${nombre}`} layout="none">
      <Audio src={staticFile(ruta)} volume={volumen} />
    </Sequence>
  );
};
