import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { Cielo, NubesDeriva, repetir } from "./comun";

/*
 * Obra en construcción: cielo de día con un sol enorme, grúa y edificio a medio hacer al fondo,
 * montículos de tierra, vallas y conos. Pasto en los bordes del terreno.
 * Primer uso: qps-001 (agarrar la pala). Sirve para cualquier video de trabajo / construcción.
 */

export const COLOR_BASE_OBRA = "#C8925E";

const TIERRA = "#C8925E";
const TIERRA_CLARA = "#D9A773";
const TIERRA_OSCURA = "#B27D4C";

/** Grúa torre con la pluma que gira un poco (se balancea con el frame). */
const Grua: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  const gancho = Math.sin(frame / 40) * 18;
  const carro = 260 + Math.sin(frame / 70) * 160;
  const alto = 1500;
  const top = -alto;
  const celosia: React.ReactNode[] = [];
  for (let y = top + 40; y < -60; y += 90) {
    celosia.push(<path key={y} d={`M ${x - 40} ${y} L ${x + 40} ${y + 90} M ${x + 40} ${y} L ${x - 40} ${y + 90}`} stroke="#F2B33D" strokeWidth={8} />);
  }
  return (
    <g>
      <rect x={x - 48} y={top} width={14} height={alto + 2400} fill="#F2B33D" />
      <rect x={x + 34} y={top} width={14} height={alto + 2400} fill="#F2B33D" />
      {celosia}
      {/* pluma */}
      <rect x={x - 380} y={top - 30} width={1300} height={34} rx={6} fill="#F2B33D" />
      <path d={`M ${x - 380} ${top - 30} L ${x} ${top - 160} L ${x + 920} ${top - 30}`} stroke="#E0A22F" strokeWidth={10} fill="none" />
      <rect x={x - 380} y={top - 4} width={150} height={110} rx={10} fill="#8C96A6" />
      <rect x={x - 70} y={top + 10} width={120} height={100} rx={14} fill="#F7D488" />
      <rect x={x - 50} y={top + 28} width={80} height={50} rx={8} fill="#BFE7FB" />
      {/* cable y carga */}
      <line x1={x + carro} y1={top + 4} x2={x + carro + gancho} y2={top + 420} stroke="#5A5560" strokeWidth={5} />
      <rect x={x + carro + gancho - 110} y={top + 420} width={220} height={60} rx={8} fill="#E8805A" />
      <rect x={x + carro + gancho - 110} y={top + 440} width={220} height={10} fill="#C9643F" />
    </g>
  );
};

/** Edificio a medio construir: losas y columnas, sin paredes arriba. */
const EdificioObra: React.FC<{ x: number; pisos: number; i: number }> = ({ x, pisos, i }) => {
  const ancho = 560;
  const altoPiso = 170;
  const base = -210;
  const conPared = Math.max(1, Math.floor(pisos * 0.5));
  const elementos: React.ReactNode[] = [];
  for (let p = 0; p < pisos; p++) {
    const y = base - (p + 1) * altoPiso;
    if (p < conPared) {
      elementos.push(<rect key={`m${p}`} x={x} y={y} width={ancho} height={altoPiso} fill={i % 2 ? "#E9C9A8" : "#EFD3B5"} />);
      for (let c = 0; c < 4; c++) {
        elementos.push(<rect key={`v${p}-${c}`} x={x + 40 + c * 128} y={y + 40} width={84} height={84} rx={8} fill="#A9D6EE" opacity={0.85} />);
      }
    } else {
      for (let c = 0; c <= 4; c++) {
        elementos.push(<rect key={`c${p}-${c}`} x={x + c * (ancho / 4) - 12} y={y} width={24} height={altoPiso} fill="#C9C4BC" />);
      }
    }
    elementos.push(<rect key={`l${p}`} x={x - 20} y={y - 14} width={ancho + 40} height={20} rx={4} fill="#B9B3AA" />);
  }
  return (
    <g>
      <rect x={x} y={base} width={ancho} height={2600} fill="#E1BE9B" />
      {elementos}
      {/* andamio */}
      <rect x={x + ancho + 10} y={base - pisos * altoPiso} width={12} height={pisos * altoPiso} fill="#7FA8C9" />
      <rect x={x + ancho + 110} y={base - pisos * altoPiso} width={12} height={pisos * altoPiso} fill="#7FA8C9" />
      {new Array(pisos).fill(0).map((_, p) => (
        <rect key={p} x={x + ancho + 4} y={base - p * altoPiso - 12} width={124} height={12} fill="#7FA8C9" />
      ))}
    </g>
  );
};

const Monticulo: React.FC<{ x: number; ancho: number; alto: number; color: string }> = ({ x, ancho, alto, color }) => (
  <g>
    <path d={`M ${x - ancho / 2} 0 Q ${x - ancho * 0.2} ${-alto * 1.1} ${x} ${-alto} Q ${x + ancho * 0.25} ${-alto * 0.95} ${x + ancho / 2} 0 Z`} fill={color} />
    <rect x={x - ancho / 2} y={-2} width={ancho} height={2400} fill={color} />
  </g>
);

const Valla: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 6} y={-240} width={12} height={240} fill="#9AA3AF" />
    <rect x={x - 150} y={-220} width={300} height={120} rx={6} fill="#FFFFFF" opacity={0.75} />
    {[0, 1, 2, 3, 4].map((k) => (
      <path key={k} d={`M ${x - 150 + k * 60} -220 l 60 120`} stroke="#F28C38" strokeWidth={16} opacity={0.9} />
    ))}
    <rect x={x - 150} y={-220} width={300} height={120} rx={6} fill="none" stroke="#E1E5EA" strokeWidth={8} />
  </g>
);

const Cono: React.FC<{ x: number; y?: number; escala?: number }> = ({ x, y = 0, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <rect x={-56} y={-14} width={112} height={18} rx={6} fill="#E5672F" />
    <path d="M -38 -14 L -12 -150 Q 0 -162 12 -150 L 38 -14 Z" fill="#F28C38" />
    <path d="M -29 -60 L 29 -60 L 24 -86 L -24 -86 Z" fill="#FFFFFF" />
    <path d="M -20 -108 L 20 -108 L 16 -128 L -16 -128 Z" fill="#FFFFFF" />
  </g>
);

const Carretilla: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <path d={`M ${x - 150} -150 L ${x + 110} -150 L ${x + 60} -60 L ${x - 110} -60 Z`} fill="#4FA3D9" />
    <ellipse cx={x - 20} cy={-150} rx={130} ry={22} fill={TIERRA_OSCURA} />
    <circle cx={x + 100} cy={-36} r={36} fill="#3D4A5C" />
    <circle cx={x + 100} cy={-36} r={14} fill="#9AA3AF" />
    <path d={`M ${x - 110} -70 L ${x - 260} -110`} stroke="#8A5A3C" strokeWidth={16} strokeLinecap="round" />
    <path d={`M ${x - 90} -60 L ${x - 110} 0`} stroke="#3D4A5C" strokeWidth={12} strokeLinecap="round" />
  </g>
);

const Ladrillos: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {[0, 1, 2].map((fila) =>
      [0, 1, 2, 3 - fila].slice(0, 4 - fila).map((c) => (
        <rect key={`${fila}-${c}`} x={x + c * 64 + fila * 32} y={-42 - fila * 38} width={60} height={34} rx={5} fill={c % 2 ? "#E57A5A" : "#D9694A"} />
      )),
    )}
  </g>
);

/** Pasto en mechones: borde vivo del terreno. */
const Mechones: React.FC<{ y: number; semilla: string; color: string; paso?: number }> = ({ y, semilla, color, paso = 70 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {repetir(-3300, 3300, paso).map((x, i) => {
        const h = 40 + random(`${semilla}-h-${i}`) * 50;
        const viento = Math.sin(frame / 22 + i * 0.7) * 6;
        const dx = random(`${semilla}-dx-${i}`) * 30;
        return (
          <path
            key={x}
            d={`M ${x + dx - 22} ${y} Q ${x + dx - 18 + viento} ${y - h * 0.6} ${x + dx - 30 + viento} ${y - h} Q ${x + dx - 4} ${y - h * 0.5} ${x + dx} ${y - h * 1.15 + 8} Q ${x + dx + 6} ${y - h * 0.5} ${x + dx + 28 + viento} ${y - h * 0.9} Q ${x + dx + 18} ${y - h * 0.4} ${x + dx + 22} ${y} Z`}
            fill={color}
          />
        );
      })}
    </>
  );
};

export const FondoObra: React.FC = () => (
  <>
    <EnPantalla>
      <Cielo arriba="#58B8F0" abajo="#D6F1FF" sol={{ x: "76%", y: "12%", color: "#FFE680", tam: 190 }} />
    </EnPantalla>

    <Capa p={0.1}>
      <Dibujo>
        <NubesDeriva semilla="obra" cantidad={9} yMin={-2000} yMax={-1150} velocidad={0.45} />
      </Dibujo>
    </Capa>

    {/* Lejos: ciudad azulada */}
    <Capa p={0.3}>
      <Dibujo>
        {repetir(-3300, 3200, 170).map((x, i) => (
          <rect key={x} x={x} y={-300 - (200 + random(`ob-l-${i}`) * 380)} width={140 + random(`ob-a-${i}`) * 60} height={3000} fill="#A9D0E8" />
        ))}
        <rect x={-3300} y={-302} width={6600} height={2600} fill="#A9D0E8" />
      </Dibujo>
    </Capa>

    {/* Medio: grúas y edificios a medio construir */}
    <Capa p={0.55}>
      <Dibujo>
        {repetir(-3200, 3200, 3200).map((dx) => (
          <React.Fragment key={dx}>
            <Grua x={dx - 900} />
            <Grua x={dx + 1250} />
          </React.Fragment>
        ))}
        {repetir(-3300, 3000, 820).map((x, i) => (
          <EdificioObra key={x} x={x + random(`eo-dx-${i}`) * 120} pisos={4 + Math.floor(random(`eo-p-${i}`) * 4)} i={i} />
        ))}
        <rect x={-3300} y={-212} width={6600} height={2600} fill="#9CCB86" />
        <Mechones y={-210} semilla="medio" color="#8CC07A" paso={90} />
      </Dibujo>
    </Capa>

    {/* Cerca: vallas, montículos y pasto del borde */}
    <Capa p={0.8}>
      <Dibujo>
        <rect x={-3300} y={-120} width={6600} height={2600} fill="#8FCB7C" />
        {repetir(-3300, 3300, 300).map((x) => (
          <Valla key={x} x={x} />
        ))}
        {repetir(-3300, 3300, 1100).map((x, i) => (
          <Monticulo key={x} x={x + 300 + random(`mt-dx-${i}`) * 300} ancho={700} alto={180 + random(`mt-h-${i}`) * 140} color={TIERRA_CLARA} />
        ))}
        <rect x={-3300} y={-40} width={6600} height={2600} fill={TIERRA_CLARA} />
      </Dibujo>
    </Capa>

    {/* Donde están los personajes */}
    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-60} width={6600} height={2600} fill={TIERRA} />
        <Mechones y={-56} semilla="borde" color="#7DBE6A" paso={60} />
        <rect x={-3300} y={-62} width={6600} height={14} fill="#7DBE6A" />
        {repetir(-3300, 3300, 120).map((x, i) => (
          <ellipse
            key={x}
            cx={x + random(`pd-x-${i}`) * 80}
            cy={40 + random(`pd-y-${i}`) * 400}
            rx={10 + random(`pd-r-${i}`) * 16}
            ry={6 + random(`pd-r-${i}`) * 8}
            fill={i % 3 ? TIERRA_OSCURA : TIERRA_CLARA}
          />
        ))}
        {/* huellas de llanta */}
        <path d="M -3300 180 L 3300 180" stroke={TIERRA_OSCURA} strokeWidth={26} strokeDasharray="40 30" opacity={0.6} />
        <path d="M -3300 300 L 3300 300" stroke={TIERRA_OSCURA} strokeWidth={26} strokeDasharray="40 30" opacity={0.6} />
        {repetir(-3200, 3200, 3200).map((dx) => (
          <React.Fragment key={dx}>
            <Carretilla x={dx - 900} />
            <Ladrillos x={dx + 760} />
            <Cono x={dx - 560} />
            <Cono x={dx + 1150} escala={0.85} />
            <Cono x={dx + 1260} escala={0.85} />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>

    {/* Primer plano: pasto y conos a los lados */}
    <Capa p={1.25}>
      <Dibujo>
        <g>
          <path d="M -1760 330 Q -1560 130 -1450 150 Q -1300 160 -1140 330 Z" fill={TIERRA_OSCURA} />
          <path d="M 1240 340 Q 1420 160 1520 175 Q 1650 190 1790 340 Z" fill={TIERRA_OSCURA} />
          <Cono x={-1380} y={250} escala={1.3} />
        </g>
      </Dibujo>
    </Capa>
  </>
);
