import type React from "react";
import type { CalculateMetadataFunction } from "remotion";
import type { PropsEpisodio } from "../componentes/episodio/Episodio";
import * as PlantillaHistoria from "./_plantillas/Historia";
import * as PlantillaQps from "./_plantillas/QuePasariaSi";
import * as Qps001AgarrarLaPala from "./qps-001-agarrar-la-pala";
import * as Qps002LograrasPonerla from "./qps-002-lograras-ponerla";
import * as Qps003LlaveAlGato from "./qps-003-llave-al-gato";
import * as Qps004DejarDeBanarte from "./qps-004-dejar-de-banarte";
import * as Qps005TvSolano from "./qps-005-tv-solano";
import * as Qps006SerPaloma from "./qps-006-ser-paloma";
import * as Qps007NoDesvelarte from "./qps-007-no-desvelarte";
import * as Qps008SinIa from "./qps-008-sin-ia";
import * as Qps009SinDesodorante from "./qps-009-sin-desodorante";
import * as Qps010NoviaEnNavidad from "./qps-010-novia-en-navidad";
import * as Qps011SantaFordFiesta from "./qps-011-santa-ford-fiesta";
import * as Qps012EspecialNavidad from "./qps-012-especial-navidad";
// @importar-episodios (no borrar: aquí se insertan los imports nuevos)

/*
 * Catálogo de episodios que aparecen en Remotion Studio (Root.tsx los registra solos).
 * `npm run episodio -- nuevo …` añade las líneas automáticamente; también se pueden añadir a mano.
 * El id de la composición es el id del episodio (qps-NNN-slug / hist-NNN-slug).
 */

type Modulo = { Video: React.FC<PropsEpisodio>; metadata: CalculateMetadataFunction<PropsEpisodio> };
export type EntradaEpisodio = { id: string; tipo: "que-pasaria-si" | "historia" | "plantilla"; modulo: Modulo };

export const EPISODIOS: EntradaEpisodio[] = [
  { id: "plantilla-qps", tipo: "plantilla", modulo: PlantillaQps },
  { id: "plantilla-historia", tipo: "plantilla", modulo: PlantillaHistoria },
  { id: "qps-001-agarrar-la-pala", tipo: "que-pasaria-si", modulo: Qps001AgarrarLaPala },
  { id: "qps-002-lograras-ponerla", tipo: "que-pasaria-si", modulo: Qps002LograrasPonerla },
  { id: "qps-003-llave-al-gato", tipo: "que-pasaria-si", modulo: Qps003LlaveAlGato },
  { id: "qps-004-dejar-de-banarte", tipo: "que-pasaria-si", modulo: Qps004DejarDeBanarte },
  { id: "qps-005-tv-solano", tipo: "que-pasaria-si", modulo: Qps005TvSolano },
  { id: "qps-006-ser-paloma", tipo: "que-pasaria-si", modulo: Qps006SerPaloma },
  { id: "qps-007-no-desvelarte", tipo: "que-pasaria-si", modulo: Qps007NoDesvelarte },
  { id: "qps-008-sin-ia", tipo: "que-pasaria-si", modulo: Qps008SinIa },
  { id: "qps-009-sin-desodorante", tipo: "que-pasaria-si", modulo: Qps009SinDesodorante },
  { id: "qps-010-novia-en-navidad", tipo: "que-pasaria-si", modulo: Qps010NoviaEnNavidad },
  { id: "qps-011-santa-ford-fiesta", tipo: "que-pasaria-si", modulo: Qps011SantaFordFiesta },
  { id: "qps-012-especial-navidad", tipo: "que-pasaria-si", modulo: Qps012EspecialNavidad },
  // @registrar-episodios (no borrar: aquí se insertan los episodios nuevos)
];
