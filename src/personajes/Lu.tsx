import React from "react";
import { Cara, GeometriaCara, Lienzo, useVida } from "./base";
import { Brazo } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { GROSOR, LINEA } from "./util";

// Lu — siempre grabando con el celular. Todo es contenido. Es la voz de "el chat" en las historias.
export const COLORES_LU = {
  piel: "#F6D2B8",
  pielSombra: "#E2B08E",
  pelo: "#2E2347",
  peloMecha: "#FF6FA8",
  sudadera: "#FF8FBF",
  sudaderaOscura: "#E56A9E",
  leggings: "#2B2B3A",
  tenis: "#FFFFFF",
  suela: "#C9A7F2",
  funda: "#7C5CE0",
  pantalla: "#9FE8FF",
};
const C = COLORES_LU;

const HOMBRO_IZQ: [number, number] = [152, 268];
const HOMBRO_DER: [number, number] = [248, 268];

// La mano izquierda (de la pantalla) siempre sostiene el celular: grabándose en selfie.
const POSES_LU: Record<Pose, PoseBrazos> = {
  normal: { izq: { codo: [104, 318], mano: [92, 236] }, der: { codo: [276, 338], mano: [268, 404] } },
  senalar: {
    izq: { codo: [104, 318], mano: [92, 236] },
    der: { codo: [308, 252], mano: [350, 204] },
    dedo: "der",
  },
  panico: { izq: { codo: [96, 222], mano: [104, 140] }, der: { codo: [302, 226], mano: [286, 150] } },
  pensar: { izq: { codo: [104, 318], mano: [92, 236] }, der: { codo: [284, 332], mano: [228, 244] }, dedo: "der" },
};

const CARA: GeometriaCara = {
  ojos: { izq: 170, der: 230, cy: 164, rx: 18, ry: 21 },
  pupila: 9,
  boca: { x: 200, y: 212, ancho: 56 },
  sudor: { x: 286, y: 116 },
};

const Celular: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => {
  const rec = Math.floor(frame / 15) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <rect x={-24} y={-62} width={48} height={84} rx={10} fill={C.funda} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={-17} y={-54} width={34} height={64} rx={5} fill={C.pantalla} />
      <circle cx={10} cy={-46} r={4.5} fill={rec ? "#F25C54" : "#7A2E2A"} />
      <path d="M -10 -30 L 4 -22 L -10 -14 Z" fill="#FFFFFF" opacity={0.9} />
    </g>
  );
};

export const Lu: React.FC<PropsPersonaje> = ({
  expresion = "neutral",
  pose = "normal",
  boca = "X",
  mirar = 0,
  altura = 600,
  semilla = 0,
  voltear = false,
  sombra = true,
}) => {
  const { r, cierre, frame } = useVida(expresion, semilla);
  const brazos = POSES_LU[pose];
  const cel = brazos.izq.mano;

  return (
    <Lienzo altura={altura} voltear={voltear} sombra={sombra}>
      {/* Pelo largo, por detrás de todo */}
      <g transform={`translate(0 ${r * 3})`}>
        <path
          d="M 124 150 C 118 220 112 290 132 322 L 268 322 C 288 290 282 220 276 150 Z"
          fill={C.pelo}
          stroke={LINEA}
          strokeWidth={GROSOR}
          strokeLinejoin="round"
        />
        <path d="M 262 180 C 272 230 274 280 262 318" stroke={C.peloMecha} strokeWidth={16} strokeLinecap="round" fill="none" />
      </g>

      {/* Piernas y tenis de plataforma */}
      <rect x={166} y={410} width={30} height={140} rx={12} fill={C.leggings} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={204} y={410} width={30} height={140} rx={12} fill={C.leggings} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={140} y={540} width={62} height={26} rx={12} fill={C.tenis} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={198} y={540} width={62} height={26} rx={12} fill={C.tenis} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={140} y={562} width={62} height={16} rx={6} fill={C.suela} stroke={LINEA} strokeWidth={4} />
      <rect x={198} y={562} width={62} height={16} rx={6} fill={C.suela} stroke={LINEA} strokeWidth={4} />

      {/* Sudadera oversize con estrella */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <path d="M 140 262 Q 200 236 260 262 L 270 420 Q 200 436 130 420 Z" fill={C.sudadera} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <rect x={134} y={398} width={132} height={26} rx={12} fill={C.sudaderaOscura} stroke={LINEA} strokeWidth={4} />
        <path
          d="M 200 300 L 210 324 L 236 326 L 216 342 L 223 368 L 200 354 L 177 368 L 184 342 L 164 326 L 190 324 Z"
          fill="#FFF3A6"
          stroke={LINEA}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <rect x={188} y={212} width={24} height={34} fill={C.pielSombra} stroke={LINEA} strokeWidth={4} />
        <path d="M 162 250 Q 200 272 238 250" stroke={C.sudaderaOscura} strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>

      {/* Cabeza */}
      <g transform={`translate(0 ${r * 3})`}>
        <ellipse cx={200} cy={158} rx={72} ry={76} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        {/* fleco recto con mecha rosa */}
        <path
          d="M 124 168 C 112 96 156 70 200 72 C 248 70 290 100 276 168 C 272 150 266 138 258 130 L 142 130 C 134 138 128 150 124 168 Z"
          fill={C.pelo}
          stroke={LINEA}
          strokeWidth={GROSOR}
          strokeLinejoin="round"
        />
        <path d="M 232 82 C 248 92 256 110 258 128" stroke={C.peloMecha} strokeWidth={12} strokeLinecap="round" fill="none" />
        {/* chonguito arriba */}
        <circle cx={168} cy={70} r={20} fill={C.pelo} stroke={LINEA} strokeWidth={GROSOR} />
        <rect x={160} y={84} width={18} height={8} rx={4} fill={C.peloMecha} stroke={LINEA} strokeWidth={3} />

        <Cara g={CARA} expresion={expresion} boca={boca} cierre={cierre} mirar={mirar} colorPiel={C.piel} colorCeja={C.pelo} grosorCeja={7} />
        <path d="M 199 174 Q 205 184 197 188" stroke={C.pielSombra} strokeWidth={4} strokeLinecap="round" fill="none" />
        {/* corazoncito en la mejilla y rubor */}
        <path d="M 248 192 C 248 186 256 186 256 192 C 256 186 264 186 264 192 C 264 198 256 204 256 204 C 256 204 248 198 248 192 Z" fill={C.peloMecha} />
        <ellipse cx={150} cy={196} rx={13} ry={7} fill={C.peloMecha} opacity={0.35} />
      </g>

      {/* Brazos + celular */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.sudadera} grosor={26} colorMano={C.piel} radioMano={15} dedo={brazos.dedo === "izq"} />
        <Celular x={cel[0]} y={cel[1] - 6} frame={frame} />
        <circle cx={cel[0] + 4} cy={cel[1] + 6} r={13} fill={C.piel} stroke={LINEA} strokeWidth={4} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.sudadera} grosor={26} colorMano={C.piel} radioMano={15} dedo={brazos.dedo === "der"} />
      </g>
    </Lienzo>
  );
};
