import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { Cielo, Estrellas, repetir } from "./comun";

/*
 * Polo Norte de noche (qps-011): exterior del taller de Santa. Cielo morado con auroras que ondulan y estrellas,
 * montañas nevadas, pinos con nieve, la casita de madera con la ventana iluminada (a la izquierda, x ≈ −1350)
 * y un tendedero de foquitos de colores que parpadean. Suelo de nieve con huellitas.
 *
 * La ventana de la casita (capa p = 1) está en VENTANA_POLO: ahí se asoma Rodolfo en qps-011.
 * Para que algo se vea DENTRO de la ventana, dibújalo recortado a ese rectángulo y vuelve a pintar el marco encima
 * con <MarcoVentanaPolo />.
 */

export const COLOR_BASE_POLO = "#EEF4FF";

/** Ventana de la casita, en coordenadas del mundo (capa p = 1). */
export const VENTANA_POLO = { x: -1530, y: -880, w: 360, h: 300 };

const CASITA_X = -1350;

/** Marco y cruceta de la ventana de la casita (para pintarlo encima de lo que se asome). */
export const MarcoVentanaPolo: React.FC = () => {
  const v = VENTANA_POLO;
  return (
    <g>
      <rect x={v.x - 18} y={v.y - 18} width={v.w + 36} height={v.h + 36} rx={14} fill="none" stroke="#7A4A2C" strokeWidth={30} />
      <path d={`M ${v.x + v.w / 2} ${v.y} V ${v.y + v.h} M ${v.x} ${v.y + v.h * 0.48} H ${v.x + v.w}`} stroke="#7A4A2C" strokeWidth={18} />
      {/* nieve en el alféizar */}
      <path d={`M ${v.x - 44} ${v.y + v.h + 18} Q ${v.x + v.w / 2} ${v.y + v.h - 16} ${v.x + v.w + 44} ${v.y + v.h + 18} Z`} fill="#FFFFFF" />
      <rect x={v.x - 44} y={v.y + v.h + 14} width={v.w + 88} height={26} rx={10} fill="#8C5A38" />
    </g>
  );
};

const Aurora: React.FC = () => {
  const frame = useCurrentFrame();
  const bandas = [
    { y: 300, color: "rgba(120, 255, 200, 0.28)", fase: 0 },
    { y: 420, color: "rgba(150, 140, 255, 0.24)", fase: 2 },
    { y: 230, color: "rgba(255, 140, 220, 0.16)", fase: 4 },
  ];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {bandas.map((b, i) => {
        const puntos = new Array(9).fill(0).map((_, k) => {
          const x = -120 + k * 165;
          const y = b.y + Math.sin(frame / 40 + k * 0.9 + b.fase) * 70;
          return [x, y] as const;
        });
        const arriba = puntos.map(([x, y], k) => `${k === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
        const abajo = [...puntos].reverse().map(([x, y]) => `L ${x} ${y + 200 + Math.sin(frame / 30 + x / 200) * 40}`).join(" ");
        return <path key={i} d={`${arriba} ${abajo} Z`} fill={b.color} style={{ filter: "blur(18px)" }} />;
      })}
    </svg>
  );
};

const Pino: React.FC<{ x: number; alto: number; color: string; nieve?: string; y?: number }> = ({ x, alto, color, nieve = "#FFFFFF", y = 0 }) => {
  const pisos = [0, 1, 2];
  return (
    <g>
      <rect x={x - alto * 0.04} y={y - alto * 0.18} width={alto * 0.08} height={alto * 0.2} fill="#6B4A36" />
      {pisos.map((p) => {
        const base = y - alto * 0.14 - p * alto * 0.25;
        const ancho = alto * (0.5 - p * 0.12);
        const punta = base - alto * 0.42;
        return (
          <g key={p}>
            <path d={`M ${x - ancho} ${base} Q ${x} ${base + 30} ${x + ancho} ${base} L ${x} ${punta} Z`} fill={color} />
            <path
              d={`M ${x - ancho * 0.45} ${base - alto * 0.24} Q ${x} ${base - alto * 0.2} ${x + ancho * 0.45} ${base - alto * 0.24} L ${x} ${punta} Z`}
              fill={nieve}
            />
          </g>
        );
      })}
    </g>
  );
};

const Montanas: React.FC = () => (
  <>
    {repetir(-3300, 3300, 760).map((x, i) => {
      const alto = 760 + random(`pn-mt-${i}`) * 420;
      return (
        <g key={x}>
          <path d={`M ${x - 600} -200 L ${x} ${-200 - alto} L ${x + 600} -200 Z`} fill="#8E9BD6" />
          <path d={`M ${x - 170} ${-200 - alto * 0.72} L ${x} ${-200 - alto} L ${x + 170} ${-200 - alto * 0.72} Q ${x + 60} ${-200 - alto * 0.64} ${x} ${-200 - alto * 0.7} Q ${x - 70} ${-200 - alto * 0.62} ${x - 170} ${-200 - alto * 0.72} Z`} fill="#F4F6FF" />
        </g>
      );
    })}
    <rect x={-3300} y={-202} width={6600} height={2600} fill="#8E9BD6" />
  </>
);

/** Foquitos de colores colgados de poste a poste (parpadean por turnos). */
const Foquitos: React.FC<{ x0: number; x1: number; y: number; caida?: number }> = ({ x0, x1, y, caida = 90 }) => {
  const frame = useCurrentFrame();
  const colores = ["#FF5D73", "#FFD93D", "#4FC3F7", "#8BE07A", "#B388FF"];
  const n = Math.round((x1 - x0) / 70);
  return (
    <g>
      <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + caida * 2} ${x1} ${y}`} stroke="#2E3A55" strokeWidth={6} fill="none" />
      {new Array(n + 1).fill(0).map((_, i) => {
        const u = i / n;
        const fx = x0 + (x1 - x0) * u;
        const fy = y + caida * 2 * 2 * u * (1 - u) + 14;
        const prendido = (Math.floor(frame / 12) + i) % 3 !== 0;
        const c = colores[i % colores.length];
        return (
          <g key={i}>
            {prendido ? <circle cx={fx} cy={fy + 8} r={26} fill={c} opacity={0.3} /> : null}
            <ellipse cx={fx} cy={fy + 8} rx={10} ry={15} fill={c} opacity={prendido ? 1 : 0.45} />
          </g>
        );
      })}
    </g>
  );
};

const Casita: React.FC = () => {
  const frame = useCurrentFrame();
  const v = VENTANA_POLO;
  const x = CASITA_X;
  const humo = [0, 1, 2, 3].map((i) => {
    const t = ((frame + i * 22) % 88) / 88;
    return { y: -1520 - t * 420, x: x + 300 + Math.sin(t * 6 + i) * 30 + t * 60, r: 34 + t * 50, o: 0.7 * (1 - t) };
  });
  return (
    <g>
      {humo.map((h, i) => (
        <circle key={i} cx={h.x} cy={h.y} r={h.r} fill="#FFFFFF" opacity={h.o} />
      ))}
      {/* chimenea */}
      <rect x={x + 240} y={-1500} width={120} height={300} fill="#B8594A" />
      <rect x={x + 228} y={-1520} width={144} height={40} rx={10} fill="#FFFFFF" />
      {/* paredes de troncos */}
      <rect x={x - 520} y={-1120} width={1040} height={1160} fill="#B5713F" />
      {repetir(-1100, -40, 74).map((yy) => (
        <rect key={yy} x={x - 530} y={yy} width={1060} height={14} rx={7} fill="#9A5B30" />
      ))}
      {/* techo con nieve */}
      <path d={`M ${x - 640} -1080 L ${x} -1520 L ${x + 640} -1080 Z`} fill="#8E3B3B" />
      <path d={`M ${x - 680} -1060 Q ${x - 340} -1120 ${x} -1540 Q ${x + 340} -1120 ${x + 680} -1060 Q ${x + 600} -1010 ${x + 500} -1050 Q ${x + 380} -1000 ${x + 260} -1050 Q ${x + 120} -1000 ${x} -1046 Q ${x - 140} -1000 ${x - 260} -1050 Q ${x - 400} -1000 ${x - 520} -1050 Q ${x - 620} -1010 ${x - 680} -1060 Z`} fill="#FFFFFF" />
      {/* carámbanos */}
      {repetir(x - 600, x + 600, 90).map((cx, i) => (
        <path key={cx} d={`M ${cx - 12} -1040 L ${cx} ${-1040 + 30 + (i % 3) * 22} L ${cx + 12} -1040 Z`} fill="#D6F1FF" />
      ))}
      {/* puerta */}
      <rect x={x + 120} y={-560} width={260} height={560} rx={24} fill="#6E3B22" />
      <rect x={x + 150} y={-530} width={200} height={230} rx={14} fill="#7E4A2C" />
      <circle cx={x + 340} cy={-280} r={14} fill="#F2C84B" />
      <circle cx={x + 250} cy={-620} r={60} fill="#3F9E5A" />
      <circle cx={x + 250} cy={-620} r={30} fill="#B5713F" />
      <path d={`M ${x + 230} -566 l 20 -16 l 20 16`} stroke="#E5484D" strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* ventana iluminada (Rodolfo se asoma aquí) */}
      <rect x={v.x - 30} y={v.y - 30} width={v.w + 60} height={v.h + 60} rx={20} fill="#FFD98A" opacity={0.35} />
      <rect x={v.x} y={v.y} width={v.w} height={v.h} rx={8} fill="#FFE7A8" />
      <rect x={v.x} y={v.y + v.h * 0.62} width={v.w} height={v.h * 0.38} fill="#F6C46E" />
      <circle cx={v.x + v.w * 0.78} cy={v.y + v.h * 0.32} r={40} fill="#FFF6D8" opacity={0.8} />
      <MarcoVentanaPolo />
      <Foquitos x0={x - 560} x1={x + 560} y={-1070} caida={40} />
    </g>
  );
};

/** Polo Norte de noche: nieve, pinos, la casita del taller con su ventana y foquitos. */
export const FondoPoloNorte: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <EnPantalla>
        <Cielo arriba="#22205A" abajo="#7C6CC4">
          <Aurora />
        </Cielo>
      </EnPantalla>

      <Capa p={0.1}>
        <Dibujo>
          <Estrellas semilla="polo" cantidad={240} y0={-4200} alto={3200} />
          <circle cx={900} cy={-2350} r={120} fill="#FFF7D6" />
          <circle cx={950} cy={-2380} r={120} fill="#3A3478" opacity={0.9} />
        </Dibujo>
      </Capa>

      <Capa p={0.3}>
        <Dibujo>
          <Montanas />
        </Dibujo>
      </Capa>

      <Capa p={0.6}>
        <Dibujo>
          <rect x={-3400} y={-180} width={6800} height={2600} fill="#D9E3FA" />
          {repetir(-3400, 3300, 230).map((x, i) => (
            <Pino key={x} x={x + random(`pn-p6-${i}`) * 80} y={-150} alto={520 + random(`pn-p6h-${i}`) * 320} color={i % 2 ? "#3E7F78" : "#4A8F86"} nieve="#F2F6FF" />
          ))}
          {repetir(-3300, 3300, 150).map((x, i) => (
            <ellipse key={x} cx={x} cy={-160} rx={130} ry={40 + random(`pn-lom-${i}`) * 30} fill="#E8EEFD" />
          ))}
        </Dibujo>
      </Capa>

      <Capa p={1}>
        <Dibujo>
          {/* suelo de nieve */}
          <rect x={-3300} y={-60} width={6600} height={2500} fill={COLOR_BASE_POLO} />
          {repetir(-3300, 3300, 260).map((x, i) => (
            <ellipse key={x} cx={x + 130} cy={-60} rx={180} ry={30 + random(`pn-n-${i}`) * 26} fill={COLOR_BASE_POLO} />
          ))}
          <rect x={-3300} y={60} width={6600} height={14} fill="#DCE6FB" opacity={0.7} />
          {repetir(-3300, 3300, 120).map((x, i) => (
            <ellipse key={x} cx={x + random(`pn-h-${i}`) * 60} cy={140 + random(`pn-hy-${i}`) * 400} rx={18} ry={8} fill="#D3DEF7" />
          ))}
          <Casita />
          {/* pinos sueltos y bastón dulce a la derecha */}
          <Pino x={1350} alto={900} color="#3F8A6E" />
          <Pino x={1800} alto={700} color="#4A9A7C" />
          <Pino x={-2400} alto={820} color="#3F8A6E" />
          {[900, -500].map((bx) => (
            <g key={bx}>
              <path d={`M ${bx} 0 V -330 Q ${bx} -400 ${bx + 60} -400 Q ${bx + 120} -400 ${bx + 120} -340`} stroke="#FFFFFF" strokeWidth={34} fill="none" strokeLinecap="round" />
              <path
                d={`M ${bx} 0 V -330 Q ${bx} -400 ${bx + 60} -400 Q ${bx + 120} -400 ${bx + 120} -340`}
                stroke="#E5484D"
                strokeWidth={34}
                fill="none"
                strokeLinecap="round"
                strokeDasharray="26 26"
              />
            </g>
          ))}
          <Foquitos x0={-700} x1={2400} y={-760} caida={70} />
          {[-700, 2400].map((px) => (
            <rect key={px} x={px - 12} y={-770} width={24} height={770} rx={12} fill="#5A4A6A" />
          ))}
          {/* copos de nieve que caen despacio */}
          {new Array(60).fill(0).map((_, i) => {
            const x = -3200 + random(`pn-c-${i}`) * 6400 + Math.sin(frame / 20 + i) * 30;
            const y = ((random(`pn-cy-${i}`) * 2600 + frame * (2 + random(`pn-cv-${i}`) * 2)) % 2600) - 2400;
            return <circle key={i} cx={x} cy={y} r={5 + random(`pn-cr-${i}`) * 6} fill="#FFFFFF" opacity={0.85} />;
          })}
        </Dibujo>
      </Capa>

      <Capa p={1.25}>
        <Dibujo>
          {[-1700, 1750].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={60} rx={260} ry={110} fill="#FFFFFF" />
              <ellipse cx={x + 160} cy={90} rx={180} ry={80} fill="#F2F6FF" />
            </g>
          ))}
        </Dibujo>
      </Capa>
    </>
  );
};
