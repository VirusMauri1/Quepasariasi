import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { Cielo, NubesDeriva, repetir } from "./comun";

/*
 * PARQUE (qps-006): pasto, caminito de tierra donde se paran los personajes (y = 0), bancas de madera, faroles,
 * árboles redondos y una fuente al fondo. Bancas cada 1500 px empezando en x = −200 (…, −1700, −200, 1300, …).
 */

export const COLOR_BASE_PARQUE = "#E9D3A6";

const ArbolRedondo: React.FC<{ x: number; base: number; tam: number; tono: number }> = ({ x, base, tam, tono }) => {
  const verdes = [
    ["#5FB36B", "#6CC478", "#79D184"],
    ["#57A866", "#66BA72", "#74C97F"],
    ["#68BA6A", "#78C978", "#88D687"],
  ][tono % 3];
  return (
    <g>
      <rect x={x - 16 * tam} y={base - 330 * tam} width={32 * tam} height={330 * tam + 20} rx={10} fill="#8A5A3C" />
      <circle cx={x - 80 * tam} cy={base - 360 * tam} r={100 * tam} fill={verdes[0]} />
      <circle cx={x + 80 * tam} cy={base - 380 * tam} r={110 * tam} fill={verdes[1]} />
      <circle cx={x} cy={base - 470 * tam} r={120 * tam} fill={verdes[2]} />
      <circle cx={x + 40 * tam} cy={base - 500 * tam} r={46 * tam} fill="#9BE3A3" opacity={0.6} />
    </g>
  );
};

const Fuente: React.FC<{ x: number; base: number }> = ({ x, base }) => {
  const frame = useCurrentFrame();
  const chorro = Math.sin(frame / 4) * 10;
  return (
    <g>
      <ellipse cx={x} cy={base - 20} rx={330} ry={56} fill="#C9C2D6" />
      <rect x={x - 330} y={base - 120} width={660} height={100} fill="#D9D2E6" />
      <ellipse cx={x} cy={base - 120} rx={330} ry={56} fill="#E6E0F0" />
      <ellipse cx={x} cy={base - 122} rx={290} ry={42} fill="#7FC8EE" />
      <rect x={x - 34} y={base - 330} width={68} height={210} rx={14} fill="#D9D2E6" />
      <ellipse cx={x} cy={base - 330} rx={120} ry={26} fill="#E6E0F0" />
      <path
        d={`M ${x} ${base - 340} Q ${x - 90 + chorro} ${base - 520} ${x - 200} ${base - 150} M ${x} ${base - 340} Q ${x + 90 - chorro} ${base - 520} ${x + 200} ${base - 150}`}
        stroke="#BDE7FA"
        strokeWidth={16}
        fill="none"
        strokeLinecap="round"
        opacity={0.85}
      />
      <path d={`M ${x} ${base - 340} L ${x} ${base - 470 + chorro}`} stroke="#E4F6FF" strokeWidth={22} strokeLinecap="round" />
    </g>
  );
};

const Banca: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 230} y={-270} width={20} height={250} rx={8} fill="#5A5270" />
    <rect x={x + 210} y={-270} width={20} height={250} rx={8} fill="#5A5270" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={x - 260} y={-330 + i * 44} width={520} height={30} rx={10} fill={i % 2 ? "#C98552" : "#D99560"} />
    ))}
    <rect x={x - 270} y={-170} width={540} height={34} rx={10} fill="#D99560" />
    <rect x={x - 250} y={-136} width={24} height={120} rx={8} fill="#5A5270" />
    <rect x={x + 226} y={-136} width={24} height={120} rx={8} fill="#5A5270" />
  </g>
);

const Farol: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 10} y={-820} width={20} height={790} rx={10} fill="#3D4A5C" />
    <rect x={x - 26} y={-50} width={52} height={30} rx={8} fill="#2E3846" />
    <path d={`M ${x - 46} -880 H ${x + 46} L ${x + 30} -820 H ${x - 30} Z`} fill="#3D4A5C" />
    <rect x={x - 34} y={-950} width={68} height={70} rx={10} fill="#FFF3B0" />
    <path d={`M ${x - 50} -950 H ${x + 50} L ${x} -990 Z`} fill="#3D4A5C" />
  </g>
);

const Flores: React.FC = () => (
  <>
    {repetir(-3300, 3300, 70).map((x, i) => {
      const y = 130 + random(`pq-fl-y-${i}`) * 900;
      const c = ["#FFF3A6", "#FFFFFF", "#FFB0C8", "#C9B6FF"][i % 4];
      return <circle key={x} cx={x + random(`pq-fl-x-${i}`) * 50} cy={y} r={6 + random(`pq-fl-r-${i}`) * 4} fill={c} />;
    })}
  </>
);

/** Parque de día. */
export const FondoParque: React.FC = () => (
  <>
    <EnPantalla>
      <Cielo arriba="#6CC6F4" abajo="#DDF4FF" sol={{ x: "22%", y: "12%", color: "#FFF1A8", tam: 120 }} />
    </EnPantalla>

    <Capa p={0.1}>
      <Dibujo>
        <NubesDeriva semilla="parque" cantidad={11} yMin={-2000} yMax={-1100} velocidad={0.55} />
      </Dibujo>
    </Capa>

    {/* Lejos: edificios pálidos detrás de los árboles */}
    <Capa p={0.3}>
      <Dibujo>
        {repetir(-3300, 3200, 170).map((x, i) => (
          <rect key={x} x={x} y={-330 - random(`pq-ed-${i}`) * 420} width={140 + random(`pq-eda-${i}`) * 70} height={3000} fill="#BBDDF0" />
        ))}
        {repetir(-3300, 3300, 140).map((x, i) => (
          <circle key={x} cx={x} cy={-300} r={90 + random(`pq-cop-${i}`) * 50} fill="#A6D7A8" />
        ))}
        <rect x={-3300} y={-300} width={6600} height={2700} fill="#A6D7A8" />
      </Dibujo>
    </Capa>

    {/* Medio: fila de árboles, seto y la fuente */}
    <Capa p={0.6}>
      <Dibujo>
        {repetir(-3300, 3300, 420).map((x, i) => (
          <ArbolRedondo key={x} x={x + random(`pq-ar-${i}`) * 120} base={-160} tam={0.9 + random(`pq-art-${i}`) * 0.5} tono={i} />
        ))}
        <rect x={-3300} y={-200} width={6600} height={2600} fill="#8ECF85" />
        {repetir(-3300, 3300, 100).map((x, i) => (
          <circle key={x} cx={x} cy={-200} r={56 + random(`pq-seto-${i}`) * 20} fill="#7DC077" />
        ))}
        {repetir(-3000, 3000, 3000).map((x) => (
          <Fuente key={x} x={x + 900} base={-110} />
        ))}
      </Dibujo>
    </Capa>

    {/* Donde están los personajes */}
    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-120} width={6600} height={2600} fill="#8CCB7E" />
        <rect x={-3300} y={-120} width={6600} height={16} fill="#A4DC95" />
        {/* caminito de tierra */}
        <path d="M -3300 -70 H 3300 V 110 H -3300 Z" fill={COLOR_BASE_PARQUE} />
        <rect x={-3300} y={-70} width={6600} height={10} fill="#D9BF8E" />
        <rect x={-3300} y={104} width={6600} height={10} fill="#D9BF8E" />
        {repetir(-3300, 3300, 120).map((x, i) => (
          <ellipse key={x} cx={x + random(`pq-pi-${i}`) * 80} cy={-20 + random(`pq-piy-${i}`) * 110} rx={10} ry={6} fill="#D2B482" />
        ))}
        <Flores />
        {repetir(-3200, 3200, 1500).map((x) => (
          <React.Fragment key={x}>
            <Banca x={x} />
            <Farol x={x + 560} />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>

    {/* Primer plano: arbustos a los lados */}
    <Capa p={1.25}>
      <Dibujo>
        {[-1600, 1600].map((x) => (
          <g key={x}>
            <circle cx={x} cy={260} r={190} fill="#5FAF5A" />
            <circle cx={x + 140} cy={300} r={140} fill="#6BBE65" />
            <circle cx={x - 120} cy={320} r={120} fill="#57A653" />
          </g>
        ))}
      </Dibujo>
    </Capa>
  </>
);
