import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { Estrellas, repetir } from "./comun";

export const COLOR_BASE_ESPACIO = "#120F35";

const Tierra: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const frame = useCurrentFrame();
  const giro = (frame * 0.6) % (r * 4);
  // id único por copia: en las transiciones hay dos fondos a la vez
  const idClip = `clip-tierra-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <g>
      <defs>
        <clipPath id={idClip}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      <circle cx={x} cy={y} r={r * 1.18} fill="#5CC8FF" opacity={0.12} />
      <circle cx={x} cy={y} r={r * 1.08} fill="#5CC8FF" opacity={0.18} />
      <circle cx={x} cy={y} r={r} fill="#2F8FE0" />
      <g clipPath={`url(#${idClip})`}>
        {[-1, 0, 1].map((k) => (
          <g key={k} transform={`translate(${k * r * 4 - giro} 0)`}>
            <path d={`M ${x - r * 0.6} ${y - r * 0.5} q ${r * 0.4} ${-r * 0.3} ${r * 0.7} 0 q ${r * 0.2} ${r * 0.4} ${-r * 0.2} ${r * 0.6} q ${-r * 0.4} ${r * 0.1} ${-r * 0.5} ${-r * 0.6} Z`} fill="#5DBB63" />
            <path d={`M ${x + r * 0.3} ${y + r * 0.1} q ${r * 0.5} ${-r * 0.1} ${r * 0.6} ${r * 0.3} q ${-r * 0.1} ${r * 0.4} ${-r * 0.5} ${r * 0.3} q ${-r * 0.3} ${-r * 0.3} ${-r * 0.1} ${-r * 0.6} Z`} fill="#6CC870" />
            <path d={`M ${x + r * 1.4} ${y - r * 0.6} q ${r * 0.5} ${r * 0.1} ${r * 0.4} ${r * 0.5} q ${-r * 0.4} ${r * 0.2} ${-r * 0.6} ${-r * 0.2} Z`} fill="#5DBB63" />
            <ellipse cx={x - r * 0.1} cy={y + r * 0.2} rx={r * 0.5} ry={r * 0.08} fill="#FFFFFF" opacity={0.75} />
            <ellipse cx={x + r * 0.9} cy={y - r * 0.3} rx={r * 0.4} ry={r * 0.07} fill="#FFFFFF" opacity={0.7} />
          </g>
        ))}
        <circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 1.05} fill="#0B1030" opacity={0.28} />
      </g>
    </g>
  );
};

const Planeta: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`rotate(-18 ${x} ${y})`}>
    <ellipse cx={x} cy={y} rx={r * 2} ry={r * 0.45} fill="none" stroke="#F6C56E" strokeWidth={r * 0.18} opacity={0.8} />
    <circle cx={x} cy={y} r={r} fill="#E9965C" />
    <path d={`M ${x - r} ${y - r * 0.2} h ${r * 2}`} stroke="#D07A44" strokeWidth={r * 0.18} />
    <path d={`M ${x - r * 0.9} ${y + r * 0.35} h ${r * 1.8}`} stroke="#F2B07E" strokeWidth={r * 0.14} />
    <path d={`M ${x - r * 2} ${y} A ${r * 2} ${r * 0.45} 0 0 0 ${x + r * 2} ${y}`} fill="none" stroke="#F6C56E" strokeWidth={r * 0.18} opacity={0.9} />
  </g>
);

const EstrellaFugaz: React.FC = () => {
  const frame = useCurrentFrame();
  const ciclo = frame % 150;
  if (ciclo > 26) return null;
  const vuelta = Math.floor(frame / 150);
  const x0 = -1400 + random(`fugaz-${vuelta}`) * 1800;
  const y0 = -2000 + random(`fugaz-y-${vuelta}`) * 500;
  const q = ciclo / 26;
  const x = x0 + q * 900;
  const y = y0 + q * 380;
  return (
    <g opacity={Math.sin(q * Math.PI)}>
      <line x1={x - 220} y1={y - 93} x2={x} y2={y} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      <circle cx={x} cy={y} r={8} fill="#FFFFFF" />
    </g>
  );
};

const Crater: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="#8C88A6" />
    <ellipse cx={x} cy={y + r * 0.05} rx={r * 0.82} ry={r * 0.22} fill="#7A7694" />
    <path d={`M ${x - r} ${y} A ${r} ${r * 0.32} 0 0 0 ${x + r} ${y}`} fill="none" stroke="#C7C3DB" strokeWidth={6} />
  </g>
);

/** Superficie de la Luna con la Tierra en el cielo, estrellas titilando y estrellas fugaces. */
export const FondoEspacio: React.FC = () => (
  <>
    <EnPantalla style={{ background: "linear-gradient(180deg, #0A0C2A 0%, #1E1650 60%, #3A2470 100%)" }}>
      <div style={{ position: "absolute", left: "-20%", top: "5%", width: "80%", height: "45%", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(192,90,200,0.35), rgba(192,90,200,0))" }} />
      <div style={{ position: "absolute", right: "-25%", top: "25%", width: "90%", height: "40%", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(70,140,230,0.3), rgba(70,140,230,0))" }} />
    </EnPantalla>

    <Capa p={0.08}>
      <Dibujo>
        <Estrellas semilla="espacio" cantidad={260} y0={-3800} alto={4300} />
        <EstrellaFugaz />
      </Dibujo>
    </Capa>

    <Capa p={0.3}>
      <Dibujo>
        <Tierra x={620} y={-1130} r={250} />
        <Planeta x={-950} y={-1480} r={70} />
      </Dibujo>
    </Capa>

    <Capa p={0.55}>
      <Dibujo>
        <path
          d={`M -3300 -180 ${repetir(-3300, 3300, 300)
            .map((x, i) => `Q ${x + 150} ${-260 - random(`colina-${i}`) * 200} ${x + 300} -180`)
            .join(" ")} V 2400 H -3300 Z`}
          fill="#5E5A82"
        />
      </Dibujo>
    </Capa>

    <Capa p={1}>
      <Dibujo>
        <path
          d={`M -3300 -100 ${repetir(-3300, 3300, 400)
            .map((x, i) => `Q ${x + 200} ${-150 - random(`suelo-${i}`) * 60} ${x + 400} -100`)
            .join(" ")} V 2400 H -3300 Z`}
          fill="#A9A6C2"
        />
        <rect x={-3300} y={-40} width={6600} height={2440} fill="#9F9BB9" />
        {repetir(-3200, 3200, 3200).map((dx) => (
          <React.Fragment key={dx}>
            <Crater x={dx - 700} y={60} r={190} />
            <Crater x={dx + 850} y={20} r={120} />
            <Crater x={dx + 200} y={330} r={260} />
            <Crater x={dx - 1400} y={380} r={150} />
            <Crater x={dx + 1500} y={420} r={210} />
          </React.Fragment>
        ))}
        {repetir(-3200, 3200, 230).map((x, i) => (
          <ellipse key={x} cx={x + random(`roca-${i}`) * 120} cy={-60 + random(`roca-y-${i}`) * 700} rx={16 + random(`roca-r-${i}`) * 24} ry={10 + random(`roca-r-${i}`) * 12} fill="#87839F" />
        ))}
      </Dibujo>
    </Capa>
  </>
);
