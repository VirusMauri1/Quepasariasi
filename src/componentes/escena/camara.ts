import { Easing } from "remotion";

/**
 * Cámara virtual en coordenadas del mundo.
 * El piso del escenario está en y = 0 y el centro del escenario en x = 0; "arriba" es y negativo.
 * Un personaje de altura 600 ocupa de y = -600 a y = 0.
 */
export type EstadoCamara = { x: number; y: number; zoom: number; rot: number };

export type Curva = "suave" | "rapido" | "lineal" | "rebote" | "corte";

export type ClaveCamara = Partial<EstadoCamara> & {
  /** Frame (relativo a la escena) en el que la cámara llega a este punto */
  f: number;
  /** Curva para llegar a esta clave desde la anterior. "corte" = salto instantáneo. */
  curva?: Curva;
};

export type Sacudida = { f: number; dur?: number; fuerza?: number };

const CURVAS: Record<Exclude<Curva, "corte">, (t: number) => number> = {
  suave: Easing.bezier(0.45, 0, 0.2, 1),
  rapido: Easing.bezier(0.16, 1, 0.3, 1),
  lineal: (t) => t,
  rebote: Easing.bezier(0.34, 1.5, 0.64, 1),
};

/** Encuadre de referencia: con él, todas las capas del fondo quedan alineadas. */
export const encuadreBase = (ancho: number, alto: number): EstadoCamara =>
  alto > ancho ? { x: 0, y: -470, zoom: 1, rot: 0 } : { x: 0, y: -400, zoom: 1, rot: 0 };

export const camaraEn = (claves: ClaveCamara[], frame: number, base: EstadoCamara): EstadoCamara => {
  if (claves.length === 0) return base;
  const ordenadas = [...claves].sort((a, b) => a.f - b.f);
  const llenas: (EstadoCamara & { f: number; curva: Curva })[] = [];
  let prev = base;
  for (const c of ordenadas) {
    const e: EstadoCamara = {
      x: c.x ?? prev.x,
      y: c.y ?? prev.y,
      zoom: c.zoom ?? prev.zoom,
      rot: c.rot ?? prev.rot,
    };
    llenas.push({ ...e, f: c.f, curva: c.curva ?? "suave" });
    prev = e;
  }
  if (frame <= llenas[0].f) return llenas[0];
  for (let i = 0; i < llenas.length - 1; i++) {
    const a = llenas[i];
    const b = llenas[i + 1];
    if (frame < b.f) {
      if (b.curva === "corte") return a;
      const t = CURVAS[b.curva]((frame - a.f) / Math.max(1, b.f - a.f));
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        // El zoom se interpola en escala logarítmica para que se sienta parejo
        zoom: Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * t),
        rot: a.rot + (b.rot - a.rot) * t,
      };
    }
  }
  return llenas[llenas.length - 1];
};

/** Desplazamiento de pantalla (px) por sacudidas activas. Determinista: mismo frame, mismo resultado. */
export const sacudidaEn = (sacudidas: Sacudida[], frame: number): { x: number; y: number; rot: number } => {
  let x = 0;
  let y = 0;
  let rot = 0;
  for (const s of sacudidas) {
    const dur = s.dur ?? 18;
    const t = frame - s.f;
    if (t < 0 || t >= dur) continue;
    const decae = Math.pow(1 - t / dur, 1.6);
    const fuerza = (s.fuerza ?? 30) * decae;
    x += fuerza * (Math.sin(t * 2.7 + s.f) * 0.7 + Math.sin(t * 5.3) * 0.3);
    y += fuerza * (Math.cos(t * 3.1 + s.f * 0.5) * 0.7 + Math.sin(t * 4.1) * 0.3);
    rot += fuerza * 0.04 * Math.sin(t * 2.2);
  }
  return { x, y, rot };
};

export type Plano = "general" | "conjunto" | "medio" | "primer" | "detalle";

/**
 * Encuadres típicos de cine sobre un punto del escenario.
 * `x` = posición del personaje, `altura` = su altura en el mundo.
 */
export const plano = (
  tipo: Plano,
  { x = 0, altura = 600, vertical = true }: { x?: number; altura?: number; vertical?: boolean } = {},
): Pick<EstadoCamara, "x" | "y" | "zoom"> => {
  switch (tipo) {
    case "general":
      return vertical ? { x, y: -520, zoom: 0.8 } : { x, y: -420, zoom: 0.8 };
    case "conjunto":
      return vertical ? { x, y: -470, zoom: 1 } : { x, y: -400, zoom: 1 };
    case "medio":
      return vertical ? { x, y: -altura * 0.62, zoom: 1.35 } : { x, y: -altura * 0.6, zoom: 1.5 };
    case "primer":
      return vertical ? { x, y: -altura * 0.78, zoom: 2.3 } : { x, y: -altura * 0.78, zoom: 2.6 };
    case "detalle":
    default:
      return { x, y: -altura * 0.75, zoom: 4 };
  }
};
