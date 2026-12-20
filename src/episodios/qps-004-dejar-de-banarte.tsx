import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-004-dejar-de-banarte/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Corazones, MonedaTachada, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, Onomatopeya, Particulas, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import {
  Audifonos,
  Bacteria,
  BombaPetroleo,
  Brocha,
  BrazoMama,
  Calzones,
  CintaPrecaucion,
  Desodorante,
  enCuerpo,
  Fogata,
  Hongo,
  Jabon,
  Mosca,
  NARIZ_MICHI,
  NubeOlor,
  PinzaNariz,
  PlacaPatrimonio,
  Plato,
  PUNTOS_MICHI,
  PUNTOS_TITO,
  SombreroExplorador,
  Sudor,
  Toalla,
} from "../objetos/Objetos";

/*
 * qps-004-dejar-de-banarte — ¿Qué pasaría si dejaras de bañarte durante un año?
 * Línea de tiempo Día 1 → Día 365 con el calendario arriba; Bit narra en off y Tito es "tú".
 * Hilo visual: la nube verde de olor alrededor de Tito crece en cada día (y las moscas llegan el día 15).
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);

const TITO = 580;
const MICHI = 470;
const BIT = 540;

type Pos = { x: number; y?: number; altura: number };

/** Caminata manual (para que los objetos que lleva el personaje lo sigan): x de x0 a x1 con saltitos. */
const paseo = (frame: number, desde: number, dur: number, x0: number, x1: number, alto = 26) => {
  const q = clamp01((frame - desde) / dur);
  const x = x0 + (x1 - x0) * Easing.bezier(0.4, 0, 0.6, 1)(q);
  const y = q > 0 && q < 1 ? -Math.abs(Math.sin(q * Math.PI * Math.max(2, Math.round(Math.abs(x1 - x0) / 140)))) * alto : 0;
  return { x, y };
};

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

/** Moscas que llegan volando desde la derecha y le dan vueltas a la cabeza de alguien. Va en un <Dibujo>. */
const Moscas: React.FC<{ cx: number; cy: number; desde: number; n?: number; radio?: number; coquetas?: number; escala?: number }> = ({
  cx,
  cy,
  desde,
  n = 3,
  radio = 190,
  coquetas = Infinity,
  escala = 0.75,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const llega = salida(clamp01((frame - desde - i * 5) / 24));
        if (frame < desde + i * 5) return null;
        const ang = frame / 9 + i * ((Math.PI * 2) / n);
        const ox = cx + Math.cos(ang) * radio;
        const oy = cy + Math.sin(ang) * radio * 0.45 + Math.sin(frame / 4 + i) * 10;
        const sx = cx + 1100 + i * 160;
        const sy = cy - 500 - i * 80;
        const x = sx + (ox - sx) * llega;
        const y = sy + (oy - sy) * llega;
        const haciaDerecha = llega < 1 ? false : Math.sin(ang) < 0;
        return <Mosca key={i} x={x} y={y} escala={escala} coqueta={frame >= coquetas} voltear={haciaDerecha} rot={Math.sin(frame / 5 + i) * 10} />;
      })}
    </>
  );
};

/** Placas oscuras de grasa y piel muerta, con dibujitos de ruinas. `crece` 0–1. (x, y) = centro. Va en un <Dibujo>. */
const Placas: React.FC<{ x: number; y: number; escala?: number; crece: number; ruinas?: boolean; semilla?: string }> = ({
  x,
  y,
  escala = 1,
  crece,
  ruinas = false,
  semilla = "pl",
}) => {
  if (crece <= 0) return null;
  const manchas = new Array(9).fill(0).map((_, i) => ({
    mx: (random(`${semilla}-x-${i}`) - 0.5) * 120,
    my: (random(`${semilla}-y-${i}`) - 0.5) * 80,
    r: 16 + random(`${semilla}-r-${i}`) * 22,
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {manchas.map((m, i) => {
        const k = clamp01(crece * 1.6 - i * 0.07);
        return <ellipse key={i} cx={m.mx} cy={m.my} rx={m.r * 1.4 * k} ry={m.r * k} fill={i % 3 ? "#5A3E2B" : "#6E4C33"} opacity={0.85} />;
      })}
      {manchas.slice(0, 5).map((m, i) => (
        <circle key={`c${i}`} cx={m.mx + 6} cy={m.my - 4} r={5 * crece} fill="#3B2A1E" />
      ))}
      {ruinas && crece >= 1
        ? [-34, 0, 34].map((cx, i) => (
            <g key={`r${i}`} transform={`translate(${cx} ${-6 + (i % 2) * 8})`} opacity={0.9}>
              <rect x={-10} y={-26} width={20} height={6} fill="#D9B77E" />
              <rect x={-6} y={-20} width={12} height={34} fill="#C9A574" />
              <rect x={-10} y={14} width={20} height={6} fill="#D9B77E" />
            </g>
          ))
        : null}
    </g>
  );
};

/** Granitos rojos que van saliendo en la cara de Tito. Va en un <Dibujo>. */
const PUNTOS_GRANITOS: [number, number][] = [
  [150, 186],
  [252, 182],
  [200, 112],
  [166, 122],
  [236, 128],
  [184, 206],
  [222, 202],
];
const Granitos: React.FC<{ t: Pos; desde: number }> = ({ t, desde }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {PUNTOS_GRANITOS.map((pt, i) => {
        const k = pop(clamp01((frame - desde - i * 3) / 8));
        if (k <= 0) return null;
        const p = enCuerpo(t, pt);
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={8 * p.k * k} fill="#E5484D" stroke={TINTA} strokeWidth={2} />
            <circle cx={p.x - 2 * p.k} cy={p.y - 2 * p.k} r={2.5 * p.k * k} fill="#FFD1D1" />
          </g>
        );
      })}
    </>
  );
};

/** Mira de radar en pantalla que se cierra sobre (x, y) con el letrero "UBICACIÓN DETECTADA". */
const MiraRadar: React.FC<{ x: number; y: number; desde: number; fija: number }> = ({ x, y, desde, fija }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0) return null;
  const cierra = salida(clamp01(t / 26));
  const lado = 520 - 300 * cierra;
  const parpadeo = frame >= fija ? 1 : Math.floor(t / 5) % 2 ? 0.55 : 1;
  const tinte = frame >= fija ? 0.18 + Math.sin(frame / 3) * 0.06 : 0;
  const esquina = (sx: number, sy: number) => `M ${sx * lado} ${sy * (lado - 80)} l ${-sx * 70} 0 M ${sx * lado} ${sy * lado} l 0 ${-sy * 70}`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ backgroundColor: `rgba(229,72,77,${tinte})` }} />
      <svg width={1080} height={1920}>
        <g transform={`translate(${x} ${y}) rotate(${(1 - cierra) * 45})`} stroke="#FF3B3B" strokeWidth={12} fill="none" strokeLinecap="round">
          {[
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ].map(([sx, sy]) => (
            <path key={`${sx}${sy}`} d={esquina(sx, sy)} />
          ))}
          <circle r={lado * 0.45} strokeWidth={6} opacity={0.8} />
          <path d={`M ${-lado * 0.6} 0 H ${-lado * 0.2} M ${lado * 0.2} 0 H ${lado * 0.6} M 0 ${-lado * 0.6} V ${-lado * 0.2} M 0 ${lado * 0.2} V ${lado * 0.6}`} strokeWidth={6} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: y - 560,
          display: "flex",
          justifyContent: "center",
          opacity: parpadeo,
        }}
      >
        <div
          style={{
            background: "#FF3B3B",
            border: `6px solid ${TINTA}`,
            borderRadius: 18,
            padding: "10px 34px 14px",
            fontFamily: FUENTE_TITULO,
            fontSize: 64,
            color: "#FFFFFF",
            transform: `scale(${pop(clamp01(t / 10))})`,
          }}
        >
          {frame >= fija ? "OBJETIVO: TU PELO" : "UBICACIÓN DETECTADA"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Esconde todo lo que quede por debajo de `hastaY` (Tito gigante enterrado en la excavación). */
const Recorte: React.FC<{ hastaY: number; children: React.ReactNode }> = ({ hastaY, children }) => (
  <div style={{ position: "absolute", left: -3300, top: -3300, width: 6600, height: 3300 + hastaY, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 3300, top: 3300, width: 0, height: 0 }}>{children}</div>
  </div>
);

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -190, altura: TITO };
  const avienta = g.t("01", 28); // "¿Y si dejo de bañarme…"
  const anio = g.t("01", 50); // "…un año entero?"
  const reaccion = g.t("02", -4);
  const mudo = g.fin("02", 4); // "Yo me mudo." → se va
  const m = paseo(frame, mudo, 26, 330, 1250);
  const michi = { x: m.x, y: m.y, altura: MICHI };
  const nariz = enCuerpo(michi, NARIZ_MICHI);
  const pinza = pop(clamp01((frame - reaccion - 6) / 8));
  const hombro = enCuerpo(tito, [128, 300]);
  const vuela = clamp01((frame - avienta) / 22);
  const toalla = { x: hombro.x - 900 * vuela, y: hombro.y - 500 * Math.sin(vuela * Math.PI * 0.6), rot: 18 - 420 * vuela };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x + 60, altura: TITO }) },
          { f: anio, ...plano("medio", { x: tito.x + 60, altura: TITO }) },
          { f: anio + 10, ...plano("primer", tito), zoom: 2.5, curva: "rapido" },
          { f: reaccion, ...plano("primer", { x: 330, altura: MICHI }), curva: "corte" },
        ]}
        sacudidas={[{ f: reaccion, fuerza: 18, dur: 14 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={frame >= mudo ? 0.8 : -0.7}
            expresion={segun(frame, [[0, "neutral"], [reaccion, "asustado"], [mudo, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [reaccion, "panico"], [mudo, "normal"]])}
            semilla={2}
          />
          <Dibujo>{pinza > 0 ? <PinzaNariz x={nariz.x} y={nariz.y} escala={nariz.k * pinza} /> : null}</Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.2}
            boca={g.boca("tito")}
            expresion="picaro"
            pose={segun(frame, [[0, "normal"], [avienta, "senalar"]])}
          />
          <Dibujo>{vuela < 1 ? <Toalla x={toalla.x} y={toalla.y} rot={toalla.rot} escala={0.6} /> : null}</Dibujo>
          <Signo x={330} y={-560} desde={reaccion + 2} texto="!" />
        </Capa>
      </Escenario>
      {/* El gancho tiene que estar en pantalla desde el frame 0 */}
      <Gancho pregunta="DEJARAS DE BAÑARTE UN AÑO?" desde={0} dur={g.duracion} />
      <Onomatopeya texto="¿¡UN AÑO!?" x={540} y={640} desde={reaccion} dur={mudo - reaccion} tam={150} color="#8BE07A" rot={6} />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="whoosh" desde={avienta} volumen={0.6} />
      <Sfx nombre="boing" desde={reaccion} volumen={0.7} />
      <Sfx nombre="pop" desde={reaccion + 6} volumen={0.5} />
      <Sfx nombre="whoosh" desde={mudo} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Día 1: todo normal (si eres gamer, ya es tu rutina) ----------

const EscDia1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const normal = g.t("03", 36); // "todo normal"
  const gamer = g.t("03", 72); // "Si eres gamer"
  const rutina = g.t("03", 111); // "ya es tu rutina"
  const tito = { x: 620, altura: TITO };
  const cara = enCuerpo(tito, PUNTOS_TITO.cara);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: 700 }) },
          { f: normal, ...plano("medio", { x: tito.x, altura: TITO }), curva: "suave" },
          { f: gamer, ...plano("primer", tito), curva: "corte" },
          { f: rutina - 6, ...plano("primer", tito), zoom: 2.4, curva: "lineal" },
          { f: rutina, ...plano("medio", { x: tito.x + 80, altura: TITO }), curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <ellipse cx={980} cy={-520} rx={360} ry={260} fill="#7CF5FF" opacity={0.16} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.5], [normal, -0.2], [rutina, 0.5]])}
            expresion={segun(frame, [[0, "neutral"], [normal, "feliz"], [gamer, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [normal, "senalar"], [gamer, "pensar"], [rutina, "senalar"]])}
            movimientos={[{ tipo: "rebotar", desde: rutina, dur: 12 }]}
          />
          <Dibujo>
            <Audifonos x={cara.x} y={cara.y} escala={cara.k} />
          </Dibujo>
        </Capa>
        <Noche opacidad={0.7} />
      </Escenario>
      <CartelDia cambios={[[0, "1"]]} />
      <Sello texto="TODO NORMAL" tipo="si" desde={normal + 4} dur={gamer - normal - 4} y={720} />
      <Onomatopeya texto="MODO GAMER: ON" x={540} y={640} desde={rutina} dur={g.duracion - rutina} tam={110} color="#7CF5FF" rot={-4} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={normal + 4} volumen={0.5} />
      <Sfx nombre="glitch" desde={gamer} volumen={0.3} />
      <Sfx nombre="pop" desde={rutina} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Día 3: las bacterias y el desodorante que renuncia ----------

const EscDia3: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const bacterias = g.t("04", 38); // "las bacterias"
  const descompone = g.t("04", 68); // "descomponen tu sudor"
  const deso = g.t("04", 128); // "Tu desodorante renuncia"
  const pagan = g.t("04", 190); // "no le pagan suficiente"
  const tito = { x: -160, altura: TITO };
  const axila = enCuerpo(tito, [262, 252]);
  const olor = 0.45 * clamp01((frame - descompone) / 30);
  const camina = frame >= deso + 6;
  const dx = paseo(frame, deso + 6, g.duracion - deso - 6, 260, 1150, 0).x;
  const bichos = [
    [-6, -14],
    [26, 12],
    [-2, 34],
  ];
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: -40 }) },
          { f: bacterias, x: axila.x, y: axila.y, zoom: 3.0, curva: "corte" },
          { f: deso - 1, x: axila.x + 20, y: axila.y - 10, zoom: 3.3, curva: "lineal" },
          { f: deso, ...plano("conjunto", { x: 200 }), curva: "corte" },
          { f: pagan, ...plano("medio", { x: 520, altura: 360 }), curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={olor} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0], [deso, 0.7]])}
            expresion={segun(frame, [[0, "neutral"], [bacterias, "sorprendido"], [descompone, "asustado"], [deso, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [bacterias - 2, "panico"], [deso, "normal"]])}
          />
          <Dibujo>
            <Sudor x={axila.x} y={axila.y} desde={bacterias} hasta={deso} />
            {bichos.map(([bx, by], i) => {
              const k = pop(clamp01((frame - bacterias - i * 4) / 8));
              return k > 0 && frame < deso ? <Bacteria key={i} x={axila.x + bx} y={axila.y + by} escala={0.26 * k} semilla={i} /> : null;
            })}
            <OlorFrente t={tito} intensidad={olor} />
            <Desodorante x={dx} escala={0.75} caminando={camina && dx < 1140} cartel={camina ? "RENUNCIO" : undefined} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "3"]]} />
      <Onomatopeya texto="¡ÑAM ÑAM!" x={560} y={1170} desde={bacterias + 8} dur={deso - bacterias - 8} tam={110} color="#8BE07A" rot={-6} />
      <MonedaTachada desde={pagan} dur={g.duracion - pagan} x={820} y={620} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={bacterias} volumen={0.5} />
      <Sfx nombre="pop" desde={descompone + 4} volumen={0.4} />
      <Sfx nombre="whoosh" desde={deso} volumen={0.5} />
      <Sfx nombre="pop" desde={pagan} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Día 7: grasa, piel muerta y un pozo petrolero en la cabeza ----------

const EscDia7: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const grasa = g.t("05", 40); // "grasa"
  const piel = g.t("05", 67); // "y piel muerta"
  const aceite = g.t("05", 112); // "Tu pelo da tanto aceite"
  const eeuu = g.t("05", 164); // "que Estados Unidos"
  const ubico = g.t("05", 204); // "te ubicó"
  const tito = { x: 0, altura: TITO };
  const coronilla = enCuerpo(tito, [200, 70]);
  const pelo = enCuerpo(tito, [200, 96]);
  const bomba = pop(clamp01((frame - aceite) / 10));
  const brillo = clamp01((frame - grasa) / 10);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: 0, altura: TITO }) },
          { f: grasa, ...plano("primer", tito), zoom: 2.5, curva: "rapido" },
          { f: aceite, x: 0, y: -600, zoom: 1.2, curva: "corte" },
          { f: eeuu, x: 0, y: -590, zoom: 1.3, curva: "suave" },
        ]}
        sacudidas={[{ f: ubico, fuerza: 18, dur: 16 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={0.6} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0], [eeuu, -0.6], [ubico, 0.6]])}
            expresion={segun(frame, [[0, "neutral"], [grasa, "molesto"], [aceite, "sorprendido"], [eeuu, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [eeuu, "panico"]])}
            movimientos={[{ tipo: "temblar", desde: ubico, dur: 26, fuerza: 8 }]}
          />
          <Dibujo>
            {brillo > 0 ? (
              <g opacity={brillo}>
                <path d={`M ${pelo.x - 50 * pelo.k} ${pelo.y - 20 * pelo.k} q ${30 * pelo.k} ${-16 * pelo.k} ${60 * pelo.k} ${-8 * pelo.k}`} stroke="#FFFFFF" strokeWidth={10 * pelo.k} fill="none" strokeLinecap="round" />
                <circle cx={pelo.x + 34 * pelo.k} cy={pelo.y - 30 * pelo.k} r={7 * pelo.k} fill="#FFFFFF" />
              </g>
            ) : null}
            <Sudor x={pelo.x} y={pelo.y} desde={grasa} color="#E8B923" />
            {bomba > 0 ? <BombaPetroleo x={coronilla.x + 20} y={coronilla.y + 6} escala={0.75 * coronilla.k * bomba} /> : null}
            {bomba > 0 ? <Sudor x={coronilla.x - 100} y={coronilla.y - 40} desde={aceite + 10} color="#3A2A1A" /> : null}
            <OlorFrente t={tito} intensidad={0.6} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "7"]]} />
      <Particulas tipo="nieve" desde={piel} hasta={aceite} cantidad={40} />
      <Onomatopeya texto="¡GLUP GLUP!" x={540} y={560} desde={aceite + 8} dur={eeuu - aceite - 8} tam={120} color="#E8B923" rot={-5} />
      <MiraRadar x={540} y={1010} desde={eeuu} fija={ubico} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={grasa + 2} volumen={0.4} />
      <Sfx nombre="pop" desde={aceite} volumen={0.6} />
      <Sfx nombre="tension" desde={eeuu} volumen={0.7} />
      <Sfx nombre="golpe" desde={ubico} volumen={0.6} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 5. Día 15: comezón… y las moscas ----------

const EscDia15: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const comezon = g.t("06", 38); // "comezón"
  const moscas = g.t("06", 72); // "Y llegan las moscas"
  const contacto = g.t("06", 122); // "tu primer contacto femenino en meses"
  const busca = g.t("07"); // "¡Al fin alguien me busca!"
  const tito = { x: 0, altura: TITO };
  const cabeza = enCuerpo(tito, PUNTOS_TITO.cara);
  const rascando = frame >= comezon && frame < moscas;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }) },
          { f: comezon, ...plano("medio", { x: 0, altura: TITO }), curva: "rapido" },
          { f: moscas, ...plano("conjunto", { x: 60 }), zoom: 1.1, curva: "suave" },
          { f: contacto, x: 0, y: -470, zoom: 1.6, curva: "suave" },
          { f: busca, ...plano("primer", tito), curva: "corte" },
        ]}
        sacudidas={[{ f: comezon, fuerza: 8, dur: 30 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={0.8} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0], [moscas, 0.7], [contacto, -0.3], [busca, 0]])}
            expresion={segun(frame, [[0, "neutral"], [comezon, "molesto"], [moscas, "sorprendido"], [contacto, "feliz"]])}
            pose={rascando ? (Math.floor((frame - comezon) / 4) % 2 ? "panico" : "pensar") : segun(frame, [[0, "normal"], [busca, "senalar"]])}
            movimientos={[
              { tipo: "temblar", desde: comezon, dur: 34, fuerza: 6 },
              { tipo: "rebotar", desde: busca, dur: 12 },
            ]}
          />
          <Dibujo>
            <OlorFrente t={tito} intensidad={0.8} />
            <Moscas cx={cabeza.x} cy={cabeza.y - 20} desde={moscas} coquetas={contacto} radio={segun(frame, [[0, 200], [contacto, 160]])} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "15"]]} />
      <Onomatopeya texto="¡RASC RASC!" x={540} y={620} desde={comezon + 4} dur={moscas - comezon - 4} tam={130} color="#FFB3A0" rot={-6} />
      <Onomatopeya texto="¡BZZZ!" x={760} y={560} desde={moscas + 8} dur={contacto - moscas - 8} tam={120} color="#B9F0A8" rot={8} />
      <Corazones desde={contacto} hasta={g.duracion} x={540} y={760} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={comezon} volumen={0.3} />
      <Sfx nombre="whoosh" desde={moscas} volumen={0.6} />
      <Sfx nombre="ding" desde={contacto + 4} volumen={0.5} />
      <Sfx nombre="boing" desde={busca} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Día 30: granitos y zona restringida ----------

const EscDia30: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const problemas = g.t("08", 37); // "problemas de piel"
  const mama = g.t("08", 86); // "Tu mamá solo entra…"
  const salud = g.t("08", 140); // "…del Ministerio de Salud"
  const tito = { x: 1000, altura: TITO };
  const cabeza = enCuerpo(tito, PUNTOS_TITO.cara);
  const entra = salida(clamp01((frame - mama) / 12));
  const sale = clamp01((frame - salud - 24) / 8);
  const plato = 1800 - 640 * salida(clamp01((frame - mama - 6) / 18));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x, altura: TITO }) },
          { f: problemas, ...plano("primer", tito), zoom: 2.6, curva: "rapido" },
          { f: mama, x: 1250, y: -520, zoom: 0.9, curva: "corte" },
        ]}
        sacudidas={[{ f: salud, fuerza: 14, dur: 12 }]}
      >
        <Capa p={0.85}>
          <Dibujo>
            <CintaPrecaucion x0={1370} y0={-940} x1={1750} y1={-600} />
            <CintaPrecaucion x0={1370} y0={-560} x1={1750} y1={-880} />
          </Dibujo>
        </Capa>
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={0.95} />
            {frame >= mama ? <Plato x={plato} y={20} escala={0.9} /> : null}
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0], [mama, 0.7]])}
            expresion={segun(frame, [[0, "molesto"], [problemas, "asustado"], [mama, "sorprendido"], [salud, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [problemas, "panico"], [mama, "normal"]])}
          />
          <Dibujo>
            <Granitos t={tito} desde={problemas + 2} />
            <OlorFrente t={tito} intensidad={0.95} />
            <Moscas cx={cabeza.x} cy={cabeza.y - 20} desde={-40} n={2} coquetas={0} />
            {frame >= mama && sale < 1 ? <BrazoMama x={1330 + 1300 * (1 - entra) + 1300 * sale} y={-300} escala={0.9} guante="#FFD93D" /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "30"]]} />
      <Onomatopeya texto="¡PLOP!" x={760} y={560} desde={problemas + 6} dur={mama - problemas - 6} tam={120} color="#FF8FA3" rot={8} />
      <Sello texto="ZONA RESTRINGIDA" tipo="no" desde={salud} dur={g.duracion - salud} y={700} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={problemas + 4} volumen={0.4} />
      <Sfx nombre="pop" desde={problemas + 12} volumen={0.3} />
      <Sfx nombre="whoosh" desde={mama} volumen={0.6} />
      <Sfx nombre="golpe" desde={salud} volumen={0.8} />
      <Sfx nombre="whoosh" desde={salud + 24} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Día 90: hongos y calzones con tradiciones ----------

const EscDia90: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const hongos = g.t("09", 40); // "hongos en las zonas húmedas"
  const calzones = g.t("09", 111); // "Tus calzones"
  const tradiciones = g.t("09", 147); // "ya tienen tradiciones propias"
  const reaccion = g.t("09", 192);
  const tito = { x: -300, altura: TITO };
  const fuego = { x: 450, y: 0 };
  const michi = { x: 980, altura: MICHI };
  const nariz = enCuerpo(michi, NARIZ_MICHI);
  const colores = ["#E5484D", "#B388FF", "#FF8C42", "#E5484D", "#3FB8AF", "#B388FF"];
  const baile = new Array(3).fill(0).map((_, i) => {
    const a = frame / (frame >= tradiciones ? 9 : 16) + i * ((Math.PI * 2) / 3);
    return { i, x: fuego.x + Math.cos(a) * 200, y: fuego.y + Math.sin(a) * 40, atras: Math.sin(a) < 0 };
  });
  const calzon = (c: { i: number; x: number; y: number }) => <Calzones key={c.i} x={c.x} y={c.y} escala={0.9} semilla={c.i} />;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x, altura: TITO }) },
          { f: hongos, x: tito.x, y: -150, zoom: 1.3, curva: "rapido" },
          { f: calzones, x: fuego.x, y: -90, zoom: 2.0, curva: "corte" },
          { f: tradiciones, x: fuego.x, y: -120, zoom: 1.75, curva: "suave" },
          { f: reaccion, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
        ]}
        sacudidas={[{ f: reaccion, fuerza: 16, dur: 14 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={1.05} />
          </Dibujo>
          <Actor personaje="tito" {...tito} mirar={0.5} expresion={segun(frame, [[0, "neutral"], [hongos, "sorprendido"]])} />
          <Dibujo>
            {[-160, -100, -40, 40, 100, 170].map((dx, i) => (
              <Hongo key={dx} x={tito.x + dx} y={6} escala={0.9 + (i % 3) * 0.2} crece={pop(clamp01((frame - hongos - i * 5) / 10))} color={colores[i]} />
            ))}
            <OlorFrente t={tito} intensidad={1.05} />
            {baile.filter((c) => c.atras).map(calzon)}
            <Fogata x={fuego.x} y={fuego.y} escala={0.8} />
            {baile.filter((c) => !c.atras).map(calzon)}
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.7}
            expresion={segun(frame, [[0, "molesto"], [reaccion, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [reaccion, "panico"]])}
            semilla={2}
          />
          <Dibujo>
            <PinzaNariz x={nariz.x} y={nariz.y} escala={nariz.k} />
          </Dibujo>
        </Capa>
        <Noche opacidad={0.75} />
        <Capa p={1}>
          <Dibujo>
            <defs>
              <radialGradient id="brillo-fogata">
                <stop offset="0" stopColor="#FFB347" stopOpacity={0.4 + Math.sin(frame / 3) * 0.05} />
                <stop offset="1" stopColor="#FFB347" stopOpacity={0} />
              </radialGradient>
            </defs>
            <circle cx={fuego.x} cy={-90} r={460} fill="url(#brillo-fogata)" />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "90"]]} />
      <Onomatopeya texto="¡POP! ¡POP!" x={540} y={600} desde={hongos + 6} dur={calzones - hongos - 6} tam={120} color="#E5484D" rot={-5} />
      <Particulas tipo="chispas" desde={tradiciones} hasta={reaccion} cantidad={24} />
      <Onomatopeya texto="¿¡QUÉ!?" x={540} y={640} desde={reaccion + 2} dur={g.duracion - reaccion - 2} tam={170} color="#B9A8F0" rot={6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      {[0, 10, 20].map((d) => (
        <Sfx key={d} nombre="pop" desde={hongos + d} volumen={0.35} />
      ))}
      <Sfx nombre="whoosh" desde={calzones} volumen={0.5} />
      <Sfx nombre="ding" desde={tradiciones + 4} volumen={0.4} />
      <Sfx nombre="tension" desde={reaccion} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 8. Día 180: placas oscuras y arqueólogos ----------

const GIGANTE = 2400;

const EscDia180: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const placas = g.t("10", 52); // "placas oscuras en la piel"
  const arqueologos = g.t("10", 112); // "Los arqueólogos estudian tu cuello"
  const tito = { x: 0, altura: GIGANTE };
  const cuello = enCuerpo(tito, [200, 226]);
  const crece = clamp01((frame - placas) / 24);
  const michi = { x: -205, y: -1384, altura: MICHI };
  const coronilla = enCuerpo(michi, PUNTOS_MICHI.coronilla);
  const cepilla = frame >= arqueologos + 8;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="obra"
        camara={[
          { f: 0, x: 0, y: -1300, zoom: 1.4 },
          { f: placas, x: 0, y: -1450, zoom: 1.9, curva: "suave" },
          { f: arqueologos, x: 0, y: -1440, zoom: 2.0, curva: "lineal" },
          { f: arqueologos + 16, x: -60, y: -1500, zoom: 1.0, curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          <Recorte hastaY={-960}>
            <Actor personaje="tito" {...tito} mirar={-0.3} expresion={segun(frame, [[0, "neutral"], [placas, "molesto"], [arqueologos + 10, "sorprendido"]])} />
            <Dibujo>
              <Placas x={cuello.x} y={cuello.y} escala={1.3} crece={crece} ruinas semilla="cuello" />
              <Placas x={cuello.x - 150} y={cuello.y - 110} escala={0.9} crece={crece} semilla="mejilla" />
            </Dibujo>
          </Recorte>
          <Dibujo>
            {/* Montículo de tierra de la excavación, con estacas y cuerda */}
            <path d="M -1500 -900 Q -700 -1080 0 -1000 Q 700 -1080 1500 -900 L 1700 40 H -1700 Z" fill="#B07A4A" />
            <path d="M -1500 -900 Q -700 -1080 0 -1000 Q 700 -1080 1500 -900" stroke="#C99364" strokeWidth={40} fill="none" />
            {[-700, -350, 350, 700].map((ex) => (
              <rect key={ex} x={ex - 10} y={-1130} width={20} height={150} rx={6} fill="#E8CC94" stroke={TINTA} strokeWidth={4} />
            ))}
            <path d="M -700 -1110 Q -525 -1080 -350 -1110 M 350 -1110 Q 525 -1080 700 -1110" stroke="#FF5D73" strokeWidth={8} fill="none" />
          </Dibujo>
          {frame >= arqueologos - 2 ? (
            <>
              <Actor
                personaje="michi"
                {...michi}
                mirar={0.6}
                expresion={segun(frame, [[0, "sorprendido"], [arqueologos + 30, "feliz"]])}
                semilla={2}
                movimientos={[{ tipo: "aparecer", desde: arqueologos - 2 }]}
              />
              <Dibujo>
                <SombreroExplorador x={coronilla.x} y={coronilla.y + 8} escala={coronilla.k * 0.95} rot={-6} />
                {cepilla ? <Brocha x={cuello.x - 40 + Math.sin(frame / 2.5) * 24} y={cuello.y + Math.cos(frame / 2.5) * 10} escala={1.1} rot={-18} /> : null}
              </Dibujo>
              <Polvo x={cuello.x - 30} y={cuello.y + 20} desde={arqueologos + 10} ancho={0.5} />
            </>
          ) : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "180"]]} />
      <Onomatopeya texto="¡HALLAZGO!" x={540} y={1600} desde={arqueologos + 18} dur={g.duracion - arqueologos - 18} tam={130} color="#E8CC94" rot={-5} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="tension" desde={placas} volumen={0.5} />
      <Sfx nombre="whoosh" desde={arqueologos} volumen={0.6} />
      <Sfx nombre="ding" desde={arqueologos + 18} volumen={0.5} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 9. Giro: día 365, dermatitis neglecta y el ombligo patrimonio de la humanidad ----------

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const sesenta = g.t("11", 34); // "…sesenta y cinco"
  const dermatitis = g.t("11", 84); // "dermatitis neglecta"
  const existe = g.t("11", 157); // "Existe."
  const unesco = g.t("11", 197); // "Y la UNESCO"
  const ombligo = g.t("11", 234); // "declara tu ombligo"
  const patrimonio = g.t("11", 294); // "patrimonio de la humanidad"
  const tito = { x: 0, altura: TITO };
  const cuello = enCuerpo(tito, [200, 226]);
  const panza = enCuerpo(tito, [200, 318]);
  const crece = 1.4 + 1.4 * clamp01(frame / 60);
  const halo = clamp01((frame - sesenta + 10) / 36);
  const placa = pop(clamp01((frame - ombligo) / 12));
  const corte = clamp01((frame - patrimonio) / 16);
  const enPanza = frame >= unesco;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="espacio"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }), zoom: 0.85 },
          { f: sesenta, ...plano("conjunto", { x: 200 }), zoom: 0.8, curva: "suave" },
          { f: dermatitis - 4, x: 1500, y: -2400, zoom: 0.7, curva: "suave" },
          { f: dermatitis, ...plano("primer", tito), curva: "corte" },
          { f: unesco - 1, ...plano("primer", tito), zoom: 2.45, curva: "lineal" },
          { f: unesco, x: panza.x, y: panza.y - 20, zoom: 3.2, curva: "corte" },
        ]}
        sacudidas={[{ f: patrimonio, fuerza: 22, dur: 18 }]}
      >
        <Capa p={0.3}>
          <Dibujo>
            <NubeOlor x={620} y={-1130} intensidad={1.7 * halo} semilla="tierra" />
          </Dibujo>
        </Capa>
        <Capa p={1}>
          <Dibujo>{!enPanza ? <OlorAtras t={tito} intensidad={frame < dermatitis ? crece : 1.1} /> : null}</Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.3], [dermatitis, 0]])}
            expresion={segun(frame, [[0, "neutral"], [dermatitis, "asustado"], [existe, "sorprendido"], [unesco, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [dermatitis, "panico"], [unesco, "normal"]])}
          />
          <Dibujo>
            <Placas x={cuello.x} y={cuello.y} escala={0.35} crece={1} semilla="cuello" />
            <Placas x={cuello.x - 40} y={cuello.y - 40} escala={0.25} crece={1} semilla="mejilla" />
            {placa > 0 ? <PlacaPatrimonio x={panza.x} y={panza.y - 10} escala={0.5 * placa} corte={corte} lineas={["OMBLIGO", "PATRIMONIO DE", "LA HUMANIDAD"]} /> : null}
            {!enPanza ? <OlorFrente t={tito} intensidad={frame < dermatitis ? crece : 1.1} /> : null}
          </Dibujo>
          {frame >= existe && frame < unesco ? <Signo x={0} y={-640} desde={existe} dur={unesco - existe} texto="!" /> : null}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "365"]]} volar={g.t("11", 70)} />
      <Onomatopeya texto="¡PUAJ!" x={760} y={640} desde={sesenta + 14} dur={dermatitis - sesenta - 18} tam={150} color="#8BE07A" rot={8} />
      <TarjetaDato valor="¡REAL!" texto="dermatitis neglecta" desde={dermatitis + 4} dur={unesco - dermatitis - 4} color="#8CC152" />
      <Destello desde={patrimonio} dur={8} color="#FFF3B0" />
      <Particulas tipo="confeti" desde={patrimonio} cantidad={80} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={sesenta} volumen={0.5} />
      <Sfx nombre="tension" desde={dermatitis} volumen={0.6} />
      <Sfx nombre="ding" desde={existe} volumen={0.5} />
      <Sfx nombre="pop" desde={ombligo} volumen={0.6} />
      <Sfx nombre="boom" desde={patrimonio} volumen={0.8} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 10. Remate: la cura es agua y jabón ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const agua = g.t("12", 26); // "Agua y jabón."
  const susto = g.fin("12", 2);
  const habla = g.t("13"); // Michi a cámara
  const cierre = g.fin("13", 8);
  const tito = { x: -330, altura: TITO };
  const bit = { x: 130, altura: BIT };
  const michi = { x: 540, altura: MICHI };
  const nariz = enCuerpo(michi, NARIZ_MICHI);
  const cabeza = enCuerpo(tito, PUNTOS_TITO.cara);
  const jabon = pop(clamp01((frame - agua) / 10));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: bit.x, altura: BIT }) },
          { f: agua, ...plano("medio", { x: -60, altura: TITO }), zoom: 1.1, curva: "rapido" },
          { f: susto, ...plano("primer", tito), curva: "corte" },
          { f: habla, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
          { f: cierre - 1, ...plano("primer", { x: michi.x, altura: MICHI }), zoom: 2.45, curva: "lineal" },
          { f: cierre, ...plano("conjunto", { x: 80 }), zoom: 0.9, curva: "suave" },
        ]}
        sacudidas={[{ f: susto, fuerza: 14, dur: 12 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <OlorAtras t={tito} intensidad={1.2} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.6}
            expresion={segun(frame, [[0, "neutral"], [agua, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [agua, "panico"]])}
            movimientos={[{ tipo: "temblar", desde: susto, dur: 30, fuerza: 8 }]}
          />
          <Actor
            personaje="bit"
            {...bit}
            voltear
            boca={g.boca("bit")}
            mirar={segun(frame, [[0, 0], [agua, 0.6]])}
            expresion={segun(frame, [[0, "neutral"], [agua, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [agua, "senalar"]])}
            semilla={2}
          />
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={segun(frame, [[0, -0.6], [habla, 0]])}
            expresion={segun(frame, [[0, "molesto"], [habla, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [habla + 30, "senalar"]])}
            semilla={2}
          />
          <Dibujo>
            <PinzaNariz x={nariz.x} y={nariz.y} escala={nariz.k} />
            <OlorFrente t={tito} intensidad={1.2} />
            <Moscas cx={cabeza.x} cy={cabeza.y - 20} desde={-60} n={3} coquetas={0} radio={170} />
            {jabon > 0 ? <Jabon x={bit.x - 250} y={-400 + Math.sin(frame / 8) * 12} escala={0.95 * jabon} rot={-8} brillo={jabon} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <Destello desde={agua} dur={6} />
      <Particulas tipo="burbujas" desde={agua} hasta={habla} cantidad={26} />
      <Onomatopeya texto="¡NOOO!" x={540} y={600} desde={susto} dur={habla - susto} tam={170} color="#4FC3F7" rot={-6} />
      <Cierre desde={cierre} frase="¿CUÁNTOS DÍAS LLEVAS?" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={agua} volumen={0.6} />
      <Sfx nombre="boing" desde={susto} volumen={0.6} />
      <Sfx nombre="whoosh" desde={habla} volumen={0.4} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  "dia-1": EscDia1,
  "dia-3": EscDia3,
  "dia-7": EscDia7,
  "dia-15": EscDia15,
  "dia-30": EscDia30,
  "dia-90": EscDia90,
  "dia-180": EscDia180,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
