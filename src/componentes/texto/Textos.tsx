import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { LineaCargada } from "../dialogo";
import { AMARILLO, contorno, FUENTE_TEXTO, FUENTE_TITULO, TINTA } from "../fuentes";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);

// ---------- Subtítulos estilo TikTok ----------

type Palabra = { texto: string; desde: number; hasta: number };

/** Reparte el tiempo de la línea entre sus palabras, según su largo. */
const palabrasConTiempo = (texto: string, desde: number, duracion: number): Palabra[] => {
  const ps = texto.split(/\s+/).filter(Boolean);
  const pesos = ps.map((p) => p.replace(/[^\p{L}\p{N}]/gu, "").length + 2);
  const total = pesos.reduce((a, b) => a + b, 0);
  let cursor = desde;
  return ps.map((p, i) => {
    const d = (pesos[i] / total) * duracion;
    const w = { texto: p, desde: cursor, hasta: cursor + d };
    cursor += d;
    return w;
  });
};

/** Agrupa en bloques cortos (máx. `porBloque` palabras), cortando también en puntuación. */
const enBloques = (ps: Palabra[], porBloque: number): Palabra[][] => {
  const bloques: Palabra[][] = [];
  let actual: Palabra[] = [];
  for (const p of ps) {
    actual.push(p);
    if (actual.length >= porBloque || /[.!?…,:]$/.test(p.texto)) {
      bloques.push(actual);
      actual = [];
    }
  }
  if (actual.length) bloques.push(actual);
  return bloques;
};

/**
 * Subtítulos grandes, por bloques de pocas palabras, con la palabra que suena resaltada.
 * Recibe las líneas del diálogo (ya cargadas con su tiempo).
 */
export const Subtitulos: React.FC<{
  lineas: Pick<LineaCargada, "texto" | "desde" | "duracion">[];
  porBloque?: number;
  /** Tramos [desde, hasta) en los que los subtítulos bajan al pie (p. ej. sobre gráficas) */
  abajo?: [number, number][];
}> = ({ lineas, porBloque = 3, abajo = [] }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const linea = lineas.find((l) => l.texto && frame >= l.desde && frame < l.desde + l.duracion);
  if (!linea?.texto) return null;
  const bloques = enBloques(palabrasConTiempo(linea.texto, linea.desde, linea.duracion), porBloque);
  const bloque = bloques.find((b) => frame >= b[0].desde && frame < b[b.length - 1].hasta) ?? bloques[bloques.length - 1];
  const entrada = pop(clamp01((frame - bloque[0].desde) / 5));
  const tam = vertical ? 92 : 78;
  const alPie = abajo.some(([a, b]) => frame >= a && frame < b);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "6%",
          right: "6%",
          top: vertical && !alPie ? "66%" : undefined,
          bottom: vertical && !alPie ? undefined : alPie ? "5%" : "8%",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 0.28em",
          fontFamily: FUENTE_TEXTO,
          fontWeight: 900,
          fontSize: tam,
          lineHeight: 1.12,
          textAlign: "center",
          transform: `scale(${0.85 + 0.15 * entrada})`,
        }}
      >
        {bloque.map((p, i) => {
          const activa = frame >= p.desde && frame < p.hasta;
          return (
            <span
              key={i}
              style={{
                color: activa ? AMARILLO : "#FFFFFF",
                display: "inline-block",
                transform: `scale(${activa ? 1.1 : 1}) translateY(${activa ? -4 : 0}px)`,
                textShadow: `0 6px 0 ${TINTA}`,
                ...contorno(tam * 0.16),
              }}
            >
              {p.texto.toUpperCase()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Gancho: "¿QUÉ PASARÍA SI...?" ----------

/** Cartel de apertura con la pregunta del video. Entra con rebote y se queda arriba. */
export const Gancho: React.FC<{
  pregunta: string;
  desde?: number;
  dur?: number;
  /** Etiqueta amarilla de arriba. "¿QUÉ PASARÍA SI...?" por defecto; en historias p. ej. "PARTE 2" */
  etiqueta?: string;
}> = ({ pregunta, desde = 0, dur = 90, etiqueta: textoEtiqueta = "¿QUÉ PASARÍA SI...?" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const etiqueta = pop(clamp01(t / 10));
  const texto = pop(clamp01((t - 6) / 12));
  const sale = clamp01((t - dur + 8) / 8);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center", paddingTop: vertical ? 170 : 60, opacity: 1 - sale }}>
      <div
        style={{
          fontFamily: FUENTE_TITULO,
          fontSize: vertical ? 70 : 56,
          color: TINTA,
          background: AMARILLO,
          padding: "10px 34px 14px",
          borderRadius: 18,
          border: `7px solid ${TINTA}`,
          boxShadow: `0 10px 0 ${TINTA}`,
          transform: `rotate(-4deg) scale(${etiqueta})`,
        }}
      >
        {textoEtiqueta}
      </div>
      <div
        style={{
          marginTop: 34,
          maxWidth: vertical ? "88%" : "70%",
          textAlign: "center",
          fontFamily: FUENTE_TITULO,
          fontSize: vertical ? 104 : 88,
          lineHeight: 1.02,
          color: "#FFFFFF",
          textShadow: `0 10px 0 ${TINTA}`,
          transform: `scale(${texto}) translateY(${(1 - texto) * 40}px)`,
          ...contorno(vertical ? 18 : 15),
        }}
      >
        {pregunta}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Tarjeta de dato ----------

/** Dato clave en grande. Si `valor` empieza con un número, cuenta desde 0. */
export const TarjetaDato: React.FC<{
  valor: string;
  texto: string;
  desde: number;
  dur?: number;
  color?: string;
  posicion?: "arriba" | "centro";
}> = ({ valor, texto, desde, dur = 90, color = "#4FC3F7", posicion = "arriba" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const entra = pop(clamp01(t / 12));
  const sale = clamp01((t - dur + 8) / 8);
  const m = valor.match(/^([^\d-]*)(-?\d+(?:[.,]\d+)?)(.*)$/);
  let mostrado = valor;
  if (m) {
    const objetivo = parseFloat(m[2].replace(",", "."));
    const decimales = (m[2].split(/[.,]/)[1] ?? "").length;
    const n = interpolate(t, [4, 34], [0, objetivo], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.8, 0.3, 1) });
    mostrado = `${m[1]}${n.toFixed(decimales)}${m[3]}`;
  }
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        alignItems: "center",
        justifyContent: posicion === "centro" ? "center" : "flex-start",
        paddingTop: posicion === "arriba" ? (vertical ? 200 : 70) : 0,
      }}
    >
      <div
        style={{
          background: "#FFFFFF",
          border: `8px solid ${TINTA}`,
          borderRadius: 36,
          boxShadow: `0 14px 0 ${TINTA}`,
          padding: vertical ? "26px 60px 34px" : "20px 54px 28px",
          textAlign: "center",
          transform: `scale(${entra * (1 - sale * 0.3)}) rotate(${(1 - entra) * -10 + 2}deg)`,
          opacity: 1 - sale,
        }}
      >
        <div style={{ fontFamily: FUENTE_TITULO, fontSize: vertical ? 190 : 150, lineHeight: 1, color, ...contorno(14) }}>{mostrado}</div>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: vertical ? 56 : 46, color: TINTA, marginTop: 6 }}>{texto}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Votación (final interactivo) ----------

const COLORES_OPCION = ["#FF5D73", "#4FC3F7", "#8BE07A"];

/** Pantalla final: pregunta + opciones A/B/C + "comenta". */
export const Votacion: React.FC<{ pregunta: string; opciones: string[]; desde: number }> = ({ pregunta, opciones, desde }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const t = frame - desde;
  if (t < 0) return null;
  const fondo = clamp01(t / 8);
  const titulo = pop(clamp01((t - 4) / 12));
  const pulso = 1 + Math.sin(t / 5) * 0.04;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center", justifyContent: "center", background: `rgba(31,27,46,${0.55 * fondo})` }}>
      <div style={{ width: vertical ? "88%" : "64%", display: "flex", flexDirection: "column", alignItems: "center", gap: vertical ? 34 : 24 }}>
        <div
          style={{
            fontFamily: FUENTE_TITULO,
            fontSize: vertical ? 96 : 76,
            lineHeight: 1.02,
            color: AMARILLO,
            textAlign: "center",
            textShadow: `0 10px 0 ${TINTA}`,
            transform: `scale(${titulo})`,
            ...contorno(16),
          }}
        >
          {pregunta}
        </div>
        {opciones.map((op, i) => {
          const entra = Easing.bezier(0.2, 0.9, 0.3, 1.2)(clamp01((t - 14 - i * 7) / 12));
          return (
            <div
              key={i}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 24,
                background: "#FFFFFF",
                border: `7px solid ${TINTA}`,
                borderRadius: 30,
                boxShadow: `0 10px 0 ${TINTA}`,
                padding: "16px 26px",
                transform: `translateX(${(1 - entra) * (i % 2 ? 1 : -1) * 120}%)`,
              }}
            >
              <div
                style={{
                  flex: "none",
                  width: vertical ? 96 : 80,
                  height: vertical ? 96 : 80,
                  borderRadius: "50%",
                  background: COLORES_OPCION[i % 3],
                  border: `6px solid ${TINTA}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FUENTE_TITULO,
                  fontSize: vertical ? 64 : 52,
                  color: "#FFFFFF",
                  ...contorno(8),
                }}
              >
                {String.fromCharCode(65 + i)}
              </div>
              <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: vertical ? 54 : 44, color: TINTA, lineHeight: 1.1 }}>{op}</div>
            </div>
          );
        })}
        <div
          style={{
            marginTop: 10,
            fontFamily: FUENTE_TITULO,
            fontSize: vertical ? 64 : 52,
            color: "#FFFFFF",
            transform: `scale(${pulso * clamp01((t - 40) / 8)})`,
            ...contorno(12),
          }}
        >
          {opciones.length === 2 ? "COMENTA A O B" : "COMENTA A, B O C"}
        </div>
      </div>
    </AbsoluteFill>
  );
};
