import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { AMARILLO, contorno, FUENTE_TEXTO, FUENTE_TITULO, TINTA } from "../fuentes";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);

/**
 * Cierre de un "¿Qué pasaría si?" (SIN votación). Va encima de la última escena, después del remate.
 * Muestra la frase final grande y una invitación a comentar otra idea + seguir la cuenta.
 * Dale al menos 3 s (90 frames) antes de que termine el video.
 */
export const Cierre: React.FC<{
  desde: number;
  /** Frase final en grande (el remate o la conclusión en 2–6 palabras) */
  frase: string;
  /** Llamada a comentar */
  invitacion?: string;
}> = ({ desde, frase, invitacion = "¿QUÉ OTRO “QUÉ PASARÍA SI” QUIERES VER?" }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0) return null;
  const fondo = clamp01(t / 10);
  const titulo = pop(clamp01((t - 4) / 14));
  const sub = pop(clamp01((t - 18) / 12));
  const boton = pop(clamp01((t - 30) / 12));
  const pulso = 1 + Math.sin(t / 6) * 0.035;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(180deg, rgba(31,27,46,0) 0%, rgba(31,27,46,${0.7 * fondo}) 45%, rgba(31,27,46,${0.85 * fondo}) 100%)`,
      }}
    >
      <div style={{ width: "88%", display: "flex", flexDirection: "column", alignItems: "center", gap: 40, marginTop: 380 }}>
        <div
          style={{
            fontFamily: FUENTE_TITULO,
            fontSize: 112,
            lineHeight: 1,
            color: AMARILLO,
            textAlign: "center",
            textShadow: `0 12px 0 ${TINTA}`,
            transform: `scale(${titulo}) rotate(-3deg)`,
            ...contorno(18),
          }}
        >
          {frase}
        </div>
        <div
          style={{
            fontFamily: FUENTE_TEXTO,
            fontWeight: 900,
            fontSize: 52,
            lineHeight: 1.15,
            color: "#FFFFFF",
            textAlign: "center",
            transform: `scale(${sub})`,
            ...contorno(11),
          }}
        >
          {invitacion}
        </div>
        <div
          style={{
            fontFamily: FUENTE_TITULO,
            fontSize: 62,
            color: TINTA,
            background: "#FFFFFF",
            padding: "14px 46px 18px",
            borderRadius: 999,
            border: `7px solid ${TINTA}`,
            boxShadow: `0 10px 0 ${TINTA}`,
            transform: `scale(${boton * pulso})`,
          }}
        >
          ¡COMENTA Y SÍGUENOS!
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Inicio de una historia desde la parte 2: qué pasó y qué votaron. Va encima de la primera escena,
 * durante los primeros ~4–5 s (mientras un personaje lo cuenta en voz).
 */
export const Recapitulacion: React.FC<{
  desde: number;
  dur?: number;
  parte: number;
  /** "Tito encontró un portal en el refri" — una línea */
  resumen: string;
  /** Texto de la opción ganadora, p. ej. "B · Entrar al portal" */
  ganadora: string;
  porcentaje?: number;
}> = ({ desde, dur = 140, parte, resumen, ganadora, porcentaje }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const sale = clamp01((t - dur + 10) / 10);
  const etiqueta = pop(clamp01(t / 10));
  const caja = pop(clamp01((t - 8) / 14));
  const gano = pop(clamp01((t - 30) / 14));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center", paddingTop: 170, opacity: 1 - sale }}>
      <div
        style={{
          fontFamily: FUENTE_TITULO,
          fontSize: 70,
          color: TINTA,
          background: AMARILLO,
          padding: "10px 34px 14px",
          borderRadius: 18,
          border: `7px solid ${TINTA}`,
          boxShadow: `0 10px 0 ${TINTA}`,
          transform: `rotate(-4deg) scale(${etiqueta})`,
        }}
      >
        PARTE {parte}
      </div>
      <div
        style={{
          marginTop: 34,
          width: "86%",
          background: "rgba(255,255,255,0.95)",
          border: `7px solid ${TINTA}`,
          borderRadius: 30,
          boxShadow: `0 10px 0 ${TINTA}`,
          padding: "22px 30px",
          fontFamily: FUENTE_TEXTO,
          fontWeight: 900,
          fontSize: 46,
          lineHeight: 1.15,
          color: TINTA,
          textAlign: "center",
          transform: `scale(${caja})`,
        }}
      >
        Antes: {resumen}
      </div>
      <div
        style={{
          marginTop: 30,
          fontFamily: FUENTE_TITULO,
          fontSize: 76,
          lineHeight: 1.05,
          color: "#FFFFFF",
          textAlign: "center",
          maxWidth: "88%",
          transform: `scale(${gano}) rotate(2deg)`,
          ...contorno(14),
        }}
      >
        GANÓ: {ganadora}
        {porcentaje !== undefined ? ` (${porcentaje}%)` : ""}
      </div>
    </AbsoluteFill>
  );
};
