import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boca, Brazo, Ceja, Ojo, Sudor } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { EXPR, GROSOR, LINEA, parpadeo, respirar } from "./util";

// Tito — el curioso. Adolescente con sudadera naranja, siempre preguntando "¿y si...?"
export const COLORES_TITO = {
  piel: "#F4C7A1",
  pielSombra: "#E0A47D",
  pelo: "#4A2E1F",
  sudadera: "#F28C38",
  sudaderaOscura: "#D46A1C",
  jeans: "#33456B",
  tenis: "#FFFFFF",
  tenisDetalle: "#E94B4B",
};
const C = COLORES_TITO;

const HOMBRO_IZQ: [number, number] = [150, 262];
const HOMBRO_DER: [number, number] = [250, 262];

const POSES_TITO: Record<Pose, PoseBrazos> = {
  normal: { izq: { codo: [124, 335], mano: [130, 405] }, der: { codo: [276, 335], mano: [270, 405] } },
  senalar: {
    izq: { codo: [124, 335], mano: [130, 405] },
    der: { codo: [308, 248], mano: [350, 200] },
    dedo: "der",
  },
  panico: { izq: { codo: [96, 222], mano: [112, 145] }, der: { codo: [304, 222], mano: [288, 145] } },
  pensar: { izq: { codo: [124, 335], mano: [130, 405] }, der: { codo: [284, 330], mano: [228, 238] }, dedo: "der" },
};

const OJO = { izq: 170, der: 230, cy: 160, rx: 17, ry: 20 };

export const Tito: React.FC<PropsPersonaje> = ({
  expresion = "neutral",
  pose = "normal",
  boca = "X",
  mirar = 0,
  altura = 600,
  semilla = 0,
  voltear = false,
  sombra = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = respirar(frame, fps, semilla);
  const e = EXPR[expresion];
  const cierre = Math.max(e.cierre, parpadeo(frame, semilla));
  const brazos = POSES_TITO[pose];
  const ry = OJO.ry * e.altoOjo;

  return (
    <svg
      viewBox="0 0 400 600"
      width={(altura * 2) / 3}
      height={altura}
      style={{ overflow: "visible", transform: voltear ? "scaleX(-1)" : undefined }}
    >
      {sombra ? <ellipse cx={200} cy={582} rx={95} ry={12} fill="#000" opacity={0.15} /> : null}

      {/* Piernas y tenis */}
      <rect x={163} y={400} width={34} height={155} rx={12} fill={C.jeans} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={203} y={400} width={34} height={155} rx={12} fill={C.jeans} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={138} y={546} width={64} height={30} rx={13} fill={C.tenis} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={198} y={546} width={64} height={30} rx={13} fill={C.tenis} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={148} y={555} width={30} height={7} rx={3.5} fill={C.tenisDetalle} />
      <rect x={222} y={555} width={30} height={7} rx={3.5} fill={C.tenisDetalle} />

      {/* Torso (respira) */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <rect x={132} y={235} width={136} height={185} rx={42} fill={C.sudadera} stroke={LINEA} strokeWidth={GROSOR} />
        <rect x={138} y={392} width={124} height={22} rx={10} fill={C.sudaderaOscura} />
        <path d="M 162 330 H 238 L 250 378 H 150 Z" fill={C.sudaderaOscura} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <rect x={186} y={205} width={28} height={36} fill={C.pielSombra} stroke={LINEA} strokeWidth={4} />
        <ellipse cx={200} cy={240} rx={60} ry={20} fill={C.sudaderaOscura} stroke={LINEA} strokeWidth={4} />
        <line x1={186} y1={252} x2={183} y2={296} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        <line x1={214} y1={252} x2={217} y2={296} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
      </g>

      {/* Cabeza (respira un poco más) */}
      <g transform={`translate(0 ${r * 3})`}>
        <circle cx={127} cy={165} r={16} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <circle cx={273} cy={165} r={16} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <ellipse cx={200} cy={152} rx={74} ry={78} fill={C.piel} stroke={LINEA} strokeWidth={GROSOR} />
        <path
          d="M 126 150 C 116 90 160 58 205 62 C 255 62 288 95 276 150 C 268 128 256 114 240 110 L 244 130 L 222 108 L 214 128 L 196 106 L 186 126 L 170 108 C 150 114 134 128 126 150 Z"
          fill={C.pelo}
          stroke={LINEA}
          strokeWidth={GROSOR}
          strokeLinejoin="round"
        />
        <path d="M 196 66 C 190 38 214 28 230 40 C 216 42 208 52 210 66 Z" fill={C.pelo} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />

        <Ojo cx={OJO.izq} cy={OJO.cy} rx={OJO.rx} ry={ry} cierre={cierre} pupila={8.5 * e.pupila} mirarX={mirar} colorPiel={C.piel} />
        <Ojo cx={OJO.der} cy={OJO.cy} rx={OJO.rx} ry={ry} cierre={cierre} pupila={8.5 * e.pupila} mirarX={mirar} colorPiel={C.piel} />
        <Ceja cx={OJO.izq} cy={OJO.cy} rx={OJO.rx} ry={OJO.ry} alturas={e.cejaIzq} lado="izq" color={C.pelo} grosor={8} />
        <Ceja cx={OJO.der} cy={OJO.cy} rx={OJO.rx} ry={OJO.ry} alturas={e.cejaDer} lado="der" color={C.pelo} grosor={8} />

        <path d="M 199 172 Q 207 184 197 189" stroke={C.pielSombra} strokeWidth={4} strokeLinecap="round" fill="none" />
        <Boca forma={boca} expresion={expresion} x={200} y={209} ancho={64} />
        {e.sudor ? <Sudor x={284} y={112} /> : null}
      </g>

      {/* Brazos (encima, para que la mano pueda ir a la barbilla) */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.sudadera} grosor={26} colorMano={C.piel} radioMano={15} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.sudadera} grosor={26} colorMano={C.piel} radioMano={15} dedo={brazos.dedo === "der"} />
      </g>
    </svg>
  );
};
