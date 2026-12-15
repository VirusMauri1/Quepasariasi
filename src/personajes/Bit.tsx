import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boca, Brazo } from "./partes";
import { Expresion, Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { GROSOR, LINEA, parpadeo, respirar } from "./util";

// Bit — el robot que explica. Sabelotodo, sarcástico y flotando siempre.
export const COLORES_BIT = {
  carcasa: "#3FB8AF",
  carcasaOscura: "#2A8C85",
  pantalla: "#16212E",
  luz: "#7CF5FF",
  metal: "#B8C4CC",
  rojo: "#F25C54",
  amarillo: "#F2C84B",
};
const C = COLORES_BIT;

const HOMBRO_IZQ: [number, number] = [148, 335];
const HOMBRO_DER: [number, number] = [252, 335];

const POSES_BIT: Record<Pose, PoseBrazos> = {
  normal: { izq: { codo: [116, 390], mano: [120, 445] }, der: { codo: [284, 390], mano: [280, 445] } },
  senalar: {
    izq: { codo: [116, 390], mano: [120, 445] },
    der: { codo: [302, 300], mano: [348, 255] },
    dedo: "der",
  },
  panico: { izq: { codo: [80, 270], mano: [70, 190] }, der: { codo: [320, 270], mano: [330, 190] } },
  pensar: { izq: { codo: [116, 390], mano: [120, 445] }, der: { codo: [292, 368], mano: [236, 300] } },
};

const OjoPantalla: React.FC<{
  cx: number;
  cy: number;
  lado: "izq" | "der";
  expresion: Expresion;
  cierre: number;
  temblor: number;
}> = ({ cx, cy, lado, expresion, cierre, temblor }) => {
  const s = lado === "izq" ? 1 : -1; // hacia el centro de la cara
  const abierto = 1 - cierre;
  const trazo = { stroke: C.luz, strokeWidth: 7, strokeLinecap: "round" as const, fill: "none" };

  const rectOjo = (alto: number, dy = 0) => {
    const h = Math.max(5, alto * abierto);
    return <rect x={cx - 12} y={cy + dy - h / 2} width={24} height={h} rx={Math.min(12, h / 2)} fill={C.luz} />;
  };
  const cerrado = <line x1={cx - 13} y1={cy} x2={cx + 13} y2={cy} {...trazo} />;
  const ceja = (interior: number, exterior: number) => (
    <line x1={cx - s * 18} y1={cy + exterior} x2={cx + s * 16} y2={cy + interior} {...trazo} strokeWidth={6} />
  );

  switch (expresion) {
    case "feliz":
      return cierre > 0.5 ? cerrado : <path d={`M ${cx - 16} ${cy + 8} Q ${cx} ${cy - 16} ${cx + 16} ${cy + 8}`} {...trazo} />;
    case "sorprendido":
      return cierre > 0.5 ? (
        cerrado
      ) : (
        <g>
          <circle cx={cx} cy={cy} r={20} stroke={C.luz} strokeWidth={6} fill="none" />
          <circle cx={cx} cy={cy} r={7} fill={C.luz} />
        </g>
      );
    case "molesto":
      return (
        <g>
          {rectOjo(18, 4)}
          {ceja(-12, -26)}
        </g>
      );
    case "asustado":
      return (
        <g>
          {cierre > 0.5 ? cerrado : <circle cx={cx + temblor} cy={cy} r={10} fill={C.luz} />}
          {ceja(-30, -18)}
        </g>
      );
    case "dormido":
      return cerrado;
    case "picaro":
      return lado === "izq" ? (
        rectOjo(10, 4)
      ) : (
        <g>
          {rectOjo(32)}
          {ceja(-30, -34)}
        </g>
      );
    case "neutral":
    default:
      // Mirada de "no me impresiona"
      return rectOjo(22, 2);
  }
};

export const Bit: React.FC<PropsPersonaje> = ({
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
  const flotar = respirar(frame, fps, semilla, 0.5) * 9;
  const cierre = parpadeo(frame, semilla);
  const brazos = POSES_BIT[pose];
  const llama = 1 + Math.sin(frame * 1.9) * 0.18 + Math.sin(frame * 0.7) * 0.1;
  const antenaEncendida = Math.floor((frame + semilla * 7) / 20) % 2 === 0;
  const temblor = expresion === "asustado" ? Math.sin(frame * 2.3) * 2.5 : 0;
  const ojoX = mirar * 10;

  return (
    <svg
      viewBox="0 0 400 600"
      width={(altura * 2) / 3}
      height={altura}
      style={{ overflow: "visible", transform: voltear ? "scaleX(-1)" : undefined }}
    >
      {sombra ? <ellipse cx={200} cy={582} rx={70 - flotar * 1.5} ry={11} fill="#000" opacity={0.13} /> : null}

      <g transform={`translate(0 ${flotar - 20})`}>
        {/* Propulsor */}
        <path
          d={`M 186 500 Q 200 ${500 + 52 * llama} 214 500 Z`}
          fill={C.amarillo}
          stroke={LINEA}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M 168 468 H 232 L 218 502 H 182 Z" fill={C.metal} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />

        {/* Cuerpo */}
        <rect x={140} y={300} width={120} height={172} rx={30} fill={C.carcasa} stroke={LINEA} strokeWidth={GROSOR} />
        <rect x={163} y={330} width={74} height={56} rx={10} fill={C.pantalla} stroke={LINEA} strokeWidth={4} />
        <rect x={176} y={362} width={10} height={16} rx={2} fill={C.luz} />
        <rect x={195} y={350} width={10} height={28} rx={2} fill={C.luz} />
        <rect x={214} y={340} width={10} height={38} rx={2} fill={C.luz} />
        <circle cx={168} cy={430} r={7} fill={C.rojo} stroke={LINEA} strokeWidth={3} />
        <circle cx={190} cy={430} r={7} fill={C.amarillo} stroke={LINEA} strokeWidth={3} />
        <rect x={206} y={424} width={34} height={12} rx={6} fill={C.carcasaOscura} stroke={LINEA} strokeWidth={3} />
        <rect x={187} y={280} width={26} height={24} fill={C.metal} stroke={LINEA} strokeWidth={4} />

        {/* Cabeza */}
        <line x1={200} y1={98} x2={200} y2={60} stroke={LINEA} strokeWidth={6} />
        <circle cx={200} cy={52} r={11} fill={antenaEncendida ? C.rojo : "#8C2F2B"} stroke={LINEA} strokeWidth={4} />
        <rect x={80} y={160} width={20} height={64} rx={7} fill={C.carcasaOscura} stroke={LINEA} strokeWidth={GROSOR} />
        <rect x={300} y={160} width={20} height={64} rx={7} fill={C.carcasaOscura} stroke={LINEA} strokeWidth={GROSOR} />
        <rect x={95} y={95} width={210} height={190} rx={40} fill={C.carcasa} stroke={LINEA} strokeWidth={GROSOR} />
        <rect x={118} y={118} width={164} height={144} rx={26} fill={C.pantalla} stroke={LINEA} strokeWidth={4} />
        <path d="M 134 134 Q 150 124 170 126" stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={6} strokeLinecap="round" fill="none" />

        <OjoPantalla cx={165 + ojoX} cy={180} lado="izq" expresion={expresion} cierre={cierre} temblor={temblor} />
        <OjoPantalla cx={235 + ojoX} cy={180} lado="der" expresion={expresion} cierre={cierre} temblor={temblor} />
        <Boca forma={boca} expresion={expresion} x={200 + ojoX * 0.5} y={232} ancho={64} modo="pantalla" colorPantalla={C.luz} />

        {/* Brazos */}
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.metal} grosor={14} colorMano={C.carcasa} radioMano={15} articulacion={C.carcasaOscura} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.metal} grosor={14} colorMano={C.carcasa} radioMano={15} articulacion={C.carcasaOscura} dedo={brazos.dedo === "der"} />
      </g>
    </svg>
  );
};
