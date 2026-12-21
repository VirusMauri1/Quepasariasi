import { COLOR_BASE_CIUDAD, FondoCiudad } from "./Ciudad";
import { COLOR_BASE_COMEDOR, FondoComedor } from "./Comedor";
import { COLOR_BASE_CUARTO, FondoCuarto } from "./Cuarto";
import { COLOR_BASE_ESPACIO, FondoEspacio } from "./Espacio";
import { COLOR_BASE_ESTUDIO, FondoEstudio } from "./Estudio";
import { COLOR_BASE_GIMNASIO, FondoGimnasio } from "./Gimnasio";
import { COLOR_BASE_LAB, FondoLaboratorio } from "./Laboratorio";
import { COLOR_BASE_OBRA, FondoObra } from "./Obra";
import { COLOR_BASE_PARQUE, FondoParque } from "./Parque";
import { COLOR_BASE_PLAYA, FondoPlaya } from "./Playa";
import { COLOR_BASE_POLO, FondoPoloNorte } from "./PoloNorte";
import { COLOR_BASE_TIENDITA, FondoTiendita } from "./Tiendita";

/** Catálogo de fondos: el nombre es el que se usa en el guion (`Fondo: ciudad`). */
export const FONDOS = {
  cuarto: { Componente: FondoCuarto, colorBase: COLOR_BASE_CUARTO, descripcion: "Cuarto de Tito (interior)" },
  ciudad: { Componente: FondoCiudad, colorBase: COLOR_BASE_CIUDAD, descripcion: "Calle de la ciudad de día" },
  laboratorio: { Componente: FondoLaboratorio, colorBase: COLOR_BASE_LAB, descripcion: "Laboratorio de Bit" },
  espacio: { Componente: FondoEspacio, colorBase: COLOR_BASE_ESPACIO, descripcion: "Superficie de la Luna con la Tierra" },
  playa: { Componente: FondoPlaya, colorBase: COLOR_BASE_PLAYA, descripcion: "Playa con mar animado" },
  obra: { Componente: FondoObra, colorBase: COLOR_BASE_OBRA, descripcion: "Obra en construcción con grúas, tierra y pasto (de día)" },
  estudio: { Componente: FondoEstudio, colorBase: COLOR_BASE_ESTUDIO, descripcion: "Estudio de tele de bajo presupuesto: cortina, letrero TV SOLANO, sillón parchado (qps-005)" },
  parque: { Componente: FondoParque, colorBase: COLOR_BASE_PARQUE, descripcion: "Parque de día: caminito de tierra, bancas, faroles, árboles y fuente (qps-006)" },
  tiendita: { Componente: FondoTiendita, colorBase: COLOR_BASE_TIENDITA, descripcion: "Tiendita de abarrotes de Don Toño: anaqueles, refri, mostrador, cortina de tiras (qps-006)" },
  comedor: { Componente: FondoComedor, colorBase: COLOR_BASE_COMEDOR, descripcion: "Sala-comedor familiar de noche: cuadros (foto de bodas), vitrina con vajilla, ventana, reloj de pared y puerta (qps-010)" },
  gimnasio: { Componente: FondoGimnasio, colorBase: COLOR_BASE_GIMNASIO, descripcion: "Gimnasio de barrio: ventanales, espejos, rack de mancuernas, banca con barra, costal de box (qps-009)" },
  "polo-norte": { Componente: FondoPoloNorte, colorBase: COLOR_BASE_POLO, descripcion: "Polo Norte de noche: taller de Santa (casita de troncos con ventana iluminada), nieve, pinos, auroras y foquitos (qps-011)" },
} as const;

export type NombreFondo = keyof typeof FONDOS;
