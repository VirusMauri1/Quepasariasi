import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Actor, segun } from "../../componentes/escena/Actor";
import { plano } from "../../componentes/escena/camara";
import { Capa } from "../../componentes/escena/Escena";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../../componentes/episodio/Episodio";
import { GraficaBarras, PantallaBit } from "../../componentes/PantallaBit";
import { Sfx } from "../../componentes/Sfx";
import { Cierre } from "../../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../../componentes/texto/Textos";
import { EstrellasMareo, Explosion, LineasAccion, Onomatopeya, Particulas, Polvo, Signo } from "../../efectos/Efectos";
import { Escenario } from "../../fondos/Escenario";
import lineas from "./qps-000-plantilla.json";

/*
 * PLANTILLA "¿QUÉ PASARÍA SI?" — EJEMPLO DE REFERENCIA (se ve en Studio → Plantillas).
 * `npm run episodio -- nuevo qps <slug>` crea el episodio con un esqueleto; las escenas se escriben como aquí.
 *
 * Cómo funciona:
 * - El diálogo vive en el .json (episodios/que-pasaria-si/<id>/lineas.json). Las duraciones NO se escriben a mano:
 *   salen de los audios. Al regenerar una voz, todo se reacomoda solo.
 * - Cada escena del .json tiene aquí un componente con el MISMO id (ver ESCENAS al final). Una escena sin
 *   componente se ve como tarjeta "Escena pendiente", así se puede previsualizar el ritmo antes de animar.
 * - Dentro de una escena, todo tiempo se ancla a las líneas con useGuion():
 *     g.t("05")         frame en que empieza la línea 05      g.fin("05", 8)  8 frames después de que termina
 *     g.boca("bit")     boca sincronizada                      g.salida        frame en que empieza la transición de salida
 *   Así nada se descuadra cuando cambia la voz.
 * - Ritmo: algo cambia en pantalla cada 2–3 s (cámara, expresión, efecto, texto).
 * - Final: remate + <Cierre>. Este formato NO lleva votación.
 */

// ---------- Escenas ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -200, altura: 580 };
  const michi = { x: 270, altura: 470 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("primer", tito) },
          { f: g.t("01", 20), ...plano("medio", tito) },
          { f: g.t("02"), ...plano("primer", michi), curva: "corte" },
          { f: g.salida - 6, ...plano("conjunto") },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.6}
            boca={g.boca("michi")}
            expresion={segun(frame, [[0, "neutral"], [g.t("02"), "molesto"]])}
          />
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "feliz"], [g.t("01", 25), "picaro"]])}
            pose={segun(frame, [[0, "senalar"], [g.t("02"), "pensar"]])}
            movimientos={[{ tipo: "saltar", desde: 2, altura: 120 }]}
          />
          <Signo x={michi.x} y={-470} desde={g.t("02")} texto="…" />
        </Capa>
      </Escenario>
      {/* El gancho tiene que estar en pantalla desde el frame 0: es lo que detiene el scroll */}
      <Gancho pregunta="LA LUNA DESAPARECIERA?" desde={0} dur={g.fin("01", 10)} />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

const EscPlanteamiento: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const bit = { x: 0, altura: 560 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="laboratorio"
        camara={[
          { f: 0, ...plano("conjunto") },
          { f: g.t("03", 30), ...plano("medio", bit) },
          { f: g.t("04"), ...plano("general"), curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          <Actor personaje="bit" {...bit} boca={g.boca("bit")} expresion={segun(frame, [[0, "neutral"], [g.t("04"), "sorprendido"]])} />
          <Actor
            personaje="tito"
            x={-330}
            altura={580}
            boca={g.boca("tito")}
            expresion="sorprendido"
            pose="panico"
            movimientos={[{ tipo: "entrar", desde: g.t("04", -12), dur: 14, dx: -700 }]}
            entre={[g.t("04", -12), g.duracion]}
          />
          <Polvo x={-330} desde={g.t("04", 2)} ancho={0.6} />
        </Capa>
      </Escenario>
      <TarjetaDato valor="73 000 000 000 000 000 000" texto="toneladas pesa la Luna" desde={g.t("03", 30)} dur={75} />
      <LineasAccion desde={g.t("04")} dur={20} />
      <Sfx nombre="ding" desde={g.t("03", 30)} volumen={0.6} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

const EscConsecuencia1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  // PantallaBit ocupa toda la pantalla: se muestra como "corte" entre dos planos de la playa
  const pantalla = [g.t("05", 25), g.t("06")];
  const enPantalla = frame >= pantalla[0] && frame < pantalla[1];
  return (
    <AbsoluteFill>
      <Escenario lugar="playa" camara={[{ f: 0, ...plano("general") }, { f: g.duracion, ...plano("conjunto", { x: 150 }) }]}>
        <Capa p={1}>
          <Actor personaje="michi" x={260} altura={470} mirar={-0.5} boca={g.boca("michi")} expresion="molesto" />
        </Capa>
      </Escenario>
      {/* subtitulosAbajo: true en el .json → los subtítulos bajan para no tapar la gráfica */}
      {enPantalla ? (
        <PantallaBit titulo="MAREAS.EXE">
          <GraficaBarras
            unidad="%"
            datos={[
              { etiqueta: "HOY", valor: 100 },
              { etiqueta: "SIN LUNA", valor: 33, color: "#FF5D73" },
            ]}
            desde={pantalla[0] + 8}
          />
        </PantallaBit>
      ) : null}
      <Sfx nombre="glitch" desde={pantalla[0]} volumen={0.4} />
      <Onomatopeya texto="¿¡CHARCOS!?" x={540} y={1250} desde={g.t("06", 18)} />
      <Sfx nombre="whoosh" desde={g.salida} volumen={0.5} />
    </AbsoluteFill>
  );
};

const EscConsecuencia2: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Escenario lugar="ciudad" camara={[{ f: 0, ...plano("conjunto") }, { f: g.t("08"), ...plano("medio", { x: -200, altura: 580 }), curva: "rapido" }]}>
        <Capa p={1}>
          <Actor personaje="bit" x={230} altura={560} voltear boca={g.boca("bit")} />
          <Actor
            personaje="tito"
            x={-200}
            altura={580}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "asustado"], [g.t("08"), "picaro"]])}
            pose={segun(frame, [[0, "panico"], [g.t("08"), "senalar"]])}
            movimientos={[{ tipo: "temblar", desde: 0, dur: g.t("08") }]}
          />
        </Capa>
      </Escenario>
      <Sfx nombre="golpe" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const michi = { x: 0, altura: 470 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="espacio"
        camara={[
          { f: 0, x: 0, y: -470, zoom: 0.7, rot: 0 },
          { f: g.t("09", 40), x: 0, y: -470, zoom: 0.9, rot: -8 },
          { f: g.t("10"), ...plano("primer", michi), rot: 0, curva: "corte" },
        ]}
        sacudidas={[{ f: g.t("10", 6), fuerza: 16, dur: 14 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            expresion={segun(frame, [[0, "asustado"], [g.t("10"), "molesto"]])}
            pose="panico"
            movimientos={[{ tipo: "flotar", desde: 0, dur: g.duracion }]}
          />
          <EstrellasMareo x={0} y={-500} desde={g.t("09", 40)} hasta={g.t("10")} />
          <Explosion x={0} y={-300} desde={g.t("10", 4)} tam={0.8} />
        </Capa>
      </Escenario>
      <Particulas tipo="nieve" desde={g.t("10")} />
      <Sfx nombre="mareo" desde={g.t("09", 40)} volumen={0.5} />
      <Sfx nombre="boom" desde={g.t("10", 4)} volumen={0.6} />
    </AbsoluteFill>
  );
};

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Escenario lugar="cuarto" camara={[{ f: 0, ...plano("conjunto") }, { f: g.fin("12"), ...plano("general"), curva: "suave" }]}>
        <Capa p={1}>
          <Actor personaje="tito" x={-200} altura={580} boca={g.boca("tito")} expresion="feliz" pose={segun(frame, [[0, "senalar"], [g.fin("11"), "normal"]])} />
          <Actor personaje="michi" x={270} altura={470} mirar={-0.7} boca={g.boca("michi")} expresion="picaro" />
        </Capa>
      </Escenario>
      <Cierre desde={g.fin("12", 6)} frase="LA LUNA SE QUEDA" />
      <Sfx nombre="ding" desde={g.fin("12", 6)} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  planteamiento: EscPlanteamiento,
  "consecuencia-1": EscConsecuencia1,
  "consecuencia-2": EscConsecuencia2,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
