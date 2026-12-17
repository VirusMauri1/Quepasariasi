import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TITULO } from "../componentes/fuentes";
import { repetir } from "./comun";

/*
 * Estudio de tele de bajo presupuesto (qps-005, "TV Solano"): cortina de tela con pliegues que se mecen,
 * letrero de cartón pintado a mano y pegado con cinta, estrellas de papel, focos pelones colgando,
 * sillón viejo parchado con cinta canela y piso de mosaico. Se repite cada 3200 px.
 */

export const COLOR_BASE_ESTUDIO = "#D8CBB4";

const ANCHO_PLIEGUE = 150;

/** Pliegues de la cortina: franjas claras y oscuras que se mecen un poco. */
const Cortina: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={-3300} y={-1560} width={6600} height={3800} fill="#7A63C9" />
      {repetir(-3300, 3300, ANCHO_PLIEGUE).map((x, i) => {
        const vaiven = Math.sin(frame / 38 + i * 0.7) * 6;
        return (
          <g key={x}>
            <path
              d={`M ${x + 20} -1560 Q ${x + 40 + vaiven} -800 ${x + 26 + vaiven * 1.5} -60 L ${x + 26 + vaiven * 1.5} 2200 H ${x + 70} V -60 Q ${x + 80 + vaiven} -800 ${x + 66} -1560 Z`}
              fill="#8C77D9"
            />
            <path
              d={`M ${x + 104} -1560 Q ${x + 112 + vaiven} -800 ${x + 108 + vaiven * 1.5} -60 V 2200 H ${x + 128} V -60 Q ${x + 130 + vaiven} -800 ${x + 126} -1560 Z`}
              fill="#6A54B8"
            />
          </g>
        );
      })}
      {/* barra de la cortina y su remate ondulado */}
      <rect
        x={-3300}
        y={-1600}
        width={6600}
        height={40}
        rx={18}
        fill="#C79A5B"
      />
      {repetir(-3300, 3300, ANCHO_PLIEGUE).map((x) => (
        <path
          key={x}
          d={`M ${x} -1562 Q ${x + ANCHO_PLIEGUE / 2} -1470 ${x + ANCHO_PLIEGUE} -1562 Z`}
          fill="#5D48A8"
        />
      ))}
    </g>
  );
};

/** Techo oscuro con una barra de luces; algunas encendidas con su cono de luz. */
const Techo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={-3300} y={-3400} width={6600} height={1810} fill="#3A3350" />
      <rect
        x={-3300}
        y={-1780}
        width={6600}
        height={24}
        rx={10}
        fill="#5A5270"
      />
      {repetir(-3300, 3300, 520).map((x, i) => {
        const prendida = i % 3 !== 1;
        const parpadea = i % 5 === 3 && Math.floor(frame / 7) % 4 === 0;
        return (
          <g key={x}>
            {prendida && !parpadea ? (
              <path
                d={`M ${x - 34} -1700 L ${x - 360} 0 L ${x + 360} 0 L ${x + 34} -1700 Z`}
                fill="#FFF4C2"
                opacity={0.08}
              />
            ) : null}
            <rect x={x - 6} y={-1770} width={12} height={40} fill="#5A5270" />
            <path
              d={`M ${x - 40} -1736 H ${x + 40} L ${x + 30} -1690 H ${x - 30} Z`}
              fill="#2A2438"
            />
            <ellipse
              cx={x}
              cy={-1690}
              rx={30}
              ry={10}
              fill={prendida && !parpadea ? "#FFF1A8" : "#6E6585"}
            />
          </g>
        );
      })}
    </g>
  );
};

/** Foco pelón colgando de un cable, que se mece. */
const FocoPelon: React.FC<{ x: number; largo: number; fase: number }> = ({
  x,
  largo,
  fase,
}) => {
  const frame = useCurrentFrame();
  const a = Math.sin(frame / 30 + fase) * 4;
  return (
    <g transform={`rotate(${a} ${x} -1600)`}>
      <line
        x1={x}
        y1={-1600}
        x2={x}
        y2={-1600 + largo}
        stroke="#2A2438"
        strokeWidth={6}
      />
      <rect
        x={x - 14}
        y={-1600 + largo}
        width={28}
        height={26}
        rx={4}
        fill="#8A8299"
      />
      <circle
        cx={x}
        cy={-1600 + largo + 52}
        r={90}
        fill="#FFF1A8"
        opacity={0.18}
      />
      <circle cx={x} cy={-1600 + largo + 50} r={30} fill="#FFF6C9" />
    </g>
  );
};

/** Letrero de cartón pintado a mano, con letras chuecas y pegado con cinta. */
const Letrero: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const letras = "TV SOLANO".split("");
  return (
    <g transform={`translate(${x} ${y}) rotate(-3) scale(0.82)`}>
      <path d="M -560 -150 L 548 -170 L 566 140 L -548 156 Z" fill="#E9C893" />
      <path
        d="M -520 -118 L 512 -134 L 524 108 L -510 122 Z"
        fill="none"
        stroke="#D6AE6E"
        strokeWidth={8}
        strokeDasharray="34 18"
      />
      {letras.map((l, i) => {
        if (l === " ") return null;
        const lx = -470 + i * 118;
        const rot = (random(`letra-${i}`) - 0.5) * 16;
        const dy = (random(`letra-y-${i}`) - 0.5) * 30;
        return (
          <text
            key={i}
            x={lx}
            y={62 + dy}
            transform={`rotate(${rot} ${lx} ${dy})`}
            textAnchor="middle"
            fontFamily={FUENTE_TITULO}
            fontSize={190}
            fill={i < 2 ? "#3D8BE5" : "#E5484D"}
          >
            {l}
          </text>
        );
      })}
      {/* goteos de pintura */}
      <path
        d="M -120 80 q 6 40 0 70 q -8 10 -12 0 q -2 -30 4 -70 Z"
        fill="#E5484D"
      />
      <path
        d="M 300 86 q 6 30 0 50 q -8 8 -12 0 q -2 -20 4 -50 Z"
        fill="#E5484D"
      />
      {/* cinta en las esquinas */}
      {[
        [-560, -150, -30],
        [548, -170, 30],
        [566, 140, -30],
        [-548, 156, 30],
      ].map(([cx, cy, r]) => (
        <rect
          key={`${cx}`}
          x={cx - 50}
          y={cy - 18}
          width={100}
          height={36}
          fill="#F4E7C1"
          opacity={0.9}
          transform={`rotate(${r} ${cx} ${cy})`}
        />
      ))}
    </g>
  );
};

const Estrella: React.FC<{
  x: number;
  y: number;
  r: number;
  rot: number;
  color: string;
}> = ({ x, y, r, rot, color }) => {
  const puntos = new Array(10)
    .fill(0)
    .map((_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
    })
    .join(" ");
  return (
    <polygon
      points={puntos}
      fill={color}
      transform={`rotate(${rot} ${x} ${y})`}
    />
  );
};

/** Sillón viejo, con parches de cinta canela y un resorte salido. */
const Sillon: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect
      x={x - 380}
      y={-430}
      width={760}
      height={260}
      rx={70}
      fill="#E0705F"
    />
    <rect
      x={x - 420}
      y={-300}
      width={130}
      height={270}
      rx={50}
      fill="#D2604F"
    />
    <rect
      x={x + 290}
      y={-300}
      width={130}
      height={270}
      rx={50}
      fill="#D2604F"
    />
    <rect
      x={x - 300}
      y={-220}
      width={600}
      height={170}
      rx={40}
      fill="#EB8270"
    />
    <path d={`M ${x} -210 V -60`} stroke="#D2604F" strokeWidth={10} />
    <rect x={x - 380} y={-60} width={30} height={60} rx={8} fill="#6B4A35" />
    <rect x={x + 350} y={-60} width={30} height={60} rx={8} fill="#6B4A35" />
    {/* cinta canela en cruz */}
    <g fill="#C9A15B" opacity={0.95}>
      <rect
        x={x - 230}
        y={-170}
        width={110}
        height={24}
        transform={`rotate(35 ${x - 175} -158)`}
      />
      <rect
        x={x - 230}
        y={-170}
        width={110}
        height={24}
        transform={`rotate(-35 ${x - 175} -158)`}
      />
      <rect
        x={x + 150}
        y={-390}
        width={90}
        height={22}
        transform={`rotate(-12 ${x + 195} -379)`}
      />
    </g>
    <path
      d={`M ${x + 120} -214 q 12 -20 0 -34 q -12 -14 0 -28 q 12 -14 0 -28`}
      stroke="#B9C2CF"
      strokeWidth={7}
      fill="none"
      strokeLinecap="round"
    />
  </g>
);

/** Planta de plástico en maceta. */
const Planta: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <path
      d={`M ${x - 70} -150 H ${x + 70} L ${x + 50} 0 H ${x - 50} Z`}
      fill="#C96E4A"
    />
    {[-60, -25, 15, 50].map((dx, i) => (
      <ellipse
        key={dx}
        cx={x + dx}
        cy={-260 - (i % 2) * 70}
        rx={34}
        ry={110}
        fill={i % 2 ? "#4FA85A" : "#5FBF6B"}
        transform={`rotate(${dx / 2} ${x + dx} -160)`}
      />
    ))}
  </g>
);

/** Estudio de tele de bajo presupuesto ("TV Solano"). */
export const FondoEstudio: React.FC = () => {
  // id único por copia: durante las transiciones hay dos estudios a la vez y un id repetido deja el piso sin patrón
  const idMosaico = `mosaico-estudio-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <>
      <Capa p={0.85}>
        <Dibujo>
          <Techo />
          <Cortina />
          {repetir(-3200, 3200, 3200).map((dx) => (
            <React.Fragment key={dx}>
              <Letrero x={dx} y={-1120} />
              <Estrella
                x={dx - 900}
                y={-1260}
                r={70}
                rot={12}
                color="#FFD84D"
              />
              <Estrella
                x={dx - 1180}
                y={-900}
                r={50}
                rot={-20}
                color="#7CF5FF"
              />
              <Estrella
                x={dx + 880}
                y={-1320}
                r={60}
                rot={-8}
                color="#FFD84D"
              />
              <Estrella
                x={dx + 1150}
                y={-960}
                r={80}
                rot={18}
                color="#FF8FA3"
              />
              <Estrella
                x={dx + 1500}
                y={-1250}
                r={46}
                rot={4}
                color="#B4F08C"
              />
              <Estrella
                x={dx - 1500}
                y={-1180}
                r={58}
                rot={-14}
                color="#FF8FA3"
              />
              <FocoPelon x={dx - 720} largo={260} fase={dx / 100} />
              <FocoPelon x={dx + 700} largo={200} fase={dx / 100 + 2} />
            </React.Fragment>
          ))}
        </Dibujo>
      </Capa>

      <Capa p={1}>
        <Dibujo>
          <defs>
            <pattern
              id={idMosaico}
              x={0}
              y={-70}
              width={240}
              height={240}
              patternUnits="userSpaceOnUse"
            >
              <rect width={240} height={240} fill="#E9DFCC" />
              <rect width={120} height={120} fill="#C7B496" />
              <rect x={120} y={120} width={120} height={120} fill="#C7B496" />
            </pattern>
          </defs>
          <rect
            x={-3300}
            y={-70}
            width={6600}
            height={2600}
            fill={`url(#${idMosaico})`}
          />
          <rect x={-3300} y={-100} width={6600} height={36} fill="#4A3F66" />
          {repetir(-3200, 3200, 3200).map((dx) => (
            <React.Fragment key={dx}>
              <Sillon x={dx - 60} />
              <Planta x={dx - 1100} />
              <Planta x={dx + 1150} />
              {/* cable que cruza el piso */}
              <path
                d={`M ${dx - 1600} 140 Q ${dx - 900} 60 ${dx - 400} 180 T ${dx + 900} 120 T ${dx + 1600} 160`}
                stroke="#2A2438"
                strokeWidth={10}
                fill="none"
              />
            </React.Fragment>
          ))}
        </Dibujo>
      </Capa>

      <Capa p={1.25}>
        <Dibujo>
          {[-1650, 1650].map((x) => (
            <g key={x}>
              {/* lámpara de estudio hechiza: un bote con papel aluminio en un palo */}
              <rect x={x - 8} y={-560} width={16} height={700} fill="#3D3552" />
              <path
                d={`M ${x - 140} 160 L ${x} 120 L ${x + 140} 160`}
                stroke="#3D3552"
                strokeWidth={16}
                fill="none"
              />
              <path
                d={`M ${x - 90} -700 L ${x + 90} -700 L ${x + 60} -560 L ${x - 60} -560 Z`}
                fill="#B9C2CF"
              />
              <path
                d={`M ${x - 70} -680 L ${x - 40} -580 M ${x + 10} -690 L ${x + 20} -570`}
                stroke="#E4E9F0"
                strokeWidth={8}
              />
            </g>
          ))}
        </Dibujo>
      </Capa>
    </>
  );
};
