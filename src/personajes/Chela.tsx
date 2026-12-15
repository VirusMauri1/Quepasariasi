import React from "react";
import { Cara, GeometriaCara, Lienzo, useVida } from "./base";
import { Brazo } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { GROSOR, LINEA } from "./util";

// Abuela Chela — la abuela de Tito. Tierna, con un pasado misterioso y un bastón que usa como arma.
export const COLORES_CHELA = {
  piel: "#F2C9A8",
  pielSombra: "#DDA583",
  pelo: "#E4E1EC",
  peloSombra: "#C2BDD1",
  vestido: "#7FC8A9",
  vestidoOscuro: "#5BA888",
  chal: "#9A63B8",
  chalOscuro: "#7A4797",
  lentes: "#D9534F",
  medias: "#E9CDB6",
  zapatos: "#7A4E36",
  baston: "#8A5A3C",
  mejillas: "#F29A9A",
};
const C = COLORES_CHELA;

const HOMBRO_IZQ: [number, number] = [150, 300];
const HOMBRO_DER: [number, number] = [250, 300];

const POSES_CHELA: Record<Pose, PoseBrazos> = {
  normal: { izq: { codo: [120, 365], mano: [112, 420] }, der: { codo: [278, 362], mano: [262, 418] } },
  senalar: {
    izq: { codo: [120, 365], mano: [112, 420] },
    der: { codo: [306, 285], mano: [348, 240] },
    dedo: "der",
  },
  // ¡Bastón en alto!
  panico: { izq: { codo: [98, 250], mano: [112, 180] }, der: { codo: [300, 250], mano: [288, 182] } },
  pensar: { izq: { codo: [120, 365], mano: [112, 420] }, der: { codo: [282, 352], mano: [230, 262] }, dedo: "der" },
};

const CARA: GeometriaCara = {
  ojos: { izq: 170, der: 230, cy: 182, rx: 13, ry: 15 },
  pupila: 7,
  boca: { x: 200, y: 228, ancho: 48 },
  sudor: { x: 282, y: 130 },
};

/** Bastón: si la mano está abajo se apoya en el piso; si está arriba, lo levanta como arma. */
const Baston: React.FC<{ mano: [number, number] }> = ({ mano: [x, y] }) => {
  const abajo = y > 330;
  const punta = abajo ? 580 : y - 150;
  const mango = abajo ? `M ${x} ${y - 6} Q ${x} ${y - 36} ${x + 26} ${y - 34}` : `M ${x} ${y + 6} Q ${x} ${y + 36} ${x - 26} ${y + 34}`;
  return (
    <g>
      <path d={`M ${x} ${y} L ${x} ${punta}`} stroke={LINEA} strokeWidth={17} strokeLinecap="round" />
      <path d={`M ${x} ${y} L ${x} ${punta}`} stroke={C.baston} strokeWidth={9} strokeLinecap="round" />
      <path d={mango} stroke={LINEA} strokeWidth={17} strokeLinecap="round" fill="none" />
      <path d={mango} stroke={C.baston} strokeWidth={9} strokeLinecap="round" fill="none" />
    </g>
  );
};

export const Chela: React.FC<PropsPersonaje> = ({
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
  const brazos = POSES_CHELA[pose];

  return (
    <Lienzo altura={altura} voltear={voltear} sombra={sombra} anchoSombra={100}>
      {/* Piernas, medias y zapatos */}
      <rect x={168} y={480} width={26} height={84} rx={10} fill={C.medias} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={206} y={480} width={26} height={84} rx={10} fill={C.medias} stroke={LINEA} strokeWidth={GROSOR} />
      <ellipse cx={176} cy={566} rx={30} ry={14} fill={C.zapatos} stroke={LINEA} strokeWidth={GROSOR} />
      <ellipse cx={226} cy={566} rx={30} ry={14} fill={C.zapatos} stroke={LINEA} strokeWidth={GROSOR} />

      {/* Vestido y chal */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <path
          d="M 158 280 C 150 330 120 430 116 498 Q 200 516 284 498 C 280 430 250 330 242 280 Z"
          fill={C.vestido}
          stroke={LINEA}
          strokeWidth={GROSOR}
          strokeLinejoin="round"
        />
        {[
          [160, 420],
          [205, 455],
          [245, 410],
          [180, 380],
          [228, 370],
          [140, 470],
          [262, 470],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <circle r={7} fill="#FFFFFF" opacity={0.85} />
            <circle r={3} fill="#F7D36B" />
          </g>
        ))}
        <path d="M 120 488 Q 200 506 280 488" stroke={C.vestidoOscuro} strokeWidth={8} fill="none" />
        {/* chal con flecos */}
        <path
          d="M 132 282 Q 200 262 268 282 L 252 352 Q 200 392 148 352 Z"
          fill={C.chal}
          stroke={LINEA}
          strokeWidth={GROSOR}
          strokeLinejoin="round"
        />
        {[160, 176, 192, 208, 224, 240].map((x, i) => (
          <line key={x} x1={x} y1={358 + Math.abs(i - 2.5) * -6 + 14} x2={x} y2={384 + Math.abs(i - 2.5) * -6 + 6} stroke={C.chalOscuro} strokeWidth={4} strokeLinecap="round" />
        ))}
        <circle cx={200} cy={300} r={9} fill="#F7D36B" stroke={LINEA} strokeWidth={3.5} />
        <rect x={188} y={244} width={24} height={30} fill={C.pielSombra} stroke={LINEA} strokeWidth={4} />
      </g>

      {/* Cabeza */}
      <g transform={`translate(0 ${r * 2.5})`}>
        {/* chongo */}
        <circle cx={200} cy={88} r={34} fill={C.pelo} stroke={LINEA} strokeWidth={GROSOR} />
        <path d="M 178 82 Q 200 70 222 84" stroke={C.peloSombra} strokeWidth={5} fill="none" strokeLinecap="round" />
        <rect x={194} y={52} width={10} height={30} rx={4} fill="#F7D36B" stroke={LINEA} strokeWidth={3} transform="rotate(25 199 67)" />
        {/* orejas con perlas */}
        <circle cx={128} cy={190} r={14} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <circle cx={272} cy={190} r={14} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <circle cx={128} cy={208} r={6} fill="#FFFFFF" stroke={LINEA} strokeWidth={2.5} />
        <circle cx={272} cy={208} r={6} fill="#FFFFFF" stroke={LINEA} strokeWidth={2.5} />
        <ellipse cx={200} cy={180} rx={72} ry={72} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        {/* pelo canoso peinado hacia atrás */}
        <path
          d="M 128 172 C 122 110 160 106 200 106 C 240 106 278 110 272 172 C 262 146 246 132 222 128 C 210 138 190 138 178 128 C 154 132 138 146 128 172 Z"
          fill={C.pelo}
          stroke={LINEA}
          strokeWidth={GROSOR}
          strokeLinejoin="round"
        />
        <path d="M 160 120 Q 172 130 182 128 M 218 128 Q 230 130 242 120" stroke={C.peloSombra} strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={152} cy={214} rx={15} ry={9} fill={C.mejillas} opacity={0.6} />
        <ellipse cx={248} cy={214} rx={15} ry={9} fill={C.mejillas} opacity={0.6} />

        <Cara g={CARA} expresion={expresion} boca={boca} cierre={cierre} mirar={mirar} colorPiel={C.piel} colorCeja={C.peloSombra} grosorCeja={7} />

        {/* lentes enormes */}
        <circle cx={170} cy={182} r={30} fill="#FFFFFF" fillOpacity={0.18} stroke={C.lentes} strokeWidth={6} />
        <circle cx={230} cy={182} r={30} fill="#FFFFFF" fillOpacity={0.18} stroke={C.lentes} strokeWidth={6} />
        <path d="M 194 176 Q 200 170 206 176" stroke={C.lentes} strokeWidth={5} fill="none" />
        <path d="M 158 166 L 166 160" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        <path d="M 218 166 L 226 160" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        <circle cx={200} cy={205} r={7} fill={C.pielSombra} />
      </g>

      {/* Brazos y bastón */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <Baston mano={brazos.izq.mano} />
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.chal} grosor={24} colorMano={C.piel} radioMano={14} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.chal} grosor={24} colorMano={C.piel} radioMano={14} dedo={brazos.dedo === "der"} />
      </g>
    </Lienzo>
  );
};
