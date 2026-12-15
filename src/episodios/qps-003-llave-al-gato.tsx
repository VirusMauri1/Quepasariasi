import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-003-llave-al-gato/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TEXTO, TINTA } from "../componentes/fuentes";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Corazones, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, EstrellasMareo, LineasAccion, Onomatopeya, Particulas, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import {
  Arenero,
  BrazoMama,
  Casa,
  CintaDistancia,
  CintaPelea,
  CojinRey,
  Corona,
  enCuerpo,
  FamiliaSueno,
  Hamster,
  LataAtun,
  Lentes,
  Letrero,
  Maleta,
  PerroGuardaespaldas,
  PUNTOS_MICHI,
  PUNTOS_TITO,
  Tumbona,
  Vecina,
  Zzz,
} from "../objetos/Objetos";

/*
 * qps-003-llave-al-gato — ¿Qué pasaría si en vez de darle las buenas noches a tu gato le hicieras una llave?
 * Línea de tiempo que escala (Segundo 1 → Día 365) con el calendario arriba; Bit narra en off y Tito es "tú".
 * La "llave" nunca se ve: es una nube de pelea de caricatura y Michi sale ileso (aviso en pantalla).
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);

const TITO = 580;
const MICHI = 470;

/** Temblor horizontal que también pueden usar los objetos que lleva el personaje. */
const temblor = (frame: number, desde: number, dur: number, fuerza: number) => {
  const t = frame - desde;
  return t < 0 || t >= dur ? 0 : Math.sin(t * 2.6) * fuerza * (1 - t / dur);
};

/** Caminata manual (para que los objetos que lleva el personaje lo sigan): x de x0 a x1 con saltitos. */
const paseo = (frame: number, desde: number, dur: number, x0: number, x1: number, alto = 26) => {
  const q = clamp01((frame - desde) / dur);
  const x = x0 + (x1 - x0) * Easing.bezier(0.4, 0, 0.6, 1)(q);
  const y = q > 0 && q < 1 ? -Math.abs(Math.sin(q * Math.PI * Math.max(2, Math.round(Math.abs(x1 - x0) / 140)))) * alto : 0;
  return { x, y };
};

const frenteTito = (x: number, y = 0) => {
  const p = enCuerpo({ x, y, altura: TITO }, [200, 74]);
  return { ...p, k: p.k * 0.86 };
};

// ---------- Piezas del episodio ----------

/** Acuesta lo que tenga dentro (un <Actor> en x = 0, y = 0): los pies quedan en (x, y) y la cabeza hacia la izquierda. */
const Acostado: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transformOrigin: "0 0", transform: "rotate(-90deg)" }}>{children}</div>
);

/** Esconde todo lo que quede por debajo de `hastaY` (para "hundir" a un personaje: de rodillas). */
const Recorte: React.FC<{ hastaY: number; children: React.ReactNode }> = ({ hastaY, children }) => (
  <div style={{ position: "absolute", left: -3300, top: -3300, width: 6600, height: 3300 + hastaY, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 3300, top: 3300, width: 0, height: 0 }}>{children}</div>
  </div>
);

/** Nube de pelea de caricatura: bolas de polvo que hierven, estrellas y brazos/colas que asoman. Va en un <Dibujo>. */
const NubePelea: React.FC<{ x: number; y: number; desde: number; hasta: number }> = ({ x, y, desde, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta + 10) return null;
  const t = frame - desde;
  const crece = pop(clamp01(t / 8));
  const sale = clamp01((frame - hasta) / 10);
  const k = crece * (1 + sale * 0.4);
  const turno = Math.floor(t / 7);
  const asoma = (i: number) => {
    const a = random(`np-a-${turno}-${i}`) * Math.PI * 2;
    const tipo = Math.floor(random(`np-t-${turno}-${i}`) * 4);
    const px = Math.cos(a) * 210;
    const py = Math.sin(a) * 150;
    const rot = (a * 180) / Math.PI;
    if (tipo === 0)
      // brazo de Tito (manga naranja)
      return (
        <g key={i} transform={`translate(${px} ${py}) rotate(${rot})`}>
          <path d="M -60 0 H 70" stroke={TINTA} strokeWidth={46} strokeLinecap="round" />
          <path d="M -60 0 H 70" stroke="#F28C38" strokeWidth={34} strokeLinecap="round" />
          <circle cx={90} cy={0} r={26} fill="#F4C7A1" stroke={TINTA} strokeWidth={5} />
        </g>
      );
    if (tipo === 1)
      // cola de Michi
      return (
        <g key={i} transform={`translate(${px} ${py}) rotate(${rot})`}>
          <path d="M -40 0 Q 40 -40 110 10" stroke={TINTA} strokeWidth={36} strokeLinecap="round" fill="none" />
          <path d="M -40 0 Q 40 -40 110 10" stroke="#9B8AC4" strokeWidth={24} strokeLinecap="round" fill="none" />
        </g>
      );
    if (tipo === 2)
      // tenis de Tito
      return (
        <g key={i} transform={`translate(${px} ${py}) rotate(${rot})`}>
          <path d="M -50 0 H 40" stroke={TINTA} strokeWidth={44} strokeLinecap="round" />
          <path d="M -50 0 H 40" stroke="#33456B" strokeWidth={32} strokeLinecap="round" />
          <ellipse cx={70} cy={4} rx={44} ry={26} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
          <path d="M 50 -6 h 30" stroke="#E94B4B" strokeWidth={6} />
        </g>
      );
    // estrella
    return (
      <polygon
        key={i}
        transform={`translate(${px * 1.1} ${py * 1.1}) rotate(${t * 12})`}
        points="0,-46 12,-14 46,-14 18,6 28,40 0,20 -28,40 -18,6 -46,-14 -12,-14"
        fill="#FFD93D"
        stroke={TINTA}
        strokeWidth={5}
        strokeLinejoin="round"
      />
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={1 - sale}>
      {[0, 1, 2].map((i) => asoma(i))}
      {new Array(16).fill(0).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + t / 9;
        const r = 120 + random(`np-r-${i}`) * 70;
        const bx = Math.cos(a) * r * 0.9 + Math.sin(t / 2 + i) * 10;
        const by = Math.sin(a) * r * 0.6 + Math.cos(t / 2.3 + i) * 10;
        const rr = 80 + random(`np-s-${i}`) * 50 + Math.sin(t / 2 + i * 3) * 10;
        return <circle key={i} cx={bx} cy={by} r={rr} fill={i % 3 ? "#F2EBDD" : "#E3D8C4"} stroke={TINTA} strokeWidth={5} />;
      })}
      {new Array(8).fill(0).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 - t / 7;
        return <circle key={`c${i}`} cx={Math.cos(a) * 80} cy={Math.sin(a) * 50} r={70 + Math.sin(t / 3 + i) * 8} fill="#FBF6EC" />;
      })}
    </g>
  );
};

/** Aviso chico en pantalla: que se note que es caricatura. */
const Aviso: React.FC<{ desde: number; hasta: number; texto: string }> = ({ desde, hasta, texto }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const entra = pop(clamp01((frame - desde) / 10));
  const sale = clamp01((frame - hasta + 6) / 6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1330,
          padding: "12px 32px 14px",
          borderRadius: 999,
          background: "rgba(31,27,46,0.82)",
          border: "4px solid #FFFFFF",
          fontFamily: FUENTE_TEXTO,
          fontWeight: 900,
          fontSize: 38,
          color: "#FFFFFF",
          transform: `scale(${entra})`,
          opacity: 1 - sale,
          whiteSpace: "nowrap",
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

/** Marco de sueño: nubes blandas en los bordes y un tinte lila. */
const Sueno: React.FC<{ hasta: number }> = ({ hasta }) => {
  const frame = useCurrentFrame();
  if (frame >= hasta) return null;
  const nubes: [number, number][] = [];
  for (let i = 0; i < 12; i++) nubes.push([i * 100, -20], [i * 100, 1940]);
  for (let i = 0; i < 20; i++) nubes.push([-30, i * 100], [1110, i * 100]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(255,255,255,0) 55%, rgba(214,196,255,0.55) 100%)" }} />
      <svg width={1080} height={1920}>
        {nubes.map(([nx, ny], i) => (
          <circle key={i} cx={nx} cy={ny} r={95 + Math.sin(frame / 10 + i) * 12} fill="#F4EEFF" opacity={0.95} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -170, altura: TITO };
  const michi = { x: 330, altura: MICHI };
  const llave = g.t("01", 58); // "…le hago una llave a Michi?"
  const reaccion = g.fin("01", 2);
  const frente = frenteTito(tito.x);
  const cinta = pop(clamp01((frame - 10) / 10));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x + 40, altura: TITO }) },
          { f: llave, ...plano("medio", { x: tito.x + 40, altura: TITO }) },
          { f: llave + 10, ...plano("primer", tito), zoom: 2.5, curva: "rapido" },
          { f: reaccion, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
        ]}
        sacudidas={[{ f: reaccion, fuerza: 18, dur: 14 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.7}
            expresion={segun(frame, [[0, "feliz"], [reaccion, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [reaccion, "panico"]])}
            movimientos={[{ tipo: "saltar", desde: reaccion, altura: 180, dur: 22 }]}
          />
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.2}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "neutral"], [llave, "picaro"]])}
            pose={segun(frame, [[0, "pensar"], [llave, "senalar"]])}
          />
          <Dibujo>
            {cinta > 0 ? <CintaPelea x={frente.x} y={frente.y} escala={frente.k * cinta} /> : null}
          </Dibujo>
          <Signo x={michi.x} y={-560} desde={reaccion + 4} texto="!" />
        </Capa>
        <Noche opacidad={0.9} />
      </Escenario>
      {/* El gancho tiene que estar en pantalla desde el frame 0 */}
      <Gancho pregunta="LE HICIERAS UNA LLAVE A TU GATO?" desde={0} dur={g.duracion} />
      <Onomatopeya texto="¿¡UNA QUÉ!?" x={540} y={1060} desde={reaccion} dur={g.duracion - reaccion} tam={150} color="#B9A8F0" rot={6} />
      <LineasAccion desde={llave + 6} dur={18} />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="pop" desde={10} volumen={0.5} />
      <Sfx nombre="whoosh" desde={llave + 4} volumen={0.6} />
      <Sfx nombre="boing" desde={reaccion} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Segundo 1: Michi busca cariño… y tú te crees brasileño ----------

const EscSegundo1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const carino = g.t("02", 41); // "Michi busca cariño"
  const peleas = g.t("02", 107); // "Pero viste tres peleas"
  const brasileno = g.t("02", 160); // "…ya te crees brasileño"
  const oss = g.t("03");
  const tito = { x: -230, altura: TITO };
  const m = paseo(frame, g.t("02", 20), 60, 760, 150);
  const michi = { x: m.x, y: m.y, altura: MICHI };
  const frente = frenteTito(tito.x);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: 150 }) },
          { f: carino, ...plano("medio", { x: 200, altura: MICHI }), curva: "suave" },
          { f: peleas, ...plano("medio", { x: tito.x, altura: TITO }), curva: "corte" },
          { f: oss - 2, ...plano("medio", { x: tito.x, altura: TITO }) },
          { f: oss + 6, ...plano("primer", tito), zoom: 2.5, curva: "rebote" },
        ]}
        sacudidas={[{ f: oss + 4, fuerza: 22, dur: 16 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={0.5}
            expresion={segun(frame, [[0, "neutral"], [peleas, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [brasileno, "pensar"], [oss, "senalar"]])}
          />
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.8}
            expresion={segun(frame, [[0, "feliz"], [oss + 2, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [oss + 2, "panico"]])}
          />
          <Dibujo>
            <CintaPelea x={frente.x} y={frente.y} escala={frente.k} />
          </Dibujo>
        </Capa>
        <Noche opacidad={0.9} />
      </Escenario>
      <CartelDia cambios={[[0, "1", "SEGUNDO"]]} />
      <Corazones desde={carino} hasta={peleas} x={620} y={950} />
      <TarjetaDato valor="3" texto="peleas vistas = cinturón negro" desde={peleas + 4} dur={oss - peleas - 4} color="#E94B4B" />
      <Onomatopeya texto="¡OSS!" x={560} y={560} desde={oss + 2} dur={g.duracion - oss - 2} tam={210} color="#E94B4B" rot={-6} />
      <LineasAccion desde={oss + 2} dur={20} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={carino + 6} volumen={0.4} />
      <Sfx nombre="ding" desde={peleas + 6} volumen={0.5} />
      <Sfx nombre="golpe" desde={oss + 4} volumen={0.8} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Segundo 3: la nube de pelea de caricatura ----------

const EscSegundo3: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const inicio = 4;
  const revela = g.t("04", 108); // justo antes de "Se duerme sin cuento"
  const lechita = g.t("04", 160); // "ni lechita"
  const tito = { x: -270, altura: TITO };
  const michi = { x: 220, altura: MICHI };
  const frente = frenteTito(tito.x);
  const cabezaMichi = enCuerpo(michi, PUNTOS_MICHI.cabeza);
  const golpes = [0, 22, 44, 66, 88].map((d) => inicio + 6 + d);
  const textos = ["¡ZAS!", "¡PAF!", "¡MIAU!", "¡POW!", "¡ZAS!"];
  const fuera = frame >= revela;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }), zoom: 1.15 },
          { f: revela - 2, ...plano("conjunto", { x: 0 }), zoom: 1.2 },
          { f: revela, ...plano("conjunto", { x: 0 }), curva: "corte" },
          { f: g.t("04", 145), ...plano("medio", { x: michi.x, altura: MICHI }), curva: "suave" },
          { f: lechita, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "rapido" },
        ]}
        sacudidas={golpes.map((f) => ({ f, fuerza: 14, dur: 10 }))}
      >
        <Capa p={1}>
          {fuera ? (
            <>
              <Actor personaje="tito" {...tito} mirar={0.5} expresion="feliz" pose={segun(frame, [[0, "senalar"], [g.t("04", 145), "normal"]])} />
              <Actor personaje="michi" {...michi} mirar={-0.3} expresion="dormido" semilla={2} />
              <Dibujo>
                <CintaPelea x={frente.x} y={frente.y} escala={frente.k} />
                <Zzz x={cabezaMichi.x + 70} y={cabezaMichi.y - 60} desde={revela + 8} />
              </Dibujo>
              <EstrellasMareo x={cabezaMichi.x} y={cabezaMichi.y - 130} desde={revela + 2} hasta={g.t("04", 150)} />
            </>
          ) : null}
          <Dibujo>
            <g transform="translate(-20 -300) scale(1.35)">
              <NubePelea x={0} y={0} desde={inicio} hasta={revela} />
            </g>
          </Dibujo>
          <Polvo x={-20} desde={revela} ancho={1.4} />
        </Capa>
        <Noche opacidad={0.9} />
      </Escenario>
      <CartelDia cambios={[[0, "3", "SEGUNDO"]]} />
      {golpes.map((f, i) => (
        <Onomatopeya key={f} texto={textos[i]} x={i % 2 ? 760 : 320} y={i % 2 ? 700 : 1080} desde={f} dur={20} tam={150} color={i % 2 ? "#FFD93D" : "#FF8FA3"} rot={i % 2 ? 8 : -8} />
      ))}
      <Aviso desde={inicio + 4} hasta={g.t("04", 150)} texto="CARICATURA · NO LO HAGAS CON TU GATO" />
      <Destello desde={revela} dur={8} />
      {golpes.map((f) => (
        <Sfx key={f} nombre="golpe" desde={f} volumen={0.6} />
      ))}
      <Sfx nombre="whoosh" desde={inicio} volumen={0.5} />
      <Sfx nombre="boing" desde={inicio + 40} volumen={0.4} />
      <Sfx nombre="mareo" desde={revela + 2} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Minutos 1 y 5: el sueño y el despertar ----------

const EscMinuto15: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const familia = g.t("05", 44); // "sueña con una familia estable…"
  const antecedentes = g.t("05", 113); // "y sin antecedentes de estupidez"
  const corte = g.t("06", -10);
  const despierta = g.t("06", 40); // "despierta"
  const contigo = g.t("06", 78); // "Sigue viviendo contigo"
  const cara = g.t("06", 112);
  const enSueno = frame < corte;
  const michiPlaya = { x: -170, y: -96, altura: MICHI };
  const ojos = enCuerpo(michiPlaya, PUNTOS_MICHI.ojos);
  const michi = { x: 260, altura: MICHI };
  const tito = { x: -280, altura: TITO };
  const frente = frenteTito(tito.x);
  return (
    <AbsoluteFill>
      {enSueno ? (
        <Escenario
          lugar="playa"
          camara={[
            { f: 0, ...plano("medio", { x: michiPlaya.x, altura: MICHI + 200 }) },
            { f: familia, ...plano("conjunto", { x: 120 }), curva: "suave" },
            { f: antecedentes, ...plano("conjunto", { x: 160 }), zoom: 1.08 },
          ]}
        >
          <Capa p={1}>
            <Dibujo>
              <Tumbona x={-120} />
              <FamiliaSueno x={420} escala={0.9} />
              <LataAtun x={575} y={-200} escala={0.9} rot={-10} />
            </Dibujo>
            <Actor personaje="michi" {...michiPlaya} mirar={0.5} expresion="feliz" semilla={2} />
            <Dibujo>
              <Lentes x={ojos.x} y={ojos.y} escala={ojos.k * 0.95} />
            </Dibujo>
          </Capa>
        </Escenario>
      ) : (
        <Escenario
          lugar="cuarto"
          camara={[
            { f: corte, ...plano("medio", { x: michi.x, altura: MICHI }) },
            { f: despierta, ...plano("medio", { x: michi.x, altura: MICHI }) },
            { f: despierta + 8, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "rapido" },
            { f: contigo, ...plano("medio", { x: tito.x, altura: TITO }), curva: "corte" },
            { f: cara, ...plano("primer", { x: michi.x, altura: MICHI }), zoom: 2.6, curva: "corte" },
          ]}
          sacudidas={[{ f: despierta, fuerza: 12, dur: 12 }]}
        >
          <Capa p={1}>
            <Actor personaje="tito" {...tito} mirar={0.6} expresion="feliz" pose="senalar" movimientos={[0, 12].map((d) => ({ tipo: "rebotar" as const, desde: contigo + d, dur: 12 }))} />
            <Actor
              personaje="michi"
              {...michi}
              mirar={segun(frame, [[0, 0], [despierta + 14, -0.8]])}
              expresion={segun(frame, [[0, "dormido"], [despierta, "sorprendido"], [cara, "molesto"]])}
              semilla={2}
            />
            <Dibujo>
              <CintaPelea x={frente.x} y={frente.y} escala={frente.k} />
            </Dibujo>
            <Signo x={michi.x} y={-560} desde={despierta + 2} dur={22} texto="!" />
          </Capa>
        </Escenario>
      )}
      <Sueno hasta={corte} />
      {enSueno ? <Particulas tipo="burbujas" desde={0} hasta={corte} cantidad={30} /> : null}
      <CartelDia cambios={[[0, "1", "MINUTO"], [g.t("06"), "5", "MINUTO"]]} />
      <Sello texto="SIN ANTECEDENTES" tipo="si" desde={antecedentes + 12} dur={corte - antecedentes - 12} y={720} />
      <Onomatopeya texto="¡HOLA, MICHI!" x={540} y={620} desde={contigo + 4} dur={cara - contigo - 4} tam={120} color="#F28C38" rot={-5} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={familia - 4} volumen={0.4} />
      <Sfx nombre="ding" desde={antecedentes + 12} volumen={0.6} />
      <Sfx nombre="glitch" desde={corte} volumen={0.5} />
      <Sfx nombre="pop" desde={despierta} volumen={0.6} />
      <Sfx nombre="tension" desde={cara} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. Hora 1: el atún no retira los cargos ----------

const EscHora1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const ofreces = g.t("07", 36); // "le ofreces atún"
  const come = g.t("07", 84); // "Se lo come…"
  const cargos = g.t("07", 123); // "pero no retira los cargos"
  const tito = { x: -230, altura: TITO };
  const michi = { x: 240, altura: MICHI };
  const frente = frenteTito(tito.x);
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  const q = salida(clamp01((frame - come) / 10));
  const lata = { x: mano.x + (michi.x - 150 - mano.x) * q, y: mano.y + (-50 - mano.y) * q };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }) },
          { f: ofreces, ...plano("medio", { x: -40, altura: TITO }), curva: "suave" },
          { f: come, ...plano("medio", { x: michi.x - 60, altura: MICHI }), curva: "corte" },
          { f: cargos, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "rapido" },
        ]}
        sacudidas={[{ f: cargos + 10, fuerza: 16, dur: 14 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.6}
            expresion={segun(frame, [[0, "feliz"], [cargos, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [ofreces - 8, "senalar"], [come + 6, "normal"], [cargos, "panico"]])}
          />
          <Actor
            personaje="michi"
            {...michi}
            mirar={segun(frame, [[0, 0.5], [ofreces + 10, -0.6]])}
            expresion={segun(frame, [[0, "molesto"], [come, "feliz"], [cargos, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [cargos, "senalar"]])}
            semilla={2}
            movimientos={[0, 8, 16].map((d) => ({ tipo: "rebotar" as const, desde: come + 12 + d, dur: 8 }))}
          />
          <Dibujo>
            <CintaPelea x={frente.x} y={frente.y} escala={frente.k} />
            {frame >= ofreces - 8 ? <LataAtun x={lata.x} y={lata.y} escala={0.9} vacia={frame >= come + 30} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "HORA"]]} />
      <Onomatopeya texto="¡ÑAM ÑAM!" x={600} y={640} desde={come + 10} dur={cargos - come - 10} tam={140} color="#FFD93D" rot={6} />
      <Sello texto="DEMANDA EN CURSO" tipo="no" desde={cargos + 10} dur={g.duracion - cargos - 10} y={700} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={ofreces - 6} volumen={0.5} />
      <Sfx nombre="whoosh" desde={come} volumen={0.4} />
      <Sfx nombre="boing" desde={come + 12} volumen={0.4} />
      <Sfx nombre="golpe" desde={cargos + 10} volumen={0.8} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Días 1 y 7: se muda con la vecina y contrata seguridad ----------

const EscDia17: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const vecina = g.t("08", 38); // "se muda con la vecina"
  const noches = g.t("08", 95); // "Ella sí da las buenas noches sin pelear"
  const dia7 = g.t("09", -6);
  const seguridad = g.t("09", 35); // "contrata seguridad privada"
  const enCasa = frame < dia7;
  const m = paseo(frame, 6, vecina + 30 - 6, -620, 300);
  const michi = { x: m.x, y: m.y, altura: MICHI };
  const entra = vecina + 36;
  // Día 7: Michi con lentes y el perro caminan juntos hacia la derecha
  const p = paseo(frame, dia7, g.duracion - dia7, -560, 360, 18);
  const michi7 = { x: p.x, y: p.y, altura: MICHI };
  const ojos7 = enCuerpo(michi7, PUNTOS_MICHI.ojos);
  const caminando = frame >= dia7 && frame < g.duracion - 4;
  return (
    <AbsoluteFill>
      {enCasa ? (
        <Escenario
          lugar="ciudad"
          camara={[
            { f: 0, ...plano("conjunto", { x: -250 }) },
            { f: entra, ...plano("conjunto", { x: 300 }), curva: "suave" },
            { f: noches, ...plano("medio", { x: 330, altura: 700 }), curva: "suave" },
          ]}
        >
          <Capa p={1}>
            <Dibujo>
              <Casa x={330} escala={0.95} />
              {frame >= entra ? <circle cx={330 - 152 + 35} cy={-290} r={80} fill="#FFE66D" opacity={0.5} /> : null}
            </Dibujo>
            <Actor
              personaje="michi"
              {...michi}
              mirar={0.7}
              expresion="feliz"
              semilla={2}
              movimientos={[{ tipo: "desaparecer", desde: entra, dur: 8 }]}
            />
            <Dibujo>{frame < entra ? <Maleta x={michi.x + 120} y={michi.y - 200} escala={0.75} rot={Math.sin(frame / 3) * 6} /> : null}</Dibujo>
          </Capa>
          <Capa p={1.2}>
            <Dibujo>
              <Vecina x={760} color="#C46FA0" voltear />
            </Dibujo>
          </Capa>
          <Noche opacidad={0.4} />
        </Escenario>
      ) : (
        <Escenario
          lugar="ciudad"
          camara={[
            { f: dia7, ...plano("conjunto", { x: -600 }), y: -420, zoom: 1.15 },
            { f: g.duracion, ...plano("conjunto", { x: 220 }), y: -420, zoom: 1.15, curva: "lineal" },
          ]}
        >
          <Capa p={1}>
            <Dibujo>
              <PerroGuardaespaldas x={michi7.x - 330} escala={0.85} caminando={caminando} />
            </Dibujo>
            <Actor personaje="michi" {...michi7} mirar={0.6} expresion="picaro" semilla={2} />
            <Dibujo>
              <Lentes x={ojos7.x} y={ojos7.y} escala={ojos7.k * 0.95} />
            </Dibujo>
          </Capa>
        </Escenario>
      )}
      <CartelDia cambios={[[0, "1"], [dia7, "7"]]} />
      <Corazones desde={noches} hasta={dia7} x={540} y={900} />
      <Onomatopeya texto="«BUENAS NOCHES, MICHI»" x={540} y={600} desde={noches + 4} dur={dia7 - noches - 4} tam={86} color="#FFB3D1" rot={-3} />
      <Onomatopeya texto="SEGURIDAD PRIVADA" x={540} y={620} desde={seguridad} dur={g.duracion - seguridad} tam={110} color="#FFD93D" rot={-4} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={entra} volumen={0.5} />
      <Sfx nombre="ding" desde={noches + 4} volumen={0.5} />
      <Sfx nombre="pop" desde={dia7 + 2} volumen={0.5} />
      {[0, 16, 32, 48, 64, 80].map((d) => (
        <Sfx key={d} nombre="golpe" desde={dia7 + 6 + d} volumen={0.18} />
      ))}
      <Sfx nombre="boing" desde={seguridad} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Día 15: de rodillas ante alguien que usa arenero ----------

const EscDia15: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const mama = g.t("10", 46); // "tu mamá te obliga a pedirle perdón"
  const rodillas = g.t("10", 118); // "De rodillas"
  const arenero = g.t("10", 156); // "A alguien que usa arenero"
  const perdon = g.t("11");
  const baja = 150 * Easing.bezier(0.5, 0, 0.9, 0.5)(clamp01((frame - rodillas) / 7));
  const tito = { x: -230, y: baja, altura: TITO };
  const frente = frenteTito(tito.x, tito.y);
  const michi = { x: 300, y: -96, altura: MICHI };
  const corona = enCuerpo(michi, PUNTOS_MICHI.coronilla);
  const brazoEntra = salida(clamp01((frame - mama) / 12));
  const brazoSale = clamp01((frame - rodillas - 4) / 10);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: 60 }) },
          { f: mama, ...plano("medio", { x: -60, altura: TITO }), curva: "suave" },
          { f: rodillas + 4, ...plano("medio", { x: -60, altura: TITO }), y: -300 },
          { f: arenero, x: 640, y: -120, zoom: 2.4, curva: "corte" },
          { f: arenero + 28, ...plano("medio", { x: michi.x, altura: MICHI + 180 }), curva: "suave" },
          { f: perdon, ...plano("primer", { x: tito.x, altura: TITO }), y: -330, curva: "corte" },
          { f: g.fin("11", 4), ...plano("conjunto", { x: 60 }), curva: "suave" },
        ]}
        sacudidas={[{ f: rodillas + 7, fuerza: 14, dur: 12 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <CojinRey x={michi.x} />
            <Arenero x={640} escala={0.85} />
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.6}
            expresion={segun(frame, [[0, "neutral"], [arenero + 20, "picaro"]])}
            semilla={2}
          />
          <Dibujo>
            <Corona x={corona.x} y={corona.y + 10} escala={corona.k * 0.9} rot={-8} />
          </Dibujo>
          <Recorte hastaY={-28}>
            <Actor
              personaje="tito"
              {...tito}
              boca={g.boca("tito")}
              mirar={0.6}
              expresion={segun(frame, [[0, "molesto"], [rodillas, "asustado"]])}
              pose={segun(frame, [[0, "normal"], [rodillas, "pensar"]])}
            />
            <Dibujo>
              <CintaPelea x={frente.x} y={frente.y} escala={frente.k} />
            </Dibujo>
          </Recorte>
          <Polvo x={tito.x} desde={rodillas + 7} ancho={0.8} />
          <Dibujo>
            {frame >= mama && brazoSale < 1 ? <BrazoMama x={-20 + 1200 * (1 - brazoEntra) + 1200 * brazoSale} y={-430} escala={0.9} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "15"]]} />
      <Onomatopeya texto="¡PÍDELE PERDÓN!" x={560} y={600} desde={mama + 10} dur={rodillas - mama - 10} tam={110} color="#3FB8AF" rot={-4} />
      <Onomatopeya texto="¡PLOF!" x={400} y={620} desde={rodillas + 7} dur={22} tam={130} color="#FFD93D" rot={6} />
      <Signo x={640} y={-260} desde={arenero + 4} dur={26} texto="..." />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={mama} volumen={0.6} />
      <Sfx nombre="golpe" desde={rodillas + 7} volumen={0.8} />
      <Sfx nombre="pop" desde={arenero} volumen={0.5} />
      <Sfx nombre="ding" desde={arenero + 28} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 8. Día 30: perdona, pero no olvida ----------

const CAMA = -980;

const EscDia30: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const perdona = g.t("12", 42); // "te perdona…"
  const madrugada = g.t("12", 83); // "pero cada madrugada"
  const sienta = g.t("12", 118); // "se te sienta en la cara"
  const michiHabla = g.t("13");
  const pies = { x: CAMA + 230, y: -300 };
  // Michi salta del piso a la cara de Tito
  const q = clamp01((frame - sienta) / 14);
  const salto = Easing.bezier(0.3, 0, 0.6, 1)(q);
  const michi = {
    x: CAMA + 420 + (CAMA - 200 - (CAMA + 420)) * salto,
    y: -330 * salto - Math.sin(q * Math.PI) * 220,
    altura: 400,
  };
  const despierto = frame >= sienta + 12;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: CAMA + 60, y: -360, zoom: 1.25 },
          { f: perdona, x: CAMA + 160, y: -340, zoom: 1.5, curva: "suave" },
          { f: madrugada, x: CAMA + 60, y: -360, zoom: 1.35, curva: "suave" },
          { f: sienta + 14, x: CAMA - 140, y: -480, zoom: 1.9, curva: "rapido" },
          { f: michiHabla, x: CAMA - 200, y: -600, zoom: 2.4, curva: "corte" },
        ]}
        sacudidas={[{ f: sienta + 14, fuerza: 16, dur: 16 }]}
      >
        <Capa p={1}>
          <Acostado x={pies.x} y={pies.y}>
            <Actor
              personaje="tito"
              x={0}
              altura={TITO}
              expresion={despierto ? "asustado" : "dormido"}
              pose={despierto ? "panico" : "normal"}
              movimientos={[{ tipo: "temblar", desde: sienta + 14, dur: 24, fuerza: 8 }]}
            />
          </Acostado>
          <Dibujo>
            {/* cobija sobre Tito */}
            <path d={`M ${CAMA - 20} -330 Q ${CAMA - 30} -400 ${CAMA + 40} -400 H ${CAMA + 300} Q ${CAMA + 340} -400 ${CAMA + 330} -330 L ${CAMA + 320} -220 H ${CAMA - 10} Z`} fill="#3D8BE5" stroke={TINTA} strokeWidth={6} />
            <path d={`M ${CAMA - 10} -350 H ${CAMA + 320}`} stroke="#FFFFFF" strokeWidth={18} opacity={0.85} />
            {!despierto ? <Zzz x={CAMA - 240} y={-470} desde={0} escala={1.1} /> : null}
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={segun(frame, [[0, -0.7], [michiHabla, 0.2]])}
            expresion={segun(frame, [[0, "neutral"], [perdona, "feliz"], [madrugada + 10, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [michiHabla, "senalar"]])}
            semilla={2}
          />
        </Capa>
        <Noche opacidad={1.3} />
      </Escenario>
      <CartelDia cambios={[[0, "30"]]} />
      <Corazones desde={perdona} hasta={madrugada} x={620} y={900} />
      <TarjetaDato valor="3 a. m." texto="todas las madrugadas" desde={madrugada + 4} dur={sienta - madrugada} color="#B388FF" />
      <Onomatopeya texto="¡MMMF!" x={430} y={1030} desde={sienta + 14} dur={michiHabla - sienta - 14} tam={170} color="#FFD93D" rot={-8} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={madrugada + 6} volumen={0.4} />
      <Sfx nombre="boing" desde={sienta} volumen={0.6} />
      <Sfx nombre="golpe" desde={sienta + 14} volumen={0.7} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 9. Remate: día 365, prohibido acercarte a mamíferos de menos de 5 kg ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const prohibido = g.t("14", 95); // "tienes prohibido acercarte a mamíferos"
  const kilos = g.t("14", 168); // "de menos de cinco kilos"
  const huye = g.t("14", 200);
  const adios = g.t("15");
  const cierre = g.fin("15", 8);
  const retrocede = 130 * salida(clamp01((frame - huye) / 10));
  const tito = { x: -380 - retrocede + temblor(frame, huye, 24, 10), altura: TITO };
  const frente = frenteTito(tito.x);
  const pecho = enCuerpo(tito, [200, 360]);
  const letrero = pop(clamp01((frame - prohibido) / 10));
  const hamsterX = 900 - 880 * clamp01((frame - kilos + 20) / 50);
  const michi = { x: 430, altura: 420 };
  const cabezaMichi = enCuerpo(michi, PUNTOS_MICHI.cabeza);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...plano("conjunto", { x: 80 }), zoom: 0.9 },
          { f: prohibido, ...plano("medio", { x: -380, altura: TITO }), curva: "suave" },
          { f: kilos - 10, ...plano("conjunto", { x: 0 }), zoom: 0.95, curva: "suave" },
          { f: adios, ...plano("medio", { x: tito.x + 60, altura: TITO }), curva: "corte" },
          { f: cierre, ...plano("conjunto", { x: 80 }), zoom: 0.9, curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            <Casa x={700} escala={0.8} />
            <CintaDistancia x0={-180} x1={300} />
            {frame >= kilos - 20 && hamsterX > -400 ? <Hamster x={hamsterX} escala={0.9} /> : null}
          </Dibujo>
          <Actor personaje="michi" {...michi} mirar={-0.3} expresion="dormido" semilla={2} />
          <Dibujo>
            <Zzz x={cabezaMichi.x + 60} y={cabezaMichi.y - 60} desde={0} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0.7], [kilos, 0.9]])}
            expresion={segun(frame, [[0, "molesto"], [huye, "asustado"], [adios, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [huye, "panico"], [adios, "senalar"]])}
          />
          <Dibujo>
            <CintaPelea x={frente.x} y={frente.y} escala={frente.k} />
            {letrero > 0 ? <Letrero x={pecho.x} y={pecho.y} escala={pecho.k * 1.25 * letrero} lineas={["PROHIBIDO ACERCARSE", "A MAMÍFEROS", "DE MENOS DE 5 KG"]} /> : null}
          </Dibujo>
        </Capa>
        <Noche opacidad={1.2} />
      </Escenario>
      <CartelDia cambios={[[0, "365"]]} hasta={adios} />
      <TarjetaDato valor="5 kg" texto="o menos: no te acerques" desde={kilos} dur={adios - kilos} color="#E94B4B" />
      <Onomatopeya texto="¡AAAH!" x={330} y={1030} desde={huye} dur={adios - huye} tam={140} color="#FFD93D" rot={-8} />
      <Cierre desde={cierre} frase="BUENAS NOCHES… DESDE LEJOS" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={prohibido} volumen={0.6} />
      <Sfx nombre="whoosh" desde={kilos - 10} volumen={0.4} />
      <Sfx nombre="boing" desde={huye} volumen={0.6} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  "segundo-1": EscSegundo1,
  "segundo-3": EscSegundo3,
  "minuto-1-5": EscMinuto15,
  "hora-1": EscHora1,
  "dia-1-7": EscDia17,
  "dia-15": EscDia15,
  "dia-30": EscDia30,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
