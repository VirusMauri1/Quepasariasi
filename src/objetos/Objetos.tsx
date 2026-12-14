import React from "react";
import { random, useCurrentFrame } from "remotion";

/*
 * OBJETOS (props) que se dibujan en el mundo, dentro de <Capa><Dibujo>…</Dibujo></Capa>.
 * Coordenadas del mundo: suelo en y = 0, arriba negativo. Llevan contorno fino como los personajes
 * (son cosas que se tocan), a diferencia del fondo.
 *
 * Para ponerlos en la mano o la cabeza de un personaje: enCuerpo(actor, PUNTOS_TITO.manoDer.normal).
 * Ojo: si el actor se mueve con `movimientos`, el objeto no lo sigue solo (hay que moverlo igual).
 */

const LINEA = "#1F1B2E";
const G = 5;

type Punto = readonly [number, number];

/** Puntos del cuerpo de Tito en su SVG de 400×600 (manos según la pose). */
export const PUNTOS_TITO = {
  manoDer: { normal: [270, 405], senalar: [350, 200], panico: [288, 145], pensar: [228, 238] },
  manoIzq: { normal: [130, 405], senalar: [130, 405], panico: [112, 145], pensar: [130, 405] },
  cabeza: [200, 98],
  ojos: [200, 160],
} as const;

/** Convierte un punto del SVG del personaje (400×600) a coordenadas del mundo. */
export const enCuerpo = (
  actor: { x: number; y?: number; altura: number; voltear?: boolean },
  [px, py]: Punto,
): { x: number; y: number; k: number } => {
  const k = actor.altura / 600;
  const lx = actor.voltear ? 400 - px : px;
  return { x: actor.x + (lx - 200) * k, y: (actor.y ?? 0) - actor.altura * (582 / 600) + py * k, k };
};

// ---------- Objetos de mano ----------

/** Celular con la pantalla encendida; `scroll` hace correr el contenido como un feed. */
export const Celular: React.FC<{ x: number; y: number; escala?: number; rot?: number; brillo?: number; scroll?: boolean }> = ({
  x,
  y,
  escala = 1,
  rot = 0,
  brillo = 1,
  scroll = true,
}) => {
  const frame = useCurrentFrame();
  const desp = scroll ? (frame * 3) % 40 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
      {brillo > 0 ? <circle cx={0} cy={0} r={120} fill="#7CF5FF" opacity={0.18 * brillo} /> : null}
      <rect x={-30} y={-52} width={60} height={104} rx={12} fill="#2D3A4D" stroke={LINEA} strokeWidth={G} />
      <clipPath id={`pantalla-cel-${Math.round(x)}-${Math.round(y)}`}>
        <rect x={-23} y={-44} width={46} height={86} rx={6} />
      </clipPath>
      <rect x={-23} y={-44} width={46} height={86} rx={6} fill="#9AF4FF" />
      <g clipPath={`url(#pantalla-cel-${Math.round(x)}-${Math.round(y)})`}>
        {[-80, -40, 0, 40, 80].map((yy) => (
          <g key={yy}>
            <rect x={-18} y={yy - desp} width={36} height={22} rx={4} fill="#FF8FA3" />
            <rect x={-18} y={yy - desp + 26} width={24} height={6} rx={3} fill="#FFFFFF" />
          </g>
        ))}
      </g>
    </g>
  );
};

/**
 * Pala. En su dibujo la punta está en (0, 0) y el mango sube hasta y = −520.
 * (x, y) es dónde queda en el mundo el punto del mango a `pivote` px de la punta; gira alrededor de ese punto.
 * Clavada en el piso: pivote 0 en (x, 0). En la mano: pivote = alto de la mano sobre el piso.
 */
export const Pala: React.FC<{ x: number; y: number; rot?: number; pivote?: number; tierra?: boolean }> = ({ x, y, rot = 0, pivote = 0, tierra = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) translate(0 ${pivote})`}>
    <rect x={-8} y={-500} width={16} height={370} rx={8} fill="#B07A4F" stroke={LINEA} strokeWidth={G} />
    <path d="M -34 -520 H 34 Q 40 -520 40 -510 V -496 Q 40 -488 32 -488 H -32 Q -40 -488 -40 -496 V -510 Q -40 -520 -34 -520 Z" fill="#3D4A5C" stroke={LINEA} strokeWidth={G} />
    <rect x={-12} y={-500} width={24} height={14} fill="#3D4A5C" stroke={LINEA} strokeWidth={4} />
    <path d="M -12 -150 H 12 L 14 -128 H -14 Z" fill="#8C96A6" stroke={LINEA} strokeWidth={4} />
    <path d="M -56 -128 H 56 V -40 Q 56 -6 0 0 Q -56 -6 -56 -40 Z" fill="#B9C2CF" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -38 -112 V -44" stroke="#E4E9F0" strokeWidth={8} strokeLinecap="round" />
    {tierra ? <ellipse cx={0} cy={-120} rx={64} ry={26} fill="#A86F3F" stroke={LINEA} strokeWidth={4} /> : null}
  </g>
);

/** Casco de obra, centrado en la coronilla. */
export const Casco: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -84 10 Q -84 -78 0 -84 Q 84 -78 84 10 Z" fill="#FFD23F" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -14 -82 Q 0 -90 14 -82 V 6 H -14 Z" fill="#F2B33D" stroke={LINEA} strokeWidth={4} />
    <rect x={-104} y={4} width={208} height={22} rx={11} fill="#FFD23F" stroke={LINEA} strokeWidth={G} />
  </g>
);

/** Lentes de sol, centrados entre los ojos. */
export const Lentes: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -76 -12 H 76" stroke={LINEA} strokeWidth={8} strokeLinecap="round" />
    <path d="M -70 -16 H -10 V 6 Q -12 30 -40 30 Q -68 30 -70 6 Z" fill="#1F1B2E" stroke={LINEA} strokeWidth={G} />
    <path d="M 10 -16 H 70 V 6 Q 68 30 40 30 Q 12 30 10 6 Z" fill="#1F1B2E" stroke={LINEA} strokeWidth={G} />
    <path d="M -58 -8 L -44 -8" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
    <path d="M 22 -8 L 36 -8" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
  </g>
);

/** Flor con tallo; (x, y) es donde se agarra el tallo. */
export const Flor: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => {
  const frame = useCurrentFrame();
  const vaiven = Math.sin(frame / 12) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${vaiven}) scale(${escala})`}>
      <path d="M 0 20 Q 6 -40 0 -100" stroke="#3E9A4D" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M 2 -40 Q 30 -60 40 -40 Q 22 -26 2 -40 Z" fill="#5FB36B" stroke={LINEA} strokeWidth={4} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-132} rx={18} ry={30} fill="#FF7AA2" stroke={LINEA} strokeWidth={4} transform={`rotate(${a} 0 -110)`} />
      ))}
      <circle cx={0} cy={-110} r={16} fill="#FFD93D" stroke={LINEA} strokeWidth={4} />
    </g>
  );
};

/** Billete (genérico, sin moneda de ningún país). */
export const Billete: React.FC<{ x: number; y: number; rot?: number; escala?: number }> = ({ x, y, rot = 0, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-80} y={-42} width={160} height={84} rx={8} fill="#8BE07A" stroke={LINEA} strokeWidth={G} />
    <rect x={-66} y={-30} width={132} height={60} rx={6} fill="none" stroke="#4FA85A" strokeWidth={4} />
    <circle cx={0} cy={0} r={22} fill="#C9F2BE" stroke="#4FA85A" strokeWidth={4} />
    <text x={0} y={11} textAnchor="middle" fontSize={32} fontWeight={900} fill="#2F7A3A" fontFamily="Arial Black, Arial, sans-serif">
      $
    </text>
  </g>
);

/** Foco colgando del techo. `luz` 0 = apagado, 1 = encendido. (x, y) = el foco. */
export const Foco: React.FC<{ x: number; y: number; luz: number }> = ({ x, y, luz }) => {
  const frame = useCurrentFrame();
  const vaiven = Math.sin(frame / 25) * 2;
  return (
    <g transform={`rotate(${vaiven} ${x} ${y - 900})`}>
      <line x1={x} y1={y - 2000} x2={x} y2={y - 70} stroke={LINEA} strokeWidth={8} />
      {luz > 0 ? (
        <>
          <circle cx={x} cy={y} r={420} fill="#FFF3B0" opacity={0.18 * luz} />
          <circle cx={x} cy={y} r={220} fill="#FFF3B0" opacity={0.3 * luz} />
        </>
      ) : null}
      <rect x={x - 26} y={y - 80} width={52} height={44} rx={6} fill="#8C96A6" stroke={LINEA} strokeWidth={G} />
      <circle cx={x} cy={y} r={56} fill={luz > 0.5 ? "#FFE66D" : "#E3E8EE"} stroke={LINEA} strokeWidth={G} />
      <path d={`M ${x - 14} ${y + 4} q 7 -24 14 0 q 7 24 14 0`} stroke={luz > 0.5 ? "#F2A33D" : "#9AA3AF"} strokeWidth={5} fill="none" />
    </g>
  );
};

/** Casa bonita (para "casa, carro y estabilidad"). Piso en y = 0. */
export const Casa: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => (
  <g transform={`translate(${x} 0) scale(${escala})`}>
    <rect x={-230} y={-380} width={460} height={380} rx={10} fill="#FFF1DE" stroke={LINEA} strokeWidth={G} />
    <path d="M -280 -370 L 0 -590 L 280 -370 Z" fill="#E86A5C" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <rect x={120} y={-560} width={60} height={110} fill="#C9643F" stroke={LINEA} strokeWidth={G} />
    <rect x={-60} y={-200} width={120} height={200} rx={10} fill="#8A5A3C" stroke={LINEA} strokeWidth={G} />
    <circle cx={34} cy={-100} r={8} fill="#FFD93D" />
    {[-160, 100].map((wx) => (
      <g key={wx}>
        <rect x={wx} y={-300} width={70} height={80} rx={6} fill="#A9D6EE" stroke={LINEA} strokeWidth={G} />
        <path d={`M ${wx + 35} -300 V -220 M ${wx} -260 H ${wx + 70}`} stroke={LINEA} strokeWidth={4} />
      </g>
    ))}
    <circle cx={0} cy={-450} r={40} fill="#A9D6EE" stroke={LINEA} strokeWidth={G} />
    <ellipse cx={-280} cy={-40} rx={80} ry={60} fill="#6BBE65" stroke={LINEA} strokeWidth={4} />
    <ellipse cx={280} cy={-40} rx={80} ry={60} fill="#6BBE65" stroke={LINEA} strokeWidth={4} />
  </g>
);

/** Carro deportivo genérico. Piso en y = 0. */
export const Carro: React.FC<{ x: number; escala?: number; voltear?: boolean }> = ({ x, escala = 1, voltear = false }) => (
  <g transform={`translate(${x} 0) scale(${voltear ? -escala : escala} ${escala})`}>
    <path d="M -210 -50 Q -214 -120 -150 -128 L -90 -132 Q -50 -200 30 -200 Q 100 -200 140 -136 L 196 -124 Q 224 -116 222 -60 L 218 -40 H -206 Z" fill="#E54B4B" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -70 -136 Q -40 -184 20 -184 V -136 Z" fill="#A9D6EE" stroke={LINEA} strokeWidth={4} />
    <path d="M 36 -184 Q 96 -182 120 -136 H 36 Z" fill="#A9D6EE" stroke={LINEA} strokeWidth={4} />
    <rect x={190} y={-108} width={24} height={14} rx={6} fill="#FFE66D" />
    {[-130, 130].map((rx) => (
      <g key={rx}>
        <circle cx={rx} cy={-40} r={44} fill="#2D3A4D" stroke={LINEA} strokeWidth={G} />
        <circle cx={rx} cy={-40} r={18} fill="#B9C2CF" />
      </g>
    ))}
  </g>
);

/** Cobija con forma de sillón (Tito "hecho mueble"). `caida` 0 = tapándolo, 1 = en el piso. */
export const CobijaSillon: React.FC<{ x: number; caida: number }> = ({ x, caida }) => {
  const sy = 1 - 0.85 * caida;
  return (
    <g transform={`translate(${x} 0) scale(${1 + 0.25 * caida} ${sy})`}>
      <path
        d="M -250 0 V -280 Q -250 -330 -200 -330 H -170 V -560 Q -170 -620 -110 -620 H 110 Q 170 -620 170 -560 V -330 H 200 Q 250 -330 250 -280 V 0 Z"
        fill="#9B7FD0"
        stroke={LINEA}
        strokeWidth={G}
        strokeLinejoin="round"
      />
      <path d="M -170 -330 V -120 H 170 V -330" stroke="#7E63B5" strokeWidth={10} fill="none" />
      <rect x={-150} y={-260} width={300} height={130} rx={30} fill="#B49BE0" stroke={LINEA} strokeWidth={4} />
      {[-120, -40, 40, 120].map((cx) => (
        <circle key={cx} cx={cx} cy={-40} r={10} fill="#7E63B5" />
      ))}
    </g>
  );
};

/** Vecina chismosa en silueta (asomada desde abajo, en primer término). */
export const Vecina: React.FC<{ x: number; color?: string; voltear?: boolean; semilla?: number }> = ({ x, color = "#6E5A8A", voltear = false, semilla = 0 }) => {
  const frame = useCurrentFrame();
  const asoma = Math.sin(frame / 14 + semilla) * 10;
  return (
    <g transform={`translate(${x} ${asoma}) scale(${voltear ? -1 : 1} 1)`}>
      <ellipse cx={0} cy={-170} rx={130} ry={120} fill={color} />
      <path d="M -110 -230 L -96 -350 L -30 -280 Z" fill={color} />
      <path d="M 110 -230 L 96 -350 L 30 -280 Z" fill={color} />
      <rect x={-150} y={-120} width={300} height={400} rx={90} fill={color} />
      <ellipse cx={40} cy={-180} rx={18} ry={24} fill="#FFFFFF" />
      <ellipse cx={-30} cy={-180} rx={18} ry={24} fill="#FFFFFF" />
      <circle cx={48} cy={-176} r={9} fill={LINEA} />
      <circle cx={-22} cy={-176} r={9} fill={LINEA} />
      <path d="M -10 -130 Q 10 -118 30 -130" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Gotas de sudor que saltan de la cabeza mientras `activo`. */
export const Sudor: React.FC<{ x: number; y: number; desde: number; hasta?: number }> = ({ x, y, desde, hasta = Infinity }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((frame - desde + i * 9) % 26) / 26;
        const lado = i % 2 ? 1 : -1;
        const gx = x + lado * (70 + t * 60 + random(`sd-${i}`) * 20);
        const gy = y - 40 * Math.sin(t * Math.PI) + t * 60;
        return (
          <path key={i} d={`M ${gx} ${gy - 22} Q ${gx + 14} ${gy} ${gx} ${gy + 8} Q ${gx - 14} ${gy} ${gx} ${gy - 22} Z`} fill="#7CD3FF" stroke={LINEA} strokeWidth={3} opacity={1 - t} />
        );
      })}
    </>
  );
};

/** Mata de pasto grande y nítida (para planos detalle). Base en (x, y). */
export const PastoHD: React.FC<{ x: number; y?: number; ancho?: number }> = ({ x, y = 0, ancho = 600 }) => {
  const frame = useCurrentFrame();
  const hojas = Math.round(ancho / 16);
  return (
    <g>
      {new Array(hojas).fill(0).map((_, i) => {
        const bx = x - ancho / 2 + (i / hojas) * ancho + random(`ph-x-${i}`) * 10;
        const h = 60 + random(`ph-h-${i}`) * 70;
        const viento = Math.sin(frame / 18 + i * 0.5) * 8;
        const colores = ["#5FB36B", "#79D184", "#4FA35C", "#8BE07A"];
        return (
          <path
            key={i}
            d={`M ${bx - 7} ${y} Q ${bx - 4 + viento * 0.5} ${y - h * 0.6} ${bx + viento} ${y - h} Q ${bx + 4 + viento * 0.5} ${y - h * 0.6} ${bx + 7} ${y} Z`}
            fill={colores[i % 4]}
          />
        );
      })}
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={x - ancho / 3 + i * (ancho / 4.5)} cy={y - 70 - random(`ph-f-${i}`) * 40} r={7} fill="#FFFFFF" />
      ))}
    </g>
  );
};
