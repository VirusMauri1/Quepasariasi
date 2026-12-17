import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { repetir } from "./comun";

export const COLOR_BASE_LAB = "#24435A";

const Monitor: React.FC<{ x: number; y: number; ancho: number; alto: number; tipo: "onda" | "barras" | "radar" }> = ({ x, y, ancho, alto, tipo }) => {
  const frame = useCurrentFrame();
  const cx = x + ancho / 2;
  const cy = y + alto / 2;
  let contenido: React.ReactNode = null;
  if (tipo === "onda") {
    const pts = repetir(0, 40, 1)
      .map((i) => {
        const px = x + 24 + (i / 40) * (ancho - 48);
        const py = cy + Math.sin(i / 3 + frame / 6) * alto * 0.22 * Math.sin(i / 13 + 1);
        return `${i === 0 ? "M" : "L"} ${px} ${py}`;
      })
      .join(" ");
    contenido = <path d={pts} stroke="#7CF5FF" strokeWidth={6} fill="none" strokeLinejoin="round" />;
  } else if (tipo === "barras") {
    contenido = (
      <>
        {[0, 1, 2, 3, 4].map((i) => {
          const h = (0.3 + 0.6 * Math.abs(Math.sin(frame / 14 + i * 1.3))) * (alto - 60);
          const bw = (ancho - 80) / 5;
          return <rect key={i} x={x + 30 + i * (bw + 5)} y={y + alto - 24 - h} width={bw - 8} height={h} rx={4} fill={i % 2 ? "#7CF5FF" : "#F2C84B"} />;
        })}
      </>
    );
  } else {
    const ang = (frame * 4) % 360;
    const r = Math.min(ancho, alto) * 0.38;
    contenido = (
      <>
        <circle cx={cx} cy={cy} r={r} stroke="#7CF5FF" strokeWidth={4} fill="none" opacity={0.6} />
        <circle cx={cx} cy={cy} r={r * 0.55} stroke="#7CF5FF" strokeWidth={3} fill="none" opacity={0.4} />
        <line x1={cx} y1={cy} x2={cx + r * Math.cos((ang * Math.PI) / 180)} y2={cy + r * Math.sin((ang * Math.PI) / 180)} stroke="#7CF5FF" strokeWidth={5} />
        <circle cx={cx + r * 0.4} cy={cy - r * 0.3} r={9} fill="#F25C54" />
      </>
    );
  }
  return (
    <g>
      <rect x={x - 16} y={y - 16} width={ancho + 32} height={alto + 32} rx={22} fill="#1B2B3A" />
      <rect x={x} y={y} width={ancho} height={alto} rx={12} fill="#0F1C28" />
      <rect x={x} y={y} width={ancho} height={alto} rx={12} fill="#7CF5FF" opacity={0.06} />
      {contenido}
    </g>
  );
};

const Matraz: React.FC<{ x: number; y: number; color: string; semilla: number }> = ({ x, y, color, semilla }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <path d={`M ${x - 14} ${y - 120} h 28 v 40 l 40 70 q 8 14 -8 14 h -84 q -16 0 -8 -14 l 40 -70 Z`} fill="#E8F7FF" opacity={0.5} />
      <path d={`M ${x - 44} ${y - 30} h 88 l 14 24 q 8 14 -8 14 h -100 q -16 0 -8 -14 Z`} fill={color} />
      {[0, 1, 2].map((i) => {
        const ciclo = (frame + i * 20 + semilla * 13) % 60;
        return <circle key={i} cx={x - 10 + i * 10 + Math.sin(ciclo / 6) * 4} cy={y - 20 - ciclo * 1.8} r={5 + i} fill={color} opacity={1 - ciclo / 60} />;
      })}
      <rect x={x - 18} y={y - 128} width={36} height={12} rx={4} fill="#9AB3C4" />
    </g>
  );
};

const Luces: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={x - 70} y={y - 30} width={140} height={60} rx={12} fill="#1B2B3A" />
      {[0, 1, 2, 3].map((i) => {
        const on = Math.floor(frame / 8 + i * 3 + x) % 4 !== 0;
        const c = ["#F25C54", "#F2C84B", "#7CF5FF", "#8BE07A"][i];
        return <circle key={i} cx={x - 45 + i * 30} cy={y} r={10} fill={c} opacity={on ? 1 : 0.25} />;
      })}
    </g>
  );
};

const Consola: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <path d={`M ${x - 230} -40 V -300 L ${x - 190} -380 H ${x + 190} L ${x + 230} -300 V -40 Z`} fill="#4F7890" />
      <path d={`M ${x - 190} -380 H ${x + 190} L ${x + 230} -300 H ${x - 230} Z`} fill="#628DA6" />
      {[0, 1, 2, 3, 4].map((i) => {
        const on = Math.floor(frame / 10 + i * 2 + x) % 3 !== 0;
        return <circle key={i} cx={x - 150 + i * 75} cy={-340} r={13} fill={["#F25C54", "#F2C84B", "#7CF5FF", "#8BE07A", "#F25C54"][i]} opacity={on ? 1 : 0.3} />;
      })}
      <rect x={x - 170} y={-270} width={200} height={120} rx={10} fill="#0F1C28" />
      <path d={`M ${x - 155} -210 ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `L ${x - 150 + k * 24} ${-210 + Math.sin(frame / 5 + k) * 30}`).join(" ")}`} stroke="#8BE07A" strokeWidth={5} fill="none" />
      <rect x={x + 70} y={-270} width={20} height={110} rx={10} fill="#1B2B3A" />
      <rect x={x + 130} y={-270} width={20} height={110} rx={10} fill="#1B2B3A" />
      <circle cx={x + 80} cy={-200 + Math.sin(frame / 20) * 40} r={20} fill="#F25C54" />
      <circle cx={x + 140} cy={-200 + Math.cos(frame / 24) * 40} r={20} fill="#F2C84B" />
    </g>
  );
};

/** Laboratorio de Bit: monitores animados, tubos, repisas con matraces burbujeando. */
export const FondoLaboratorio: React.FC = () => {
  // id único por copia: en las transiciones hay dos fondos a la vez
  const idPeligro = `lab-peligro-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
  <>
    <EnPantalla style={{ background: "linear-gradient(180deg, #16293A 0%, #24435A 100%)" }}>
      <></>
    </EnPantalla>

    <Capa p={0.8}>
      <Dibujo>
        <rect x={-3300} y={-3400} width={6600} height={5600} fill="#2B4C63" />
        {repetir(-3300, 3300, 400).map((x) => (
          <rect key={x} x={x + 8} y={-3400} width={384} height={5600} fill="#2F5269" />
        ))}
        <rect x={-3300} y={-1320} width={6600} height={30} fill="#3A6580" />
        <rect x={-3300} y={-1520} width={6600} height={40} fill="#1F394B" />
        <rect x={-3300} y={-1600} width={6600} height={22} fill="#1F394B" />
        {repetir(-3200, 3200, 3200).map((dx) => (
          <React.Fragment key={dx}>
            <Monitor x={dx - 520} y={-1180} ancho={1040} alto={520} tipo="onda" />
            <Monitor x={dx - 1160} y={-1100} ancho={480} alto={300} tipo="radar" />
            <Monitor x={dx + 680} y={-1100} ancho={480} alto={300} tipo="barras" />
            <Luces x={dx - 920} y={-700} />
            <Luces x={dx + 920} y={-700} />
            <rect x={dx - 1700} y={-1300} width={50} height={1300} fill="#9AB3C4" />
            <rect x={dx - 1720} y={-900} width={90} height={40} rx={8} fill="#7B95A6" />
            <rect x={dx + 1500} y={-560} width={420} height={18} rx={6} fill="#9AB3C4" />
            <Matraz x={dx + 1570} y={-562} color="#8BE07A" semilla={1} />
            <Matraz x={dx + 1700} y={-562} color="#F25C54" semilla={2} />
            <Matraz x={dx + 1830} y={-562} color="#F2C84B" semilla={3} />
            <rect x={dx - 2000} y={-560} width={420} height={18} rx={6} fill="#9AB3C4" />
            <Matraz x={dx - 1920} y={-562} color="#AF7AC5" semilla={4} />
            <Matraz x={dx - 1790} y={-562} color="#7CF5FF" semilla={5} />
          </React.Fragment>
        ))}
        <defs>
          <pattern id={idPeligro} width={90} height={46} patternUnits="userSpaceOnUse" patternTransform="skewX(-35)">
            <rect width={45} height={46} fill="#1F2A35" />
          </pattern>
        </defs>
        <rect x={-3300} y={-420} width={6600} height={2600} fill="#22405A" />
        <rect x={-3300} y={-420} width={6600} height={14} fill="#3A6580" />
        <rect x={-3300} y={-300} width={6600} height={46} fill="#F2C84B" />
        <rect x={-3300} y={-300} width={6600} height={46} fill={`url(#${idPeligro})`} />
      </Dibujo>
    </Capa>

    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-120} width={6600} height={2600} fill="#3B5D73" />
        {repetir(-120, 2000, 120).map((y) => (
          <line key={y} x1={-3300} y1={y} x2={3300} y2={y} stroke="#335266" strokeWidth={6} />
        ))}
        {repetir(-3300, 3300, 180).map((x) => (
          <line key={x} x1={x} y1={-120} x2={x * 1.6} y2={2000} stroke="#335266" strokeWidth={6} />
        ))}
        <rect x={-3300} y={-140} width={6600} height={26} fill="#4F7890" />
        {repetir(-3200, 3200, 3200).map((dx) => (
          <React.Fragment key={dx}>
            <Consola x={dx - 1050} />
            <Consola x={dx + 1050} />
          </React.Fragment>
        ))}
        {repetir(-3300, 3300, 90).map((x, i) => (
          <circle key={x} cx={x} cy={300 + random(`lab-p-${i}`) * 900} r={3} fill="#7CF5FF" opacity={0.15} />
        ))}
      </Dibujo>
    </Capa>

  </>
  );
};
