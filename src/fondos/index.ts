import { COLOR_BASE_CIUDAD, FondoCiudad } from "./Ciudad";
import { COLOR_BASE_CUARTO, FondoCuarto } from "./Cuarto";
import { COLOR_BASE_ESPACIO, FondoEspacio } from "./Espacio";
import { COLOR_BASE_ESTUDIO, FondoEstudio } from "./Estudio";
import { COLOR_BASE_LAB, FondoLaboratorio } from "./Laboratorio";
import { COLOR_BASE_OBRA, FondoObra } from "./Obra";
import { COLOR_BASE_PLAYA, FondoPlaya } from "./Playa";

/** Catálogo de fondos: el nombre es el que se usa en el guion (`Fondo: ciudad`). */
export const FONDOS = {
  cuarto: { Componente: FondoCuarto, colorBase: COLOR_BASE_CUARTO, descripcion: "Cuarto de Tito (interior)" },
  ciudad: { Componente: FondoCiudad, colorBase: COLOR_BASE_CIUDAD, descripcion: "Calle de la ciudad de día" },
  laboratorio: { Componente: FondoLaboratorio, colorBase: COLOR_BASE_LAB, descripcion: "Laboratorio de Bit" },
  espacio: { Componente: FondoEspacio, colorBase: COLOR_BASE_ESPACIO, descripcion: "Superficie de la Luna con la Tierra" },
  playa: { Componente: FondoPlaya, colorBase: COLOR_BASE_PLAYA, descripcion: "Playa con mar animado" },
  obra: { Componente: FondoObra, colorBase: COLOR_BASE_OBRA, descripcion: "Obra en construcción con grúas, tierra y pasto (de día)" },
  estudio: { Componente: FondoEstudio, colorBase: COLOR_BASE_ESTUDIO, descripcion: "Estudio de tele de bajo presupuesto: cortina, letrero TV SOLANO, sillón parchado (qps-005)" },
} as const;

export type NombreFondo = keyof typeof FONDOS;
