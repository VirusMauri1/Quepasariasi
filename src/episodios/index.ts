import type React from "react";
import type { CalculateMetadataFunction } from "remotion";
import type { PropsEpisodio } from "../componentes/episodio/Episodio";
import * as PlantillaHistoria from "./_plantillas/Historia";
import * as PlantillaQps from "./_plantillas/QuePasariaSi";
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
  // @registrar-episodios (no borrar: aquí se insertan los episodios nuevos)
];
