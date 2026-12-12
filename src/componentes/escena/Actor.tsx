import React from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { Bit, Michi, PropsPersonaje, Tito } from "../../personajes";

/**
 * Movimientos que se pueden encadenar. Cada uno empieza en `desde` (frame de la escena)
 * y su efecto se queda al terminar (si camina 300 px, se queda 300 px más allá).
 */
export type Movimiento =
  | { tipo: "entrar"; desde: number; dur?: number; dx?: number }
  | { tipo: "salir"; desde: number; dur?: number; dx?: number }
  | { tipo: "caminar"; desde: number; dur?: number; dx: number }
  | { tipo: "saltar"; desde: number; dur?: number; altura?: number }
  | { tipo: "caer"; desde: number; dur?: number; altura?: number }
  | { tipo: "volar"; desde: number; dur?: number; dx?: number; dy?: number; giros?: number }
  | { tipo: "flotar"; desde: number; dur?: number; altura?: number }
  | { tipo: "temblar"; desde: number; dur?: number; fuerza?: number }
  | { tipo: "aparecer"; desde: number; dur?: number }
  | { tipo: "desaparecer"; desde: number; dur?: number }
  | { tipo: "rebotar"; desde: number; dur?: number };

type Efecto = { dx: number; dy: number; rot: number; sx: number; sy: number; escala: number; opacidad: number };
const NEUTRO: Efecto = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, escala: 1, opacidad: 1 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);
const entradaAcel = Easing.bezier(0.5, 0, 0.9, 0.5);
const pop = Easing.bezier(0.34, 1.7, 0.64, 1);

/** Saltitos al caminar: la caricatura no mueve las piernas, rebota. */
const saltitos = (q: number, pasos: number, alto = 38) => -Math.abs(Math.sin(q * Math.PI * pasos)) * alto;

const efectoDe = (m: Movimiento, frame: number, fps: number): Efecto => {
  const t = frame - m.desde;
  const e: Efecto = { ...NEUTRO };
  switch (m.tipo) {
    case "entrar": {
      const dur = m.dur ?? 28;
      const dx = m.dx ?? -1000;
      const q = salida(clamp01(t / dur));
      e.dx = dx * (1 - q);
      if (t >= 0 && t < dur) e.dy = saltitos(clamp01(t / dur), 4);
      return e;
    }
    case "salir": {
      const dur = m.dur ?? 24;
      const dx = m.dx ?? 1000;
      const q = entradaAcel(clamp01(t / dur));
      e.dx = dx * q;
      if (t >= 0 && t < dur) e.dy = saltitos(clamp01(t / dur), 3);
      return e;
    }
    case "caminar": {
      const dur = m.dur ?? Math.max(16, Math.abs(m.dx) / 22);
      const lin = clamp01(t / dur);
      e.dx = m.dx * Easing.bezier(0.4, 0, 0.6, 1)(lin);
      if (t >= 0 && t < dur) e.dy = saltitos(lin, Math.max(2, Math.round(Math.abs(m.dx) / 140)), 30);
      return e;
    }
    case "saltar": {
      const dur = m.dur ?? 26;
      const alto = m.altura ?? 240;
      if (t < 0 || t >= dur) return e;
      const u = t / dur;
      if (u < 0.18) {
        const k = Math.sin((u / 0.18) * Math.PI * 0.5);
        e.sy = 1 - 0.18 * k;
        e.sx = 1 + 0.12 * k;
      } else if (u < 0.82) {
        const v = (u - 0.18) / 0.64;
        e.dy = -alto * Math.sin(v * Math.PI);
        e.sy = 1 + 0.12 * Math.cos(v * Math.PI) * (v < 0.5 ? 1 : -0.6);
        e.sx = 2 - e.sy;
      } else {
        const k = Math.sin(((u - 0.82) / 0.18) * Math.PI);
        e.sy = 1 - 0.16 * k;
        e.sx = 1 + 0.12 * k;
      }
      return e;
    }
    case "caer": {
      const dur = m.dur ?? 20;
      const alto = m.altura ?? 1500;
      if (t < 0) {
        e.dy = -alto;
        e.opacidad = 0;
        return e;
      }
      if (t < dur) {
        const q = t / dur;
        e.dy = -alto * (1 - q * q);
        e.sy = 1.18;
        e.sx = 0.88;
        return e;
      }
      const k = t - dur;
      if (k < 14) {
        const amort = Math.exp(-k / 4) * Math.cos(k * 0.9);
        e.sy = 1 - 0.3 * amort;
        e.sx = 1 + 0.22 * amort;
      }
      return e;
    }
    case "volar": {
      const dur = m.dur ?? 30;
      if (t < 0) return e;
      const q = Math.pow(clamp01(t / dur), 1.7);
      e.dx = (m.dx ?? 1500) * q;
      e.dy = (m.dy ?? -1300) * q;
      e.rot = (m.giros ?? 2) * 360 * q;
      e.escala = 1 - 0.35 * q;
      return e;
    }
    case "flotar": {
      const dur = m.dur ?? 40;
      if (t < 0) return e;
      const q = salida(clamp01(t / dur));
      const seg = t / fps;
      e.dy = -(m.altura ?? 160) * q + Math.sin(seg * 2.2) * 16 * q;
      e.rot = Math.sin(seg * 1.4) * 6 * q;
      return e;
    }
    case "temblar": {
      const dur = m.dur ?? 20;
      if (t < 0 || t >= dur) return e;
      e.dx = Math.sin(t * 2.6) * (m.fuerza ?? 9) * (1 - t / dur);
      return e;
    }
    case "aparecer": {
      const dur = m.dur ?? 14;
      if (t < 0) {
        e.escala = 0;
        e.opacidad = 0;
        return e;
      }
      e.escala = Math.max(0.001, pop(clamp01(t / dur)));
      return e;
    }
    case "desaparecer": {
      const dur = m.dur ?? 10;
      if (t < 0) return e;
      const q = clamp01(t / dur);
      e.escala = Math.max(0.001, 1 - Easing.bezier(0.6, -0.4, 0.8, 0.6)(q));
      e.opacidad = q >= 1 ? 0 : 1;
      return e;
    }
    case "rebotar": {
      const dur = m.dur ?? 10;
      if (t < 0 || t >= dur) return e;
      const k = Math.sin((t / dur) * Math.PI);
      e.sy = 1 - 0.1 * k;
      e.sx = 1 + 0.07 * k;
      return e;
    }
  }
};

const combinar = (movs: Movimiento[], frame: number, fps: number): Efecto =>
  movs.reduce<Efecto>((acc, m) => {
    const e = efectoDe(m, frame, fps);
    return {
      dx: acc.dx + e.dx,
      dy: acc.dy + e.dy,
      rot: acc.rot + e.rot,
      sx: acc.sx * e.sx,
      sy: acc.sy * e.sy,
      escala: acc.escala * e.escala,
      opacidad: acc.opacidad * e.opacidad,
    };
  }, NEUTRO);

const COMPONENTES = { tito: Tito, bit: Bit, michi: Michi };

export type PropsActor = Omit<PropsPersonaje, "sombra"> & {
  personaje: keyof typeof COMPONENTES;
  /** Posición de los pies en el mundo */
  x: number;
  y?: number;
  movimientos?: Movimiento[];
  /** Frame desde el que queda congelado en un bloque de hielo (y hasta cuándo) */
  congelado?: { desde: number; hasta?: number };
  /** Solo se dibuja entre estos frames [desde, hasta) — útil para "reiniciar" a un personaje después de volar */
  entre?: [number, number];
};

/** Un personaje parado en el escenario, con movimientos encadenables y sombra que se queda en el piso. */
export const Actor: React.FC<PropsActor> = ({
  personaje,
  x,
  y = 0,
  movimientos = [],
  congelado,
  altura = 600,
  entre,
  ...resto
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = combinar(movimientos, frame, fps);
  const Comp = COMPONENTES[personaje];
  const ancho = (altura * 2) / 3;
  const pies = altura * (582 / 600);
  const elevacion = Math.max(0, -e.dy);
  const sombraEscala = Math.max(0.15, 1 - elevacion / 700) * e.escala;
  const hielo =
    congelado && frame >= congelado.desde && (congelado.hasta === undefined || frame < congelado.hasta)
      ? pop(clamp01((frame - congelado.desde) / 10))
      : 0;

  if (e.opacidad <= 0) return null;
  if (entre && (frame < entre[0] || frame >= entre[1])) return null;

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x + e.dx - ancho * 0.36,
          top: y - altura * 0.025,
          width: ancho * 0.72,
          height: altura * 0.05,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.16)",
          transform: `scale(${sombraEscala})`,
          opacity: e.opacidad,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x + e.dx - ancho / 2,
          top: y + e.dy - pies,
          width: ancho,
          height: altura,
          transformOrigin: `50% ${e.rot !== 0 ? 55 : 97}%`,
          transform: `rotate(${e.rot}deg) scale(${e.sx * e.escala}, ${e.sy * e.escala})`,
          opacity: e.opacidad,
        }}
      >
        <div style={{ filter: hielo > 0 ? "saturate(0.35) brightness(1.15) hue-rotate(-15deg)" : undefined }}>
          <Comp {...resto} altura={altura} sombra={false} />
        </div>
        {hielo > 0 ? <BloqueHielo ancho={ancho} altura={altura} escala={hielo} /> : null}
      </div>
    </>
  );
};

const BloqueHielo: React.FC<{ ancho: number; altura: number; escala: number }> = ({ ancho, altura, escala }) => (
  <svg
    viewBox="0 0 400 600"
    width={ancho}
    height={altura}
    style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: `scale(${escala})`, transformOrigin: "50% 97%" }}
  >
    <rect x={40} y={40} width={320} height={550} rx={36} fill="#BDEBFF" fillOpacity={0.45} stroke="#E9FAFF" strokeWidth={10} />
    <rect x={40} y={40} width={320} height={550} rx={36} fill="none" stroke="#1F1B2E" strokeWidth={5} strokeOpacity={0.6} />
    <path d="M 80 90 L 80 260" stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={16} strokeLinecap="round" />
    <path d="M 110 90 L 110 160" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={10} strokeLinecap="round" />
    <path d="M 300 420 L 330 380 M 300 470 L 320 450" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={8} strokeLinecap="round" />
    <path d="M 40 520 Q 120 500 200 530 T 360 520" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={6} fill="none" />
  </svg>
);

/** Elige un valor según el frame: segun(frame, [[0, "neutral"], [60, "asustado"]]). */
export const segun = <T,>(frame: number, tramos: [number, T][]): T => {
  let valor = tramos[0][1];
  for (const [desde, v] of tramos) if (frame >= desde) valor = v;
  return valor;
};
