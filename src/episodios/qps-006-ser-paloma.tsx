import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-006-ser-paloma/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { ClaveCamara, plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Corazones } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, EstrellasMareo, LineasAccion, Onomatopeya, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import { BrazoMama, enCuerpo, Escoba, Sudor } from "../objetos/Objetos";
import { Paloma } from "../personajes/Paloma";
import { FormaBoca } from "../personajes/tipos";

/*
 * qps-006-ser-paloma — ¿Qué pasaría si fueras una paloma?
 * Línea de tiempo Día 1 → Día 365 con el calendario arriba; Bit narra en off y Tito es "tú", dibujado como paloma
 * (<Paloma variante="tito">, con la voz de Tito: el pico se abre con g.boca("tito")). Fondos nuevos: parque y tiendita.
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);
const suave = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tramo = (frame: number, desde: number, dur: number) => clamp01((frame - desde) / dur);

const MICHI = 470;
const CHELA = 480;
const TONO = 560;
/** Escala de las palomas junto a humanos (miden ~180). */
const EP = 0.6;

/** Encuadre sobre una paloma de escala EP con las patas en (x, y). */
const enPaloma = (x: number, y = 0, zoom = 3.2) => ({ x: x + 20, y: y - 105, zoom });

/** Pico de Tito-paloma "hablando" sin audio (mientras Bit narra lo que dice). */
const parloteo = (frame: number): FormaBoca => (["C", "B", "D", "E", "B", "C", "X"] as FormaBoca[])[Math.floor(frame / 4) % 7];

// ---------- Piezas del episodio ----------

/** Plumas que salen volando de un punto y caen meciéndose. En el mundo (dentro de <Dibujo>). */
const Plumas: React.FC<{ x: number; y: number; desde: number; cantidad?: number; colores?: string[]; semilla?: string }> = ({
  x,
  y,
  desde,
  cantidad = 8,
  colores = ["#BCC5D6", "#F28C38", "#EDEDF2"],
  semilla = "plumas",
}) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t > 70) return null;
  return (
    <g>
      {new Array(cantidad).fill(0).map((_, i) => {
        const a = random(`${semilla}-a-${i}`) * Math.PI * 2;
        const v = 7 + random(`${semilla}-v-${i}`) * 8;
        const q = Math.min(t, 12);
        const px = x + Math.cos(a) * v * q * 1.3 + Math.sin(t / 6 + i) * 22 * (t / 70);
        const py = y + Math.sin(a) * v * q - 30 + Math.max(0, t - 12) * 2.4;
        const op = 1 - clamp01((t - 45) / 25);
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${(a * 180) / Math.PI + t * 5 * (i % 2 ? 1 : -1)})`} opacity={op}>
            <path d="M -28 0 Q 0 -15 28 0 Q 0 15 -28 0 Z" fill={colores[i % colores.length]} stroke={TINTA} strokeWidth={3} />
            <path d="M -34 0 H 26" stroke={TINTA} strokeWidth={2.5} />
          </g>
        );
      })}
    </g>
  );
};

/** Pedacito de pan en el piso (x, y = base). */
const Migaja: React.FC<{ x: number; y?: number; escala?: number; rot?: number }> = ({ x, y = 0, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -34 0 Q -40 -30 -10 -36 Q 26 -42 34 -16 Q 38 0 26 2 Z" fill="#E9A85A" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -22 -6 Q -24 -24 -4 -26 Q 18 -28 22 -12 Q 20 -4 -22 -6 Z" fill="#FBE3B0" />
    <circle cx={-6} cy={-16} r={3} fill="#E9C68A" />
    <circle cx={8} cy={-12} r={2.5} fill="#E9C68A" />
  </g>
);

/** Estrellita que titila (brillo de algo limpio o importante). */
const Brillo: React.FC<{ x: number; y: number; desde: number; tam?: number; fase?: number }> = ({ x, y, desde, tam = 40, fase = 0 }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const k = Math.max(0, Math.sin((frame - desde) / 5 + fase)) * pop(tramo(frame, desde, 8));
  if (k <= 0.02) return null;
  const r = tam * k;
  return (
    <path
      d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`}
      fill="#FFFFFF"
      stroke="#FFF3B0"
      strokeWidth={3}
    />
  );
};

/** Nube de pelea de caricatura con plumas, patas y picos saliendo. (x, y) = centro. */
const NubePelea: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => {
  const frame = useCurrentFrame();
  if (escala <= 0) return null;
  const bolas = new Array(9).fill(0).map((_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const w = Math.sin(frame / 2.2 + i * 1.7) * 14;
    return { cx: Math.cos(a) * 150 + w, cy: Math.sin(a) * 95 + Math.cos(frame / 2 + i) * 10, r: 110 + (i % 3) * 20 + w * 0.5 };
  });
  const asoma = (i: number) => {
    const a = frame / 7 + i * 2.1;
    return { px: Math.cos(a) * 250, py: Math.sin(a) * 160, rot: (a * 180) / Math.PI };
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {/* lo que asoma: alas, patas, picos */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const { px, py, rot } = asoma(i);
        const tipo = i % 3;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${rot + 90})`}>
            {tipo === 0 ? <path d="M 0 0 Q -30 -80 -10 -140 L 10 -110 L 20 -140 Q 40 -70 20 0 Z" fill={i % 2 ? "#BCC5D6" : "#8F99AD"} stroke={TINTA} strokeWidth={5} /> : null}
            {tipo === 1 ? (
              <path d="M 0 0 L 0 -90 M -18 -90 L 22 -90 M 2 -90 L 14 -104" stroke="#E8707F" strokeWidth={11} strokeLinecap="round" />
            ) : null}
            {tipo === 2 ? <path d="M -16 0 L 0 -60 L 16 0 Z" fill="#F2B84B" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" /> : null}
          </g>
        );
      })}
      {bolas.map((b, i) => (
        <circle key={`c${i}`} cx={b.cx} cy={b.cy} r={b.r} fill="#F4EFE6" stroke={TINTA} strokeWidth={14} />
      ))}
      {bolas.map((b, i) => (
        <circle key={`f${i}`} cx={b.cx} cy={b.cy} r={b.r} fill="#F4EFE6" />
      ))}
      <ellipse cx={0} cy={0} rx={200} ry={120} fill="#F4EFE6" />
      {/* ojos enojados y estrellitas adentro */}
      {[0, 1, 2].map((i) => {
        const ox = Math.sin(frame / 5 + i * 2) * 120;
        const oy = Math.cos(frame / 4 + i) * 50;
        return (
          <g key={`o${i}`} transform={`translate(${ox} ${oy})`}>
            <circle cx={-14} cy={0} r={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
            <circle cx={14} cy={0} r={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
            <circle cx={-12} cy={2} r={4} fill={TINTA} />
            <circle cx={12} cy={2} r={4} fill={TINTA} />
            <path d="M -26 -16 L -4 -8 M 26 -16 L 4 -8" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
      <path
        transform={`rotate(${frame * 9} 120 -60)`}
        d="M 120 -90 L 128 -68 L 150 -60 L 128 -52 L 120 -30 L 112 -52 L 90 -60 L 112 -68 Z"
        fill="#FFD93D"
        stroke={TINTA}
        strokeWidth={3}
      />
    </g>
  );
};

/** Estatua de un general inventado (bronce verde). Piso en y = 0; la gorra termina arriba en y ≈ −1290. */
const Estatua: React.FC<{ x: number; mancha: number; triste: boolean }> = ({ x, mancha, triste }) => {
  const B = "#6FA592";
  const BO = "#4F8573";
  const BC = "#8DC1AE";
  return (
    <g transform={`translate(${x} 0)`}>
      {/* pedestal */}
      <rect x={-300} y={-120} width={600} height={120} rx={10} fill="#C9C2D6" stroke={TINTA} strokeWidth={5} />
      <rect x={-230} y={-460} width={460} height={350} rx={8} fill="#DCD6E6" stroke={TINTA} strokeWidth={5} />
      <rect x={-260} y={-490} width={520} height={44} rx={8} fill="#C9C2D6" stroke={TINTA} strokeWidth={5} />
      <rect x={-170} y={-380} width={340} height={170} rx={10} fill="#E9C46A" stroke={TINTA} strokeWidth={5} />
      <text x={0} y={-320} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={40} fill={TINTA}>
        AL HÉROE DE
      </text>
      <text x={0} y={-262} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={46} fill={TINTA}>
        TRES GUERRAS
      </text>
      {/* botas y piernas */}
      <rect x={-110} y={-760} width={90} height={270} rx={20} fill={BO} stroke={TINTA} strokeWidth={5} />
      <rect x={20} y={-760} width={90} height={270} rx={20} fill={BO} stroke={TINTA} strokeWidth={5} />
      <rect x={-130} y={-540} width={120} height={50} rx={18} fill={BO} stroke={TINTA} strokeWidth={5} />
      <rect x={10} y={-540} width={120} height={50} rx={18} fill={BO} stroke={TINTA} strokeWidth={5} />
      {/* casaca */}
      <path d="M -150 -1060 Q 0 -1100 150 -1060 L 175 -720 Q 0 -690 -175 -720 Z" fill={B} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-170} y={-800} width={340} height={40} fill={BO} stroke={TINTA} strokeWidth={4} />
      <path d="M 0 -1080 V -730" stroke={BO} strokeWidth={6} />
      {[-1020, -960, -900, -840].map((by) => (
        <circle key={by} cx={0} cy={by} r={8} fill={BC} stroke={TINTA} strokeWidth={3} />
      ))}
      {/* tres medallas */}
      {[-90, -50, -10].map((mx, i) => (
        <g key={mx}>
          <path d={`M ${mx - 10} -1030 L ${mx} -990 L ${mx + 10} -1030 Z`} fill={["#E5484D", "#3D8BE5", "#F2C84B"][i]} stroke={TINTA} strokeWidth={3} />
          <circle cx={mx} cy={-980} r={15} fill="#F2C84B" stroke={TINTA} strokeWidth={4} />
        </g>
      ))}
      {/* charreteras */}
      <ellipse cx={-150} cy={-1050} rx={50} ry={20} fill={BC} stroke={TINTA} strokeWidth={4} />
      <ellipse cx={150} cy={-1050} rx={50} ry={20} fill={BC} stroke={TINTA} strokeWidth={4} />
      {/* brazo izquierdo abajo, derecho arriba con espada */}
      <path d="M -160 -1040 L -205 -790" stroke={TINTA} strokeWidth={60} strokeLinecap="round" />
      <path d="M -160 -1040 L -205 -790" stroke={B} strokeWidth={48} strokeLinecap="round" />
      <path d="M 225 -1410 L 300 -1640" stroke={TINTA} strokeWidth={22} strokeLinecap="round" />
      <path d="M 225 -1410 L 300 -1640" stroke={BC} strokeWidth={12} strokeLinecap="round" />
      <path d="M 196 -1404 L 256 -1384" stroke={TINTA} strokeWidth={14} strokeLinecap="round" />
      <path d="M 160 -1040 L 220 -1380" stroke={TINTA} strokeWidth={60} strokeLinecap="round" />
      <path d="M 160 -1040 L 220 -1380" stroke={B} strokeWidth={48} strokeLinecap="round" />
      <circle cx={220} cy={-1385} r={30} fill={B} stroke={TINTA} strokeWidth={5} />
      {/* cabeza */}
      <rect x={-34} y={-1110} width={68} height={50} fill={BO} stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={-1170} r={72} fill={B} stroke={TINTA} strokeWidth={5} />
      <path d="M -60 -1132 Q -30 -1112 0 -1128 Q 30 -1112 60 -1132 Q 40 -1100 0 -1110 Q -40 -1100 -60 -1132 Z" fill={BO} stroke={TINTA} strokeWidth={4} />
      {triste ? (
        <>
          <path d="M -44 -1180 Q -28 -1168 -14 -1178 M 14 -1178 Q 28 -1168 44 -1180" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M -48 -1204 L -16 -1196 M 48 -1204 L 16 -1196" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
          <path transform="translate(52 -1160)" d="M 0 -14 Q 11 2 0 9 Q -11 2 0 -14 Z" fill="#8FD3FF" stroke={TINTA} strokeWidth={3} />
        </>
      ) : (
        <>
          <path d="M -44 -1176 Q -28 -1186 -14 -1176 M 14 -1176 Q 28 -1186 44 -1176" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M -48 -1200 L -14 -1208 M 48 -1200 L 14 -1208" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
        </>
      )}
      {/* gorra (kepí) */}
      <path d="M -66 -1226 L -56 -1290 H 56 L 66 -1226 Z" fill={BO} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -76 -1226 H 92 Q 92 -1206 60 -1206 H -76 Z" fill={BO} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={0} cy={-1258} r={12} fill={BC} stroke={TINTA} strokeWidth={3} />
      {/* la "pintura blanca" */}
      {mancha > 0 ? (
        <g transform={`translate(10 -1288) scale(${mancha})`}>
          <path
            d="M -50 0 Q -46 -20 -20 -16 Q -4 -30 18 -16 Q 46 -22 50 0 Q 54 30 34 34 L 30 90 Q 24 104 18 90 L 14 40 Q 0 46 -14 40 L -18 66 Q -24 78 -30 66 L -32 34 Q -56 26 -50 0 Z"
            fill="#FFFFFF"
            stroke={TINTA}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <ellipse cx={-10} cy={-2} rx={12} ry={6} fill="#E6EAF0" />
        </g>
      ) : null}
    </g>
  );
};

/** Poste de luz de madera con travesaño (x = base). Los cables salen de y = −1450. */
const Poste: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 22} y={-1560} width={44} height={1530} rx={10} fill="#8A5A3C" stroke={TINTA} strokeWidth={5} />
    <rect x={x - 130} y={-1470} width={260} height={32} rx={8} fill="#9A6440" stroke={TINTA} strokeWidth={5} />
    {[-110, 110].map((dx) => (
      <rect key={dx} x={x + dx - 10} y={-1500} width={20} height={34} rx={6} fill="#E6EAF0" stroke={TINTA} strokeWidth={4} />
    ))}
  </g>
);

/** Cable con comba entre dos postes. Altura del cable en x (para pararse encima). */
const CABLE = { x0: -1210, x1: 990, y: -1490, comba: 190 };
const yCable = (x: number) => {
  const u = (x - CABLE.x0) / (CABLE.x1 - CABLE.x0);
  return CABLE.y + 4 * CABLE.comba * u * (1 - u);
};
const Cables: React.FC = () => {
  const medio = (CABLE.x0 + CABLE.x1) / 2;
  const d = (dy: number) => `M ${CABLE.x0 - 1500} ${CABLE.y + dy + 60} Q ${CABLE.x0 - 750} ${CABLE.y + dy + 250} ${CABLE.x0} ${CABLE.y + dy} Q ${medio} ${CABLE.y + dy + 2 * CABLE.comba} ${CABLE.x1} ${CABLE.y + dy} Q ${CABLE.x1 + 750} ${CABLE.y + dy + 250} ${CABLE.x1 + 1500} ${CABLE.y + dy + 60}`;
  return (
    <g>
      <path d={d(0)} stroke={TINTA} strokeWidth={9} fill="none" />
      <path d={d(80)} stroke={TINTA} strokeWidth={7} fill="none" opacity={0.7} />
    </g>
  );
};

/** Carro deportivo rojo, recién lavado. (x, y) = donde tocan las llantas. */
const Deportivo: React.FC<{ x: number; y: number; escala?: number; brilla?: boolean }> = ({ x, y, escala = 1, brilla = true }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <ellipse cx={0} cy={0} rx={330} ry={22} fill="#000" opacity={0.18} />
    <path
      d="M -330 -56 Q -334 -100 -290 -112 L -150 -130 Q -90 -196 20 -198 Q 120 -196 190 -140 L 300 -120 Q 340 -110 336 -66 L 330 -40 H -324 Z"
      fill="#E5484D"
      stroke={TINTA}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d="M -110 -134 Q -60 -180 14 -182 V -134 Z" fill="#A9D6EE" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 30 -182 Q 110 -180 160 -134 H 30 Z" fill="#A9D6EE" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -320 -150 H -250 V -118" stroke={TINTA} strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M -320 -150 H -250 V -118" stroke="#C93C3C" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -240 -90 H 260" stroke="#FF8A8E" strokeWidth={10} strokeLinecap="round" />
    <rect x={300} y={-100} width={30} height={16} rx={7} fill="#FFE66D" stroke={TINTA} strokeWidth={3} />
    <path d="M -60 -160 Q -20 -176 10 -172" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
    {[-210, 210].map((rx) => (
      <g key={rx}>
        <circle cx={rx} cy={-40} r={46} fill="#2D3A4D" stroke={TINTA} strokeWidth={6} />
        <circle cx={rx} cy={-40} r={22} fill="#D7DCE4" stroke={TINTA} strokeWidth={3} />
      </g>
    ))}
    {brilla ? (
      <>
        <path d="M -150 -116 Q -40 -128 80 -120" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      </>
    ) : null}
  </g>
);

/** Letrero de pantalla completa tipo "20 MINUTOS DESPUÉS". */
const CartelTiempo: React.FC<{ texto: string; desde: number; dur: number }> = ({ texto, desde, dur }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= desde + dur) return null;
  const k = pop(tramo(frame, desde, 10));
  const sale = tramo(frame, desde + dur - 6, 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          background: "#FFD93D",
          border: `10px solid ${TINTA}`,
          borderRadius: 34,
          boxShadow: `0 14px 0 ${TINTA}`,
          padding: "30px 50px 36px",
          fontFamily: FUENTE_TITULO,
          fontSize: 104,
          lineHeight: 1.02,
          color: TINTA,
          textAlign: "center",
          whiteSpace: "pre-line",
          transform: `scale(${k * (1 - sale)}) rotate(-4deg)`,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

/** Bolsa de papel con panes asomando. (x, y) = mano que la sostiene. */
const BolsaPan: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <ellipse cx={-14} cy={-6} rx={30} ry={22} fill="#E9A85A" stroke={TINTA} strokeWidth={4} />
    <ellipse cx={16} cy={-14} rx={26} ry={20} fill="#F2C27A" stroke={TINTA} strokeWidth={4} />
    <path d="M -50 0 L -42 110 H 46 L 54 0 Z" fill="#D9B07A" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -50 0 H 54" stroke={TINTA} strokeWidth={5} />
    <path d="M -40 14 l 8 10 l 8 -10 l 8 10 l 8 -10 l 8 10 l 8 -10 l 8 10 l 8 -10 l 8 10 l 8 -10" stroke="#B88C56" strokeWidth={4} fill="none" />
  </g>
);

/** Muchas palomas comunes. `aparece(i)` 0–1 controla la llegada de cada una. */
type PosPaloma = { x: number; y: number; escala: number; voltear: boolean; semilla: number };
const bandada = (semilla: string, n: number, x0: number, x1: number, y0: number, y1: number, escala: number, prof = 0): PosPaloma[] =>
  new Array(n)
    .fill(0)
    .map((_, i) => {
      const y = y0 + random(`${semilla}-y-${i}`) * (y1 - y0);
      return {
        x: x0 + random(`${semilla}-x-${i}`) * (x1 - x0),
        y,
        escala: escala * (1 + prof * (y - y0) / Math.max(1, y1 - y0)),
        voltear: random(`${semilla}-v-${i}`) > 0.5,
        semilla: Math.floor(random(`${semilla}-s-${i}`) * 6),
      };
    })
    .sort((a, b) => a.y - b.y);

// ---------- 1. Gancho ----------

const CAMA = { x: -900, y: -232 };

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const paloma = g.t("01", 34); // "…convertido en paloma?"
  const michiHabla = g.t("02", -4);
  const juntos = g.fin("02", 4);
  const michi = { x: -420, altura: MICHI };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...enPaloma(CAMA.x, CAMA.y, 3.4) },
          { f: paloma, ...enPaloma(CAMA.x, CAMA.y, 3.0), curva: "rapido" },
          { f: michiHabla, ...plano("primer", michi), curva: "corte" },
          { f: juntos, x: -680, y: -330, zoom: 1.45, curva: "rapido" },
        ]}
        sacudidas={[{ f: paloma, fuerza: 12, dur: 10 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Paloma
              x={CAMA.x}
              y={CAMA.y}
              escala={EP}
              variante="tito"
              boca={g.boca("tito")}
              expresion={segun(frame, [[0, "sorprendido"], [paloma, "asustado"], [juntos, "asustado"]])}
              alas={segun(frame, [[0, "abiertas" as const], [paloma, "aleteo" as const], [paloma + 20, "plegadas" as const]])}
              mirar={segun(frame, [[0, -1], [g.t("01", 18), 0.6], [juntos, 1]])}
              sombra={false}
            />
            <Plumas x={CAMA.x - 20} y={CAMA.y - 100} desde={paloma} cantidad={7} semilla="g-pl" />
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-0.8}
            expresion={segun(frame, [[0, "dormido"], [michiHabla - 2, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [g.t("02", 20), "senalar"]])}
            movimientos={[{ tipo: "rebotar", desde: michiHabla, dur: 10 }]}
            semilla={2}
          />
        </Capa>
      </Escenario>
      <Gancho pregunta="FUERAS UNA PALOMA?" desde={0} dur={michiHabla} />
      <Destello desde={paloma} dur={7} color="#FFF3B0" />
      <Onomatopeya texto="¿¡PLUMAS!?" x={540} y={700} desde={paloma + 4} dur={michiHabla - paloma - 4} tam={150} color="#BCC5D6" rot={-6} />
      <Signo x={360} y={760} desde={juntos + 2} texto="!" />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="boing" desde={paloma} volumen={0.7} />
      <Sfx nombre="whoosh" desde={michiHabla} volumen={0.4} />
      <Sfx nombre="tension" desde={juntos} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Día 1: la mamá y la escoba ----------

const EscDia1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const curru = g.t("03");
  const narra = g.t("04");
  const mama = g.t("04", 37); // "le explicas todo a tu mamá en currucucú."
  const escoba = g.t("04", 120); // "Te saca a escobazos."
  const golpe1 = escoba + 12;
  const golpe2 = escoba + 26;
  const sale = golpe2 + 4;
  const P = { x: 0, y: 0 };
  // La paloma sale volando hacia la izquierda después del segundo escobazo
  const vuelo = salida(tramo(frame, sale, 26));
  const px = P.x - 720 * vuelo;
  const alto = 900 * vuelo;
  // Brazo de la mamá con la escoba, entra desde la derecha
  const entra = salida(tramo(frame, escoba, 10));
  const mano = { x: lerp(1500, 280, entra), y: -300 };
  const golpe = (f: number) => Math.max(0, Math.sin(clamp01((frame - f + 6) / 12) * Math.PI));
  const rotEscoba = -20 + 75 * Math.max(golpe(golpe1), golpe(golpe2));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...enPaloma(P.x, 0, 3.4) },
          { f: mama, ...enPaloma(P.x + 60, 0, 2.3), curva: "suave" },
          { f: escoba - 6, x: 180, y: -300, zoom: 1.25, curva: "rapido" },
          { f: sale, x: 160, y: -300, zoom: 1.25, curva: "lineal" },
          { f: sale + 22, x: -380, y: -560, zoom: 1.1, curva: "suave" },
        ]}
        sacudidas={[
          { f: golpe1, fuerza: 18, dur: 10 },
          { f: golpe2, fuerza: 22, dur: 12 },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <Paloma
              x={px}
              y={P.y}
              escala={EP}
              variante="tito"
              elevacion={alto}
              voltear={frame >= sale}
              boca={frame < narra ? g.boca("tito") : frame < escoba ? parloteo(frame) : "X"}
              expresion={segun(frame, [[0, "molesto"], [mama, "feliz"], [escoba, "sorprendido"], [golpe1, "asustado"]])}
              alas={segun(frame, [[0, "abiertas" as const], [curru + 30, "plegadas" as const], [mama, "abiertas" as const], [mama + 30, "plegadas" as const], [mama + 50, "abiertas" as const], [escoba, "plegadas" as const], [sale, "aleteo" as const]])}
              mirar={1}
              rot={frame >= golpe1 && frame < sale ? Math.sin(frame * 1.3) * 12 : frame >= sale ? -18 : 0}
            />
            <Plumas x={P.x} y={-120} desde={golpe1} cantidad={8} semilla="d1-a" />
            <Plumas x={P.x - 40} y={-140} desde={golpe2} cantidad={10} semilla="d1-b" />
            {frame >= escoba ? (
              <>
                <Escoba x={mano.x} y={mano.y} rot={rotEscoba} pivote={320} escala={0.8} />
                <BrazoMama x={mano.x} y={mano.y} escala={0.75} />
              </>
            ) : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1"]]} hasta={escoba} />
      <Onomatopeya texto="¡CURRUCUCÚ!" x={560} y={640} desde={curru + 2} dur={28} tam={130} color="#BCC5D6" rot={-6} />
      <Onomatopeya texto="currucú…" x={330} y={820} desde={mama + 6} dur={24} tam={90} color="#EDEDF2" rot={6} />
      <Onomatopeya texto="¡CURRUCUCÚ!" x={720} y={560} desde={mama + 34} dur={24} tam={110} color="#BCC5D6" rot={-8} />
      <Onomatopeya texto="¿¡CURRU!?" x={500} y={760} desde={mama + 60} dur={24} tam={130} color="#FFFFFF" rot={4} />
      <Onomatopeya texto="¡ZAS!" x={620} y={700} desde={golpe1} dur={14} tam={190} color="#FF8FA3" rot={-10} />
      <Onomatopeya texto="¡ZAS!" x={420} y={820} desde={golpe2} dur={18} tam={220} color="#FF8FA3" rot={8} />
      <LineasAccion desde={sale} dur={18} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={escoba} volumen={0.5} />
      <Sfx nombre="golpe" desde={golpe1} volumen={0.7} />
      <Sfx nombre="golpe" desde={golpe2} volumen={0.8} />
      <Sfx nombre="whoosh" desde={sale} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Día 3: la guerra civil por medio centímetro de pan ----------

const PAN3 = { x: 230 };
const BANDADA3 = bandada("d3", 50, -760, 820, -40, 100, EP * 0.95);

const EscDia3: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const P = g.t("05");
  const pan = P + 40; // "encuentras pan."
  const llegan = P + 93; // "Llegan cincuenta palomas de la nada:"
  const guerra = P + 170; // "guerra civil"
  const medio = P + 205; // "por medio centímetro."
  const titoX = lerp(-520, 40, suave(tramo(frame, 0, pan - 4)));
  const camina = frame < pan - 4;
  const nube = pop(tramo(frame, guerra, 10)) * 1.25;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="parque"
        camara={[
          { f: 0, x: -260, y: -260, zoom: 1.6 },
          { f: pan - 8, x: 0, y: -200, zoom: 1.9, curva: "lineal" },
          { f: pan, x: PAN3.x - 80, y: -80, zoom: 3.8, curva: "rapido" },
          { f: llegan, x: PAN3.x - 80, y: -80, zoom: 3.6, curva: "lineal" },
          { f: llegan + 14, x: 40, y: -560, zoom: 0.78, curva: "rapido" },
          { f: guerra, x: 120, y: -300, zoom: 1.25, curva: "rapido" },
          { f: medio, x: 160, y: -330, zoom: 1.55, curva: "corte" },
        ]}
        sacudidas={[
          { f: guerra, fuerza: 26, dur: 20 },
          { f: guerra + 18, fuerza: 18, dur: 16 },
          { f: medio + 6, fuerza: 10, dur: 30 },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            {BANDADA3.map((p, i) => {
              const llega = llegan + 4 + i * 1.1;
              if (frame < llega) return null;
              const q = tramo(frame, llega, 18);
              const cerca = Math.abs(p.x - 120) < 520;
              if (frame >= guerra + 4 && cerca) return null;
              return (
                <Paloma
                  key={i}
                  x={p.x}
                  y={p.y}
                  escala={p.escala}
                  voltear={p.voltear}
                  semilla={p.semilla}
                  elevacion={(1 - salida(q)) * 1700}
                  alas={q < 1 ? "aleteo" : "plegadas"}
                  expresion={frame >= guerra ? "molesto" : "neutral"}
                  mirar={0.6}
                  paso={q >= 1 ? frame * 0.4 + i : undefined}
                />
              );
            })}
            {frame < guerra + 4 ? (
              <Paloma
                x={titoX}
                escala={EP}
                variante="tito"
                paso={camina ? frame * 0.45 : undefined}
                picar={frame >= pan + 8 && frame < llegan ? Math.abs(Math.sin((frame - pan) / 5)) * 0.4 : 0}
                expresion={segun(frame, [[0, "neutral"], [pan, "feliz"], [llegan + 10, "sorprendido"], [llegan + 40, "molesto"]])}
                mirar={1}
              />
            ) : null}
            <NubePelea x={120} y={-170} escala={nube} />
            <Migaja x={PAN3.x} y={frame >= guerra ? -260 - Math.abs(Math.sin(frame / 3)) * 120 : 0} rot={frame >= guerra ? frame * 12 : 0} escala={0.9} />
            <Brillo x={PAN3.x + 30} y={-56} desde={pan} tam={26} />
            <Brillo x={PAN3.x - 30} y={-30} desde={pan + 4} tam={18} fase={1.5} />
            <Plumas x={120} y={-260} desde={guerra + 2} cantidad={10} semilla="d3-a" colores={["#BCC5D6", "#8F99AD", "#EDEDF2"]} />
            <Plumas x={60} y={-200} desde={guerra + 30} cantidad={10} semilla="d3-b" colores={["#C9CED8", "#B8A28E", "#F28C38"]} />
            <Plumas x={220} y={-240} desde={medio} cantidad={10} semilla="d3-c" colores={["#A9B4C8", "#6F7890", "#EDEDF2"]} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "3"]]} hasta={guerra} />
      <Onomatopeya texto="¡PAN!" x={540} y={700} desde={pan + 4} dur={llegan - pan - 4} tam={170} color="#F2C27A" rot={-6} />
      <Onomatopeya texto="¿¡DE DÓNDE SALIERON!?" x={540} y={760} desde={llegan + 20} dur={guerra - llegan - 20} tam={92} color="#FFFFFF" rot={4} />
      <Onomatopeya texto="¡GUERRA CIVIL!" x={540} y={560} desde={guerra + 2} dur={medio - guerra - 2} tam={150} color="#FF8FA3" rot={-6} />
      <TarjetaDato valor="0.5 cm" texto="de pan en disputa" desde={medio + 4} dur={g.duracion - medio - 4} color="#F2C27A" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={pan} volumen={0.6} />
      <Sfx nombre="whoosh" desde={llegan + 2} volumen={0.6} />
      {[0, 6, 12, 18, 24, 30].map((d) => (
        <Sfx key={d} nombre="pop" desde={llegan + 20 + d} volumen={0.3} />
      ))}
      <Sfx nombre="boom" desde={guerra} volumen={0.7} />
      <Sfx nombre="golpe" desde={guerra + 14} volumen={0.5} />
      <Sfx nombre="golpe" desde={guerra + 26} volumen={0.5} />
      <Sfx nombre="golpe" desde={medio + 10} volumen={0.5} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 4. Día 5: en la tiendita de Don Toño ----------

const EscDia5: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const P = g.t("06");
  const entra = P + 41; // "te metes a la tiendita."
  const tono = P + 92; // "Don Toño no sabe sacarte;"
  const aterriza = P + 158;
  const entraste = P + 186; // "ni por dónde entraste."
  const despues = g.fin("06", 6);
  const agotados = despues + 14;
  // Vuelo en ochos por la tienda; al final baja al piso en x = 330
  const ochoX = (f: number) => 150 + Math.sin(((f - entra) / 20) * 1.3) * 520;
  const ochoAlto = (f: number) => 560 + Math.sin(((f - entra) / 20) * 2.6) * 220;
  const llega = salida(tramo(frame, entra, 16));
  const baja = suave(tramo(frame, aterriza - 14, 14));
  const pXfinal = frame < aterriza - 14 ? lerp(1500, ochoX(frame), llega) : lerp(ochoX(aterriza - 14), 330, baja);
  const pAlto = frame < aterriza - 14 ? lerp(700, ochoAlto(frame), llega) : lerp(ochoAlto(aterriza - 14), 0, baja);
  const u = (frame - entra) / 20;
  const haciaIzq = Math.cos(u * 1.3) < 0;
  const tonoX = frame < tono ? -250 : -250 + Math.sin((frame - tono) / 14) * 220;
  const tonoAct = { x: frame >= agotados ? -190 : tonoX, altura: TONO };
  const manoTono = enCuerpo(tonoAct, [302, 162]);
  const volando = frame >= entra && frame < aterriza;
  const duda = frame >= aterriza && frame < agotados;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="tiendita"
        camara={[
          { f: 0, x: 0, y: -520, zoom: 1.05 },
          { f: entra, x: 300, y: -620, zoom: 0.95, curva: "suave" },
          { f: tono, x: 0, y: -560, zoom: 1.0, curva: "suave" },
          { f: aterriza, x: 120, y: -300, zoom: 1.6, curva: "suave" },
          { f: entraste, ...enPaloma(330, 0, 2.8), curva: "rapido" },
          { f: agotados, x: 0, y: -300, zoom: 1.55, curva: "corte" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="tono"
            {...tonoAct}
            mirar={segun(frame, [[0, 0], [entra, 0.8], [tono, haciaIzq ? -0.6 : 0.6], [aterriza, 0.8], [agotados, 0]])}
            expresion={segun(frame, [[0, "feliz"], [entra + 6, "sorprendido"], [tono, "asustado"], [aterriza, "molesto"], [agotados, "dormido"]])}
            pose={segun(frame, [[0, "normal"], [tono, "panico"], [aterriza, "senalar"], [agotados, "normal"]])}
            movimientos={[
              { tipo: "saltar", desde: tono + 10, dur: 18, altura: 90 },
              { tipo: "saltar", desde: tono + 38, dur: 18, altura: 110 },
              { tipo: "temblar", desde: agotados, dur: 60, fuerza: 3 },
            ]}
          />
          <Dibujo>
            {frame >= tono && frame < aterriza ? <Escoba x={manoTono.x} y={manoTono.y} rot={180 + Math.sin(frame / 3) * 40} pivote={150} escala={0.8} /> : null}
            {frame >= entra ? (
              <Paloma
                x={frame >= agotados ? 130 : pXfinal}
                escala={EP}
                variante="tito"
                elevacion={frame >= agotados ? 0 : pAlto}
                voltear={volando ? haciaIzq : duda ? Math.floor((frame - aterriza) / 16) % 2 === 0 : true}
                alas={volando ? "aleteo" : "plegadas"}
                expresion={segun(frame, [[0, "feliz"], [tono, "asustado"], [aterriza, "sorprendido"], [agotados, "dormido"]])}
                mirar={duda ? 1 : 0.6}
                rot={frame >= agotados ? 0 : volando ? -12 : 0}
              />
            ) : null}
            {frame >= agotados ? <Sudor x={tonoAct.x + 120} y={-480} desde={agotados} /> : null}
          </Dibujo>
          <EstrellasMareo x={150} y={-230} desde={agotados} />
          <EstrellasMareo x={tonoAct.x} y={-600} desde={agotados + 4} />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "5"]]} hasta={despues} />
      <Signo x={700} y={760} desde={entraste} dur={despues - entraste} texto="?" />
      <Onomatopeya texto="¡SHU! ¡SHU!" x={540} y={700} desde={tono + 8} dur={aterriza - tono - 8} tam={140} color="#FFFFFF" rot={-5} />
      <CartelTiempo texto={"20 MINUTOS\nDESPUÉS"} desde={despues} dur={18} />
      <Onomatopeya texto="¡AUXILIO…!" x={540} y={520} desde={agotados + 6} dur={g.duracion - agotados - 6} tam={130} color="#B9C2CF" rot={-4} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={entra} volumen={0.6} />
      <Sfx nombre="boing" desde={tono + 10} volumen={0.5} />
      <Sfx nombre="boing" desde={tono + 38} volumen={0.5} />
      <Sfx nombre="whoosh" desde={tono + 60} volumen={0.4} />
      <Sfx nombre="pop" desde={aterriza} volumen={0.5} />
      <Sfx nombre="ding" desde={despues} volumen={0.5} />
      <Sfx nombre="mareo" desde={agotados} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. Día 7: la abuelita y los 300 familiares ----------

const MAR7 = bandada("d7", 130, -1150, 1150, -50, 1050, EP * 0.85, 0.8);

const EscDia7: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const P = g.t("07");
  const abuelita = P + 43; // "una abuelita"
  const pan = P + 80; // "te da pan."
  const siguiente = P + 120; // "Al día siguiente"
  const familiares = P + 161; // "llegas con trescientos familiares."
  const chela = g.t("08");
  const ch = { x: -250, altura: CHELA };
  const manoLanza = enCuerpo(ch, [348, 240]);
  const manoBolsa = enCuerpo(ch, [112, 420]);
  const tito = { x: 160 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="parque"
        camara={[
          { f: 0, x: -60, y: -330, zoom: 1.35 },
          { f: abuelita, ...plano("medio", ch), curva: "suave" },
          { f: pan, x: -40, y: -200, zoom: 1.9, curva: "rapido" },
          { f: siguiente, x: -40, y: -300, zoom: 1.3, curva: "suave" },
          { f: familiares, x: -40, y: -300, zoom: 1.3, curva: "lineal" },
          { f: familiares + 24, x: 0, y: -160, zoom: 0.62, curva: "rapido" },
          { f: chela, ...plano("primer", ch), curva: "corte" },
        ]}
        sacudidas={[{ f: familiares + 4, fuerza: 14, dur: 20 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="chela"
            {...ch}
            boca={g.boca("chela")}
            mirar={segun(frame, [[0, 0.7], [familiares + 10, 0], [chela, 0.4]])}
            expresion={segun(frame, [[0, "feliz"], [familiares + 10, "sorprendido"], [chela, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [pan, "senalar"], [pan + 24, "normal"], [siguiente + 6, "senalar"], [familiares, "normal"]])}
            movimientos={[{ tipo: "temblar", desde: chela, dur: 80, fuerza: 4 }]}
          />
          <Dibujo>
            <BolsaPan x={manoBolsa.x} y={manoBolsa.y} escala={0.8} />
            {[0, 1, 2, 3, 4].map((i) => {
              const f0 = (frame < siguiente ? pan : siguiente + 6) + i * 3;
              const q = tramo(frame, f0, 18);
              if (q <= 0) return null;
              const destino = tito.x - 70 + i * 26;
              const px = lerp(manoLanza.x, destino, q);
              const py = lerp(manoLanza.y, -6, q) - Math.sin(q * Math.PI) * 140;
              return <Migaja key={i} x={px} y={py} escala={0.35} rot={q * 360 + i * 40} />;
            })}
            {frame >= familiares
              ? MAR7.map((p, i) => {
                  const k = pop(tramo(frame, familiares + (i % 40) * 0.5 + Math.floor(i / 40) * 3, 10));
                  if (k <= 0) return null;
                  if (Math.abs(p.x - ch.x) < 200 && p.y < 120) return null;
                  return (
                    <Paloma
                      key={i}
                      x={p.x}
                      y={p.y}
                      escala={p.escala * k}
                      voltear={p.x > ch.x}
                      semilla={p.semilla}
                      expresion={frame >= chela ? "picaro" : "feliz"}
                      mirar={0.8}
                      picar={Math.max(0, Math.sin(frame / 6 + i)) * 0.3}
                    />
                  );
                })
              : null}
            <Paloma
              x={tito.x}
              escala={EP}
              variante="tito"
              voltear
              picar={frame >= pan + 16 && frame < siguiente ? Math.abs(Math.sin((frame - pan) / 5)) * 0.6 : 0}
              expresion={segun(frame, [[0, "feliz"], [familiares, "picaro"]])}
              mirar={0.8}
            />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "7"], [siguiente, "8"]]} hasta={familiares + 24} />
      <TarjetaDato valor="300" texto="familiares" desde={familiares + 26} dur={chela - familiares - 26} color="#BCC5D6" />
      <Onomatopeya texto="¡AWW!" x={760} y={700} desde={pan + 18} dur={siguiente - pan - 18} tam={120} color="#FF8FA3" rot={8} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={pan + 2} volumen={0.4} />
      <Sfx nombre="ding" desde={pan + 18} volumen={0.4} />
      <Sfx nombre="whoosh" desde={siguiente} volumen={0.4} />
      <Sfx nombre="boom" desde={familiares + 2} volumen={0.5} />
      <Sfx nombre="tension" desde={familiares + 20} volumen={0.5} />
      <Sfx nombre="whoosh" desde={chela} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Día 15: la estatua del general ----------

const EscDia15: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const P = g.t("09");
  const estatua = P + 44; // "la estatua de un general"
  const guerras = P + 95; // "que sobrevivió tres guerras…"
  const llega = P + 112;
  const desayuno = P + 159; // "pero no a tu desayuno."
  const plop = P + 182;
  const gorra = { x: 0, y: -1290 };
  const q = suave(tramo(frame, llega, 30));
  const px = lerp(900, gorra.x, q);
  const alto = lerp(500, 0, q) + Math.sin(q * Math.PI) * 120;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="parque"
        camara={[
          { f: 0, x: 0, y: -300, zoom: 1.7 },
          { f: estatua, x: 0, y: -300, zoom: 1.6, curva: "lineal" },
          { f: guerras - 6, x: 0, y: -780, zoom: 0.72, curva: "suave" },
          { f: guerras + 6, x: -50, y: -1000, zoom: 1.7, curva: "rapido" },
          { f: desayuno, x: 0, y: -1290, zoom: 2.4, curva: "suave" },
          { f: plop + 30, x: 0, y: -1230, zoom: 2.0, curva: "suave" },
        ]}
        sacudidas={[{ f: plop, fuerza: 10, dur: 10 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Estatua x={0} mancha={pop(tramo(frame, plop, 8))} triste={frame >= plop + 14} />
            {[-90, -50, -10].map((mx, i) => (
              <Brillo key={mx} x={mx + 8} y={-990} desde={guerras + 8 + i * 8} tam={30} />
            ))}
            {frame >= llega ? (
              <Paloma
                x={px}
                y={gorra.y}
                escala={EP}
                variante="tito"
                voltear={frame < llega + 30}
                elevacion={alto}
                alas={frame < llega + 30 ? "aleteo" : "plegadas"}
                expresion={segun(frame, [[0, "feliz"], [desayuno, "picaro"], [plop - 6, "dormido"], [plop + 10, "feliz"]])}
                mirar={0.6}
                sombra={false}
              />
            ) : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "15"]]} hasta={guerras} />
      <TarjetaDato valor="3" texto="guerras sobrevividas" desde={guerras + 4} dur={desayuno - guerras - 4} color="#F2C84B" />
      <Onomatopeya texto="¡PLOP!" x={540} y={760} desde={plop} dur={g.duracion - plop} tam={200} color="#FFFFFF" rot={-8} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={estatua} volumen={0.4} />
      <Sfx nombre="ding" desde={guerras + 8} volumen={0.4} />
      <Sfx nombre="whoosh" desde={llega} volumen={0.5} />
      <Sfx nombre="tension" desde={desayuno} volumen={0.4} />
      <Sfx nombre="pop" desde={plop} volumen={0.8} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Día 30: el cortejo ----------

const NOVIA = { x: 900, y: 10 };

const EscDia30: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const P = g.t("10");
  const conquista = P + 43; // "conquistas a una paloma"
  const pecho = P + 95; // "inflando el pecho"
  const vueltas = P + 118;
  const refri = P + 150; // "y haciendo ruido de refri viejo."
  const funciona = g.t("10", 234); // "Funciona."
  const finVueltas = funciona - 6;
  // Vueltas alrededor de la novia (en profundidad)
  const th = frame < vueltas ? Math.PI : Math.PI + (Math.min(frame, finVueltas) - vueltas) * 0.075;
  const enVueltas = frame >= vueltas && frame < finVueltas;
  const tx = frame < vueltas ? NOVIA.x - 300 : frame >= finVueltas ? NOVIA.x - 300 : NOVIA.x + Math.cos(th) * 340;
  const ty = enVueltas ? NOVIA.y + Math.sin(th) * 70 : 0;
  const vaIzq = Math.sin(th) > 0;
  const atras = enVueltas && ty < NOVIA.y;
  const vibra = frame >= refri && frame < finVueltas ? Math.sin(frame * 3.1) * 5 : 0;
  const tito = (
    <Paloma
      x={tx + vibra}
      y={ty}
      escala={EP}
      variante="tito"
      voltear={enVueltas ? vaIzq : false}
      pecho={pop(tramo(frame, pecho, 14))}
      paso={enVueltas ? frame * 0.6 : undefined}
      boca={frame >= refri && frame < finVueltas ? (Math.floor(frame / 3) % 2 ? "D" : "C") : "X"}
      expresion={segun(frame, [[0, "feliz"], [conquista, "picaro"], [refri, "picaro"], [funciona, "feliz"]])}
      mirar={1}
    />
  );
  return (
    <AbsoluteFill>
      <Escenario
        lugar="parque"
        camara={[
          { f: 0, x: NOVIA.x - 150, y: -150, zoom: 2.0 },
          { f: conquista, x: NOVIA.x - 10, y: -120, zoom: 2.6, curva: "suave" },
          { f: pecho, ...enPaloma(NOVIA.x - 300, 0, 3.4), curva: "rapido" },
          { f: vueltas + 6, x: NOVIA.x, y: -150, zoom: 1.5, curva: "suave" },
          { f: refri, x: NOVIA.x, y: -140, zoom: 1.7, curva: "suave" },
          { f: funciona, x: NOVIA.x - 150, y: -130, zoom: 2.5, curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            {atras ? tito : null}
            <Paloma
              x={NOVIA.x}
              y={NOVIA.y}
              escala={EP}
              variante="novia"
              voltear={frame >= funciona}
              expresion={segun(frame, [[0, "neutral"], [pecho + 10, "molesto"], [refri + 20, "sorprendido"], [funciona, "feliz"]])}
              mirar={segun(frame, [[0, 0.6], [refri + 20, -1], [funciona, 0.6]])}
              picar={frame < pecho ? Math.max(0, Math.sin(frame / 8)) * 0.3 : 0}
            />
            {atras ? null : tito}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "30"]]} hasta={pecho} />
      <Onomatopeya texto="¡PUF!" x={360} y={700} desde={pecho + 4} dur={22} tam={150} color="#9A7FC4" rot={-8} />
      <Onomatopeya texto="BRRRRZZZ…" x={540} y={680} desde={refri + 6} dur={finVueltas - refri - 6} tam={120} color="#B9E7FA" rot={Math.sin(frame / 2) * 3} />
      <Corazones desde={funciona + 2} hasta={g.duracion} x={600} y={760} />
      <Destello desde={funciona} dur={7} color="#FFD1DC" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={pecho + 2} volumen={0.6} />
      <Sfx nombre="whoosh" desde={vueltas} volumen={0.3} />
      <Sfx nombre="mareo" desde={refri + 4} volumen={0.35} />
      <Sfx nombre="ding" desde={funciona} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 8. Día 60: Michi te persigue ----------

/** Posición de la paloma: camina, acelera un poquito, se detiene a esperar a Michi. */
const xPaloma60 = (frame: number, rapido: number, espera: number, sigue: number) => {
  let x = -1100;
  for (let f = 0; f < frame; f++) {
    x += f >= espera && f < sigue ? 0 : f >= rapido && f < rapido + 24 ? 7 : 3.8;
  }
  return x;
};

const EscDia60: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const P = g.t("11");
  const persigue = P + 46; // "Michi te persigue."
  const volar = P + 111; // "Podrías volar,"
  const rapido = P + 162; // "pero caminas apenas más rápido"
  const salto = rapido + 2;
  const esperanzas = P + 225; // "para darle esperanzas."
  const espera = esperanzas;
  const sigue = esperanzas + 30;
  const px = xPaloma60(frame, rapido, espera, sigue);
  // Michi va detrás; se acerca cuando la paloma espera
  const brecha = frame < espera ? 380 : lerp(380, 190, suave(tramo(frame, espera, 24)));
  const enSalto = frame >= salto && frame < salto + 24;
  const mx = enSalto ? px - lerp(380, 160, tramo(frame, salto, 24)) : frame >= salto + 24 && frame < espera ? px - 160 - tramo(frame, salto + 24, 30) * 220 : px - brecha;
  const corre = frame < salto || frame >= salto + 36;
  const brinco = corre ? -Math.abs(Math.sin(frame * 0.55)) * 26 : 0;
  const michi = { x: mx, y: brinco, altura: MICHI };
  const abiertas = frame >= volar && frame < volar + 22;
  const camX = (f: number) => xPaloma60(f, rapido, espera, sigue) - 170;
  const claves: ClaveCamara[] = [];
  for (let f = 0; f <= g.duracion; f += 10) claves.push({ f, x: camX(f), y: -300, zoom: 1.25, curva: "lineal" });
  return (
    <AbsoluteFill>
      <Escenario lugar="parque" camara={claves} sacudidas={[{ f: salto + 24, fuerza: 16, dur: 12 }]}>
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            mirar={1}
            expresion={segun(frame, [[0, "picaro"], [salto + 24, "molesto"], [espera + 10, "picaro"]])}
            pose={segun(frame, [[0, "senalar"], [salto, "panico"], [salto + 24, "normal"], [espera, "senalar"]])}
            movimientos={[{ tipo: "saltar", desde: salto, dur: 24, altura: 200 }]}
            semilla={3}
          />
          <Dibujo>
            <Paloma
              x={px}
              escala={EP}
              variante="tito"
              paso={frame >= espera && frame < sigue ? undefined : frame * (frame >= rapido && frame < rapido + 24 ? 0.7 : 0.45)}
              alas={abiertas ? "abiertas" : "plegadas"}
              expresion={segun(frame, [[0, "neutral"], [volar, "feliz"], [volar + 22, "picaro"], [espera, "picaro"]])}
              mirar={segun(frame, [[0, 1], [persigue, -1], [volar, 0], [rapido, -1], [espera, -1], [sigue, 1]])}
            />
          </Dibujo>
          <Polvo x={mx} desde={salto + 24} />
          {[0, 14, 28, 42, 56, 70, 84, 98, 112, 126, 140, 154].map((d) => {
            const f0 = persigue + d;
            return f0 < salto || (f0 >= salto + 36 && f0 < espera) ? <Polvo key={d} x={mx - 120} desde={f0} ancho={0.35} /> : null;
          })}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "60"]]} hasta={persigue} />
      <LineasAccion desde={persigue} dur={24} />
      <Onomatopeya texto="NAAAH" x={700} y={720} desde={volar + 8} dur={26} tam={130} color="#FFFFFF" rot={8} />
      <Onomatopeya texto="¡CASI!" x={380} y={780} desde={salto + 22} dur={30} tam={170} color="#FF8FA3" rot={-8} />
      <Onomatopeya texto="¡TÚ PUEDES!" x={720} y={700} desde={espera + 8} dur={g.duracion - espera - 8} tam={110} color="#B4F08C" rot={6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={persigue} volumen={0.5} />
      <Sfx nombre="whoosh" desde={volar} volumen={0.4} />
      <Sfx nombre="boing" desde={salto} volumen={0.6} />
      <Sfx nombre="golpe" desde={salto + 24} volumen={0.6} />
      <Sfx nombre="ding" desde={espera + 8} volumen={0.4} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 9. Giro: Día 365, el cable y el deportivo ----------

const PERCHA = { x: -110 };
const CARRO = { y: 250 };

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const P = g.t("12");
  const vuela = P + 60;
  const cable = P + 74; // "estás en un cable."
  const abajo = P + 129; // "Abajo estacionan un deportivo recién lavado."
  const llega = abajo + 8;
  const lavado = P + 186; // "recién lavado"
  const mira = g.fin("12", -4);
  const yP = yCable(PERCHA.x);
  const carroX = lerp(-1900, 60, salida(tramo(frame, llega, 34)));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...enPaloma(PERCHA.x, yP, 3.4) },
          { f: cable, ...enPaloma(PERCHA.x, yP, 3.1), curva: "lineal" },
          { f: cable + 14, x: -100, y: yP - 150, zoom: 1.15, curva: "rapido" },
          { f: abajo, x: -100, y: yP - 100, zoom: 1.1, curva: "lineal" },
          { f: llega + 10, x: 0, y: 0, zoom: 1.0, curva: "suave" },
          { f: lavado, x: 40, y: 80, zoom: 1.5, curva: "suave" },
          { f: mira, ...enPaloma(PERCHA.x, yP, 3.2), curva: "corte" },
          { f: g.duracion, ...enPaloma(PERCHA.x, yP, 3.9), curva: "lineal" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <Poste x={CABLE.x0} />
            <Poste x={CABLE.x1} />
            <Cables />
            <Deportivo x={carroX} y={CARRO.y} />
            {[0, 1, 2, 3].map((i) => (
              <Brillo key={i} x={-160 + i * 130} y={CARRO.y - 150 + (i % 2) * 40} desde={lavado + i * 5} tam={44} fase={i} />
            ))}
            <Paloma
              x={PERCHA.x}
              y={yP}
              escala={EP}
              variante="tito"
              sombra={false}
              expresion={segun(frame, [[0, "dormido"], [cable, "feliz"], [abajo + 30, "sorprendido"], [mira, "picaro"]])}
              mirar={segun(frame, [[0, 0.5], [abajo, -0.6], [mira, 0.8]])}
              picar={frame >= mira ? 0.25 : 0}
            />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "365"]]} volar={vuela} />
      <Onomatopeya texto="¡RECIÉN LAVADO!" x={540} y={680} desde={lavado + 4} dur={mira - lavado - 4} tam={100} color="#FFFFFF" rot={-4} />
      <Signo x={560} y={560} desde={mira + 4} texto="!" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={vuela} volumen={0.5} />
      <Sfx nombre="whoosh" desde={llega} volumen={0.7} />
      <Sfx nombre="ding" desde={lavado + 2} volumen={0.6} />
      <Sfx nombre="tension" desde={mira} volumen={0.6} />
      <Sfx nombre="whoosh" desde={g.salida} volumen={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 10. Remate: para esto naciste ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const apunta = g.fin("13", 4);
  const suelta = apunta + 12;
  const cierre = suelta + 16;
  const yP = yCable(PERCHA.x);
  const caida = Math.pow(tramo(frame, suelta, 22), 2);
  const gota = { x: PERCHA.x - 30, y: lerp(yP - 30, CARRO.y - 150, caida) };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...enPaloma(PERCHA.x, yP, 3.9) },
          { f: apunta, ...enPaloma(PERCHA.x, yP, 3.4), curva: "suave" },
          { f: suelta + 4, x: 0, y: -620, zoom: 0.62, curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <Poste x={CABLE.x0} />
            <Poste x={CABLE.x1} />
            <Cables />
            <Deportivo x={60} y={CARRO.y} />
            <Paloma
              x={PERCHA.x}
              y={yP}
              escala={EP}
              variante="tito"
              sombra={false}
              boca={g.boca("tito")}
              lagrima={frame < apunta}
              expresion={segun(frame, [[0, "feliz"], [apunta, "picaro"]])}
              mirar={0.6}
              rot={frame >= apunta ? -20 * suave(tramo(frame, apunta, 8)) : 0}
            />
            {frame >= suelta && frame < cierre + 10 ? (
              <path
                transform={`translate(${gota.x} ${gota.y}) scale(3.2)`}
                d="M 0 -18 Q 13 2 0 12 Q -13 2 0 -18 Z"
                fill="#FFFFFF"
                stroke={TINTA}
                strokeWidth={3}
              />
            ) : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="whoosh" desde={suelta} volumen={0.6} />
      <Cierre desde={cierre} frase="PARA ESTO NACISTE" />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  "dia-1": EscDia1,
  "dia-3": EscDia3,
  "dia-5": EscDia5,
  "dia-7": EscDia7,
  "dia-15": EscDia15,
  "dia-30": EscDia30,
  "dia-60": EscDia60,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
