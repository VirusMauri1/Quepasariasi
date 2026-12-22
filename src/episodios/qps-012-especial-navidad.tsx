import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-012-especial-navidad/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { Sfx } from "../componentes/Sfx";
import { Corazones, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho } from "../componentes/texto/Textos";
import { Destello, LineasAccion, Onomatopeya, Particulas, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import {
  ArbolNavidad,
  CanastaTamales,
  Celular,
  enCuerpo,
  Fiesta,
  Galleta,
  Jabon,
  MesaComedor,
  NubeOlor,
  Persona,
  Plato,
  PUNTOS_TITO,
  Regalo,
  Sudor,
  Toalla,
  VasoLeche,
  Zzz,
} from "../objetos/Objetos";

/*
 * qps-012-especial-navidad — ¿Qué pasaría si…? Nada, es Navidad
 * Especial que rompe el formato: Tito empieza su pregunta y Bit desconecta la máquina ("Nada, bro"). Después el trío
 * da consejos para sobrevivir la Navidad en familia. Guiños: la novia (qps-010) y el Fiesta destrozado de Santa
 * (qps-011) que pasa por la ventana del comedor.
 * Tito y Bit llevan gorrito navideño dibujado encima (<Gorro>); Michi usa su disfraz de duende en el remate.
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);
const acelera = Easing.bezier(0.5, 0, 0.9, 0.5);
const tramo = (frame: number, desde: number, dur: number) => clamp01((frame - desde) / dur);
const arco = (q: number, alto: number) => -Math.sin(q * Math.PI) * alto;

const TITO = 580;
const MICHI = 470;
const BIT = 560;

type Cuerpo = { x: number; y?: number; altura: number; voltear?: boolean };

// ---------- Piezas del episodio ----------

/** Gorrito navideño encima de la cabeza de Tito o de Bit (mismo sistema 400×600 del personaje). Va en un <Dibujo>. */
const Gorro: React.FC<{ actor: Cuerpo; quien: "tito" | "bit"; escala?: number }> = ({ actor, quien, escala = 1 }) => {
  const frame = useCurrentFrame();
  if (escala <= 0) return null;
  const k = actor.altura / 600;
  const ox = actor.x - 200 * k;
  const oy = (actor.y ?? 0) - actor.altura * (582 / 600);
  const espejo = actor.voltear ? `translate(${actor.x} 0) scale(-1 1) translate(${-actor.x} 0)` : "";
  const balanceo = Math.sin(frame / 14) * 4;
  const g = quien === "tito" ? { y: 82, x0: 114, x1: 286 } : { y: 72, x0: 86, x1: 314 };
  const centro = (g.x0 + g.x1) / 2;
  return (
    <g transform={`${espejo} translate(${ox} ${oy}) scale(${k}) translate(${centro} ${g.y + 18}) scale(${escala}) translate(${-centro} ${-g.y - 18})`}>
      <g transform={`rotate(${balanceo} ${g.x1 - 20} ${g.y - 20})`}>
        <path
          d={`M ${g.x0 + 14} ${g.y + 16} Q ${g.x0 + 26} ${g.y - 66} ${centro + 22} ${g.y - 86} Q ${g.x1 + 14} ${g.y - 100} ${g.x1 + 48} ${g.y - 24} Q ${g.x1 + 18} ${g.y - 40} ${g.x1 - 10} ${g.y - 20} L ${g.x1 - 14} ${g.y + 16} Z`}
          fill="#E5484D"
          stroke={TINTA}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <circle cx={g.x1 + 50} cy={g.y - 18} r={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
      </g>
      <rect x={g.x0} y={g.y} width={g.x1 - g.x0} height={36} rx={18} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
    </g>
  );
};

/** La máquina de "¿qué pasaría si?" de Tito, con palanca. (x) = centro, piso en y = 0. Va en un <Dibujo>. */
const Maquina: React.FC<{ x: number; encendida: boolean; palanca: number }> = ({ x, encendida, palanca }) => {
  const frame = useCurrentFrame();
  const colores = ["#FF5D73", "#FFD93D", "#7CF5FF", "#8BE07A"];
  return (
    <g>
      {/* palanca (gira de 0 = arriba a 1 = abajo) */}
      <g transform={`rotate(${-30 + palanca * 70} ${x + 210} -420)`}>
        <rect x={x + 200} y={-640} width={22} height={230} rx={10} fill="#9AA3B2" stroke={TINTA} strokeWidth={5} />
        <circle cx={x + 211} cy={-650} r={36} fill="#E5484D" stroke={TINTA} strokeWidth={5} />
      </g>
      <rect x={x - 220} y={-720} width={420} height={720} rx={30} fill="#5C6B8A" stroke={TINTA} strokeWidth={6} />
      <rect x={x - 180} y={-680} width={340} height={200} rx={18} fill={encendida ? "#1F2A44" : "#2A2F3A"} stroke={TINTA} strokeWidth={5} />
      <text x={x - 10} y={-560} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={86} fill={encendida ? "#7CF5FF" : "#4A5160"}>
        ¿QPS?
      </text>
      <text x={x - 10} y={-505} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={34} fill={encendida ? "#FFD93D" : "#4A5160"}>
        3000
      </text>
      {[0, 1, 2, 3].map((i) => {
        const on = encendida && (Math.floor(frame / 6) + i) % 3 !== 0;
        return <circle key={i} cx={x - 140 + i * 90} cy={-400} r={26} fill={on ? colores[i] : "#3A4050"} stroke={TINTA} strokeWidth={4} />;
      })}
      {[0, 1].map((i) => (
        <g key={i} transform={`rotate(${encendida ? Math.sin(frame / 5 + i * 2) * 50 : -60} ${x - 90 + i * 170} -250)`}>
          <circle cx={x - 90 + i * 170} cy={-250} r={58} fill="#EEF2F8" stroke={TINTA} strokeWidth={5} />
          <path d={`M ${x - 90 + i * 170} -250 V -296`} stroke="#E5484D" strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      <rect x={x - 180} y={-140} width={340} height={70} rx={14} fill="#46526D" />
      {encendida ? <circle cx={x - 10} cy={-760} r={30 + Math.sin(frame / 3) * 6} fill="#7CF5FF" opacity={0.35} /> : null}
    </g>
  );
};

/** Cable de la máquina al enchufe; el enchufe sale volando de (x0, 0) hasta (x1, y1) con `q` 0–1. Va en un <Dibujo>. */
const Cable: React.FC<{ desdeX: number; x0: number; x1: number; y1: number; q: number }> = ({ desdeX, x0, x1, y1, q }) => {
  const px = x0 + (x1 - x0) * q;
  const py = -16 + (y1 + 16) * q + arco(q, 160);
  return (
    <g>
      <rect x={x0 - 30} y={-60} width={60} height={60} rx={10} fill="#EEF2F8" stroke={TINTA} strokeWidth={4} />
      <circle cx={x0 - 10} cy={-30} r={5} fill={TINTA} />
      <circle cx={x0 + 10} cy={-30} r={5} fill={TINTA} />
      <path d={`M ${desdeX} -20 Q ${(desdeX + px) / 2} ${q > 0 ? 40 : 10} ${px - 30} ${py}`} stroke={TINTA} strokeWidth={12} fill="none" strokeLinecap="round" />
      <g transform={`translate(${px} ${py}) rotate(${q * 200})`}>
        <rect x={-34} y={-24} width={60} height={48} rx={10} fill="#FFD93D" stroke={TINTA} strokeWidth={4} />
        <path d="M 26 -12 H 44 M 26 12 H 44" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Pantalla negra de "se fue la luz". */
const Apagon: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const sale = clamp01((frame - hasta + 5) / 5);
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundColor: `rgba(12, 10, 28, ${0.82 * (1 - sale)})` }} />;
};

/** Suéter navideño nuevo (rojo con grecas y un pino). (x, y) = centro. Va en un <Dibujo>. */
const Sueter: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -70 -90 L -150 -50 L -180 60 L -130 76 L -110 0 L -100 100 H 100 L 110 0 L 130 76 L 180 60 L 150 -50 L 70 -90 Q 0 -60 -70 -90 Z" fill="#E5484D" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -100 -10 l 20 -16 l 20 16 l 20 -16 l 20 16 l 20 -16 l 20 16 l 20 -16 l 20 16 l 20 -16 l 20 16" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinejoin="round" />
    <path d="M 0 20 L -34 76 H 34 Z" fill="#5FB36B" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={0} cy={14} r={8} fill="#FFD93D" />
    <rect x={-104} y={86} width={208} height={20} rx={8} fill="#B83A3E" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Par de calcetines cafés (el regalo de la tía). (x, y) = centro. Va en un <Dibujo>. */
const Calcetines: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 46} 0) rotate(${s * 10})`}>
        <path d="M -34 -110 H 34 V 40 Q 34 60 70 66 Q 100 74 96 100 Q 90 124 50 120 H -10 Q -34 118 -34 90 Z" fill="#8A5A3C" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-38} y={-124} width={76} height={34} rx={8} fill="#6B4430" stroke={TINTA} strokeWidth={5} />
        <path d="M -34 -40 H 34 M -34 -10 H 34" stroke="#A9744F" strokeWidth={8} />
      </g>
    ))}
  </g>
);

/** Globo de diálogo en el mundo, con la cola hacia abajo a la derecha o izquierda. (x, y) = punta de la cola. */
const Globo: React.FC<{ x: number; y: number; texto: string; q: number; lado?: 1 | -1 }> = ({ x, y, texto, q, lado = -1 }) => {
  if (q <= 0) return null;
  const ancho = texto.length * 46 + 90;
  const alto = 150;
  const cx = x + lado * 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${q}) translate(${-x} ${-y})`}>
      <path d={`M ${x} ${y} L ${x + lado * 40} ${y - 80} L ${x + lado * 120} ${y - 80} Z`} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={cx - ancho / 2} y={y - 80 - alto} width={ancho} height={alto} rx={60} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
      <rect x={x + lado * 30 - (lado < 0 ? 100 : 0)} y={y - 92} width={100} height={20} fill="#FFFFFF" />
      <text x={cx} y={y - 80 - alto / 2 + 30} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={84} fill="#E5484D">
        {texto}
      </text>
    </g>
  );
};

/** Tía (persona de relleno) con suéter navideño, chongo y chapitas. */
const Tia: React.FC<{ x: number; brazos?: "abajo" | "arriba" | "uno"; cara?: "normal" | "asco" | "feliz"; voltear?: boolean }> = ({ x, brazos = "abajo", cara = "feliz", voltear = false }) => {
  const escala = 1.05;
  const local = `translate(${x} 0) scale(${voltear ? -escala : escala} ${escala})`;
  return (
    <g>
      <g transform={local}>
        <circle cx={0} cy={-548} r={46} fill="#7A4B2A" stroke={TINTA} strokeWidth={4} />
      </g>
      <Persona x={x} escala={escala} color="#2F8F5B" brazos={brazos} cara={cara} semilla={118} voltear={voltear} />
      <g transform={local}>
        <path d="M -84 -300 l 21 -18 l 21 18 l 21 -18 l 21 18 l 21 -18 l 21 18 l 21 -18 l 21 18" stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinejoin="round" />
        <path d="M 0 -270 L -26 -226 H 26 Z" fill="#E5484D" stroke={TINTA} strokeWidth={3} />
        <circle cx={-48} cy={-418} r={13} fill="#FF8FA3" opacity={0.6} />
        <circle cx={48} cy={-418} r={13} fill="#FF8FA3" opacity={0.6} />
        <circle cx={-78} cy={-430} r={9} fill="#FFD93D" stroke={TINTA} strokeWidth={3} />
        <circle cx={78} cy={-430} r={9} fill="#FFD93D" stroke={TINTA} strokeWidth={3} />
      </g>
    </g>
  );
};

/** Mano de la tía en el mundo (`lado` 1 = la que levanta con brazos "uno"). */
const manoTia = (x: number, voltear: boolean, arriba: boolean) => {
  const e = 1.05;
  const s = voltear ? -1 : 1;
  return { x: x + s * (arriba ? 90 : 86) * e, y: (arriba ? -530 : -160) * e };
};

/** Tamal en su hoja. (x, y) = base al centro. Va en un <Dibujo>. */
const Tamal: React.FC<{ x: number; y: number; rot?: number; escala?: number }> = ({ x, y, rot = 0, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -80 -6 Q -86 -50 -50 -66 L 70 -70 Q 96 -40 80 -6 Z" fill="#C9DB8A" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-58} y={-60} width={118} height={50} rx={24} fill="#FFD66B" stroke={TINTA} strokeWidth={4} />
    <path d="M -40 -40 q 20 -8 40 0 M 4 -30 q 18 -8 36 0" stroke="#E8B84B" strokeWidth={4} fill="none" />
  </g>
);

/** Jarrito de ponche humeante. (x, y) = base. Va en un <Dibujo>. */
const Ponche: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {[0, 1].map((i) => (
        <path
          key={i}
          d={`M ${-14 + i * 28} -130 q ${Math.sin(frame / 8 + i) * 14} -30 0 -60 q ${-Math.sin(frame / 8 + i) * 14} -30 0 -60`}
          stroke="#FFFFFF"
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
          opacity={0.7}
        />
      ))}
      <path d="M 56 -100 Q 100 -100 96 -60 Q 92 -26 56 -30" stroke={TINTA} strokeWidth={14} fill="none" />
      <path d="M 56 -100 Q 100 -100 96 -60 Q 92 -26 56 -30" stroke="#C9654B" strokeWidth={7} fill="none" />
      <path d="M -60 -120 H 60 L 50 0 H -50 Z" fill="#C9654B" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={0} cy={-118} rx={56} ry={12} fill="#E07A3F" stroke={TINTA} strokeWidth={4} />
      <circle cx={-16} cy={-118} r={8} fill="#FFD93D" />
      <path d="M -40 -70 H 40" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />
    </g>
  );
};

/** Mesita redonda con mantel. (x) = centro, piso en y = 0; la cubierta queda en y = −260. Va en un <Dibujo>. */
const Mesita: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 16} y={-250} width={32} height={240} fill="#8A5A3C" stroke={TINTA} strokeWidth={5} />
    <ellipse cx={x} cy={-8} rx={90} ry={16} fill="#8A5A3C" stroke={TINTA} strokeWidth={5} />
    <path d={`M ${x - 170} -262 H ${x + 170} L ${x + 150} -170 Q ${x} -150 ${x - 150} -170 Z`} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${x - 150} -190 Q ${x} -170 ${x + 150} -190`} stroke="#E5484D" strokeWidth={8} fill="none" />
  </g>
);

/** Tarjetita de pie "PARA SANTA". (x, y) = base. Va en un <Dibujo>. */
const TarjetaSanta: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -90 0 L -76 -90 H 76 L 90 0 Z" fill="#FFFBEF" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <text x={0} y={-52} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={26} fill="#E5484D">
      PARA
    </text>
    <text x={0} y={-20} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill={TINTA}>
      SANTA
    </text>
  </g>
);

/** Bocanadas de humo que salen de (x, y) y suben. Va en un <Dibujo>. */
const Humo: React.FC<{ x: number; y: number; desde: number; tam?: number }> = ({ x, y, desde, tam = 1 }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = (frame - desde + i * 9) % 45;
        const q = t / 45;
        return <circle key={i} cx={x - q * 120 * tam + Math.sin(t / 5 + i) * 10} cy={y - q * 180 * tam} r={(20 + q * 50) * tam} fill="#9AA3B2" opacity={0.7 * (1 - q)} />;
      })}
    </g>
  );
};

/**
 * Envuelve algo del mundo (dentro de una <Capa>) en un rectángulo que lo recorta. Con `malaSenal` se ve como
 * videollamada mala: borroso y con bloques de pixeles encima.
 */
const Caja: React.FC<{ x: number; y: number; ancho: number; alto: number; malaSenal?: boolean; children: React.ReactNode }> = ({
  x,
  y,
  ancho,
  alto,
  malaSenal = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const bloque = 34;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, height: alto, overflow: "hidden", borderRadius: malaSenal ? 28 : 0, boxShadow: malaSenal ? `inset 0 0 0 8px ${TINTA}` : undefined }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: ancho, height: alto, filter: malaSenal ? "blur(9px) saturate(1.3)" : undefined }}>
        <div style={{ position: "absolute", left: -x, top: -y, width: 0, height: 0 }}>{children}</div>
      </div>
      {malaSenal ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(0deg, rgba(31,27,46,0.18) 0 3px, transparent 3px ${bloque}px), repeating-linear-gradient(90deg, rgba(31,27,46,0.18) 0 3px, transparent 3px ${bloque}px)`,
            transform: `translateX(${Math.floor(frame / 3) % 2 ? 6 : 0}px)`,
          }}
        />
      ) : null}
    </div>
  );
};

/** Estrellitas de "recién bañado". Va en un <Dibujo>. */
const Brillos: React.FC<{ puntos: [number, number][]; desde: number }> = ({ puntos, desde }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {puntos.map(([bx, by], i) => {
        const t = frame - desde - i * 4;
        if (t < 0) return null;
        const k = Math.sin(((t % 30) / 30) * Math.PI) * 1.2;
        return (
          <path
            key={i}
            d="M 0 -40 Q 0 0 40 0 Q 0 0 0 40 Q 0 0 -40 0 Q 0 0 0 -40 Z"
            transform={`translate(${bx} ${by}) rotate(${t * 4}) scale(${k})`}
            fill="#FFFFFF"
            stroke="#FFE98A"
            strokeWidth={4}
          />
        );
      })}
    </>
  );
};

/** Etiqueta de calidad de video en pantalla ("144p" que tiembla / "4K" que brilla). */
const Calidad: React.FC<{ texto: string; desde: number; hasta: number; color: string }> = ({ texto, desde, hasta, color }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || frame >= hasta) return null;
  const k = pop(clamp01(t / 8));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 330,
          transform: `scale(${k}) rotate(6deg)`,
          fontFamily: FUENTE_TITULO,
          fontSize: 92,
          color: TINTA,
          background: color,
          border: `8px solid ${TINTA}`,
          borderRadius: 24,
          padding: "4px 30px 10px",
          boxShadow: `0 10px 0 ${TINTA}`,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 1. Gancho: "¿Qué pasaría si…?" · Bit desconecta todo ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -150, altura: TITO };
  const bit = { x: 300, altura: BIT, voltear: true };
  const michi = { x: 760, altura: MICHI };
  const MAQ = -560;
  const jala = g.t("01", 30); // Tito baja la palanca al terminar la pregunta
  const desconecta = g.t("02", -14);
  const nada = g.t("02"); // "Nada, bro."
  const navidad = g.t("02", 38); // "Es Navidad:"
  const estupidez = g.t("02", 79); // "hoy no vamos a investigar ninguna estupidez"
  const enchufe = acelera(tramo(frame, desconecta, 12));
  const mano = enCuerpo(bit, [348, 255]);
  const encendida = frame < desconecta;
  const gorro = pop(tramo(frame, navidad, 10));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="laboratorio"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x - 120, altura: TITO }) },
          { f: jala - 8, ...plano("medio", { x: tito.x - 160, altura: TITO }), zoom: 1.5, curva: "suave" },
          { f: desconecta, ...plano("conjunto", { x: 60 }), zoom: 0.95, curva: "corte" },
          { f: nada + 6, ...plano("medio", { x: bit.x, altura: BIT }), curva: "rapido" },
          { f: estupidez, ...plano("conjunto", { x: 180 }), zoom: 0.9, curva: "suave" },
        ]}
        sacudidas={[
          { f: desconecta, fuerza: 18, dur: 12 },
          { f: navidad, fuerza: 8, dur: 8 },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <Maquina x={MAQ} encendida={encendida} palanca={pop(tramo(frame, jala, 6))} />
            <Cable desdeX={MAQ + 200} x0={140} x1={mano.x} y1={mano.y} q={enchufe} />
          </Dibujo>
          <Actor personaje="michi" {...michi} expresion={segun(frame, [[0, "dormido"], [estupidez + 20, "feliz"]])} mirar={-0.4} semilla={2} />
          <Zzz x={michi.x + 80} y={-560} desde={0} hasta={estupidez + 20} />
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, -0.5], [desconecta, 0.6]])}
            expresion={segun(frame, [[0, "feliz"], [g.t("01", 8), "picaro"], [desconecta, "sorprendido"], [estupidez, "molesto"]])}
            pose={segun(frame, [[0, "senalar"], [desconecta, "panico"], [nada + 20, "normal"]])}
            voltear
            movimientos={[{ tipo: "saltar", desde: 2, altura: 90 }, { tipo: "rebotar", desde: desconecta, dur: 10 }]}
          />
          <Actor
            personaje="bit"
            {...bit}
            boca={g.boca("bit")}
            mirar={segun(frame, [[0, 0.6], [nada + 6, 0]])}
            expresion={segun(frame, [[0, "neutral"], [desconecta, "molesto"], [navidad, "feliz"], [estupidez, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [desconecta + 8, "senalar"], [navidad, "normal"]])}
          />
          <Dibujo>
            <Gorro actor={bit} quien="bit" escala={gorro} />
          </Dibujo>
          <Signo x={tito.x} y={-720} desde={desconecta + 4} dur={30} texto="!" />
        </Capa>
      </Escenario>
      <Apagon desde={desconecta} hasta={nada + 2} />
      {/* El gancho está en pantalla desde el frame 0; Bit lo cancela */}
      <Gancho pregunta="…" desde={0} dur={nada + 30} />
      <Sello texto="CANCELADO" tipo="no" desde={nada + 2} dur={navidad - nada + 4} y={400} rot={-10} />
      <Gancho etiqueta="ESPECIAL DE NAVIDAD" pregunta="HOY NO SE INVESTIGA NADA" desde={navidad} dur={g.duracion - navidad} />
      <Particulas tipo="nieve" desde={navidad} cantidad={50} />
      <Onomatopeya texto="¡CLIC!" x={300} y={1150} desde={desconecta} dur={18} tam={130} color="#FFFFFF" rot={-8} />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="golpe" desde={jala} volumen={0.4} />
      <Sfx nombre="glitch" desde={desconecta} volumen={0.7} />
      <Sfx nombre="golpe" desde={nada + 2} volumen={0.6} />
      <Sfx nombre="ding" desde={navidad} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Arréglate: ropa nueva, baño y la puerta en resolución completa ----------

const PUERTA_CUARTO = 1560 / 0.85; // centro de la puerta del cuarto (capa 0.85) en el plano de los personajes, con la cámara ahí

const EscArreglate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -820, altura: TITO };
  const michi = { x: -300, altura: MICHI, voltear: true };
  const ropa = g.t("03", 2); // "Ponte tu ropa nueva"
  const bano = g.t("03", 36); // "báñate por voluntad propia"
  const espuma = bano + 10;
  const limpio = g.t("03", 78);
  const sal = g.t("03", 84); // "y sal de tu cuarto"
  const puerta = g.t("04", -8);
  const hd = g.t("04", 62); // "…en resolución completa"
  const cabeza = enCuerpo(tito, PUNTOS_TITO.cabeza);
  const manoCel = enCuerpo(tito, PUNTOS_TITO.manoDer.pensar);
  const qRopa = tramo(frame, ropa, 12);
  const qBano = tramo(frame, bano, 10);
  const enPuerta = frame >= puerta;
  const titoPuerta = { x: PUERTA_CUARTO, altura: TITO };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x + 160, altura: TITO }) },
          { f: bano, ...plano("conjunto", { x: -560 }), curva: "rapido" },
          { f: limpio, ...plano("medio", { x: tito.x + 100, altura: TITO }), zoom: 1.45, curva: "rapido" },
          { f: sal + 6, ...plano("medio", { x: -100, altura: TITO }), zoom: 1.2, curva: "suave" },
          { f: puerta, x: PUERTA_CUARTO, y: -380, zoom: 1.35, curva: "corte" },
          { f: g.duracion, x: PUERTA_CUARTO, y: -400, zoom: 1.5, curva: "suave" },
        ]}
        sacudidas={[
          { f: ropa + 12, fuerza: 8, dur: 8 },
          { f: hd, fuerza: 10, dur: 10 },
        ]}
      >
        <Capa p={1}>
          {!enPuerta ? (
            <>
              <Dibujo>{frame < espuma ? <NubeOlor x={tito.x} y={-320} intensidad={1} parte="fondo" semilla="tito-cuarto" /> : null}</Dibujo>
              <Actor
                personaje="tito"
                {...tito}
                mirar={segun(frame, [[0, 0.2], [ropa + 12, 0.7]])}
                expresion={segun(frame, [[0, "neutral"], [ropa + 12, "sorprendido"], [bano + 10, "asustado"], [limpio, "feliz"]])}
                pose={segun(frame, [[0, "pensar"], [ropa + 12, "panico"], [limpio, "normal"]])}
                movimientos={[{ tipo: "temblar", desde: espuma, dur: limpio - espuma, fuerza: 8 }]}
              />
              <Dibujo>
                {frame < ropa + 12 ? <Celular x={manoCel.x} y={manoCel.y - 20} escala={1.0} rot={-10} brillo={0.6} /> : null}
                {frame < espuma ? <NubeOlor x={tito.x} y={-320} intensidad={1} parte="frente" semilla="tito-cuarto" /> : null}
                {/* la ropa nueva vuela de Michi a la cabeza de Tito */}
                {frame >= ropa && frame < espuma ? (
                  <Sueter
                    x={michi.x - 120 + (cabeza.x - michi.x + 120) * qRopa}
                    y={-320 + (cabeza.y - 30 + 320) * qRopa + arco(qRopa, 260)}
                    escala={0.85}
                    rot={-30 + qRopa * 50}
                  />
                ) : null}
                {/* toalla y jabón */}
                {frame >= bano && frame < espuma + 4 ? (
                  <>
                    <Toalla x={michi.x - 100 + (tito.x + 90 - michi.x + 100) * qBano} y={-300 + 40 * qBano + arco(qBano, 300)} escala={0.8} rot={qBano * 300} />
                    <Jabon x={michi.x - 100 + (tito.x - 40 - michi.x + 100) * qBano} y={-280 + arco(qBano, 220)} escala={0.5} rot={qBano * 500} />
                  </>
                ) : null}
                <Brillos
                  desde={limpio}
                  puntos={[
                    [tito.x - 200, -560],
                    [tito.x + 190, -420],
                    [tito.x - 160, -260],
                    [tito.x + 140, -640],
                  ]}
                />
              </Dibujo>
              <Actor
                personaje="michi"
                {...michi}
                boca={g.boca("michi")}
                mirar={0.6}
                expresion={segun(frame, [[0, "molesto"], [limpio, "picaro"]])}
                pose={segun(frame, [[0, "senalar"], [ropa + 14, "normal"], [bano, "senalar"], [bano + 14, "normal"], [sal, "senalar"]])}
                movimientos={[{ tipo: "entrar", desde: 0, dur: 16, dx: 600 }]}
                semilla={2}
              />
            </>
          ) : (
            <>
              {/* Tito sale por la puerta: primero pixeleado como videollamada mala, luego en HD */}
              <Caja x={titoPuerta.x - 270} y={-640} ancho={540} alto={700} malaSenal={frame < hd}>
                <Actor
                  personaje="tito"
                  {...titoPuerta}
                  mirar={0}
                  expresion={segun(frame, [[0, "neutral"], [hd, "feliz"]])}
                  pose={segun(frame, [[0, "normal"], [hd, "senalar"]])}
                  movimientos={[{ tipo: "rebotar", desde: hd, dur: 12 }]}
                />
              </Caja>
              <Dibujo>
                <Brillos
                  desde={hd}
                  puntos={[
                    [titoPuerta.x - 220, -600],
                    [titoPuerta.x + 210, -470],
                    [titoPuerta.x - 190, -250],
                  ]}
                />
              </Dibujo>
            </>
          )}
        </Capa>
      </Escenario>
      <Particulas tipo="burbujas" desde={espuma} hasta={limpio + 6} cantidad={60} />
      <Onomatopeya texto="¡FUCHI!" x={720} y={700} desde={6} dur={ropa - 4} tam={130} color="#B7D96A" rot={8} />
      <Onomatopeya texto="¡TALLA!" x={540} y={720} desde={espuma + 4} dur={limpio - espuma - 4} tam={150} color="#7CD3FF" rot={-6} />
      {enPuerta ? (
        <>
          <Calidad texto="144p" desde={puerta + 2} hasta={hd} color="#9AA3B2" />
          <Calidad texto="4K" desde={hd} hasta={g.duracion} color="#FFD93D" />
          <Onomatopeya texto="¡AAAH!" x={540} y={700} desde={hd + 8} dur={g.duracion - hd - 8} tam={160} color="#FF8FA3" rot={-6} />
        </>
      ) : null}
      <Destello desde={hd} dur={8} color="#FFF3B0" />
      <Destello desde={limpio} dur={6} />
      <Sfx nombre="whoosh" desde={ropa} volumen={0.5} />
      <Sfx nombre="pop" desde={ropa + 12} volumen={0.6} />
      <Sfx nombre="whoosh" desde={bano} volumen={0.5} />
      <Sfx nombre="boing" desde={espuma} volumen={0.4} />
      <Sfx nombre="ding" desde={limpio} volumen={0.5} />
      <Sfx nombre="glitch" desde={puerta} volumen={0.4} />
      <Sfx nombre="ding" desde={hd} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. La cena: tamales, ponche y los calcetines de la tía ----------

const MESA = { x: 0, ancho: 1300 };

const EscCena: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -300, altura: TITO };
  const TIA_X = 340;
  const tamales = [g.t("05", 2), g.t("05", 9), g.t("05", 16)]; // "Come tamales"
  const ponche = g.t("05", 26); // "toma ponche"
  const regala = g.t("06", 2);
  const abre = g.t("06", 34);
  const calcetines = g.t("06", 46); // "…los calcetines"
  const tia = g.t("06", 66); // "que te regaló tu tía"
  const qRegalo = salida(tramo(frame, regala + 8, 14));
  const mano = manoTia(TIA_X, true, false);
  const regalo = { x: mano.x + (-110 - mano.x) * qRegalo, y: mano.y + (-326 - mano.y) * qRegalo };
  const sube = salida(tramo(frame, calcetines, 10));
  const cabeza = enCuerpo(tito, PUNTOS_TITO.cabeza);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }), zoom: 0.95 },
          { f: tamales[0], ...plano("medio", { x: tito.x + 80, altura: TITO }), curva: "rapido" },
          { f: ponche + 4, ...plano("medio", { x: tito.x + 160, altura: TITO }), zoom: 1.5, curva: "suave" },
          { f: regala - 1, ...plano("conjunto", { x: 40 }), zoom: 1.0, curva: "corte" },
          { f: calcetines - 1, ...plano("primer", tito), x: tito.x + 90, zoom: 2.1, curva: "corte" },
          { f: g.duracion, ...plano("primer", tito), x: tito.x + 90, zoom: 2.3, curva: "suave" },
        ]}
        sacudidas={[...tamales.map((t) => ({ f: t + 6, fuerza: 6, dur: 6 })), { f: calcetines, fuerza: 10, dur: 10 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <ArbolNavidad x={1000} escala={1} />
            <Tia x={TIA_X} brazos={frame >= regala && frame < regala + 24 ? "uno" : "abajo"} cara="feliz" voltear />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0.3], [regala, 0.7], [calcetines, 0.2]])}
            expresion={segun(frame, [[0, "feliz"], [abre, "sorprendido"], [calcetines + 6, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [ponche, "senalar"], [regala, "normal"], [tia, "senalar"]])}
            movimientos={[{ tipo: "temblar", desde: calcetines + 6, dur: g.duracion, fuerza: 3 }]}
          />
          <Dibujo>
            <MesaComedor x={MESA.x} ancho={MESA.ancho} />
            <CanastaTamales x={140} y={-300} escala={0.6} cartel="TAMALES" />
            <Plato x={tito.x + 150} y={-300} escala={0.85} />
            {tamales.map((t, i) => {
              if (frame < t) return null;
              const q = acelera(tramo(frame, t, 7));
              return <Tamal key={i} x={tito.x + 150 + (i - 1) * 24} y={-1300 + (-316 - i * 30 + 1300) * q} rot={(i - 1) * 10} escala={0.6} />;
            })}
            {frame >= ponche ? (
              <g transform={`translate(${tito.x + 330} -310) scale(${pop(tramo(frame, ponche, 8))}) translate(${-tito.x - 330} 310)`}>
                <Ponche x={tito.x + 330} y={-310} escala={0.8} />
              </g>
            ) : null}
            {frame >= regala ? (
              <>
                {sube > 0 ? <Calcetines x={regalo.x} y={regalo.y - 120 - 160 * sube} escala={0.8 * sube} rot={Math.sin(frame / 6) * 6} /> : null}
                <Regalo x={regalo.x} y={regalo.y} escala={0.7 * pop(tramo(frame, regala, 8))} color="#3D8BE5" liston="#FFD93D" abierto={salida(tramo(frame, abre, 8))} />
              </>
            ) : null}
            {frame >= calcetines + 10 ? <Sudor x={cabeza.x + 80} y={cabeza.y + 20} desde={calcetines + 10} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      {tamales.map((t, i) => (
        <Onomatopeya key={i} texto="+1" x={700 + i * 110} y={640 - i * 40} desde={t + 6} dur={18} tam={120} color="#FFD66B" rot={-8 + i * 8} />
      ))}
      <Destello desde={abre} dur={6} color="#FFF3B0" />
      <Onomatopeya texto="¡QUÉ… LINDOS!" x={540} y={620} desde={calcetines + 8} dur={g.duracion - calcetines - 8} tam={120} color="#FFD93D" rot={-5} />
      {tamales.map((t) => (
        <Sfx key={t} nombre="pop" desde={t + 6} volumen={0.6} />
      ))}
      <Sfx nombre="ding" desde={ponche} volumen={0.4} />
      <Sfx nombre="whoosh" desde={regala + 8} volumen={0.4} />
      <Sfx nombre="pop" desde={abre} volumen={0.6} />
      <Sfx nombre="boing" desde={calcetines} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Las preguntas: "¿y la novia?" · "¿y el trabajo?" ----------

const EscPreguntas: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const TIA_X = 340;
  const michi = { x: -820, altura: MICHI };
  const bit = { x: 860, altura: BIT, voltear: true };
  const novia = 4;
  const consejo1 = g.t("07"); // "Si te preguntan por la novia,"
  const tema = g.t("07", 46); // "cambia de tema"
  const trabajo = g.t("08", -6);
  const consejo2 = g.t("08", 22);
  const platos = g.t("08", 57); // "empieza a recoger los platos"
  const huye = g.t("08", 96);
  const titoX = -300 - 1500 * acelera(tramo(frame, huye, 18));
  const tito = { x: titoX, altura: TITO };
  const turbo = frame >= platos && frame < huye;
  const tiaMira = frame >= tema && frame < trabajo;
  const PLATOS = [-300, -80, 160, 360];
  const manos = enCuerpo({ ...tito, x: titoX }, PUNTOS_TITO.manoDer.panico);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("medio", { x: TIA_X - 40, altura: 620 }) },
          { f: consejo1 - 1, ...plano("primer", michi), x: michi.x + 30, curva: "corte" },
          { f: tema - 1, ...plano("conjunto", { x: 60 }), zoom: 0.95, curva: "corte" },
          { f: trabajo - 1, ...plano("medio", { x: TIA_X - 40, altura: 620 }), curva: "corte" },
          { f: consejo2 - 1, ...plano("primer", bit), x: bit.x - 20, curva: "corte" },
          { f: platos - 1, ...plano("conjunto", { x: -40 }), zoom: 0.95, curva: "corte" },
          { f: huye + 10, ...plano("conjunto", { x: -200 }), zoom: 0.9, curva: "suave" },
        ]}
        sacudidas={[{ f: platos, fuerza: 10, dur: huye - platos }]}
      >
        <Capa p={1}>
          <Dibujo>
            <ArbolNavidad x={1250} escala={1} />
            <Tia x={TIA_X} brazos={frame < tema || (frame >= trabajo && frame < platos) ? "uno" : "abajo"} cara={frame >= huye ? "normal" : "feliz"} voltear={!tiaMira} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.6], [tema, 0.9]])}
            expresion={segun(frame, [[0, "asustado"], [tema, "picaro"], [trabajo, "asustado"], [platos, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [tema, "senalar"], [trabajo, "normal"], [platos, "panico"]])}
            movimientos={turbo ? [{ tipo: "temblar", desde: platos, dur: huye - platos, fuerza: 14 }] : []}
          />
          <Dibujo>
            <MesaComedor x={MESA.x} ancho={MESA.ancho} />
            <CanastaTamales x={560} y={-300} escala={0.55} />
            {PLATOS.map((px, i) => {
              const q = salida(tramo(frame, platos + i * 5, 7));
              const destino = { x: manos.x - 60, y: manos.y + 120 - i * 30 };
              return <Plato key={i} x={px + (destino.x - px) * q} y={-300 + (destino.y + 300) * q + arco(q, 160)} escala={0.8} />;
            })}
            <Globo x={TIA_X - 40} y={-640} texto="¿Y LA NOVIA?" q={frame < tema ? pop(tramo(frame, novia, 10)) : 0} />
            <Globo x={TIA_X - 40} y={-640} texto="¿Y EL TRABAJO?" q={frame >= trabajo && frame < platos ? pop(tramo(frame, trabajo + 2, 10)) : 0} />
          </Dibujo>
          <Actor personaje="michi" {...michi} boca={g.boca("michi")} mirar={0} expresion="picaro" pose={segun(frame, [[0, "normal"], [consejo1 + 20, "senalar"]])} semilla={2} />
          <Actor personaje="bit" {...bit} boca={g.boca("bit")} mirar={0} expresion="neutral" pose="pensar" />
          <Dibujo>
            <Gorro actor={bit} quien="bit" />
          </Dibujo>
          {frame >= tema && frame < trabajo ? <Signo x={TIA_X} y={-760} desde={tema + 6} texto="?" /> : null}
        </Capa>
      </Escenario>
      <Onomatopeya texto="¡MIRA, UN PÁJARO!" x={540} y={640} desde={tema + 2} dur={trabajo - tema - 2} tam={110} color="#7CD3FF" rot={-5} />
      {turbo ? <LineasAccion desde={platos} dur={huye - platos} /> : null}
      <Onomatopeya texto="¡ZAS!" x={760} y={700} desde={platos + 4} dur={huye - platos} tam={170} color="#FFD93D" rot={8} />
      <Sfx nombre="pop" desde={novia} volumen={0.6} />
      <Sfx nombre="whoosh" desde={tema} volumen={0.5} />
      <Sfx nombre="pop" desde={trabajo + 2} volumen={0.6} />
      {[0, 5, 10, 15].map((d) => (
        <Sfx key={d} nombre="whoosh" desde={platos + d} volumen={0.3} />
      ))}
      <Sfx nombre="whoosh" desde={huye} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. Las galletas de Santa · el Fiesta pasa por la ventana ----------

const VENTANA = { x: 350, y: -900, ancho: 440, alto: 460 }; // ventana del comedor (capa 0.85)

/** El Fiesta de Santa (qps-011), destrozado, cruzando la ventana del comedor con Tito-Santa al volante. */
const FiestaEnVentana: React.FC<{ desde: number; dur: number }> = ({ desde, dur }) => {
  const frame = useCurrentFrame();
  const q = tramo(frame, desde, dur);
  if (frame < desde || q >= 1) return null;
  const escala = 0.3;
  const x = VENTANA.x - 420 + 840 * q;
  const y = VENTANA.y + VENTANA.alto / 2 - 4 + Math.abs(Math.sin(frame / 2.5)) * -8;
  const sinDefensa = q > 0.5;
  const conductor = { x: x - 30 * escala, y: y - 55 * escala, altura: 500 * escala };
  const caja = { x: VENTANA.x - VENTANA.ancho / 2, y: VENTANA.y - VENTANA.alto / 2, ancho: VENTANA.ancho, alto: VENTANA.alto };
  return (
    <Caja {...caja}>
      <Dibujo>
        <Humo x={x - 140} y={y - 60} desde={desde} tam={0.6} />
        <Fiesta parte="atras" x={x} y={y} escala={escala} danos={3} sinRueda sinDefensa={sinDefensa} ruedas={frame * 12} />
      </Dibujo>
      <Actor personaje="tito" {...conductor} disfraz="santa" expresion="asustado" mirar={0.4} />
      <Dibujo>
        <Fiesta parte="frente" x={x} y={y} escala={escala} danos={3} sinRueda sinDefensa={sinDefensa} ruedas={frame * 12} />
        <Humo x={x + 90} y={y - 110} desde={desde + 4} tam={0.5} />
      </Dibujo>
    </Caja>
  );
};

const EscGalletas: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const MESITA = -150;
  const agarra = g.t("09", -12);
  const manotazo = g.t("09", -4);
  const regla = g.t("09"); // "Y por favor, no te comas las galletas de Santa."
  const ventana = g.t("10", -16);
  const pasa = g.t("10", -8);
  const problemas = g.t("10", 40); // "…suficientes problemas"
  const entra = salida(tramo(frame, 14, 30));
  const tito = { x: -900 + 570 * entra, altura: TITO };
  const michi = { x: 200, altura: MICHI, voltear: frame < ventana };
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  const qVuela = tramo(frame, manotazo, 16);
  const galletaX = frame < agarra ? MESITA - 40 : frame < manotazo ? mano.x : mano.x + 500 * qVuela;
  const galletaY = frame < agarra ? -290 : frame < manotazo ? mano.y : mano.y - 50 + arco(qVuela, 300) + 400 * qVuela * qVuela;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, x: MESITA, y: -320, zoom: 2.0 },
          { f: agarra - 6, x: MESITA - 40, y: -340, zoom: 2.2, curva: "suave" },
          { f: manotazo, ...plano("conjunto", { x: -120 }), zoom: 1.1, curva: "corte" },
          { f: regla + 12, ...plano("medio", { x: tito.x + 80, altura: TITO }), curva: "rapido" },
          { f: ventana, x: 360, y: -780, zoom: 1.2, curva: "suave" },
          { f: problemas, x: 330, y: -720, zoom: 1.1, curva: "suave" },
        ]}
        sacudidas={[
          { f: manotazo, fuerza: 16, dur: 12 },
          { f: g.t("10", 26), fuerza: 6, dur: 8 },
        ]}
      >
        <Capa p={0.85}>
          <FiestaEnVentana desde={pasa} dur={80} />
        </Capa>
        <Capa p={1}>
          <Dibujo>
            <ArbolNavidad x={-560} escala={1.05} />
            <Regalo x={-780} y={0} escala={0.6} color="#B388FF" />
            <Regalo x={-360} y={0} escala={0.5} color="#4FC3F7" liston="#E5484D" />
            <Mesita x={MESITA} />
            <ellipse cx={MESITA - 30} cy={-270} rx={90} ry={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
            <Galleta x={MESITA - 70} y={-292} escala={0.7} />
            <Galleta x={MESITA + 10} y={-286} escala={0.7} />
            <VasoLeche x={MESITA + 100} y={-262} escala={0.7} />
            <TarjetaSanta x={MESITA - 40} y={-312} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0.5], [manotazo, 0.2], [ventana, 0.8]])}
            expresion={segun(frame, [[0, "picaro"], [manotazo, "sorprendido"], [regla + 30, "asustado"]])}
            pose={segun(frame, [[0, "senalar"], [manotazo, "panico"], [regla + 40, "normal"]])}
            movimientos={[{ tipo: "saltar", desde: manotazo, dur: 12, altura: 80 }]}
          />
          <Dibujo>{frame < manotazo + 16 ? <Galleta x={galletaX} y={galletaY} escala={0.7} rot={frame * (frame >= manotazo ? 20 : 0)} /> : null}</Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={segun(frame, [[0, 0.5], [ventana, 0.7], [problemas, 0]])}
            expresion={segun(frame, [[0, "molesto"], [ventana, "neutral"], [problemas, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [manotazo - 2, "senalar"], [manotazo + 12, "normal"], [problemas, "pensar"]])}
            movimientos={[{ tipo: "caminar", desde: manotazo - 8, dur: 6, dx: -40 }]}
            semilla={2}
          />
        </Capa>
      </Escenario>
      <Noche opacidad={0.7} />
      <Onomatopeya texto="¡PAF!" x={420} y={760} desde={manotazo} dur={22} tam={170} color="#FF8FA3" rot={-8} />
      <Onomatopeya texto="¡CLANK!" x={760} y={560} desde={g.t("10", 26)} dur={24} tam={110} color="#FFD93D" rot={8} />
      <Sfx nombre="whoosh" desde={4} volumen={0.3} />
      <Sfx nombre="pop" desde={agarra} volumen={0.4} />
      <Sfx nombre="golpe" desde={manotazo} volumen={0.8} />
      <Sfx nombre="whoosh" desde={ventana} volumen={0.3} />
      <Sfx nombre="golpe" desde={g.t("10", 26)} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Remate: el trío frente al árbol · ¡Feliz Navidad! ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -360, altura: TITO };
  const bit = { x: 360, altura: BIT, voltear: true };
  const michi = { x: 0, altura: MICHI };
  const luces = 8;
  const disfruta = g.t("11");
  const manana = g.t("12");
  const cierre = g.fin("12", 6);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("general", { x: 0 }) },
          { f: disfruta + 10, ...plano("conjunto", { x: 0 }), zoom: 1.05, curva: "suave" },
          { f: manana - 1, ...plano("primer", tito), x: tito.x + 40, curva: "corte" },
          { f: g.fin("12", -20), ...plano("medio", { x: tito.x + 60, altura: TITO }), curva: "suave" },
          { f: cierre, ...plano("conjunto", { x: 0 }), zoom: 0.9, curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <ArbolNavidad x={0} escala={1.3} prendido={salida(tramo(frame, luces, 14))} />
            <Regalo x={-200} y={0} escala={0.6} color="#E5484D" />
            <Regalo x={220} y={0} escala={0.55} color="#4FC3F7" liston="#E5484D" />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0.4], [manana, 0]])}
            expresion={segun(frame, [[0, "feliz"], [manana, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [manana + 20, "senalar"]])}
          />
          <Actor personaje="michi" {...michi} boca={g.boca("michi")} mirar={0} expresion="feliz" disfraz="duende" semilla={2} />
          <Actor
            personaje="bit"
            {...bit}
            boca={g.boca("bit")}
            mirar={segun(frame, [[0, 0], [manana, 0.6]])}
            expresion="feliz"
            pose={segun(frame, [[0, "normal"], [disfruta, "senalar"], [disfruta + 40, "normal"]])}
          />
          <Dibujo>
            <Gorro actor={tito} quien="tito" />
            <Gorro actor={bit} quien="bit" />
          </Dibujo>
        </Capa>
      </Escenario>
      <Particulas tipo="nieve" desde={0} cantidad={50} />
      <Particulas tipo="confeti" desde={disfruta} hasta={manana} cantidad={60} />
      <Corazones desde={disfruta + 10} hasta={manana} x={540} y={900} />
      <Particulas tipo="confeti" desde={cierre} cantidad={60} />
      <Cierre desde={cierre} frase="¡FELIZ NAVIDAD!" />
      <Sfx nombre="ding" desde={luces} volumen={0.5} />
      <Sfx nombre="pop" desde={disfruta} volumen={0.5} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  arreglate: EscArreglate,
  cena: EscCena,
  preguntas: EscPreguntas,
  galletas: EscGalletas,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);

