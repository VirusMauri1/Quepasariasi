import React from "react";
import { Expresion, FormaBoca, Punto } from "./tipos";
import { LINEA, segmentoInferior, segmentoSuperior } from "./util";

// ---------- Ojo orgánico (Tito, Michi) ----------

type OjoProps = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** 0 abierto, 1 cerrado */
  cierre: number;
  pupila: number;
  mirarX: number;
  mirarY?: number;
  colorPiel: string;
  grosor?: number;
};

export const Ojo: React.FC<OjoProps> = ({
  cx,
  cy,
  rx,
  ry,
  cierre,
  pupila,
  mirarX,
  mirarY = 0,
  colorPiel,
  grosor = 4,
}) => {
  const c = Math.min(1, Math.max(0, cierre));
  if (c > 0.92) {
    return (
      <path
        d={`M ${cx - rx} ${cy} Q ${cx} ${cy + ry * 0.4} ${cx + rx} ${cy}`}
        stroke={LINEA}
        strokeWidth={grosor + 1}
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  const px = cx + mirarX * rx * 0.42;
  const py = cy + mirarY * ry * 0.3 + ry * 0.08;
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" />
      <circle cx={px} cy={py} r={pupila} fill="#1B1B1F" />
      <circle cx={px - pupila * 0.35} cy={py - pupila * 0.38} r={pupila * 0.32} fill="#FFFFFF" />
      {c > 0.02 ? <path d={segmentoSuperior(cx, cy, rx, ry, c)} fill={colorPiel} /> : null}
      {c > 0.02 ? (
        <path
          d={segmentoSuperior(cx, cy, rx, ry, c)}
          fill="none"
          stroke={LINEA}
          strokeWidth={grosor}
          strokeLinejoin="round"
        />
      ) : null}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={LINEA} strokeWidth={grosor} />
    </g>
  );
};

// ---------- Ceja ----------

type CejaProps = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** [interior, exterior] en múltiplos de ry respecto al centro del ojo */
  alturas: [number, number];
  lado: "izq" | "der";
  color: string;
  grosor: number;
};

export const Ceja: React.FC<CejaProps> = ({ cx, cy, rx, ry, alturas, lado, color, grosor }) => {
  const s = lado === "izq" ? 1 : -1;
  const interior: Punto = [cx + s * rx * 1.05, cy + alturas[0] * ry];
  const exterior: Punto = [cx - s * rx * 1.15, cy + alturas[1] * ry];
  const control: Punto = [
    (interior[0] + exterior[0]) / 2,
    Math.min(interior[1], exterior[1]) - ry * 0.28,
  ];
  return (
    <path
      d={`M ${exterior[0]} ${exterior[1]} Q ${control[0]} ${control[1]} ${interior[0]} ${interior[1]}`}
      stroke={color}
      strokeWidth={grosor}
      strokeLinecap="round"
      fill="none"
    />
  );
};

// ---------- Gota de sudor ----------

export const Sudor: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${escala})`}
    d="M 0 -18 Q 13 2 0 10 Q -13 2 0 -18 Z"
    fill="#8FD3FF"
    stroke={LINEA}
    strokeWidth={3}
    strokeLinejoin="round"
  />
);

// ---------- Boca ----------

const INTERIOR = "#5A1F2B";
const DIENTES = "#FFFFFF";
const LENGUA = "#E8697A";

type BocaProps = {
  forma: FormaBoca;
  expresion: Expresion;
  x: number;
  y: number;
  ancho: number;
  /** "pantalla": solo trazos de luz, para la cara de Bit */
  modo?: "normal" | "pantalla";
  colorPantalla?: string;
};

export const Boca: React.FC<BocaProps> = ({
  forma,
  expresion,
  x,
  y,
  ancho: w,
  modo = "normal",
  colorPantalla = "#7CF5FF",
}) => {
  const pantalla = modo === "pantalla";
  const trazo = pantalla ? colorPantalla : LINEA;
  const gr = pantalla ? 5 : 4.5;

  const relleno = pantalla
    ? { fill: colorPantalla, fillOpacity: 0.22 }
    : { fill: INTERIOR, fillOpacity: 1 };

  const linea = (d: string) => (
    <path d={d} stroke={trazo} strokeWidth={gr + 0.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  );

  const abierta = (
    rx: number,
    ry: number,
    opciones: { dientes?: number; dientesAbajo?: number; lengua?: number; lenguaArriba?: boolean } = {},
  ) => {
    const { dientes = 0.28, dientesAbajo = 0, lengua = 0.32, lenguaArriba = false } = opciones;
    return (
      <g>
        <ellipse cx={0} cy={0} rx={rx} ry={ry} {...relleno} />
        {!pantalla && lenguaArriba ? (
          <ellipse cx={0} cy={-ry * 0.25} rx={rx * 0.42} ry={ry * 0.42} fill={LENGUA} />
        ) : null}
        {!pantalla && !lenguaArriba && lengua > 0 ? (
          <path d={segmentoInferior(0, 0, rx, ry, lengua)} fill={LENGUA} />
        ) : null}
        {!pantalla && dientes > 0 ? <path d={segmentoSuperior(0, 0, rx, ry, dientes)} fill={DIENTES} /> : null}
        {!pantalla && dientesAbajo > 0 ? (
          <path d={segmentoInferior(0, 0, rx, ry, dientesAbajo)} fill={DIENTES} />
        ) : null}
        <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke={trazo} strokeWidth={gr} />
      </g>
    );
  };

  let contenido: React.ReactNode;
  switch (forma) {
    case "A":
      contenido = linea(`M ${-0.3 * w} 0 Q 0 ${0.05 * w} ${0.3 * w} 0`);
      break;
    case "B":
      contenido = abierta(0.34 * w, 0.13 * w, { dientes: 0.5, dientesAbajo: 0.42, lengua: 0 });
      break;
    case "C":
      contenido = abierta(0.36 * w, 0.22 * w);
      break;
    case "D":
      contenido = abierta(0.44 * w, 0.34 * w, { dientes: 0.22, lengua: 0.36 });
      break;
    case "E":
      contenido = abierta(0.27 * w, 0.22 * w, { dientes: 0.18, lengua: 0.3 });
      break;
    case "F":
      contenido = (
        <g>
          <ellipse cx={0} cy={0} rx={0.13 * w} ry={0.15 * w} {...relleno} />
          <ellipse cx={0} cy={0} rx={0.13 * w} ry={0.15 * w} fill="none" stroke={trazo} strokeWidth={gr + 2} />
        </g>
      );
      break;
    case "G":
      contenido = abierta(0.3 * w, 0.11 * w, { dientes: 0.75, lengua: 0 });
      break;
    case "H":
      contenido = abierta(0.34 * w, 0.24 * w, { dientes: 0.25, lenguaArriba: true });
      break;
    case "X":
    default:
      contenido = bocaReposo(expresion, w, trazo, gr, relleno, linea);
      break;
  }

  return <g transform={`translate(${x} ${y})`}>{contenido}</g>;
};

const bocaReposo = (
  expresion: Expresion,
  w: number,
  trazo: string,
  gr: number,
  relleno: { fill: string; fillOpacity: number },
  linea: (d: string) => React.ReactNode,
): React.ReactNode => {
  switch (expresion) {
    case "feliz": {
      const d = `M ${-0.36 * w} ${-0.05 * w} Q 0 ${0.36 * w} ${0.36 * w} ${-0.05 * w} Q 0 ${0.08 * w} ${-0.36 * w} ${-0.05 * w} Z`;
      return (
        <g>
          <path d={d} {...relleno} />
          <path d={d} fill="none" stroke={trazo} strokeWidth={gr} strokeLinejoin="round" />
        </g>
      );
    }
    case "sorprendido":
      return (
        <g>
          <ellipse cx={0} cy={0} rx={0.12 * w} ry={0.16 * w} {...relleno} />
          <ellipse cx={0} cy={0} rx={0.12 * w} ry={0.16 * w} fill="none" stroke={trazo} strokeWidth={gr} />
        </g>
      );
    case "molesto":
      return linea(`M ${-0.27 * w} ${0.07 * w} Q 0 ${-0.09 * w} ${0.27 * w} ${0.07 * w}`);
    case "asustado":
      return linea(
        `M ${-0.32 * w} 0 Q ${-0.24 * w} ${-0.08 * w} ${-0.16 * w} 0 T 0 0 T ${0.16 * w} 0 T ${0.32 * w} 0`,
      );
    case "picaro":
      return linea(`M ${-0.28 * w} ${0.04 * w} Q ${0.06 * w} ${0.12 * w} ${0.32 * w} ${-0.1 * w}`);
    case "neutral":
    default:
      return linea(`M ${-0.26 * w} 0 Q 0 ${0.07 * w} ${0.26 * w} 0`);
  }
};

// ---------- Brazo ----------

type BrazoProps = {
  hombro: Punto;
  codo: Punto;
  mano: Punto;
  color: string;
  grosor: number;
  colorMano: string;
  radioMano: number;
  dedo?: boolean;
  /** Color de la articulación del codo (robots) */
  articulacion?: string;
};

export const Brazo: React.FC<BrazoProps> = ({
  hombro,
  codo,
  mano,
  color,
  grosor,
  colorMano,
  radioMano,
  dedo = false,
  articulacion,
}) => {
  const d = `M ${hombro[0]} ${hombro[1]} L ${codo[0]} ${codo[1]} L ${mano[0]} ${mano[1]}`;
  const dx = mano[0] - codo[0];
  const dy = mano[1] - codo[1];
  const largo = Math.hypot(dx, dy) || 1;
  const punta: Punto = [mano[0] + (dx / largo) * (radioMano + 14), mano[1] + (dy / largo) * (radioMano + 14)];
  return (
    <g>
      <path d={d} stroke={LINEA} strokeWidth={grosor + 9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {articulacion ? (
        <circle cx={codo[0]} cy={codo[1]} r={grosor * 0.75} fill={articulacion} stroke={LINEA} strokeWidth={3.5} />
      ) : null}
      {dedo ? (
        <g>
          <line x1={mano[0]} y1={mano[1]} x2={punta[0]} y2={punta[1]} stroke={LINEA} strokeWidth={15} strokeLinecap="round" />
          <line x1={mano[0]} y1={mano[1]} x2={punta[0]} y2={punta[1]} stroke={colorMano} strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : null}
      <circle cx={mano[0]} cy={mano[1]} r={radioMano} fill={colorMano} stroke={LINEA} strokeWidth={4} />
    </g>
  );
};
