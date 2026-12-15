import React from "react";
import { Cara, GeometriaCara, Lienzo, useVida } from "./base";
import { Brazo } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { GROSOR, LINEA, respirar } from "./util";

// Sofi — la deportista intensa. Todo lo convierte en competencia y prueba los límites con el cuerpo.
export const COLORES_SOFI = {
  piel: "#E2A878",
  pielSombra: "#C78A5B",
  pelo: "#B5502A",
  peloOscuro: "#8E3A1C",
  chamarra: "#2EBD6B",
  chamarraOscura: "#1E9452",
  franja: "#FFFFFF",
  short: "#27346B",
  calceta: "#FFFFFF",
  calcetaFranja: "#F25C54",
  tenis: "#F2C84B",
  banda: "#F25C54",
  silbato: "#B8C4CC",
};
const C = COLORES_SOFI;

const HOMBRO_IZQ: [number, number] = [148, 262];
const HOMBRO_DER: [number, number] = [252, 262];

const POSES_SOFI: Record<Pose, PoseBrazos> = {
  // Manos en la cintura: lista para competir
  normal: { izq: { codo: [104, 322], mano: [148, 372] }, der: { codo: [296, 322], mano: [252, 372] } },
  senalar: {
    izq: { codo: [104, 322], mano: [148, 372] },
    der: { codo: [310, 246], mano: [352, 198] },
    dedo: "der",
  },
  panico: { izq: { codo: [94, 218], mano: [110, 140] }, der: { codo: [306, 218], mano: [290, 140] } },
  pensar: { izq: { codo: [104, 322], mano: [148, 372] }, der: { codo: [286, 330], mano: [228, 240] }, dedo: "der" },
};

const CARA: GeometriaCara = {
  ojos: { izq: 170, der: 230, cy: 160, rx: 16, ry: 19 },
  pupila: 8.5,
  boca: { x: 200, y: 208, ancho: 60 },
  sudor: { x: 286, y: 112 },
};

export const Sofi: React.FC<PropsPersonaje> = ({
  expresion = "neutral",
  pose = "normal",
  boca = "X",
  mirar = 0,
  altura = 600,
  semilla = 0,
  voltear = false,
  sombra = true,
}) => {
  const { r, cierre, frame, fps } = useVida(expresion, semilla);
  const brazos = POSES_SOFI[pose];
  const cola = respirar(frame, fps, semilla + 5, 0.7) * 8;

  return (
    <Lienzo altura={altura} voltear={voltear} sombra={sombra}>
      {/* Coleta alta (se balancea) */}
      <g transform={`translate(0 ${r * 3}) rotate(${cola} 238 76)`}>
        <path d="M 238 76 C 300 60 318 120 300 176 C 296 140 280 112 252 104 Z" fill={C.pelo} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 270 88 C 290 100 298 124 296 146" stroke={C.peloOscuro} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>

      {/* Piernas, calcetas largas y tenis */}
      <rect x={164} y={400} width={32} height={150} rx={12} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={204} y={400} width={32} height={150} rx={12} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={164} y={476} width={32} height={74} rx={8} fill={C.calceta} stroke={LINEA} strokeWidth={4} />
      <rect x={204} y={476} width={32} height={74} rx={8} fill={C.calceta} stroke={LINEA} strokeWidth={4} />
      <rect x={166} y={486} width={28} height={7} fill={C.calcetaFranja} />
      <rect x={206} y={486} width={28} height={7} fill={C.calcetaFranja} />
      <rect x={138} y={544} width={64} height={32} rx={14} fill={C.tenis} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={198} y={544} width={64} height={32} rx={14} fill={C.tenis} stroke={LINEA} strokeWidth={GROSOR} />
      <path d="M 150 556 L 176 556 M 222 556 L 248 556" stroke={LINEA} strokeWidth={4} strokeLinecap="round" />

      {/* Short y chamarra deportiva */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <path d="M 150 380 H 250 L 256 446 H 206 L 200 420 L 194 446 H 144 Z" fill={C.short} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <rect x={140} y={236} width={120} height={160} rx={38} fill={C.chamarra} stroke={LINEA} strokeWidth={GROSOR} />
        <line x1={200} y1={250} x2={200} y2={392} stroke={C.chamarraOscura} strokeWidth={5} />
        <rect x={142} y={376} width={116} height={18} rx={8} fill={C.chamarraOscura} />
        <rect x={186} y={206} width={28} height={34} fill={C.pielSombra} stroke={LINEA} strokeWidth={4} />
        <path d="M 168 240 L 200 262 L 232 240" stroke={C.franja} strokeWidth={10} fill="none" strokeLinejoin="round" />
        {/* silbato */}
        <path d="M 180 246 Q 200 300 220 246" stroke={C.calcetaFranja} strokeWidth={4} fill="none" />
        <rect x={190} y={292} width={24} height={14} rx={6} fill={C.silbato} stroke={LINEA} strokeWidth={3.5} />
        <circle cx={188} cy={299} r={8} fill={C.silbato} stroke={LINEA} strokeWidth={3.5} />
      </g>

      {/* Cabeza */}
      <g transform={`translate(0 ${r * 3})`}>
        <circle cx={128} cy={164} r={15} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <circle cx={272} cy={164} r={15} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <ellipse cx={200} cy={152} rx={72} ry={78} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        {/* pelo restirado */}
        <path
          d="M 128 140 C 126 92 160 70 200 70 C 240 70 274 92 272 140 C 262 116 240 104 200 104 C 160 104 138 116 128 140 Z"
          fill={C.pelo}
          stroke={LINEA}
          strokeWidth={GROSOR}
          strokeLinejoin="round"
        />
        <circle cx={238} cy={78} r={12} fill={C.banda} stroke={LINEA} strokeWidth={3.5} />
        {/* banda para el sudor */}
        <path d="M 130 122 Q 200 96 270 122 L 268 140 Q 200 114 132 140 Z" fill={C.banda} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 150 126 Q 200 108 250 126" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.8} />

        <Cara g={CARA} expresion={expresion} boca={boca} cierre={cierre} mirar={mirar} colorPiel={C.piel} colorCeja={C.peloOscuro} grosorCeja={10} />
        <path d="M 199 170 Q 207 182 197 187" stroke={C.pielSombra} strokeWidth={4} strokeLinecap="round" fill="none" />
        {/* pecas */}
        {[
          [152, 188],
          [160, 194],
          [146, 196],
          [248, 188],
          [240, 194],
          [254, 196],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={2.6} fill={C.peloOscuro} opacity={0.6} />
        ))}
      </g>

      {/* Brazos */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.chamarra} grosor={26} colorMano={C.piel} radioMano={15} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.chamarra} grosor={26} colorMano={C.piel} radioMano={15} dedo={brazos.dedo === "der"} />
      </g>
    </Lienzo>
  );
};
