import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-010-novia-en-navidad/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Corazones, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho } from "../componentes/texto/Textos";
import { Destello, EstrellasMareo, LineasAccion, Onomatopeya, Particulas, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import {
  ArbolNavidad,
  CanastaTamales,
  CarritoJuguete,
  Celular,
  enCuerpo,
  Escoba,
  MesaComedor,
  Mosca,
  Persona,
  Plato,
  PUNTOS_TITO,
  Refresco,
  Regalo,
  Sudor,
  Zzz,
} from "../objetos/Objetos";

/*
 * qps-010-novia-en-navidad — ¿Qué pasaría si tuvieras novia para la cena navideña?
 * Reloj "HORA 1 → HORA 8" arriba (CartelDia con etiqueta HORA); Bit narra en off y Tito es "tú".
 * Casi todo pasa en el fondo `comedor`. La familia (novia, mamá, papá, tío, primitos) son personas de relleno sin diálogo
 * (`Pariente`); la única secundaria con voz es la Abuela Chela. Giro: todo era un sueño y Tito está en la mesa de los niños.
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);
const caida = Easing.bezier(0.5, 0, 0.9, 0.6);

const TITO = 580;
const MICHI = 470;
const CHELA = 480;

/** Puerta del comedor (capa p = 0.85): dónde se ve, en el plano de los personajes, con la cámara en `camX`. */
const puertaEn = (camX: number) => 1050 + 0.15 * camX;

// ---------- La familia (personas de relleno con accesorios) ----------

type PropsPariente = {
  x: number;
  y?: number;
  escala?: number;
  color: string;
  semilla: number;
  brazos?: "abajo" | "arriba" | "uno";
  cara?: "normal" | "asco" | "feliz";
  voltear?: boolean;
  rot?: number;
  pelo?: "largo" | "chongo";
  bigote?: boolean;
  gorro?: boolean;
  mono?: string;
  zigzag?: string;
  mandil?: boolean;
  mejillas?: boolean;
  corona?: string;
};

const PELOS = ["#3B2A1E", "#1F1B2E", "#7A4B2A", "#C98F3E", "#5A3E2B"];
const peloDe = (semilla: number) => PELOS[Math.floor(random(`pers-h-${semilla}`) * PELOS.length)];

const Pariente: React.FC<PropsPariente> = (p) => {
  const { x, y = 0, escala = 1, semilla, voltear = false, rot = 0 } = p;
  const pelo = peloDe(semilla);
  const local = `translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala})`;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <g transform={local}>
        {p.pelo === "largo" ? (
          <path d="M -96 -470 Q -112 -566 0 -548 Q 112 -566 96 -470 L 116 -300 Q 0 -280 -116 -300 Z" fill={pelo} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
        ) : null}
        {p.pelo === "chongo" ? <circle cx={0} cy={-548} r={44} fill={pelo} stroke={TINTA} strokeWidth={4} /> : null}
      </g>
      <Persona x={x} y={y} escala={escala} color={p.color} brazos={p.brazos} cara={p.cara} semilla={semilla} voltear={voltear} />
      <g transform={local}>
        {p.zigzag ? (
          <>
            <path d="M -84 -300 l 21 -18 l 21 18 l 21 -18 l 21 18 l 21 -18 l 21 18 l 21 -18 l 21 18" stroke={p.zigzag} strokeWidth={9} fill="none" strokeLinejoin="round" />
            <circle cx={-40} cy={-232} r={9} fill={p.zigzag} />
            <circle cx={0} cy={-218} r={9} fill={p.zigzag} />
            <circle cx={40} cy={-232} r={9} fill={p.zigzag} />
          </>
        ) : null}
        {p.mandil ? (
          <>
            <path d="M -60 -330 H 60 L 70 -130 H -70 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
            <rect x={-30} y={-240} width={60} height={44} rx={8} fill="#FFB0C8" stroke={TINTA} strokeWidth={3} />
          </>
        ) : null}
        {p.mejillas ? (
          <>
            <circle cx={-48} cy={-418} r={13} fill="#FF8FA3" opacity={0.6} />
            <circle cx={48} cy={-418} r={13} fill="#FF8FA3" opacity={0.6} />
          </>
        ) : null}
        {p.pelo === "largo" ? <path d="M -40 -458 l -10 -10 M -30 -460 l -4 -12 M 40 -458 l 10 -10 M 30 -460 l 4 -12" stroke={TINTA} strokeWidth={5} strokeLinecap="round" /> : null}
        {p.mono ? (
          <g transform="translate(58 -520) rotate(20)">
            <path d="M 0 0 L -40 -26 L -40 26 Z M 0 0 L 40 -26 L 40 26 Z" fill={p.mono} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
            <circle cx={0} cy={0} r={12} fill={p.mono} stroke={TINTA} strokeWidth={4} />
          </g>
        ) : null}
        {p.bigote ? (
          <path d="M -46 -408 Q -24 -436 0 -414 Q 24 -436 46 -408 Q 24 -396 0 -404 Q -24 -396 -46 -408 Z" fill={pelo} stroke={TINTA} strokeWidth={3} />
        ) : null}
        {p.gorro ? (
          <>
            <path d="M -86 -482 Q -70 -600 40 -612 Q 120 -612 150 -540 Q 90 -570 60 -520 L 86 -482 Z" fill="#E5484D" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
            <rect x={-98} y={-504} width={196} height={38} rx={19} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
            <circle cx={150} cy={-540} r={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
          </>
        ) : null}
        {p.corona ? (
          <path d="M -80 -488 L -80 -548 L -48 -516 L -16 -560 L 16 -516 L 48 -560 L 80 -516 L 80 -488 Z" fill={p.corona} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
        ) : null}
      </g>
    </g>
  );
};

/** Mano del pariente en el mundo (`lado` 1 = la que levanta con brazos "uno"). */
const manoDe = (p: { x: number; y?: number; escala?: number; voltear?: boolean }, lado: 1 | -1, arriba: boolean) => {
  const e = p.escala ?? 1;
  const s = p.voltear ? -1 : 1;
  return { x: p.x + s * lado * (arriba ? 90 : 86) * e, y: (p.y ?? 0) + (arriba ? -530 : -160) * e };
};

const NOVIA = { color: "#E5484D", semilla: 127, pelo: "largo" as const, mono: "#FFD93D", zigzag: "#FFFFFF", mejillas: true, escala: 1 };
const MAMA = { color: "#AF7AC5", semilla: 111, pelo: "chongo" as const, mandil: true, escala: 1.05 };
const PAPA = { color: "#3D8BE5", semilla: 113, bigote: true, escala: 1.1 };
const TIO = { color: "#5FB36B", semilla: 104, bigote: true, gorro: true, escala: 1.12 };

// ---------- Piezas del episodio ----------

/** Destellos de "limpio": estrellitas que aparecen y giran. Va en un <Dibujo>. */
const Brillos: React.FC<{ puntos: [number, number][]; desde: number }> = ({ puntos, desde }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {puntos.map(([bx, by], i) => {
        const t = frame - desde - i * 4;
        if (t < 0) return null;
        const v = ((t % 30) / 30) * Math.PI;
        const k = Math.sin(v) * 1.2;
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

/** Alfombra roja que se desenrolla de x0 a x1 (`q` 0–1). Piso en y = 0. Va en un <Dibujo>. */
const AlfombraRoja: React.FC<{ x0: number; x1: number; q: number }> = ({ x0, x1, q }) => {
  if (q <= 0) return null;
  const xf = x0 + (x1 - x0) * q;
  const a = Math.min(x0, xf);
  const r = 34 * (1 - q) + 12;
  return (
    <g>
      <path d={`M ${a} 10 H ${Math.max(x0, xf)} L ${Math.max(x0, xf) + 40} 110 H ${a - 40} Z`} fill="#D93A3A" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${a - 14} 34 H ${Math.max(x0, xf) + 14}`} stroke="#F2C84B" strokeWidth={6} />
      <path d={`M ${a - 30} 86 H ${Math.max(x0, xf) + 30}`} stroke="#F2C84B" strokeWidth={6} />
      {q < 1 ? <ellipse cx={xf} cy={60} rx={r} ry={60} fill="#B82E2E" stroke={TINTA} strokeWidth={5} /> : null}
    </g>
  );
};

/** Plato hondo blanco (vajilla de las visitas). Va en un <Dibujo>. */
const PlatoFino: React.FC<{ x: number; y: number; rot?: number; escala?: number }> = ({ x, y, rot = 0, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <ellipse cx={0} cy={0} rx={70} ry={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
    <ellipse cx={0} cy={-2} rx={44} ry={12} fill="none" stroke="#7FB7E6" strokeWidth={4} />
  </g>
);

/** Sillón de la sala: `parte` "atras" (respaldo, antes de los actores) o "frente" (asiento y brazos, después). Piso en y = 0. */
const Sillon: React.FC<{ x: number; ancho?: number; parte: "atras" | "frente" }> = ({ x, ancho = 1200, parte }) =>
  parte === "atras" ? (
    <g>
      <rect x={x - ancho / 2} y={-600} width={ancho} height={460} rx={70} fill="#7A68B0" stroke={TINTA} strokeWidth={5} />
      {[-1, 0, 1].map((k) => (
        <rect key={k} x={x + (k * ancho) / 3 - ancho / 6 + 20} y={-560} width={ancho / 3 - 40} height={320} rx={50} fill="#8C7BC4" />
      ))}
    </g>
  ) : (
    <g>
      <rect x={x - ancho / 2 - 20} y={-230} width={ancho + 40} height={222} rx={40} fill="#6A589F" stroke={TINTA} strokeWidth={5} />
      <rect x={x - ancho / 2 + 60} y={-230} width={ancho - 120} height={44} rx={20} fill="#8C7BC4" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={x + s * (ancho / 2) - 80} y={-420} width={160} height={412} rx={60} fill="#7A68B0" stroke={TINTA} strokeWidth={5} />
        </g>
      ))}
    </g>
  );

/** Álbum de fotos: cerrado (`abierto` 0) o abierto de par en par (1). (x, y) = centro. Va en un <Dibujo>. */
const Album: React.FC<{ x: number; y: number; escala?: number; abierto: number }> = ({ x, y, escala = 1, abierto }) => {
  const a = clamp01(abierto);
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {a > 0 ? (
        <g>
          <rect x={-240 * a} y={-150} width={240 * a} height={300} rx={10} fill="#FFF6E4" stroke={TINTA} strokeWidth={5} />
          {a > 0.6 ? (
            <>
              <rect x={-200} y={-110} width={150} height={110} rx={6} fill="#BFE7FB" stroke={TINTA} strokeWidth={3} />
              <rect x={-200} y={20} width={150} height={100} rx={6} fill="#FFD9E6" stroke={TINTA} strokeWidth={3} />
            </>
          ) : null}
        </g>
      ) : null}
      <rect x={0} y={-150} width={240} height={300} rx={10} fill={a > 0.5 ? "#FFF6E4" : "#B5653A"} stroke={TINTA} strokeWidth={5} />
      {a > 0.5 ? (
        <>
          <rect x={40} y={-110} width={160} height={120} rx={6} fill="#CFEFFF" stroke={TINTA} strokeWidth={3} />
          <ellipse cx={120} cy={-20} rx={50} ry={20} fill="#3D8BE5" />
          <rect x={40} y={40} width={160} height={80} rx={6} fill="#FFF1B8" stroke={TINTA} strokeWidth={3} />
        </>
      ) : (
        <text x={120} y={14} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={44} fill="#FFE07A">
          FOTOS
        </text>
      )}
      <rect x={-6} y={-150} width={12} height={300} fill="#8A5A3C" />
    </g>
  );
};

/** Tamal en su hoja. (x, y) = base al centro; ~150 de ancho. Va en un <Dibujo>. */
const Tamal: React.FC<{ x: number; y: number; rot?: number; escala?: number }> = ({ x, y, rot = 0, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -80 -6 Q -86 -50 -50 -66 L 70 -70 Q 96 -40 80 -6 Z" fill="#C9DB8A" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-58} y={-60} width={118} height={50} rx={24} fill="#FFD66B" stroke={TINTA} strokeWidth={4} />
    <path d="M -40 -40 q 20 -8 40 0 M 4 -30 q 18 -8 36 0" stroke="#E8B84B" strokeWidth={4} fill="none" />
  </g>
);

/** Bolsita de plástico de gasolinera, arrugada, con papitas y un chicle asomándose. (x, y) = asas. Va en un <Dibujo>. */
const BolsaGasolinera: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -50 10 Q -60 -20 -30 -20 Q -10 -20 -16 20 M 50 10 Q 60 -20 30 -20 Q 10 -20 16 20" stroke={TINTA} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M -50 10 Q -60 -20 -30 -20 Q -10 -20 -16 20 M 50 10 Q 60 -20 30 -20 Q 10 -20 16 20" stroke="#F4F4F4" strokeWidth={8} fill="none" strokeLinecap="round" />
    {/* papitas y chicle */}
    <path d="M -46 50 L -40 -10 Q -10 -22 18 -10 L 22 50 Z" fill="#F2C84B" stroke={TINTA} strokeWidth={4} />
    <path d="M -40 -10 l 7 -8 l 7 8 l 7 -8 l 7 8 l 7 -8 l 7 8 l 7 -8 l 7 8" stroke="#F2C84B" strokeWidth={5} fill="none" />
    <rect x={18} y={6} width={40} height={60} rx={8} fill="#FF8FA3" stroke={TINTA} strokeWidth={4} transform="rotate(12 38 36)" />
    <path
      d="M -80 20 Q -70 10 -40 16 Q 0 4 40 16 Q 70 10 80 20 Q 96 120 70 200 Q 0 216 -70 200 Q -96 120 -80 20 Z"
      fill="#F4F4F4"
      stroke={TINTA}
      strokeWidth={5}
      strokeLinejoin="round"
      opacity={0.95}
    />
    <path d="M -50 60 l 20 30 l -10 40 M 30 50 l -14 40 l 24 30 M -10 150 l 30 20" stroke="#C9CED6" strokeWidth={5} fill="none" strokeLinecap="round" />
    {/* ticket */}
    <g transform="translate(60 150) rotate(-14)">
      <rect x={0} y={0} width={70} height={110} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
      <path d="M 10 20 h 50 M 10 36 h 40 M 10 52 h 46" stroke="#9AA3B2" strokeWidth={4} />
      <text x={35} y={92} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={22} fill={TINTA}>
        $37
      </text>
    </g>
  </g>
);

/** Bufanda tejida a mano que sale del regalo. (x, y) = punta de abajo; sube `largo` px. Va en un <Dibujo>. */
const Bufanda: React.FC<{ x: number; y: number; largo: number }> = ({ x, y, largo }) => {
  const frame = useCurrentFrame();
  if (largo <= 0) return null;
  const pasos = Math.max(1, Math.floor(largo / 40));
  return (
    <g>
      {new Array(pasos).fill(0).map((_, i) => {
        const yy = y - i * 40;
        const dx = Math.sin(i / 1.6 + frame / 6) * 40;
        return <rect key={i} x={x + dx - 36} y={yy - 40} width={72} height={42} rx={8} fill={i % 2 ? "#FFFFFF" : "#E5484D"} stroke={TINTA} strokeWidth={4} />;
      })}
      <text x={x + Math.sin(pasos / 1.6 + frame / 6) * 40} y={y - pasos * 40 - 10} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={56} fill="#FF5D73" stroke={TINTA} strokeWidth={5} paintOrder="stroke">
        ♥
      </text>
    </g>
  );
};

/** Anillo de boda flotando. Va en un <Dibujo>. */
const Anillo: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <ellipse cx={0} cy={0} rx={50} ry={44} fill="none" stroke={TINTA} strokeWidth={22} />
    <ellipse cx={0} cy={0} rx={50} ry={44} fill="none" stroke="#F2C84B" strokeWidth={13} />
    <path d="M -22 -50 L 0 -80 L 22 -50 Z" fill="#BFF3FF" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/** Campana de boda. Va en un <Dibujo>. */
const Campana: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -60 40 Q -60 -60 0 -70 Q 60 -60 60 40 L 74 56 H -74 Z" fill="#FFE07A" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={64} r={14} fill="#F2C84B" stroke={TINTA} strokeWidth={4} />
    <path d="M -10 -70 q 10 -24 20 0" stroke={TINTA} strokeWidth={6} fill="none" />
  </g>
);

/** Copa de ponche. (x, y) = base. Va en un <Dibujo>. */
const Copa: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -40 -150 H 40 Q 40 -80 0 -76 Q -40 -80 -40 -150 Z" fill="#E5484D" stroke={TINTA} strokeWidth={4} />
    <path d="M -40 -150 H 40" stroke={TINTA} strokeWidth={4} />
    <path d="M 0 -76 V -10 M -30 0 H 30" stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
  </g>
);

/** Fuegos artificiales recortados a la ventana del comedor (capa p = 0.85). Va en un <Dibujo>. */
const FuegosVentana: React.FC<{ x: number; desde: number }> = ({ x, desde }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const y = -900;
  return (
    <g>
      <defs>
        <clipPath id="fuegos-ventana">
          <rect x={x - 220} y={y - 230} width={440} height={460} rx={12} />
        </clipPath>
      </defs>
      <g clipPath="url(#fuegos-ventana)">
        {[0, 1, 2].map((i) => {
          const t = (frame - desde + i * 17) % 50;
          const cx = x - 120 + i * 120;
          const cy = y - 120 + (i % 2) * 60;
          const r = t * 4;
          const c = ["#FFD93D", "#FF8FA3", "#7CF5FF"][i];
          return (
            <g key={i} opacity={1 - t / 50}>
              {new Array(10).fill(0).map((_, k) => {
                const a = (k / 10) * Math.PI * 2;
                return <circle key={k} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={7} fill={c} />;
              })}
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** Grieta que aparece en el cuadro de bodas de la pared (capa p = 0.85, cuadro en x ≈ −1050, y ≈ −1020). Va en un <Dibujo>. */
const GrietaBoda: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const q = clamp01((frame - desde) / 8);
  if (q <= 0) return null;
  return (
    <path
      d="M -1110 -1200 L -1070 -1110 L -1110 -1050 L -1040 -990 L -1080 -920 L -1030 -840"
      stroke="#1F1B2E"
      strokeWidth={9}
      fill="none"
      strokeLinejoin="round"
      strokeDasharray={600}
      strokeDashoffset={600 * (1 - q)}
    />
  );
};

/** Luces de fiesta que barren la pantalla (encima de <Noche>). */
const LucesFiesta: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const colores = ["#FF5D73", "#FFD93D", "#4FC3F7", "#B388FF", "#8BE07A"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {colores.map((c, i) => {
        const x = 540 + Math.sin(frame / 14 + i * 1.7) * 480;
        const y = 1100 + Math.cos(frame / 11 + i * 2.3) * 600;
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              left: x - 220,
              top: y - 220,
              width: 440,
              height: 440,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${c}AA 0%, ${c}00 70%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Medidor de "llenura" en pantalla: 0–100 % verde/naranja, más de 100 % rojo y temblando. */
const MedidorLlenura: React.FC<{ desde: number; hasta: number; valor: number }> = ({ desde, hasta, valor }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || frame >= hasta) return null;
  const entra = pop(clamp01(t / 10));
  const lleno = Math.min(1, valor / 100);
  const pasado = valor > 100;
  const temblor = pasado ? Math.sin(frame * 2.3) * 8 : 0;
  const color = pasado ? "#E5484D" : valor >= 90 ? "#F28C38" : "#5FB36B";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 140 + temblor,
          top: 520,
          width: 800,
          transform: `scale(${entra}) rotate(-2deg)`,
          fontFamily: FUENTE_TITULO,
        }}
      >
        <div style={{ fontSize: 56, color: "#FFFFFF", WebkitTextStroke: `10px ${TINTA}`, paintOrder: "stroke", marginBottom: 8 }}>LLENURA</div>
        <div style={{ height: 90, background: "#FFFFFF", border: `8px solid ${TINTA}`, borderRadius: 45, overflow: "hidden", position: "relative" }}>
          <div style={{ width: `${lleno * 100}%`, height: "100%", background: color }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, color: TINTA }}>
            {Math.round(valor)} %
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Foto polaroid congelada en pantalla (el centro queda transparente: se ve la escena). */
const Polaroid: React.FC<{ desde: number; hasta?: number; pie: string }> = ({ desde, hasta = Infinity, pie }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || frame >= hasta) return null;
  const k = 1.08 - 0.08 * salida(clamp01(t / 10));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", transform: `scale(${k}) rotate(-3deg)` }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 220,
          width: 960,
          height: 1020,
          border: "40px solid #FFFFFF",
          borderBottom: "190px solid #FFFFFF",
          boxShadow: `0 0 0 8px ${TINTA}, 0 24px 0 8px rgba(0,0,0,0.25)`,
          borderRadius: 6,
        }}
      />
      <div style={{ position: "absolute", left: 60, top: 1120, width: 960, textAlign: "center", fontFamily: FUENTE_TITULO, fontSize: 76, color: TINTA }}>{pie}</div>
    </AbsoluteFill>
  );
};

/** Velo de sueño: bordes blancos difuminados con brillitos. */
const VeloSueno: React.FC<{ hasta: number }> = ({ hasta }) => {
  const frame = useCurrentFrame();
  if (frame >= hasta) return null;
  const sale = clamp01((frame - hasta + 6) / 6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - sale, background: "radial-gradient(ellipse at center, rgba(255,255,255,0) 40%, rgba(255,240,250,0.95) 75%)" }} />
  );
};

/** Mesita de los niños, con mantel de papel hasta el piso y su tarjetita. Va DESPUÉS de los actores. Piso en y = 0. */
const MesitaNinos: React.FC<{ x: number; ancho?: number; cartel: number }> = ({ x, ancho = 900, cartel }) => (
  <g>
    <rect x={x - ancho / 2} y={-184} width={ancho} height={30} rx={10} fill="#F28C38" stroke={TINTA} strokeWidth={5} />
    <path d={`M ${x - ancho / 2 - 10} -160 H ${x + ancho / 2 + 10} L ${x + ancho / 2 + 26} -8 H ${x - ancho / 2 - 26} Z`} fill="#8BE07A" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    {repetir(x - ancho / 2 + 40, x + ancho / 2 - 40, 90).map((px, i) => (
      <circle key={px} cx={px} cy={-96 + (i % 2) * 36} r={16} fill={["#FFD93D", "#FF8FA3", "#4FC3F7"][i % 3]} />
    ))}
    {cartel > 0 ? (
      <g transform={`translate(${x} -184) scale(${cartel})`}>
        <path d="M -190 0 L -170 -110 H 170 L 190 0 Z" fill="#FFFBEF" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <text x={0} y={-62} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={34} fill="#E5484D">
          MESA DE
        </text>
        <text x={0} y={-22} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={34} fill={TINTA}>
          LOS NIÑOS
        </text>
      </g>
    ) : null}
  </g>
);

const repetir = (desde: number, hasta: number, paso: number): number[] => {
  const xs: number[] = [];
  for (let v = desde; v <= hasta; v += paso) xs.push(v);
  return xs;
};

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -200, altura: TITO };
  const michi = { x: 330, altura: MICHI };
  const novia = g.t("01", 26); // "…llevo novia"
  const cena = g.t("01", 46); // "…a la cena?"
  const reaccion = g.t("02", -4);
  const manoAbajo = enCuerpo(tito, PUNTOS_TITO.manoDer.normal);
  const manoSenalar = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  const mano = frame < novia ? manoAbajo : manoSenalar;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x + 60, altura: TITO }) },
          { f: novia, ...plano("primer", tito), x: tito.x + 60, zoom: 2.0, curva: "rapido" },
          { f: cena, ...plano("medio", { x: tito.x + 80, altura: TITO }), curva: "suave" },
          { f: reaccion, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
        ]}
        sacudidas={[{ f: reaccion, fuerza: 18, dur: 14 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-0.7}
            expresion={segun(frame, [[0, "neutral"], [reaccion, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [reaccion, "panico"]])}
            movimientos={[{ tipo: "saltar", desde: reaccion, dur: 16, altura: 140 }]}
            semilla={2}
          />
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.3], [novia, 0.5]])}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "feliz"], [novia, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [novia, "senalar"]])}
            movimientos={[{ tipo: "rebotar", desde: novia, dur: 12 }]}
          />
          <Dibujo>
            <Celular x={mano.x} y={mano.y - 30 * mano.k} escala={1.1 * mano.k} rot={frame < novia ? -15 : 15} brillo={0.4} />
          </Dibujo>
          <Signo x={michi.x} y={-600} desde={reaccion + 4} texto="?" />
        </Capa>
      </Escenario>
      {/* El gancho tiene que estar en pantalla desde el frame 0 */}
      <Gancho pregunta="TUVIERAS NOVIA PARA LA CENA NAVIDEÑA?" desde={0} dur={g.duracion} />
      <Corazones desde={6} hasta={reaccion} x={420} y={1100} />
      <Onomatopeya texto="¡¿QUÉ?!" x={560} y={760} desde={reaccion + 2} dur={g.duracion - reaccion - 2} tam={160} color="#FF8FA3" rot={-6} />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="ding" desde={novia} volumen={0.5} />
      <Sfx nombre="boing" desde={reaccion} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Hora 1: avisas que llevas novia… y la familia limpia como si viniera el presidente ----------

const EscHora1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const avisas = g.t("03", 30); // "avisas que llevas novia"
  const novia = g.t("03", 60); // "…novia."
  const limpia = g.t("03", 91); // "Tu familia limpia"
  const presidente = g.t("03", 140); // "…al presidente"
  const tito = { x: 880, altura: TITO };
  const chela = { x: -430, altura: CHELA };
  const limpiando = frame >= limpia && frame < presidente;
  const mamaX = limpiando ? Math.sin((frame - limpia) / 4) * 120 : 0;
  const papaX = 360 + (limpiando ? Math.sin((frame - limpia) / 3 + 1) * 60 : 0);
  const salto = (d: number) => (frame >= novia + d && frame < novia + d + 12 ? -Math.sin(((frame - novia - d) / 12) * Math.PI) * 90 : 0);
  const quietos = frame >= novia && frame < limpia;
  const alfombra = salida(clamp01((frame - presidente) / 24));
  const escoba = limpiando ? Math.sin((frame - limpia) / 2) * 35 : 10;
  const trapo = manoDe({ x: papaX, ...PAPA }, 1, true);
  const platoChela = enCuerpo(chela, [262, 418]);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: 220 }), zoom: 0.92 },
          { f: avisas, ...plano("medio", { x: tito.x, altura: TITO }), curva: "rapido" },
          { f: novia + 2, ...plano("conjunto", { x: -40 }), curva: "corte" },
          { f: limpia, ...plano("general", { x: 0 }), zoom: 0.86, curva: "rapido" },
          { f: presidente - 4, ...plano("general", { x: 0 }), zoom: 0.86, curva: "lineal" },
          { f: presidente, ...plano("general", { x: 420 }), zoom: 0.84, curva: "suave" },
        ]}
        sacudidas={[
          { f: novia + 2, fuerza: 14, dur: 10 },
          { f: limpia, fuerza: 8, dur: presidente - limpia },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <AlfombraRoja x0={puertaEn(420) - 60} x1={-700} q={alfombra} />
          </Dibujo>
          <Actor
            personaje="chela"
            {...chela}
            mirar={segun(frame, [[0, 0.6], [limpia, 0.9]])}
            expresion={segun(frame, [[0, "feliz"], [novia, "sorprendido"], [limpia, "picaro"], [presidente, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [novia, "panico"], [limpia, "normal"]])}
            movimientos={[{ tipo: "rebotar", desde: novia, dur: 12 }]}
            semilla={3}
          />
          <Dibujo>
            {frame >= limpia ? <PlatoFino x={platoChela.x + 30} y={platoChela.y - 20} rot={limpiando ? Math.sin(frame / 2) * 20 : 0} escala={1.1} /> : null}
            <Escoba x={mamaX + 80} y={-150} rot={escoba} escala={1} />
            <Pariente
              {...MAMA}
              x={mamaX}
              y={salto(2)}
              brazos={limpiando ? "abajo" : quietos ? "arriba" : "abajo"}
              cara={frame >= presidente ? "feliz" : "normal"}
            />
            <Pariente {...PAPA} x={papaX} y={salto(6)} brazos={limpiando || frame >= presidente ? "uno" : quietos ? "arriba" : "abajo"} cara={frame >= presidente ? "feliz" : "normal"} voltear />
            {limpiando ? <rect x={trapo.x - 40} y={trapo.y - 30} width={80} height={60} rx={14} fill="#7CD3FF" stroke={TINTA} strokeWidth={4} transform={`rotate(${Math.sin(frame / 2) * 30} ${trapo.x} ${trapo.y})`} /> : null}
            <Brillos
              desde={limpia + 20}
              puntos={[
                [-520, -900],
                [-200, -300],
                [140, -600],
                [520, -1000],
                [-640, -420],
                [300, -260],
                [700, -760],
              ]}
            />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={-0.6}
            expresion={segun(frame, [[0, "feliz"], [avisas, "picaro"], [presidente, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [avisas, "senalar"], [novia + 10, "normal"], [presidente, "pensar"]])}
          />
          <Polvo x={0} y={0} desde={limpia + 4} ancho={1.6} />
          <Polvo x={360} y={0} desde={limpia + 24} ancho={1.2} />
          {quietos ? <Signo x={0} y={-720} desde={novia + 2} dur={limpia - novia - 2} texto="!" /> : null}
          {quietos ? <Signo x={-430} y={-640} desde={novia + 4} dur={limpia - novia - 4} texto="!" /> : null}
          {frame >= presidente + 20 ? <Signo x={tito.x} y={-720} desde={presidente + 20} texto="?" /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "HORA"]]} />
      <Corazones desde={avisas + 4} hasta={novia} x={540} y={1050} />
      <LineasAccion desde={limpia} dur={presidente - limpia} />
      <Onomatopeya texto="¡A LIMPIAR!" x={540} y={700} desde={limpia} dur={presidente - limpia} tam={150} color="#7CD3FF" rot={-6} />
      <Destello desde={presidente} dur={8} color="#FFF3B0" />
      <Sello texto="BIENVENIDO, SR. PRESIDENTE" tipo="si" desde={presidente + 10} dur={g.duracion - presidente - 10} y={640} rot={-6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={avisas + 4} volumen={0.4} />
      <Sfx nombre="golpe" desde={novia + 2} volumen={0.5} />
      {[0, 12, 24, 36].map((d) => (
        <Sfx key={d} nombre="whoosh" desde={limpia + d} volumen={0.3} />
      ))}
      <Sfx nombre="ding" desde={presidente} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Hora 2: llega la novia · "¿cómo te fijaste en él?" ----------

const EscHora2: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const mija = g.t("04"); // "Ay, mija,"
  const fijaste = g.t("04", 48); // "¿y cómo te fijaste en él?"
  const tito2 = g.t("05"); // "Sí, ¿cómo le hiciste?"
  const CAM = 760;
  const puerta = puertaEn(CAM);
  const abre = clamp01((frame - 2) / 8);
  const entra = salida(clamp01((frame - 8) / 30));
  const novia = { ...NOVIA, x: puerta - 380 * entra };
  const chela = { x: 470, altura: CHELA };
  const abrazo = frame >= mija + 6 && frame < fijaste;
  const tito = { x: -260, altura: TITO };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: CAM }), zoom: 1.05 },
          { f: mija + 4, ...plano("medio", { x: 560, altura: 540 }), curva: "suave" },
          { f: fijaste, ...plano("conjunto", { x: 240 }), zoom: 0.88, curva: "rapido" },
          { f: tito2 - 2, ...plano("primer", tito), x: tito.x + 30, curva: "corte" },
        ]}
        sacudidas={[{ f: tito2, fuerza: 8, dur: 8 }]}
      >
        {/* la puerta de la calle se abre (en la capa de la pared) */}
        <Capa p={0.85}>
          <Dibujo>
            {abre > 0 ? (
              <g>
                <rect x={850} y={-1130} width={400} height={1070} rx={8} fill="#232C5E" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <circle key={i} cx={900 + i * 80} cy={-1000 + (i % 2) * 90} r={6} fill="#FFFFFF" />
                ))}
                <rect x={850} y={-1130} width={400 * (1 - 0.8 * abre)} height={1070} rx={8} fill="#B5653A" />
              </g>
            ) : null}
          </Dibujo>
        </Capa>
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0.9], [tito2, 0.2]])}
            expresion={segun(frame, [[0, "feliz"], [fijaste + 30, "sorprendido"], [tito2 + 10, "neutral"]])}
            pose={segun(frame, [[0, "normal"], [tito2, "pensar"]])}
          />
          <Actor
            personaje="chela"
            {...chela}
            boca={g.boca("chela")}
            voltear={frame >= fijaste}
            mirar={segun(frame, [[0, 0.9], [fijaste, 0.9]])}
            expresion={segun(frame, [[0, "feliz"], [fijaste, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [mija, "panico"], [fijaste, "senalar"]])}
            movimientos={[
              { tipo: "caminar", desde: mija, dur: 14, dx: 150 },
              { tipo: "temblar", desde: mija + 14, dur: fijaste - mija - 20, fuerza: 5 },
              { tipo: "caminar", desde: fijaste, dur: 12, dx: -40 },
            ]}
            semilla={3}
          />
          <Dibujo>
            <g transform={abrazo ? `rotate(${Math.sin(frame / 3) * 3} ${novia.x} 0)` : undefined}>
              <Pariente {...novia} brazos={abrazo ? "arriba" : "abajo"} cara="feliz" voltear />
            </g>
          </Dibujo>
          {frame >= tito2 ? <Signo x={tito.x + 40} y={-720} desde={tito2 + 4} texto="?" /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "2", "HORA"]]} />
      <Onomatopeya texto="¡DING DONG!" x={600} y={760} desde={2} dur={30} tam={130} color="#FFD93D" rot={6} />
      <Corazones desde={mija + 10} hasta={fijaste} x={640} y={900} />
      <Sfx nombre="ding" desde={2} volumen={0.6} />
      <Sfx nombre="ding" desde={10} volumen={0.4} />
      <Sfx nombre="whoosh" desde={10} volumen={0.4} />
      <Sfx nombre="pop" desde={mija + 14} volumen={0.5} />
      <Sfx nombre="whoosh" desde={fijaste} volumen={0.4} />
      <Sfx nombre="boing" desde={tito2} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Hora 3: el álbum · la foto de la cubeta ----------

const FOTO = 2600;

const EscHora3: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const album = g.t("06", 35); // "tu mamá saca el álbum"
  const abre = g.t("06", 66);
  const cubeta = g.t("06", 88); // "Ya te vio bañándote en una cubeta"
  const regreso = g.fin("06", 6);
  const SENTADO = 0;
  const mama = { ...MAMA, x: -360, y: SENTADO };
  const novia = { ...NOVIA, x: -20, y: SENTADO };
  const tito = { x: 340, y: SENTADO, altura: TITO };
  const bebe = { x: FOTO + 20, y: -500, altura: 330 };
  const albumK = pop(clamp01((frame - album) / 10));
  const abierto = salida(clamp01((frame - abre) / 12));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }), zoom: 0.95 },
          { f: album - 4, ...plano("conjunto", { x: 0 }), zoom: 0.97, curva: "lineal" },
          { f: album, ...plano("medio", { x: -200, altura: 470 }), curva: "rapido" },
          { f: cubeta - 1, x: FOTO, y: -800, zoom: 1.25, curva: "corte" },
          { f: cubeta + 50, x: FOTO, y: -760, zoom: 1.45, curva: "suave" },
          { f: regreso, ...plano("medio", { x: 300, altura: 420 }), curva: "corte" },
        ]}
        sacudidas={[{ f: regreso, fuerza: 12, dur: 12 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Sillon x={0} parte="atras" />
            {/* la foto del recuerdo (lejos, fuera del cuadro de la sala) */}
            <rect x={FOTO - 470} y={-1380} width={940} height={1240} rx={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={8} />
            <rect x={FOTO - 420} y={-1330} width={840} height={930} fill="#BFE7FB" />
            {repetir(FOTO - 420, FOTO + 340, 120).flatMap((tx) =>
              repetir(-1330, -520, 120).map((ty) => <rect key={`${tx}/${ty}`} x={tx + 4} y={ty + 4} width={112} height={112} rx={8} fill="#D8F2FF" />),
            )}
          </Dibujo>
          <Actor personaje="tito" {...bebe} mirar={0} expresion="feliz" pose="panico" movimientos={[{ tipo: "rebotar", desde: cubeta, dur: 12 }]} />
          <Dibujo>
            {/* cubeta, espuma y patito */}
            <path d={`M ${FOTO - 200} -560 H ${FOTO + 240} L ${FOTO + 190} -400 H ${FOTO - 150} Z`} fill="#3D8BE5" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
            <rect x={FOTO - 214} y={-584} width={468} height={36} rx={16} fill="#5FA3F0" stroke={TINTA} strokeWidth={6} />
            {[-180, -120, 160, 220].map((dx, i) => (
              <circle key={dx} cx={FOTO + dx} cy={-596 - (i % 2) * 24 + Math.sin(frame / 6 + i) * 6} r={26 + (i % 2) * 8} fill="#FFFFFF" stroke="#BFE7FB" strokeWidth={4} />
            ))}
            <g transform={`translate(${FOTO + 300} ${-470 + Math.sin(frame / 7) * 10})`}>
              <ellipse cx={0} cy={0} rx={60} ry={42} fill="#FFD93D" stroke={TINTA} strokeWidth={5} />
              <circle cx={-34} cy={-50} r={34} fill="#FFD93D" stroke={TINTA} strokeWidth={5} />
              <path d="M -66 -52 L -96 -44 L -66 -38 Z" fill="#F28C38" stroke={TINTA} strokeWidth={4} />
              <circle cx={-40} cy={-58} r={5} fill={TINTA} />
            </g>
            <text x={FOTO} y={-220} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={84} fill={TINTA}>
              TITO, 1 AÑO
            </text>
          </Dibujo>
          <Dibujo>
            <Pariente {...mama} brazos="abajo" cara="feliz" />
            <Pariente {...novia} brazos="abajo" cara={frame >= abre ? "feliz" : "normal"} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={-0.6}
            expresion={segun(frame, [[0, "feliz"], [album + 8, "asustado"], [regreso, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [album + 8, "panico"], [regreso, "panico"]])}
            movimientos={[{ tipo: "temblar", desde: regreso, dur: 30, fuerza: 6 }]}
          />
          <Dibujo>
            <Sillon x={0} parte="frente" />
            {albumK > 0 ? <Album x={-260} y={-250} escala={0.8 * albumK} abierto={abierto} /> : null}
            {frame >= regreso ? (
              <>
                <ellipse cx={tito.x - 50} cy={tito.y - 420} rx={22} ry={14} fill="#FF5D73" opacity={0.7} />
                <ellipse cx={tito.x + 50} cy={tito.y - 420} rx={22} ry={14} fill="#FF5D73" opacity={0.7} />
              </>
            ) : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "3", "HORA"]]} hasta={cubeta} />
      <Onomatopeya texto="¡NOOO!" x={760} y={640} desde={album + 8} dur={cubeta - album - 10} tam={140} color="#FF8FA3" rot={8} />
      <Particulas tipo="burbujas" desde={cubeta} hasta={regreso} cantidad={40} />
      <Onomatopeya texto="¡AWWW!" x={540} y={560} desde={cubeta + 10} dur={regreso - cubeta - 10} tam={150} color="#FFB0C8" rot={-6} />
      <Onomatopeya texto="TRÁGAME, TIERRA" x={540} y={700} desde={regreso + 2} dur={g.duracion - regreso - 2} tam={110} color="#FFD93D" rot={-4} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={album} volumen={0.6} />
      <Sfx nombre="tension" desde={album + 8} volumen={0.4} />
      <Sfx nombre="whoosh" desde={abre} volumen={0.4} />
      <Sfx nombre="boing" desde={cubeta} volumen={0.6} />
      <Sfx nombre="golpe" desde={regreso} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. Hora 4: el tío y la boda · ni sabes su segundo apellido ----------

const EscHora4: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tio = g.t("07", 41); // "tu tío pregunta por la boda"
  const boda = g.t("07", 70);
  const apellido = g.t("07", 109); // "Ni sabes su segundo apellido"
  const tioP = { ...TIO, x: -560 };
  const tito = { x: -40, altura: TITO };
  const novia = { ...NOVIA, x: 380 };
  const copa = manoDe(tioP, 1, frame >= tio);
  const cabeza = enCuerpo(tito, PUNTOS_TITO.cabeza);
  const flotan = (d: number) => clamp01((frame - boda - d) / 40);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: -60 }), zoom: 0.95 },
          { f: tio, ...plano("medio", { x: tioP.x + 80, altura: 600 }), curva: "rapido" },
          { f: boda, ...plano("conjunto", { x: -80 }), zoom: 0.95, curva: "suave" },
          { f: apellido, ...plano("primer", tito), x: tito.x, zoom: 2.4, curva: "rapido" },
        ]}
        sacudidas={[{ f: apellido, fuerza: 16, dur: 14 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Pariente {...tioP} brazos={frame >= tio ? "uno" : "abajo"} cara="feliz" />
            {frame >= tio ? <Copa x={copa.x} y={copa.y + 60} escala={0.9} /> : null}
            <Pariente {...novia} brazos="abajo" cara={frame >= apellido ? "normal" : "feliz"} voltear />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, -0.6], [boda, 0.6], [apellido, 0]])}
            expresion={segun(frame, [[0, "feliz"], [tio + 20, "sorprendido"], [apellido, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [apellido, "panico"]])}
            movimientos={[{ tipo: "temblar", desde: apellido, dur: 40, fuerza: 6 }]}
          />
          <Dibujo>
            <MesaComedor x={-60} ancho={1500} />
            <CanastaTamales x={-320} y={-300} escala={0.7} />
            <Plato x={-40} y={-300} escala={0.8} />
            <Plato x={380} y={-300} escala={0.8} />
            <Refresco x={180} y={-300} escala={0.7} />
            {/* anillos y campanas de boda que flotan sobre la mesa */}
            {frame >= boda ? (
              <>
                <Anillo x={-300} y={-420 - flotan(0) * 520} escala={pop(clamp01((frame - boda) / 10))} />
                <Campana x={60} y={-460 - flotan(6) * 560} escala={pop(clamp01((frame - boda - 6) / 10))} rot={Math.sin(frame / 4) * 14} />
                <Anillo x={300} y={-400 - flotan(12) * 500} escala={0.8 * pop(clamp01((frame - boda - 12) / 10))} />
              </>
            ) : null}
            {frame >= apellido ? <Sudor x={cabeza.x + 90} y={cabeza.y + 20} desde={apellido} /> : null}
          </Dibujo>
          {frame >= apellido ? <Signo x={tito.x} y={-760} desde={apellido + 2} texto="?" /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "4", "HORA"]]} />
      <Onomatopeya texto="¿PA' CUÁNDO LA BODA?" x={540} y={700} desde={tio + 6} dur={apellido - tio - 8} tam={100} color="#FFD93D" rot={-5} />
      <Sello texto="¿SEGUNDO APELLIDO?" tipo="no" desde={apellido + 8} dur={g.duracion - apellido - 8} y={640} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={tio} volumen={0.5} />
      <Sfx nombre="ding" desde={boda} volumen={0.5} />
      <Sfx nombre="ding" desde={boda + 12} volumen={0.4} />
      <Sfx nombre="tension" desde={apellido} volumen={0.6} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 6. Hora 5: "ya está llena" · otros tres tamales ----------

const EscHora5: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const llena = g.t("08", 36); // "tu novia ya está llena"
  const reto = g.t("09"); // "¿Llena?"
  const sirvo = g.t("09", 31); // "Ahorita te sirvo"
  const tamales = [g.t("09", 76), g.t("09", 92), g.t("09", 108)]; // "otros tres tamales"
  const tito = { x: -330, altura: TITO };
  const novia = { ...NOVIA, x: 40 };
  const chela = { x: 540, altura: CHELA, voltear: true };
  const caidos = tamales.filter((t) => frame >= t + 8).length;
  const llenura = frame < llena ? 40 : frame < reto ? 40 + 60 * clamp01((frame - llena) / 20) : 100 + caidos * 100;
  const tiembla = caidos >= 3 ? Math.sin(frame / 2) * 4 : 0;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: 60 }), zoom: 1.0 },
          { f: llena, ...plano("medio", { x: novia.x, altura: 540 }), curva: "rapido" },
          { f: reto - 1, ...plano("primer", chela), x: chela.x - 20, curva: "corte" },
          { f: sirvo, ...plano("conjunto", { x: 160 }), zoom: 0.95, curva: "rapido" },
          { f: tamales[2] + 12, ...plano("medio", { x: novia.x + 40, altura: 600 }), curva: "suave" },
        ]}
        sacudidas={tamales.map((t) => ({ f: t + 8, fuerza: 8, dur: 8 }))}
      >
        <Capa p={1}>
          <Dibujo>
            <g transform={`rotate(${tiembla} ${novia.x} 0)`}>
              <Pariente {...novia} brazos={frame >= llena && frame < reto + 20 ? "uno" : "abajo"} cara={caidos >= 2 ? "asco" : "feliz"} />
            </g>
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.6}
            expresion={segun(frame, [[0, "feliz"], [reto, "sorprendido"], [tamales[2], "asustado"]])}
            pose="normal"
          />
          <Dibujo>
            <MesaComedor x={-130} ancho={940} />
            <Plato x={tito.x} y={-300} escala={0.8} />
            <PlatoFino x={novia.x} y={-312} escala={1.3} />
            {tamales.map((t, i) => {
              const q = caida(clamp01((frame - t) / 8));
              if (frame < t) return null;
              const destino = -330 - i * 52;
              return <Tamal key={i} x={novia.x + (i % 2 ? 12 : -10) + tiembla * (i + 1)} y={-1300 + (destino + 1300) * q} rot={(i - 1) * 8 + tiembla * i} escala={1.1} />;
            })}
          </Dibujo>
          <Actor
            personaje="chela"
            {...chela}
            boca={g.boca("chela")}
            mirar={segun(frame, [[0, 0.6], [reto, 0.2], [sirvo, 0.8]])}
            expresion={segun(frame, [[0, "feliz"], [reto, "picaro"], [sirvo, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [reto, "pensar"], [sirvo, "senalar"]])}
            movimientos={[{ tipo: "rebotar", desde: reto, dur: 10 }]}
            semilla={3}
          />
          <Dibujo>
            <CanastaTamales x={chela.x + 120} y={-40} escala={0.75} cartel="TAMALES" />
          </Dibujo>
          {caidos >= 3 ? <EstrellasMareo x={novia.x} y={-620} desde={tamales[2] + 12} /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "5", "HORA"]]} hasta={reto - 1} />
      <MedidorLlenura desde={llena} hasta={reto - 1} valor={llenura} />
      <MedidorLlenura desde={tamales[0] + 8} hasta={g.duracion} valor={llenura} />
      {tamales.map((t, i) => (
        <Onomatopeya key={i} texto="+1" x={380 + i * 160} y={560 - i * 40} desde={t + 8} dur={22} tam={130} color="#FFD66B" rot={-8 + i * 8} />
      ))}
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={llena + 20} volumen={0.4} />
      <Sfx nombre="tension" desde={reto} volumen={0.5} />
      {tamales.map((t) => (
        <Sfx key={t} nombre="pop" desde={t + 8} volumen={0.7} />
      ))}
      <Sfx nombre="mareo" desde={tamales[2] + 12} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Hora 6: regalo hecho a mano vs. bolsa de gasolinera ----------

const EscHora6: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const regala = g.t("10", 35); // "ella te regala algo hecho a mano"
  const abre = g.t("10", 62);
  const tu = g.t("10", 100); // "Tú,"
  const bolsa = g.t("10", 119); // "una bolsa de gasolinera"
  const novia = { ...NOVIA, x: -40 };
  const tito = { x: 360, altura: TITO };
  const manoNovia = manoDe({ ...novia, voltear: false }, 1, false);
  const manoTito = enCuerpo(tito, PUNTOS_TITO.manoIzq.normal);
  const regaloK = pop(clamp01((frame - regala) / 10));
  const abierto = salida(clamp01((frame - abre) / 10));
  const bufanda = Math.min(420, Math.max(0, frame - abre - 4) * 14);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: -150 }), zoom: 0.9 },
          { f: regala - 6, ...plano("conjunto", { x: -120 }), zoom: 0.92, curva: "lineal" },
          { f: regala, ...plano("medio", { x: 120, altura: 560 }), curva: "rapido" },
          { f: tu - 1, x: manoTito.x - 10, y: manoTito.y + 60, zoom: 2.7, curva: "corte" },
          { f: bolsa + 30, x: manoTito.x - 40, y: manoTito.y - 30, zoom: 2.2, curva: "suave" },
        ]}
        sacudidas={[{ f: tu, fuerza: 10, dur: 8 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <ArbolNavidad x={-560} escala={1} />
            <Regalo x={-760} y={0} escala={0.7} color="#3D8BE5" />
            <Regalo x={-380} y={0} escala={0.55} color="#8BE07A" liston="#E5484D" />
            <Pariente {...novia} brazos={frame >= regala ? "uno" : "abajo"} cara={frame >= bolsa + 20 ? "normal" : "feliz"} />
            {regaloK > 0 ? (
              <>
                <Regalo x={manoNovia.x + 120} y={manoNovia.y + 40} escala={0.9 * regaloK} color="#E5484D" liston="#FFD93D" abierto={abierto} />
                {frame < tu ? <Bufanda x={manoNovia.x + 120} y={manoNovia.y - 130} largo={bufanda} /> : null}
              </>
            ) : null}
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, -0.6], [tu, 0.1]])}
            expresion={segun(frame, [[0, "feliz"], [abre, "sorprendido"], [tu, "picaro"]])}
            pose="normal"
          />
          <Dibujo>
            {frame >= tu ? <BolsaGasolinera x={manoTito.x} y={manoTito.y} escala={0.9} rot={Math.sin(frame / 10) * 6} /> : null}
            {frame >= bolsa ? <Mosca x={manoTito.x + Math.cos(frame / 7) * 160} y={manoTito.y + 80 + Math.sin(frame / 7) * 70} escala={0.5} rot={Math.sin(frame / 3) * 10} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "6", "HORA"]]} hasta={tu - 1} />
      <Corazones desde={abre} hasta={tu - 1} x={480} y={900} />
      <Destello desde={abre} dur={6} color="#FFF3B0" />
      <Onomatopeya texto="¡HECHO A MANO!" x={540} y={620} desde={abre + 6} dur={tu - abre - 8} tam={120} color="#FF8FA3" rot={-6} />
      <Onomatopeya texto="¿...?" x={760} y={640} desde={bolsa} dur={g.duracion - bolsa} tam={160} color="#FFFFFF" rot={8} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={regala} volumen={0.6} />
      <Sfx nombre="ding" desde={abre} volumen={0.6} />
      <Sfx nombre="golpe" desde={tu} volumen={0.6} />
      <Sfx nombre="whoosh" desde={bolsa} volumen={0.3} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 8. Hora 7: papá baila · su matrimonio… y sus rodillas ----------

const EscHora7: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const baila = g.t("11", 33); // "tu papá baila"
  const matrimonio = g.t("11", 76); // "Arriesga su matrimonio…"
  const rodillas = g.t("11", 131); // "y sus rodillas"
  const crack = g.t("11", 150);
  const bailando = frame >= baila && frame < crack;
  const paso = Math.floor((frame - baila) / 8);
  const papa = {
    ...PAPA,
    x: bailando ? Math.sin((frame - baila) / 6) * 90 : 0,
    y: frame >= rodillas ? 160 * clamp01((frame - rodillas) / 8) : bailando ? -Math.abs(Math.sin((frame - baila) / 4)) * 50 : 0,
  };
  const rot = frame >= crack ? -6 : bailando ? Math.sin((frame - baila) / 5) * 14 : 0;
  const mama = { ...MAMA, x: -680 };
  const tito = { x: 560, altura: TITO };
  const novia = { ...NOVIA, x: 860 };
  const rodilla = { x: papa.x + 30, y: -90 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: 60 }), zoom: 0.95 },
          { f: baila, ...plano("medio", { x: 0, altura: 600 }), curva: "rapido" },
          { f: matrimonio - 1, x: -900, y: -780, zoom: 1.2, curva: "corte" },
          { f: rodillas - 2, x: -920, y: -760, zoom: 1.28, curva: "lineal" },
          { f: rodillas - 1, ...plano("medio", { x: 40, altura: 560 }), curva: "corte" },
          { f: crack, x: 20, y: -300, zoom: 1.9, curva: "rapido" },
        ]}
        sacudidas={[
          { f: matrimonio + 14, fuerza: 8, dur: 8 },
          { f: crack, fuerza: 22, dur: 16 },
        ]}
      >
        <Capa p={0.85}>
          <Dibujo>
            <GrietaBoda desde={matrimonio + 14} />
          </Dibujo>
        </Capa>
        <Capa p={1}>
          <Dibujo>
            <Pariente {...mama} brazos={frame >= matrimonio ? "arriba" : "abajo"} cara={frame >= matrimonio ? "asco" : "feliz"} />
            <g transform={`rotate(${rot} ${papa.x} 0)`}>
              <Pariente {...papa} brazos={bailando ? (paso % 2 ? "arriba" : "uno") : frame >= crack ? "arriba" : "abajo"} cara={frame >= crack ? "asco" : "feliz"} voltear={bailando && paso % 4 >= 2} />
            </g>
            <Pariente {...novia} brazos="abajo" cara={frame >= matrimonio ? "normal" : "feliz"} voltear />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={-0.6}
            expresion={segun(frame, [[0, "feliz"], [baila + 20, "sorprendido"], [crack, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [crack, "panico"]])}
          />
          {frame >= crack ? <EstrellasMareo x={papa.x} y={-560} desde={crack + 4} /> : null}
          {frame >= matrimonio ? <Signo x={mama.x} y={-700} desde={matrimonio + 4} dur={rodillas - matrimonio - 6} texto="!" /> : null}
          <Dibujo>{frame >= crack && frame < crack + 10 ? <circle cx={rodilla.x} cy={rodilla.y} r={80 * (1 - (frame - crack) / 10)} fill="#FFFFFF" opacity={0.8} /> : null}</Dibujo>
        </Capa>
      </Escenario>
      <Noche opacidad={clamp01((frame - baila + 6) / 10) * 0.9} />
      <LucesFiesta desde={baila} />
      <CartelDia cambios={[[0, "7", "HORA"]]} />
      <Onomatopeya texto="¡EPA!" x={760} y={700} desde={baila + 4} dur={matrimonio - baila - 6} tam={140} color="#FFD93D" rot={8} />
      <Onomatopeya texto="¡CRACK!" x={560} y={1150} desde={crack} dur={g.duracion - crack} tam={190} color="#FF5D73" rot={-8} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={baila} volumen={0.5} />
      {[0, 16, 32].map((d) => (
        <Sfx key={d} nombre="boing" desde={baila + 10 + d} volumen={0.25} />
      ))}
      <Sfx nombre="golpe" desde={matrimonio + 14} volumen={0.4} />
      <Sfx nombre="golpe" desde={crack} volumen={0.9} />
      <Sfx nombre="mareo" desde={crack + 6} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 9. Hora 8: medianoche, la foto navideña… que no es con tu gato ----------

const EscHora8: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const porFin = g.t("12", 37); // "por fin"
  const foto = g.t("12", 69); // "foto navideña"
  const gato = g.t("12", 110); // "con alguien que no es tu gato"
  const perdon = g.t("13"); // "¿Perdón?"
  const tito = { x: -240, altura: TITO };
  const novia = { ...NOVIA, x: 120 };
  const michi = { x: 640, altura: MICHI };
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  const selfie = frame >= porFin;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, ...plano("conjunto", { x: 40 }), zoom: 0.95 },
          { f: porFin, ...plano("medio", { x: -60, altura: 580 }), curva: "suave" },
          { f: gato - 1, ...plano("primer", michi), x: michi.x, curva: "corte" },
        ]}
        sacudidas={[{ f: perdon, fuerza: 12, dur: 10 }]}
      >
        <Capa p={0.85}>
          <Dibujo>
            <FuegosVentana x={350} desde={porFin} />
          </Dibujo>
        </Capa>
        <Capa p={1}>
          <Dibujo>
            <ArbolNavidad x={-60} escala={1.15} />
            <Regalo x={-420} y={0} escala={0.7} color="#B388FF" />
            <Regalo x={260} y={0} escala={0.6} color="#4FC3F7" liston="#E5484D" />
            <Pariente {...novia} brazos="abajo" cara="feliz" voltear rot={selfie ? -6 : 0} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.6], [porFin, 0.2]])}
            expresion={segun(frame, [[0, "feliz"], [porFin, "picaro"], [foto + 10, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [porFin, "senalar"]])}
          />
          <Dibujo>{selfie ? <Celular x={mano.x} y={mano.y} escala={1.2 * mano.k} rot={-20} scroll={false} /> : null}</Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={segun(frame, [[0, -0.6], [perdon, 0]])}
            expresion={segun(frame, [[0, "neutral"], [gato + 30, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [perdon, "senalar"]])}
            movimientos={[{ tipo: "temblar", desde: perdon, dur: 20, fuerza: 8 }]}
            semilla={2}
          />
          {frame >= perdon ? <Signo x={michi.x} y={-620} desde={perdon + 2} texto="!" /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "8", "HORA"]]} hasta={foto} />
      <Particulas tipo="nieve" desde={porFin} hasta={gato} cantidad={50} />
      <Destello desde={foto} dur={8} />
      <Polaroid desde={foto} hasta={gato - 1} pie="NAVIDAD 2026" />
      <Corazones desde={foto + 6} hasta={gato - 1} x={540} y={1000} />
      <Onomatopeya texto="¡CLIC!" x={780} y={560} desde={foto} dur={20} tam={130} color="#FFFFFF" rot={8} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boom" desde={porFin + 6} volumen={0.25} />
      <Sfx nombre="pop" desde={foto} volumen={0.8} />
      <Sfx nombre="ding" desde={foto + 4} volumen={0.4} />
      <Sfx nombre="whoosh" desde={gato} volumen={0.4} />
      <Sfx nombre="boing" desde={perdon} volumen={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 10. Despertar: fue un sueño · la mesa de los niños ----------

const NINOS = [
  { dx: -560, color: "#FFD93D", semilla: 101, corona: "#FF8FA3" },
  { dx: -330, color: "#4FC3F7", semilla: 107, corona: "#8BE07A" },
  { dx: 330, color: "#FF8FA3", semilla: 120, corona: "#FFD93D" },
  { dx: 560, color: "#8BE07A", semilla: 125, corona: "#B388FF" },
];

const EscDespertar: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const despierta = g.t("14"); // "¡Tito, despierta!"
  const golpe = g.t("14", 24);
  const platos = g.t("14", 60); // "Te tocan platos."
  const sueno = g.t("15"); // "Fue un sueño."
  const soltero = g.t("15", 43); // "Sigues soltero…"
  const ninos = g.t("15", 86); // "y en la mesa de los niños"
  const MESA = 0;
  const SENTADO = 0;
  const tito = { x: MESA, y: SENTADO, altura: TITO };
  const chela = { x: MESA + 900, altura: CHELA, voltear: true };
  const enSueno = frame < despierta;
  const novia = { ...NOVIA, x: 140 };
  const pila = [0, 1, 2, 3, 4, 5].map((i) => clamp01((frame - platos - i * 4) / 6));
  const cartel = pop(clamp01((frame - ninos) / 10));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={
          enSueno
            ? [{ f: 0, ...plano("medio", { x: -60, altura: 580 }), rot: 0 }, { f: despierta, ...plano("medio", { x: -60, altura: 580 }), zoom: 1.5, rot: 3, curva: "lineal" }]
            : [
                { f: despierta, x: MESA + 40, y: -430, zoom: 2.1, rot: 0, curva: "corte" },
                { f: golpe, x: MESA + 260, y: -440, zoom: 1.45, curva: "rapido" },
                { f: sueno, x: MESA + 100, y: -460, zoom: 0.95, curva: "suave" },
                { f: ninos, x: MESA, y: -400, zoom: 1.2, curva: "suave" },
              ]
        }
        sacudidas={[{ f: golpe, fuerza: 22, dur: 14 }]}
      >
        <Capa p={1}>
          {enSueno ? (
            <>
              <Dibujo>
                <ArbolNavidad x={-60} escala={1.15} />
                <Pariente {...novia} brazos="abajo" cara="feliz" voltear rot={-6} />
              </Dibujo>
              <Actor personaje="tito" x={-240} altura={TITO} mirar={0.2} expresion="feliz" pose="normal" />
            </>
          ) : (
            <>
              <Dibujo>
                {NINOS.map((n, i) => (
                  <Pariente
                    key={i}
                    x={MESA + n.dx}
                    y={frame >= ninos && i % 2 === 0 ? -Math.abs(Math.sin((frame - ninos) / 4)) * 40 : 0}
                    escala={0.58}
                    color={n.color}
                    semilla={n.semilla}
                    corona={n.corona}
                    brazos={frame >= ninos ? "arriba" : "abajo"}
                    cara="feliz"
                    voltear={n.dx > 0}
                  />
                ))}
              </Dibujo>
              <Actor
                personaje="tito"
                {...tito}
                mirar={segun(frame, [[0, 0], [golpe, 0.8], [sueno, 0]])}
                expresion={segun(frame, [[0, "dormido"], [golpe, "sorprendido"], [platos + 20, "molesto"]])}
                pose={segun(frame, [[0, "normal"], [golpe, "panico"], [platos + 20, "normal"]])}
                movimientos={[{ tipo: "saltar", desde: golpe, dur: 14, altura: 110 }]}
              />
              <Dibujo>
                <MesitaNinos x={MESA} cartel={cartel} />
                <CarritoJuguete x={MESA - 300} y={-184} escala={0.8} />
                {pila.map((q, i) => (q > 0 ? <Plato key={i} x={MESA + 300} y={-184 - i * 34 - (1 - q) * 500} escala={0.9} /> : null))}
              </Dibujo>
              <Actor
                personaje="chela"
                {...chela}
                boca={g.boca("chela")}
                mirar={0.7}
                expresion={segun(frame, [[0, "molesto"], [sueno, "picaro"]])}
                pose={segun(frame, [[0, "panico"], [golpe + 10, "senalar"], [sueno, "normal"]])}
                movimientos={[{ tipo: "caminar", desde: despierta, dur: 14, dx: -420 }]}
                semilla={3}
              />
              <Zzz x={MESA + 120} y={-640} desde={despierta} hasta={golpe} />
              {frame >= ninos ? <Signo x={MESA} y={-740} desde={ninos + 4} texto="!" /> : null}
            </>
          )}
        </Capa>
      </Escenario>
      <VeloSueno hasta={despierta} />
      {enSueno ? <Particulas tipo="nieve" desde={0} hasta={despierta} cantidad={40} /> : null}
      <Onomatopeya texto="¡PUM!" x={700} y={700} desde={golpe} dur={22} tam={170} color="#FFD93D" rot={8} />
      <Sello texto="SOLTERO" tipo="no" desde={soltero} dur={ninos - soltero} y={700} />
      <Sfx nombre="whoosh" desde={0} volumen={0.4} />
      <Sfx nombre="golpe" desde={golpe} volumen={0.9} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} nombre="pop" desde={platos + i * 4 + 5} volumen={0.3} />
      ))}
      <Sfx nombre="glitch" desde={sueno} volumen={0.3} />
      <Sfx nombre="golpe" desde={soltero} volumen={0.5} />
      <Sfx nombre="ding" desde={ninos} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 11. Remate: Michi y la foto navideña de siempre ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const sonrie = g.t("16"); // "Sonríe."
  const otraVez = g.t("16", 80); // "Otra vez."
  const clic = g.fin("16", 2);
  const cierre = g.fin("16", 22);
  const SENTADO = 0;
  const tito = { x: -120, y: SENTADO, altura: TITO };
  const michi = { x: 220, y: -184, altura: MICHI };
  const salta = clamp01((frame - 4) / 14);
  const michiY = -184 * salta - Math.sin(salta * Math.PI) * 180;
  const pata = enCuerpo({ ...michi, y: michiY }, [352, 272]);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="comedor"
        camara={[
          { f: 0, x: 40, y: -420, zoom: 1.25 },
          { f: sonrie + 20, x: 60, y: -440, zoom: 1.45, curva: "suave" },
          { f: clic, x: 60, y: -440, zoom: 1.4, curva: "corte" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            {NINOS.slice(0, 2).map((n, i) => (
              <Pariente key={i} x={-660 + i * 200} escala={0.58} color={n.color} semilla={n.semilla} corona={n.corona} cara="feliz" brazos={frame >= clic ? "arriba" : "abajo"} />
            ))}
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.5], [sonrie + 20, 0]])}
            expresion={segun(frame, [[0, "molesto"], [clic - 10, "neutral"]])}
            pose="normal"
          />
          <Dibujo>
            <MesitaNinos x={0} cartel={1} />
            {[0, 1, 2, 3].map((i) => (
              <Plato key={i} x={-420} y={-184 - i * 34} escala={0.9} />
            ))}
          </Dibujo>
          <Actor
            personaje="michi"
            x={michi.x}
            y={michiY}
            altura={MICHI}
            boca={g.boca("michi")}
            mirar={0}
            expresion={segun(frame, [[0, "feliz"], [sonrie, "picaro"], [clic, "feliz"]])}
            pose="senalar"
            semilla={2}
          />
          <Dibujo>{salta >= 1 ? <Celular x={pata.x} y={pata.y - 40} escala={1.0} rot={-25} scroll={false} /> : null}</Dibujo>
        </Capa>
      </Escenario>
      <Corazones desde={otraVez} hasta={clic} x={760} y={800} />
      <Destello desde={clic} dur={8} />
      <Polaroid desde={clic} hasta={cierre} pie="YO Y MI GATO · 2026" />
      <Cierre desde={cierre} frase="SIGUES EN LA MESA DE LOS NIÑOS" />
      <Sfx nombre="boing" desde={4} volumen={0.5} />
      <Sfx nombre="pop" desde={clic} volumen={0.8} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  "hora-1": EscHora1,
  "hora-2": EscHora2,
  "hora-3": EscHora3,
  "hora-4": EscHora4,
  "hora-5": EscHora5,
  "hora-6": EscHora6,
  "hora-7": EscHora7,
  "hora-8": EscHora8,
  despertar: EscDespertar,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
