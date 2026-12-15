import React from "react";
import { Cara, GeometriaCara, Lienzo, useVida } from "./base";
import { Brazo } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { GROSOR, LINEA } from "./util";

// Kevin — "lo vi en un video". Se cree todo lo que ve en internet; Bit lo desmiente con el dato real.
export const COLORES_KEVIN = {
  piel: "#8D5A3B",
  pielSombra: "#73462C",
  pelo: "#1E1512",
  gorra: "#F2C84B",
  gorraOscura: "#D3A92E",
  playera: "#A3D94B",
  playeraOscura: "#82B934",
  alien: "#5ED3A0",
  shorts: "#C9B48F",
  shortsOscuro: "#AE9871",
  tenis: "#F25C54",
  audifonos: "#5B4FCF",
};
const C = COLORES_KEVIN;

const HOMBRO_IZQ: [number, number] = [154, 278];
const HOMBRO_DER: [number, number] = [246, 278];

const POSES_KEVIN: Record<Pose, PoseBrazos> = {
  normal: { izq: { codo: [130, 350], mano: [138, 420] }, der: { codo: [270, 350], mano: [262, 420] } },
  senalar: {
    izq: { codo: [130, 350], mano: [138, 420] },
    der: { codo: [306, 262], mano: [350, 216] },
    dedo: "der",
  },
  panico: { izq: { codo: [100, 236], mano: [116, 158] }, der: { codo: [300, 236], mano: [284, 158] } },
  pensar: { izq: { codo: [130, 350], mano: [138, 420] }, der: { codo: [282, 344], mano: [228, 256] }, dedo: "der" },
};

const CARA: GeometriaCara = {
  ojos: { izq: 172, der: 228, cy: 168, rx: 16, ry: 20 },
  pupila: 8,
  boca: { x: 200, y: 216, ancho: 60 },
  sudor: { x: 282, y: 120 },
};

export const Kevin: React.FC<PropsPersonaje> = ({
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
  const brazos = POSES_KEVIN[pose];

  return (
    <Lienzo altura={altura} voltear={voltear} sombra={sombra} anchoSombra={90}>
      {/* Piernas flacas, shorts cargo y tenis */}
      <rect x={170} y={420} width={26} height={132} rx={11} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={204} y={420} width={26} height={132} rx={11} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={142} y={544} width={62} height={32} rx={14} fill={C.tenis} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={198} y={544} width={62} height={32} rx={14} fill={C.tenis} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={142} y={564} width={62} height={12} rx={6} fill="#FFFFFF" stroke={LINEA} strokeWidth={3.5} />
      <rect x={198} y={564} width={62} height={12} rx={6} fill="#FFFFFF" stroke={LINEA} strokeWidth={3.5} />

      <g transform={`translate(0 ${r * 1.5})`}>
        <path d="M 154 396 H 246 L 252 470 H 206 L 200 440 L 194 470 H 148 Z" fill={C.shorts} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <rect x={150} y={430} width={24} height={26} rx={4} fill={C.shortsOscuro} stroke={LINEA} strokeWidth={3} />
        <rect x={226} y={430} width={24} height={26} rx={4} fill={C.shortsOscuro} stroke={LINEA} strokeWidth={3} />
        {/* playera holgada con alien */}
        <path d="M 150 262 Q 200 248 250 262 L 256 410 Q 200 420 144 410 Z" fill={C.playera} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 200 306 C 228 306 236 330 226 350 C 218 366 208 376 200 376 C 192 376 182 366 174 350 C 164 330 172 306 200 306 Z" fill={C.alien} stroke={LINEA} strokeWidth={4} />
        <ellipse cx={186} cy={336} rx={9} ry={13} fill={LINEA} transform="rotate(-25 186 336)" />
        <ellipse cx={214} cy={336} rx={9} ry={13} fill={LINEA} transform="rotate(25 214 336)" />
        <text x={200} y={400} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={19} fill={C.playeraOscura}>
          ¿REAL?
        </text>
        {/* cuello largo + audífonos colgando */}
        <rect x={188} y={214} width={24} height={50} fill={C.pielSombra} stroke={LINEA} strokeWidth={4} />
        <path d="M 172 268 Q 200 296 228 268" stroke={LINEA} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M 172 268 Q 200 296 228 268" stroke={C.audifonos} strokeWidth={7} fill="none" strokeLinecap="round" />
        <ellipse cx={168} cy={262} rx={16} ry={20} fill={C.audifonos} stroke={LINEA} strokeWidth={4} transform="rotate(-20 168 262)" />
        <ellipse cx={232} cy={262} rx={16} ry={20} fill={C.audifonos} stroke={LINEA} strokeWidth={4} transform="rotate(20 232 262)" />
        <ellipse cx={168} cy={262} rx={7} ry={10} fill={C.alien} transform="rotate(-20 168 262)" />
        <ellipse cx={232} cy={262} rx={7} ry={10} fill={C.alien} transform="rotate(20 232 262)" />
      </g>

      {/* Cabeza */}
      <g transform={`translate(0 ${r * 3})`}>
        <circle cx={130} cy={172} r={15} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <circle cx={270} cy={172} r={15} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <ellipse cx={200} cy={160} rx={70} ry={76} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        {/* pelo que asoma bajo la gorra */}
        <path d="M 132 146 Q 130 126 142 116 L 152 134 Z M 268 146 Q 270 126 258 116 L 248 134 Z" fill={C.pelo} stroke={LINEA} strokeWidth={3.5} strokeLinejoin="round" />
        {/* gorra al revés */}
        <path d="M 128 132 C 124 82 160 62 200 62 C 240 62 276 82 272 132 Q 200 112 128 132 Z" fill={C.gorra} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 200 64 V 120" stroke={C.gorraOscura} strokeWidth={4} />
        <circle cx={200} cy={64} r={7} fill={C.gorraOscura} stroke={LINEA} strokeWidth={3} />
        <path d="M 236 72 C 270 60 300 66 314 80 C 296 82 272 88 260 98 Z" fill={C.gorraOscura} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <rect x={180} y={118} width={40} height={12} rx={5} fill={C.gorraOscura} stroke={LINEA} strokeWidth={3} />

        <Cara g={CARA} expresion={expresion} boca={boca} cierre={cierre} mirar={mirar} colorPiel={C.piel} colorCeja={C.pelo} grosorCeja={7} />
        <path d="M 196 178 Q 210 190 196 198" stroke={C.pielSombra} strokeWidth={5} strokeLinecap="round" fill="none" />
        {/* bigotito de adolescente */}
        <path d="M 182 202 Q 200 198 218 202" stroke={C.pelo} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.45} />
      </g>

      {/* Brazos flacos */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.piel} grosor={18} colorMano={C.piel} radioMano={14} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.piel} grosor={18} colorMano={C.piel} radioMano={14} dedo={brazos.dedo === "der"} />
        <circle cx={HOMBRO_IZQ[0] - 2} cy={HOMBRO_IZQ[1] + 6} r={17} fill={C.playera} stroke={LINEA} strokeWidth={4} />
        <circle cx={HOMBRO_DER[0] + 2} cy={HOMBRO_DER[1] + 6} r={17} fill={C.playera} stroke={LINEA} strokeWidth={4} />
      </g>
    </Lienzo>
  );
};
