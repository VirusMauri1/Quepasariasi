import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa } from "../componentes/escena/Escena";
import { bocaDe, DatosRhubarb, LineaCargada, NombrePersonaje } from "../componentes/dialogo";
import { GraficaBarras, PantallaBit, TextoTerminal } from "../componentes/PantallaBit";
import { Sfx } from "../componentes/Sfx";
import { Gancho, Subtitulos, Votacion } from "../componentes/texto/Textos";
import { transicion } from "../componentes/transiciones";
import { Destello, EstrellasMareo, Explosion, LineasAccion, Onomatopeya, Particulas, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";

/*
 * Escena demo del kit visual (~36 s). Muestra todo junto: 5 fondos con cámara, acciones de personajes,
 * efectos, textos, pantalla de Bit, transiciones, voces de prueba con boca sincronizada y efectos de sonido.
 * Sirve de ejemplo para armar episodios reales.
 */

// Duración de cada escena y de las transiciones entre ellas (frames a 30 fps).
const ESC = { cuarto: 280, lab: 170, pantalla: 250, ciudad: 275, espacio: 210 };
const TR = { a: 22, b: 14, c: 20, d: 22 };
// Dónde empieza cada escena en el tiempo total (las transiciones se solapan).
const INICIO = {
  cuarto: 0,
  lab: ESC.cuarto - TR.a,
  pantalla: ESC.cuarto - TR.a + ESC.lab - TR.b,
  ciudad: ESC.cuarto - TR.a + ESC.lab - TR.b + ESC.pantalla - TR.c,
  espacio: ESC.cuarto - TR.a + ESC.lab - TR.b + ESC.pantalla - TR.c + ESC.ciudad - TR.d,
};
export const DURACION_DEMO = INICIO.espacio + ESC.espacio;

const VOCES: { personaje: NombrePersonaje; audio: string; texto: string; desde: number }[] = [
  {
    personaje: "tito",
    audio: "voces/_pruebas/tito-will.mp3",
    texto: "Ok, pero… ¿y si la Luna desapareciera mañana? No pasa nada… ¿verdad? ¡Eso suena a un plan perfecto!",
    desde: INICIO.cuarto + 30,
  },
  {
    personaje: "bit",
    audio: "voces/_pruebas/bit-daniel.mp3",
    texto: "Técnicamente… calculando… sí, es tan mala idea como suena. Dato curioso: sin la Luna, las mareas serían como un tercio de lo que son hoy.",
    desde: INICIO.lab + 15,
  },
  {
    personaje: "michi",
    audio: "voces/_pruebas/michi-laura.mp3",
    texto: "¡¿Por qué siempre yo?! ¡Exijo hablar con el gerente del universo!",
    desde: INICIO.ciudad + 135,
  },
];

export type PropsDemo = { lineas?: LineaCargada[] };

export const metadataDemo: CalculateMetadataFunction<PropsDemo> = async ({ props }) => {
  const lineas = await Promise.all(
    VOCES.map(async (v) => {
      const datos = (await (await fetch(staticFile(v.audio.replace(/\.mp3$/, ".json")))).json()) as DatosRhubarb;
      return { ...v, duracion: Math.ceil(datos.metadata.duration * 30), cues: datos.mouthCues } satisfies LineaCargada;
    }),
  );
  return { props: { ...props, lineas }, durationInFrames: DURACION_DEMO };
};

// ---------- Escenas ----------

type PropsEsc = { lineas: LineaCargada[] };
const useBoca = (lineas: LineaCargada[], inicio: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (p: NombrePersonaje) => bocaDe(lineas, p, frame + inicio, fps);
};

const EscenaCuarto: React.FC<PropsEsc> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const boca = useBoca(lineas, INICIO.cuarto);
  const tito = { x: vertical ? -200 : -330, altura: 580 };
  const michi = { x: vertical ? 270 : 380, altura: 470 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("general", { vertical }) },
          { f: 45, ...plano("medio", { ...tito, vertical }) },
          { f: 150, ...plano("primer", { ...michi, vertical }), curva: "corte" },
          { f: 190, ...plano("medio", { ...tito, vertical }), curva: "corte" },
          { f: 202, ...plano("primer", { ...tito, vertical }), curva: "rapido" },
          { f: 262, ...plano("conjunto", { vertical }) },
        ]}
        sacudidas={[{ f: 226, fuerza: 14, dur: 12 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            semilla={4}
            mirar={-0.7}
            boca={boca("michi")}
            expresion={segun(frame, [[0, "neutral"], [150, "sorprendido"], [205, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [205, "panico"]])}
            movimientos={[{ tipo: "temblar", desde: 205, dur: 30 }]}
          />
          <Actor
            personaje="tito"
            {...tito}
            semilla={0}
            boca={boca("tito")}
            expresion={segun(frame, [[0, "feliz"], [30, "sorprendido"], [130, "picaro"], [190, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [45, "pensar"], [130, "normal"], [200, "senalar"]])}
            movimientos={[
              { tipo: "entrar", desde: 8, dur: 28, dx: -900 },
              { tipo: "saltar", desde: 200, altura: 200 },
            ]}
          />
          <Polvo x={tito.x} desde={36} ancho={0.7} />
          <Signo x={michi.x} y={-470} desde={152} texto="?" />
          <Signo x={tito.x} y={-640} desde={204} texto="!" />
        </Capa>
      </Escenario>
      <LineasAccion desde={200} dur={26} />
      <Gancho pregunta="LA LUNA DESAPARECIERA?" desde={4} dur={120} />
      <Sfx nombre="pop" desde={6} />
      <Sfx nombre="whoosh" desde={10} volumen={0.5} />
      <Sfx nombre="pop" desde={152} volumen={0.6} />
      <Sfx nombre="ding" desde={198} volumen={0.6} />
      <Sfx nombre="boing" desde={202} volumen={0.6} />
      <Sfx nombre="barrido" desde={ESC.cuarto - TR.a} volumen={0.7} />
    </AbsoluteFill>
  );
};

const EscenaLab: React.FC<PropsEsc> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const boca = useBoca(lineas, INICIO.lab);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="laboratorio"
        camara={[
          { f: 0, ...plano("medio", { x: 0, altura: 600, vertical }) },
          { f: 120, x: 0, y: -390, zoom: vertical ? 1.7 : 1.9 },
          { f: 166, x: 0, y: -405, zoom: 5.5, curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="bit"
            x={0}
            altura={600}
            semilla={2}
            boca={boca("bit")}
            expresion={segun(frame, [[0, "neutral"], [70, "picaro"], [125, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [60, "pensar"], [118, "senalar"]])}
            movimientos={[{ tipo: "aparecer", desde: 4 }]}
          />
        </Capa>
      </Escenario>
      <Sfx nombre="pop" desde={4} />
      <Sfx nombre="glitch" desde={ESC.lab - TR.b - 2} />
    </AbsoluteFill>
  );
};

const EscenaPantalla: React.FC = () => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  return (
    <AbsoluteFill>
      <PantallaBit titulo="MAREAS.EXE">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: vertical ? 60 : 16 }}>
          <TextoTerminal texto="DATO CURIOSO: SIN LA LUNA..." desde={10} tam={vertical ? 70 : 58} />
          <GraficaBarras
            desde={40}
            unidad="%"
            datos={[
              { etiqueta: "HOY", valor: 100 },
              { etiqueta: "SIN LUNA", valor: 33, color: "#FF5D73" },
            ]}
          />
        </div>
      </PantallaBit>
      <Sfx nombre="ding" desde={70} volumen={0.6} />
    </AbsoluteFill>
  );
};

const EscenaCiudad: React.FC<PropsEsc> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const boca = useBoca(lineas, INICIO.ciudad);
  const tito = { x: vertical ? -260 : -420, altura: 560 };
  const michi = { x: vertical ? 170 : 200, altura: 480 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...plano("conjunto", { vertical }) },
          { f: 48, ...plano("conjunto", { vertical }) },
          { f: 72, x: michi.x - 250, y: -1100, zoom: 0.75, curva: "rapido" },
          { f: 104, ...plano("conjunto", { vertical }), curva: "corte" },
          { f: 128, ...plano("medio", { ...michi, vertical }), curva: "rapido" },
          { f: 250, ...plano("primer", { ...michi, vertical }) },
        ]}
        sacudidas={[
          { f: 50, fuerza: 48, dur: 26 },
          { f: 125, fuerza: 20, dur: 12 },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            semilla={0}
            mirar={0.8}
            expresion={segun(frame, [[0, "neutral"], [50, "asustado"], [140, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [50, "panico"], [140, "normal"]])}
            movimientos={[{ tipo: "temblar", desde: 52, dur: 26 }]}
          />
          <Explosion x={michi.x + 90} y={-300} desde={50} tam={1.15} />
          <Actor
            personaje="michi"
            {...michi}
            semilla={4}
            entre={[0, 90]}
            mirar={-0.6}
            expresion={segun(frame, [[0, "feliz"], [46, "sorprendido"], [50, "asustado"]])}
            movimientos={[
              { tipo: "entrar", desde: 0, dur: 30, dx: 900 },
              { tipo: "volar", desde: 52, dur: 32, dx: -500, dy: -1900, giros: 3 },
            ]}
          />
          <Actor
            personaje="michi"
            {...michi}
            semilla={4}
            entre={[100, 9999]}
            boca={boca("michi")}
            expresion={segun(frame, [[0, "asustado"], [200, "molesto"]])}
            pose={segun(frame, [[0, "panico"], [200, "senalar"]])}
            movimientos={[{ tipo: "caer", desde: 105, dur: 20 }]}
          />
          <Polvo x={michi.x} desde={125} />
          <EstrellasMareo x={michi.x} y={-480} desde={128} hasta={205} />
        </Capa>
      </Escenario>
      <Destello desde={50} dur={8} />
      <LineasAccion desde={52} dur={26} />
      <Onomatopeya texto="¡BOOM!" x={width / 2} y={height * (vertical ? 0.3 : 0.28)} desde={52} dur={34} tam={vertical ? 230 : 200} />
      <Sfx nombre="tension" desde={8} volumen={0.6} />
      <Sfx nombre="boom" desde={50} />
      <Sfx nombre="whoosh" desde={54} />
      <Sfx nombre="golpe" desde={125} />
      <Sfx nombre="mareo" desde={128} volumen={0.6} />
      <Sfx nombre="barrido" desde={ESC.ciudad - TR.d} volumen={0.7} />
    </AbsoluteFill>
  );
};

const EscenaEspacio: React.FC = () => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="espacio"
        camara={[
          { f: 0, ...plano("general", { vertical }) },
          { f: 36, ...plano("medio", { x: 0, altura: 520, vertical }), y: -560 },
          { f: 78, ...plano("conjunto", { vertical }), y: vertical ? -620 : -480 },
        ]}
        sacudidas={[{ f: 40, fuerza: 16, dur: 14 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            x={0}
            altura={520}
            semilla={4}
            expresion="asustado"
            pose="panico"
            movimientos={[{ tipo: "flotar", desde: 0, altura: 200 }]}
            congelado={{ desde: 40 }}
          />
        </Capa>
      </Escenario>
      <Particulas tipo="nieve" desde={40} hasta={90} cantidad={50} />
      <Onomatopeya texto="¡CRACK!" x={width / 2} y={height * 0.25} desde={40} dur={30} color="#BDEBFF" tam={vertical ? 190 : 160} rot={6} />
      <Votacion
        pregunta="¿QUÉ HACE MICHI AHORA?"
        desde={80}
        opciones={["Volver a la Tierra en cohete", "Hacerse amigo de los aliens", "Quedarse a vivir en la Luna"]}
      />
      <Sfx nombre="congelar" desde={40} />
      <Sfx nombre="voto" desde={80} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Composición ----------

export const DemoKit: React.FC<PropsDemo> = ({ lineas = [] }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Cuarto" durationInFrames={ESC.cuarto}>
          <EscenaCuarto lineas={lineas} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...transicion("barrido", { dur: TR.a })} />
        <TransitionSeries.Sequence name="Laboratorio" durationInFrames={ESC.lab}>
          <EscenaLab lineas={lineas} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...transicion("glitch", { dur: TR.b })} />
        <TransitionSeries.Sequence name="Pantalla de Bit" durationInFrames={ESC.pantalla}>
          <EscenaPantalla />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...transicion("iris", { dur: TR.c, ancho: width, alto: height })} />
        <TransitionSeries.Sequence name="Ciudad" durationInFrames={ESC.ciudad}>
          <EscenaCiudad lineas={lineas} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...transicion("barrido", { dur: TR.d })} />
        <TransitionSeries.Sequence name="Espacio" durationInFrames={ESC.espacio}>
          <EscenaEspacio />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {lineas.map((l, i) => (
        <Sequence key={i} from={l.desde} durationInFrames={l.duracion} name={`voz ${l.personaje}`} layout="none">
          <Audio src={staticFile(l.audio)} />
        </Sequence>
      ))}
      <EnPantallaSubtitulos lineas={lineas} />
    </AbsoluteFill>
  );
};

const EnPantallaSubtitulos: React.FC<{ lineas: LineaCargada[] }> = ({ lineas }) => (
  <Subtitulos lineas={lineas} abajo={[[INICIO.pantalla, INICIO.pantalla + ESC.pantalla]]} />
);
