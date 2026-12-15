import { Expresion } from "./tipos";

export const LINEA = "#1F1B2E";
export const GROSOR = 5;

/** 0 = ojo abierto, 1 = cerrado. Parpadeo automático cada ~3.5 s. */
export const parpadeo = (frame: number, semilla = 0): number => {
  const periodo = 100 + ((semilla * 17) % 40);
  const t = (frame + semilla * 31) % periodo;
  if (t >= 6) return 0;
  return 1 - Math.abs(t - 3) / 3;
};

/** Onda suave entre -1 y 1 para la respiración/idle. */
export const respirar = (frame: number, fps: number, semilla = 0, hz = 0.35): number =>
  Math.sin(((frame + semilla * 20) / fps) * Math.PI * 2 * hz);

/** Segmento superior de una elipse, desde arriba hasta la fracción f (0..1) de su alto. */
export const segmentoSuperior = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  f: number,
): string => {
  const c = Math.min(0.999, Math.max(0.001, f));
  const y0 = cy - ry + 2 * ry * c;
  const dy = (y0 - cy) / ry;
  const hw = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
  const largo = c > 0.5 ? 1 : 0;
  return `M ${cx - hw} ${y0} A ${rx} ${ry} 0 ${largo} 1 ${cx + hw} ${y0} Z`;
};

/** Segmento inferior de una elipse, desde abajo hasta la fracción f de su alto. */
export const segmentoInferior = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  f: number,
): string => {
  const c = Math.min(0.999, Math.max(0.001, f));
  const y0 = cy + ry - 2 * ry * c;
  const dy = (y0 - cy) / ry;
  const hw = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
  const largo = c > 0.5 ? 1 : 0;
  return `M ${cx - hw} ${y0} A ${rx} ${ry} 0 ${largo} 0 ${cx + hw} ${y0} Z`;
};

type ParamsExpresion = {
  /** Párpado base (0 abierto, 1 cerrado) */
  cierre: number;
  /** Escala de la pupila */
  pupila: number;
  /** Escala del alto del ojo */
  altoOjo: number;
  /** Altura de cada ceja respecto al ojo, en múltiplos del radio vertical (negativo = arriba).
   * [interior, exterior] para la ceja izquierda y la derecha (izquierda de la pantalla). */
  cejaIzq: [number, number];
  cejaDer: [number, number];
  sudor: boolean;
};

export const EXPR: Record<Expresion, ParamsExpresion> = {
  neutral: { cierre: 0.18, pupila: 1, altoOjo: 1, cejaIzq: [-1.4, -1.4], cejaDer: [-1.4, -1.4], sudor: false },
  feliz: { cierre: 0.08, pupila: 1.05, altoOjo: 1, cejaIzq: [-1.6, -1.5], cejaDer: [-1.6, -1.5], sudor: false },
  sorprendido: { cierre: 0, pupila: 0.6, altoOjo: 1.15, cejaIzq: [-1.85, -1.75], cejaDer: [-1.85, -1.75], sudor: false },
  molesto: { cierre: 0.45, pupila: 1, altoOjo: 0.95, cejaIzq: [-1.0, -1.6], cejaDer: [-1.0, -1.6], sudor: false },
  asustado: { cierre: 0, pupila: 0.5, altoOjo: 1.1, cejaIzq: [-1.85, -1.3], cejaDer: [-1.85, -1.3], sudor: true },
  dormido: { cierre: 1, pupila: 1, altoOjo: 1, cejaIzq: [-1.2, -1.2], cejaDer: [-1.2, -1.2], sudor: false },
  picaro: { cierre: 0.5, pupila: 1, altoOjo: 1, cejaIzq: [-1.3, -1.3], cejaDer: [-1.95, -1.85], sudor: false },
};
