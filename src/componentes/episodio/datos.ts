import type { NombrePersonaje } from "../dialogo";
import type { NombreTransicion } from "../transiciones";
import { NOMBRES_PERSONAJES } from "../../personajes/elenco";
import reglas from "./reglas.json";

/**
 * Formato de `episodios/<id>/lineas.json`: la fuente de verdad del diálogo de un episodio.
 * Lo leen el video (src/episodios/<id>.tsx) y el script `npm run episodio -- voces <id>`.
 */

export type TipoVideo = "que-pasaria-si" | "historia";

export type LineaDatos = {
  /** "01", "02"… único en el episodio; el audio queda en voces/<episodio>/<id>-<personaje>.mp3 */
  id: string;
  personaje: NombrePersonaje;
  texto: string;
  /** Silencio antes de esta línea, en segundos (por defecto reglas.pausa) */
  pausaAntes?: number;
};

export type EscenaDatos = {
  /** Nombre corto: "gancho", "dato-mareas", "consecuencia-1"… */
  id: string;
  /** Fondo del catálogo (src/fondos/index.ts) — informativo, la escena lo usa en su código */
  fondo?: string;
  /** Segundos de acción antes de la primera línea (entradas, explosiones…). Por defecto reglas.antes */
  antes?: number;
  /** Segundos después de la última línea (reacciones). Por defecto reglas.despues */
  despues?: number;
  /** Duración mínima en segundos (para escenas con poco o nada de diálogo) */
  minimo?: number;
  /** Transición hacia la escena siguiente */
  transicion?: NombreTransicion;
  /** Bajar los subtítulos al pie (escenas con gráficas o texto grande en el centro) */
  subtitulosAbajo?: boolean;
  lineas: LineaDatos[];
};

export type DatosEpisodio = {
  id: string;
  tipo: TipoVideo;
  titulo: string;
  /** Solo "historia": la votación del final */
  votacion?: { pregunta: string; opciones: string[] };
  /** Solo "historia" desde la parte 2: qué se eligió antes (para la recapitulación) */
  anterior?: { resumen: string; ganadora: string; porcentaje?: number };
  escenas: EscenaDatos[];
};

const PERSONAJES: string[] = NOMBRES_PERSONAJES;
const TRANSICIONES = Object.keys(reglas.transiciones);

/** Valida el JSON del episodio y explica en español qué está mal. */
export const leerEpisodio = (json: unknown): DatosEpisodio => {
  const ep = json as DatosEpisodio;
  const errores: string[] = [];
  if (!ep?.id || !/^(qps|hist)-\d{3}-[a-z0-9-]+$/.test(ep.id)) errores.push(`id "${ep?.id}" debe ser qps-NNN-slug o hist-NNN-slug`);
  if (ep?.tipo !== "que-pasaria-si" && ep?.tipo !== "historia") errores.push(`tipo "${ep?.tipo}" debe ser "que-pasaria-si" o "historia"`);
  if (ep?.tipo === "que-pasaria-si" && ep.votacion) errores.push(`los "¿Qué pasaría si?" no llevan votación final (eso es de las historias)`);
  if (ep?.tipo === "historia" && (!ep.votacion || ep.votacion.opciones.length < 2 || ep.votacion.opciones.length > 3)) {
    errores.push("las historias necesitan votacion con 2 o 3 opciones");
  }
  if (!Array.isArray(ep?.escenas) || ep.escenas.length === 0) errores.push("faltan escenas");
  const idsEscena = new Set<string>();
  const idsLinea = new Set<string>();
  for (const e of ep?.escenas ?? []) {
    if (idsEscena.has(e.id)) errores.push(`escena repetida: ${e.id}`);
    idsEscena.add(e.id);
    if (e.transicion && !TRANSICIONES.includes(e.transicion)) errores.push(`escena ${e.id}: transición "${e.transicion}" no existe (${TRANSICIONES.join(", ")})`);
    for (const l of e.lineas ?? []) {
      if (idsLinea.has(l.id)) errores.push(`línea repetida: ${l.id}`);
      idsLinea.add(l.id);
      if (!PERSONAJES.includes(l.personaje)) errores.push(`línea ${l.id}: personaje "${l.personaje}" no existe`);
      if (!l.texto?.trim()) errores.push(`línea ${l.id}: sin texto`);
    }
  }
  if (errores.length) throw new Error(`lineas.json de ${ep?.id ?? "?"} tiene problemas:\n- ${errores.join("\n- ")}`);
  return ep;
};

export const rutaAudio = (episodio: string, l: Pick<LineaDatos, "id" | "personaje">) => `voces/${episodio}/${l.id}-${l.personaje}.mp3`;

export const REGLAS = reglas;
