import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-001-agarrar-la-pala/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { contorno, FUENTE_TITULO } from "../componentes/fuentes";
import { PantallaBit, TextoTerminal } from "../componentes/PantallaBit";
import { Sfx } from "../componentes/Sfx";
import { BotonOmitir, CartelDia, Corazones, FlechaDeslizar, MonedaTachada, Noche, Sello, SolSinFiltro } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, EstrellasMareo, LineasAccion, Onomatopeya, Particulas, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import { Billete, Carro, Casa, Casco, Celular, CobijaSillon, enCuerpo, Flor, Foco, Lentes, Pala, PastoHD, PUNTOS_TITO, Sudor, Vecina } from "../objetos/Objetos";

/*
 * qps-001-agarrar-la-pala — ¿Qué pasaría si dejaras los reels y agarraras la pala?
 * Formato "Día 1, Día 2…": Bit narra en off, un calendario arriba marca cada salto de día.
 * Todos los tiempos se anclan a las líneas (g.t / g.fin); los +N frames dentro de una línea
 * salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const suave = Easing.bezier(0.4, 0, 0.6, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);
const caida = Easing.bezier(0.5, 0, 0.9, 0.6);
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);

const TITO = 580;
const MICHI = 470;
const BIT = 540;

/** Mismo paso que el movimiento "caminar" de <Actor>, para que los objetos sigan al personaje. */
const caminata = (frame: number, desde: number, dur: number, dx: number) => {
  const lin = clamp01((frame - desde) / dur);
  const pasos = Math.max(2, Math.round(Math.abs(dx) / 140));
  const dy = frame >= desde && frame < desde + dur ? -Math.abs(Math.sin(lin * Math.PI * pasos)) * 30 : 0;
  return { dx: dx * suave(lin), dy };
};

/** Temblor horizontal (como "temblar" de <Actor>) que también pueden usar los objetos. */
const temblor = (frame: number, desde: number, dur: number, fuerza: number) => {
  const t = frame - desde;
  return t < 0 || t >= dur ? 0 : Math.sin(t * 2.6) * fuerza * (1 - t / dur);
};

const manoTito = (x: number, pose: keyof typeof PUNTOS_TITO.manoDer, y = 0) => enCuerpo({ x, y, altura: TITO }, PUNTOS_TITO.manoDer[pose]);
const cabezaTito = (x: number, y = 0) => enCuerpo({ x, y, altura: TITO }, PUNTOS_TITO.cabeza);

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -170, altura: TITO };
  const michi = { x: 280, altura: MICHI };
  const salto = g.t("01", 46); // "…y agarro la pala?"
  const mano = manoTito(tito.x, "pensar");
  const q = clamp01((frame - salto) / 24);
  const risa = g.fin("01");
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("primer", tito) },
          { f: salto, ...plano("primer", tito) },
          { f: salto + 12, ...plano("medio", tito), curva: "rapido" },
          { f: risa, ...plano("primer", michi), curva: "corte" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.7}
            boca={g.boca("michi")}
            expresion={segun(frame, [[0, "neutral"], [risa, "feliz"]])}
            movimientos={[0, 8, 16, 24, 32].map((d) => ({ tipo: "rebotar" as const, desde: risa + d, dur: 8 }))}
          />
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.2}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "neutral"], [salto, "picaro"]])}
            pose={segun(frame, [[0, "pensar"], [salto, "senalar"]])}
            movimientos={[{ tipo: "saltar", desde: salto, altura: 140 }]}
          />
        </Capa>
        <Noche opacidad={1 - clamp01((frame - salto) / 8)} />
        <Capa p={1}>
          <Dibujo>
            {q < 1 ? <Celular x={mano.x + 650 * q} y={mano.y - 1100 * q + 1300 * q * q} rot={720 * q} brillo={1 - q} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      {/* El gancho tiene que estar en pantalla desde el frame 0 */}
      <Gancho pregunta="DEJARAS LOS REELS Y AGARRARAS LA PALA?" desde={0} dur={g.duracion} />
      <Onomatopeya texto="JAJAJA" x={540} y={1150} desde={risa} dur={g.duracion - risa} tam={170} color="#FF8FA3" rot={6} />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="whoosh" desde={salto} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Planteamiento: el dato ----------

const Calendario35: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  const llenos = Math.floor(clamp01((t - 8) / 30) * 35);
  const titulo = pop(clamp01(t / 10));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ fontFamily: FUENTE_TITULO, fontSize: 150, lineHeight: 1, color: "#FFD93D", transform: `scale(${titulo})`, ...contorno(12, "#0B1622") }}>
        {llenos || 35} DÍAS
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 96px)", gap: 14 }}>
        {new Array(35).fill(0).map((_, i) => (
          <div
            key={i}
            style={{
              height: 96,
              borderRadius: 14,
              border: "4px solid #7CF5FF",
              background: i < llenos ? "#FF5D73" : "rgba(124,245,255,0.08)",
              boxShadow: i < llenos ? "0 0 24px #FF5D73" : undefined,
            }}
          />
        ))}
      </div>
      <div style={{ fontFamily: FUENTE_TITULO, fontSize: 76, color: "#FFFFFF", opacity: clamp01((t - 30) / 8), ...contorno(9, "#0B1622") }}>AL AÑO, DESLIZANDO</div>
    </div>
  );
};

const EscPlanteamiento: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -250, altura: TITO };
  const bit = { x: 210, altura: BIT };
  const corte: [number, number] = [g.t("02", 92), g.fin("02")]; // "Un mes al año, deslizando."
  const enPantalla = frame >= corte[0] && frame < corte[1];
  const suelta = g.fin("02", 2);
  const mano = manoTito(tito.x, "pensar");
  const q = clamp01((frame - suelta) / 10);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto") },
          { f: g.t("02", 90), ...plano("medio", bit) },
          { f: corte[1], ...plano("medio", tito), curva: "corte" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.6}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "neutral"], [suelta, "sorprendido"]])}
            pose={segun(frame, [[0, "pensar"], [suelta, "panico"]])}
          />
          <Actor
            personaje="bit"
            {...bit}
            mirar={-0.4}
            semilla={2}
            boca={g.boca("bit")}
            movimientos={[
              { tipo: "aparecer", desde: 2 },
              { tipo: "flotar", desde: 0, dur: 30, altura: 50 },
            ]}
          />
          <Dibujo>
            <Celular x={mano.x} y={mano.y + (-30 - mano.y) * q * q} rot={95 * q} brillo={1 - q} scroll={q === 0} />
          </Dibujo>
        </Capa>
      </Escenario>
      <TarjetaDato valor="2 h 21 min" texto="al día en redes (promedio)" desde={g.t("02", 6)} dur={84} />
      {enPantalla ? (
        <PantallaBit titulo="TIEMPO.EXE">
          <Calendario35 desde={corte[0]} />
        </PantallaBit>
      ) : null}
      <Sfx nombre="ding" desde={g.t("02", 8)} volumen={0.5} />
      <Sfx nombre="glitch" desde={corte[0]} volumen={0.4} />
      <Sfx nombre="golpe" desde={suelta + 10} volumen={0.6} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 3. Día 1: el mueble camina ----------

const EscDia1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const camina = g.t("03", 36); // "sales del cuarto"
  const paso = caminata(frame, camina, 50, 220);
  const titoX = -280 + paso.dx;
  const michi = { x: 330, altura: MICHI };
  const grito = g.t("04");
  const destapa = g.fin("04", -10);
  const cae = caida(clamp01((frame - destapa) / 10));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: -100 }) },
          { f: camina, ...plano("conjunto", { x: -100 }) },
          { f: grito - 2, ...plano("medio", { x: -60, altura: TITO }) },
          { f: grito, ...plano("primer", michi), curva: "corte" },
          { f: destapa, ...plano("medio", { x: titoX, altura: TITO }), curva: "corte" },
        ]}
        sacudidas={[{ f: grito + 4, fuerza: 18, dur: 16 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.8}
            boca={g.boca("michi")}
            expresion={segun(frame, [[0, "neutral"], [camina + 20, "sorprendido"], [grito, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [grito, "panico"]])}
            movimientos={[{ tipo: "saltar", desde: grito, altura: 360, dur: 30 }]}
          />
          <Actor
            personaje="tito"
            x={titoX}
            y={paso.dy}
            altura={TITO}
            mirar={0.5}
            expresion={segun(frame, [[0, "sorprendido"], [destapa + 10, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [destapa, "panico"]])}
          />
          <Dibujo>
            <g transform={`translate(0 ${paso.dy - 50 * (1 - cae)})`}>
              <CobijaSillon x={titoX} caida={cae} />
            </g>
          </Dibujo>
          <Signo x={michi.x} y={-560} desde={grito} texto="!" />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1"]]} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={grito} volumen={0.7} />
      <Sfx nombre="whoosh" desde={destapa} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Días 2 y 3: la pala, el sol, el pasto ----------

const EscDia23: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const paso = caminata(frame, g.t("05", 4), 26, 160);
  const agarra = g.t("05", 37); // "agarras la pala"
  const desliza = g.t("05", 84); // "Tus manos de deslizar"
  const crac = g.t("05", 150); // "…daños estructurales"
  const dia3 = g.t("06");
  const sol = g.t("06", 37); // "el sol no tiene filtro"
  const pasto = g.t("07", 18);
  const tiembla = temblor(frame, crac, 50, 16);
  const titoX = -220 + paso.dx + tiembla;
  const mano = manoTito(-60, "normal");
  // La pala: clavada → en la mano (intenta "deslizarla") → se le cae con el ¡CRAC!
  const intento = frame >= desliza && frame < crac ? Math.sin((frame - desliza) / 3) * 22 : 0;
  const levanta = frame >= agarra && frame < crac ? -40 * clamp01((frame - agarra) / 10) : 0;
  const tumbo = pop(clamp01((frame - crac) / 14));
  const cabeza = cabezaTito(titoX, paso.dy);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="obra"
        camara={[
          { f: 0, x: mano.x, y: -230, zoom: 2.4 },
          { f: agarra - 4, x: mano.x - 20, y: -260, zoom: 2.2 },
          { f: agarra + 14, ...plano("medio", { x: -60, altura: TITO }), curva: "rapido" },
          { f: crac - 4, ...plano("medio", { x: -60, altura: TITO }) },
          { f: crac, ...plano("primer", { x: -60, altura: TITO }), curva: "corte" },
          { f: dia3, ...plano("conjunto", { x: -60 }), curva: "corte" },
          { f: sol, x: 0, y: -1300, zoom: 0.9, curva: "suave" },
          { f: g.t("07"), ...plano("primer", { x: -60, altura: TITO }), curva: "corte" },
          { f: pasto, x: 330, y: -50, zoom: 3.4, curva: "corte" },
        ]}
        sacudidas={[{ f: crac, fuerza: 22, dur: 18 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            x={titoX}
            y={paso.dy}
            altura={TITO}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0.4], [desliza, 0.2]])}
            expresion={segun(frame, [[0, "feliz"], [desliza, "molesto"], [crac, "asustado"], [dia3, "sorprendido"], [g.t("07"), "feliz"]])}
            pose={segun(frame, [[0, "normal"], [crac, "panico"], [g.t("07"), "senalar"]])}
          />
          <Dibujo>
            <Casco x={cabeza.x} y={cabeza.y} escala={0.97} />
            {frame < crac ? (
              <Pala x={mano.x} y={levanta + intento * 0.3} rot={intento * 0.4} tierra={frame >= agarra + 6} />
            ) : (
              <Pala x={mano.x} y={0} rot={78 * tumbo} />
            )}
            <PastoHD x={330} y={10} ancho={520} />
          </Dibujo>
          <Signo x={-60} y={-640} desde={desliza + 8} texto="?" />
          <EstrellasMareo x={-60} y={-640} desde={crac + 6} hasta={dia3} />
        </Capa>
      </Escenario>
      <Onomatopeya texto="¡CRAC!" x={540} y={820} desde={crac} dur={30} color="#FF5D73" />
      <SolSinFiltro desde={sol - 4} dur={g.t("07") - sol + 4} />
      <Destello desde={sol - 4} dur={10} color="#FFF3B0" />
      <CartelDia cambios={[[0, "2"], [dia3, "3"]]} />
      <Particulas tipo="chispas" desde={pasto} hasta={g.duracion} cantidad={40} />
      <Onomatopeya texto="4K" x={720} y={560} desde={pasto + 2} dur={g.duracion - pasto} tam={230} color="#7CF5FF" rot={6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="golpe" desde={crac} volumen={0.8} />
      <Sfx nombre="mareo" desde={crac + 8} volumen={0.4} />
      <Sfx nombre="whoosh" desde={dia3 + 4} volumen={0.5} />
      <Sfx nombre="ding" desde={pasto} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. Días 5 y 7: la jornada y el primer sueldo ----------

const EscDia57: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const omitir = g.t("09");
  const toque = g.fin("09", 2);
  const dia7 = g.t("10");
  const sueldo = g.t("10", 40); // "primer sueldo"
  const moneda = g.t("10", 84); // "No es moneda de videojuego"
  const luz = g.t("10", 160); // "…y sí paga la luz"
  const enObra = frame < dia7;

  // Obra: Tito cava sin parar hasta que busca el botón de omitir
  const tito = { x: -60, altura: TITO };
  const cavando = frame < omitir;
  const ciclo = cavando ? Math.sin(frame * 0.35) : 0;
  const bob = cavando ? -Math.abs(Math.sin(frame * 0.175)) * 12 : 0;
  const manoCava = manoTito(tito.x, "normal", bob);
  const cabeza = cabezaTito(tito.x, bob);
  const polvos = [];
  for (let f = 6; f < omitir; f += 18) polvos.push(f);

  // Cuarto: el foco se prende
  const titoCasa = { x: -230, altura: TITO };
  const manoBillete = manoTito(titoCasa.x, "senalar");
  const encendido = clamp01((frame - luz) / 4);
  return (
    <AbsoluteFill>
      {enObra ? (
        <Escenario
          lugar="obra"
          camara={[
            { f: 0, ...plano("conjunto", { x: -60 }) },
            { f: g.t("08", 36), ...plano("medio", tito) },
            { f: omitir, ...plano("medio", { x: 60, altura: TITO }), curva: "rapido" },
          ]}
        >
          <Capa p={1}>
            <Actor
              personaje="tito"
              {...tito}
              y={bob}
              boca={g.boca("tito")}
              mirar={segun(frame, [[0, 0.3], [omitir, 0.9]])}
              expresion={segun(frame, [[0, "molesto"], [toque + 4, "sorprendido"]])}
              pose={segun(frame, [[0, "normal"], [omitir, "senalar"]])}
            />
            <Dibujo>
              <Casco x={cabeza.x} y={cabeza.y} escala={0.97} />
              {cavando ? (
                <Pala x={manoCava.x} y={manoCava.y} pivote={-manoCava.y} rot={-12 + ciclo * 18} tierra={ciclo > 0.2} />
              ) : (
                <Pala x={tito.x - 68} y={0} rot={-4} />
              )}
              <Sudor x={cabeza.x} y={cabeza.y + 20} desde={0} hasta={omitir} />
            </Dibujo>
            {polvos.map((f) => (
              <Polvo key={f} x={manoCava.x + 40} desde={f} ancho={0.4} />
            ))}
            <Signo x={tito.x} y={-650} desde={toque + 4} texto="?" />
          </Capa>
        </Escenario>
      ) : (
        <Escenario
          lugar="cuarto"
          camara={[
            { f: dia7, ...plano("conjunto", { x: -40 }) },
            { f: luz - 6, ...plano("medio", { x: -60, altura: TITO }) },
            { f: luz + 10, ...plano("general", { x: -20 }), curva: "rebote" },
          ]}
        >
          <Capa p={1}>
            <Actor
              personaje="tito"
              {...titoCasa}
              mirar={0.6}
              expresion={segun(frame, [[0, "feliz"], [moneda, "sorprendido"], [luz, "feliz"]])}
              pose="senalar"
              movimientos={[{ tipo: "saltar", desde: luz + 4, altura: 120 }]}
            />
            <Dibujo>
              <Foco x={170} y={-1000} luz={encendido} />
              {frame >= sueldo ? <Billete x={manoBillete.x} y={manoBillete.y - 20} rot={-18} escala={pop(clamp01((frame - sueldo) / 10))} /> : null}
            </Dibujo>
          </Capa>
          <Noche opacidad={1 - encendido} />
        </Escenario>
      )}
      <CartelDia cambios={[[0, "5"]]} hasta={g.t("08", 34)} />
      <TarjetaDato valor="8 HORAS" texto="de jornada" desde={g.t("08", 36)} dur={omitir - g.t("08", 36)} color="#F28C38" />
      <BotonOmitir desde={omitir - 6} toque={toque} />
      <CartelDia cambios={[[dia7, "7"]]} />
      <MonedaTachada desde={moneda} dur={luz - moneda} x={800} y={620} />
      <Destello desde={luz} dur={10} color="#FFF3B0" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={g.t("08", 38)} volumen={0.4} />
      <Sfx nombre="whoosh" desde={toque} volumen={0.6} />
      <Sfx nombre="pop" desde={dia7 + 2} volumen={0.5} />
      <Sfx nombre="pop" desde={sueldo} volumen={0.5} />
      <Sfx nombre="ding" desde={luz} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Día 15: hijo funcional ----------

const EscDia15: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const michi = { x: 0, altura: MICHI };
  const sello1 = g.t("11", 78); // "…suscripción mensual"
  const sello2 = g.t("11", 127); // "Eres un hijo funcional"
  const orgullo = g.t("12");
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...plano("conjunto") },
          { f: orgullo - 2, ...plano("medio", michi), curva: "suave" },
          { f: orgullo, ...plano("primer", michi), curva: "corte" },
        ]}
      >
        <Capa p={0.7}>
          <Actor personaje="tito" x={-1500} altura={430} mirar={1} expresion="feliz" movimientos={[{ tipo: "caminar", desde: 0, dur: g.duracion, dx: 3000 }]} />
        </Capa>
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={segun(frame, [[0, -0.6], [sello1, 0.6], [orgullo, 0]])}
            expresion={segun(frame, [[0, "feliz"], [sello1, "picaro"], [orgullo, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [orgullo, "senalar"]])}
            movimientos={[
              { tipo: "rebotar", desde: sello2 + 4 },
              { tipo: "saltar", desde: orgullo + 4, altura: 90 },
            ]}
          />
        </Capa>
        <Capa p={1.15}>
          <Dibujo>
            <g transform="translate(0 170)">
              <Vecina x={-520} semilla={1} />
              <Vecina x={540} color="#5A6E8A" voltear semilla={3} />
            </g>
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "15"]]} />
      <Sello texto="SUSCRIPCIÓN MENSUAL" tipo="no" desde={sello1} dur={sello2 - sello1} />
      <Sello texto="HIJO FUNCIONAL" tipo="si" desde={sello2} dur={orgullo - sello2 + 6} rot={6} />
      <Particulas tipo="confeti" desde={orgullo} cantidad={40} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="golpe" desde={sello1 + 5} volumen={0.6} />
      <Sfx nombre="golpe" desde={sello2 + 5} volumen={0.6} />
      <Sfx nombre="ding" desde={orgullo} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Giro: día 30 y día 365 ----------

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const novia = g.t("13", 37); // "consigues novia"
  const corte: [number, number] = [g.t("13", 80), g.fin("13", 2)]; // "Científicamente improbable"
  const enPantalla = frame >= corte[0] && frame < corte[1];
  const oye = g.t("14");
  const dia365 = g.t("15");
  const casa = g.t("15", 70); // "casa"
  const carro = g.t("15", 90); // "carro"
  const exito = g.t("15", 117); // "y estabilidad"
  const final = frame >= dia365;
  const tito = { x: final ? -80 : 0, altura: TITO };
  const mano = manoTito(tito.x, "senalar");
  const ojos = enCuerpo(tito, PUNTOS_TITO.ojos);
  const lentes = salida(clamp01((frame - exito) / 10));
  const llega = salida(clamp01((frame - carro) / 16));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...plano("medio", tito) },
          { f: novia, ...plano("medio", tito) },
          { f: corte[0], ...plano("primer", tito), curva: "suave" },
          { f: oye, ...plano("primer", tito), rot: -4, curva: "corte" },
          { f: dia365, x: 0, y: -470, zoom: 0.72, rot: 0, curva: "corte" },
          { f: exito, x: 0, y: -470, zoom: 0.72 },
          { f: exito + 20, x: -40, y: -440, zoom: 0.8, curva: "rebote" },
        ]}
        sacudidas={[{ f: oye, fuerza: 16, dur: 14 }]}
      >
        <Capa p={1}>
          <Dibujo>
            {frame >= casa ? (
              <g transform={`translate(450 0) scale(${pop(clamp01((frame - casa) / 12))}) translate(-450 0)`}>
                <Casa x={450} escala={0.85} />
              </g>
            ) : null}
            {frame >= carro ? <Carro x={-540 - 1300 * (1 - llega)} escala={0.85} /> : null}
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "feliz"], [oye, "molesto"], [dia365, "sorprendido"], [exito, "feliz"]])}
            pose={segun(frame, [[0, "senalar"], [dia365, "normal"], [exito, "panico"]])}
            movimientos={[{ tipo: "saltar", desde: exito, altura: 160 }]}
          />
          <Dibujo>
            {!final ? <Flor x={mano.x} y={mano.y} /> : null}
            {frame >= exito ? <Lentes x={ojos.x} y={ojos.y - 260 * (1 - lentes)} escala={0.97} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      {!final ? <AbsoluteFill style={{ backgroundColor: "rgba(255, 130, 90, 0.16)", pointerEvents: "none" }} /> : null}
      <CartelDia cambios={[[0, "30"], [dia365, "365"]]} volar={exito} />
      <Corazones desde={novia} hasta={corte[0]} x={540} y={860} />
      {enPantalla ? (
        <PantallaBit titulo="AMOR.EXE">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
            <TextoTerminal texto="PROBABILIDAD DE NOVIA:" desde={corte[0]} porFrame={1.6} tam={68} />
            <div
              style={{
                fontFamily: FUENTE_TITULO,
                fontSize: 260,
                color: "#FF5D73",
                transform: `scale(${pop(clamp01((frame - corte[0] - 18) / 10))})`,
                ...contorno(14, "#0B1622"),
              }}
            >
              0.3 %
            </div>
          </div>
        </PantallaBit>
      ) : null}
      <LineasAccion desde={oye} dur={18} />
      <Particulas tipo="confeti" desde={exito} />
      <LineasAccion desde={exito} dur={24} color="#FFD93D" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="glitch" desde={corte[0]} volumen={0.4} />
      <Sfx nombre="boing" desde={oye} volumen={0.7} />
      <Sfx nombre="pop" desde={casa} volumen={0.6} />
      <Sfx nombre="whoosh" desde={carro} volumen={0.6} />
      <Sfx nombre="ding" desde={exito} volumen={0.7} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 8. Remate: nada de esto pasó ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -300, altura: TITO };
  const bit = { x: 50, altura: 520 };
  const michi = { x: 330, altura: MICHI };
  const mano = manoTito(tito.x, "pensar");
  const desliza = g.t("18");
  const cierre = g.fin("18", 6);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto") },
          { f: g.t("16"), ...plano("medio", michi), curva: "corte" },
          { f: g.t("17"), ...plano("medio", bit), curva: "corte" },
          { f: g.fin("17"), ...plano("primer", bit), curva: "lineal" },
          { f: desliza, ...plano("primer", michi), curva: "corte" },
          { f: cierre, ...plano("conjunto"), curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Actor personaje="tito" {...tito} mirar={0.2} expresion="neutral" pose="pensar" />
          <Actor
            personaje="bit"
            {...bit}
            semilla={2}
            boca={g.boca("bit")}
            expresion={segun(frame, [[0, "neutral"], [g.t("17", 60), "picaro"]])}
            movimientos={[{ tipo: "flotar", desde: 0, dur: 20, altura: 40 }]}
          />
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            expresion={segun(frame, [[0, "neutral"], [g.t("16"), "picaro"]])}
            pose={segun(frame, [[0, "normal"], [desliza, "senalar"]])}
          />
        </Capa>
        <Noche opacidad={0.75} />
        <Capa p={1}>
          <Dibujo>
            <Celular x={mano.x} y={mano.y} brillo={1} />
          </Dibujo>
        </Capa>
      </Escenario>
      <FlechaDeslizar desde={desliza} dur={cierre - desliza} />
      <Cierre desde={cierre} frase="¿YA AGARRASTE LA PALA?" />
      <Sfx nombre="whoosh" desde={desliza + 4} volumen={0.6} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  planteamiento: EscPlanteamiento,
  "dia-1": EscDia1,
  "dia-2-3": EscDia23,
  "dia-5-7": EscDia57,
  "dia-15": EscDia15,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
