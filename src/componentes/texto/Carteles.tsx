import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { AMARILLO, contorno, FUENTE_TEXTO, FUENTE_TITULO, TINTA } from "../fuentes";

/*
 * Carteles y overlays de pantalla (no se mueven con la cámara).
 * CartelDia (formato "Día 1, Día 2…"), Sello, BotonOmitir, SolSinFiltro, Corazones, MonedaTachada,
 * FlechaDeslizar y Noche (oscurece la escena).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const caer = Easing.bezier(0.5, 0, 0.9, 0.6);

// ---------- Calendario "DÍA N" ----------

const Hoja: React.FC<{ texto: string; etiqueta?: string; style?: React.CSSProperties }> = ({ texto, etiqueta = "DÍA", style }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "#FFFFFF",
      border: `8px solid ${TINTA}`,
      borderRadius: 26,
      boxShadow: `0 12px 0 ${TINTA}`,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      ...style,
    }}
  >
    <div
      style={{
        width: "100%",
        background: "#FF5D73",
        borderBottom: `7px solid ${TINTA}`,
        textAlign: "center",
        fontFamily: FUENTE_TITULO,
        fontSize: etiqueta.length > 7 ? 44 : 58,
        color: "#FFFFFF",
        padding: "6px 0 10px",
        ...contorno(9),
      }}
    >
      {etiqueta}
    </div>
    <div style={{ flex: 1, display: "flex", alignItems: "center", fontFamily: FUENTE_TITULO, fontSize: texto.length > 4 ? 86 : texto.length > 3 ? 100 : texto.length > 2 ? 120 : 150, color: TINTA, lineHeight: 1 }}>{texto}</div>
  </div>
);

/**
 * Calendario de "Día N" arriba al centro. `cambios`: [[frame, "1"], [90, "2"]…].
 * Tercer valor opcional: la etiqueta de la hoja ("DÍA" por defecto; p. ej. [0, "1", "SEGUNDO"], [60, "1", "HORA"]).
 * También sirve de reloj (qps-007): [0, "10:00", "NOCHE"], [90, "4:00", "MADRUGADA"]; los textos largos se achican solos.
 * En cada cambio la hoja anterior se arranca y cae girando. `hasta`: cuándo se va.
 */
export const CartelDia: React.FC<{ cambios: [number, string, string?][]; hasta?: number; volar?: number }> = ({ cambios, hasta = Infinity, volar }) => {
  const frame = useCurrentFrame();
  if (frame < cambios[0][0] || frame >= hasta) return null;
  let i = 0;
  cambios.forEach(([f], k) => {
    if (frame >= f) i = k;
  });
  const [desde, texto, etiqueta] = cambios[i];
  const t = frame - desde;
  const entra = i === 0 ? pop(clamp01(t / 12)) : 1;
  const anterior = i > 0 ? cambios[i - 1][1] : null;
  const etiquetaAnterior = i > 0 ? cambios[i - 1][2] : undefined;
  const q = clamp01(t / 18);
  // `volar`: frame en que el calendario entero sale volando (p. ej. el salto al día 365)
  const v = volar !== undefined ? clamp01((frame - volar) / 20) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 140,
          top: 150,
          width: 280,
          height: 290,
          transform: `translate(${v * 900}px, ${-v * 500}px) rotate(${-6 + v * 200}deg) scale(${entra})`,
        }}
      >
        <div style={{ position: "absolute", inset: 0, transform: "translate(10px, 10px)", background: "#E9E2F5", border: `8px solid ${TINTA}`, borderRadius: 26 }} />
        <Hoja texto={texto} etiqueta={etiqueta} style={i > 0 ? { transform: `scale(${0.9 + 0.1 * pop(clamp01(t / 8))})` } : undefined} />
        {anterior !== null && q < 1 ? (
          <Hoja
            texto={anterior}
            etiqueta={etiquetaAnterior}
            style={{
              transformOrigin: "10% 0%",
              transform: `translate(${caer(q) * 120}px, ${caer(q) * 900}px) rotate(${caer(q) * 70}deg)`,
              opacity: 1 - clamp01((q - 0.7) / 0.3),
            }}
          />
        ) : null}
        {[0.25, 0.75].map((p) => (
          <div key={p} style={{ position: "absolute", top: -22, left: `${p * 100}%`, width: 22, height: 44, marginLeft: -11, borderRadius: 11, background: "#8C96A6", border: `6px solid ${TINTA}` }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sello ----------

/** Sello que cae de golpe sobre la pantalla: "si" (verde con palomita) o "no" (rojo tachado). */
export const Sello: React.FC<{ texto: string; desde: number; dur?: number; tipo: "si" | "no"; y?: number; rot?: number }> = ({
  texto,
  desde,
  dur = 45,
  tipo,
  y = 640,
  rot = -8,
}) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const golpe = Easing.bezier(0.6, 0, 0.9, 0.5)(clamp01(t / 6));
  const escala = 2.4 - 1.4 * golpe + (t >= 6 && t < 12 ? Math.sin(((t - 6) / 6) * Math.PI) * 0.06 : 0);
  const sale = clamp01((t - dur + 6) / 6);
  const color = tipo === "si" ? "#3FAE5A" : "#E5484D";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: y,
          transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${escala})`,
          opacity: Math.min(golpe * 1.5, 1) * (1 - sale),
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "18px 36px 22px",
          border: `12px solid ${color}`,
          borderRadius: 26,
          background: "rgba(255,255,255,0.92)",
          fontFamily: FUENTE_TITULO,
          fontSize: texto.length > 14 ? 54 : 76,
          lineHeight: 1,
          color,
          whiteSpace: "nowrap",
        }}
      >
        <svg width={80} height={80} viewBox="0 0 80 80">
          {tipo === "si" ? (
            <path d="M 12 42 L 32 62 L 68 18" stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M 16 16 L 64 64 M 64 16 L 16 64" stroke={color} strokeWidth={14} strokeLinecap="round" />
          )}
        </svg>
        <span style={{ textDecoration: tipo === "no" ? "line-through" : undefined, textDecorationThickness: 8 }}>{texto}</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Botón de omitir ----------

/** Botón "OMITIR ▸▸" estilo anuncio. `toque`: frame en que lo tocan (se hunde y se desvanece). */
export const BotonOmitir: React.FC<{ desde: number; toque: number; texto?: string }> = ({ desde, toque, texto = "OMITIR" }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || frame > toque + 16) return null;
  const entra = pop(clamp01(t / 10));
  const k = clamp01((frame - toque) / 16);
  const hundido = frame >= toque && frame < toque + 5 ? 0.9 : 1;
  const parpadeo = 0.85 + 0.15 * Math.abs(Math.sin(t / 6));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          right: 150,
          top: 1010,
          transform: `scale(${entra * hundido * (1 + k * 0.3)})`,
          transformOrigin: "100% 50%",
          opacity: (1 - k) * parpadeo,
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "16px 30px",
          background: "rgba(31,27,46,0.82)",
          border: "4px solid rgba(255,255,255,0.85)",
          borderRadius: 14,
          fontFamily: FUENTE_TEXTO,
          fontWeight: 900,
          fontSize: 54,
          color: "#FFFFFF",
        }}
      >
        {texto}
        <svg width={64} height={40} viewBox="0 0 64 40">
          <path d="M 4 4 L 26 20 L 4 36 Z M 30 4 L 52 20 L 30 36 Z" fill="#FFFFFF" />
          <rect x={54} y={4} width={7} height={32} fill="#FFFFFF" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sol sin filtro ----------

/** Sol gigante que se asoma con rayos girando + etiqueta "FILTRO: OFF". */
export const SolSinFiltro: React.FC<{ desde: number; dur?: number }> = ({ desde, dur = 75 }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const entra = pop(clamp01(t / 14));
  const sale = clamp01((t - dur + 8) / 8);
  const etiqueta = pop(clamp01((t - 16) / 10));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - sale }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 640) scale(${entra}) rotate(${t * 1.2})`}>
          {new Array(16).fill(0).map((_, i) => (
            <path key={i} d="M -34 -300 L 0 -470 L 34 -300 Z" fill="#FFD93D" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" transform={`rotate(${i * 22.5})`} />
          ))}
        </g>
        <g transform={`translate(540 640) scale(${entra})`}>
          <circle r={270} fill="#FFE680" stroke={TINTA} strokeWidth={12} />
          <circle r={210} fill="#FFF3B0" />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 1000,
          transform: `translate(-50%, 0) rotate(4deg) scale(${etiqueta})`,
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "14px 30px",
          background: "#FFFFFF",
          border: `7px solid ${TINTA}`,
          borderRadius: 60,
          boxShadow: `0 10px 0 ${TINTA}`,
          fontFamily: FUENTE_TITULO,
          fontSize: 66,
          color: TINTA,
          whiteSpace: "nowrap",
        }}
      >
        FILTRO:
        <div style={{ width: 120, height: 64, borderRadius: 32, background: "#C9CED6", border: `6px solid ${TINTA}`, position: "relative" }}>
          <div style={{ position: "absolute", left: 6, top: 5, width: 42, height: 42, borderRadius: "50%", background: "#FFFFFF", border: `5px solid ${TINTA}` }} />
        </div>
        <span style={{ color: "#E5484D" }}>OFF</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Corazones ----------

const Corazon: React.FC<{ x: number; y: number; tam: number; color?: string }> = ({ x, y, tam, color = "#FF5D8F" }) => (
  <path
    transform={`translate(${x} ${y}) scale(${tam / 100})`}
    d="M 0 30 C -10 10 -50 0 -50 -25 C -50 -45 -25 -55 0 -30 C 25 -55 50 -45 50 -25 C 50 0 10 10 0 30 Z"
    fill={color}
    stroke={TINTA}
    strokeWidth={8}
    strokeLinejoin="round"
  />
);

/** Corazones que suben alrededor de un punto de la pantalla. */
export const Corazones: React.FC<{ desde: number; hasta: number; x?: number; y?: number }> = ({ desde, hasta, x = 540, y = 900 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (frame < desde || frame >= hasta) return null;
  const t = frame - desde;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {new Array(7).fill(0).map((_, i) => {
          const vida = (t + i * 11) % 60;
          const lado = i % 2 ? 1 : -1;
          const cx = x + lado * (90 + (i * 37) % 160) + Math.sin(vida / 8 + i) * 20;
          const cy = y - vida * 6;
          const esc = pop(clamp01(vida / 10)) * (1 - clamp01((vida - 45) / 15));
          return <Corazon key={i} x={cx} y={cy} tam={(60 + (i % 3) * 20) * esc} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Moneda de videojuego tachada ----------

/** Moneda pixelada de videojuego con una X roja encima. */
export const MonedaTachada: React.FC<{ desde: number; dur?: number; x?: number; y?: number }> = ({ desde, dur = 45, x = 800, y = 560 }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const entra = pop(clamp01(t / 10));
  const tacha = clamp01((t - 10) / 6);
  const sale = clamp01((t - dur + 6) / 6);
  const giro = Math.abs(Math.cos(t / 5));
  const pix = ["..XXXX..", ".XYYYYX.", "XYYXXYYX", "XYYXYYYX", "XYYXYYYX", "XYYXXYYX", ".XYYYYX.", "..XXXX.."];
  const p = 22;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - sale }}>
      <svg width={1080} height={1920}>
        <g transform={`translate(${x} ${y}) scale(${entra})`}>
          <g transform={`scale(${0.3 + 0.7 * giro} 1)`}>
            {pix.flatMap((fila, r) =>
              fila.split("").map((c, k) =>
                c === "." ? null : <rect key={`${r}-${k}`} x={(k - 4) * p} y={(r - 4) * p} width={p} height={p} fill={c === "X" ? "#B8860B" : "#FFD93D"} />,
              ),
            )}
          </g>
          {tacha > 0 ? (
            <path
              d={`M -110 -110 L ${-110 + 220 * tacha} ${-110 + 220 * tacha} M 110 -110 L ${110 - 220 * tacha} ${-110 + 220 * tacha}`}
              stroke="#E5484D"
              strokeWidth={26}
              strokeLinecap="round"
            />
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Flecha de deslizar ----------

/** Flecha grande hacia arriba con "DESLIZA" (el gesto de pasar al siguiente video). */
export const FlechaDeslizar: React.FC<{ desde: number; dur?: number }> = ({ desde, dur = 40 }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const entra = pop(clamp01(t / 10));
  const sube = ((t % 20) / 20) * 120;
  const sale = clamp01((t - dur + 6) / 6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center", opacity: 1 - sale }}>
      <svg width={300} height={420} style={{ position: "absolute", top: 380 - sube, transform: `scale(${entra})` }} viewBox="0 0 300 420">
        <path d="M 150 10 L 280 160 H 200 V 400 H 100 V 160 H 20 Z" fill={AMARILLO} stroke={TINTA} strokeWidth={16} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", top: 820, fontFamily: FUENTE_TITULO, fontSize: 110, color: "#FFFFFF", transform: `scale(${entra})`, ...contorno(16) }}>DESLIZA</div>
    </AbsoluteFill>
  );
};

// ---------- Noche ----------

/** Oscurece todo (cuarto de noche). `opacidad` 0..1; se pone al final de la escena, encima de todo. */
export const Noche: React.FC<{ opacidad: number }> = ({ opacidad }) =>
  opacidad <= 0 ? null : <AbsoluteFill style={{ pointerEvents: "none", backgroundColor: `rgba(28, 22, 72, ${0.5 * opacidad})` }} />;
