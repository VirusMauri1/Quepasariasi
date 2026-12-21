import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boca, Brazo, Ceja, Ojo, Sudor } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { EXPR, GROSOR, LINEA, parpadeo, respirar } from "./util";

// Michi — el gato caótico. Le pasa de todo en cada escenario.
export const COLORES_MICHI = {
  pelaje: "#9B8AC4",
  pelajeOscuro: "#7563A8",
  panza: "#EDE6F8",
  rosa: "#F2A7C3",
  bandana: "#E94B4B",
  bandanaOscura: "#B8303A",
};
const C = COLORES_MICHI;

const HOMBRO_IZQ: [number, number] = [142, 345];
const HOMBRO_DER: [number, number] = [258, 345];

const POSES_MICHI: Record<Pose, PoseBrazos> = {
  normal: { izq: { codo: [116, 405], mano: [124, 458] }, der: { codo: [284, 405], mano: [276, 458] } },
  senalar: {
    izq: { codo: [116, 405], mano: [124, 458] },
    der: { codo: [312, 318], mano: [352, 272] },
    dedo: "der",
  },
  panico: { izq: { codo: [80, 290], mano: [84, 205] }, der: { codo: [320, 290], mano: [316, 205] } },
  pensar: { izq: { codo: [116, 405], mano: [124, 458] }, der: { codo: [294, 385], mano: [238, 312] } },
};

const OJO = { izq: 160, der: 240, cy: 212, rx: 24, ry: 27 };

/** Gorrito de duende verde con cascabel (qps-011): va entre las orejas. */
const GorroDuende: React.FC<{ frame: number }> = ({ frame }) => {
  const balanceo = Math.sin(frame / 9) * 6;
  return (
    <g>
      <g transform={`rotate(${balanceo} 250 60)`}>
        <path d="M 140 142 Q 150 60 220 36 Q 290 14 336 -30 Q 320 40 268 80 L 262 142 Z" fill="#3FA65A" stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 196 46 Q 230 34 250 20 M 172 84 Q 210 70 262 70" stroke="#2E8546" strokeWidth={8} fill="none" strokeLinecap="round" />
        <circle cx={338} cy={-30} r={20} fill="#FFD93D" stroke={LINEA} strokeWidth={4} />
        <path d="M 330 -24 h 16" stroke={LINEA} strokeWidth={4} strokeLinecap="round" />
      </g>
      <path d="M 128 150 Q 200 116 272 150 L 270 132 Q 200 98 130 132 Z" fill="#E5484D" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
      {[150, 178, 206, 234, 258].map((x) => (
        <circle key={x} cx={x} cy={132 - Math.sin(((x - 128) / 144) * Math.PI) * 14} r={5} fill="#FFFFFF" />
      ))}
    </g>
  );
};

export const Michi: React.FC<PropsPersonaje> = ({
  expresion = "neutral",
  pose = "normal",
  boca = "X",
  mirar = 0,
  altura = 600,
  semilla = 0,
  voltear = false,
  sombra = true,
  disfraz,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = respirar(frame, fps, semilla);
  const cola = respirar(frame, fps, semilla + 3, 0.6) * (expresion === "asustado" ? 4 : 10);
  const e = EXPR[expresion];
  const cierre = Math.max(e.cierre, parpadeo(frame, semilla));
  const brazos = POSES_MICHI[pose];
  const ry = OJO.ry * e.altoOjo;
  const erizado = expresion === "asustado" || expresion === "sorprendido";

  return (
    <svg
      viewBox="0 0 400 600"
      width={(altura * 2) / 3}
      height={altura}
      style={{ overflow: "visible", transform: voltear ? "scaleX(-1)" : undefined }}
    >
      {sombra ? <ellipse cx={200} cy={582} rx={100} ry={12} fill="#000" opacity={0.15} /> : null}

      {/* Cola */}
      <g transform={`rotate(${cola} 262 470)`}>
        <path d="M 262 470 C 330 460 345 390 318 340" stroke={LINEA} strokeWidth={34} strokeLinecap="round" fill="none" />
        <path d="M 262 470 C 330 460 345 390 318 340" stroke={C.pelaje} strokeWidth={24} strokeLinecap="round" fill="none" />
        <circle cx={318} cy={340} r={12} fill={C.pelajeOscuro} />
      </g>

      {/* Patas */}
      <rect x={150} y={498} width={38} height={66} rx={16} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={212} y={498} width={38} height={66} rx={16} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />
      <ellipse cx={164} cy={566} rx={32} ry={16} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />
      <ellipse cx={236} cy={566} rx={32} ry={16} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />

      {/* Cuerpo */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <path
          d="M 200 300 C 280 300 302 420 292 482 C 284 540 116 540 108 482 C 98 420 120 300 200 300 Z"
          fill={C.pelaje}
          stroke={LINEA}
          strokeWidth={GROSOR}
        />
        <ellipse cx={200} cy={452} rx={58} ry={62} fill={C.panza} />
        <path d="M 136 296 Q 200 322 264 296 L 200 356 Z" fill={C.bandana} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={200} cy={318} r={4} fill="#FFFFFF" />
        <circle cx={186} cy={308} r={3} fill="#FFFFFF" />
        <circle cx={214} cy={308} r={3} fill="#FFFFFF" />
      </g>

      {/* Cabeza */}
      <g transform={`translate(0 ${r * 3})`}>
        <path d="M 106 175 L 116 80 L 172 128 Z" fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 294 175 L 284 80 L 228 128 Z" fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 122 152 L 126 104 L 158 132 Z" fill={C.rosa} />
        <path d="M 278 152 L 274 104 L 242 132 Z" fill={C.rosa} />
        <ellipse cx={200} cy={218} rx={106} ry={92} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />
        {erizado ? (
          <path
            d="M 172 132 L 180 100 L 192 128 L 200 94 L 208 128 L 220 100 L 228 132"
            stroke={LINEA}
            strokeWidth={4}
            strokeLinejoin="round"
            fill={C.pelaje}
          />
        ) : null}
        <path d="M 200 132 V 154 M 180 136 L 184 152 M 220 136 L 216 152" stroke={C.pelajeOscuro} strokeWidth={6} strokeLinecap="round" />
        {disfraz === "duende" ? <GorroDuende frame={frame} /> : null}

        <ellipse cx={200} cy={262} rx={40} ry={26} fill={C.panza} />
        <Ojo cx={OJO.izq} cy={OJO.cy} rx={OJO.rx} ry={ry} cierre={cierre} pupila={11 * e.pupila} mirarX={mirar} colorPiel={C.pelaje} />
        <Ojo cx={OJO.der} cy={OJO.cy} rx={OJO.rx} ry={ry} cierre={cierre} pupila={11 * e.pupila} mirarX={mirar} colorPiel={C.pelaje} />
        <Ceja cx={OJO.izq} cy={OJO.cy} rx={OJO.rx * 0.8} ry={OJO.ry * 0.85} alturas={e.cejaIzq} lado="izq" color={C.pelajeOscuro} grosor={8} />
        <Ceja cx={OJO.der} cy={OJO.cy} rx={OJO.rx * 0.8} ry={OJO.ry * 0.85} alturas={e.cejaDer} lado="der" color={C.pelajeOscuro} grosor={8} />

        <path d="M 189 246 H 211 L 200 258 Z" fill={C.rosa} stroke={LINEA} strokeWidth={3.5} strokeLinejoin="round" />
        <Boca forma={boca} expresion={expresion} x={200} y={279} ancho={56} />
        <path
          d="M 150 262 L 96 250 M 150 270 L 92 272 M 152 278 L 98 292 M 250 262 L 304 250 M 250 270 L 308 272 M 248 278 L 302 292"
          stroke={LINEA}
          strokeWidth={3}
          strokeLinecap="round"
        />
        {e.sudor ? <Sudor x={316} y={150} escala={1.2} /> : null}
      </g>

      {/* Brazos */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.pelaje} grosor={24} colorMano={C.pelaje} radioMano={16} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.pelaje} grosor={24} colorMano={C.pelaje} radioMano={16} dedo={brazos.dedo === "der"} />
      </g>
    </svg>
  );
};
