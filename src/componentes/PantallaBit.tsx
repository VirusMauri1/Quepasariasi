import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { contorno, FUENTE_TEXTO, FUENTE_TITULO } from "./fuentes";

const LUZ = "#7CF5FF";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * La pantalla de Bit a pantalla completa: para gráficas, mapas, íconos y datos.
 * Se usa como escena propia (normalmente después de que la cámara se acerca a la cara de Bit).
 */
export const PantallaBit: React.FC<{ titulo?: string; children?: React.ReactNode }> = ({ titulo = "BIT.EXE", children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cursor = Math.floor(frame / 15) % 2 === 0;
  const borde = Math.round(Math.min(width, height) * 0.035);
  return (
    <AbsoluteFill style={{ backgroundColor: "#3FB8AF", padding: borde }}>
      <div
        style={{
          position: "relative",
          flex: 1,
          borderRadius: borde * 1.6,
          border: `${Math.round(borde * 0.25)}px solid #1F1B2E`,
          overflow: "hidden",
          background: "radial-gradient(ellipse at center, #16283A 0%, #0B1622 100%)",
        }}
      >
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(rgba(124,245,255,0.07) 2px, transparent 2px), linear-gradient(90deg, rgba(124,245,255,0.07) 2px, transparent 2px)`,
            backgroundSize: "60px 60px",
            backgroundPosition: `0 ${(frame * 0.8) % 60}px`,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            padding: "22px 34px",
            display: "flex",
            justifyContent: "space-between",
            fontFamily: FUENTE_TEXTO,
            fontWeight: 900,
            fontSize: 38,
            color: LUZ,
            borderBottom: `3px solid rgba(124,245,255,0.3)`,
          }}
        >
          <span>
            {titulo}
            {cursor ? "_" : " "}
          </span>
          <span>● ● ●</span>
        </div>
        <AbsoluteFill style={{ top: 100, alignItems: "center", justifyContent: "center" }}>{children}</AbsoluteFill>
        <AbsoluteFill
          style={{
            backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 6px)",
            pointerEvents: "none",
          }}
        />
        <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 35%)", pointerEvents: "none" }} />
      </div>
    </AbsoluteFill>
  );
};

/** Gráfica de barras que crece, con estilo de pantalla de Bit. */
export const GraficaBarras: React.FC<{
  datos: { etiqueta: string; valor: number; color?: string }[];
  desde?: number;
  maximo?: number;
  unidad?: string;
}> = ({ datos, desde = 0, maximo, unidad = "" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const max = maximo ?? Math.max(...datos.map((d) => d.valor));
  const altoMax = vertical ? 640 : 330;
  const anchoBarra = vertical ? 200 : 220;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: vertical ? 70 : 110, height: altoMax + 160 }}>
      {datos.map((d, i) => {
        const q = Easing.bezier(0.2, 0.9, 0.3, 1.1)(clamp01((frame - desde - i * 10) / 26));
        const h = (d.valor / max) * altoMax * q;
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ fontFamily: FUENTE_TITULO, fontSize: vertical ? 84 : 70, color: "#FFFFFF", opacity: q, ...contorno(8, "#0B1622") }}>
              {Math.round(Math.min(d.valor, d.valor * q))}
              {unidad}
            </div>
            <div
              style={{
                width: anchoBarra,
                height: Math.max(4, h),
                borderRadius: "22px 22px 6px 6px",
                background: d.color ?? LUZ,
                boxShadow: `0 0 40px ${d.color ?? LUZ}`,
              }}
            />
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: vertical ? 50 : 42, color: LUZ }}>{d.etiqueta}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Texto que se escribe letra por letra, como terminal. */
export const TextoTerminal: React.FC<{ texto: string; desde?: number; porFrame?: number; tam?: number }> = ({
  texto,
  desde = 0,
  porFrame = 1.2,
  tam = 64,
}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor((frame - desde) * porFrame));
  return (
    <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tam, color: LUZ, textAlign: "center", padding: "0 60px", lineHeight: 1.2 }}>
      {texto.slice(0, n)}
      {n < texto.length ? "▌" : ""}
    </div>
  );
};
