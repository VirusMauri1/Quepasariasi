import { getStaticFiles, staticFile } from "remotion";
import type { DatosRhubarb, LineaCargada } from "../dialogo";
import { DatosEpisodio, EscenaDatos, REGLAS, rutaAudio } from "./datos";

/*
 * Convierte lineas.json en una línea de tiempo: cuánto dura cada escena, dónde empieza cada línea
 * y dónde caen las transiciones. Todo sale de la duración real de los audios, así que al regenerar
 * una voz el video se reacomoda solo.
 *
 * Garantías:
 * - Ninguna línea de diálogo queda debajo de una transición (las escenas se alargan lo necesario).
 * - Si falta el audio de una línea, se estima su duración por cantidad de palabras y el video
 *   se puede previsualizar igual (sin voz). Studio avisa cuántas faltan.
 */

export type LineaPlan = LineaCargada & { id: string; escena: string; estimada: boolean };

export type EscenaPlan = {
  id: string;
  datos: EscenaDatos;
  /** Frame global en el que empieza la escena */
  inicio: number;
  duracion: number;
  /** Frames que dura la transición de entrada / salida (0 si no hay) */
  entrada: number;
  salida: number;
  /** Tiempo local (dentro de la escena) de cada línea */
  lineas: Record<string, { desde: number; hasta: number; personaje: string }>;
};

export type Plan = {
  episodio: DatosEpisodio;
  escenas: EscenaPlan[];
  lineas: LineaPlan[];
  duracion: number;
  faltan: string[];
};

const palabras = (t: string) => t.split(/\s+/).filter(Boolean).length;

const cargarLinea = async (ruta: string, existentes: Set<string>) => {
  const json = ruta.replace(/\.mp3$/, ".json");
  if (!existentes.has(ruta) || !existentes.has(json)) return null;
  const r = await fetch(staticFile(json));
  if (!r.ok) return null;
  return (await r.json()) as DatosRhubarb;
};

export const planificar = async (ep: DatosEpisodio): Promise<Plan> => {
  const fps = REGLAS.fps;
  const s = (seg: number) => Math.round(seg * fps);
  const existentes = new Set(getStaticFiles().map((f) => f.name));
  const faltan: string[] = [];

  const durTrans = ep.escenas.map((e, i) =>
    i < ep.escenas.length - 1 && e.transicion ? REGLAS.transiciones[e.transicion] : 0,
  );

  const escenas: EscenaPlan[] = [];
  const lineas: LineaPlan[] = [];
  let inicio = 0;

  for (let k = 0; k < ep.escenas.length; k++) {
    const e = ep.escenas[k];
    const entrada = k > 0 ? durTrans[k - 1] : 0;
    const salida = durTrans[k];
    let cursor = Math.max(s(e.antes ?? REGLAS.antes), entrada + 4);
    const locales: EscenaPlan["lineas"] = {};

    for (let i = 0; i < e.lineas.length; i++) {
      const l = e.lineas[i];
      if (i > 0) cursor += s(l.pausaAntes ?? REGLAS.pausa);
      const audio = rutaAudio(ep.id, l);
      const datos = await cargarLinea(audio, existentes);
      const pps = REGLAS.palabrasPorSegundo[l.personaje] ?? 2.4;
      const segundos = datos ? datos.metadata.duration : palabras(l.texto) / pps + 0.3;
      if (!datos) faltan.push(audio);
      const dur = Math.ceil(segundos * fps);
      locales[l.id] = { desde: cursor, hasta: cursor + dur, personaje: l.personaje };
      lineas.push({
        id: l.id,
        escena: e.id,
        personaje: l.personaje,
        audio,
        texto: l.texto,
        desde: inicio + cursor,
        duracion: dur,
        cues: datos?.mouthCues ?? [],
        estimada: !datos,
      });
      cursor += dur;
    }

    let duracion = e.lineas.length
      ? cursor + Math.max(s(e.despues ?? REGLAS.despues), salida + 4)
      : Math.max(entrada + salida + 10, s(e.minimo ?? 2));
    duracion = Math.max(duracion, s(e.minimo ?? 0));

    escenas.push({ id: e.id, datos: e, inicio, duracion, entrada, salida, lineas: locales });
    inicio += duracion - salida;
  }

  const ultima = escenas[escenas.length - 1];
  return { episodio: ep, escenas, lineas, duracion: ultima.inicio + ultima.duracion, faltan };
};
