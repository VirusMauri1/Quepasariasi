import React from "react";
import { Cara, GeometriaCara, Lienzo, useVida } from "./base";
import { Brazo } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { GROSOR, LINEA } from "./util";

// Don Toño — el de la tiendita de la esquina. Vende de todo ("me queda uno en talla M") y sabe todos los chismes.
export const COLORES_TONO = {
  piel: "#E8B48C",
  pielSombra: "#CC946B",
  pelo: "#3B302C",
  canas: "#8E8580",
  bigote: "#2E2522",
  camisa: "#E15B4F",
  camisaCuadro: "#B8403A",
  mandil: "#2F4B7C",
  mandilClaro: "#4C6CA6",
  pantalon: "#6B4A35",
  zapatos: "#2E2522",
  lapiz: "#F2C84B",
};
const C = COLORES_TONO;

const HOMBRO_IZQ: [number, number] = [136, 290];
const HOMBRO_DER: [number, number] = [264, 290];

const POSES_TONO: Record<Pose, PoseBrazos> = {
  normal: { izq: { codo: [100, 360], mano: [112, 426] }, der: { codo: [300, 360], mano: [288, 426] } },
  senalar: {
    izq: { codo: [100, 360], mano: [112, 426] },
    der: { codo: [322, 270], mano: [364, 222] },
    dedo: "der",
  },
  panico: { izq: { codo: [82, 240], mano: [98, 162] }, der: { codo: [318, 240], mano: [302, 162] } },
  pensar: { izq: { codo: [100, 360], mano: [112, 426] }, der: { codo: [304, 352], mano: [234, 262] }, dedo: "der" },
};

const CARA: GeometriaCara = {
  ojos: { izq: 172, der: 228, cy: 170, rx: 14, ry: 16 },
  pupila: 7.5,
  boca: { x: 200, y: 236, ancho: 56 },
  sudor: { x: 290, y: 126 },
  cejaRy: 1.15,
};

export const Tono: React.FC<PropsPersonaje> = ({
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
  const brazos = POSES_TONO[pose];

  return (
    <Lienzo altura={altura} voltear={voltear} sombra={sombra} anchoSombra={112}>
      {/* Piernas cortas y zapatos */}
      <rect x={156} y={470} width={40} height={86} rx={12} fill={C.pantalon} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={204} y={470} width={40} height={86} rx={12} fill={C.pantalon} stroke={LINEA} strokeWidth={GROSOR} />
      <ellipse cx={170} cy={566} rx={36} ry={15} fill={C.zapatos} stroke={LINEA} strokeWidth={GROSOR} />
      <ellipse cx={230} cy={566} rx={36} ry={15} fill={C.zapatos} stroke={LINEA} strokeWidth={GROSOR} />

      {/* Panza con camisa a cuadros y mandil */}
      <g transform={`translate(0 ${r * 2})`}>
        <path
          d="M 200 262 C 290 262 318 360 306 430 C 296 490 104 490 94 430 C 82 360 110 262 200 262 Z"
          fill={C.camisa}
          stroke={LINEA}
          strokeWidth={GROSOR}
        />
        <g opacity={0.55}>
          {[130, 170, 230, 270].map((x) => (
            <line key={x} x1={x} y1={270} x2={x} y2={480} stroke={C.camisaCuadro} strokeWidth={9} />
          ))}
          {[320, 370, 420].map((y) => (
            <line key={y} x1={96} y1={y} x2={304} y2={y} stroke={C.camisaCuadro} strokeWidth={9} />
          ))}
        </g>
        <path d="M 150 300 H 250 L 262 474 Q 200 488 138 474 Z" fill={C.mandil} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 154 302 L 142 270 M 246 302 L 258 270" stroke={C.mandil} strokeWidth={10} strokeLinecap="round" />
        <rect x={170} y={380} width={60} height={40} rx={8} fill={C.mandilClaro} stroke={LINEA} strokeWidth={4} />
        <line x1={200} y1={380} x2={200} y2={420} stroke={LINEA} strokeWidth={3} />
        {/* ¡tiene de todo en el bolsillo! */}
        <rect x={178} y={366} width={8} height={22} rx={2} fill={C.lapiz} stroke={LINEA} strokeWidth={2.5} />
        <rect x={208} y={370} width={16} height={18} rx={3} fill="#FFFFFF" stroke={LINEA} strokeWidth={2.5} />
        <rect x={186} y={232} width={28} height={34} fill={C.pielSombra} stroke={LINEA} strokeWidth={4} />
      </g>

      {/* Cabeza */}
      <g transform={`translate(0 ${r * 2.8})`}>
        <circle cx={126} cy={180} r={16} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <circle cx={274} cy={180} r={16} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <ellipse cx={200} cy={170} rx={76} ry={76} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        {/* calvo arriba, pelo a los lados */}
        <path d="M 126 176 C 118 140 126 124 140 116 C 146 134 148 150 146 172 Z" fill={C.canas} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 274 176 C 282 140 274 124 260 116 C 254 134 252 150 254 172 Z" fill={C.canas} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 170 104 Q 182 98 194 104" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.5} fill="none" />
        {/* lápiz detrás de la oreja */}
        <g transform="rotate(-35 268 150)">
          <rect x={258} y={120} width={12} height={60} rx={3} fill={C.lapiz} stroke={LINEA} strokeWidth={3} />
          <path d="M 258 120 L 264 104 L 270 120 Z" fill="#F2D0A9" stroke={LINEA} strokeWidth={3} strokeLinejoin="round" />
        </g>

        <Cara g={CARA} expresion={expresion} boca={boca} cierre={cierre} mirar={mirar} colorPiel={C.piel} colorCeja={C.bigote} grosorCeja={11} />
        <ellipse cx={200} cy={196} rx={17} ry={14} fill={C.pielSombra} stroke={LINEA} strokeWidth={4} />
        {/* bigotazo */}
        <path
          d="M 200 208 C 186 202 160 202 146 216 C 140 224 146 230 156 226 C 170 222 186 224 200 220 C 214 224 230 222 244 226 C 254 230 260 224 254 216 C 240 202 214 202 200 208 Z"
          fill={C.bigote}
          stroke={LINEA}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <ellipse cx={152} cy={206} rx={12} ry={7} fill="#F29A9A" opacity={0.45} />
        <ellipse cx={248} cy={206} rx={12} ry={7} fill="#F29A9A" opacity={0.45} />
      </g>

      {/* Brazos gruesos con mangas */}
      <g transform={`translate(0 ${r * 2})`}>
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.camisa} grosor={30} colorMano={C.piel} radioMano={17} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.camisa} grosor={30} colorMano={C.piel} radioMano={17} dedo={brazos.dedo === "der"} />
      </g>
    </Lienzo>
  );
};
