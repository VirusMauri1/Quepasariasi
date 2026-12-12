import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame, useVideoConfig } from "remotion";
import { AMARILLO, contorno, FUENTE_TITULO, TINTA } from "../componentes/fuentes";

// Efectos de caricatura. Los que llevan x/y se ponen dentro de una <Capa> (coordenadas del mundo);
// los "de pantalla" van en <EnPantalla> o directamente encima de la escena.

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.7, 0.64, 1);

const puntasEstrella = (n: number, rExt: number, rInt: number, semilla: string) =>
  new Array(n * 2)
    .fill(0)
    .map((_, i) => {
      const ang = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = (i % 2 === 0 ? rExt * (0.82 + random(`${semilla}-${i}`) * 0.3) : rInt);
      return `${Math.cos(ang) * r},${Math.sin(ang) * r}`;
    })
    .join(" ");

/** Explosión de caricatura con humo y escombros. Dura ~36 frames. */
export const Explosion: React.FC<{ x: number; y: number; desde: number; tam?: number }> = ({ x, y, desde, tam = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t > 40) return null;
  const crece = pop(clamp01(t / 7));
  const se_va = clamp01((t - 14) / 14);
  const escala = crece * (1 - se_va * 0.4);
  const opac = 1 - se_va;
  return (
    <svg
      viewBox="-500 -500 1000 1000"
      width={1000 * tam}
      height={1000 * tam}
      style={{ position: "absolute", left: x - 500 * tam, top: y - 500 * tam, overflow: "visible" }}
    >
      {new Array(9).fill(0).map((_, i) => {
        const ang = (i / 9) * Math.PI * 2 + random(`hum-a-${i}`);
        const d = 120 + t * (9 + random(`hum-d-${i}`) * 5);
        const r = 60 + t * 3.2;
        return (
          <circle
            key={`h${i}`}
            cx={Math.cos(ang) * d}
            cy={Math.sin(ang) * d * 0.7 - t * 3}
            r={r}
            fill={i % 2 ? "#8E8A9C" : "#B3AFC0"}
            opacity={clamp01((t - 4) / 6) * (1 - clamp01((t - 18) / 20)) * 0.9}
          />
        );
      })}
      <g transform={`scale(${escala}) rotate(${t * 1.5})`} opacity={opac}>
        <polygon points={puntasEstrella(12, 420, 250, "exp1")} fill="#E8433A" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
        <polygon points={puntasEstrella(10, 310, 190, "exp2")} fill="#F7902F" />
        <polygon points={puntasEstrella(9, 210, 120, "exp3")} fill="#FFD93D" />
        <circle r={90} fill="#FFF8D6" />
      </g>
      {new Array(10).fill(0).map((_, i) => {
        const ang = (i / 10) * Math.PI * 2 + 0.3;
        const d = 80 + t * 22;
        return (
          <rect
            key={`e${i}`}
            x={Math.cos(ang) * d - 14}
            y={Math.sin(ang) * d + t * t * 0.4 - 10}
            width={28}
            height={20}
            rx={4}
            fill={i % 2 ? "#5B4B3A" : "#7A6650"}
            stroke={TINTA}
            strokeWidth={4}
            transform={`rotate(${t * 20 + i * 40} ${Math.cos(ang) * d} ${Math.sin(ang) * d + t * t * 0.4})`}
            opacity={1 - clamp01((t - 22) / 12)}
          />
        );
      })}
    </svg>
  );
};

/** Nubecitas de polvo a ras del piso (aterrizajes, frenadas, salidas corriendo). */
export const Polvo: React.FC<{ x: number; y?: number; desde: number; ancho?: number }> = ({ x, y = 0, desde, ancho = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t > 26) return null;
  return (
    <svg viewBox="-400 -200 800 300" width={800 * ancho} height={300 * ancho} style={{ position: "absolute", left: x - 400 * ancho, top: y - 200 * ancho, overflow: "visible" }}>
      {[-1, 1].flatMap((lado) =>
        [0, 1, 2].map((i) => {
          const d = 60 + i * 40 + t * (6 + i * 2);
          const r = 28 + i * 6 + t * 1.6;
          return <circle key={`${lado}${i}`} cx={lado * d} cy={-r * 0.6 - i * 6} r={r} fill="#E9E1D3" opacity={(1 - t / 26) * 0.95} />;
        }),
      )}
    </svg>
  );
};

/** Estrellitas de mareo girando sobre la cabeza. */
export const EstrellasMareo: React.FC<{ x: number; y: number; desde: number; hasta?: number }> = ({ x, y, desde, hasta = Infinity }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const t = frame - desde;
  const aparece = pop(clamp01(t / 8));
  return (
    <svg viewBox="-160 -80 320 160" width={320} height={160} style={{ position: "absolute", left: x - 160, top: y - 80, overflow: "visible" }}>
      <ellipse rx={110 * aparece} ry={26 * aparece} fill="none" stroke={TINTA} strokeWidth={3} strokeDasharray="8 10" opacity={0.4} />
      {[0, 1, 2].map((i) => {
        const ang = t / 6 + (i / 3) * Math.PI * 2;
        const px = Math.cos(ang) * 110 * aparece;
        const py = Math.sin(ang) * 26 * aparece;
        const k = 0.75 + 0.35 * (Math.sin(ang) + 1) * 0.5;
        return (
          <polygon
            key={i}
            transform={`translate(${px} ${py}) scale(${k * aparece}) rotate(${t * 8})`}
            points={puntasEstrella(5, 26, 11, "mareo")}
            fill={AMARILLO}
            stroke={TINTA}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
};

/** Signo sobre la cabeza: "!", "?", "!?", "...". */
export const Signo: React.FC<{ x: number; y: number; desde: number; dur?: number; texto?: string; color?: string }> = ({
  x,
  y,
  desde,
  dur = 36,
  texto = "!",
  color = AMARILLO,
}) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const s = pop(clamp01(t / 7)) * (1 - Easing.bezier(0.6, 0, 1, 1)(clamp01((t - dur + 6) / 6)));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${s}) rotate(${Math.sin(t / 3) * 6}deg)`,
        transformOrigin: "50% 100%",
        fontFamily: FUENTE_TITULO,
        fontSize: 170,
        lineHeight: 1,
        color,
        whiteSpace: "nowrap",
        ...contorno(16),
      }}
    >
      {texto}
      {texto.includes("!") ? (
        <svg viewBox="-100 -100 200 200" width={200} height={200} style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -100, marginTop: -120, overflow: "visible" }}>
          {[-60, -30, 30, 60].map((a) => (
            <line
              key={a}
              x1={Math.sin((a * Math.PI) / 180) * 110}
              y1={-Math.cos((a * Math.PI) / 180) * 110}
              x2={Math.sin((a * Math.PI) / 180) * 150}
              y2={-Math.cos((a * Math.PI) / 180) * 150}
              stroke={TINTA}
              strokeWidth={10}
              strokeLinecap="round"
            />
          ))}
        </svg>
      ) : null}
    </div>
  );
};

/** Onomatopeya gigante ("¡BOOM!", "¡ZAS!"). Se pone en pantalla (x, y en px) o en el mundo. */
export const Onomatopeya: React.FC<{
  texto: string;
  x: number;
  y: number;
  desde: number;
  dur?: number;
  color?: string;
  tam?: number;
  rot?: number;
}> = ({ texto, x, y, desde, dur = 32, color = AMARILLO, tam = 200, rot = -8 }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const entra = pop(clamp01(t / 8));
  const sale = clamp01((t - dur + 7) / 7);
  const temblor = t < 12 ? Math.sin(t * 3) * (12 - t) * 0.8 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x + temblor,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${entra * (1 + sale * 0.4)})`,
        opacity: 1 - sale,
        fontFamily: FUENTE_TITULO,
        fontSize: tam,
        lineHeight: 1,
        color,
        whiteSpace: "nowrap",
        letterSpacing: 4,
        textShadow: `0 ${tam * 0.06}px 0 ${TINTA}`,
        ...contorno(tam * 0.09),
      }}
    >
      {texto}
    </div>
  );
};

/** Líneas de acción de manga alrededor de la pantalla (velocidad, shock, énfasis). De pantalla. */
export const LineasAccion: React.FC<{ desde: number; dur?: number; color?: string; cantidad?: number }> = ({
  desde,
  dur = 24,
  color = "#FFFFFF",
  cantidad = 46,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const tic = Math.floor(t / 2);
  const opac = Math.min(1, t / 3) * (1 - clamp01((t - dur + 6) / 6));
  const cx = width / 2;
  const cy = height / 2;
  const R = Math.hypot(width, height) * 0.6;
  return (
    <AbsoluteFill style={{ opacity: opac, pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {new Array(cantidad).fill(0).map((_, i) => {
          const ang = (i / cantidad) * Math.PI * 2 + random(`la-${tic}-${i}`) * 0.12;
          const interior = R * (0.55 + random(`li-${tic}-${i}`) * 0.25);
          const ancho = 0.012 + random(`lw-${tic}-${i}`) * 0.02;
          const p1 = [cx + Math.cos(ang - ancho) * R, cy + Math.sin(ang - ancho) * R];
          const p2 = [cx + Math.cos(ang + ancho) * R, cy + Math.sin(ang + ancho) * R];
          const p3 = [cx + Math.cos(ang) * interior, cy + Math.sin(ang) * interior];
          return <polygon key={i} points={`${p1} ${p2} ${p3}`} fill={color} opacity={0.85} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Destello blanco de pantalla completa (impactos, cambios bruscos). */
export const Destello: React.FC<{ desde: number; dur?: number; color?: string }> = ({ desde, dur = 8, color = "#FFFFFF" }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  return <AbsoluteFill style={{ backgroundColor: color, opacity: 1 - t / dur, pointerEvents: "none" }} />;
};

/** Partículas de pantalla: nieve, confeti, chispas o burbujas. */
export const Particulas: React.FC<{
  tipo: "nieve" | "confeti" | "chispas" | "burbujas";
  desde?: number;
  hasta?: number;
  cantidad?: number;
}> = ({ tipo, desde = 0, hasta = Infinity, cantidad = 70 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (frame < desde || frame >= hasta) return null;
  const t = frame - desde;
  const aparece = clamp01(t / 10);
  const colores = ["#FF5D73", "#FFD93D", "#4FC3F7", "#8BE07A", "#B388FF"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: aparece }}>
      <svg width={width} height={height}>
        {new Array(cantidad).fill(0).map((_, i) => {
          const rx = random(`p-x-${tipo}-${i}`);
          const ry = random(`p-y-${tipo}-${i}`);
          const v = 0.6 + random(`p-v-${tipo}-${i}`) * 0.8;
          if (tipo === "nieve") {
            const y = ((ry * height + t * 4 * v) % (height + 40)) - 20;
            const x = rx * width + Math.sin(t / 20 + i) * 30;
            return <circle key={i} cx={x} cy={y} r={5 + v * 6} fill="#FFFFFF" opacity={0.9} />;
          }
          if (tipo === "confeti") {
            const y = ((ry * height + t * 9 * v) % (height + 60)) - 30;
            const x = rx * width + Math.sin(t / 12 + i) * 40;
            return <rect key={i} x={x} y={y} width={18} height={30 * Math.abs(Math.cos(t / 6 + i))} fill={colores[i % 5]} transform={`rotate(${t * 6 + i * 30} ${x} ${y})`} />;
          }
          if (tipo === "burbujas") {
            const y = height - (((1 - ry) * height + t * 5 * v) % (height + 60)) + 30;
            const x = rx * width + Math.sin(t / 15 + i) * 25;
            return <circle key={i} cx={x} cy={y} r={8 + v * 14} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />;
          }
          const vida = (t + i * 7) % 30;
          const x = rx * width + Math.cos(i) * vida * 6;
          const y = ry * height * 0.6 + height * 0.3 - vida * 8 * v;
          return <circle key={i} cx={x} cy={y} r={6 * (1 - vida / 30)} fill={i % 2 ? "#FFD93D" : "#FF8A3D"} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
