import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { Cielo, NubesDeriva, repetir } from "./comun";

export const COLOR_BASE_PLAYA = "#9EDCF5";

const Brillos: React.FC<{ y0: number; y1: number; semilla: string }> = ({ y0, y1, semilla }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {new Array(70).fill(0).map((_, i) => {
        const x = -3200 + random(`${semilla}-x-${i}`) * 6400;
        const y = y0 + random(`${semilla}-y-${i}`) * (y1 - y0);
        const o = Math.max(0, Math.sin(frame / 9 + random(`${semilla}-f-${i}`) * 6.3));
        return <rect key={i} x={x} y={y} width={40 + random(`${semilla}-w-${i}`) * 50} height={6} rx={3} fill="#FFFFFF" opacity={o * 0.8} />;
      })}
    </>
  );
};

const LineaOla: React.FC<{ y: number; amp: number; color: string; fase: number; grosor?: number }> = ({ y, amp, color, fase, grosor = 8 }) => {
  const frame = useCurrentFrame();
  const d = repetir(-3300, 3300, 60)
    .map((x, i) => `${i === 0 ? "M" : "L"} ${x} ${y + Math.sin(x / 140 + frame / 12 + fase) * amp}`)
    .join(" ");
  return <path d={d} stroke={color} strokeWidth={grosor} fill="none" strokeLinecap="round" />;
};

const Orilla: React.FC = () => {
  const frame = useCurrentFrame();
  const marea = Math.sin(frame / 30) * 22;
  const borde = (dy: number) =>
    repetir(-3300, 3300, 50)
      .map((x, i) => `${i === 0 ? "M" : "L"} ${x} ${-175 + dy + marea + Math.sin(x / 90 + frame / 15) * 10}`)
      .join(" ");
  return (
    <>
      <path d={`${borde(0)} V 2400 H -3300 Z`} fill="#F6D9A0" />
      <path d={`${borde(-4)}`} stroke="#FFFFFF" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d={`${borde(22)}`} stroke="#EBC888" strokeWidth={10} fill="none" opacity={0.6} />
    </>
  );
};

const Sombrilla: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 7} y={-620} width={14} height={600} rx={7} fill="#F4F0E8" transform={`rotate(6 ${x} -20)`} />
    <g transform={`rotate(6 ${x} -20)`}>
      <path d={`M ${x - 300} -560 Q ${x} -800 ${x + 300} -560 Z`} fill="#E54B4B" />
      <path d={`M ${x - 100} -560 Q ${x - 60} -760 ${x} -680 Q ${x + 60} -760 ${x + 100} -560 Z`} fill="#FFFFFF" />
      <path d={`M ${x - 300} -560 q 50 30 100 0 q 50 30 100 0 q 50 30 100 0 q 50 30 100 0 q 50 30 100 0 q 50 30 100 0`} fill="#E54B4B" />
    </g>
  </g>
);

const Castillo: React.FC<{ x: number }> = ({ x }) => (
  <g fill="#E7C27E">
    <rect x={x - 110} y={-120} width={220} height={120} />
    <rect x={x - 140} y={-200} width={80} height={200} />
    <rect x={x + 60} y={-200} width={80} height={200} />
    <rect x={x - 50} y={-240} width={100} height={130} />
    {[-140, -110, -80, 60, 90, 120, -50, -20, 20].map((dx, i) => (
      <rect key={i} x={x + dx} y={(dx >= -50 && dx <= 20 ? -240 : -200) - 22} width={20} height={22} />
    ))}
    <rect x={x - 22} y={-60} width={44} height={60} rx={22} fill="#C9A060" />
    <path d={`M ${x} -240 v -70 l 50 18 l -50 18`} stroke="#8A5A3C" strokeWidth={5} fill="#E54B4B" />
  </g>
);

const Estrellita: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <path
    transform={`translate(${x} ${y}) rotate(14)`}
    d="M 0 -34 L 10 -10 L 34 -8 L 15 8 L 22 32 L 0 18 L -22 32 L -15 8 L -34 -8 L -10 -10 Z"
    fill="#F28C38"
    stroke="#D46A1C"
    strokeWidth={4}
    strokeLinejoin="round"
  />
);

const Palmera: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => {
  const frame = useCurrentFrame();
  const viento = Math.sin(frame / 25) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d="M 0 0 C 30 -300 -40 -600 60 -900" stroke="#9C6B45" strokeWidth={56} fill="none" strokeLinecap="round" />
      {repetir(0, 800, 70).map((t) => (
        <path key={t} d={`M ${-24 + t * 0.06} ${-t} q 24 -14 50 0`} stroke="#7E5434" strokeWidth={6} fill="none" />
      ))}
      <g transform={`rotate(${viento} 60 -900)`}>
        {[-160, -110, -50, 10, 70, 130, 190].map((a, i) => (
          <path
            key={a}
            transform={`rotate(${a} 60 -900)`}
            d="M 60 -900 C 140 -980 260 -960 340 -880 C 250 -920 150 -920 60 -900 Z"
            fill={i % 2 ? "#5FB36B" : "#4E9E5B"}
          />
        ))}
        <circle cx={46} cy={-880} r={22} fill="#8A5A3C" />
        <circle cx={76} cy={-874} r={22} fill="#7E5434" />
      </g>
    </g>
  );
};

/** Playa al atardecer temprano: mar con olas animadas, orilla con marea, sombrilla y castillo de arena. */
export const FondoPlaya: React.FC = () => (
  <>
    <EnPantalla>
      <Cielo arriba="#58C1F0" abajo="#FFE4B0" sol={{ x: "22%", y: "18%", color: "#FFE9A0", tam: 150 }} />
    </EnPantalla>

    <Capa p={0.1}>
      <Dibujo>
        <NubesDeriva semilla="playa" cantidad={10} yMin={-2000} yMax={-1100} velocidad={0.4} sombra="#FBE3CF" />
      </Dibujo>
    </Capa>

    <Capa p={0.25}>
      <Dibujo>
        <path d="M -1400 -340 Q -1100 -520 -800 -340 Z" fill="#6BAF8E" />
        <Palmera x={-1080} y={-410} escala={0.22} />
        <rect x={-3300} y={-342} width={6600} height={2800} fill="#2BA6D9" />
        <Brillos y0={-330} y1={-260} semilla="lejos" />
      </Dibujo>
    </Capa>

    <Capa p={0.55}>
      <Dibujo>
        <rect x={-3300} y={-262} width={6600} height={2700} fill="#34B4E3" />
        <LineaOla y={-262} amp={6} color="#5CCBF0" fase={0} grosor={10} />
        <LineaOla y={-225} amp={8} color="#7DD8F5" fase={2} grosor={7} />
        <Brillos y0={-250} y1={-190} semilla="medio" />
      </Dibujo>
    </Capa>

    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-205} width={6600} height={60} fill="#46C3EA" />
        <LineaOla y={-200} amp={10} color="#9BE5FA" fase={1} grosor={9} />
        <Orilla />
        {repetir(-3200, 3200, 3200).map((dx) => (
          <React.Fragment key={dx}>
            <Sombrilla x={dx + 820} />
            <rect x={dx - 900} y={10} width={380} height={130} rx={12} fill="#3D8BE5" transform={`rotate(-4 ${dx - 710} 75)`} />
            <rect x={dx - 900} y={45} width={380} height={24} fill="#FFFFFF" opacity={0.8} transform={`rotate(-4 ${dx - 710} 75)`} />
            <Castillo x={dx - 1300} />
            <Estrellita x={dx + 300} y={220} />
            <Estrellita x={dx - 400} y={380} />
            <ellipse cx={dx + 1100} cy={300} rx={26} ry={16} fill="#F5B3C8" />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>

    <Capa p={1.25}>
      <Dibujo>
        <Palmera x={-1420} y={600} escala={1.05} />
        <g>
          <circle cx={1380} cy={330} r={95} fill="#FFFFFF" />
          <path d="M 1380 235 A 95 95 0 0 1 1475 330 L 1380 330 Z" fill="#E54B4B" />
          <path d="M 1380 425 A 95 95 0 0 1 1285 330 L 1380 330 Z" fill="#3D8BE5" />
          <path d="M 1285 330 A 95 95 0 0 1 1380 235 L 1380 330 Z" fill="#F2C84B" />
        </g>
      </Dibujo>
    </Capa>
  </>
);
