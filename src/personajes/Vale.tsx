import React from "react";
import { Cara, GeometriaCara, Lienzo, useVida } from "./base";
import { Brazo } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { GROSOR, LINEA } from "./util";

// Vale — la inventora del barrio. Sus máquinas provocan medio desastre. Rival intelectual de Bit.
export const COLORES_VALE = {
  piel: "#C68A5E",
  pielSombra: "#A86F47",
  pelo: "#2B1D16",
  peloBrillo: "#4A3328",
  playera: "#FFD166",
  overol: "#4D6FD6",
  overolOscuro: "#3953AE",
  gafas: "#FF9F43",
  metal: "#B8C4CC",
  botas: "#6B4A35",
  cinta: "#C9D1D9",
};
const C = COLORES_VALE;

const HOMBRO_IZQ: [number, number] = [152, 268];
const HOMBRO_DER: [number, number] = [248, 268];

const POSES_VALE: Record<Pose, PoseBrazos> = {
  normal: { izq: { codo: [126, 338], mano: [134, 404] }, der: { codo: [276, 338], mano: [268, 404] } },
  senalar: {
    izq: { codo: [126, 338], mano: [134, 404] },
    der: { codo: [308, 252], mano: [350, 204] },
    dedo: "der",
  },
  panico: { izq: { codo: [98, 226], mano: [114, 150] }, der: { codo: [302, 226], mano: [286, 150] } },
  pensar: { izq: { codo: [126, 338], mano: [134, 404] }, der: { codo: [284, 332], mano: [228, 244] }, dedo: "der" },
};

const CARA: GeometriaCara = {
  ojos: { izq: 170, der: 230, cy: 166, rx: 17, ry: 20 },
  pupila: 8.5,
  boca: { x: 200, y: 212, ancho: 58 },
  sudor: { x: 286, y: 118 },
};

export const Vale: React.FC<PropsPersonaje> = ({
  expresion = "neutral",
  pose = "normal",
  boca = "X",
  mirar = 0,
  altura = 600,
  semilla = 0,
  voltear = false,
  sombra = true,
}) => {
  const { r, cierre } = useVida(expresion, semilla);
  const brazos = POSES_VALE[pose];
  // llave inglesa asomando del bolsillo
  const llave = (
    <g>
      <rect x={-6} y={-44} width={12} height={46} rx={5} fill={C.metal} stroke={LINEA} strokeWidth={3.5} />
      <circle cx={0} cy={-52} r={14} fill={C.metal} stroke={LINEA} strokeWidth={3.5} />
      <rect x={-5} y={-70} width={10} height={16} fill={C.playera} />
      <path d="M -5 -66 V -55 H 5 V -66" stroke={LINEA} strokeWidth={3} fill="none" />
    </g>
  );

  return (
    <Lienzo altura={altura} voltear={voltear} sombra={sombra}>
      {/* Piernas (overol) y botas */}
      <rect x={162} y={410} width={36} height={140} rx={12} fill={C.overol} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={202} y={410} width={36} height={140} rx={12} fill={C.overol} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={208} y={470} width={26} height={18} rx={3} fill={C.cinta} stroke={LINEA} strokeWidth={3} transform="rotate(-8 221 479)" />
      <path d="M 140 574 Q 140 540 170 540 L 196 540 L 198 576 Z" fill={C.botas} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
      <path d="M 260 574 Q 260 540 230 540 L 204 540 L 202 576 Z" fill={C.botas} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />

      {/* Torso: playera + overol con bolsillo y llave inglesa */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <rect x={136} y={240} width={128} height={190} rx={40} fill={C.playera} stroke={LINEA} strokeWidth={GROSOR} />
        <path d="M 148 300 H 252 V 400 Q 252 432 220 432 H 180 Q 148 432 148 400 Z" fill={C.overol} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 156 300 L 146 248 M 244 300 L 254 248" stroke={C.overol} strokeWidth={14} strokeLinecap="round" />
        <circle cx={160} cy={308} r={6} fill={C.metal} stroke={LINEA} strokeWidth={3} />
        <circle cx={240} cy={308} r={6} fill={C.metal} stroke={LINEA} strokeWidth={3} />
        <rect x={178} y={326} width={44} height={36} rx={6} fill={C.overolOscuro} stroke={LINEA} strokeWidth={4} />
        <g transform="translate(212 330) rotate(12)">{llave}</g>
        <ellipse cx={170} cy={398} rx={12} ry={7} fill={C.overolOscuro} opacity={0.7} />
        <ellipse cx={232} cy={380} rx={8} ry={5} fill={C.overolOscuro} opacity={0.7} />
        <rect x={187} y={212} width={26} height={34} fill={C.pielSombra} stroke={LINEA} strokeWidth={4} />
      </g>

      {/* Cabeza */}
      <g transform={`translate(0 ${r * 3})`}>
        {/* pelo rizado esponjoso, por detrás */}
        <path
          d="M 120 190 C 82 170 88 120 112 104 C 104 66 150 40 178 54 C 196 28 242 32 252 58 C 288 50 316 92 296 118 C 322 140 316 182 282 192 Z"
          fill={C.pelo}
          stroke={LINEA}
          strokeWidth={GROSOR}
          strokeLinejoin="round"
        />
        <circle cx={128} cy={170} r={15} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <circle cx={272} cy={170} r={15} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <ellipse cx={200} cy={158} rx={72} ry={76} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        {/* fleco rizado */}
        <path
          d="M 128 140 C 130 100 164 84 200 86 C 236 84 270 100 272 140 C 262 128 252 124 244 126 C 238 112 222 110 214 120 C 206 108 190 108 184 120 C 176 110 160 112 156 126 C 146 124 136 130 128 140 Z"
          fill={C.pelo}
          stroke={LINEA}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M 150 70 Q 160 62 172 66 M 232 60 Q 246 58 254 68" stroke={C.peloBrillo} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* gafas de soldar sobre la frente */}
        <path d="M 126 112 Q 200 92 274 112" stroke={LINEA} strokeWidth={12} fill="none" />
        <circle cx={172} cy={104} r={21} fill={C.gafas} stroke={LINEA} strokeWidth={GROSOR} />
        <circle cx={228} cy={104} r={21} fill={C.gafas} stroke={LINEA} strokeWidth={GROSOR} />
        <path d="M 162 96 L 170 90 M 218 96 L 226 90" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        <rect x={192} y={98} width={16} height={10} rx={3} fill={C.metal} stroke={LINEA} strokeWidth={3} />

        <Cara g={CARA} expresion={expresion} boca={boca} cierre={cierre} mirar={mirar} colorPiel={C.piel} colorCeja={C.pelo} />
        <path d="M 199 176 Q 207 188 197 193" stroke={C.pielSombra} strokeWidth={4} strokeLinecap="round" fill="none" />
        {/* mancha de grasa en la mejilla */}
        <ellipse cx={244} cy={196} rx={11} ry={6} fill={C.pelo} opacity={0.35} transform="rotate(-15 244 196)" />
      </g>

      {/* Brazos */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.playera} grosor={24} colorMano={C.piel} radioMano={15} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.playera} grosor={24} colorMano={C.piel} radioMano={15} dedo={brazos.dedo === "der"} />
      </g>
    </Lienzo>
  );
};
