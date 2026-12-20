import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  getInputProps,
  getRemotionEnvironment,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { FormaBoca } from "../../personajes";
import { bocaDe, NombrePersonaje } from "../dialogo";
import { FUENTE_TEXTO, TINTA } from "../fuentes";
import { Subtitulos } from "../texto/Textos";
import { transicion } from "../transiciones";
import { leerEpisodio, REGLAS } from "./datos";
import { EscenaPlan, Plan, planificar } from "./planificar";

export type PropsEpisodio = { plan?: Plan };

/** calculateMetadata de un episodio: lee su lineas.json, mide los audios y fija la duración del video. */
export const metadataEpisodio =
  (json: unknown): CalculateMetadataFunction<PropsEpisodio> =>
  async ({ props }) => {
    const plan = await planificar(leerEpisodio(json));
    return { props: { ...props, plan }, durationInFrames: plan.duracion };
  };

// ---------- Contexto de escena ----------

type ValorGuion = { escena: EscenaPlan; plan: Plan };
const ContextoGuion = createContext<ValorGuion | null>(null);

/**
 * Dentro de una escena de episodio: tiempos de las líneas y bocas.
 *   const g = useGuion();
 *   g.t("03")          → frame (local) en que empieza la línea 03
 *   g.fin("03", 10)    → 10 frames después de que termina la 03
 *   g.boca("michi")    → forma de boca de Michi ahora mismo
 *   g.habla("bit")     → ¿Bit está hablando ahora?
 */
export const useGuion = () => {
  const v = useContext(ContextoGuion);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!v) throw new Error("useGuion() solo funciona dentro de una escena de <Episodio>.");
  const { escena, plan } = v;
  const linea = (id: string) => {
    const l = escena.lineas[id];
    if (!l) throw new Error(`La escena "${escena.id}" no tiene la línea "${id}". Tiene: ${Object.keys(escena.lineas).join(", ") || "ninguna"}`);
    return l;
  };
  return {
    id: escena.id,
    duracion: escena.duracion,
    /** Frames de la transición de entrada (antes de eso la escena todavía se está mezclando con la anterior) */
    entrada: escena.entrada,
    /** Frame local en que empieza la transición de salida */
    salida: escena.duracion - escena.salida,
    t: (id: string, mas = 0) => linea(id).desde + mas,
    fin: (id: string, mas = 0) => linea(id).hasta + mas,
    boca: (p: NombrePersonaje): FormaBoca => bocaDe(plan.lineas, p, frame + escena.inicio, fps),
    habla: (p: NombrePersonaje) =>
      plan.lineas.some((l) => l.personaje === p && frame + escena.inicio >= l.desde && frame + escena.inicio < l.desde + l.duracion),
  };
};

// ---------- Episodio ----------

/** Lo que se ve mientras una escena todavía no tiene código: su id y su diálogo. */
const EscenaPendiente: React.FC<{ escena: EscenaPlan }> = ({ escena }) => (
  <AbsoluteFill style={{ background: "#2B2640", padding: 70, gap: 30, fontFamily: FUENTE_TEXTO, color: "#FFFFFF" }}>
    <div style={{ fontSize: 64, fontWeight: 900, color: "#FFD93D" }}>Escena pendiente: {escena.id}</div>
    <div style={{ fontSize: 34, opacity: 0.8 }}>Fondo: {escena.datos.fondo ?? "—"}</div>
    {escena.datos.lineas.map((l) => (
      <div key={l.id} style={{ fontSize: 40, fontWeight: 800 }}>
        {l.id} {l.personaje.toUpperCase()}: {l.texto}
      </div>
    ))}
  </AbsoluteFill>
);

/** Aviso solo en Studio (nunca sale en el render): duración fuera de rango o voces faltantes. */
const AvisoStudio: React.FC<{ plan: Plan }> = ({ plan }) => {
  const env = getRemotionEnvironment();
  if (!env.isStudio || env.isRendering) return null;
  const seg = plan.duracion / REGLAS.fps;
  const fuera = seg < REGLAS.duracionMinima || seg > REGLAS.duracionMaxima;
  if (!fuera && plan.faltan.length === 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 20,
        left: 20,
        right: 20,
        padding: "14px 22px",
        borderRadius: 16,
        background: fuera ? "#E54B4B" : "#F2A93B",
        color: "#FFFFFF",
        fontFamily: FUENTE_TEXTO,
        fontWeight: 900,
        fontSize: 30,
        border: `4px solid ${TINTA}`,
        zIndex: 100,
      }}
    >
      {fuera ? `Dura ${seg.toFixed(1)} s — debe estar entre ${REGLAS.duracionMinima} y ${REGLAS.duracionMaxima} s. ` : `Dura ${seg.toFixed(1)} s. `}
      {plan.faltan.length ? `Faltan ${plan.faltan.length} voces (tiempos estimados): npm run episodio -- voces ${plan.episodio.id}` : ""}
    </div>
  );
};

/**
 * Arma el episodio completo: escenas en TransitionSeries con sus transiciones, voces,
 * subtítulos y avisos. `escenas` asocia cada id de lineas.json con su componente.
 */
export const Episodio: React.FC<{
  plan: Plan;
  escenas: Record<string, React.FC>;
  /** Extras encima de todo (p. ej. música de fondo) */
  children?: React.ReactNode;
}> = ({ plan, escenas, children }) => {
  const { width, height } = useVideoConfig();
  const elementos: React.ReactNode[] = [];
  plan.escenas.forEach((e, i) => {
    const Comp = escenas[e.id];
    elementos.push(
      <TransitionSeries.Sequence key={`s-${e.id}`} name={e.id} durationInFrames={e.duracion}>
        <ContextoGuion.Provider value={{ escena: e, plan }}>{Comp ? <Comp /> : <EscenaPendiente escena={e} />}</ContextoGuion.Provider>
      </TransitionSeries.Sequence>,
    );
    if (e.salida > 0 && e.datos.transicion && i < plan.escenas.length - 1) {
      elementos.push(
        <TransitionSeries.Transition key={`t-${e.id}`} {...transicion(e.datos.transicion, { ancho: width, alto: height })} />,
      );
    }
  });

  const miniatura = Boolean((getInputProps() as { miniatura?: boolean }).miniatura);
  const abajo = plan.escenas
    .filter((e) => e.datos.subtitulosAbajo)
    .map((e) => [e.inicio, e.inicio + e.duracion] as [number, number]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <TransitionSeries>{elementos}</TransitionSeries>
      {plan.lineas
        .filter((l) => !l.estimada)
        .map((l) => (
          <Sequence key={l.id} from={l.desde} durationInFrames={l.duracion} name={`voz ${l.id} ${l.personaje}`} layout="none">
            <Audio src={staticFile(l.audio)} />
          </Sequence>
        ))}
      {/* `npm run miniatura` renderiza con { miniatura: true }: la portada va sin subtítulos */}
      {miniatura ? null : <Subtitulos lineas={plan.lineas} abajo={abajo} />}
      {children}
      <AvisoStudio plan={plan} />
    </AbsoluteFill>
  );
};
