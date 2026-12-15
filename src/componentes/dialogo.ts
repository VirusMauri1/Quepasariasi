import { staticFile } from "remotion";
import type { Expresion, FormaBoca, NombrePersonaje } from "../personajes";

// El elenco completo vive en src/personajes/elenco.ts
export type { NombrePersonaje };

/** Formato JSON que escribe Rhubarb (`-f json`). */
export type DatosRhubarb = {
  metadata: { soundFile: string; duration: number };
  mouthCues: { start: number; end: number; value: FormaBoca }[];
};

/** Una línea de diálogo tal como se escribe en el episodio. */
export type LineaDialogo = {
  personaje: NombrePersonaje;
  /** Ruta dentro de public/, p. ej. "voces/001-luna/01-tito.mp3". El .json de Rhubarb va al lado. */
  audio: string;
  texto?: string;
  expresion?: Expresion;
  /** Texto de ayuda en pantalla (solo en composiciones de prueba). */
  etiqueta?: string;
  /** Silencio antes de la línea, en segundos. Por defecto `pausa` de cargarDialogo. */
  pausaAntes?: number;
};

/** Línea ya ubicada en el tiempo, con sus formas de boca. */
export type LineaCargada = LineaDialogo & {
  desde: number;
  duracion: number;
  cues: DatosRhubarb["mouthCues"];
};

const rutaJson = (audio: string) => audio.replace(/\.[^.]+$/, ".json");

/**
 * Lee el .json de Rhubarb de cada línea y las pone una tras otra.
 * Pensado para usarse en `calculateMetadata`, así la duración de la composición sale del audio.
 */
export const cargarDialogo = async (
  lineas: LineaDialogo[],
  fps: number,
  { pausa = 0.35, inicio = 0.5 } = {},
): Promise<{ lineas: LineaCargada[]; duracionEnFrames: number }> => {
  const datos = await Promise.all(
    lineas.map(async (l) => {
      const r = await fetch(staticFile(rutaJson(l.audio)));
      if (!r.ok) {
        throw new Error(
          `Falta la boca de ${l.audio}. Genera el .json con: npm run boca -- public/${l.audio}`,
        );
      }
      return (await r.json()) as DatosRhubarb;
    }),
  );

  let cursor = Math.round(inicio * fps);
  const cargadas = lineas.map((l, i) => {
    cursor += i === 0 ? 0 : Math.round((l.pausaAntes ?? pausa) * fps);
    const duracion = Math.ceil(datos[i].metadata.duration * fps);
    const linea: LineaCargada = { ...l, desde: cursor, duracion, cues: datos[i].mouthCues };
    cursor += duracion;
    return linea;
  });
  return { lineas: cargadas, duracionEnFrames: cursor + Math.round(inicio * fps) };
};

/** Forma de boca en el segundo `t` de un audio. */
export const formaEnTiempo = (cues: DatosRhubarb["mouthCues"], t: number): FormaBoca => {
  let bajo = 0;
  let alto = cues.length - 1;
  while (bajo <= alto) {
    const medio = (bajo + alto) >> 1;
    const c = cues[medio];
    if (t < c.start) alto = medio - 1;
    else if (t >= c.end) bajo = medio + 1;
    else return c.value;
  }
  return "X";
};

/** Línea que está sonando en `frame` (o undefined si hay silencio). */
export const lineaActual = (lineas: LineaCargada[], frame: number) =>
  lineas.find((l) => frame >= l.desde && frame < l.desde + l.duracion);

/** Boca de un personaje en `frame`: la de su línea si está hablando, "X" si no. */
export const bocaDe = (
  lineas: LineaCargada[],
  personaje: NombrePersonaje,
  frame: number,
  fps: number,
): FormaBoca => {
  const l = lineas.find(
    (x) => x.personaje === personaje && frame >= x.desde && frame < x.desde + x.duracion,
  );
  return l ? formaEnTiempo(l.cues, (frame - l.desde) / fps) : "X";
};
