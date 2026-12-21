import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-011-santa-ford-fiesta/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, PropsActor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { contorno, FUENTE_TEXTO, FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { PantallaBit } from "../componentes/PantallaBit";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, LineasAccion, Onomatopeya, Particulas, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import { MarcoVentanaPolo, VENTANA_POLO } from "../fondos/PoloNorte";
import {
  Amortiguador,
  Bicicleta,
  Billete,
  Camion,
  Carro,
  Costal,
  Dentadura,
  enCuerpo,
  Fiesta,
  Galleta,
  Licuadora,
  LlaveInglesa,
  Persona,
  PUNTOS_TITO,
  Regalo,
  Sudor,
  VasoLeche,
} from "../objetos/Objetos";
import { Reno } from "../personajes/Reno";

/*
 * qps-011-santa-ford-fiesta — ¿Qué pasaría si Santa usara un Ford Fiesta en lugar de renos?
 * Reloj "HORA 1 → HORA 12" arriba (CartelDia con etiqueta HORA) y en el remate "DÍA 1". Bit narra en off.
 * Santa = Tito con disfraz="santa" (voz de Tito); Michi = duende (disfraz="duende"), va de copiloto atrás.
 * El Fiesta se dibuja en dos partes (<Fiesta parte="atras"> antes de los actores y "frente" después): <CarroSanta>.
 * El carro es un hatchback rojo SIN logo de la marca. Rodolfo es un reno de diseño propio (nariz café).
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);
const tramo = (frame: number, desde: number, dur: number) => clamp01((frame - desde) / dur);

const TITO = 580;
const MICHI = 470;
const TONO = 560;
/** En la calle (fondo ciudad) los carros van sobre el asfalto: piso de esas escenas. */
const PISO = 200;

// ---------- El carro con gente adentro ----------

type Coche = { x: number; y: number; escala: number; voltear?: boolean };
type PropsOcupante = Partial<Omit<PropsActor, "personaje" | "x" | "y" | "altura">>;
type PropsFiesta = Omit<React.ComponentProps<typeof Fiesta>, "parte" | "x" | "y" | "escala" | "voltear">;

/** Dónde va cada quien adentro del carro (pies del actor en el mundo y su altura). */
const asiento = (c: Coche, quien: "tito" | "michi") => {
  const [lx, ly] = quien === "tito" ? [-30, -55] : [-300, -170];
  const s = c.voltear ? -1 : 1;
  return { x: c.x + s * lx * c.escala, y: c.y + ly * c.escala, altura: (quien === "tito" ? 500 : 390) * c.escala };
};

/** Mueve y gira todo lo que lleva dentro (carro y ocupantes) como una sola pieza, alrededor de (px, py). */
const Movil: React.FC<{ dx?: number; dy?: number; rot?: number; px: number; py: number; children: React.ReactNode }> = ({ dx = 0, dy = 0, rot = 0, px, py, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      transformOrigin: `${px}px ${py}px`,
      transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
    }}
  >
    {children}
  </div>
);

const CarroSanta: React.FC<{
  c: Coche;
  f?: PropsFiesta;
  tito?: PropsOcupante | null;
  michi?: PropsOcupante | null;
  adentro?: React.ReactNode;
  encima?: React.ReactNode;
  dx?: number;
  dy?: number;
  rot?: number;
}> = ({ c, f = {}, tito, michi, adentro, encima, dx = 0, dy = 0, rot = 0 }) => (
  <Movil dx={dx} dy={dy} rot={rot} px={c.x} py={c.y}>
    <Dibujo>
      <Fiesta parte="atras" x={c.x} y={c.y} escala={c.escala} voltear={c.voltear} {...f} />
      {adentro}
    </Dibujo>
    {michi ? <Actor personaje="michi" {...asiento(c, "michi")} disfraz="duende" semilla={2} {...michi} /> : null}
    {tito ? <Actor personaje="tito" {...asiento(c, "tito")} disfraz="santa" {...tito} /> : null}
    <Dibujo>
      <Fiesta parte="frente" x={c.x} y={c.y} escala={c.escala} voltear={c.voltear} {...f} />
      {encima}
    </Dibujo>
  </Movil>
);

/** Bocanadas de humo que salen de (x, y) y suben. Va en un <Dibujo>. */
const Humo: React.FC<{ x: number; y: number; desde: number; hasta?: number; color?: string; tam?: number; cada?: number; deriva?: number }> = ({
  x,
  y,
  desde,
  hasta = Infinity,
  color = "#8C8C99",
  tam = 1,
  cada = 8,
  deriva = -1,
}) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const vida = 40;
  const nacidos: number[] = [];
  for (let n = desde; n <= Math.min(frame, hasta); n += cada) if (frame - n < vida) nacidos.push(n);
  return (
    <g>
      {nacidos.map((n) => {
        const q = (frame - n) / vida;
        const r = (30 + q * 70) * tam;
        return (
          <circle
            key={n}
            cx={x + deriva * q * 120 * tam + Math.sin(n) * 20}
            cy={y - q * 260 * tam}
            r={r}
            fill={color}
            opacity={0.85 * (1 - q)}
          />
        );
      })}
    </g>
  );
};

/** Estrellitas de "brillo". Va en un <Dibujo>. */
const Brillos: React.FC<{ puntos: [number, number][]; desde: number; hasta?: number }> = ({ puntos, desde, hasta = Infinity }) => {
  const frame = useCurrentFrame();
  if (frame >= hasta) return null;
  return (
    <>
      {puntos.map(([bx, by], i) => {
        const t = frame - desde - i * 3;
        if (t < 0) return null;
        const k = Math.sin(((t % 26) / 26) * Math.PI) * 1.3;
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

/** Duende de relleno: persona chiquita de verde con gorrito y cascabel. Va en un <Dibujo>. */
const Duende: React.FC<{ x: number; y?: number; semilla: number; rot?: number; brazos?: "abajo" | "arriba" | "uno" }> = ({ x, y = 0, semilla, rot = 0, brazos = "arriba" }) => {
  const e = 0.55;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <Persona x={x} y={y} escala={e} color="#3FA65A" brazos={brazos} cara="asco" semilla={semilla} />
      <g transform={`translate(${x} ${y}) scale(${e})`}>
        <path d="M -84 -470 Q -40 -640 120 -640 Q 60 -560 70 -470 Z" fill="#3FA65A" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-96} y={-496} width={192} height={40} rx={20} fill="#E5484D" stroke={TINTA} strokeWidth={6} />
        <circle cx={124} cy={-640} r={22} fill="#FFD93D" stroke={TINTA} strokeWidth={5} />
      </g>
    </g>
  );
};

/** Policía de tránsito: persona de relleno con gorra azul, placa y libreta. Va en un <Dibujo>. */
const Policia: React.FC<{ x: number; y: number; voltear?: boolean; anota: boolean }> = ({ x, y, voltear = false, anota }) => {
  const frame = useCurrentFrame();
  const e = 1.05;
  const s = voltear ? -1 : 1;
  const mano = { x: x + s * 90 * e, y: y - 530 * e };
  return (
    <g>
      <Persona x={x} y={y} escala={e} color="#2F4A8A" brazos={anota ? "uno" : "abajo"} cara="normal" semilla={140} voltear={voltear} />
      <g transform={`translate(${x} ${y}) scale(${s * e} ${e})`}>
        <path d="M -96 -500 Q -90 -600 0 -604 Q 90 -600 96 -500 Z" fill="#22356A" stroke={TINTA} strokeWidth={5} />
        <path d="M -110 -500 H 150 Q 150 -474 110 -474 H -110 Z" fill="#1A2852" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 0 -590 l 14 26 l 28 2 l -22 18 l 8 28 l -28 -16 l -28 16 l 8 -28 l -22 -18 l 28 -2 Z" fill="#F2C84B" stroke={TINTA} strokeWidth={3} />
        <path d="M -40 -300 l 10 20 l 22 2 l -16 14 l 6 22 l -22 -12 l -22 12 l 6 -22 l -16 -14 l 22 -2 Z" fill="#F2C84B" stroke={TINTA} strokeWidth={3} />
      </g>
      {anota ? (
        <g transform={`translate(${mano.x} ${mano.y + 40}) rotate(${-8 + Math.sin(frame / 3) * 3})`}>
          <rect x={-50} y={-70} width={100} height={130} rx={8} fill="#FFFBEF" stroke={TINTA} strokeWidth={4} />
          <path d="M -32 -36 h 64 M -32 -10 h 50 M -32 16 h 60" stroke="#9AA3B2" strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};

/** Montaña de regalos que no cupieron (base en y = 0, de x0 a x1). Va en un <Dibujo>. */
const MontanaRegalos: React.FC<{ x0: number; x1: number; filas: number }> = ({ x0, x1, filas }) => {
  const colores = ["#E5484D", "#4FC3F7", "#8BE07A", "#B388FF", "#FFD93D", "#FF8FA3", "#F28C38"];
  const ancho = x1 - x0;
  const piezas: React.ReactNode[] = [];
  for (let f = 0; f < filas; f++) {
    const w = ancho * (1 - f / filas);
    const n = Math.max(1, Math.floor(w / 175));
    for (let i = 0; i < n; i++) {
      const cx = (x0 + x1) / 2 - w / 2 + 90 + i * (w - 180) / Math.max(1, n - 1);
      const k = `${f}-${i}`;
      piezas.push(
        <Regalo
          key={k}
          x={n === 1 ? (x0 + x1) / 2 : cx}
          y={-f * 150}
          escala={0.85 + random(`mr-e-${k}`) * 0.2}
          rot={(random(`mr-r-${k}`) - 0.5) * 16}
          color={colores[Math.floor(random(`mr-c-${k}`) * colores.length)]}
          liston={colores[Math.floor(random(`mr-l-${k}`) * colores.length)]}
        />,
      );
    }
  }
  return <>{piezas}</>;
};

/** Bache en el asfalto. Va en un <Dibujo>. */
const Bache: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <ellipse cx={x} cy={y + 14} rx={150} ry={34} fill="#3B424D" />
    <ellipse cx={x} cy={y + 20} rx={118} ry={22} fill="#262B33" />
    <path d={`M ${x - 150} ${y + 10} l -50 -14 M ${x + 150} ${y + 18} l 60 10 l 20 -14`} stroke="#3B424D" strokeWidth={6} fill="none" />
  </g>
);

/** Luces de patrulla en las orillas de la pantalla (rojo / azul). */
const LucesPatrulla: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const rojo = Math.floor(frame / 6) % 2 === 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${rojo ? "0% 50%" : "100% 50%"}, ${rojo ? "#FF3B4Eaa" : "#3B7BFFaa"} 0%, #00000000 55%)` }} />
    </AbsoluteFill>
  );
};

/** Notificación de transferencia que baja desde arriba (`i` = su lugar en la pila). */
const Notificacion: React.FC<{ desde: number; i: number; monto: string; concepto: string }> = ({ desde, i, monto, concepto }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0) return null;
  const q = pop(clamp01(t / 10));
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 520 + i * 230,
        width: 940,
        padding: "26px 34px",
        background: "#FFFFFF",
        border: `7px solid ${TINTA}`,
        borderRadius: 34,
        boxShadow: "0 14px 0 rgba(0,0,0,0.25)",
        transform: `translateY(${(1 - q) * -260}px) rotate(${i % 2 ? 2 : -2}deg)`,
        opacity: clamp01(t / 4),
        display: "flex",
        alignItems: "center",
        gap: 28,
      }}
    >
      <div style={{ width: 110, height: 110, borderRadius: 26, background: "#3FA65A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE_TITULO, fontSize: 72, color: "#FFFFFF" }}>$</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 36, color: "#7A8394" }}>TRANSFERENCIA RECIBIDA</div>
        <div style={{ fontFamily: FUENTE_TITULO, fontSize: 58, color: TINTA }}>
          {monto} · DE: SANTA C.
        </div>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 38, color: "#E5484D" }}>Concepto: {concepto}</div>
      </div>
    </div>
  );
};

/** Pantalla de Bit: los caballos de fuerza bajan de 120 a 3 y quedan tres caballitos cansados. */
const PantallaCaballos: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  const q = Easing.bezier(0.5, 0, 0.3, 1)(clamp01(t / 34));
  const valor = Math.round(120 - 117 * q);
  const llegan = clamp01((t - 34) / 10);
  return (
    <PantallaBit titulo="MOTOR.EXE">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 58, color: "#7CF5FF" }}>CABALLOS DE FUERZA</div>
        <div style={{ fontFamily: FUENTE_TITULO, fontSize: 300, lineHeight: 1, color: valor <= 3 ? "#FF5D73" : "#FFFFFF", ...contorno(10, "#0B1622") }}>{valor}</div>
        <div style={{ width: 760, height: 60, borderRadius: 30, border: "6px solid #7CF5FF", overflow: "hidden" }}>
          <div style={{ width: `${(valor / 120) * 100}%`, height: "100%", background: valor <= 3 ? "#FF5D73" : "#7CF5FF" }} />
        </div>
        <svg width={820} height={300} viewBox="0 0 820 300" style={{ opacity: llegan, marginTop: 20 }}>
          {[0, 1, 2].map((i) => {
            const bx = 140 + i * 270;
            const jadeo = Math.sin(frame / 4 + i) * 5;
            return (
              <g key={i} transform={`translate(${bx} ${220 + jadeo})`}>
                <ellipse cx={0} cy={-70} rx={80} ry={46} fill="#C98F5A" stroke="#0B1622" strokeWidth={6} />
                {[-50, -20, 20, 50].map((px) => (
                  <rect key={px} x={px - 8} y={-40} width={16} height={60} rx={6} fill="#C98F5A" stroke="#0B1622" strokeWidth={5} />
                ))}
                <path d="M 50 -96 Q 90 -150 110 -130 Q 128 -112 100 -80 Z" fill="#C98F5A" stroke="#0B1622" strokeWidth={6} strokeLinejoin="round" />
                <path d="M 62 -120 Q 50 -150 70 -160" stroke="#5A3A22" strokeWidth={12} fill="none" strokeLinecap="round" />
                <path d="M -80 -80 Q -110 -60 -100 -30" stroke="#5A3A22" strokeWidth={12} fill="none" strokeLinecap="round" />
                <circle cx={96} cy={-116} r={5} fill="#0B1622" />
                <path d={`M 112 -96 q 10 ${8 + jadeo} 0 ${18 + jadeo}`} stroke="#FF8FA3" strokeWidth={8} fill="none" strokeLinecap="round" />
                <circle cx={130} cy={-150 - ((frame + i * 9) % 24)} r={8} fill="#7CF5FF" opacity={1 - ((frame + i * 9) % 24) / 24} />
              </g>
            );
          })}
        </svg>
      </div>
    </PantallaBit>
  );
};

/** Pantalla de Bit: el anuncio de venta del Fiesta. */
const PantallaAnuncio: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  const tarjeta = pop(clamp01(t / 12));
  const textoQ = clamp01((t - 10) / 10);
  return (
    <PantallaBit titulo="VENTAS.EXE">
      <div
        style={{
          width: 900,
          background: "#FFFFFF",
          borderRadius: 30,
          border: `8px solid ${TINTA}`,
          overflow: "hidden",
          transform: `scale(${tarjeta}) rotate(-1.5deg)`,
        }}
      >
        <div style={{ height: 420, background: "#CFEFFF", position: "relative" }}>
          <svg width={900} height={420} viewBox="-560 -700 1120 760">
            <rect x={-560} y={-60} width={1120} height={120} fill="#9AA3B2" />
            <Fiesta parte="atras" x={0} y={0} escala={1} danos={3} sinRueda rot={4} />
            <Fiesta parte="frente" x={0} y={0} escala={1} danos={3} sinRueda rot={4} />
            <circle cx={-380} cy={-620} r={60} fill="#8C8C99" opacity={0.6} />
            <circle cx={-320} cy={-680} r={44} fill="#8C8C99" opacity={0.45} />
          </svg>
          <div style={{ position: "absolute", left: 24, top: 20, padding: "6px 18px", background: "#E5484D", color: "#FFFFFF", fontFamily: FUENTE_TITULO, fontSize: 44, borderRadius: 14 }}>SE VENDE</div>
        </div>
        <div style={{ padding: "26px 36px 34px", opacity: textoQ }}>
          <div style={{ fontFamily: FUENTE_TITULO, fontSize: 70, color: TINTA }}>FIESTA · MODELO NAVIDEÑO</div>
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 46, color: "#3D4A5C", lineHeight: 1.25, marginTop: 10 }}>
            Excelente estado, cero fallas.
            <br />
            Solo detalles de pintura.
          </div>
          <div style={{ fontFamily: FUENTE_TITULO, fontSize: 64, color: "#3FA65A", marginTop: 14 }}>$ A TRATAR</div>
        </div>
      </div>
    </PantallaBit>
  );
};

/** Papelito de la cotización del mecánico (en pantalla). */
const Cotizacion: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || frame >= hasta) return null;
  const q = pop(clamp01(t / 10));
  const sale = clamp01((frame - hasta + 6) / 6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 540,
          width: 700,
          padding: "34px 40px 40px",
          background: "#FFFBEF",
          border: `7px solid ${TINTA}`,
          borderRadius: 16,
          transform: `scale(${q * (1 - sale)}) rotate(4deg)`,
          boxShadow: "0 16px 0 rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ fontFamily: FUENTE_TITULO, fontSize: 58, color: "#E5484D" }}>COTIZACIÓN</div>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: TINTA, marginTop: 6 }}>Motor nuevo ........ 1</div>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: TINTA }}>Mano de obra ...... 1</div>
        <div style={{ borderTop: `5px dashed ${TINTA}`, marginTop: 16, paddingTop: 12, fontFamily: FUENTE_TITULO, fontSize: 84, color: TINTA }}>
          TOTAL: $$$$$$$
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Rodolfo asomado a la ventana de la casita (recortado al vidrio; el marco se repinta encima). Va en un <Dibujo>. */
const RodolfoVentana: React.FC<{ brazo: "saludo" | "bebida" }> = ({ brazo }) => {
  const v = VENTANA_POLO;
  return (
    <g>
      <defs>
        <clipPath id="ventana-rodolfo">
          <rect x={v.x} y={v.y} width={v.w} height={v.h} />
        </clipPath>
      </defs>
      <g clipPath="url(#ventana-rodolfo)">
        <Reno x={v.x + v.w / 2} y={v.y + v.h + 140} escala={0.62} brazo={brazo} lentes semilla={4} />
      </g>
      <MarcoVentanaPolo />
    </g>
  );
};

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const fiesta = g.t("01", 50); // "…por un Ford Fiesta?"
  const michiHabla = g.t("02");
  const planeta = g.t("02", 31); // "¿Para todo el planeta?"
  const c: Coche = { x: 220, y: 0, escala: 0.8 };
  const tito = { x: -400, altura: TITO };
  const michi = { x: 760, altura: MICHI };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="polo-norte"
        camara={[
          { f: 0, x: 180, y: -430, zoom: 0.75 },
          { f: fiesta - 4, x: 160, y: -420, zoom: 0.8, curva: "lineal" },
          { f: fiesta + 6, x: 220, y: -300, zoom: 1.15, curva: "rapido" },
          { f: michiHabla - 1, ...plano("primer", michi), curva: "corte" },
          { f: planeta, ...plano("primer", michi), zoom: 2.7, curva: "rapido" },
        ]}
        sacudidas={[
          { f: michiHabla, fuerza: 16, dur: 12 },
          { f: planeta, fuerza: 10, dur: 10 },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            {[0, 1, 2].map((i) => {
              const avance = frame * 5;
              return (
                <Reno
                  key={i}
                  x={-120 - i * 230 - avance}
                  y={-50}
                  escala={0.55}
                  voltear
                  maleta
                  lentes={i === 1}
                  paso={(frame / 9 + i * 0.3) % 1}
                  semilla={i}
                />
              );
            })}
          </Dibujo>
          <CarroSanta c={c} f={{ ruedas: 0 }} />
          <Dibujo>
            <Brillos
              desde={fiesta}
              puntos={[
                [-120, -500],
                [420, -470],
                [560, -220],
                [0, -260],
                [-150, -160],
                [300, -560],
              ]}
            />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            disfraz="santa"
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0], [fiesta - 10, 0.7]])}
            expresion={segun(frame, [[0, "feliz"], [fiesta - 10, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [fiesta - 10, "senalar"]])}
            movimientos={[{ tipo: "rebotar", desde: fiesta - 10, dur: 12 }]}
          />
          <Actor
            personaje="michi"
            {...michi}
            disfraz="duende"
            boca={g.boca("michi")}
            mirar={segun(frame, [[0, -0.6], [michiHabla, 0]])}
            expresion={segun(frame, [[0, "neutral"], [fiesta, "sorprendido"], [michiHabla, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [michiHabla, "panico"]])}
            movimientos={[
              { tipo: "saltar", desde: michiHabla, dur: 16, altura: 130 },
              { tipo: "temblar", desde: planeta, dur: 30, fuerza: 8 },
            ]}
            semilla={2}
          />
          {frame >= michiHabla ? <Signo x={michi.x} y={-620} desde={michiHabla + 2} texto="!" /> : null}
        </Capa>
      </Escenario>
      <Gancho pregunta="SANTA USARA UN FORD FIESTA?" desde={0} dur={g.duracion} />
      <Onomatopeya texto="¿¡UN FIESTA!?" x={540} y={1600} desde={michiHabla + 2} dur={g.duracion - michiHabla - 2} tam={140} color="#8BE07A" rot={-6} />
      <Destello desde={fiesta + 4} dur={6} color="#FFF3B0" />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="ding" desde={fiesta + 4} volumen={0.5} />
      <Sfx nombre="boing" desde={michiHabla} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Hora 1: tres bicicletas y una licuadora · cajuela llena · 800 millones sin Navidad ----------

const CARGA: { tipo: "bici" | "licua"; d: number; color: string }[] = [
  { tipo: "bici", d: 6, color: "#4FC3F7" },
  { tipo: "bici", d: 20, color: "#FF8FA3" },
  { tipo: "bici", d: 34, color: "#8BE07A" },
  { tipo: "licua", d: 48, color: "" },
];

const EscHora1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const cierra = g.t("03", 70); // "cajuela llena"
  const ninos = g.t("04"); // "Ochocientos millones de niños…"
  const sinNavidad = g.t("04", 55);
  const c: Coche = { x: 330, y: 0, escala: 1 };
  const tito = { x: -420, altura: TITO };
  const cajuela = frame < cierra ? 1 : 1 - salida(tramo(frame, cierra, 6));
  const aplasta = frame >= cierra ? Math.sin(tramo(frame, cierra, 14) * Math.PI) * 14 : 0;
  const boca = { x: c.x - 470, y: -260 };
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="polo-norte"
        camara={[
          { f: 0, x: -40, y: -340, zoom: 1.2 },
          { f: cierra, x: 0, y: -330, zoom: 1.28, curva: "lineal" },
          { f: ninos - 2, x: 0, y: -330, zoom: 1.28, curva: "lineal" },
          { f: ninos + 20, x: -1400, y: -1250, zoom: 0.49, curva: "suave" },
          { f: g.duracion, x: -1450, y: -1280, zoom: 0.47, curva: "lineal" },
        ]}
        sacudidas={[
          { f: cierra, fuerza: 16, dur: 12 },
          { f: sinNavidad, fuerza: 8, dur: 10 },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <MontanaRegalos x0={-3000} x1={-700} filas={14} />
          </Dibujo>
          <CarroSanta
            c={c}
            f={{ cajuela }}
            dy={aplasta}
            adentro={
              frame >= cierra ? (
                <g>
                  <circle cx={c.x - 330} cy={-430} r={70} fill="none" stroke="#4FC3F7" strokeWidth={12} />
                  <circle cx={c.x - 250} cy={-380} r={70} fill="none" stroke="#FF8FA3" strokeWidth={12} />
                  <rect x={c.x - 300} y={-520} width={70} height={110} rx={10} fill="#BFE7FB" stroke={TINTA} strokeWidth={4} />
                </g>
              ) : null
            }
          />
          <Dibujo>
            {CARGA.map((p, i) => {
              const sale = g.t("03", p.d);
              if (frame < sale) return null;
              const q = tramo(frame, sale, 10);
              const enCajuela = { x: boca.x + 40 - i * 30, y: boca.y - 60 + i * 26 };
              const px = mano.x + (enCajuela.x - mano.x) * q;
              const py = mano.y + (enCajuela.y - mano.y) * q - Math.sin(q * Math.PI) * 220;
              if (frame >= cierra) return null;
              return p.tipo === "bici" ? (
                <Bicicleta key={i} x={px} y={py + 120} escala={0.7} rot={-30 + i * 22 + (1 - q) * 120} color={p.color} />
              ) : (
                <Licuadora key={i} x={px} y={py + 100} escala={0.75} rot={(1 - q) * 200 - 20} />
              );
            })}
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            disfraz="santa"
            mirar={0.7}
            expresion={segun(frame, [[0, "feliz"], [cierra, "sorprendido"], [ninos + 10, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [g.t("03", 4), "senalar"], [cierra, "normal"], [ninos + 10, "panico"]])}
            movimientos={CARGA.map((p) => ({ tipo: "rebotar" as const, desde: g.t("03", p.d), dur: 8 }))}
          />
          <Polvo x={c.x - 300} y={0} desde={cierra} ancho={1.4} />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "HORA"]]} hasta={ninos} />
      {CARGA.map((p, i) => (
        <Onomatopeya key={i} texto={p.tipo === "bici" ? `${i + 1}` : "+1"} x={300 + i * 150} y={900 - i * 50} desde={g.t("03", p.d + 8)} dur={18} tam={120} color="#FFD93D" rot={-8 + i * 6} />
      ))}
      <Onomatopeya texto="¡LLENA!" x={540} y={820} desde={cierra} dur={ninos - cierra - 2} tam={150} color="#FF8FA3" rot={-6} />
      <TarjetaDato valor="800" texto="millones de niños sin Navidad" desde={ninos} dur={g.duracion - ninos} color="#FF5D73" />
      <Particulas tipo="nieve" desde={ninos} cantidad={40} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      {CARGA.map((p) => (
        <Sfx key={p.d} nombre="whoosh" desde={g.t("03", p.d)} volumen={0.4} />
      ))}
      <Sfx nombre="golpe" desde={cierra} volumen={0.8} />
      <Sfx nombre="tension" desde={ninos} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Hora 2: no arranca · los duendes empujan · Rodolfo de vacaciones ----------

const EscHora2: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const empujan = g.t("05", 37);
  const rodolfo = g.t("05", 89);
  const vacaciones = g.t("05", 127);
  const michiHabla = g.t("06");
  const c: Coche = { x: 200, y: 0, escala: 1 };
  const tos = [g.t("05", 2), g.t("05", 12)];
  const tiembla = frame < empujan ? Math.sin(frame * 2.2) * (tos.some((t) => frame >= t && frame < t + 8) ? 8 : 2) : 0;
  const avance = frame >= empujan ? Math.min(60, (frame - empujan) * 0.8) : 0;
  const empujando = frame >= empujan && frame < michiHabla;
  const michi = { x: c.x - 640 + avance, altura: MICHI };
  const giroMichi = empujando ? 16 : frame >= michiHabla ? 0 : 0;
  const v = VENTANA_POLO;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="polo-norte"
        camara={[
          { f: 0, x: c.x - 30, y: -440, zoom: 2.0 },
          { f: empujan - 1, x: c.x - 520, y: -380, zoom: 1.0, curva: "corte" },
          { f: rodolfo - 6, x: c.x - 500, y: -380, zoom: 1.02, curva: "lineal" },
          { f: rodolfo + 8, x: v.x + v.w / 2, y: v.y + v.h / 2, zoom: 2.4, curva: "rapido" },
          { f: michiHabla - 1, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
        ]}
        sacudidas={[
          { f: tos[0], fuerza: 8, dur: 8 },
          { f: tos[1], fuerza: 8, dur: 8 },
          { f: michiHabla, fuerza: 14, dur: 12 },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <RodolfoVentana brazo={frame >= vacaciones ? "bebida" : "saludo"} />
            <Humo x={c.x - 500 + avance} y={-110} desde={tos[0]} hasta={tos[1] + 4} cada={5} color="#5A5A66" tam={0.9} />
            <Humo x={c.x - 500 + avance} y={-110} desde={empujan} cada={12} color="#9A9AA6" tam={0.6} />
            <Duende x={c.x - 900 + avance} semilla={150} rot={empujando ? 18 : 0} />
            <Duende x={c.x - 1080 + avance} semilla={151} rot={empujando ? 16 : 0} />
          </Dibujo>
          <CarroSanta
            c={c}
            dx={tiembla + avance}
            tito={{
              boca: "X",
              mirar: segun(frame, [[0, 0.3], [empujan, -0.6]]),
              expresion: segun(frame, [[0, "picaro"], [tos[0] + 4, "sorprendido"], [empujan, "molesto"]]),
              pose: "normal",
            }}
          />
          <Movil rot={giroMichi} px={michi.x} py={0}>
            <Actor
              personaje="michi"
              {...michi}
              disfraz="duende"
              boca={g.boca("michi")}
              mirar={segun(frame, [[0, 0.8], [michiHabla, 0]])}
              expresion={segun(frame, [[0, "molesto"], [empujan, "asustado"], [michiHabla, "molesto"]])}
              pose={segun(frame, [[0, "senalar"], [michiHabla, "senalar"]])}
              movimientos={[
                { tipo: "temblar", desde: empujan, dur: michiHabla - empujan, fuerza: 5 },
                { tipo: "rebotar", desde: michiHabla, dur: 10 },
              ]}
              semilla={2}
            />
          </Movil>
          {empujando ? <Polvo x={michi.x - 40} y={0} desde={empujan + 4} ancho={0.8} /> : null}
          {empujando ? <Polvo x={michi.x - 40} y={0} desde={empujan + 30} ancho={0.8} /> : null}
          {frame >= michiHabla ? <Signo x={michi.x} y={-620} desde={michiHabla + 2} texto="!" color="#FF5D73" /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "2", "HORA"]]} />
      <Onomatopeya texto="COF, COF" x={560} y={1600} desde={tos[0]} dur={empujan - tos[0] - 2} tam={130} color="#C9CED6" rot={-6} />
      <Onomatopeya texto="¡UGH!" x={700} y={760} desde={empujan + 6} dur={rodolfo - empujan - 8} tam={140} color="#8BE07A" rot={8} />
      {frame >= empujan && frame < rodolfo ? <LineasAccion desde={empujan} dur={rodolfo - empujan} /> : null}
      <Onomatopeya texto="♪ VACACIONES ♪" x={540} y={1600} desde={vacaciones} dur={michiHabla - vacaciones - 1} tam={100} color="#FFD93D" rot={-4} />
      <Onomatopeya texto="¡SOY GATO!" x={540} y={1600} desde={michiHabla + 4} dur={g.duracion - michiHabla - 4} tam={140} color="#FF8FA3" rot={6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      {tos.map((t) => (
        <Sfx key={t} nombre="golpe" desde={t} volumen={0.5} />
      ))}
      <Sfx nombre="whoosh" desde={empujan} volumen={0.4} />
      <Sfx nombre="pop" desde={rodolfo + 4} volumen={0.6} />
      <Sfx nombre="ding" desde={vacaciones} volumen={0.5} />
      <Sfx nombre="boing" desde={michiHabla} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Hora 3: el bache · amortiguador, tres regalos y la dentadura ----------

const EscHora3: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const bache = g.t("07", 6);
  const amort = g.t("07", 36);
  const regalos = [g.t("07", 90), g.t("07", 98), g.t("07", 106)];
  const dientes = g.t("07", 126);
  const aterriza = dientes + 14;
  const cx = -1500 + 1500 * (frame < bache ? frame / Math.max(1, bache) : 1) + (frame >= bache ? Math.min(60, (frame - bache) * 3) : 0);
  const c: Coche = { x: cx, y: PISO, escala: 1 };
  const salto = frame >= bache ? Math.sin(tramo(frame, bache, 14) * Math.PI) * -150 : 0;
  const giro = frame >= bache && frame < bache + 14 ? Math.sin(tramo(frame, bache, 14) * Math.PI * 2) * -7 : frame >= bache + 14 ? -2.5 : 0;
  const ruedas = frame * 14 * (frame < bache + 20 ? 1 : 0);
  const tito = asiento(c, "tito");
  const michiA = asiento(c, "michi");
  const caraTito = enCuerpo(tito, [200, 209]);
  const asientoAtras = { x: michiA.x + 120, y: c.y - 330 };
  const dq = tramo(frame, dientes, aterriza - dientes);
  const den = { x: caraTito.x + (asientoAtras.x - caraTito.x) * dq, y: caraTito.y + (asientoAtras.y - caraTito.y) * dq - Math.sin(dq * Math.PI) * 160 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, x: -1200, y: PISO - 380, zoom: 0.95 },
          { f: bache, x: 40, y: PISO - 380, zoom: 0.95, curva: "lineal" },
          { f: amort - 4, x: 0, y: PISO - 380, zoom: 0.95, curva: "lineal" },
          { f: amort + 6, x: -420, y: PISO - 420, zoom: 0.78, curva: "rapido" },
          { f: dientes - 4, x: -300, y: PISO - 420, zoom: 0.78, curva: "lineal" },
          { f: dientes + 4, x: c.x - 140, y: PISO - 380, zoom: 1.4, curva: "rapido" },
          { f: aterriza + 4, x: asientoAtras.x, y: asientoAtras.y - 40, zoom: 2.8, curva: "rapido" },
        ]}
        sacudidas={[{ f: bache, fuerza: 22, dur: 16 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Bache x={300} y={PISO} />
            {/* amortiguador que sale rebotando */}
            {frame >= amort
              ? (() => {
                  const t = frame - amort;
                  const ax = 0 - 300 - Math.min(t, 50) * 16;
                  const rebote = Math.abs(Math.sin(t / 6)) * 260 * Math.exp(-t / 30);
                  return <Amortiguador x={ax} y={PISO - 60 - rebote} escala={0.8} rot={t * 18} />;
                })()
              : null}
            {regalos.map((t0, i) => {
              if (frame < t0) return null;
              const q = tramo(frame, t0, 16);
              const rx = c.x - 380 - q * (380 + i * 170);
              const ry = PISO - 520 + q * 520 - Math.sin(q * Math.PI) * 300;
              return <Regalo key={i} x={rx} y={ry} escala={0.6} rot={q * (220 + i * 60)} color={["#4FC3F7", "#8BE07A", "#B388FF"][i]} />;
            })}
          </Dibujo>
          <CarroSanta
            c={c}
            dy={salto}
            rot={giro}
            f={{ ruedas, danos: frame >= amort ? 1 : 0 }}
            tito={{
              boca: frame >= dientes - 2 && frame < dientes + 6 ? "D" : "X",
              mirar: segun(frame, [[0, 0.5], [dientes + 4, -0.7]]),
              expresion: segun(frame, [[0, "feliz"], [bache, "sorprendido"], [amort, "asustado"]]),
              pose: segun(frame, [[0, "normal"], [bache, "panico"], [bache + 20, "normal"]]),
            }}
            michi={{
              mirar: segun(frame, [[0, 0.4], [aterriza, 0.8]]),
              expresion: segun(frame, [[0, "neutral"], [bache, "asustado"], [aterriza, "sorprendido"]]),
              pose: segun(frame, [[0, "normal"], [aterriza, "panico"]]),
              movimientos: [{ tipo: "saltar", desde: bache, dur: 16, altura: 120 }],
            }}
            encima={
              frame >= dientes ? (
                <Dentadura x={den.x} y={den.y} escala={0.55} rot={dq < 1 ? dq * 360 : Math.sin(frame) * 6} abre={dq < 1 ? 0.6 : Math.abs(Math.sin(frame / 2.2))} />
              ) : null
            }
          />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "3", "HORA"]]} hasta={aterriza} />
      <Onomatopeya texto="¡PUM!" x={600} y={760} desde={bache} dur={24} tam={190} color="#FFD93D" rot={-8} />
      <Onomatopeya texto="¡BOING!" x={360} y={900} desde={amort + 4} dur={30} tam={130} color="#F2C84B" rot={8} />
      <Onomatopeya texto="CLAC CLAC CLAC" x={540} y={1600} desde={aterriza} dur={g.duracion - aterriza} tam={110} color="#FFFFFF" rot={-4} />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="whoosh" desde={4} volumen={0.4} />
      <Sfx nombre="boom" desde={bache} volumen={0.7} />
      <Sfx nombre="boing" desde={amort + 2} volumen={0.6} />
      {regalos.map((t) => (
        <Sfx key={t} nombre="pop" desde={t} volumen={0.5} />
      ))}
      <Sfx nombre="whoosh" desde={dientes} volumen={0.4} />
      <Sfx nombre="boing" desde={aterriza} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. Hora 4: el policía · exceso de peso · "y no eran los regalos" ----------

const EscHora4: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const peso = g.t("08", 40); // "por exceso de peso"
  const michiHabla = g.t("09");
  const finMichi = g.fin("09", 4);
  const c: Coche = { x: -420, y: PISO, escala: 1 };
  const tito = { x: 330, y: PISO, altura: TITO };
  const poli = { x: 760, y: PISO };
  const michiA = asiento(c, "michi");
  const panza = { x: tito.x, y: PISO - 230 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, x: 160, y: PISO - 450, zoom: 0.8 },
          { f: peso - 2, x: 200, y: PISO - 450, zoom: 0.84, curva: "lineal" },
          { f: peso + 8, x: c.x - 330, y: PISO - 380, zoom: 1.5, curva: "rapido" },
          { f: michiHabla - 16, x: c.x - 300, y: PISO - 370, zoom: 1.55, curva: "lineal" },
          { f: michiHabla - 4, x: panza.x, y: panza.y, zoom: 2.0, curva: "suave" },
          { f: michiHabla, x: michiA.x, y: michiA.y - 260, zoom: 2.5, curva: "corte" },
          { f: finMichi, x: panza.x, y: panza.y - 60, zoom: 1.6, curva: "corte" },
        ]}
        sacudidas={[{ f: peso + 8, fuerza: 10, dur: 10 }]}
      >
        <Capa p={1}>
          <CarroSanta
            c={c}
            rot={-2.5}
            f={{ danos: 1 }}
            adentro={
              <g>
                <Regalo x={c.x - 350} y={c.y - 320} escala={0.5} color="#4FC3F7" />
                <Regalo x={c.x - 420} y={c.y - 400} escala={0.45} color="#8BE07A" rot={12} />
              </g>
            }
            michi={{
              boca: g.boca("michi"),
              mirar: segun(frame, [[0, 0.8], [michiHabla, 0]]),
              expresion: segun(frame, [[0, "neutral"], [peso, "sorprendido"], [michiHabla, "picaro"]]),
              pose: "normal",
            }}
          />
          <Actor
            personaje="tito"
            {...tito}
            disfraz="santa"
            mirar={segun(frame, [[0, 0.7], [peso, 0.7], [finMichi, -0.2]])}
            expresion={segun(frame, [[0, "feliz"], [peso, "sorprendido"], [finMichi, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [peso, "panico"], [peso + 20, "normal"]])}
          />
          <Dibujo>
            <Policia x={poli.x} y={poli.y} voltear anota={frame >= 10} />
          </Dibujo>
          {frame >= finMichi ? <Signo x={tito.x} y={PISO - 640} desde={finMichi + 2} texto="?" /> : null}
        </Capa>
      </Escenario>
      <LucesPatrulla desde={0} hasta={peso} />
      <CartelDia cambios={[[0, "4", "HORA"]]} hasta={michiHabla} />
      <Sello texto="EXCESO DE PESO" tipo="no" desde={peso + 10} dur={michiHabla - peso - 12} y={760} rot={-6} />
      <Onomatopeya texto="¡ALTO!" x={760} y={700} desde={4} dur={34} tam={150} color="#4FC3F7" rot={8} />
      <Sfx nombre="ding" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={10} volumen={0.4} />
      <Sfx nombre="golpe" desde={peso + 10} volumen={0.7} />
      <Sfx nombre="tension" desde={michiHabla - 16} volumen={0.4} />
      <Sfx nombre="pop" desde={michiHabla} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Horas 5 y 6: la subida (3 caballos de fuerza) · tráfico y transferencias ----------

const EscHora56: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const aire = g.t("10", 32); // "apaga el aire"
  const pantalla = g.t("10", 72); // "para liberar sus tres caballos de fuerza"
  const trafico = g.t("11") - 4;
  const ninos = g.t("11", 34);
  const notis = [g.t("11", 40), g.t("11", 66), g.t("11", 92)];
  const subiendo = frame < trafico;
  const cx = subiendo ? -260 + frame * 1.2 : 0;
  const c: Coche = { x: cx, y: PISO, escala: 1 };
  const tiembla = subiendo ? Math.sin(frame * 2.4) * 4 : 0;
  const tito = asiento(c, "tito");
  const cara = enCuerpo(tito, PUNTOS_TITO.cabeza);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={
          subiendo
            ? [
                { f: 0, x: -200, y: PISO - 380, zoom: 0.9, rot: -11 },
                { f: aire - 4, x: cx, y: PISO - 400, zoom: 0.95, rot: -11, curva: "lineal" },
                { f: aire + 4, x: tito.x, y: tito.y - 380, zoom: 2.1, rot: -11, curva: "rapido" },
              ]
            : [
                { f: trafico, x: 260, y: PISO - 430, zoom: 0.72, rot: 0 },
                { f: ninos, x: 160, y: PISO - 420, zoom: 0.8, rot: 0, curva: "suave" },
              ]
        }
        sacudidas={subiendo ? [{ f: aire, fuerza: 6, dur: 8 }] : [{ f: trafico + 4, fuerza: 8, dur: 8 }]}
      >
        <Capa p={1}>
          {!subiendo ? (
            <>
              <Dibujo>
                <Camion x={1250} y={PISO} escala={0.75} ruta="RUTA 25" id="camion-qps011" />
              </Dibujo>
            </>
          ) : null}
          <CarroSanta
            c={c}
            dx={tiembla}
            f={{ danos: 1 }}
            tito={{
              mirar: subiendo ? 0.6 : 0.8,
              expresion: segun(frame, [[0, "asustado"], [aire, "molesto"], [trafico, "molesto"], [ninos, "sorprendido"]]),
              pose: segun(frame, [[0, "normal"], [aire, "senalar"], [aire + 16, "normal"]]),
            }}
            michi={{ expresion: subiendo ? "asustado" : "molesto", mirar: 0.5 }}
          />
          <Dibujo>
            <Humo x={c.x - 500} y={PISO - 110} desde={0} hasta={trafico} cada={6} color="#4A4A55" tam={1.1} />
            {subiendo ? <Sudor x={cara.x} y={cara.y + 40} desde={0} /> : null}
            {!subiendo ? (
              <>
                <Carro x={-900} y={PISO} escala={2.1} color="#4FC3F7" />
                <Carro x={-1900} y={PISO} escala={2.1} color="#8BE07A" />
              </>
            ) : null}
          </Dibujo>
        </Capa>
      </Escenario>
      {/* la hoja del reloj se va con la pantalla de Bit y regresa para dar vuelta a la HORA 6 */}
      <CartelDia cambios={[[0, "5", "HORA"]]} hasta={pantalla} />
      <CartelDia cambios={[[trafico, "5", "HORA"], [trafico + 8, "6", "HORA"]]} />
      <Onomatopeya texto="AIRE: OFF" x={560} y={1150} desde={aire + 2} dur={pantalla - aire - 4} tam={120} color="#7CF5FF" rot={-6} />
      {frame >= pantalla && frame < trafico ? <PantallaCaballos desde={pantalla} /> : null}
      <Onomatopeya texto="¡PIIIP!" x={760} y={760} desde={trafico + 6} dur={26} tam={140} color="#FFD93D" rot={8} />
      <Onomatopeya texto="¡PIIIP!" x={300} y={880} desde={trafico + 18} dur={22} tam={110} color="#FF8FA3" rot={-8} />
      <Notificacion desde={notis[0]} i={0} monto="$50" concepto="bicicleta" />
      <Notificacion desde={notis[1]} i={1} monto="$30" concepto="licuadora" />
      <Notificacion desde={notis[2]} i={2} monto="$5" concepto="lo que pediste" />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="tension" desde={4} volumen={0.3} />
      <Sfx nombre="pop" desde={aire} volumen={0.6} />
      <Sfx nombre="glitch" desde={pantalla} volumen={0.5} />
      <Sfx nombre="mareo" desde={pantalla + 34} volumen={0.4} />
      <Sfx nombre="whoosh" desde={trafico} volumen={0.4} />
      <Sfx nombre="boing" desde={trafico + 6} volumen={0.4} />
      {notis.map((t) => (
        <Sfx key={t} nombre="ding" desde={t} volumen={0.5} />
      ))}
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Hora 8: el motor hierve · la leche de los niños · empeora ----------

const EscHora8: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const leche = g.t("12", 44); // "Santa le echa la leche"
  const galleta = g.t("12", 84);
  const empeora = g.t("12", 116);
  const c: Coche = { x: -260, y: PISO, escala: 1 };
  const motor = { x: c.x + 380, y: PISO - 330 };
  const tito = { x: 560, y: PISO, altura: TITO };
  const michi = { x: -700, y: PISO, altura: MICHI };
  const vertiendo = frame >= leche && frame < empeora;
  const mano = enCuerpo(tito, vertiendo ? PUNTOS_TITO.manoDer.senalar : PUNTOS_TITO.manoDer.normal);
  const manoIzq = enCuerpo(tito, PUNTOS_TITO.manoIzq.normal);
  const nivel = 1 - tramo(frame, leche + 6, 40);
  const vaso = vertiendo ? { x: mano.x - 140, y: mano.y - 10, rot: -110 } : { x: mano.x, y: mano.y + 20, rot: 0 };
  const nube = tramo(frame, empeora, 18);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, x: motor.x, y: motor.y - 60, zoom: 1.6 },
          { f: leche - 2, x: motor.x + 60, y: motor.y - 40, zoom: 1.5, curva: "lineal" },
          { f: leche + 8, x: 280, y: PISO - 400, zoom: 1.15, curva: "rapido" },
          { f: empeora - 2, x: 260, y: PISO - 400, zoom: 1.12, curva: "lineal" },
          { f: empeora + 10, x: 0, y: PISO - 700, zoom: 0.7, curva: "rapido" },
        ]}
        sacudidas={[{ f: empeora, fuerza: 26, dur: 20 }]}
      >
        <Capa p={1}>
          <CarroSanta c={c} f={{ cofre: 1, danos: 1 }} />
          <Actor
            personaje="michi"
            {...michi}
            disfraz="duende"
            mirar={0.7}
            expresion={segun(frame, [[0, "asustado"], [empeora, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [leche, "panico"]])}
            movimientos={[{ tipo: "volar", desde: empeora + 2, dur: 34, dx: 700, dy: -1500, giros: 2 }]}
            semilla={2}
          />
          <Dibujo>
            <Humo x={motor.x} y={motor.y} desde={0} cada={6} color="#FFFFFF" tam={1} deriva={0.5} />
            {/* la nube de vapor que lo empeora todo */}
            {nube > 0
              ? [0, 1, 2, 3, 4, 5, 6].map((i) => {
                  const a = (i / 7) * Math.PI * 2;
                  const d = 60 + nube * 230;
                  return (
                    <circle
                      key={i}
                      cx={motor.x + Math.cos(a) * d * 0.9}
                      cy={motor.y - 200 * nube + Math.sin(a) * d * 0.6}
                      r={90 + nube * 150}
                      fill="#F4F6FA"
                      opacity={0.88}
                    />
                  );
                })
              : null}
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            disfraz="santa"
            mirar={-0.8}
            expresion={segun(frame, [[0, "asustado"], [leche, "picaro"], [empeora, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [leche, "senalar"], [empeora, "panico"]])}
            movimientos={[{ tipo: "temblar", desde: empeora, dur: 30, fuerza: 10 }]}
          />
          <Dibujo>
            {vertiendo && nivel > 0 ? (
              <path
                d={`M ${vaso.x - 60} ${vaso.y - 30} Q ${(vaso.x + motor.x) / 2 - 40} ${vaso.y - 60} ${motor.x + 40} ${motor.y + 10}`}
                stroke="#FFFFFF"
                strokeWidth={22}
                fill="none"
                strokeLinecap="round"
              />
            ) : null}
            {frame < empeora ? <VasoLeche x={vaso.x} y={vaso.y} escala={0.8} rot={vaso.rot} nivel={vertiendo ? nivel : 1} /> : null}
            {frame < galleta ? (
              <Galleta x={manoIzq.x} y={manoIzq.y + 10} escala={0.7} />
            ) : frame < galleta + 10 ? (
              (() => {
                const q = tramo(frame, galleta, 10);
                return <Galleta x={manoIzq.x + (motor.x - manoIzq.x) * q} y={manoIzq.y + (motor.y - manoIzq.y) * q - Math.sin(q * Math.PI) * 200} escala={0.7} rot={q * 400} />;
              })()
            ) : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "8", "HORA"]]} hasta={empeora} />
      <Onomatopeya texto="¡FSSSS!" x={720} y={760} desde={4} dur={leche - 8} tam={140} color="#FFFFFF" rot={8} />
      <Onomatopeya texto="LECHE" x={420} y={1600} desde={leche + 6} dur={30} tam={110} color="#FFFFFF" rot={-6} />
      <Destello desde={empeora} dur={10} color="#FFFFFF" />
      <Onomatopeya texto="¡PFFFF!" x={540} y={900} desde={empeora + 2} dur={g.duracion - empeora - 2} tam={220} color="#7CD3FF" rot={-8} />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="tension" desde={2} volumen={0.3} />
      <Sfx nombre="whoosh" desde={leche + 4} volumen={0.4} />
      <Sfx nombre="pop" desde={galleta + 10} volumen={0.5} />
      <Sfx nombre="boom" desde={empeora} volumen={0.8} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 8. Hora 10: el mecánico (Don Toño) · "¿cuánto?" · Santa deja de creer ----------

const EscHora10: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const cuanto = g.t("14");
  const bit = g.t("15");
  const anos = g.t("15", 38);
  const creer = g.t("15", 97);
  const c: Coche = { x: -560, y: PISO, escala: 1 };
  const tono = { x: 120, y: PISO, altura: TONO };
  const tito = { x: 640, y: PISO, altura: TITO };
  const gris = tramo(frame, creer, 24);
  const llave = enCuerpo({ ...tono, voltear: false }, [270, 405]);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...plano("medio", { x: tono.x - 80, altura: TONO }), y: PISO - TONO * 0.62 },
          { f: cuanto - 1, ...plano("primer", { x: tito.x, altura: TITO }), y: PISO - TITO * 0.78, curva: "corte" },
          { f: bit, x: tito.x - 180, y: PISO - 400, zoom: 1.1, curva: "rapido" },
          { f: anos, x: tito.x - 100, y: PISO - 420, zoom: 1.25, curva: "suave" },
          { f: creer, x: tito.x, y: PISO - 470, zoom: 2.4, curva: "lineal" },
          { f: g.duracion, x: tito.x, y: PISO - 470, zoom: 2.6, curva: "lineal" },
        ]}
        sacudidas={[{ f: cuanto, fuerza: 10, dur: 8 }]}
      >
        <Capa p={1}>
          <CarroSanta c={c} f={{ cofre: 1, danos: 2 }} />
          <Dibujo>
            <Humo x={c.x + 380} y={PISO - 330} desde={0} cada={10} color="#8C8C99" tam={0.7} deriva={0.4} />
          </Dibujo>
          <Actor
            personaje="tono"
            {...tono}
            boca={g.boca("tono")}
            mirar={segun(frame, [[0, -0.5], [g.t("13", 30), 0.6]])}
            expresion={segun(frame, [[0, "neutral"], [cuanto, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [g.t("13", 30), "senalar"], [bit, "normal"]])}
            semilla={5}
          />
          <Dibujo>
            <LlaveInglesa x={llave.x + 10} y={llave.y + 30} escala={0.7} rot={-20} />
          </Dibujo>
          <div style={{ position: "absolute", left: 0, top: 0, filter: `grayscale(${gris})` }}>
            <Actor
              personaje="tito"
              {...tito}
              disfraz="santa"
              boca={g.boca("tito")}
              mirar={segun(frame, [[0, -0.6], [cuanto, -0.3], [bit, 0]])}
              expresion={segun(frame, [[0, "neutral"], [cuanto, "sorprendido"], [bit + 8, "asustado"], [creer, "molesto"]])}
              pose={segun(frame, [[0, "normal"], [cuanto, "pensar"], [bit + 8, "panico"], [creer, "normal"]])}
              movimientos={[{ tipo: "temblar", desde: bit + 8, dur: 30, fuerza: 8 }]}
            />
          </div>
        </Capa>
      </Escenario>
      <Noche opacidad={gris * 0.9} />
      <CartelDia cambios={[[0, "10", "HORA"]]} hasta={bit} />
      <Cotizacion desde={bit - 2} hasta={anos + 18} />
      <Sello texto="YA NO CREE" tipo="no" desde={creer + 20} dur={g.duracion - creer - 20} y={760} rot={-8} />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="boing" desde={cuanto} volumen={0.4} />
      <Sfx nombre="pop" desde={bit - 2} volumen={0.6} />
      <Sfx nombre="tension" desde={creer} volumen={0.6} />
      <Sfx nombre="golpe" desde={creer + 20} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 9. Hora 12: el Fiesta muere · el anuncio · "solo detalles de pintura" ----------

const EscHora12: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const rueda = g.t("16", 4);
  const defensa = g.t("16", 16);
  const anuncio = g.t("16", 40);
  const vuelve = g.t("17") - 4;
  const puerta = g.t("17", 62);
  const c: Coche = { x: -120, y: PISO, escala: 1 };
  const tito = { x: 600, y: PISO, altura: TITO };
  const cae = tramo(frame, rueda, 10);
  const inclina = 5 * salida(cae);
  const rx = c.x + 300 + Math.max(0, frame - rueda) * 26;
  const puertaQ = tramo(frame, puerta, 10);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, x: c.x + 80, y: PISO - 400, zoom: 0.95 },
          { f: defensa + 10, x: c.x + 140, y: PISO - 380, zoom: 1.05, curva: "suave" },
          { f: vuelve, x: 140, y: PISO - 430, zoom: 0.84, curva: "corte" },
          { f: puerta - 2, x: 160, y: PISO - 430, zoom: 0.88, curva: "lineal" },
          { f: puerta + 6, x: 200, y: PISO - 380, zoom: 0.95, curva: "rapido" },
        ]}
        sacudidas={[
          { f: rueda + 10, fuerza: 14, dur: 12 },
          { f: defensa, fuerza: 8, dur: 8 },
          { f: puerta + 10, fuerza: 12, dur: 10 },
        ]}
      >
        <Capa p={1}>
          <CarroSanta
            c={c}
            rot={inclina}
            f={{ danos: 3, sinRueda: frame >= rueda, sinDefensa: frame >= defensa, sinPuerta: frame >= puerta + 10 }}
          />
          <Dibujo>
            <Humo x={c.x + 380} y={PISO - 300} desde={0} cada={7} color="#6A6A76" tam={1.1} deriva={0.4} />
            {frame >= rueda && rx < 3000 ? (
              <g transform={`rotate(${(frame - rueda) * 20} ${rx} ${PISO - 88})`}>
                <circle cx={rx} cy={PISO - 88} r={88} fill="#2D3A4D" stroke={TINTA} strokeWidth={5} />
                <circle cx={rx} cy={PISO - 88} r={44} fill="#C9CED6" stroke={TINTA} strokeWidth={4} />
                <rect x={rx - 5} y={PISO - 128} width={10} height={36} rx={4} fill="#8C96A6" />
              </g>
            ) : null}
            {frame >= defensa ? <rect x={c.x + 400} y={PISO - 30} width={84} height={40} rx={14} fill="#5A6478" stroke={TINTA} strokeWidth={4} transform={`rotate(${8 + 4 * tramo(frame, defensa, 6)} ${c.x + 440} ${PISO})`} /> : null}
            {frame >= puerta ? (
              <g transform={`translate(${40 * puertaQ} ${110 * clamp01(puertaQ * 2)}) translate(0 ${PISO}) scale(${1 + 0.15 * clamp01(puertaQ * 2 - 1)} ${1 - 0.82 * clamp01(puertaQ * 2 - 1)}) translate(0 ${-PISO})`}>
                <path d={`M ${c.x - 150} ${PISO - 300} H ${c.x + 250} V ${PISO - 110} H ${c.x - 150} Z`} fill="#E5484D" stroke={TINTA} strokeWidth={5} />
                <path d={`M ${c.x - 150} ${PISO - 300} L ${c.x - 140} ${PISO - 560} L ${c.x + 30} ${PISO - 560} L ${c.x + 262} ${PISO - 310}`} stroke={TINTA} strokeWidth={10} fill="none" />
              </g>
            ) : null}
          </Dibujo>
          {frame >= vuelve ? (
            <Actor
              personaje="tito"
              {...tito}
              disfraz="santa"
              boca={g.boca("tito")}
              mirar={segun(frame, [[0, 0], [puerta + 4, -0.6], [puerta + 24, 0]])}
              expresion={segun(frame, [[0, "feliz"], [puerta + 4, "sorprendido"], [puerta + 24, "feliz"]])}
              pose={segun(frame, [[0, "senalar"], [puerta + 4, "normal"], [puerta + 24, "senalar"]])}
              movimientos={[{ tipo: "entrar", desde: vuelve, dur: 12, dx: 300 }]}
            />
          ) : null}
          {frame >= puerta + 10 ? <Polvo x={c.x} y={PISO} desde={puerta + 10} ancho={1.4} /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "12", "HORA"]]} hasta={anuncio} />
      <Onomatopeya texto="¡CRASH!" x={600} y={820} desde={rueda + 10} dur={anuncio - rueda - 12} tam={170} color="#FF8FA3" rot={-8} />
      {frame >= anuncio && frame < vuelve ? <PantallaAnuncio desde={anuncio} /> : null}
      <Onomatopeya texto="¡CLONK!" x={320} y={900} desde={puerta + 10} dur={26} tam={140} color="#FFD93D" rot={8} />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="golpe" desde={rueda + 10} volumen={0.8} />
      <Sfx nombre="golpe" desde={defensa} volumen={0.5} />
      <Sfx nombre="glitch" desde={anuncio} volumen={0.5} />
      <Sfx nombre="ding" desde={anuncio + 10} volumen={0.5} />
      <Sfx nombre="whoosh" desde={vuelve} volumen={0.4} />
      <Sfx nombre="golpe" desde={puerta + 10} volumen={0.8} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 10. Remate: Día 1 · Rodolfo maneja para una app y gana más que Santa ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const app = g.t("18", 61); // "ahora maneja para una app"
  const pasa = g.t("18", 92); // el carro pasa frente a Santa
  const gana = g.t("18", 110); // "y gana más que Santa"
  const cierre = g.fin("18", 10);
  const tito = { x: -60, altura: TITO };
  const carroX = (frame - pasa) * 34;
  const nieve = tramo(frame, pasa, 8);
  const cara = enCuerpo(tito, PUNTOS_TITO.cabeza);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="polo-norte"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x + 60, altura: TITO }) },
          { f: app - 2, ...plano("medio", { x: tito.x + 60, altura: TITO }), zoom: 1.45, curva: "lineal" },
          { f: app + 8, x: 0, y: -440, zoom: 0.9, curva: "rapido" },
          { f: gana + 6, x: 60, y: -440, zoom: 0.9, curva: "lineal" },
          { f: gana + 16, ...plano("primer", { x: tito.x, altura: TITO }), curva: "rapido" },
        ]}
        sacudidas={[{ f: pasa, fuerza: 14, dur: 12 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Costal x={tito.x - 300} escala={0.9} rot={-6} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            disfraz="santa"
            mirar={segun(frame, [[0, -0.8], [app + 10, -0.8], [pasa, 0.8], [gana + 16, 0]])}
            expresion={segun(frame, [[0, "molesto"], [app + 10, "feliz"], [pasa, "sorprendido"], [gana + 16, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [app + 4, "senalar"], [pasa, "panico"], [gana + 16, "normal"]])}
            voltear
            movimientos={[{ tipo: "temblar", desde: pasa, dur: 20, fuerza: 8 }]}
          />
          <Dibujo>
            {/* montón de nieve que le echa encima el carro al pasar */}
            {nieve > 0 ? (
              <g>
                <ellipse cx={tito.x} cy={-40} rx={260 * nieve} ry={200 * nieve} fill="#FFFFFF" stroke="#DCE6FB" strokeWidth={6} />
                <ellipse cx={cara.x} cy={cara.y - 70} rx={110 * nieve} ry={50 * nieve} fill="#FFFFFF" stroke="#DCE6FB" strokeWidth={5} />
              </g>
            ) : null}
            {frame >= pasa - 60 && carroX < 3200 ? (
              <g>
                <defs>
                  <clipPath id="ventana-app">
                    <rect x={carroX - 240} y={-640} width={620} height={300} />
                  </clipPath>
                </defs>
                <Carro x={carroX} y={0} escala={2.3} color="#F2C84B" />
                <g clipPath="url(#ventana-app)">
                  <Reno x={carroX + 130} y={-110} escala={0.62} brazo="volante" lentes semilla={4} />
                </g>
                <rect x={carroX - 150} y={-520} width={140} height={60} rx={12} fill="#1F1B2E" stroke="#FFFFFF" strokeWidth={4} />
                <text x={carroX - 80} y={-476} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={42} fill="#8BE07A">
                  APP
                </text>
                {[0, 1, 2, 3].map((i) => {
                  const t = frame - gana - i * 4;
                  if (t < 0) return null;
                  return <Billete key={i} x={carroX - 200 - t * 18 - i * 60} y={-420 - Math.sin(t / 5 + i) * 60 + t * 2} escala={0.8} rot={t * 12 + i * 40} />;
                })}
              </g>
            ) : null}
          </Dibujo>
          {frame >= pasa ? <Polvo x={tito.x + 200} y={0} desde={pasa} ancho={2} /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "DÍA"]]} hasta={app} />
      <Particulas tipo="nieve" desde={pasa} cantidad={60} />
      <Onomatopeya texto="¡FIUUUM!" x={540} y={760} desde={pasa - 4} dur={24} tam={160} color="#FFD93D" rot={-6} />
      <Onomatopeya texto="$$$" x={780} y={620} desde={gana} dur={cierre - gana} tam={150} color="#8BE07A" rot={8} />
      <Cierre desde={cierre} frase="RODOLFO GANA MÁS QUE SANTA" />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="whoosh" desde={pasa - 6} volumen={0.8} />
      <Sfx nombre="golpe" desde={pasa + 2} volumen={0.5} />
      <Sfx nombre="ding" desde={gana} volumen={0.5} />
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
  "hora-5-6": EscHora56,
  "hora-8": EscHora8,
  "hora-10": EscHora10,
  "hora-12": EscHora12,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
