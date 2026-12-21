import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FUENTE_TITULO } from "../componentes/fuentes";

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
  /** Centro de la cara (para audífonos y cosas que rodean la cabeza) */
  cara: [200, 152],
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

/** Billete (genérico, sin moneda de ningún país). `simbolo` "$" por defecto (p. ej. "Q" para quetzales). */
export const Billete: React.FC<{ x: number; y: number; rot?: number; escala?: number; simbolo?: string }> = ({ x, y, rot = 0, escala = 1, simbolo = "$" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-80} y={-42} width={160} height={84} rx={8} fill="#8BE07A" stroke={LINEA} strokeWidth={G} />
    <rect x={-66} y={-30} width={132} height={60} rx={6} fill="none" stroke="#4FA85A" strokeWidth={4} />
    <circle cx={0} cy={0} r={22} fill="#C9F2BE" stroke="#4FA85A" strokeWidth={4} />
    <text x={0} y={11} textAnchor="middle" fontSize={32} fontWeight={900} fill="#2F7A3A" fontFamily="Arial Black, Arial, sans-serif">
      {simbolo}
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
export const Carro: React.FC<{ x: number; y?: number; escala?: number; voltear?: boolean; color?: string }> = ({ x, y = 0, escala = 1, voltear = false, color = "#E54B4B" }) => (
  <g transform={`translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala})`}>
    <path d="M -210 -50 Q -214 -120 -150 -128 L -90 -132 Q -50 -200 30 -200 Q 100 -200 140 -136 L 196 -124 Q 224 -116 222 -60 L 218 -40 H -206 Z" fill={color} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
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
export const Sudor: React.FC<{ x: number; y: number; desde: number; hasta?: number; color?: string }> = ({ x, y, desde, hasta = Infinity, color = "#7CD3FF" }) => {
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
          <path key={i} d={`M ${gx} ${gy - 22} Q ${gx + 14} ${gy} ${gx} ${gy + 8} Q ${gx - 14} ${gy} ${gx} ${gy - 22} Z`} fill={color} stroke={LINEA} strokeWidth={3} opacity={1 - t} />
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

// ---------- Objetos de qps-002 ----------

/** Audífonos gamer sobre la cabeza. (x, y) = centro de la cara (PUNTOS_TITO.cara); `escala` = k de enCuerpo. */
export const Audifonos: React.FC<{ x: number; y: number; escala?: number; color?: string }> = ({ x, y, escala = 1, color = "#7CF5FF" }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -84 16 Q -96 -112 0 -114 Q 96 -112 84 16" stroke={LINEA} strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d="M -84 16 Q -96 -112 0 -114 Q 96 -112 84 16" stroke="#3D4A5C" strokeWidth={14} fill="none" strokeLinecap="round" />
    {[-1, 1].map((l) => (
      <g key={l}>
        <rect x={l < 0 ? -104 : 64} y={-14} width={40} height={74} rx={16} fill="#3D4A5C" stroke={LINEA} strokeWidth={G} />
        <rect x={l < 0 ? -98 : 82} y={2} width={16} height={42} rx={8} fill={color} />
      </g>
    ))}
    <path d="M -96 50 Q -80 110 -20 100" stroke={LINEA} strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={-16} cy={100} r={9} fill="#3D4A5C" stroke={LINEA} strokeWidth={4} />
  </g>
);

/** Almohada (para abrazarla). (x, y) = centro. */
export const Almohada: React.FC<{ x: number; y: number; rot?: number; escala?: number }> = ({ x, y, rot = 0, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path
      d="M -120 -70 Q -150 -80 -140 -40 Q -130 0 -140 40 Q -150 80 -110 72 Q 0 60 110 72 Q 150 80 140 40 Q 130 0 140 -40 Q 150 -80 110 -70 Q 0 -60 -120 -70 Z"
      fill="#F4F0E8"
      stroke={LINEA}
      strokeWidth={G}
      strokeLinejoin="round"
    />
    <path d="M -100 -40 Q 0 -30 100 -40" stroke="#DDD6C8" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -100 40 Q 0 30 100 40" stroke="#DDD6C8" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

/** Aro de luz de influencer con el celular en el centro, sobre un tripié. Piso en y = 0. */
export const AroDeLuz: React.FC<{ x: number; luz?: number; alto?: number }> = ({ x, luz = 1, alto = 640 }) => (
  <g transform={`translate(${x} 0)`}>
    <path d={`M 0 ${-alto + 120} L -90 0 M 0 ${-alto + 120} L 90 0 M 0 ${-alto + 120} L 0 0`} stroke="#3D4A5C" strokeWidth={12} strokeLinecap="round" />
    <rect x={-9} y={-alto + 100} width={18} height={alto - 220} fill="#3D4A5C" stroke={LINEA} strokeWidth={4} />
    {luz > 0 ? <circle cx={0} cy={-alto} r={260} fill="#FFF8D6" opacity={0.22 * luz} /> : null}
    <circle cx={0} cy={-alto} r={116} fill="none" stroke={LINEA} strokeWidth={36} />
    <circle cx={0} cy={-alto} r={116} fill="none" stroke={luz > 0.5 ? "#FFFBE6" : "#C9CED6"} strokeWidth={24} />
    <rect x={-26} y={-alto - 46} width={52} height={92} rx={10} fill="#2D3A4D" stroke={LINEA} strokeWidth={G} />
    <circle cx={0} cy={-alto - 30} r={7} fill="#7CF5FF" />
    <circle cx={14} cy={-alto + 30} r={8} fill="#FF5D73" />
  </g>
);

/**
 * Fantasma del abuelo (bigote, lentes redondos, bastón, pulgar arriba). (x, y) = la punta de abajo; mide ~560.
 * `opacidad` para que aparezca o se vaya.
 */
export const FantasmaAbuelo: React.FC<{ x: number; y?: number; escala?: number; opacidad?: number; voltear?: boolean }> = ({
  x,
  y = 0,
  escala = 1,
  opacidad = 1,
  voltear = false,
}) => {
  const frame = useCurrentFrame();
  const flota = Math.sin(frame / 10) * 14;
  const ola = (i: number) => Math.sin(frame / 6 + i) * 12;
  return (
    <g transform={`translate(${x} ${y + flota}) scale(${voltear ? -escala : escala} ${escala})`} opacity={opacidad}>
      <circle cx={0} cy={-300} r={320} fill="#DDF6FF" opacity={0.25} />
      <path
        d={`M -180 -40 C -200 -300 -170 -560 0 -560 C 170 -560 200 -300 180 -40 Q 150 ${-10 + ola(0)} 120 -40 Q 90 ${-10 + ola(1)} 60 -40 Q 30 ${-10 + ola(2)} 0 -40 Q -30 ${-10 + ola(3)} -60 -40 Q -90 ${-10 + ola(4)} -120 -40 Q -150 ${-10 + ola(5)} -180 -40 Z`}
        fill="#F2FBFF"
        stroke={LINEA}
        strokeWidth={G}
        strokeLinejoin="round"
      />
      {/* pelitos blancos a los lados de la calva */}
      <path d="M -150 -420 q -30 -10 -24 -40 q 10 20 30 10 M 150 -420 q 30 -10 24 -40 q -10 20 -30 10" stroke={LINEA} strokeWidth={4} fill="#FFFFFF" />
      {/* lentes redondos */}
      {[-52, 52].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-400} r={38} fill="#FFFFFF" stroke={LINEA} strokeWidth={G} />
          <circle cx={cx + 6} cy={-396} r={12} fill={LINEA} />
        </g>
      ))}
      <path d="M -14 -404 H 14" stroke={LINEA} strokeWidth={G} />
      {/* bigote y sonrisa */}
      <path d="M 0 -336 Q -40 -360 -80 -330 Q -50 -318 0 -326 Q 50 -318 80 -330 Q 40 -360 0 -336 Z" fill="#C9CED6" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -30 -300 Q 0 -278 30 -300" stroke={LINEA} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={-96} cy={-334} rx={18} ry={11} fill="#FFB3C1" opacity={0.8} />
      <ellipse cx={96} cy={-334} rx={18} ry={11} fill="#FFB3C1" opacity={0.8} />
      {/* bastón */}
      <path d="M -210 -60 V -250 Q -210 -290 -250 -290" stroke="#8A5A3C" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M -200 -250 Q -180 -230 -160 -244" stroke={LINEA} strokeWidth={5} fill="none" />
      {/* brazo con pulgar arriba */}
      <path d="M 170 -240 Q 240 -260 250 -320" stroke={LINEA} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M 170 -240 Q 240 -260 250 -320" stroke="#F2FBFF" strokeWidth={20} fill="none" strokeLinecap="round" />
      <rect x={226} y={-350} width={52} height={48} rx={16} fill="#F2FBFF" stroke={LINEA} strokeWidth={G} />
      <rect x={240} y={-396} width={22} height={54} rx={11} fill="#F2FBFF" stroke={LINEA} strokeWidth={G} />
    </g>
  );
};

/** Espectacular (anuncio gigante sobre postes) con un título y un subtítulo. Piso en y = 0. */
export const Espectacular: React.FC<{ x: number; titulo: string; subtitulo?: string; escala?: number }> = ({ x, titulo, subtitulo, escala = 1 }) => {
  const frame = useCurrentFrame();
  const brillo = 0.5 + 0.5 * Math.sin(frame / 8);
  return (
    <g transform={`translate(${x} 0) scale(${escala})`}>
      {[-380, 380].map((px) => (
        <rect key={px} x={px - 22} y={-760} width={44} height={760} fill="#8C96A6" stroke={LINEA} strokeWidth={G} />
      ))}
      <rect x={-560} y={-1420} width={1120} height={680} rx={22} fill="#2B2350" stroke={LINEA} strokeWidth={10} />
      <rect x={-530} y={-1390} width={1060} height={620} rx={14} fill="#3A2470" />
      {new Array(40).fill(0).map((_, i) => (
        <circle key={i} cx={-500 + random(`esp-x-${i}`) * 1000} cy={-1370 + random(`esp-y-${i}`) * 580} r={3 + random(`esp-r-${i}`) * 4} fill="#FFFFFF" opacity={0.4 + 0.6 * random(`esp-o-${i}`)} />
      ))}
      {/* platillo volador */}
      <g transform="translate(330 -1230)">
        <ellipse cx={0} cy={-26} rx={60} ry={50} fill="#9AF4FF" stroke={LINEA} strokeWidth={G} />
        <ellipse cx={0} cy={0} rx={130} ry={40} fill="#B9C2CF" stroke={LINEA} strokeWidth={G} />
        {[-80, -27, 27, 80].map((cx, i) => (
          <circle key={cx} cx={cx} cy={6} r={10} fill={i % 2 ? "#FFD93D" : "#FF5D73"} opacity={0.5 + 0.5 * brillo} />
        ))}
      </g>
      <text x={-40} y={-1110} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={128} fill="#FFD93D" stroke={LINEA} strokeWidth={10} paintOrder="stroke">
        {titulo}
      </text>
      {subtitulo ? (
        <text x={0} y={-900} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={64} fill="#FFFFFF" stroke={LINEA} strokeWidth={8} paintOrder="stroke">
          {subtitulo}
        </text>
      ) : null}
      {[-1, 1].map((l) => (
        <circle key={l} cx={l * 470} cy={-1440} r={30} fill="#FFF3B0" stroke={LINEA} strokeWidth={G} opacity={0.6 + 0.4 * brillo} />
      ))}
    </g>
  );
};

// ---------- Objetos de qps-003 ----------

/** Puntos del cuerpo de Michi en su SVG de 400×600. */
export const PUNTOS_MICHI = {
  /** Centro de la cabeza */
  cabeza: [200, 218],
  /** Entre los ojos (para lentes) */
  ojos: [200, 212],
  /** Arriba de la cabeza, entre las orejas (para coronas y sombreros) */
  coronilla: [200, 128],
} as const;

/** Cinta de pelea amarrada en la frente, con las puntas ondeando a un lado. (x, y) = centro de la frente. */
export const CintaPelea: React.FC<{ x: number; y: number; escala?: number; color?: string }> = ({ x, y, escala = 1, color = "#E94B4B" }) => {
  const frame = useCurrentFrame();
  const o1 = Math.sin(frame / 5) * 12;
  const o2 = Math.sin(frame / 5 + 1.4) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d={`M -112 -4 Q -150 ${10 + o1} -196 ${30 + o1} L -188 ${54 + o1} Q -146 ${36 + o1} -108 16 Z`} fill={color} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <path d={`M -112 2 Q -140 ${40 + o2} -170 ${80 + o2} L -148 ${92 + o2} Q -124 ${50 + o2} -100 18 Z`} fill={color} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <path d="M -116 -22 Q 0 -40 116 -22 L 118 8 Q 0 -10 -118 8 Z" fill={color} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <circle cx={-114} cy={-6} r={16} fill={color} stroke={LINEA} strokeWidth={G} />
      <circle cx={0} cy={-16} r={12} fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
    </g>
  );
};

/** Lata de atún (con un pez dibujado). `vacia` = destapada y sin nada. (x, y) = centro. */
export const LataAtun: React.FC<{ x: number; y: number; escala?: number; rot?: number; vacia?: boolean }> = ({ x, y, escala = 1, rot = 0, vacia = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-70} y={-34} width={140} height={60} rx={12} fill="#B9C2CF" stroke={LINEA} strokeWidth={G} />
    <rect x={-70} y={-12} width={140} height={30} fill="#3D8BE5" stroke={LINEA} strokeWidth={4} />
    <path d="M -22 3 Q 0 -10 22 3 Q 0 16 -22 3 Z M 22 3 L 36 -7 V 13 Z" fill="#FFD93D" stroke={LINEA} strokeWidth={3} strokeLinejoin="round" />
    <ellipse cx={0} cy={-34} rx={70} ry={18} fill={vacia ? "#8C96A6" : "#F2B28C"} stroke={LINEA} strokeWidth={G} />
    {vacia ? <ellipse cx={0} cy={-34} rx={56} ry={12} fill="#6F7A8C" /> : <path d="M -40 -36 q 10 -6 20 0 q 10 6 20 0 q 10 -6 20 0" stroke="#E0906A" strokeWidth={5} fill="none" strokeLinecap="round" />}
  </g>
);

/** Maletita de viaje. (x, y) = el asa (para colgarla de la mano). */
export const Maleta: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -24 0 V -20 Q -24 -30 -14 -30 H 14 Q 24 -30 24 -20 V 0" stroke={LINEA} strokeWidth={9} fill="none" />
    <rect x={-70} y={0} width={140} height={100} rx={16} fill="#F28C38" stroke={LINEA} strokeWidth={G} />
    <path d="M -70 30 H 70" stroke="#D46A1C" strokeWidth={8} />
    <rect x={-40} y={40} width={30} height={30} rx={6} fill="#FFD93D" stroke={LINEA} strokeWidth={3} transform="rotate(-8 -25 55)" />
    <circle cx={28} cy={62} r={14} fill="#8BE07A" stroke={LINEA} strokeWidth={3} />
  </g>
);

/** Corona pequeña. (x, y) = base de la corona. */
export const Corona: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -60 0 L -66 -70 L -32 -38 L 0 -86 L 32 -38 L 66 -70 L 60 0 Z" fill="#FFD93D" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    {[-66, 0, 66].map((cx, i) => (
      <circle key={cx} cx={cx} cy={i === 1 ? -86 : -70} r={10} fill="#FFD93D" stroke={LINEA} strokeWidth={4} />
    ))}
    <circle cx={0} cy={-24} r={11} fill="#E94B4B" stroke={LINEA} strokeWidth={3} />
    <circle cx={-36} cy={-18} r={7} fill="#4FC3F7" stroke={LINEA} strokeWidth={3} />
    <circle cx={36} cy={-18} r={7} fill="#8BE07A" stroke={LINEA} strokeWidth={3} />
  </g>
);

/** Cojín de rey con borlas (para que alguien se siente encima). Piso en y = 0; mide 110 de alto. */
export const CojinRey: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => (
  <g transform={`translate(${x} 0) scale(${escala})`}>
    <rect x={-150} y={-40} width={300} height={40} rx={10} fill="#8A5A3C" stroke={LINEA} strokeWidth={G} />
    <path d="M -190 -40 Q -200 -110 -150 -110 H 150 Q 200 -110 190 -40 Q 0 -20 -190 -40 Z" fill="#9B4FD0" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -160 -70 Q 0 -54 160 -70" stroke="#FFD93D" strokeWidth={8} fill="none" />
    {[-190, 190].map((bx) => (
      <g key={bx}>
        <path d={`M ${bx} -40 L ${bx + (bx < 0 ? -10 : 10)} -4`} stroke="#FFD93D" strokeWidth={6} />
        <path d={`M ${bx + (bx < 0 ? -22 : -2)} -6 h 24 l -4 30 h -16 Z`} fill="#FFD93D" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
      </g>
    ))}
  </g>
);

/** Arenero de gato con su palita. Piso en y = 0. */
export const Arenero: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => (
  <g transform={`translate(${x} 0) scale(${escala})`}>
    <path d="M -140 -30 Q -150 -90 -120 -90 H 120 Q 150 -90 140 -30 Z" fill="#E8D7A8" />
    {[-90, -40, 20, 70].map((cx, i) => (
      <circle key={cx} cx={cx} cy={-84 - (i % 2) * 6} r={10} fill="#D8C48E" />
    ))}
    <path d="M -150 -80 H 150 L 130 0 H -130 Z" fill="#4FC3F7" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -142 -50 H 142" stroke="#3AA3D8" strokeWidth={8} />
    <path d="M 160 -40 L 210 -150" stroke="#8BE07A" strokeWidth={14} strokeLinecap="round" />
    <path d="M 196 -150 h 40 v 36 q -20 14 -40 0 Z" fill="#8BE07A" stroke={LINEA} strokeWidth={4} transform="rotate(24 216 -132)" />
  </g>
);

/**
 * Perro guardaespaldas (rottweiler original: negro y café, lentes oscuros y auricular). Piso en y = 0; mide ~430 de alto
 * y mira a la derecha (`voltear` para la izquierda). `paso` > 0 lo hace caminar con saltitos (frame del paso).
 */
export const PerroGuardaespaldas: React.FC<{ x: number; escala?: number; voltear?: boolean; caminando?: boolean }> = ({ x, escala = 1, voltear = false, caminando = false }) => {
  const frame = useCurrentFrame();
  const NEGRO = "#2E2A36";
  const CAFE = "#B7743E";
  const p = caminando ? Math.sin(frame / 3.2) : 0;
  const dy = caminando ? -Math.abs(p) * 10 : 0;
  const pata = (px: number, fase: number) => (
    <g transform={`rotate(${caminando ? p * 14 * fase : 0} ${px} -150)`}>
      <rect x={px - 24} y={-160} width={48} height={150} rx={22} fill={NEGRO} stroke={LINEA} strokeWidth={G} />
      <ellipse cx={px + 6} cy={-14} rx={32} ry={18} fill={CAFE} stroke={LINEA} strokeWidth={G} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${dy}) scale(${voltear ? -escala : escala} ${escala})`}>
      <ellipse cx={0} cy={0} rx={190} ry={16} fill="#000" opacity={0.15} />
      {pata(-120, -1)}
      {pata(90, 1)}
      {/* cola cortita */}
      <path d="M -190 -250 q -30 -30 -20 -60" stroke={NEGRO} strokeWidth={22} strokeLinecap="round" fill="none" />
      <path d="M -210 -170 Q -220 -300 -100 -300 H 120 Q 210 -300 200 -170 Q 190 -120 120 -120 H -120 Q -200 -120 -210 -170 Z" fill={NEGRO} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <ellipse cx={130} cy={-170} rx={60} ry={40} fill={CAFE} />
      {pata(-60, 1)}
      {pata(140, -1)}
      {/* cabeza */}
      <g transform="translate(190 -330)">
        <path d="M -60 -40 Q -90 -10 -70 40 L -40 20 Z" fill={NEGRO} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
        <rect x={-70} y={-100} width={170} height={150} rx={60} fill={NEGRO} stroke={LINEA} strokeWidth={G} />
        <rect x={20} y={-10} width={120} height={80} rx={36} fill={CAFE} stroke={LINEA} strokeWidth={G} />
        <ellipse cx={126} cy={2} rx={22} ry={16} fill={LINEA} />
        <path d="M 60 50 Q 90 62 120 46" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={-4} cy={-62} r={12} fill={CAFE} />
        <circle cx={70} cy={-62} r={12} fill={CAFE} />
        {/* lentes oscuros */}
        <path d="M -20 -44 H 112" stroke={LINEA} strokeWidth={8} strokeLinecap="round" />
        <path d="M -16 -48 H 34 V -30 Q 32 -10 10 -10 Q -14 -10 -16 -30 Z" fill={LINEA} />
        <path d="M 52 -48 H 104 V -30 Q 102 -10 78 -10 Q 54 -10 52 -30 Z" fill={LINEA} />
        <path d="M -4 -40 h 12 M 64 -40 h 12" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        {/* auricular con cable */}
        <circle cx={-56} cy={-30} r={10} fill="#C9CED6" stroke={LINEA} strokeWidth={3} />
        <path d="M -56 -20 Q -66 30 -40 80" stroke="#C9CED6" strokeWidth={4} fill="none" />
      </g>
      {/* collar con picos */}
      <path d="M 120 -270 Q 170 -230 230 -250" stroke="#E94B4B" strokeWidth={22} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** "Zzz" que suben y se desvanecen desde (x, y) mientras alguien duerme. */
export const Zzz: React.FC<{ x: number; y: number; desde?: number; hasta?: number; escala?: number }> = ({ x, y, desde = 0, hasta = Infinity, escala = 1 }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const t = frame - desde;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {[0, 1, 2].map((i) => {
        const vida = ((t + i * 16) % 48) / 48;
        return (
          <text
            key={i}
            x={vida * 70 + Math.sin(vida * 6) * 10}
            y={-vida * 160}
            fontFamily={FUENTE_TITULO}
            fontSize={44 + i * 12}
            fill="#FFFFFF"
            stroke={LINEA}
            strokeWidth={6}
            paintOrder="stroke"
            opacity={Math.min(1, (1 - vida) * 2.5) * Math.min(1, t / 6)}
          >
            Z
          </text>
        );
      })}
    </g>
  );
};

/**
 * Brazo de mamá que entra desde un lado señalando con el dedo. (x, y) = la punta del dedo; el brazo sale hacia la derecha.
 * `guante`: color de un guante de limpieza hasta el codo (qps-004: "zona restringida").
 */
export const BrazoMama: React.FC<{ x: number; y: number; escala?: number; guante?: string }> = ({ x, y, escala = 1, guante }) => {
  const mano = guante ?? "#F4C7A1";
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d="M 60 0 L 1200 60" stroke={LINEA} strokeWidth={102} strokeLinecap="round" />
      <path d="M 60 0 L 1200 60" stroke="#F4C7A1" strokeWidth={90} strokeLinecap="round" />
      {guante ? (
        <>
          <path d="M 60 0 L 250 10" stroke={guante} strokeWidth={90} strokeLinecap="round" />
          <path d="M 236 -40 Q 270 10 250 62" stroke={LINEA} strokeWidth={30} fill="none" strokeLinecap="round" />
          <path d="M 236 -40 Q 270 10 250 62" stroke={guante} strokeWidth={20} fill="none" strokeLinecap="round" />
        </>
      ) : null}
      <path d="M 300 12 L 1200 60" stroke={LINEA} strokeWidth={132} />
      <path d="M 306 12 L 1200 60" stroke="#3FB8AF" strokeWidth={120} />
      <rect x={40} y={-26} width={80} height={60} rx={26} fill={mano} stroke={LINEA} strokeWidth={G} />
      <rect x={-40} y={-20} width={100} height={26} rx={13} fill={mano} stroke={LINEA} strokeWidth={G} />
    </g>
  );
};

/** Letrero colgado del cuello con texto en varias líneas. (x, y) = centro del cartón. */
export const Letrero: React.FC<{ x: number; y: number; lineas: string[]; escala?: number; rot?: number }> = ({ x, y, lineas, escala = 1, rot = 0 }) => {
  const alto = 50 + lineas.length * 44;
  const ancho = Math.max(340, Math.max(...lineas.map((l) => l.length)) * 21 + 50);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
      <path d={`M -90 ${-alto / 2} L 0 ${-alto / 2 - 120} L 90 ${-alto / 2}`} stroke={LINEA} strokeWidth={5} fill="none" />
      <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} rx={12} fill="#FFFBEF" stroke={LINEA} strokeWidth={G} />
      {lineas.map((l, i) => (
        <text key={i} x={0} y={-alto / 2 + 58 + i * 44} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={i === 0 ? 40 : 34} fill={i === 0 ? "#E5484D" : LINEA}>
          {l}
        </text>
      ))}
    </g>
  );
};

/** Cinta de distancia entre dos postes, con su etiqueta. Piso en y = 0. */
export const CintaDistancia: React.FC<{ x0: number; x1: number; texto?: string }> = ({ x0, x1, texto = "5 M" }) => {
  const frame = useCurrentFrame();
  const panza = 18 + Math.sin(frame / 14) * 4;
  const mx = (x0 + x1) / 2;
  return (
    <g>
      {[x0, x1].map((px) => (
        <g key={px}>
          <rect x={px - 12} y={-240} width={24} height={230} rx={8} fill="#FFD93D" stroke={LINEA} strokeWidth={G} />
          <ellipse cx={px} cy={-6} rx={46} ry={14} fill="#3D4A5C" stroke={LINEA} strokeWidth={4} />
        </g>
      ))}
      <path d={`M ${x0} -220 Q ${mx} ${-220 + panza * 2} ${x1} -220`} stroke={LINEA} strokeWidth={22} fill="none" />
      <path d={`M ${x0} -220 Q ${mx} ${-220 + panza * 2} ${x1} -220`} stroke="#FF5D73" strokeWidth={14} fill="none" strokeDasharray="34 22" />
      <rect x={mx - 70} y={-220 + panza - 34} width={140} height={60} rx={14} fill="#FFFFFF" stroke={LINEA} strokeWidth={G} />
      <text x={mx} y={-220 + panza + 12} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={40} fill={LINEA}>
        {texto}
      </text>
    </g>
  );
};

/** Hámster redondito que corre. Piso en y = 0; mira a la izquierda. */
export const Hamster: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => {
  const frame = useCurrentFrame();
  const salto = -Math.abs(Math.sin(frame / 2.5)) * 14;
  return (
    <g transform={`translate(${x} ${salto}) scale(${escala})`}>
      <ellipse cx={0} cy={-70} rx={90} ry={70} fill="#F2B28C" stroke={LINEA} strokeWidth={G} />
      <ellipse cx={-20} cy={-50} rx={50} ry={36} fill="#FFF1DE" />
      <circle cx={-50} cy={-136} r={20} fill="#F2B28C" stroke={LINEA} strokeWidth={G} />
      <circle cx={30} cy={-136} r={20} fill="#F2B28C" stroke={LINEA} strokeWidth={G} />
      <circle cx={-56} cy={-88} r={9} fill={LINEA} />
      <circle cx={-6} cy={-88} r={9} fill={LINEA} />
      <ellipse cx={-34} cy={-70} rx={9} ry={6} fill="#F2A7C3" />
      <ellipse cx={-76} cy={-66} rx={14} ry={8} fill="#FFB3C1" opacity={0.8} />
    </g>
  );
};

/** Tumbona de playa. Piso en y = 0; el asiento queda a ~100 de alto. */
export const Tumbona: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => (
  <g transform={`translate(${x} 0) scale(${escala})`}>
    <path d="M -200 0 L -160 -100 M 180 0 L 140 -100 M -100 0 L -60 -100" stroke="#8A5A3C" strokeWidth={14} strokeLinecap="round" />
    <path d="M -220 -110 H 150 L 260 -330 L 230 -344 L 130 -140 H -220 Z" fill="#FF8FA3" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -160 -110 V -140 M -80 -110 V -140 M 0 -110 V -140 M 80 -110 V -140" stroke="#FFFFFF" strokeWidth={10} />
  </g>
);

/** Familia "estable" de ensueño: tres siluetas pastel sonrientes (papá, mamá, hijo). Piso en y = 0. */
export const FamiliaSueno: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => {
  const frame = useCurrentFrame();
  const gente = [
    { dx: -170, alto: 520, color: "#8EC5FF" },
    { dx: 30, alto: 480, color: "#FFB3D1" },
    { dx: 200, alto: 300, color: "#B9F0A8" },
  ];
  return (
    <g transform={`translate(${x} 0) scale(${escala})`}>
      {gente.map((p, i) => {
        const r = p.alto * 0.17;
        const dy = Math.sin(frame / 12 + i) * 4;
        return (
          <g key={i} transform={`translate(${p.dx} ${dy})`}>
            <rect x={-r * 1.1} y={-p.alto + r * 1.9} width={r * 2.2} height={p.alto - r * 1.9} rx={r} fill={p.color} stroke={LINEA} strokeWidth={G} />
            <circle cx={0} cy={-p.alto + r} r={r} fill={p.color} stroke={LINEA} strokeWidth={G} />
            <path d={`M ${-r * 0.45} ${-p.alto + r * 1.1} Q 0 ${-p.alto + r * 1.55} ${r * 0.45} ${-p.alto + r * 1.1}`} stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
            <circle cx={-r * 0.35} cy={-p.alto + r * 0.75} r={5} fill={LINEA} />
            <circle cx={r * 0.35} cy={-p.alto + r * 0.75} r={5} fill={LINEA} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- Objetos de qps-004 ----------

/** Punto de la nariz de Michi en su SVG (para la pinza). */
export const NARIZ_MICHI = [200, 252] as const;

/**
 * Nube verde de mal olor con líneas onduladas que suben. (x, y) = centro (p. ej. el pecho del personaje).
 * `intensidad` 0–3 hace crecer la nube. `parte`: "fondo" (solo la nube, va detrás del personaje),
 * "frente" (solo las líneas de olor, delante) o "todo".
 */
export const NubeOlor: React.FC<{ x: number; y: number; intensidad?: number; parte?: "fondo" | "frente" | "todo"; semilla?: string }> = ({
  x,
  y,
  intensidad = 1,
  parte = "todo",
  semilla = "no",
}) => {
  const frame = useCurrentFrame();
  if (intensidad <= 0) return null;
  const n = 11;
  return (
    <g transform={`translate(${x} ${y})`}>
      {parte !== "frente"
        ? new Array(n).fill(0).map((_, i) => {
            const a = (i / n) * Math.PI * 2 + frame / 45 + random(`${semilla}-a-${i}`);
            const r = (130 + random(`${semilla}-r-${i}`) * 110) * intensidad;
            const rr = (80 + random(`${semilla}-s-${i}`) * 60 + Math.sin(frame / 9 + i) * 10) * intensidad;
            return <circle key={i} cx={Math.cos(a) * r * 0.8} cy={Math.sin(a) * r} r={rr} fill={i % 2 ? "#A6D96A" : "#8CC152"} opacity={0.3} />;
          })
        : null}
      {parte !== "fondo" ? (
        <g transform={`scale(${0.6 + 0.4 * Math.min(2, intensidad)})`}>
          {new Array(5).fill(0).map((_, i) => {
            const vida = ((frame + i * 13 + random(`${semilla}-v-${i}`) * 40) % 54) / 54;
            const sx = -170 + i * 85;
            const sy = -40 - vida * 300;
            const d = `M ${sx} ${sy} q 26 -32 0 -64 q -26 -32 0 -64 q 26 -32 0 -64`;
            return (
              <g key={i} opacity={Math.sin(vida * Math.PI)}>
                <path d={d} stroke={LINEA} strokeWidth={18} fill="none" strokeLinecap="round" />
                <path d={d} stroke="#7BC043" strokeWidth={10} fill="none" strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

/** Mosca de caricatura con alas que aletean. `coqueta`: moño rosa y pestañas. (x, y) = centro; mira a la izquierda. */
export const Mosca: React.FC<{ x: number; y: number; escala?: number; rot?: number; coqueta?: boolean; voltear?: boolean }> = ({
  x,
  y,
  escala = 1,
  rot = 0,
  coqueta = false,
  voltear = false,
}) => {
  const frame = useCurrentFrame();
  const ala = 0.35 + Math.abs(Math.sin(frame * 1.7)) * 0.65;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${voltear ? -escala : escala} ${escala})`}>
      {[-1, 1].map((l) => (
        <ellipse key={l} cx={10 + l * 6} cy={-34} rx={22} ry={40} transform={`rotate(${l * 28} 10 -4) scale(1 ${ala})`} fill="#DDF3FF" opacity={0.85} stroke={LINEA} strokeWidth={4} />
      ))}
      <ellipse cx={18} cy={0} rx={38} ry={28} fill="#3D4A5C" stroke={LINEA} strokeWidth={G} />
      <path d="M 10 -22 Q 16 0 10 24 M 30 -20 Q 36 0 30 22" stroke="#566377" strokeWidth={5} fill="none" />
      <circle cx={-24} cy={-4} r={26} fill="#3D4A5C" stroke={LINEA} strokeWidth={G} />
      <circle cx={-36} cy={-12} r={14} fill="#E5484D" stroke={LINEA} strokeWidth={4} />
      <circle cx={-16} cy={-16} r={14} fill="#E5484D" stroke={LINEA} strokeWidth={4} />
      <circle cx={-39} cy={-16} r={4} fill="#FFFFFF" />
      <circle cx={-19} cy={-20} r={4} fill="#FFFFFF" />
      {coqueta ? (
        <>
          <path d="M -48 -26 l -8 -8 M -42 -28 l -4 -11 M -26 -32 l -2 -11 M -10 -30 l 4 -10" stroke={LINEA} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M -24 -30 L -44 -46 L -42 -20 Z M -24 -30 L -6 -48 L -2 -22 Z" fill="#FF7EB6" stroke={LINEA} strokeWidth={3.5} strokeLinejoin="round" />
          <circle cx={-24} cy={-32} r={6} fill="#FF7EB6" stroke={LINEA} strokeWidth={3.5} />
        </>
      ) : null}
      <path d="M -10 24 l -10 18 M 10 26 l -2 20 M 30 24 l 8 18" stroke={LINEA} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

/** Bacteria de caricatura (bolita verde con boca que mastica). (x, y) = centro. */
export const Bacteria: React.FC<{ x: number; y: number; escala?: number; semilla?: number; color?: string }> = ({ x, y, escala = 1, semilla = 0, color = "#8BE07A" }) => {
  const frame = useCurrentFrame();
  const n = 12;
  const puntos = new Array(n).fill(0).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 50 + random(`bac-${semilla}-${i}`) * 10 + Math.sin(frame / 5 + i * 1.3 + semilla) * 4;
    return [Math.cos(a) * r, Math.sin(a) * r * 0.85];
  });
  const d = puntos.map(([px, py], i) => `${i ? "L" : "M"} ${px.toFixed(1)} ${py.toFixed(1)}`).join(" ") + " Z";
  const boca = 6 + Math.abs(Math.sin(frame / 3 + semilla)) * 16;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d={d} fill={color} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={-30 + random(`bac-m-${semilla}-${i}`) * 60} cy={-30 + random(`bac-n-${semilla}-${i}`) * 50} r={5} fill="#5FB36B" />
      ))}
      <circle cx={-16} cy={-12} r={11} fill="#FFFFFF" stroke={LINEA} strokeWidth={3.5} />
      <circle cx={16} cy={-12} r={11} fill="#FFFFFF" stroke={LINEA} strokeWidth={3.5} />
      <circle cx={-14} cy={-10} r={5} fill={LINEA} />
      <circle cx={18} cy={-10} r={5} fill={LINEA} />
      <ellipse cx={0} cy={18} rx={18} ry={boca / 2} fill="#7A2E3A" stroke={LINEA} strokeWidth={3.5} />
      <path d="M -10 12 v 6 M 10 12 v 6" stroke="#FFFFFF" strokeWidth={4} />
    </g>
  );
};

/** Desodorante en barra con cara de enojo, patitas y un cartelito. Piso en y = 0. `caminando` mueve las patas. */
export const Desodorante: React.FC<{ x: number; y?: number; escala?: number; caminando?: boolean; cartel?: string }> = ({
  x,
  y = 0,
  escala = 1,
  caminando = false,
  cartel,
}) => {
  const frame = useCurrentFrame();
  const paso = caminando ? Math.sin(frame / 2.5) * 14 : 0;
  const rebote = caminando ? -Math.abs(Math.sin(frame / 2.5)) * 10 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d={`M -20 -40 L ${-24 + paso} 0 M 20 -40 L ${24 - paso} 0`} stroke={LINEA} strokeWidth={8} strokeLinecap="round" />
      <g transform={`translate(0 ${rebote})`}>
        <rect x={-50} y={-250} width={100} height={210} rx={22} fill="#FFFFFF" stroke={LINEA} strokeWidth={G} />
        <rect x={-50} y={-160} width={100} height={50} fill="#4FC3F7" stroke={LINEA} strokeWidth={4} />
        <rect x={-56} y={-300} width={112} height={60} rx={18} fill="#3D8BE5" stroke={LINEA} strokeWidth={G} />
        <path d="M -30 -222 L -8 -212 M 30 -222 L 8 -212" stroke={LINEA} strokeWidth={6} strokeLinecap="round" />
        <circle cx={-18} cy={-200} r={7} fill={LINEA} />
        <circle cx={18} cy={-200} r={7} fill={LINEA} />
        <path d="M -16 -178 Q 0 -190 16 -178" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        {cartel ? (
          <g transform="translate(70 -150) rotate(6)">
            <path d="M 0 0 V -120" stroke="#A86B3C" strokeWidth={12} strokeLinecap="round" />
            <rect x={-90} y={-230} width={180} height={110} rx={10} fill="#FFFBEF" stroke={LINEA} strokeWidth={G} />
            <text x={0} y={-162} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={cartel.length > 8 ? 32 : 40} fill="#E5484D">
              {cartel}
            </text>
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** Bomba de petróleo (balancín) que cabecea. (x, y) = la base (p. ej. arriba de la cabeza). */
export const BombaPetroleo: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => {
  const frame = useCurrentFrame();
  const ang = Math.sin(frame / 6) * 16;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <rect x={-130} y={-16} width={260} height={22} rx={8} fill="#5B6577" stroke={LINEA} strokeWidth={G} />
      <path d="M -50 -12 L 0 -170 L 50 -12" stroke={LINEA} strokeWidth={24} fill="none" strokeLinejoin="round" />
      <path d="M -50 -12 L 0 -170 L 50 -12" stroke="#E5484D" strokeWidth={13} fill="none" strokeLinejoin="round" />
      <path d="M -110 -12 V -110" stroke={LINEA} strokeWidth={10} />
      <g transform={`translate(0 -170) rotate(${ang})`}>
        <rect x={-150} y={-16} width={250} height={32} rx={10} fill="#FFD93D" stroke={LINEA} strokeWidth={G} />
        <path d="M -150 -40 Q -195 -20 -180 40 L -140 36 Q -150 0 -130 -16 Z" fill="#FFD93D" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
        <rect x={80} y={-34} width={60} height={68} rx={10} fill="#3D4A5C" stroke={LINEA} strokeWidth={G} />
      </g>
      <circle cx={0} cy={-170} r={12} fill="#3D4A5C" stroke={LINEA} strokeWidth={4} />
    </g>
  );
};

/** Calzones vivos con ojitos y gorrito de fiesta; dan saltitos. (x, y) = la orilla de abajo. */
export const Calzones: React.FC<{ x: number; y: number; escala?: number; semilla?: number; rot?: number }> = ({ x, y, escala = 1, semilla = 0, rot = 0 }) => {
  const frame = useCurrentFrame();
  const salto = -Math.abs(Math.sin(frame / 5 + semilla)) * 26;
  const colores = ["#F5F1E6", "#BFE3FF", "#FFD1E3"];
  return (
    <g transform={`translate(${x} ${y + salto}) rotate(${rot + Math.sin(frame / 5 + semilla) * 6}) scale(${escala})`}>
      <path d="M -90 -120 H 90 L 84 -60 Q 40 -50 18 0 H -18 Q -40 -50 -84 -60 Z" fill={colores[semilla % 3]} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <rect x={-92} y={-134} width={184} height={22} rx={8} fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
      <ellipse cx={30} cy={-42} rx={20} ry={14} fill="#E3C866" opacity={0.75} />
      <ellipse cx={-50} cy={-84} rx={12} ry={8} fill="#C9B470" opacity={0.6} />
      <circle cx={-26} cy={-88} r={13} fill="#FFFFFF" stroke={LINEA} strokeWidth={3.5} />
      <circle cx={18} cy={-88} r={13} fill="#FFFFFF" stroke={LINEA} strokeWidth={3.5} />
      <circle cx={-23} cy={-86} r={6} fill={LINEA} />
      <circle cx={21} cy={-86} r={6} fill={LINEA} />
      <path d="M -12 -66 Q -4 -58 4 -66" stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -30 -136 L -6 -200 L 18 -136 Z" fill={["#FF5D73", "#8BE07A", "#B388FF"][semilla % 3]} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={-6} cy={-202} r={9} fill="#FFD93D" stroke={LINEA} strokeWidth={3} />
    </g>
  );
};

/** Fogatita con troncos y llama que parpadea. Base en (x, y). */
export const Fogata: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => {
  const frame = useCurrentFrame();
  const k = 1 + Math.sin(frame / 2.3) * 0.08;
  const k2 = 1 + Math.sin(frame / 1.7 + 1) * 0.1;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <ellipse cx={0} cy={-60} rx={170} ry={120} fill="#FFB347" opacity={0.18 + Math.sin(frame / 3) * 0.04} />
      <g transform={`scale(1 ${k})`}>
        <path d="M -60 -10 Q -80 -90 -10 -170 Q 0 -120 30 -140 Q 90 -80 60 -10 Z" fill="#FF8C42" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      </g>
      <g transform={`scale(1 ${k2})`}>
        <path d="M -30 -12 Q -40 -60 -4 -110 Q 6 -70 22 -80 Q 46 -50 30 -12 Z" fill="#FFD93D" />
      </g>
      <rect x={-90} y={-26} width={180} height={30} rx={14} fill="#A0623A" stroke={LINEA} strokeWidth={G} transform="rotate(-10)" />
      <rect x={-90} y={-26} width={180} height={30} rx={14} fill="#8A5230" stroke={LINEA} strokeWidth={G} transform="rotate(10)" />
    </g>
  );
};

/** Hongo que brota. `crece` 0–1. Base en (x, y). */
export const Hongo: React.FC<{ x: number; y: number; escala?: number; crece?: number; color?: string }> = ({ x, y, escala = 1, crece = 1, color = "#E5484D" }) =>
  crece <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${escala * crece})`}>
      <rect x={-16} y={-60} width={32} height={60} rx={12} fill="#FFF4DE" stroke={LINEA} strokeWidth={G} />
      <path d="M -56 -50 Q -56 -112 0 -112 Q 56 -112 56 -50 Z" fill={color} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <circle cx={-24} cy={-78} r={9} fill="#FFFFFF" />
      <circle cx={16} cy={-92} r={7} fill="#FFFFFF" />
      <circle cx={30} cy={-64} r={6} fill="#FFFFFF" />
    </g>
  );

/** Barra de jabón rosa con brillo. (x, y) = centro. */
export const Jabon: React.FC<{ x: number; y: number; escala?: number; rot?: number; brillo?: number }> = ({ x, y, escala = 1, rot = 0, brillo = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    {brillo > 0 ? <circle cx={0} cy={0} r={150} fill="#FFFFFF" opacity={0.35 * brillo} /> : null}
    <rect x={-90} y={-54} width={180} height={108} rx={40} fill="#FF9EC7" stroke={LINEA} strokeWidth={G} />
    <rect x={-70} y={-38} width={140} height={58} rx={24} fill="#FFC2DC" />
    <text x={0} y={2} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={36} fill="#E0609A">
      JABÓN
    </text>
    <path d="M -64 -30 Q -50 -42 -30 -42" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" />
    {[
      [-80, -70, 18],
      [60, -76, 24],
      [96, -30, 14],
    ].map(([bx, by, r], i) => (
      <g key={i}>
        <circle cx={bx} cy={by} r={r} fill="#E8F7FF" opacity={0.8} stroke={LINEA} strokeWidth={3} />
        <circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.25} fill="#FFFFFF" />
      </g>
    ))}
  </g>
);

/** Pinza de ropa para taparse la nariz. (x, y) = la nariz. */
export const PinzaNariz: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <rect x={-70} y={-16} width={110} height={14} rx={6} fill="#E2B07A" stroke={LINEA} strokeWidth={4} />
    <rect x={-70} y={2} width={110} height={14} rx={6} fill="#E2B07A" stroke={LINEA} strokeWidth={4} />
    <circle cx={-4} cy={0} r={12} fill="#B0B8C4" stroke={LINEA} strokeWidth={4} />
  </g>
);

/** Sombrero de explorador. (x, y) = la coronilla (PUNTOS_MICHI.coronilla). */
export const SombreroExplorador: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <ellipse cx={0} cy={10} rx={150} ry={34} fill="#D9B77E" stroke={LINEA} strokeWidth={G} />
    <path d="M -96 10 Q -100 -100 0 -104 Q 100 -100 96 10 Z" fill="#E8CC94" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -96 -10 Q 0 6 96 -10 L 96 10 Q 0 24 -96 10 Z" fill="#8A6A3A" stroke={LINEA} strokeWidth={4} />
  </g>
);

/** Brocha de arqueólogo. (x, y) = la punta de las cerdas; el mango sale hacia arriba a la izquierda. */
export const Brocha: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-150} y={-12} width={110} height={24} rx={10} fill="#A86B3C" stroke={LINEA} strokeWidth={4} />
    <rect x={-46} y={-20} width={22} height={40} rx={4} fill="#B0B8C4" stroke={LINEA} strokeWidth={4} />
    <path d="M -24 -22 L 10 -26 Q 16 0 10 26 L -24 22 Z" fill="#F2D49B" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/** Placa dorada de "patrimonio" con cinta de inauguración; `corte` 0–1 corta la cinta y las puntas caen. (x, y) = centro. */
export const PlacaPatrimonio: React.FC<{ x: number; y: number; escala?: number; corte?: number; lineas?: string[] }> = ({
  x,
  y,
  escala = 1,
  corte = 0,
  lineas = ["PATRIMONIO", "DE LA HUMANIDAD"],
}) => {
  const cae = corte * corte;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <rect x={-200} y={-90} width={400} height={180} rx={24} fill="#E6B422" stroke={LINEA} strokeWidth={G} />
      <rect x={-184} y={-74} width={368} height={148} rx={16} fill="none" stroke="#FFF3B0" strokeWidth={6} />
      {lineas.map((l, i) => (
        <text key={i} x={0} y={-((lineas.length - 1) * 46) / 2 + 15 + i * 46} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={i === 0 ? 50 : 36} fill="#7A5200">
          {l}
        </text>
      ))}
      {corte < 1 ? (
        <>
          <g transform={`translate(${-cae * 60} ${cae * 260}) rotate(${-cae * 40})`} opacity={1 - corte * 0.2}>
            <path d="M -300 -10 H -6 V 22 H -300 Z" fill="#E5484D" stroke={LINEA} strokeWidth={4} />
          </g>
          <g transform={`translate(${cae * 60} ${cae * 260}) rotate(${cae * 40})`} opacity={1 - corte * 0.2}>
            <path d="M 6 -10 H 300 V 22 H 6 Z" fill="#E5484D" stroke={LINEA} strokeWidth={4} />
          </g>
          {corte === 0 ? (
            <g>
              <path d="M 0 6 L -50 -36 L -50 46 Z M 0 6 L 50 -36 L 50 46 Z" fill="#FF5D73" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
              <circle cx={0} cy={6} r={14} fill="#FF5D73" stroke={LINEA} strokeWidth={4} />
            </g>
          ) : null}
        </>
      ) : null}
    </g>
  );
};

/** Toalla a rayas (para aventarla). (x, y) = centro. */
export const Toalla: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -70 -110 Q -50 -116 70 -110 Q 80 0 70 110 Q 0 118 -70 110 Q -82 0 -70 -110 Z" fill="#4FC3F7" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -72 -70 H 72 M -76 70 H 74" stroke="#FFFFFF" strokeWidth={16} />
  </g>
);

/** Plato de comida (sopa verde dudosa). (x, y) = centro de la base. */
export const Plato: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <ellipse cx={0} cy={-18} rx={110} ry={30} fill="#FFFFFF" stroke={LINEA} strokeWidth={G} />
    <ellipse cx={0} cy={-24} rx={72} ry={16} fill="#B7D96A" />
    <circle cx={-20} cy={-28} r={7} fill="#E8F5C0" />
    <circle cx={22} cy={-22} r={5} fill="#E8F5C0" />
  </g>
);

/** Cinta amarilla de "PRECAUCIÓN" entre dos puntos. */
export const CintaPrecaucion: React.FC<{ x0: number; y0: number; x1: number; y1: number; texto?: string }> = ({ x0, y0, x1, y1, texto = "PRECAUCIÓN" }) => {
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const largo = Math.hypot(x1 - x0, y1 - y0);
  return (
    <g transform={`translate(${x0} ${y0}) rotate(${ang})`}>
      <rect x={0} y={-34} width={largo} height={68} fill="#FFD93D" stroke={LINEA} strokeWidth={4} />
      {new Array(Math.ceil(largo / 70)).fill(0).map((_, i) => (
        <path key={i} d={`M ${i * 70} -34 l 30 0 l -30 68 l -30 0 Z`} fill={LINEA} opacity={i % 4 === 1 || i % 4 === 2 ? 0 : 1} />
      ))}
      <rect x={largo / 2 - 150} y={-30} width={300} height={60} fill="#FFD93D" />
      <text x={largo / 2} y={14} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={42} fill={LINEA}>
        {texto}
      </text>
    </g>
  );
};

// ---------- Objetos de qps-005 ----------

/** Micrófono de mano con su cable. (x, y) = donde se agarra; la cabeza queda arriba. */
export const Microfono: React.FC<{ x: number; y: number; escala?: number; rot?: number; cable?: boolean }> = ({ x, y, escala = 1, rot = 0, cable = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    {cable ? <path d="M 0 60 Q 20 160 -40 240 T -20 420" stroke={LINEA} strokeWidth={6} fill="none" /> : null}
    <path d="M -16 -40 H 16 L 12 64 H -12 Z" fill="#2D3A4D" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <rect x={-20} y={-52} width={40} height={16} rx={4} fill="#8C96A6" stroke={LINEA} strokeWidth={4} />
    <circle cx={0} cy={-86} r={38} fill="#B9C2CF" stroke={LINEA} strokeWidth={G} />
    <path d="M -28 -96 H 28 M -32 -82 H 32 M -26 -68 H 26 M -10 -120 V -52 M 10 -120 V -52" stroke="#8C96A6" strokeWidth={4} />
    <circle cx={-14} cy={-104} r={7} fill="#FFFFFF" opacity={0.7} />
  </g>
);

/** Refresco de tres litros, genérico (sin marca). Base en (x, y). */
export const Refresco: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -22 -360 H 22 V -330 Q 22 -290 60 -250 Q 76 -232 76 -200 V -20 Q 76 0 56 0 H -56 Q -76 0 -76 -20 V -200 Q -76 -232 -60 -250 Q -22 -290 -22 -330 Z" fill="#FF9F43" opacity={0.92} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <rect x={-26} y={-390} width={52} height={34} rx={6} fill="#E5484D" stroke={LINEA} strokeWidth={4} />
    <rect x={-77} y={-170} width={154} height={92} fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
    <text x={0} y={-130} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill="#E5484D">
      REFRESCO
    </text>
    <text x={0} y={-94} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={32} fill={LINEA}>
      3 L
    </text>
    <path d="M -50 -230 V -190 M -50 -60 V -20" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
  </g>
);

/** Canasta de tamales envueltos en hoja, echando vapor. Base en (x, y). */
export const CanastaTamales: React.FC<{ x: number; y: number; escala?: number; cartel?: string }> = ({ x, y, escala = 1, cartel }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {[-60, 0, 60].map((dx, i) => {
        const t = ((frame + i * 14) % 42) / 42;
        return (
          <path
            key={dx}
            d={`M ${dx} ${-200 - t * 120} q 20 -30 0 -60 q -20 -30 0 -60`}
            stroke="#FFFFFF"
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
            opacity={0.7 * (1 - t)}
          />
        );
      })}
      {[-110, -40, 30, 100].map((dx, i) => (
        <g key={dx} transform={`rotate(${(i - 1.5) * 12} ${dx} -150)`}>
          <path d={`M ${dx - 34} -120 Q ${dx} -260 ${dx + 34} -120 Z`} fill={i % 2 ? "#9BC86A" : "#B5D98A"} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M ${dx} -230 V -130`} stroke="#7BA34D" strokeWidth={4} />
        </g>
      ))}
      <path d="M -190 -150 H 190 L 160 0 H -160 Z" fill="#D9A55B" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      {[-110, -40, 30, 100].map((dx) => (
        <path key={dx} d={`M ${dx} -150 L ${dx + 10} 0`} stroke="#B9843F" strokeWidth={6} />
      ))}
      <path d="M -186 -110 H 186 M -178 -70 H 178 M -170 -30 H 170" stroke="#B9843F" strokeWidth={6} />
      <path d="M -190 -150 Q 0 -360 190 -150" stroke="#B9843F" strokeWidth={16} fill="none" />
      <path d="M -190 -150 Q 0 -360 190 -150" stroke={LINEA} strokeWidth={4} fill="none" />
      {cartel ? (
        <g transform="translate(0 -60) rotate(-4)">
          <rect x={-150} y={-30} width={300} height={60} rx={8} fill="#FFFBEF" stroke={LINEA} strokeWidth={4} />
          <text x={0} y={14} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={32} fill="#E5484D">
            {cartel}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** Carrito de juguete diminuto (genérico). (x, y) = abajo al centro, sobre las llantas. */
export const CarritoJuguete: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -70 -20 Q -72 -46 -50 -48 L -30 -50 Q -16 -76 10 -76 Q 34 -76 46 -50 L 66 -46 Q 76 -42 74 -22 L 72 -14 H -68 Z" fill="#3D8BE5" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -22 -50 Q -12 -68 6 -68 V -50 Z" fill="#A9D6EE" stroke={LINEA} strokeWidth={3} />
    <path d="M 12 -68 Q 32 -66 40 -50 H 12 Z" fill="#A9D6EE" stroke={LINEA} strokeWidth={3} />
    <path d="M -60 -34 H 64" stroke="#FFD93D" strokeWidth={6} />
    {[-42, 44].map((rx) => (
      <g key={rx}>
        <circle cx={rx} cy={-12} r={15} fill="#2D3A4D" stroke={LINEA} strokeWidth={4} />
        <circle cx={rx} cy={-12} r={6} fill="#B9C2CF" />
      </g>
    ))}
  </g>
);

/** Cámara de tele antigua en tripié; la luz roja parpadea cuando `grabando`. Piso en y = 0. */
export const CamaraTV: React.FC<{ x: number; escala?: number; voltear?: boolean; grabando?: boolean }> = ({ x, escala = 1, voltear = false, grabando = true }) => {
  const frame = useCurrentFrame();
  const luz = grabando && Math.floor(frame / 15) % 2 === 0;
  return (
    <g transform={`translate(${x} 0) scale(${voltear ? -escala : escala} ${escala})`}>
      <path d="M 0 -330 L -130 0 M 0 -330 L 130 0 M 0 -330 L 0 0" stroke="#3D4A5C" strokeWidth={14} strokeLinecap="round" />
      <path d="M 0 -330 L -130 0 M 0 -330 L 130 0 M 0 -330 L 0 0" stroke={LINEA} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
      <rect x={-30} y={-370} width={60} height={50} rx={8} fill="#5A6475" stroke={LINEA} strokeWidth={G} />
      <rect x={-150} y={-540} width={250} height={170} rx={22} fill="#6E7A8C" stroke={LINEA} strokeWidth={G} />
      <rect x={-120} y={-510} width={110} height={70} rx={10} fill="#2D3A4D" stroke={LINEA} strokeWidth={4} />
      <rect x={100} y={-505} width={70} height={100} rx={8} fill="#5A6475" stroke={LINEA} strokeWidth={G} />
      <circle cx={190} cy={-455} r={50} fill="#3D4A5C" stroke={LINEA} strokeWidth={G} />
      <circle cx={190} cy={-455} r={30} fill="#7CC7F2" stroke={LINEA} strokeWidth={4} />
      <circle cx={180} cy={-465} r={9} fill="#FFFFFF" opacity={0.7} />
      <rect x={-200} y={-470} width={60} height={16} rx={8} fill="#3D4A5C" stroke={LINEA} strokeWidth={4} transform="rotate(-25 -140 -462)" />
      <circle cx={-110} cy={-560} r={16} fill={luz ? "#FF3B3B" : "#7A2A2A"} stroke={LINEA} strokeWidth={4} />
      {luz ? <circle cx={-110} cy={-560} r={34} fill="#FF3B3B" opacity={0.3} /> : null}
    </g>
  );
};

/** Marco de tele (la pantalla se dibuja aparte, detrás). (x, y) = centro de la pantalla. */
export const MarcoTele: React.FC<{ x: number; y: number; ancho: number; alto: number; precio?: string; pata?: boolean }> = ({ x, y, ancho, alto, precio, pata = true }) => {
  const b = 22;
  const x0 = x - ancho / 2;
  const y0 = y - alto / 2;
  return (
    <g>
      {pata ? (
        <>
          <rect x={x - 14} y={y + alto / 2 + b - 4} width={28} height={40} fill="#3D4A5C" stroke={LINEA} strokeWidth={4} />
          <rect x={x - 70} y={y + alto / 2 + b + 32} width={140} height={16} rx={8} fill="#3D4A5C" stroke={LINEA} strokeWidth={4} />
        </>
      ) : null}
      <path
        d={`M ${x0 - b} ${y0 - b} h ${ancho + 2 * b} v ${alto + 2 * b} h ${-(ancho + 2 * b)} Z M ${x0} ${y0} v ${alto} h ${ancho} v ${-alto} Z`}
        fill="#2D3A4D"
        fillRule="evenodd"
        stroke={LINEA}
        strokeWidth={G}
        strokeLinejoin="round"
      />
      <path d={`M ${x0} ${y0} h ${ancho * 0.35} l ${-ancho * 0.2} ${alto * 0.5} Z`} fill="#FFFFFF" opacity={0.12} />
      {precio ? (
        <g transform={`translate(${x + ancho / 2 - 20} ${y + alto / 2 + 10}) rotate(8)`}>
          <path d="M -70 -24 H 50 L 70 0 L 50 24 H -70 Z" fill="#FFD93D" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
          <text x={-6} y={11} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill="#E5484D">
            {precio}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** Pan con frijoles. */
export const PanFrijoles: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -70 0 Q -74 -44 -30 -50 H 30 Q 74 -44 70 0 Z" fill="#E2A45B" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -66 4 Q 0 -14 66 4" stroke="#5A2E1E" strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M -66 4 Q 0 -14 66 4" stroke={LINEA} strokeWidth={3} fill="none" opacity={0.5} />
    <path d="M -70 10 Q -70 40 -30 40 H 30 Q 70 40 70 10 Z" fill="#D18F47" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -30 -36 l 14 -8 M 6 -40 l 14 -6" stroke="#F4C98A" strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** Llave con llavero gigante (p. ej. "BAÑO"). (x, y) = la argolla. */
export const LlaveLlavero: React.FC<{ x: number; y: number; escala?: number; rot?: number; texto?: string }> = ({ x, y, escala = 1, rot = 0, texto = "BAÑO" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <circle cx={0} cy={0} r={22} fill="none" stroke="#B9C2CF" strokeWidth={10} />
    <circle cx={0} cy={0} r={22} fill="none" stroke={LINEA} strokeWidth={3} />
    <g transform="translate(-10 20) rotate(20)">
      <rect x={-12} y={0} width={24} height={90} rx={6} fill="#F2C84B" stroke={LINEA} strokeWidth={4} />
      <path d="M 12 60 h 16 v 10 h -16 M 12 76 h 22 v 10 h -22" fill="#F2C84B" stroke={LINEA} strokeWidth={4} />
      <circle cx={0} cy={0} r={22} fill="#F2C84B" stroke={LINEA} strokeWidth={4} />
    </g>
    <g transform="translate(40 30) rotate(-12)">
      <rect x={0} y={-10} width={210} height={120} rx={24} fill="#3FB8AF" stroke={LINEA} strokeWidth={G} />
      <text x={105} y={68} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={56} fill="#FFFFFF" stroke={LINEA} strokeWidth={2}>
        {texto}
      </text>
    </g>
  </g>
);

/** Escoba. (x, y) = donde se agarra, a `pivote` px de las cerdas. */
export const Escoba: React.FC<{ x: number; y: number; rot?: number; pivote?: number; escala?: number }> = ({ x, y, rot = 0, pivote = 250, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala}) translate(0 ${pivote})`}>
    <rect x={-8} y={-520} width={16} height={460} rx={8} fill="#E07A5F" stroke={LINEA} strokeWidth={G} />
    <path d="M -24 -70 H 24 L 70 0 H -70 Z" fill="#F2C84B" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -40 -30 L -50 0 M -14 -30 L -18 0 M 14 -30 L 18 0 M 40 -30 L 50 0" stroke="#C9A02E" strokeWidth={4} />
    <rect x={-30} y={-80} width={60} height={18} rx={6} fill="#3FB8AF" stroke={LINEA} strokeWidth={4} />
  </g>
);

/** Compu portátil abierta sobre una mesita, con barras de edición en la pantalla. Piso en y = 0. */
export const MesaCompu: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => {
  const frame = useCurrentFrame();
  const cursor = (frame * 3) % 180;
  return (
    <g transform={`translate(${x} 0) scale(${escala})`}>
      <rect x={-170} y={-300} width={340} height={26} rx={8} fill="#B07A4F" stroke={LINEA} strokeWidth={G} />
      <rect x={-150} y={-274} width={22} height={274} fill="#8A5A3C" stroke={LINEA} strokeWidth={4} />
      <rect x={128} y={-274} width={22} height={274} fill="#8A5A3C" stroke={LINEA} strokeWidth={4} />
      <path d="M -130 -300 H 130 L 110 -316 H -110 Z" fill="#8C96A6" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-110} y={-470} width={220} height={156} rx={10} fill="#3D4A5C" stroke={LINEA} strokeWidth={G} />
      <rect x={-96} y={-456} width={192} height={128} rx={4} fill="#2D3A4D" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-90 + i * 30} y={-420 + i * 30} width={90 + (i % 2) * 40} height={20} rx={4} fill={["#FF8FA3", "#7CF5FF", "#B4F08C"][i]} />
      ))}
      <rect x={-90 + cursor} y={-450} width={4} height={118} fill="#FFD93D" />
    </g>
  );
};

// ---------- Objetos de qps-009 ----------

/**
 * Camión urbano visto de lado, mirando a la derecha. (x, y) = donde tocan las llantas; mide ~1440 × 700 a escala 1.
 * `dentro`: lo que va adentro (pasajeros, chofer), en coordenadas del camión (origen abajo al centro, antes de
 * escalar); se recorta a las ventanas, así que se ve "detrás del vidrio". `avance` (px recorridos) gira las llantas.
 * `id` único por camión en pantalla (para el recorte).
 */
export const Camion: React.FC<{
  x: number;
  y?: number;
  escala?: number;
  avance?: number;
  dentro?: React.ReactNode;
  ruta?: string;
  id?: string;
}> = ({ x, y = 0, escala = 1, avance = 0, dentro, ruta = "RUTA 9", id = "camion" }) => {
  const ventanas = [-640, -420, -200, 20, 240].map((vx) => ({ x: vx, y: -590, w: 190, h: 220 }));
  const puerta = { x: 450, y: -600, w: 120, h: 250 };
  const parabrisas = { x: 600, y: -600, w: 90, h: 260 };
  const huecos = [...ventanas, puerta, parabrisas];
  const giro = (avance / (2 * Math.PI * 80)) * 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <clipPath id={`${id}-vidrios`}>
          {huecos.map((h, i) => (
            <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx={18} />
          ))}
        </clipPath>
      </defs>
      {/* carrocería */}
      <path
        d="M -720 -60 V -620 Q -720 -680 -660 -680 H 640 Q 700 -680 716 -620 L 730 -330 Q 736 -280 736 -230 V -60 Z"
        fill="#F2C84B"
        stroke={LINEA}
        strokeWidth={G}
        strokeLinejoin="round"
      />
      <rect x={-720} y={-330} width={1452} height={56} fill="#3FB8AF" />
      <rect x={-720} y={-140} width={1456} height={80} fill="#E5A93C" stroke={LINEA} strokeWidth={4} />
      {/* interior oscuro, lo de adentro y los marcos */}
      {huecos.map((h, i) => (
        <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx={18} fill="#5C6E8A" />
      ))}
      <g clipPath={`url(#${id}-vidrios)`}>{dentro}</g>
      {huecos.map((h, i) => (
        <g key={i}>
          <rect x={h.x} y={h.y} width={h.w} height={h.h} rx={18} fill="#A9D6EE" opacity={0.28} stroke={LINEA} strokeWidth={G} />
          <path d={`M ${h.x + 24} ${h.y + 30} l 40 -14 M ${h.x + 24} ${h.y + 60} l 70 -26`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
        </g>
      ))}
      {/* puerta: parte de abajo */}
      <rect x={puerta.x} y={-340} width={puerta.w} height={260} rx={10} fill="#E5A93C" stroke={LINEA} strokeWidth={G} />
      <path d={`M ${puerta.x + puerta.w / 2} -600 V -80`} stroke={LINEA} strokeWidth={4} />
      {/* letrero de ruta, faros, defensa */}
      <rect x={-420} y={-662} width={360} height={60} rx={12} fill="#2D3A4D" stroke={LINEA} strokeWidth={4} />
      <text x={-240} y={-617} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={42} fill="#FFB347">
        {ruta}
      </text>
      <rect x={700} y={-220} width={36} height={40} rx={10} fill="#FFF3B0" stroke={LINEA} strokeWidth={4} />
      <rect x={-726} y={-230} width={20} height={50} rx={8} fill="#E5484D" stroke={LINEA} strokeWidth={4} />
      {/* llantas */}
      {[-460, 470].map((rx) => (
        <g key={rx} transform={`translate(${rx} -40)`}>
          <circle r={86} fill="#2D3A4D" stroke={LINEA} strokeWidth={G} />
          <circle r={38} fill="#B9C2CF" stroke={LINEA} strokeWidth={4} />
          <g transform={`rotate(${giro})`}>
            <path d="M -30 0 H 30 M 0 -30 V 30" stroke="#8C96A6" strokeWidth={8} strokeLinecap="round" />
          </g>
        </g>
      ))}
    </g>
  );
};

/**
 * Persona genérica de relleno (pasajeros, público, gente en la calle). Pies en (x, y); mide ~520 a escala 1.
 * `brazos`: abajo, arriba (los dos) o "uno" (el derecho arriba, agarrándose). `cara`: normal, asco (ojos en X,
 * lengua) o feliz. `color` = la ropa; el pelo y la piel salen de `semilla`.
 */
export const Persona: React.FC<{
  x: number;
  y?: number;
  escala?: number;
  color?: string;
  brazos?: "abajo" | "arriba" | "uno";
  cara?: "normal" | "asco" | "feliz";
  semilla?: number;
  voltear?: boolean;
  gorra?: boolean;
}> = ({ x, y = 0, escala = 1, color = "#6C8EBF", brazos = "abajo", cara = "normal", semilla = 0, voltear = false, gorra = false }) => {
  const pieles = ["#F4C7A1", "#D9A27A", "#B57A55", "#8D5A3B", "#F1D1B5"];
  const pelos = ["#3B2A1E", "#1F1B2E", "#7A4B2A", "#C98F3E", "#5A3E2B"];
  const piel = pieles[Math.floor(random(`pers-p-${semilla}`) * pieles.length)];
  const pelo = pelos[Math.floor(random(`pers-h-${semilla}`) * pelos.length)];
  const brazo = (lado: -1 | 1, arriba: boolean) =>
    arriba ? `M ${lado * 70} -330 Q ${lado * 110} -420 ${lado * 90} -520` : `M ${lado * 70} -330 Q ${lado * 100} -250 ${lado * 86} -170`;
  const der = brazos !== "abajo";
  const izq = brazos === "arriba";
  const mano = (lado: -1 | 1, arriba: boolean) => (arriba ? { cx: lado * 90, cy: -530 } : { cx: lado * 86, cy: -160 });
  return (
    <g transform={`translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala})`}>
      {/* piernas */}
      <path d="M -30 -150 V -6 M 30 -150 V -6" stroke={LINEA} strokeWidth={42} strokeLinecap="round" />
      <path d="M -30 -150 V -6 M 30 -150 V -6" stroke="#3D4A5C" strokeWidth={32} strokeLinecap="round" />
      {/* brazos (detrás del cuerpo) */}
      {([-1, 1] as const).map((l) => {
        const arriba = l === 1 ? der : izq;
        const m = mano(l, arriba);
        return (
          <g key={l}>
            <path d={brazo(l, arriba)} stroke={LINEA} strokeWidth={40} fill="none" strokeLinecap="round" />
            <path d={brazo(l, arriba)} stroke={color} strokeWidth={30} fill="none" strokeLinecap="round" />
            <circle cx={m.cx} cy={m.cy} r={22} fill={piel} stroke={LINEA} strokeWidth={G} />
          </g>
        );
      })}
      {/* cuerpo */}
      <rect x={-86} y={-360} width={172} height={230} rx={60} fill={color} stroke={LINEA} strokeWidth={G} />
      {/* cabeza */}
      <circle cx={0} cy={-440} r={84} fill={piel} stroke={LINEA} strokeWidth={G} />
      <path d="M -84 -450 Q -80 -540 0 -530 Q 80 -540 84 -450 Q 50 -500 0 -492 Q -50 -500 -84 -450 Z" fill={pelo} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
      {gorra ? <path d="M -86 -470 Q -80 -548 0 -546 Q 80 -548 86 -470 Z M 40 -478 H 140 Q 140 -460 86 -462 Z" fill="#E5484D" stroke={LINEA} strokeWidth={4} /> : null}
      {cara === "asco" ? (
        <>
          <path d="M -44 -460 l 24 24 M -20 -460 l -24 24 M 20 -460 l 24 24 M 44 -460 l -24 24" stroke={LINEA} strokeWidth={7} strokeLinecap="round" />
          <path d="M -30 -390 Q 0 -410 30 -390" stroke={LINEA} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M 4 -398 q 10 30 22 4" fill="#FF8FA3" stroke={LINEA} strokeWidth={4} />
        </>
      ) : (
        <>
          <circle cx={-30} cy={-448} r={9} fill={LINEA} />
          <circle cx={30} cy={-448} r={9} fill={LINEA} />
          <path
            d={cara === "feliz" ? "M -30 -405 Q 0 -370 30 -405" : "M -22 -400 Q 0 -392 22 -400"}
            stroke={LINEA}
            strokeWidth={7}
            fill={cara === "feliz" ? "#FFFFFF" : "none"}
            strokeLinecap="round"
          />
        </>
      )}
    </g>
  );
};

/** Frasco de perfume con atomizador de perilla. (x, y) = base; mide ~190 de alto. `rocio` 0–1: nube rosa hacia la izquierda. */
export const Perfume: React.FC<{ x: number; y: number; escala?: number; rot?: number; rocio?: number }> = ({ x, y, escala = 1, rot = 0, rocio = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
      {rocio > 0
        ? new Array(7).fill(0).map((_, i) => (
            <circle
              key={i}
              cx={-60 - i * 34 * rocio}
              cy={-150 + Math.sin(frame / 3 + i) * 8 + (i - 3) * 6 * rocio}
              r={(10 + i * 7) * rocio}
              fill="#FF9EC7"
              opacity={0.55 - i * 0.05}
            />
          ))
        : null}
      <path d="M -70 -10 Q -80 -120 0 -124 Q 80 -120 70 -10 Q 66 0 50 0 H -50 Q -66 0 -70 -10 Z" fill="#FFB3D9" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <path d="M -40 -96 Q -50 -40 -36 -20" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
      <rect x={-24} y={-160} width={48} height={40} rx={8} fill="#F2C84B" stroke={LINEA} strokeWidth={G} />
      <rect x={-38} y={-156} width={18} height={10} rx={4} fill="#8C96A6" stroke={LINEA} strokeWidth={3} />
      <path d="M 24 -142 Q 60 -150 70 -120" stroke={LINEA} strokeWidth={6} fill="none" />
      <circle cx={84} cy={-108} r={22} fill="#E5484D" stroke={LINEA} strokeWidth={G} />
      <text x={0} y={-46} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill="#C2185B">
        ♥
      </text>
    </g>
  );
};

/** Limón verde de caricatura (entero o partido). (x, y) = centro; ~100 de ancho a escala 1. */
export const Limon: React.FC<{ x: number; y: number; escala?: number; rot?: number; partido?: boolean }> = ({ x, y, escala = 1, rot = 0, partido = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    {partido ? (
      <>
        <circle r={50} fill="#7BC043" stroke={LINEA} strokeWidth={G} />
        <circle r={40} fill="#D9F2A6" />
        {new Array(8).fill(0).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <path key={i} d={`M 0 0 L ${Math.cos(a) * 36} ${Math.sin(a) * 36}`} stroke="#F4FBE6" strokeWidth={5} />;
        })}
        <circle r={6} fill="#F4FBE6" />
      </>
    ) : (
      <>
        <path d="M -54 0 Q -54 -42 0 -42 Q 54 -42 54 0 Q 54 42 0 42 Q -54 42 -54 0 Z" fill="#7BC043" stroke={LINEA} strokeWidth={G} />
        <path d="M 52 -6 l 14 6 l -14 6 Z M -52 -6 l -14 6 l 14 6 Z" fill="#6AAE36" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={-16} cy={-18} rx={16} ry={7} fill="#B6E388" />
      </>
    )}
  </g>
);

// ---------- Objetos de qps-010 (Navidad en el comedor) ----------

/**
 * Árbol de Navidad con esferas, serie de luces que parpadea y estrella. Piso en y = 0; mide ~1000 de alto con escala 1.
 * `prendido` 0–1 controla el brillo de las luces.
 */
export const ArbolNavidad: React.FC<{ x: number; escala?: number; prendido?: number }> = ({ x, escala = 1, prendido = 1 }) => {
  const frame = useCurrentFrame();
  const pisos = [
    { y: -260, ancho: 520, alto: 300 },
    { y: -480, ancho: 420, alto: 280 },
    { y: -690, ancho: 310, alto: 260 },
  ];
  const colores = ["#E5484D", "#FFD93D", "#4FC3F7", "#B388FF", "#FF8FA3"];
  const esferas = [
    [-170, -300], [40, -330], [190, -290], [-90, -400], [120, -420],
    [-120, -540], [60, -560], [150, -520], [-40, -660], [80, -700], [-70, -760],
  ];
  return (
    <g transform={`translate(${x} 0) scale(${escala})`}>
      {/* maceta y tronco */}
      <rect x={-40} y={-250} width={80} height={130} fill="#8A5A3C" stroke={LINEA} strokeWidth={G} />
      <path d="M -130 -130 L -110 0 H 110 L 130 -130 Z" fill="#E5484D" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <rect x={-140} y={-150} width={280} height={36} rx={10} fill="#C73A3F" stroke={LINEA} strokeWidth={G} />
      {/* pisos de ramas (de abajo hacia arriba) */}
      {pisos.map((p, i) => (
        <path
          key={i}
          d={`M ${-p.ancho / 2} ${p.y} Q ${-p.ancho / 4} ${p.y + 30} 0 ${p.y + 6} Q ${p.ancho / 4} ${p.y + 30} ${p.ancho / 2} ${p.y} L 0 ${p.y - p.alto} Z`}
          fill={i % 2 ? "#4CAF62" : "#3E9E55"}
          stroke={LINEA}
          strokeWidth={G}
          strokeLinejoin="round"
        />
      ))}
      {/* serie de luces */}
      {[
        { y0: -300, y1: -380, a: 220 },
        { y0: -520, y1: -590, a: 170 },
        { y0: -720, y1: -770, a: 110 },
      ].map((s, k) => (
        <g key={k}>
          <path d={`M ${-s.a} ${s.y0} Q 0 ${s.y1 + 90} ${s.a} ${s.y1}`} stroke="#2D3A4D" strokeWidth={4} fill="none" />
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((q, i) => {
            const bx = (1 - q) * (1 - q) * -s.a + 2 * (1 - q) * q * 0 + q * q * s.a;
            const by = (1 - q) * (1 - q) * s.y0 + 2 * (1 - q) * q * (s.y1 + 90) + q * q * s.y1;
            const on = (Math.floor(frame / 10) + i + k) % 3 !== 0;
            const c = colores[(i + k * 2) % colores.length];
            return (
              <g key={q}>
                {on && prendido > 0 ? <circle cx={bx} cy={by + 10} r={22} fill={c} opacity={0.35 * prendido} /> : null}
                <ellipse cx={bx} cy={by + 10} rx={9} ry={13} fill={c} opacity={on ? 0.5 + 0.5 * prendido : 0.5} stroke={LINEA} strokeWidth={3} />
              </g>
            );
          })}
        </g>
      ))}
      {/* esferas */}
      {esferas.map(([ex, ey], i) => (
        <g key={i}>
          <circle cx={ex} cy={ey} r={22} fill={colores[i % colores.length]} stroke={LINEA} strokeWidth={4} />
          <circle cx={ex - 7} cy={ey - 7} r={6} fill="#FFFFFF" opacity={0.7} />
        </g>
      ))}
      {/* estrella */}
      <g transform={`translate(0 -960) rotate(${Math.sin(frame / 20) * 4})`}>
        <circle cx={0} cy={0} r={70} fill="#FFF3B0" opacity={0.3 + 0.2 * Math.abs(Math.sin(frame / 12))} />
        <path
          d="M 0 -56 L 15 -18 L 55 -16 L 24 9 L 35 48 L 0 25 L -35 48 L -24 9 L -55 -16 L -15 -18 Z"
          fill="#FFD93D"
          stroke={LINEA}
          strokeWidth={G}
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
};

/** Regalo con listón y moño. (x, y) = base al centro; mide ~200 × 230 con escala 1. `abierto` 0–1 levanta la tapa. */
export const Regalo: React.FC<{ x: number; y: number; escala?: number; color?: string; liston?: string; rot?: number; abierto?: number }> = ({
  x,
  y,
  escala = 1,
  color = "#E5484D",
  liston = "#FFD93D",
  rot = 0,
  abierto = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-100} y={-160} width={200} height={160} rx={10} fill={color} stroke={LINEA} strokeWidth={G} />
    <rect x={-18} y={-160} width={36} height={160} fill={liston} stroke={LINEA} strokeWidth={4} />
    <g transform={`translate(${abierto * 40} ${-abierto * 140}) rotate(${abierto * 25})`}>
      <rect x={-112} y={-196} width={224} height={44} rx={10} fill={color} stroke={LINEA} strokeWidth={G} />
      <rect x={-18} y={-196} width={36} height={44} fill={liston} stroke={LINEA} strokeWidth={4} />
      <path d="M 0 -196 C -70 -260 -110 -200 -60 -190 Z" fill={liston} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 0 -196 C 70 -260 110 -200 60 -190 Z" fill={liston} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={0} cy={-198} r={16} fill={liston} stroke={LINEA} strokeWidth={4} />
    </g>
  </g>
);

/**
 * Mesa del comedor con mantel largo hasta el piso (tapa las piernas de quien esté detrás: parecen sentados a la mesa).
 * Va DESPUÉS de los actores. Piso en y = 0; la cubierta queda en y = −`alto` (300 por defecto).
 */
export const MesaComedor: React.FC<{ x: number; ancho?: number; alto?: number; mantel?: string; orilla?: string }> = ({
  x,
  ancho = 1400,
  alto = 300,
  mantel = "#E5484D",
  orilla = "#FFFFFF",
}) => (
  <g>
    <rect x={x - ancho / 2} y={-alto - 24} width={ancho} height={40} rx={12} fill="#9A6440" stroke={LINEA} strokeWidth={G} />
    <path
      d={`M ${x - ancho / 2 - 20} ${-alto} H ${x + ancho / 2 + 20} L ${x + ancho / 2 + 40} -10 H ${x - ancho / 2 - 40} Z`}
      fill={mantel}
      stroke={LINEA}
      strokeWidth={G}
      strokeLinejoin="round"
    />
    {/* grecas del mantel */}
    <path d={`M ${x - ancho / 2 - 30} ${-alto + 60} H ${x + ancho / 2 + 30}`} stroke={orilla} strokeWidth={14} strokeDasharray="40 24" />
    <path d={`M ${x - ancho / 2 - 38} -40 H ${x + ancho / 2 + 38}`} stroke={orilla} strokeWidth={10} />
    {repetir(x - ancho / 2, x + ancho / 2, 160).map((px) => (
      <path key={px} d={`M ${px} ${-alto + 120} l 18 30 l -18 30 l -18 -30 Z`} fill={orilla} opacity={0.8} />
    ))}
  </g>
);

const repetir = (desde: number, hasta: number, paso: number): number[] => {
  const xs: number[] = [];
  for (let v = desde; v <= hasta; v += paso) xs.push(v);
  return xs;
};

// ---------- qps-011: el Fiesta de Santa y lo que lleva ----------

/**
 * Hatchback chico de 3 puertas visto de lado (el Ford Fiesta de qps-011, SIN logo de la marca). Mira a la derecha;
 * (x, y) = el piso al centro; ~980 de largo con escala 1. Se dibuja en dos partes para meter gente adentro:
 * `parte="atras"` (interior y asientos) ANTES de los actores y `parte="frente"` (carrocería con ventanas) DESPUÉS.
 * Conductor: actor con los pies en x ≈ +10, y ≈ −20 (Tito 580). Asiento de atrás: x ≈ −290 (Michi 470, y ≈ −130).
 *  - ruedas: giro de las llantas en grados · cofre / cajuela: 0 cerrado → 1 abierto
 *  - danos: 0 nuevo · 1 rayones y parche de pintura · 2 + abolladuras, óxido y faro roto · 3 + defensa colgando
 *  - sinPuerta, sinRueda (la delantera), sinDefensa (la de adelante en el piso)
 */
export const Fiesta: React.FC<{
  x: number;
  y?: number;
  escala?: number;
  voltear?: boolean;
  rot?: number;
  parte: "atras" | "frente";
  color?: string;
  ruedas?: number;
  cofre?: number;
  cajuela?: number;
  danos?: number;
  sinPuerta?: boolean;
  sinRueda?: boolean;
  sinDefensa?: boolean;
  faros?: boolean;
}> = ({
  x,
  y = 0,
  escala = 1,
  voltear = false,
  rot = 0,
  parte,
  color = "#E5484D",
  ruedas = 0,
  cofre = 0,
  cajuela = 0,
  danos = 0,
  sinPuerta = false,
  sinRueda = false,
  sinDefensa = false,
  faros = false,
}) => {
  const transform = `translate(${x} ${y}) rotate(${rot}) scale(${voltear ? -escala : escala} ${escala})`;
  const VENT_ATRAS = "M -400 -350 L -386 -496 Q -380 -528 -350 -528 L -175 -528 L -175 -350 Z";
  const VENT_PUERTA = "M -140 -350 L -140 -528 L 30 -528 Q 70 -526 92 -502 L 214 -350 Z";
  const CABINA = "M -446 -336 L -420 -508 Q -404 -566 -340 -566 L 40 -566 Q 86 -564 116 -532 L 262 -336 Z";
  const CUERPO = "M -482 -84 Q -492 -326 -440 -342 L 262 -342 L 422 -312 Q 486 -300 490 -232 L 486 -102 Q 482 -72 452 -72 L -456 -72 Q -482 -72 -482 -84 Z";
  if (parte === "atras") {
    return (
      <g transform={transform}>
        <path d={CABINA} fill="#3A3550" />
        <path d="M -168 -340 Q -176 -470 -140 -478 Q -110 -480 -112 -340 Z" fill="#6A5A86" />
        <path d="M -470 -340 Q -476 -460 -440 -470 Q -410 -472 -412 -340 Z" fill="#6A5A86" />
        {cajuela > 0 ? <path d="M -480 -90 L -440 -342 L -300 -342 L -300 -90 Z" fill="#2A2640" /> : null}
      </g>
    );
  }
  const rueda = (rx: number) => (
    <g key={rx}>
      <circle cx={rx} cy={-88} r={108} fill="#2A2233" />
      <circle cx={rx} cy={-88} r={88} fill="#2D3A4D" stroke={LINEA} strokeWidth={G} />
      <circle cx={rx} cy={-88} r={44} fill="#C9CED6" stroke={LINEA} strokeWidth={4} />
      <g transform={`rotate(${ruedas} ${rx} -88)`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <rect key={a} x={rx - 5} y={-128} width={10} height={36} rx={4} fill="#8C96A6" transform={`rotate(${a} ${rx} -88)`} />
        ))}
      </g>
      <circle cx={rx} cy={-88} r={12} fill="#5A6478" />
    </g>
  );
  return (
    <g transform={transform}>
      {/* cabina con las ventanas huecas (se ve quien va adentro) */}
      <path d={`${CABINA} ${VENT_ATRAS} ${VENT_PUERTA}`} fill={color} fillRule="evenodd" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <path d={VENT_ATRAS} fill="#BFE7FB" opacity={0.22} stroke={LINEA} strokeWidth={4} />
      <path d={VENT_PUERTA} fill="#BFE7FB" opacity={0.22} stroke={LINEA} strokeWidth={4} />
      <path d="M -120 -380 l 50 -60 M -80 -370 l 30 -36 M -360 -380 l 40 -50" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.45} />
      {/* carrocería */}
      <path d={CUERPO} fill={color} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      <path d="M -470 -250 H 470" stroke="#FFFFFF" strokeWidth={8} opacity={0.25} />
      {sinPuerta ? (
        <path d="M -150 -340 H 236 L 236 -150 Q 236 -110 196 -110 H -150 Z" fill="#3A3550" stroke={LINEA} strokeWidth={4} />
      ) : (
        <>
          <path d="M -150 -340 V -110 H 236 V -330" stroke={LINEA} strokeWidth={4} fill="none" />
          <rect x={-120} y={-300} width={50} height={14} rx={7} fill="#8C96A6" stroke={LINEA} strokeWidth={3} />
        </>
      )}
      {/* faros, calavera y defensas */}
      <path d="M 438 -296 Q 476 -290 484 -258 L 444 -256 Z" fill={danos >= 2 ? "#DDE3EA" : "#FFE66D"} stroke={LINEA} strokeWidth={4} />
      {danos >= 2 ? <path d="M 450 -290 l 14 16 l -6 10 l 16 6" stroke={LINEA} strokeWidth={3} fill="none" /> : null}
      {faros ? <path d="M 486 -276 L 900 -360 L 900 -160 Z" fill="#FFF3B0" opacity={0.35} /> : null}
      <rect x={-492} y={-318} width={26} height={60} rx={8} fill="#C8202E" stroke={LINEA} strokeWidth={4} />
      <rect x={-500} y={-130} width={70} height={40} rx={14} fill="#5A6478" stroke={LINEA} strokeWidth={4} />
      {sinDefensa ? null : danos >= 3 ? (
        <rect x={420} y={-120} width={84} height={40} rx={14} fill="#5A6478" stroke={LINEA} strokeWidth={4} transform="rotate(18 420 -100)" />
      ) : (
        <rect x={430} y={-132} width={70} height={40} rx={14} fill="#5A6478" stroke={LINEA} strokeWidth={4} />
      )}
      {/* daños: rayones, parches de pintura, abolladuras y óxido */}
      {danos >= 1 ? (
        <g>
          <path d="M -60 -280 l 120 -14 M -40 -260 l 90 -10 M 280 -270 l 90 8" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
          <path d="M 60 -220 Q 110 -250 160 -214 Q 150 -170 90 -176 Q 50 -184 60 -220 Z" fill="#B8BEC8" />
        </g>
      ) : null}
      {danos >= 2 ? (
        <g>
          <path d="M -400 -230 Q -370 -200 -330 -224 Q -350 -180 -400 -190 Z" fill="#000" opacity={0.18} />
          <circle cx={-260} cy={-150} r={20} fill="#B8692E" />
          <circle cx={-236} cy={-138} r={11} fill="#9A5424" />
          <circle cx={340} cy={-160} r={16} fill="#B8692E" />
          <path d="M 300 -330 Q 330 -300 300 -280" stroke={LINEA} strokeWidth={4} fill="none" />
        </g>
      ) : null}
      {/* cofre y motor */}
      {cofre > 0 ? (
        <g>
          <rect x={286} y={-330} width={170} height={84} rx={12} fill="#7E8796" stroke={LINEA} strokeWidth={4} />
          <rect x={306} y={-352} width={60} height={30} rx={8} fill="#4A5262" stroke={LINEA} strokeWidth={3} />
          <circle cx={410} cy={-336} r={18} fill="#4A5262" stroke={LINEA} strokeWidth={3} />
          <g transform={`rotate(${-cofre * 62} 262 -342)`}>
            <path d="M 262 -342 L 422 -314 Q 470 -306 480 -290 L 262 -322 Z" fill={color} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
          </g>
        </g>
      ) : null}
      {/* cajuela (la puerta de atrás sube) */}
      {cajuela > 0 ? (
        <g transform={`rotate(${cajuela * 96} -400 -560)`}>
          <path d="M -446 -336 L -420 -508 Q -410 -552 -390 -560 L -370 -560 L -400 -336 Z" fill={color} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ) : null}
      {sinRueda ? null : rueda(300)}
      {rueda(-300)}
    </g>
  );
};

/** Bicicleta de lado. (x, y) = piso al centro; ~420 de largo. */
export const Bicicleta: React.FC<{ x: number; y: number; escala?: number; rot?: number; color?: string }> = ({ x, y, escala = 1, rot = 0, color = "#4FC3F7" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    {[-140, 140].map((rx) => (
      <g key={rx}>
        <circle cx={rx} cy={-80} r={76} fill="none" stroke={LINEA} strokeWidth={14} />
        <circle cx={rx} cy={-80} r={76} fill="none" stroke="#5A6478" strokeWidth={8} />
        <path d={`M ${rx - 70} -80 H ${rx + 70} M ${rx} -150 V -10`} stroke="#B9C2CF" strokeWidth={3} />
      </g>
    ))}
    <path d="M -140 -80 L -20 -80 L 80 -200 L -60 -200 Z M -20 -80 L -76 -230 M 80 -200 L 140 -80 M 80 -200 L 70 -250" stroke={LINEA} strokeWidth={18} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M -140 -80 L -20 -80 L 80 -200 L -60 -200 Z M -20 -80 L -76 -230 M 80 -200 L 140 -80 M 80 -200 L 70 -250" stroke={color} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M -110 -238 H -40" stroke={LINEA} strokeWidth={16} strokeLinecap="round" />
    <path d="M 40 -256 H 100" stroke={LINEA} strokeWidth={12} strokeLinecap="round" />
    <circle cx={-20} cy={-80} r={16} fill="#8C96A6" stroke={LINEA} strokeWidth={4} />
  </g>
);

/** Licuadora. (x, y) = base al centro; ~300 de alto. */
export const Licuadora: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -80 0 L -70 -100 H 70 L 80 0 Z" fill="#E9EEF5" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <circle cx={-30} cy={-50} r={12} fill="#E5484D" stroke={LINEA} strokeWidth={3} />
    <circle cx={10} cy={-50} r={12} fill="#8BE07A" stroke={LINEA} strokeWidth={3} />
    <path d="M -60 -100 L -76 -280 H 76 L 60 -100 Z" fill="#BFE7FB" opacity={0.85} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -50 -130 L -60 -250" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    <rect x={-84} y={-306} width={168} height={30} rx={10} fill="#5A6478" stroke={LINEA} strokeWidth={G} />
  </g>
);

/** Dentadura postiza que castañetea (`abre` 0–1). (x, y) = centro; ~150 de ancho. */
export const Dentadura: React.FC<{ x: number; y: number; escala?: number; rot?: number; abre?: number }> = ({ x, y, escala = 1, rot = 0, abre = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <g transform={`translate(0 ${-abre * 26})`}>
      <path d="M -76 0 Q -80 -56 0 -60 Q 80 -56 76 0 Z" fill="#FF8FA3" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      {[-54, -27, 0, 27, 54].map((dx) => (
        <rect key={dx} x={dx - 12} y={-22} width={24} height={26} rx={6} fill="#FFFFFF" stroke={LINEA} strokeWidth={3} />
      ))}
    </g>
    <g transform={`translate(0 ${abre * 10})`}>
      <path d="M -76 8 Q -80 62 0 66 Q 80 62 76 8 Z" fill="#FF8FA3" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
      {[-54, -27, 0, 27, 54].map((dx) => (
        <rect key={dx} x={dx - 12} y={4} width={24} height={24} rx={6} fill="#FFFFFF" stroke={LINEA} strokeWidth={3} />
      ))}
    </g>
  </g>
);

/** Amortiguador con su resorte. (x, y) = centro; ~240 de largo. */
export const Amortiguador: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-22} y={-120} width={44} height={240} rx={12} fill="#7E8796" stroke={LINEA} strokeWidth={G} />
    <path d="M -46 -90 L 46 -70 L -46 -50 L 46 -30 L -46 -10 L 46 10 L -46 30 L 46 50 L -46 70 L 46 90" stroke={LINEA} strokeWidth={16} fill="none" strokeLinejoin="round" />
    <path d="M -46 -90 L 46 -70 L -46 -50 L 46 -30 L -46 -10 L 46 10 L -46 30 L 46 50 L -46 70 L 46 90" stroke="#F2C84B" strokeWidth={9} fill="none" strokeLinejoin="round" />
    <circle cx={0} cy={-120} r={20} fill="#5A6478" stroke={LINEA} strokeWidth={4} />
    <circle cx={0} cy={120} r={20} fill="#5A6478" stroke={LINEA} strokeWidth={4} />
  </g>
);

/** Vaso de leche (`nivel` 0–1). (x, y) = base al centro; ~160 de alto. */
export const VasoLeche: React.FC<{ x: number; y: number; escala?: number; rot?: number; nivel?: number }> = ({ x, y, escala = 1, rot = 0, nivel = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    {nivel > 0 ? <path d={`M ${-48 + 6 * (1 - nivel)} ${-150 * nivel} H ${48 - 6 * (1 - nivel)} L 44 -4 H -44 Z`} fill="#FFFFFF" /> : null}
    <path d="M -54 -160 H 54 L 46 0 H -46 Z" fill="#BFE7FB" opacity={0.35} stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -36 -130 V -30" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
  </g>
);

/** Galleta con chispas. (x, y) = centro. */
export const Galleta: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <circle cx={0} cy={0} r={46} fill="#E0A35A" stroke={LINEA} strokeWidth={G} />
    {[[-18, -14], [14, -20], [20, 12], [-12, 18], [0, 0]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={7} fill="#5A3A22" />
    ))}
  </g>
);

/** Llave inglesa. (x, y) = mango; mide ~260. */
export const LlaveInglesa: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-18} y={-200} width={36} height={220} rx={16} fill="#9AA3B2" stroke={LINEA} strokeWidth={G} />
    <path d="M -50 -200 Q -60 -270 -20 -280 L -20 -240 H 20 L 20 -280 Q 60 -270 50 -200 Z" fill="#9AA3B2" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <rect x={-10} y={-120} width={20} height={70} rx={8} fill="#7E8796" />
  </g>
);

/** Costal de regalos de Santa. (x, y) = piso al centro; ~380 de alto. */
export const Costal: React.FC<{ x: number; y?: number; escala?: number; rot?: number }> = ({ x, y = 0, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-70} y={-400} width={60} height={70} rx={8} fill="#4FC3F7" stroke={LINEA} strokeWidth={4} transform="rotate(-14 -40 -365)" />
    <circle cx={40} cy={-380} r={36} fill="#FF8FA3" stroke={LINEA} strokeWidth={4} />
    <path d="M -150 -20 Q -190 -250 -60 -330 L 60 -330 Q 190 -250 150 -20 Q 0 20 -150 -20 Z" fill="#B5713F" stroke={LINEA} strokeWidth={G} strokeLinejoin="round" />
    <path d="M -70 -326 Q 0 -300 70 -326" stroke="#E5484D" strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M -60 -200 l 30 40 M 40 -150 l 40 -20 M -100 -100 l 30 10" stroke="#9A5B30" strokeWidth={6} strokeLinecap="round" />
  </g>
);
