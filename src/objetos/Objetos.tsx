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

/** Brazo de mamá que entra desde un lado señalando con el dedo. (x, y) = la punta del dedo; el brazo sale hacia la derecha. */
export const BrazoMama: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M 60 0 L 1200 60" stroke={LINEA} strokeWidth={102} strokeLinecap="round" />
    <path d="M 60 0 L 1200 60" stroke="#F4C7A1" strokeWidth={90} strokeLinecap="round" />
    <path d="M 300 12 L 1200 60" stroke={LINEA} strokeWidth={132} />
    <path d="M 306 12 L 1200 60" stroke="#3FB8AF" strokeWidth={120} />
    <rect x={40} y={-26} width={80} height={60} rx={26} fill="#F4C7A1" stroke={LINEA} strokeWidth={G} />
    <rect x={-40} y={-20} width={100} height={26} rx={13} fill="#F4C7A1" stroke={LINEA} strokeWidth={G} />
  </g>
);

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
