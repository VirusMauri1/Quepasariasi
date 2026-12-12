import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";

/** Cielo fijo en pantalla (está "infinitamente lejos", así que no se mueve con la cámara). */
export const Cielo: React.FC<{
  arriba: string;
  abajo: string;
  sol?: { x: string; y: string; color?: string; tam?: number };
  children?: React.ReactNode;
}> = ({ arriba, abajo, sol, children }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${arriba} 0%, ${abajo} 100%)` }}>
    {sol ? (
      <div style={{ position: "absolute", left: sol.x, top: sol.y, width: 0, height: 0 }}>
        {[3.2, 2.2, 1.5].map((k, i) => (
          <div
            key={k}
            style={{
              position: "absolute",
              width: (sol.tam ?? 150) * k,
              height: (sol.tam ?? 150) * k,
              left: (-(sol.tam ?? 150) * k) / 2,
              top: (-(sol.tam ?? 150) * k) / 2,
              borderRadius: "50%",
              background: sol.color ?? "#FFF4B8",
              opacity: 0.12 + i * 0.08,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            width: sol.tam ?? 150,
            height: sol.tam ?? 150,
            left: -(sol.tam ?? 150) / 2,
            top: -(sol.tam ?? 150) / 2,
            borderRadius: "50%",
            background: sol.color ?? "#FFF4B8",
          }}
        />
      </div>
    ) : null}
    {children}
  </AbsoluteFill>
);

/** Una nube esponjosa centrada en (x, y). */
export const Nube: React.FC<{ x: number; y: number; escala?: number; color?: string; sombra?: string }> = ({
  x,
  y,
  escala = 1,
  color = "#FFFFFF",
  sombra = "#DCEFFA",
}) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <ellipse cx={0} cy={18} rx={150} ry={42} fill={sombra} />
    <circle cx={-70} cy={0} r={52} fill={color} />
    <circle cx={0} cy={-28} r={70} fill={color} />
    <circle cx={74} cy={-4} r={50} fill={color} />
    <ellipse cx={0} cy={14} rx={140} ry={38} fill={color} />
  </g>
);

/**
 * Nubes que van a la deriva dentro de una <Capa>. Se reciclan en una franja de 6400 px,
 * así nunca se acaban aunque la escena dure mucho.
 */
export const NubesDeriva: React.FC<{
  semilla: string;
  cantidad?: number;
  yMin: number;
  yMax: number;
  velocidad?: number;
  color?: string;
  sombra?: string;
}> = ({ semilla, cantidad = 10, yMin, yMax, velocidad = 0.5, color, sombra }) => {
  const frame = useCurrentFrame();
  const franja = 6400;
  return (
    <>
      {new Array(cantidad).fill(0).map((_, i) => {
        const base = random(`${semilla}-x-${i}`) * franja;
        const x = ((base + frame * velocidad * (0.7 + random(`${semilla}-v-${i}`) * 0.6)) % franja) - franja / 2;
        const y = yMin + random(`${semilla}-y-${i}`) * (yMax - yMin);
        const escala = 0.6 + random(`${semilla}-e-${i}`) * 0.9;
        return <Nube key={i} x={x} y={y} escala={escala} color={color} sombra={sombra} />;
      })}
    </>
  );
};

/** Campo de estrellas que titilan, dentro de una <Capa>. */
export const Estrellas: React.FC<{ semilla: string; cantidad?: number; x0?: number; y0?: number; ancho?: number; alto?: number }> = ({
  semilla,
  cantidad = 220,
  x0 = -3200,
  y0 = -3600,
  ancho = 6400,
  alto = 4200,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {new Array(cantidad).fill(0).map((_, i) => {
        const x = x0 + random(`${semilla}-x-${i}`) * ancho;
        const y = y0 + random(`${semilla}-y-${i}`) * alto;
        const r = 1.5 + random(`${semilla}-r-${i}`) * 3.5;
        const fase = random(`${semilla}-f-${i}`) * Math.PI * 2;
        const brillo = 0.45 + 0.55 * Math.abs(Math.sin(frame / 18 + fase));
        const grande = r > 4.3;
        return grande ? (
          <path
            key={i}
            d={`M ${x} ${y - r * 3} Q ${x} ${y} ${x + r * 3} ${y} Q ${x} ${y} ${x} ${y + r * 3} Q ${x} ${y} ${x - r * 3} ${y} Q ${x} ${y} ${x} ${y - r * 3} Z`}
            fill="#FFF7D6"
            opacity={brillo}
          />
        ) : (
          <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={brillo} />
        );
      })}
    </>
  );
};

/** Repite un elemento a lo largo de x para cubrir todo el ancho del mundo. */
export const repetir = (desde: number, hasta: number, paso: number): number[] => {
  const xs: number[] = [];
  for (let x = desde; x <= hasta; x += paso) xs.push(x);
  return xs;
};
