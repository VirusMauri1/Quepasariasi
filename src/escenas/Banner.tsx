import React from "react";
import { AbsoluteFill } from "remotion";
import { AMARILLO, FUENTE_TEXTO, FUENTE_TITULO, TINTA, contorno } from "../componentes/fuentes";
import { ELENCO, NombrePersonaje } from "../personajes/elenco";
import type { PropsPersonaje } from "../personajes/tipos";

// Banner del canal de YouTube: 2560×1440 (lo recomendado por YouTube).
// YouTube recorta distinto según el aparato:
//   - TV: la imagen completa.
//   - Computadora: una franja de 2560×423 al centro (y en ventanas angostas, menos ancho).
//   - Celular y zona segura: 1546×423 al centro → ahí va lo importante (frase + Tito, Bit y Michi).
export const ANCHO_BANNER = 2560;
export const ALTO_BANNER = 1440;
const FRANJA = { y: (ALTO_BANNER - 423) / 2, alto: 423 };
const SEGURA = { x: (ANCHO_BANNER - 1546) / 2, ancho: 1546 };
const PISO = FRANJA.y + 400; // donde pisan los personajes (justo arriba del borde de la franja)

type Lugar = { p: NombrePersonaje; x: number; h: number } & Omit<PropsPersonaje, "altura">;

const ELENCO_BANNER: Lugar[] = [
  // Secundarios: fuera de la zona segura (se ven en computadora y TV)
  { p: "chela", x: 95, h: 300, expresion: "feliz", semilla: 1, mirar: 0.4 },
  { p: "tono", x: 225, h: 335, expresion: "feliz", semilla: 2, mirar: 0.4 },
  { p: "kevin", x: 340, h: 350, expresion: "sorprendido", semilla: 3, mirar: 0.5 },
  { p: "lu", x: 450, h: 340, expresion: "feliz", semilla: 4, mirar: 0.5 },
  { p: "bigotes", x: 2140, h: 265, expresion: "picaro", semilla: 5, mirar: -0.6 },
  { p: "vale", x: 2290, h: 345, expresion: "picaro", semilla: 6, mirar: -0.4 },
  { p: "sofi", x: 2430, h: 360, expresion: "feliz", semilla: 7, mirar: -0.4 },
  // Elenco principal: dentro de la zona segura
  { p: "tito", x: 690, h: 395, expresion: "sorprendido", pose: "senalar", semilla: 8, mirar: 0.6 },
  { p: "bit", x: 1815, h: 370, expresion: "feliz", pose: "pensar", semilla: 9, mirar: -0.5 },
  { p: "michi", x: 1975, h: 300, expresion: "sorprendido", semilla: 10, mirar: -0.5 },
];

const Rayos: React.FC = () => {
  const n = 28;
  const r = 2200;
  const cx = ANCHO_BANNER / 2;
  const cy = FRANJA.y + 200;
  return (
    <svg width={ANCHO_BANNER} height={ALTO_BANNER} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="brillo" cx={cx} cy={cy} r={1100} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7B5CFF" stopOpacity={0.55} />
          <stop offset="1" stopColor="#7B5CFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({ length: n }, (_, i) => {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = a0 + Math.PI / n;
        return (
          <path
            key={i}
            d={`M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} L ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`}
            fill="#3B3170"
          />
        );
      })}
      <rect width={ANCHO_BANNER} height={ALTO_BANNER} fill="url(#brillo)" />
    </svg>
  );
};

/** Signos de pregunta, estrellas y chispas de fondo (posiciones fijas para que no cambien entre renders). */
const DECORACION: { x: number; y: number; t: number; rot: number; tipo: "?" | "★" | "✦"; color: string }[] = [
  { x: 820, y: 560, t: 70, rot: -18, tipo: "?", color: "#FF8FBF" },
  { x: 1680, y: 870, t: 70, rot: 16, tipo: "?", color: "#5FD4FF" },
  { x: 1560, y: 860, t: 46, rot: 0, tipo: "✦", color: AMARILLO },
  { x: 960, y: 870, t: 40, rot: 0, tipo: "★", color: "#FFFFFF" },
  { x: 610, y: 540, t: 40, rot: 0, tipo: "✦", color: "#FFFFFF" },
  { x: 2000, y: 540, t: 50, rot: 0, tipo: "★", color: AMARILLO },
  { x: 300, y: 560, t: 60, rot: -12, tipo: "?", color: AMARILLO },
  { x: 2380, y: 570, t: 64, rot: 14, tipo: "?", color: "#FF8FBF" },
  { x: 160, y: 760, t: 36, rot: 0, tipo: "✦", color: "#5FD4FF" },
  { x: 2520, y: 760, t: 36, rot: 0, tipo: "✦", color: AMARILLO },
  // Solo en TV (fuera de la franja)
  { x: 400, y: 260, t: 150, rot: -14, tipo: "?", color: "#5FD4FF" },
  { x: 2150, y: 300, t: 170, rot: 12, tipo: "?", color: AMARILLO },
  { x: 1280, y: 220, t: 70, rot: 0, tipo: "★", color: AMARILLO },
  { x: 900, y: 330, t: 50, rot: 0, tipo: "✦", color: "#FFFFFF" },
  { x: 1700, y: 360, t: 60, rot: 0, tipo: "✦", color: "#FF8FBF" },
  { x: 180, y: 1200, t: 120, rot: 10, tipo: "?", color: "#FF8FBF" },
  { x: 2380, y: 1180, t: 130, rot: -10, tipo: "?", color: "#5FD4FF" },
];

const Decoracion: React.FC = () => (
  <>
    {DECORACION.map((d, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: d.x,
          top: d.y,
          transform: `translate(-50%, -50%) rotate(${d.rot}deg)`,
          fontFamily: FUENTE_TITULO,
          fontSize: d.t,
          color: d.color,
          lineHeight: 1,
          ...contorno(d.tipo === "?" ? d.t * 0.12 : 0),
          opacity: d.tipo === "?" ? 0.9 : 0.8,
        }}
      >
        {d.tipo}
      </div>
    ))}
  </>
);

const Titulo: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: SEGURA.x + 330,
      width: SEGURA.ancho - 660,
      top: FRANJA.y + 22,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      fontFamily: FUENTE_TITULO,
      lineHeight: 0.9,
      textAlign: "center",
    }}
  >
    <div style={{ fontSize: 128, color: "#FFFFFF", transform: "rotate(-3deg)", ...contorno(22), textShadow: `0 10px 0 ${TINTA}` }}>¿Qué pasaría</div>
    <div style={{ fontSize: 190, color: AMARILLO, transform: "rotate(-3deg)", marginTop: -6, ...contorno(26), textShadow: `0 12px 0 ${TINTA}` }}>si…?</div>
    <div
      style={{
        marginTop: 18,
        padding: "8px 30px",
        borderRadius: 999,
        background: "#FF5D8F",
        border: `6px solid ${TINTA}`,
        boxShadow: `0 7px 0 ${TINTA}`,
        fontFamily: FUENTE_TEXTO,
        fontWeight: 900,
        fontSize: 38,
        color: "#FFFFFF",
        whiteSpace: "nowrap",
        lineHeight: 1.15,
      }}
    >
      Ciencia · Humor · ¡Tú decides!
    </div>
  </div>
);

const Personaje: React.FC<{ lugar: Lugar }> = ({ lugar: { p, x, h, ...props } }) => {
  const Comp: React.FC<PropsPersonaje> = ELENCO[p].Componente;
  const ancho = (h * 2) / 3;
  return (
    <div style={{ position: "absolute", left: x - ancho / 2, top: PISO - h * 0.97, width: ancho, height: h }}>
      <Comp altura={h} {...props} />
    </div>
  );
};

export const BannerYouTube: React.FC<{ guias?: boolean }> = ({ guias = false }) => (
  <AbsoluteFill style={{ background: "#2B2454", overflow: "hidden" }}>
    <Rayos />
    <Decoracion />
    {/* Piso */}
    <div style={{ position: "absolute", left: 0, right: 0, top: PISO - 6, bottom: 0, background: "#4A3D8F", borderTop: `8px solid ${TINTA}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: PISO + 30, bottom: 0, background: "#3E3380" }} />
    <Titulo />
    {ELENCO_BANNER.map((l) => (
      <Personaje key={l.p} lugar={l} />
    ))}
    {guias && (
      <>
        <AbsoluteFill style={{ background: "rgba(0,0,0,0.55)", clipPath: `polygon(0 0, 100% 0, 100% ${FRANJA.y}px, 0 ${FRANJA.y}px)` }} />
        <AbsoluteFill style={{ background: "rgba(0,0,0,0.55)", clipPath: `polygon(0 ${FRANJA.y + FRANJA.alto}px, 100% ${FRANJA.y + FRANJA.alto}px, 100% 100%, 0 100%)` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: FRANJA.y, height: FRANJA.alto, border: "6px dashed #00E5FF" }} />
        <div style={{ position: "absolute", left: SEGURA.x, width: SEGURA.ancho, top: FRANJA.y, height: FRANJA.alto, border: "6px dashed #FF3B3B" }} />
        <div style={{ position: "absolute", left: 30, top: FRANJA.y - 70, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: "#00E5FF" }}>Computadora</div>
        <div style={{ position: "absolute", left: SEGURA.x + 20, top: FRANJA.y + FRANJA.alto + 14, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: "#FF3B3B" }}>Celular (zona segura)</div>
        <div style={{ position: "absolute", left: 30, top: 30, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: "#FFFFFF" }}>TV: todo</div>
      </>
    )}
  </AbsoluteFill>
);
