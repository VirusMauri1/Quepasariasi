import type React from "react";
import { Bigotes } from "./Bigotes";
import { Bit } from "./Bit";
import { Chela } from "./Chela";
import { Kevin } from "./Kevin";
import { Lu } from "./Lu";
import { Michi } from "./Michi";
import { Sofi } from "./Sofi";
import { Tito } from "./Tito";
import { Tono } from "./Tono";
import { Vale } from "./Vale";
import type { PropsPersonaje } from "./tipos";

/*
 * El elenco completo. La clave es el nombre que se usa en guiones (en mayúsculas), lineas.json,
 * <Actor personaje="…">, scripts/voces.json y src/componentes/episodio/reglas.json.
 * Para agregar un personaje: su componente en src/personajes/, una entrada aquí, su velocidad de voz
 * en reglas.json y su voz en scripts/voces.json.
 */
export const ELENCO = {
  tito: { nombre: "Tito", Componente: Tito, altura: 580, tipo: "principal", rol: "El curioso: hace la pregunta y propone las ideas absurdas" },
  bit: { nombre: "Bit", Componente: Bit, altura: 560, tipo: "principal", rol: "Robot sarcástico: explica con datos" },
  michi: { nombre: "Michi", Componente: Michi, altura: 470, tipo: "principal", rol: "Gato dramático: sufre las consecuencias" },
  chela: { nombre: "Abuela Chela", Componente: Chela, altura: 480, tipo: "secundario", rol: "Abuela de Tito: 'en mis tiempos', pasado misterioso, bastón-arma" },
  vale: { nombre: "Vale", Componente: Vale, altura: 560, tipo: "secundario", rol: "Inventora del barrio: sus máquinas arrancan los desastres; rival de Bit" },
  lu: { nombre: "Lu", Componente: Lu, altura: 565, tipo: "secundario", rol: "Siempre grabando: la opinión de internet y 'el chat' en las historias" },
  sofi: { nombre: "Sofi", Componente: Sofi, altura: 600, tipo: "secundario", rol: "Deportista intensa: todo es competencia, prueba los límites físicos" },
  kevin: { nombre: "Kevin", Componente: Kevin, altura: 590, tipo: "secundario", rol: "'Lo vi en un video': dice el mito que Bit desmiente" },
  tono: { nombre: "Don Toño", Componente: Tono, altura: 560, tipo: "secundario", rol: "El de la tiendita: vende de todo y sabe todos los chismes" },
  bigotes: { nombre: "Bigotes", Componente: Bigotes, altura: 480, tipo: "secundario", rol: "Gato callejero rudo: rival de Michi y villano de las historias" },
} as const satisfies Record<
  string,
  { nombre: string; Componente: React.FC<PropsPersonaje>; altura: number; tipo: "principal" | "secundario"; rol: string }
>;

export type NombrePersonaje = keyof typeof ELENCO;
export const NOMBRES_PERSONAJES = Object.keys(ELENCO) as NombrePersonaje[];
