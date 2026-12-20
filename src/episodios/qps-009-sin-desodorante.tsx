import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-009-sin-desodorante/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Corazones, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, EstrellasMareo, LineasAccion, Onomatopeya, Particulas, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import {
  Billete,
  Camion,
  Casco,
  Corona,
  Desodorante,
  enCuerpo,
  Letrero,
  Limon,
  Microfono,
  Mosca,
  NARIZ_MICHI,
  NubeOlor,
  Perfume,
  Persona,
  PinzaNariz,
  PUNTOS_MICHI,
  PUNTOS_TITO,
  Sudor,
} from "../objetos/Objetos";

/*
 * qps-009-sin-desodorante — ¿Qué pasaría si no existiera el desodorante?
 * Línea de tiempo Día 1 → Día 365 con el calendario arriba; Bit narra en off y Tito es "tú".
 * Hilo visual: la nube verde de olor (NubeOlor) crece en cada día. Callback a qps-004: los desodorantes con caritas
 * se van caminando el día 1 ("ME VOY") y el gigante vuelve en el giro ("¡VOLVÍ!").
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);

const TITO = 580;
const MICHI = 470;
const TONO = 560;
const VALE = 560;
const BIT = 540;

const ROPA = ["#6C8EBF", "#E07A5F", "#81B29A", "#F2CC8F", "#B388FF", "#3FB8AF", "#FF8FA3", "#5B6678"];

type Pos = { x: number; y?: number; altura: number; voltear?: boolean };

/** Centro del pecho de Tito: ahí va la nube de olor. */
const pecho = (t: Pos) => enCuerpo(t, [200, 300]);

// ---------- Piezas del episodio ----------

/** Nube de olor alrededor de un personaje: la parte de atrás va antes del <Actor> y las líneas, después. */
const OlorAtras: React.FC<{ t: Pos; intensidad: number; semilla?: string }> = ({ t, intensidad, semilla }) => {
  const p = pecho(t);
  return <NubeOlor x={p.x} y={p.y} intensidad={intensidad} parte="fondo" semilla={semilla} />;
};
const OlorFrente: React.FC<{ t: Pos; intensidad: number; semilla?: string }> = ({ t, intensidad, semilla }) => {
  const p = pecho(t);
  return <NubeOlor x={p.x} y={p.y - 120 * (t.altura / 600)} intensidad={intensidad} parte="frente" semilla={semilla} />;
};

/** Espejo horizontal de un dibujo alrededor de x (para objetos que solo miran a un lado). */
const Espejo: React.FC<{ x: number; children: React.ReactNode }> = ({ x, children }) => (
  <g transform={`translate(${x} 0) scale(-1 1) translate(${-x} 0)`}>{children}</g>
);

/** Franja de noticiero en pantalla que entra desde la izquierda. */
const UltimaHora: React.FC<{ desde: number; hasta: number; texto: string; y?: number }> = ({ desde, hasta, texto, y = 1380 }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || frame >= hasta) return null;
  const entra = salida(clamp01(t / 12));
  const sale = clamp01((frame - hasta + 8) / 8);
  const parpadeo = Math.floor(t / 8) % 2 ? 1 : 0.6;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: y,
        width: 1080,
        transform: `translateX(${(1 - entra) * -1100 + sale * 1100}px) rotate(-3deg)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          background: "#FFD93D",
          color: TINTA,
          fontFamily: FUENTE_TITULO,
          fontSize: 50,
          padding: "6px 30px",
          marginLeft: 40,
          border: `6px solid ${TINTA}`,
          borderBottom: "none",
          borderRadius: "16px 16px 0 0",
          opacity: parpadeo,
        }}
      >
        ● ÚLTIMA HORA
      </div>
      <div
        style={{
          width: 1180,
          marginLeft: -50,
          background: "#E5484D",
          color: "#FFFFFF",
          fontFamily: FUENTE_TITULO,
          fontSize: 68,
          padding: "14px 0 18px 100px",
          border: `6px solid ${TINTA}`,
        }}
      >
        {texto}
      </div>
    </div>
  );
};

/** Gente corriendo en pánico de izquierda a derecha (o al revés con `dir` −1). Va en un <Dibujo>. */
const Estampida: React.FC<{ desde: number; n: number; x0: number; dir?: 1 | -1; escala?: number; semilla?: string }> = ({
  desde,
  n,
  x0,
  dir = 1,
  escala = 0.85,
  semilla = "est",
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const t = frame - desde - i * 6;
        if (t < 0) return null;
        const vel = 34 + random(`${semilla}-v-${i}`) * 16;
        const x = x0 + dir * (t * vel - random(`${semilla}-x-${i}`) * 300);
        const bote = -Math.abs(Math.sin(t / 3 + i)) * 40;
        return (
          <Persona
            key={i}
            x={x}
            y={bote + (i % 2) * 30}
            escala={escala}
            brazos="arriba"
            cara="asco"
            color={ROPA[(i * 3) % ROPA.length]}
            semilla={i + 10}
            voltear={dir < 0}
          />
        );
      })}
    </>
  );
};

/** Barra de dominadas: dos postes y la barra en y = `alto`. Va en un <Dibujo>. */
const BarraDominadas: React.FC<{ x: number; alto: number; ancho?: number }> = ({ x, alto, ancho = 560 }) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s}>
        <rect x={x + (s * ancho) / 2 - 18} y={alto - 40} width={36} height={-alto + 40} rx={12} fill="#4A5568" stroke={TINTA} strokeWidth={5} />
        <rect x={x + (s * ancho) / 2 - 60} y={-24} width={120} height={24} rx={10} fill="#4A5568" stroke={TINTA} strokeWidth={5} />
      </g>
    ))}
    <rect x={x - ancho / 2 - 30} y={alto - 14} width={ancho + 60} height={28} rx={14} fill="#B9C2CF" stroke={TINTA} strokeWidth={5} />
  </g>
);

/** Bombero: persona de rojo con casco. Va en un <Dibujo>. */
const Bombero: React.FC<{ x: number; y?: number; semilla: number; escala?: number; voltear?: boolean; cara?: "normal" | "asco" }> = ({
  x,
  y = 0,
  semilla,
  escala = 0.95,
  voltear = true,
  cara = "normal",
}) => (
  <g>
    <Persona x={x} y={y} escala={escala} color="#E5484D" brazos="abajo" cara={cara} semilla={semilla} voltear={voltear} />
    <Casco x={x} y={y - 500 * escala} escala={1.05 * escala} />
    <rect x={x - 86 * escala} y={y - 250 * escala} width={172 * escala} height={22 * escala} fill="#FFD93D" />
  </g>
);

/** Luz roja de alarma que gira en toda la pantalla. */
const Alarma: React.FC<{ desde: number; hasta?: number }> = ({ desde, hasta = Infinity }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const a = Math.sin((frame - desde) / 3);
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundColor: `rgba(255, 40, 40, ${0.12 + 0.12 * a})` }} />;
};

/** Cebolla morada de caricatura. Va en un <Dibujo>. */
const Cebolla: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M 0 -80 Q 70 -20 56 30 Q 40 70 0 70 Q -40 70 -56 30 Q -70 -20 0 -80 Z" fill="#B565C9" stroke={TINTA} strokeWidth={5} />
    <path d="M 0 -76 Q 30 -10 22 60 M 0 -76 Q -30 -10 -22 60" stroke="#8E44AD" strokeWidth={4} fill="none" />
    <path d="M -6 -80 q -10 -30 -2 -50 M 6 -80 q 14 -24 6 -46" stroke="#5FB36B" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -14 70 l -6 14 M 0 70 v 16 M 14 70 l 6 14" stroke="#E8CC94" strokeWidth={4} />
  </g>
);

/** Flor y vaina de vainilla. Va en un <Dibujo>. */
const Vainilla: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -70 70 Q -10 20 60 -70" stroke={TINTA} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M -70 70 Q -10 20 60 -70" stroke="#5A3E2B" strokeWidth={13} fill="none" strokeLinecap="round" />
    {[0, 1, 2, 3, 4].map((i) => (
      <ellipse key={i} cx={-30} cy={-40} rx={18} ry={38} fill="#FFF3C4" stroke={TINTA} strokeWidth={4} transform={`rotate(${i * 72} -30 -40) translate(0 -26)`} />
    ))}
    <circle cx={-30} cy={-40} r={14} fill="#F2C84B" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Corbata para Tito (punto del cuello). Va en un <Dibujo>. */
const Corbata: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -16 0 H 16 L 10 22 H -10 Z" fill="#3D8BE5" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -10 22 H 10 L 22 110 L 0 134 L -22 110 Z" fill="#3D8BE5" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -14 60 L 16 44 M -18 92 L 20 74" stroke="#F2C84B" strokeWidth={6} />
  </g>
);

/** Escenario de concierto: tarima con bocinas y reflectores. Piso de la tarima en y = −200. Va en un <Dibujo>. */
const Tarima: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={x - 620} y={-1500} width={30} height={1500} fill="#3D4A5C" />
      <rect x={x + 590} y={-1500} width={30} height={1500} fill="#3D4A5C" />
      <rect x={x - 620} y={-1520} width={1240} height={60} rx={12} fill="#3D4A5C" />
      {[-420, -140, 140, 420].map((dx, i) => (
        <g key={dx}>
          <rect x={x + dx - 34} y={-1470} width={68} height={60} rx={14} fill="#2D3A4D" stroke={TINTA} strokeWidth={4} />
          <circle cx={x + dx} cy={-1410} r={22} fill={["#FF5D73", "#FFD93D", "#4FC3F7", "#B388FF"][i]} opacity={0.6 + 0.4 * Math.abs(Math.sin(frame / 7 + i))} />
        </g>
      ))}
      <rect x={x - 560} y={-200} width={1120} height={200} rx={10} fill="#5B4B8A" stroke={TINTA} strokeWidth={5} />
      <rect x={x - 580} y={-220} width={1160} height={34} rx={10} fill="#7A68B0" stroke={TINTA} strokeWidth={5} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={x + s * 470 - 80} y={-560} width={160} height={340} rx={16} fill="#2D3A4D" stroke={TINTA} strokeWidth={5} />
          <circle cx={x + s * 470} cy={-460} r={46} fill="#4A5568" stroke={TINTA} strokeWidth={4} />
          <circle cx={x + s * 470} cy={-460} r={18 + Math.abs(Math.sin(frame / 3)) * 6} fill="#8C96A6" />
          <circle cx={x + s * 470} cy={-310} r={34} fill="#4A5568" stroke={TINTA} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Haces de luz de los reflectores (van después de <Noche>, para que brillen). Va en un <Dibujo>. */
const Haces: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {[-420, -140, 140, 420].map((dx, i) => {
        const a = Math.sin(frame / 20 + i * 1.3) * 18;
        return (
          <path
            key={dx}
            d={`M ${x + dx - 20} -1410 L ${x + dx - 260} -200 L ${x + dx + 260} -200 L ${x + dx + 20} -1410 Z`}
            fill={["#FF5D73", "#FFD93D", "#4FC3F7", "#B388FF"][i]}
            opacity={0.16}
            transform={`rotate(${a} ${x + dx} -1410)`}
          />
        );
      })}
    </>
  );
};

/** Público visto de espaldas (siluetas), con los brazos arriba desde `manos`. Va en un <Dibujo> en primer término. */
const Publico: React.FC<{ x0: number; x1: number; y: number; manos: number }> = ({ x0, x1, y, manos }) => {
  const frame = useCurrentFrame();
  const sube = salida(clamp01((frame - manos) / 10));
  const cabezas: { x: number; y: number; c: string; i: number }[] = [];
  for (let x = x0, i = 0; x <= x1; x += 150, i++) {
    cabezas.push({ x: x + random(`pub-x-${i}`) * 40, y: y + random(`pub-y-${i}`) * 60, c: ["#3B2A4E", "#2D2440", "#45365E"][i % 3], i });
  }
  return (
    <>
      {cabezas.map((p) => {
        const brinco = frame >= manos ? -Math.abs(Math.sin(frame / 5 + p.i)) * 24 : 0;
        const brazo = (s: -1 | 1) => `M ${p.x + s * 60} ${p.y - 170 + brinco} Q ${p.x + s * (90 - 20 * sube)} ${p.y - 230 - 120 * sube + brinco} ${p.x + s * (70 - 10 * sube)} ${p.y - 200 - 220 * sube + brinco}`;
        return (
          <g key={p.i}>
            {([-1, 1] as const).map((s) => (
              <path key={s} d={brazo(s)} stroke={p.c} strokeWidth={36} fill="none" strokeLinecap="round" />
            ))}
            <rect x={p.x - 90} y={p.y - 200 + brinco} width={180} height={500} rx={70} fill={p.c} />
            <circle cx={p.x} cy={p.y - 260 + brinco} r={70} fill={p.c} />
          </g>
        );
      })}
    </>
  );
};

/** Carro con las ventanas cerradas, para meter a alguien adentro: `parte` "atras" (interior) va antes del actor, "frente" después. */
const CarroCerrado: React.FC<{ x: number; parte: "atras" | "frente"; escala?: number }> = ({ x, parte, escala = 1 }) => (
  <g transform={`translate(${x} 0) scale(${escala})`}>
    {parte === "atras" ? (
      <>
        <path d="M -330 -300 Q -300 -470 -120 -480 H 150 Q 290 -470 330 -300 Z" fill="#C73A3F" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -270 -310 Q -250 -440 -110 -446 H 140 Q 250 -440 280 -310 Z" fill="#5C6E8A" />
      </>
    ) : (
      <>
        {/* vidrio cerrado encima de quien esté adentro */}
        <path d="M -270 -310 Q -250 -440 -110 -446 H 140 Q 250 -440 280 -310 Z" fill="#A9D6EE" opacity={0.35} stroke={TINTA} strokeWidth={5} />
        <path d="M 10 -446 V -310" stroke={TINTA} strokeWidth={10} />
        <path d="M -200 -340 l 60 -70 M -150 -330 l 40 -50 M 80 -340 l 60 -70" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
        <path
          d="M -460 -90 Q -470 -280 -330 -300 H 330 Q 460 -290 470 -160 L 466 -70 H -456 Z"
          fill="#E54B4B"
          stroke={TINTA}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d="M -40 -290 V -90 M -30 -230 h 50" stroke={TINTA} strokeWidth={4} />
        <rect x={430} y={-230} width={36} height={30} rx={10} fill="#FFE66D" stroke={TINTA} strokeWidth={4} />
        {[-280, 290].map((rx) => (
          <g key={rx}>
            <circle cx={rx} cy={-70} r={70} fill="#2D3A4D" stroke={TINTA} strokeWidth={5} />
            <circle cx={rx} cy={-70} r={28} fill="#B9C2CF" />
          </g>
        ))}
      </>
    )}
  </g>
);

/** Notas musicales que suben… y rebotan contra el techo del carro (`techo`). Va en un <Dibujo>. */
const NotasEncerradas: React.FC<{ x: number; y: number; techo: number; desde: number }> = ({ x, y, techo, desde }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const t = (frame - desde + i * 11) % 44;
        const subida = y - t * 9;
        const ny = subida < techo ? techo + (techo - subida) * 0.4 : subida;
        const nx = x + (i - 1.5) * 70 + Math.sin(t / 5 + i) * 14;
        return (
          <g key={i} transform={`translate(${nx} ${ny}) scale(0.9)`} opacity={t < 4 ? t / 4 : 1}>
            <path d="M 0 0 V -60 L 34 -70 V -12" stroke={TINTA} strokeWidth={6} fill="none" />
            <ellipse cx={-8} cy={2} rx={14} ry={10} fill="#FFD93D" stroke={TINTA} strokeWidth={4} />
            <ellipse cx={26} cy={-10} rx={14} ry={10} fill="#FFD93D" stroke={TINTA} strokeWidth={4} />
          </g>
        );
      })}
    </>
  );
};

/** Montaña de limones. (x, y) = base al centro. Va en un <Dibujo>. */
const MontanaLimones: React.FC<{ x: number; y?: number; filas?: number }> = ({ x, y = 0, filas = 6 }) => (
  <>
    {new Array(filas).fill(0).flatMap((_, f) =>
      new Array(filas - f).fill(0).map((__, c) => (
        <Limon
          key={`${f}-${c}`}
          x={x + (c - (filas - f - 1) / 2) * 100}
          y={y - 44 - f * 76}
          escala={1}
          rot={random(`lim-${f}-${c}`) * 40 - 20}
        />
      )),
    )}
  </>
);

/** Billetes que caen girando. Va en un <Dibujo>. */
const LluviaBilletes: React.FC<{ x: number; ancho: number; techo: number; piso: number; desde: number; n?: number }> = ({
  x,
  ancho,
  techo,
  piso,
  desde,
  n = 14,
}) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const t = frame - desde - random(`bil-d-${i}`) * 20;
        if (t < 0) return null;
        const yy = techo + ((t * (9 + random(`bil-v-${i}`) * 5)) % (piso - techo));
        const xx = x + (random(`bil-x-${i}`) - 0.5) * ancho + Math.sin(t / 6 + i) * 40;
        return <Billete key={i} x={xx} y={yy} rot={Math.sin(t / 5 + i) * 50} escala={0.7} />;
      })}
    </>
  );
};

/** Lágrimas de felicidad que saltan de los ojos de Tito. Va en un <Dibujo>. */
const Lagrimas: React.FC<{ t: Pos; desde: number }> = ({ t, desde }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  return (
    <>
      {([-1, 1] as const).flatMap((s) =>
        [0, 1].map((i) => {
          const v = ((frame - desde + i * 9) % 18) / 18;
          const ojo = enCuerpo(t, [200 + s * 40, 168]);
          return (
            <path
              key={`${s}-${i}`}
              d={`M 0 -14 Q 10 0 0 8 Q -10 0 0 -14 Z`}
              transform={`translate(${ojo.x + s * (30 + v * 90)} ${ojo.y - 30 * Math.sin(v * Math.PI) + v * 60}) scale(${1.6 * t.altura / 600})`}
              fill="#7CD3FF"
              stroke={TINTA}
              strokeWidth={2}
            />
          );
        }),
      )}
    </>
  );
};

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -190, altura: TITO };
  const michi = { x: 330, altura: MICHI };
  const puf = g.t("01", 34); // "…desapareciera"
  const mundo = g.t("01", 70); // "…del mundo?"
  const reaccion = g.t("02", -4);
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  const nariz = enCuerpo(michi, NARIZ_MICHI);
  const pinza = pop(clamp01((frame - reaccion - 6) / 8));
  const deso = frame < puf ? 1 : Math.max(0, 1 - clamp01((frame - puf) / 6));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x + 60, altura: TITO }) },
          { f: puf - 4, ...plano("primer", tito), x: tito.x + 60, zoom: 2.0, curva: "suave" },
          { f: mundo, ...plano("medio", { x: tito.x + 60, altura: TITO }), curva: "rapido" },
          { f: reaccion, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
        ]}
        sacudidas={[
          { f: puf, fuerza: 12, dur: 10 },
          { f: reaccion, fuerza: 18, dur: 14 },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-0.7}
            expresion={segun(frame, [[0, "neutral"], [reaccion, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [reaccion, "panico"]])}
            semilla={2}
          />
          <Dibujo>{pinza > 0 ? <PinzaNariz x={nariz.x} y={nariz.y} escala={nariz.k * pinza} /> : null}</Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.5], [puf, 0.3]])}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "feliz"], [puf, "sorprendido"], [mundo, "picaro"]])}
            pose={segun(frame, [[0, "senalar"], [mundo, "senalar"]])}
            movimientos={[{ tipo: "temblar", desde: puf, dur: 14, fuerza: 8 }]}
          />
          <Dibujo>
            {deso > 0 ? <Desodorante x={mano.x + 6} y={mano.y + 120 * mano.k} escala={0.42 * mano.k * (0.4 + 0.6 * deso)} /> : null}
          </Dibujo>
          <Signo x={tito.x + 60} y={-700} desde={puf + 4} dur={mundo - puf} texto="?" />
          <Signo x={michi.x} y={-560} desde={reaccion + 2} texto="!" />
        </Capa>
      </Escenario>
      {/* El gancho tiene que estar en pantalla desde el frame 0 */}
      <Gancho pregunta="NO EXISTIERA EL DESODORANTE?" desde={0} dur={g.duracion} />
      <Destello desde={puf} dur={6} />
      <Onomatopeya texto="¡PUF!" x={640} y={760} desde={puf} dur={26} tam={150} color="#7CD3FF" rot={8} />
      <Onomatopeya texto="¡FUCHI!" x={540} y={680} desde={reaccion + 4} dur={g.duracion - reaccion - 4} tam={150} color="#8BE07A" rot={-6} />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="pop" desde={puf} volumen={0.8} />
      <Sfx nombre="boing" desde={reaccion} volumen={0.7} />
      <Sfx nombre="pop" desde={reaccion + 6} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Día 1: pánico mundial (y a algunos de tu salón ni les cambia) ----------

const EscDia1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const panico = g.t("03", 42); // "pánico mundial"
  const salon = g.t("03", 95); // "Aunque en tu salón"
  const notan = g.t("03", 137); // "algunos ni lo notan"
  const COMPAS = 2600;
  const companeros = [
    { x: COMPAS - 190, color: "#81B29A", semilla: 31 },
    { x: COMPAS + 190, color: "#F2CC8F", semilla: 34 },
  ];
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }) },
          { f: panico, ...plano("general", { x: 200 }), curva: "rapido" },
          { f: salon, ...plano("conjunto", { x: COMPAS }), zoom: 1.15, curva: "corte" },
          { f: notan, ...plano("medio", { x: COMPAS, altura: 560 }), curva: "suave" },
        ]}
        sacudidas={[{ f: panico, fuerza: 16, dur: 20 }]}
      >
        <Capa p={1}>
          <Dibujo>
            {/* desodorantes con caritas que se van de la Tierra (callback de qps-004) */}
            {[0, 1, 2, 3].map((i) => {
              const x = -900 + i * 230 + Math.max(0, frame - i * 3) * 18;
              return frame < panico + 20 ? <Desodorante key={i} x={x} escala={0.8} caminando cartel={i === 0 ? "ME VOY" : undefined} /> : null;
            })}
            <Estampida desde={panico - 10} n={10} x0={-1000} semilla="d1" />
            {/* los compañeros del salón, en su nube de siempre */}
            {companeros.map((c, i) => (
              <g key={i}>
                <NubeOlor x={c.x} y={-260} intensidad={0.9} parte="fondo" semilla={`comp-${i}`} />
                <Persona x={c.x} escala={1.05} color={c.color} cara="feliz" brazos={frame >= notan && i === 0 ? "uno" : "abajo"} semilla={c.semilla} gorra={i === 1} />
                <NubeOlor x={c.x} y={-380} intensidad={0.9} parte="frente" semilla={`comp-${i}`} />
              </g>
            ))}
            <Mosca x={COMPAS - 60 + Math.cos(frame / 8) * 260} y={-560 + Math.sin(frame / 8) * 60} escala={0.7} rot={Math.sin(frame / 4) * 10} />
            <Mosca x={COMPAS + 60 + Math.cos(frame / 7 + 2) * 240} y={-620 + Math.sin(frame / 7 + 2) * 50} escala={0.7} voltear />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1"]]} />
      <UltimaHora desde={panico} hasta={salon} texto="SE ACABÓ EL DESODORANTE" />
      <Onomatopeya texto="¡AAAH!" x={540} y={760} desde={panico + 6} dur={salon - panico - 6} tam={160} color="#FF8FA3" rot={-6} />
      <Sello texto="NI CUENTA SE DIERON" tipo="si" desde={notan + 6} dur={g.duracion - notan - 6} y={1460} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={4} volumen={0.4} />
      <Sfx nombre="tension" desde={panico} volumen={0.6} />
      <Sfx nombre="whoosh" desde={salon} volumen={0.4} />
      <Sfx nombre="ding" desde={notan + 6} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Día 2: el camión ----------

const ESC_CAMION = 0.62;
const VENTANAS_CAMION = [-545, -325, -105, 115, 335];

const EscDia2: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const senor = g.t("04", 38); // "un señor en el camión"
  const brazo = g.t("04", 76); // "levanta el brazo"
  const bajan = g.t("04", 122); // "Todos se bajan"
  const chofer = g.t("04", 163); // "Hasta el chofer"
  // el camión entra, se para y, cuando salta el chofer, se va solo
  const llega = salida(clamp01(frame / Math.max(1, senor - 4)));
  const seVa = Math.max(0, frame - chofer - 10);
  const busX = -1900 + 1900 * llega + seVa * seVa * 0.6;
  const avance = busX + 1900;
  const local = (lx: number, ly: number) => ({ x: busX + lx * ESC_CAMION, y: ly * ESC_CAMION });
  const olor = clamp01((frame - brazo - 6) / 20);
  // pasajeros: cuatro ventanas (la 4.ª es el señor)
  const pasajeros = [0, 1, 2, 4];
  const ventanaSenor = local(VENTANAS_CAMION[3] + 95, -480);
  const saltaChofer = frame >= chofer + 4;
  const dentro = (
    <>
      {pasajeros.map((v, i) =>
        frame < bajan + i * 5 ? (
          <Persona key={v} x={VENTANAS_CAMION[v] + 95} y={-216} escala={0.6} color={ROPA[i]} semilla={i + 40} cara={frame >= brazo + 14 ? "asco" : "normal"} />
        ) : null,
      )}
      <Persona x={VENTANAS_CAMION[3] + 95} y={-216} escala={0.6} color="#E5484D" semilla={47} brazos={frame >= brazo ? "uno" : "abajo"} cara="feliz" />
      {!saltaChofer ? <Persona x={650} y={-210} escala={0.52} color="#3D8BE5" semilla={48} gorra cara={frame >= bajan ? "asco" : "normal"} /> : null}
      {olor > 0 ? <NubeOlor x={VENTANAS_CAMION[3] + 95} y={-420} intensidad={1.6 * olor} parte="fondo" semilla="bus" /> : null}
    </>
  );
  // los que saltan por la ventana
  const saltos = pasajeros.map((v, i) => {
    const t = frame - bajan - i * 5;
    if (t < 0) return null;
    const v0 = local(VENTANAS_CAMION[v] + 95, -330);
    const q = clamp01(t / 16);
    const x = v0.x - 160 * q - Math.max(0, t - 16) * 30;
    const y = v0.y * (1 - q) - Math.sin(q * Math.PI) * 220;
    return <Persona key={v} x={x} y={y} escala={0.6} color={ROPA[i]} semilla={i + 40} brazos="arriba" cara="asco" voltear />;
  });
  const tChofer = frame - chofer - 4;
  const puerta = local(510, -80);
  const choferFuera =
    tChofer >= 0 ? (
      <Persona
        x={puerta.x + 120 * clamp01(tChofer / 14) + Math.max(0, tChofer - 14) * 34}
        y={-Math.sin(clamp01(tChofer / 14) * Math.PI) * 200}
        escala={0.52}
        color="#3D8BE5"
        semilla={48}
        gorra
        brazos="arriba"
        cara="asco"
      />
    ) : null;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, x: 0, y: -360, zoom: 1.1 },
          { f: senor, x: ventanaSenor.x, y: ventanaSenor.y + 70, zoom: 3.4, curva: "rapido" },
          { f: brazo + 22, x: ventanaSenor.x, y: ventanaSenor.y + 60, zoom: 2.6, curva: "suave" },
          { f: bajan - 3, x: ventanaSenor.x, y: ventanaSenor.y + 60, zoom: 2.4, curva: "lineal" },
          { f: bajan - 2, x: -120, y: -360, zoom: 1.0, curva: "corte" },
          { f: chofer, x: 300, y: -340, zoom: 1.05, curva: "suave" },
        ]}
        sacudidas={[{ f: bajan, fuerza: 10, dur: 16 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Camion x={busX} escala={ESC_CAMION} avance={avance} dentro={dentro} id="bus-d2" />
            {olor > 0
              ? VENTANAS_CAMION.map((vx, i) => {
                  const p = local(vx + 95, -620);
                  return <NubeOlor key={vx} x={p.x} y={p.y} intensidad={0.55 * olor} parte="todo" semilla={`ven-${i}`} />;
                })
              : null}
            {saltos}
            {choferFuera}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "2"]]} />
      <LineasAccion desde={bajan} dur={chofer - bajan} />
      <Onomatopeya texto="¡BAJAN!" x={540} y={700} desde={bajan + 2} dur={chofer - bajan - 2} tam={160} color="#FFD93D" rot={-6} />
      <Signo x={540} y={640} desde={chofer + 2} dur={g.duracion - chofer - 2} texto="!" />
      <Sfx nombre="whoosh" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={brazo} volumen={0.5} />
      {[0, 5, 10, 15].map((d) => (
        <Sfx key={d} nombre="boing" desde={bajan + d} volumen={0.4} />
      ))}
      <Sfx nombre="boing" desde={chofer + 4} volumen={0.6} />
      <Sfx nombre="whoosh" desde={chofer + 14} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Día 3: dominadas en el gimnasio… y llegan los bomberos ----------

const BARRA = -800;

const EscDia3: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const dominadas = g.t("05", 41); // "haces dominadas en el gimnasio"
  const boom = g.t("05", 104); // fin de la frase: la nube explota
  const bomberos = g.t("05", 123); // "Llegan los bomberos"
  const fuga = g.t("05", 165); // "buscando una fuga de gas"
  const dato = g.t("05", 200);
  // Tito colgado de la barra (pose pánico = manos arriba); sube y baja en cada dominada
  const sube = frame >= dominadas && frame < boom ? Math.abs(Math.sin(((frame - dominadas) / 22) * Math.PI)) : 0;
  const tito = { x: 0, y: -380 - sube * 70, altura: TITO };
  const reps = frame >= dominadas ? Math.min(3, Math.floor((frame - dominadas) / 22)) : 0;
  const olor = frame < boom ? 0.5 + reps * 0.25 : 2.2;
  const entra = (d: number) => salida(clamp01((frame - bomberos - d) / 22));
  const b1 = 1500 - 1000 * entra(0);
  const b2 = 1700 - 950 * entra(6);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="gimnasio"
        camara={[
          { f: 0, x: 0, y: -700, zoom: 1.2 },
          { f: dominadas, x: 0, y: -760, zoom: 1.6, curva: "suave" },
          { f: boom, x: 0, y: -620, zoom: 0.95, curva: "rapido" },
          { f: bomberos, x: 220, y: -520, zoom: 0.9, curva: "suave" },
          { f: fuga, x: 300, y: -540, zoom: 1.0, curva: "suave" },
        ]}
        sacudidas={[{ f: boom, fuerza: 22, dur: 20 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={olor} semilla="gym" />
            <BarraDominadas x={0} alto={BARRA} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0], [bomberos, 0.8]])}
            expresion={segun(frame, [[0, "feliz"], [dominadas + 30, "picaro"], [boom, "sorprendido"], [bomberos, "asustado"]])}
            pose="panico"
            movimientos={[{ tipo: "temblar", desde: boom, dur: 24, fuerza: 8 }]}
          />
          <Dibujo>
            <rect x={-310} y={BARRA - 14} width={620} height={28} rx={14} fill="#B9C2CF" stroke={TINTA} strokeWidth={5} />
            <OlorFrente t={tito} intensidad={olor} semilla="gym" />
            {frame >= bomberos ? (
              <>
                {/* manguera que entra desde la derecha */}
                <path d={`M 2400 -200 Q ${b2 + 300} -60 ${b2 - 40} -300 L ${b1 - 60} -320`} stroke={TINTA} strokeWidth={34} fill="none" strokeLinecap="round" />
                <path d={`M 2400 -200 Q ${b2 + 300} -60 ${b2 - 40} -300 L ${b1 - 60} -320`} stroke="#F2C84B" strokeWidth={24} fill="none" strokeLinecap="round" />
                <rect x={b1 - 120} y={-336} width={70} height={34} rx={8} fill="#B9C2CF" stroke={TINTA} strokeWidth={4} />
                <Bombero x={b2} semilla={61} cara={frame >= fuga ? "asco" : "normal"} />
                <Bombero x={b1} semilla={62} cara={frame >= fuga ? "asco" : "normal"} />
              </>
            ) : null}
          </Dibujo>
          {frame >= fuga ? <Signo x={b1} y={-640} desde={fuga} dur={dato - fuga} texto="?" /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "3"]]} hasta={dato} />
      <Onomatopeya texto={`¡${reps + 1}!`} x={800} y={620} desde={dominadas + 4} dur={boom - dominadas - 4} tam={130} color="#FFD93D" rot={8} />
      <Onomatopeya texto="¡FUSHHH!" x={540} y={700} desde={boom} dur={bomberos - boom} tam={170} color="#8BE07A" rot={-6} />
      <Alarma desde={boom + 6} />
      <TarjetaDato valor="AZUFRE" texto="en el olor de axila… y en el olor del gas" desde={dato} dur={g.duracion - dato} color="#F2C84B" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      {[0, 22, 44].map((d) => (
        <Sfx key={d} nombre="boing" desde={dominadas + d + 10} volumen={0.3} />
      ))}
      <Sfx nombre="boom" desde={boom} volumen={0.7} />
      <Sfx nombre="tension" desde={boom + 6} volumen={0.6} />
      <Sfx nombre="whoosh" desde={bomberos} volumen={0.6} />
      <Sfx nombre="ding" desde={dato} volumen={0.6} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 5. Día 5: medio frasco de perfume ----------

const EscDia5: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tranquilos = g.t("06"); // "¡Tranquilos!"
  const rocia = g.t("06", 30); // "Medio frasco de perfume…"
  const mezcla = g.fin("06", 2);
  const cebolla = g.t("07", 20); // "…a cebolla"
  const vainilla = g.t("07", 40); // "…con vainilla"
  const desmayo = g.fin("07", 4);
  const tito = { x: -150, altura: TITO };
  const michi = { x: 330, altura: MICHI };
  const nariz = enCuerpo(michi, NARIZ_MICHI);
  const mano = enCuerpo(tito, PUNTOS_TITO.manoIzq.normal);
  const axila = enCuerpo(tito, [262, 252]);
  const rociando = frame >= rocia && frame < mezcla;
  const rocio = rociando ? 0.6 + 0.4 * Math.abs(Math.sin((frame - rocia) / 3)) : 0;
  const rosa = clamp01((frame - rocia) / 30);
  const p = pecho(tito);
  const icono = (d: number) => pop(clamp01((frame - d) / 10));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("primer", tito), x: tito.x + 40 },
          { f: rocia, ...plano("medio", { x: tito.x + 60, altura: TITO }), curva: "rapido" },
          { f: g.t("07", -2), ...plano("conjunto", { x: 80 }), zoom: 1.15, curva: "suave" },
          { f: desmayo, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
        ]}
        sacudidas={[{ f: desmayo, fuerza: 14, dur: 12 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={1.2} semilla="d5" />
            {/* nube rosa del perfume que se mezcla con la verde */}
            {rosa > 0
              ? new Array(8).fill(0).map((_, i) => {
                  const a = (i / 8) * Math.PI * 2 + frame / 40;
                  const r = 170 * (0.6 + 0.6 * rosa);
                  return <circle key={i} cx={p.x + Math.cos(a) * r} cy={p.y + Math.sin(a) * r * 0.9} r={90 * rosa} fill={frame >= mezcla ? "#C9A0B8" : "#FF9EC7"} opacity={0.32} />;
                })
              : null}
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.7}
            expresion={segun(frame, [[0, "molesto"], [vainilla, "asustado"], [desmayo, "dormido"]])}
            pose={segun(frame, [[0, "normal"], [vainilla, "panico"], [desmayo, "normal"]])}
            semilla={2}
            movimientos={[{ tipo: "temblar", desde: desmayo, dur: 30, fuerza: 10 }]}
          />
          <Dibujo>
            <PinzaNariz x={nariz.x} y={nariz.y} escala={nariz.k} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0.3], [rocia, 0.6], [g.t("07"), 0.4]])}
            expresion={segun(frame, [[0, "feliz"], [rocia, "picaro"], [cebolla, "sorprendido"], [vainilla, "molesto"]])}
            pose={segun(frame, [[0, "senalar"], [rocia, "senalar"], [mezcla, "normal"], [cebolla, "pensar"]])}
          />
          <Dibujo>
            {frame < mezcla + 10 ? (
              <Espejo x={mano.x}>
                <Perfume x={mano.x} y={mano.y + 50} escala={0.95} rocio={rocio} />
              </Espejo>
            ) : null}
            {rociando ? <Sudor x={axila.x} y={axila.y} desde={rocia} hasta={mezcla} color="#FF9EC7" /> : null}
            <OlorFrente t={tito} intensidad={1.2} semilla="d5" />
            {icono(cebolla) > 0 ? <Cebolla x={tito.x - 50} y={-760 + Math.sin(frame / 8) * 14} escala={1.3 * icono(cebolla)} rot={-10} /> : null}
            {icono(vainilla) > 0 ? <Vainilla x={tito.x + 310} y={-780 + Math.sin(frame / 8 + 1) * 14} escala={1.3 * icono(vainilla)} rot={8} /> : null}
          </Dibujo>
          <EstrellasMareo x={michi.x} y={-520} desde={desmayo + 2} />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[tranquilos, "5"]]} />
      <Onomatopeya texto="¡PSST! ¡PSST!" x={640} y={760} desde={rocia + 6} dur={mezcla - rocia - 6} tam={120} color="#FF9EC7" rot={6} />
      <Onomatopeya texto="+" x={425} y={640} desde={vainilla} dur={desmayo - vainilla} tam={170} color="#FFFFFF" rot={0} />
      <Onomatopeya texto="¡GUÁCALA!" x={540} y={680} desde={desmayo + 2} dur={g.duracion - desmayo - 2} tam={150} color="#B565C9" rot={-6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      {[0, 10, 20, 30].map((d) => (
        <Sfx key={d} nombre="whoosh" desde={rocia + d} volumen={0.25} />
      ))}
      <Sfx nombre="pop" desde={cebolla} volumen={0.5} />
      <Sfx nombre="pop" desde={vainilla} volumen={0.5} />
      <Sfx nombre="mareo" desde={desmayo} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Día 15: entrevista de trabajo con Don Toño ----------

const EscDia15: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const entrevista = g.t("08", 42); // "entrevista de trabajo"
  const saluda = g.t("08", 98); // "Levantas el brazo para saludar…"
  const contratado = g.t("09"); // "¡Contratado!"
  const casa = g.t("09", 46); // "Pero trabajas desde tu casa."
  const fuera = g.fin("09", 0);
  const tono = { x: -560, altura: TONO };
  const tito = { x: 240, altura: TITO, voltear: true };
  const cuello = enCuerpo(tito, [200, 262]);
  const olor = 0.9 + 0.9 * clamp01((frame - saluda - 6) / 24);
  const hacia = clamp01((frame - saluda - 6) / 30);
  const p = pecho(tito);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="tiendita"
        camara={[
          { f: 0, ...plano("conjunto", { x: -160 }) },
          { f: entrevista, ...plano("medio", { x: tito.x, altura: TITO }), curva: "suave" },
          { f: saluda, ...plano("conjunto", { x: -160 }), zoom: 1.1, curva: "rapido" },
          { f: contratado - 2, ...plano("primer", tono), x: tono.x + 40, curva: "corte" },
          { f: casa, ...plano("conjunto", { x: -100 }), zoom: 1.05, curva: "rapido" },
        ]}
        sacudidas={[{ f: contratado, fuerza: 12, dur: 10 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Letrero x={-560} y={-1020} lineas={["SE BUSCA", "AYUDANTE"]} escala={1.2} rot={-3} />
            <OlorAtras t={tito} intensidad={olor} semilla="d15" />
            {/* la nube viaja hacia Don Toño */}
            {hacia > 0 ? <NubeOlor x={p.x + (tono.x + 100 - p.x) * hacia} y={p.y - 120} intensidad={0.9 * hacia} parte="todo" semilla="viaje" /> : null}
          </Dibujo>
          <Actor
            personaje="tono"
            {...tono}
            boca={g.boca("tono")}
            mirar={segun(frame, [[0, 0.8], [contratado, 0.3], [casa, 1]])}
            expresion={segun(frame, [[0, "feliz"], [saluda + 24, "asustado"], [contratado, "sorprendido"], [casa, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [saluda + 24, "panico"], [contratado, "senalar"]])}
            movimientos={[{ tipo: "temblar", desde: saluda + 24, dur: 26, fuerza: 8 }]}
            semilla={4}
          />
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.8}
            expresion={segun(frame, [[0, "feliz"], [contratado, "sorprendido"], [casa + 20, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [saluda, "senalar"], [contratado, "normal"]])}
            movimientos={[
              { tipo: "rebotar", desde: saluda, dur: 12 },
              { tipo: "salir", desde: fuera, dur: 20, dx: 1300 },
            ]}
          />
          <Dibujo>{frame < fuera ? <Corbata x={cuello.x} y={cuello.y} escala={cuello.k * 1.1} /> : null}</Dibujo>
          <Dibujo>
            <OlorFrente t={tito} intensidad={olor} semilla="d15" />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "15"]]} />
      <Onomatopeya texto="¡HOLA!" x={760} y={640} desde={saluda + 4} dur={contratado - saluda - 6} tam={130} color="#FFD93D" rot={8} />
      <Sello texto="¡CONTRATADO!" tipo="si" desde={contratado + 4} dur={casa - contratado - 4} y={760} />
      <Sello texto="DESDE TU CASA" tipo="no" desde={casa + 10} dur={g.duracion - casa - 10} y={760} rot={-8} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={saluda} volumen={0.5} />
      <Sfx nombre="tension" desde={saluda + 24} volumen={0.4} />
      <Sfx nombre="ding" desde={contratado + 4} volumen={0.6} />
      <Sfx nombre="golpe" desde={casa + 10} volumen={0.7} />
      <Sfx nombre="whoosh" desde={fuera} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Día 30: concierto de Michi… desde su carro ----------

const ESTACIONAMIENTO = 3000;

const EscDia30: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const concierto = g.t("10", 42); // "concierto de Michi"
  const grita = g.t("11"); // "¡Arriba esas manos!"
  const manos = g.fin("11", 2);
  const huye = manos + 22;
  const carro = g.t("12", -4); // "Ahora canta desde su carro…"
  const ventanas = g.t("12", 57); // "…con las ventanas cerradas"
  const michiEscenario = { x: 0, y: -200, altura: MICHI };
  const michiCarro = { x: ESTACIONAMIENTO - 40, y: -170, altura: 380 };
  const enCarro = frame >= carro;
  const michi = enCarro ? michiCarro : michiEscenario;
  const mano = enCuerpo(michi, [276, 458]);
  const ola = clamp01((frame - manos - 4) / 20);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="parque"
        camara={[
          { f: 0, x: 0, y: -620, zoom: 0.85 },
          { f: concierto, x: 0, y: -600, zoom: 1.0, curva: "suave" },
          { f: grita - 2, ...plano("medio", { x: 0, altura: MICHI }), y: -500, curva: "corte" },
          { f: manos, x: 0, y: -500, zoom: 0.8, curva: "rapido" },
          { f: carro, x: ESTACIONAMIENTO, y: -300, zoom: 1.15, curva: "corte" },
          { f: ventanas, x: ESTACIONAMIENTO, y: -330, zoom: 1.4, curva: "suave" },
        ]}
        sacudidas={[{ f: manos + 6, fuerza: 16, dur: 16 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Tarima x={0} />
            {/* estacionamiento: rayas en el piso y letrero */}
            {[-700, -350, 350, 700].map((dx) => (
              <rect key={dx} x={ESTACIONAMIENTO + dx - 10} y={-60} width={20} height={200} fill="#FFFFFF" opacity={0.7} />
            ))}
            <rect x={ESTACIONAMIENTO - 900} y={-900} width={24} height={900} fill="#8C96A6" stroke={TINTA} strokeWidth={4} />
            <rect x={ESTACIONAMIENTO - 970} y={-1040} width={164} height={164} rx={20} fill="#3D8BE5" stroke={TINTA} strokeWidth={5} />
            <text x={ESTACIONAMIENTO - 888} y={-920} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={130} fill="#FFFFFF">
              E
            </text>
            {enCarro ? <CarroCerrado x={ESTACIONAMIENTO} parte="atras" escala={1} /> : null}
          </Dibujo>
          {frame < huye + 16 || enCarro ? (
            <Actor
              personaje="michi"
              {...michi}
              boca={enCarro ? undefined : g.boca("michi")}
              mirar={enCarro ? 0.3 : segun(frame, [[0, 0], [manos, -0.4]])}
              expresion={enCarro ? (frame >= ventanas ? "picaro" : "feliz") : segun(frame, [[0, "feliz"], [manos + 8, "asustado"]])}
              pose={enCarro ? "pensar" : segun(frame, [[0, "normal"], [grita, "senalar"], [manos + 8, "panico"]])}
              semilla={2}
              movimientos={enCarro ? [] : [{ tipo: "salir", desde: huye, dur: 16, dx: 1200 }]}
            />
          ) : null}
          <Dibujo>
            {!enCarro && frame < huye ? <Microfono x={mano.x} y={mano.y} escala={0.7} rot={-20} cable={false} /> : null}
            {enCarro ? (
              <>
                <Microfono x={mano.x - 30} y={mano.y - 40} escala={0.55} rot={-30} cable={false} />
                <NotasEncerradas x={ESTACIONAMIENTO - 20} y={-330} techo={-430} desde={carro + 6} />
                <CarroCerrado x={ESTACIONAMIENTO} parte="frente" escala={1} />
              </>
            ) : null}
          </Dibujo>
        </Capa>
        <Noche opacidad={0.75} />
        <Capa p={1}>
          <Dibujo>{!enCarro ? <Haces x={0} /> : null}</Dibujo>
        </Capa>
        <Capa p={1.2}>
          <Dibujo>
            {!enCarro ? (
              <>
                {ola > 0 ? (
                  <>
                    <NubeOlor x={-300} y={-200 - 500 * ola} intensidad={1.8 * ola} parte="todo" semilla="ola1" />
                    <NubeOlor x={350} y={-240 - 520 * ola} intensidad={1.8 * ola} parte="todo" semilla="ola2" />
                  </>
                ) : null}
                <Publico x0={-1300} x1={1300} y={520} manos={manos} />
              </>
            ) : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "30"]]} />
      <Onomatopeya texto="¡FUCHI!" x={540} y={760} desde={manos + 8} dur={carro - manos - 8} tam={170} color="#8BE07A" rot={-6} />
      <Onomatopeya texto="♪ ♫ ♪" x={540} y={640} desde={concierto} dur={grita - concierto} tam={130} color="#FFD93D" rot={-4} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={concierto} volumen={0.5} />
      <Sfx nombre="whoosh" desde={manos} volumen={0.5} />
      <Sfx nombre="tension" desde={manos + 8} volumen={0.5} />
      <Sfx nombre="whoosh" desde={huye} volumen={0.6} />
      <Sfx nombre="golpe" desde={carro} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 8. Día 60: limón en las axilas, el planeta huele a ceviche y Don Toño se hace millonario ----------

const EscDia60: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const limon = g.t("13", 43); // "limón en las axilas"
  const planeta = g.t("13", 111); // "El planeta"
  const ceviche = g.t("13", 138); // "huele a ceviche"
  const tonoT = g.t("13", 177); // "y Don Toño"
  const millonario = g.t("13", 209); // "se hace millonario"
  const tito = { x: 300, altura: TITO };
  const tono = { x: -620, altura: TONO };
  const axila = enCuerpo(tito, [262, 252]);
  const coronilla = enCuerpo(tono, [200, 64]);
  const corona = pop(clamp01((frame - millonario) / 10));
  const exprime = frame >= limon ? Math.sin((frame - limon) / 3) * 6 : 0;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="tiendita"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x, altura: TITO }) },
          { f: limon, ...plano("primer", tito), x: tito.x + 30, curva: "rapido" },
          { f: planeta, ...plano("conjunto", { x: 100 }), zoom: 0.9, curva: "rapido" },
          { f: tonoT, ...plano("medio", { x: tono.x + 60, altura: TONO }), curva: "corte" },
          { f: millonario + 20, ...plano("medio", { x: tono.x + 60, altura: TONO }), zoom: 1.2, curva: "suave" },
        ]}
        sacudidas={[{ f: millonario, fuerza: 14, dur: 14 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={1.3} semilla="d60" />
            <MontanaLimones x={tono.x + 330} filas={5} />
            <Letrero x={tono.x + 330} y={-700} lineas={["LIMONES", "$1000 EL KILO"]} escala={1.1} rot={4} />
          </Dibujo>
          <Actor
            personaje="tono"
            {...tono}
            boca={undefined}
            mirar={segun(frame, [[0, 0.6], [millonario, 0]])}
            expresion={segun(frame, [[0, "neutral"], [tonoT, "feliz"], [millonario, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [millonario, "panico"]])}
            movimientos={[{ tipo: "saltar", desde: millonario, dur: 22, altura: 90 }]}
            semilla={4}
          />
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0], [planeta, -0.5]])}
            expresion={segun(frame, [[0, "neutral"], [limon, "picaro"], [ceviche, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [limon - 4, "senalar"]])}
          />
          <Dibujo>
            {frame >= limon - 4 ? <Limon x={axila.x - 10} y={axila.y + 10 + exprime} escala={1.1} partido rot={exprime * 3} /> : null}
            {frame >= limon ? <Sudor x={axila.x} y={axila.y} desde={limon} color="#D9F2A6" /> : null}
            <OlorFrente t={tito} intensidad={1.3} semilla="d60" />
            {/* rodajas de limón flotando: el planeta huele a ceviche */}
            {frame >= ceviche
              ? [0, 1, 2, 3, 4, 5].map((i) => {
                  const t = frame - ceviche - i * 4;
                  if (t < 0) return null;
                  return (
                    <Limon
                      key={i}
                      x={-700 + i * 300 + Math.sin(t / 9 + i) * 40}
                      y={-300 - ((t * 6 + i * 70) % 1100)}
                      escala={0.9}
                      partido
                      rot={t * 3}
                    />
                  );
                })
              : null}
            {corona > 0 ? <Corona x={coronilla.x} y={coronilla.y + 10 - (frame >= millonario && frame < millonario + 22 ? Math.sin(((frame - millonario) / 22) * Math.PI) * 90 : 0)} escala={1.1 * corona} /> : null}
            <LluviaBilletes x={tono.x} ancho={900} techo={-1300} piso={0} desde={millonario} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "60"]]} />
      <Onomatopeya texto="¡SQUISH!" x={760} y={640} desde={limon + 4} dur={planeta - limon - 4} tam={120} color="#B6E388" rot={8} />
      <Onomatopeya texto="HUELE A CEVICHE" x={540} y={700} desde={ceviche + 4} dur={tonoT - ceviche - 4} tam={110} color="#FFD93D" rot={-5} />
      <Particulas tipo="confeti" desde={millonario} cantidad={40} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={limon} volumen={0.5} />
      <Sfx nombre="whoosh" desde={planeta} volumen={0.4} />
      <Sfx nombre="pop" desde={ceviche} volumen={0.4} />
      <Sfx nombre="ding" desde={millonario} volumen={0.7} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 9. Giro: día 365, Vale reinventa el desodorante ----------

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const vale = g.t("14", 75); // "Vale reinventa el desodorante"
  const celebrar = g.t("14", 156); // "El mundo sale a celebrar"
  const valeAct = { x: 0, y: -470, altura: VALE };
  const tito = { x: -560, altura: TITO };
  const manos = enCuerpo(valeAct, [200, 150]);
  const trofeo = pop(clamp01((frame - vale - 6) / 12));
  const fiesta = frame >= celebrar;
  const multitud = [-900, -620, -340, -80, 180, 440, 720, 980];
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, x: 0, y: -620, zoom: 0.8 },
          { f: vale - 2, x: 0, y: -1000, zoom: 1.3, curva: "corte" },
          { f: celebrar - 1, x: 0, y: -980, zoom: 1.35, curva: "lineal" },
          { f: celebrar, x: -150, y: -620, zoom: 0.85, curva: "rapido" },
          { f: celebrar + 40, x: tito.x + 80, y: -470, zoom: 1.4, curva: "suave" },
        ]}
        sacudidas={[{ f: celebrar, fuerza: 20, dur: 18 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="vale"
            {...valeAct}
            mirar={0}
            expresion={segun(frame, [[0, "neutral"], [vale, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [vale + 4, "panico"]])}
            semilla={5}
            movimientos={[
              { tipo: "aparecer", desde: vale - 2, dur: 12 },
              { tipo: "saltar", desde: celebrar, dur: 24, altura: 60 },
            ]}
          />
          <Dibujo>
            {trofeo > 0 ? (
              <Desodorante
                x={manos.x}
                y={manos.y + 150 * 0.9 - (frame >= celebrar && frame < celebrar + 24 ? Math.sin(((frame - celebrar) / 24) * Math.PI) * 60 : 0)}
                escala={0.9 * trofeo}
                cartel={frame >= vale + 30 ? "¡VOLVÍ!" : undefined}
              />
            ) : null}
            {/* la multitud carga a Vale; con la fiesta brincan */}
            {multitud.map((mx, i) => {
              const brinco = fiesta ? -Math.abs(Math.sin((frame - celebrar) / 4 + i)) * 60 : 0;
              return (
                <Persona
                  key={mx}
                  x={mx}
                  y={brinco}
                  escala={0.95}
                  color={ROPA[i % ROPA.length]}
                  semilla={70 + i}
                  brazos={fiesta || Math.abs(mx) < 200 ? "arriba" : "abajo"}
                  cara={fiesta || frame >= vale ? "feliz" : "asco"}
                  gorra={i % 3 === 0}
                />
              );
            })}
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            entre={[celebrar, 99999]}
            mirar={0.5}
            expresion="feliz"
            pose="panico"
            movimientos={[
              { tipo: "entrar", desde: celebrar, dur: 16, dx: -900 },
              { tipo: "saltar", desde: celebrar + 20, dur: 20, altura: 120 },
              { tipo: "saltar", desde: celebrar + 44, dur: 20, altura: 120 },
            ]}
          />
          <Dibujo>
            <Lagrimas t={tito} desde={celebrar + 16} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "365"]]} volar={g.t("14", 40)} />
      <TarjetaDato valor="1888" texto="se vendió el primer desodorante" desde={vale + 24} dur={celebrar - vale - 24} color="#3D8BE5" />
      <Destello desde={vale - 2} dur={8} color="#FFF3B0" />
      <Destello desde={celebrar} dur={6} />
      <Particulas tipo="confeti" desde={celebrar} cantidad={90} />
      <Onomatopeya texto="¡VIVA VALE!" x={540} y={620} desde={celebrar + 4} dur={g.duracion - celebrar - 4} tam={150} color="#FFD93D" rot={-6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={g.t("14", 40)} volumen={0.5} />
      <Sfx nombre="ding" desde={vale} volumen={0.7} />
      <Sfx nombre="pop" desde={vale + 24} volumen={0.4} />
      <Sfx nombre="boom" desde={celebrar} volumen={0.8} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 10. Remate: perdón, desodorante · Michi suda por las patitas ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const perdon = g.t("15");
  const patitas = g.t("16"); // "Yo sudo por las patitas."
  const banense = g.t("16", 45); // "Ustedes, báñense."
  const cierre = g.fin("16", 8);
  const tito = { x: -330, altura: TITO };
  const bit = { x: 60, altura: BIT };
  const michi = { x: 470, altura: MICHI };
  const pataMichi = enCuerpo(michi, [238, 312]);
  const pechoTito = enCuerpo(tito, [200, 330]);
  const cabezaMichi = enCuerpo(michi, PUNTOS_MICHI.cabeza);
  const abrazo = Math.sin(frame / 6) * 3;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x + 40, altura: TITO }) },
          { f: perdon + 30, ...plano("primer", tito), x: tito.x + 30, curva: "suave" },
          { f: patitas - 2, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
          { f: banense, ...plano("primer", { x: michi.x, altura: MICHI }), zoom: 2.6, curva: "rapido" },
          { f: cierre - 1, ...plano("primer", { x: michi.x, altura: MICHI }), zoom: 2.7, curva: "lineal" },
          { f: cierre, ...plano("conjunto", { x: 60 }), zoom: 0.9, curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="bit"
            {...bit}
            mirar={-0.6}
            expresion={segun(frame, [[0, "neutral"], [patitas, "molesto"]])}
            semilla={2}
          />
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={0.2}
            expresion={segun(frame, [[0, "feliz"], [patitas + 10, "sorprendido"]])}
            pose="normal"
            movimientos={[{ tipo: "rebotar", desde: perdon + 40, dur: 14 }]}
          />
          <Dibujo>
            <g transform={`rotate(${abrazo} ${pechoTito.x} ${pechoTito.y})`}>
              <Desodorante x={pechoTito.x + 20} y={pechoTito.y + 150} escala={0.62} />
            </g>
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={segun(frame, [[0, -0.6], [patitas, 0]])}
            expresion={segun(frame, [[0, "molesto"], [patitas, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [patitas, "pensar"], [banense, "senalar"]])}
            semilla={2}
          />
          <Dibujo>
            {frame >= patitas && frame < banense ? <Sudor x={pataMichi.x} y={pataMichi.y} desde={patitas + 6} hasta={banense} /> : null}
          </Dibujo>
          {frame >= patitas + 6 && frame < banense ? <Signo x={cabezaMichi.x + 120} y={cabezaMichi.y - 160} desde={patitas + 6} dur={banense - patitas - 6} texto="!" /> : null}
        </Capa>
      </Escenario>
      <Corazones desde={perdon + 10} hasta={patitas - 2} x={300} y={820} />
      <Onomatopeya texto="¡SNIF!" x={760} y={660} desde={perdon + 40} dur={patitas - perdon - 42} tam={120} color="#7CD3FF" rot={8} />
      <Cierre desde={cierre} frase="VALORA TU DESODORANTE" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={perdon + 10} volumen={0.4} />
      <Sfx nombre="whoosh" desde={patitas} volumen={0.4} />
      <Sfx nombre="boing" desde={banense} volumen={0.5} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  "dia-1": EscDia1,
  "dia-2": EscDia2,
  "dia-3": EscDia3,
  "dia-5": EscDia5,
  "dia-15": EscDia15,
  "dia-30": EscDia30,
  "dia-60": EscDia60,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
