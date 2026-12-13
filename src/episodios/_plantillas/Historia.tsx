import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Actor, segun } from "../../componentes/escena/Actor";
import { plano } from "../../componentes/escena/camara";
import { Capa } from "../../componentes/escena/Escena";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../../componentes/episodio/Episodio";
import { leerEpisodio } from "../../componentes/episodio/datos";
import { PantallaBit, TextoTerminal } from "../../componentes/PantallaBit";
import { Sfx } from "../../componentes/Sfx";
import { Recapitulacion } from "../../componentes/texto/Cierres";
import { Votacion } from "../../componentes/texto/Textos";
import { Destello, LineasAccion, Onomatopeya, Signo } from "../../efectos/Efectos";
import { Escenario } from "../../fondos/Escenario";
import lineas from "./hist-000-plantilla.json";

/*
 * PLANTILLA "HISTORIA DE OPCIÓN MÚLTIPLE" — EJEMPLO DE REFERENCIA (se ve en Studio → Plantillas).
 * `npm run episodio -- nuevo historia <slug>` crea el episodio con un esqueleto; las escenas se escriben como aquí.
 *
 * Igual que la de "¿Qué pasaría si?" (tiempos desde los audios, useGuion, una escena por id), pero:
 * - Parte 2 en adelante: la primera escena recapitula con <Recapitulacion> (datos en "anterior" del .json).
 * - Termina en suspenso y en una escena "votacion" sin diálogo (mínimo 6 s) con <Votacion>.
 * - La continuidad (qué pasó, qué ganó) se anota en HISTORIA.md.
 */

const datos = leerEpisodio(lineas);
const PARTE = 2; // número de parte de esta historia

// ---------- Escenas ----------

const EscRecapitulacion: React.FC = () => {
  const g = useGuion();
  return (
    <AbsoluteFill>
      <Escenario lugar="cuarto" camara={[{ f: 0, ...plano("conjunto") }, { f: g.duracion, ...plano("medio", { x: 270, altura: 470 }) }]}>
        <Capa p={1}>
          <Actor personaje="michi" x={270} altura={470} mirar={-0.4} boca={g.boca("michi")} expresion="molesto" />
        </Capa>
      </Escenario>
      {datos.anterior ? (
        <Recapitulacion desde={0} dur={g.salida} parte={PARTE} resumen={datos.anterior.resumen} ganadora={datos.anterior.ganadora} porcentaje={datos.anterior.porcentaje} />
      ) : null}
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

const EscLlegada: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Escenario lugar="espacio" camara={[{ f: 0, x: 0, y: -470, zoom: 0.7 }, { f: g.t("03"), ...plano("medio", { x: 220, altura: 560 }), curva: "rapido" }]}>
        <Capa p={1}>
          <Actor
            personaje="tito"
            x={-180}
            altura={580}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "feliz"], [g.t("03", 20), "asustado"]])}
            movimientos={[{ tipo: "flotar", desde: 0, dur: g.duracion }]}
          />
          <Actor personaje="bit" x={220} altura={560} voltear boca={g.boca("bit")} />
        </Capa>
      </Escenario>
      <Onomatopeya texto="¡WOW!" x={300} y={500} desde={g.t("02", 4)} />
      <Sfx nombre="whoosh" desde={4} volumen={0.5} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

const EscProblema: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Escenario
        lugar="laboratorio"
        camara={[
          { f: 0, ...plano("conjunto") },
          { f: g.t("05"), ...plano("primer", { x: 220, altura: 560 }), curva: "corte" },
          { f: g.t("06"), ...plano("primer", { x: -200, altura: 580 }), curva: "corte" },
        ]}
      >
        <Capa p={1}>
          <Actor personaje="tito" x={-200} altura={580} boca={g.boca("tito")} pose={segun(frame, [[0, "senalar"], [g.t("06"), "pensar"]])} expresion={segun(frame, [[0, "sorprendido"], [g.t("06"), "picaro"]])} />
          <Actor personaje="bit" x={220} altura={560} voltear boca={g.boca("bit")} expresion="molesto" />
          <Signo x={-200} y={-640} desde={g.t("06", 10)} texto="?" />
        </Capa>
      </Escenario>
      <Sfx nombre="golpe" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

const EscSuspenso: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <PantallaBit titulo="ALERTA.EXE">
        <TextoTerminal texto="ALGO ENORME SE ACERCA..." desde={10} tam={70} />
      </PantallaBit>
      {/* A partir de la línea 08 vuelve a los personajes */}
      {frame >= g.t("08") ? (
        <AbsoluteFill>
          <Escenario lugar="laboratorio" camara={[{ f: g.t("08"), ...plano("medio", { x: -200, altura: 580 }) }]} sacudidas={[{ f: g.t("08"), fuerza: 12, dur: 20 }]}>
            <Capa p={1}>
              <Actor personaje="tito" x={-200} altura={580} boca={g.boca("tito")} expresion="asustado" pose="panico" movimientos={[{ tipo: "temblar", desde: g.t("08"), dur: 40 }]} />
              <Actor personaje="bit" x={220} altura={560} voltear boca={g.boca("bit")} expresion="picaro" />
            </Capa>
          </Escenario>
          <LineasAccion desde={g.t("08")} dur={18} />
        </AbsoluteFill>
      ) : null}
      <Sfx nombre="tension" desde={0} volumen={0.5} />
    </AbsoluteFill>
  );
};

const EscVotacion: React.FC = () => {
  return (
    <AbsoluteFill>
      <Escenario lugar="laboratorio" camara={[{ f: 0, ...plano("general") }]}>
        <Capa p={1}>
          <Actor personaje="tito" x={-200} altura={580} expresion="asustado" pose="panico" congelado={{ desde: 0 }} />
        </Capa>
      </Escenario>
      <Destello desde={0} />
      {datos.votacion ? <Votacion pregunta={datos.votacion.pregunta} opciones={datos.votacion.opciones} desde={4} /> : null}
      <Sfx nombre="voto" desde={4} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  recapitulacion: EscRecapitulacion,
  llegada: EscLlegada,
  problema: EscProblema,
  suspenso: EscSuspenso,
  votacion: EscVotacion,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
