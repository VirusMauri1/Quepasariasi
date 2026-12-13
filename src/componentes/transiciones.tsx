import React from "react";
import { AbsoluteFill } from "remotion";
import { linearTiming, springTiming, TransitionPresentation, TransitionPresentationComponentProps, TransitionTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { iris } from "@remotion/transitions/iris";
import { pushCut } from "@remotion/transitions/push-cut";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import reglas from "./episodio/reglas.json";
import { AMARILLO, TINTA } from "./fuentes";

// ---------- Barrido de franjas (transición propia del canal) ----------

type PropsBarrido = { colores: string[] };

/**
 * Franjas diagonales que cruzan la pantalla. El cambio de escena ocurre mientras las franjas
 * cubren TODO el cuadro, así que nunca se ve un hueco ni un borde.
 */
const Barrido: React.FC<TransitionPresentationComponentProps<PropsBarrido>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  if (presentationDirection === "exiting") return <AbsoluteFill>{children}</AbsoluteFill>;
  const n = passedProps.colores.length;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: p >= 0.5 ? 1 : 0 }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {passedProps.colores.map((c, i) => {
          // Cada franja entra un poco después que la anterior; a p = 0.5 todas tapan la pantalla.
          // Ancho 260 %: a p = 0.5 la franja central va de -80 % a 180 % (cubre aunque esté inclinada).
          const desfase = (i - (n - 1) / 2) * 0.06;
          const x = -340 + (p + desfase) * 520;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top: "-50%",
                bottom: "-50%",
                left: `${x}%`,
                width: "260%",
                background: c,
                transform: "skewX(-18deg)",
                borderLeft: `14px solid ${TINTA}`,
                borderRight: `14px solid ${TINTA}`,
                zIndex: n - Math.abs(i - (n - 1) / 2),
              }}
            />
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const barrido = (colores: string[] = [AMARILLO, "#FF5D73", "#4FC3F7"]): TransitionPresentation<PropsBarrido> => ({
  component: Barrido,
  props: { colores },
});

// ---------- Glitch (para entrar/salir de la pantalla de Bit) ----------

const Glitch: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const tic = Math.floor(p * 16);
  const sacude = Math.sin(tic * 12.9898) * 43758.5453;
  const ruido = sacude - Math.floor(sacude);
  if (presentationDirection === "exiting") {
    return (
      <AbsoluteFill
        style={{
          transform: `translateX(${(ruido - 0.5) * 80 * p}px) skewX(${(ruido - 0.5) * 10 * p}deg)`,
          filter: `hue-rotate(${p * 120}deg) contrast(${1 + p})`,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }
  const visible = p > 0.62 || (p > 0.3 && tic % 2 === 0);
  return (
    <AbsoluteFill style={{ opacity: visible ? 1 : 0 }}>
      <AbsoluteFill style={{ transform: `translateX(${(ruido - 0.5) * 60 * (1 - p)}px)` }}>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: (1 - p) * 0.8,
          backgroundImage: "repeating-linear-gradient(0deg, rgba(124,245,255,0.5) 0px, rgba(124,245,255,0.5) 3px, transparent 3px, transparent 14px)",
          backgroundPosition: `0 ${ruido * 40}px`,
        }}
      />
    </AbsoluteFill>
  );
};

const glitch = (): TransitionPresentation<Record<string, never>> => ({ component: Glitch, props: {} });

// ---------- Catálogo ----------

export type NombreTransicion = "barrido" | "fundido" | "deslizar" | "empujon" | "iris" | "cortina" | "glitch";

/**
 * Devuelve { presentation, timing } listo para <TransitionSeries.Transition {...transicion("barrido")} />.
 * `ancho` y `alto` solo hacen falta para "iris".
 */
export const transicion = (
  nombre: NombreTransicion,
  { dur, ancho = 1080, alto = 1920 }: { dur?: number; ancho?: number; alto?: number } = {},
): { presentation: TransitionPresentation<Record<string, unknown>>; timing: TransitionTiming } => {
  // Duraciones por defecto en src/componentes/episodio/reglas.json (las usa también scripts/episodio.mjs)
  const d0 = dur ?? reglas.transiciones[nombre];
  const lineal = () => linearTiming({ durationInFrames: d0 });
  const elastico = () => springTiming({ durationInFrames: d0, config: { damping: 200 } });
  const como = <T extends Record<string, unknown>>(p: TransitionPresentation<T>) => p as unknown as TransitionPresentation<Record<string, unknown>>;
  switch (nombre) {
    case "barrido":
      return { presentation: como(barrido()), timing: lineal() };
    case "fundido":
      return { presentation: como(fade()), timing: lineal() };
    case "deslizar":
      return { presentation: como(slide({ direction: "from-right" })), timing: elastico() };
    case "empujon":
      return { presentation: como(pushCut({ flashColor: "#FFFFFF", flashOpacity: 0.7 })), timing: lineal() };
    case "iris":
      return { presentation: como(iris({ width: ancho, height: alto })), timing: lineal() };
    case "cortina":
      return { presentation: como(wipe({ direction: "from-left" })), timing: lineal() };
    case "glitch":
    default:
      return { presentation: como(glitch()), timing: lineal() };
  }
};
