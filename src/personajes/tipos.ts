// Formas de boca de Rhubarb Lip Sync (https://github.com/DanielSWolf/rhubarb-lip-sync)
// A: M/B/P cerrada · B: dientes juntos (K, S, T, I) · C: abierta (E) · D: muy abierta (A)
// E: redondeada (O) · F: fruncida (U, W) · G: F/V · H: L (lengua arriba) · X: reposo
export type FormaBoca = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "X";

export type Expresion =
  | "neutral"
  | "feliz"
  | "sorprendido"
  | "molesto"
  | "asustado"
  | "picaro"
  | "dormido";

export type Pose = "normal" | "senalar" | "panico" | "pensar";

export const FORMAS_BOCA: FormaBoca[] = ["A", "B", "C", "D", "E", "F", "G", "H", "X"];
export const EXPRESIONES: Expresion[] = [
  "neutral",
  "feliz",
  "sorprendido",
  "molesto",
  "asustado",
  "picaro",
  "dormido",
];
export const POSES: Pose[] = ["normal", "senalar", "panico", "pensar"];

export type PropsPersonaje = {
  expresion?: Expresion;
  pose?: Pose;
  boca?: FormaBoca;
  /** Hacia dónde mira: -1 izquierda, 0 al frente, 1 derecha */
  mirar?: number;
  /** Alto del personaje en px (el ancho es 2/3 del alto) */
  altura?: number;
  /** Desfase para que parpadeo y respiración no estén sincronizados entre personajes */
  semilla?: number;
  /** Espejo horizontal (para que mire hacia el otro lado) */
  voltear?: boolean;
  /** Dibuja su propia sombra en el piso (desactívala si el personaje salta o vuela: <Actor> pone la suya) */
  sombra?: boolean;
  /** Disfraz encima de su ropa (no todos los personajes lo tienen): Tito → "santa", Michi → "duende" (qps-011) */
  disfraz?: Disfraz;
};

export type Disfraz = "santa" | "duende";

export type Punto = [number, number];

export type PoseBrazos = {
  izq: { codo: Punto; mano: Punto };
  der: { codo: Punto; mano: Punto };
  dedo?: "izq" | "der";
};
