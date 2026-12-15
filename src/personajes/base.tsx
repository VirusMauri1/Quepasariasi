import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boca, Ceja, Ojo, Sudor } from "./partes";
import { Expresion, FormaBoca } from "./tipos";
import { EXPR, parpadeo, respirar } from "./util";

/*
 * Piezas compartidas por los personajes secundarios (Chela, Vale, Lu, Sofi, Kevin, Don Toño, Bigotes).
 * Todos usan el mismo lienzo 400×600 con los pies en y = 582, igual que Tito, Bit y Michi.
 */

/** Respiración, parpadeo y parámetros de la expresión en el frame actual. */
export const useVida = (expresion: Expresion, semilla: number, extraCierre = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = EXPR[expresion];
  return {
    frame,
    fps,
    /** -1..1 respiración */
    r: respirar(frame, fps, semilla),
    e,
    cierre: Math.min(1, Math.max(e.cierre + extraCierre, parpadeo(frame, semilla))),
  };
};

/** El <svg> del personaje con su sombra opcional. */
export const Lienzo: React.FC<{
  altura: number;
  voltear: boolean;
  sombra: boolean;
  anchoSombra?: number;
  children: React.ReactNode;
}> = ({ altura, voltear, sombra, anchoSombra = 95, children }) => (
  <svg
    viewBox="0 0 400 600"
    width={(altura * 2) / 3}
    height={altura}
    style={{ overflow: "visible", transform: voltear ? "scaleX(-1)" : undefined }}
  >
    {sombra ? <ellipse cx={200} cy={582} rx={anchoSombra} ry={12} fill="#000" opacity={0.15} /> : null}
    {children}
  </svg>
);

export type GeometriaCara = {
  /** x de cada ojo, y común y radios */
  ojos: { izq: number; der: number; cy: number; rx: number; ry: number };
  pupila: number;
  boca: { x: number; y: number; ancho: number };
  sudor: { x: number; y: number; escala?: number };
  /** Escala de las cejas respecto al ojo (1 = igual que Tito) */
  cejaRx?: number;
  cejaRy?: number;
};

/** Ojos, cejas, boca y sudor según la expresión. */
export const Cara: React.FC<{
  g: GeometriaCara;
  expresion: Expresion;
  boca: FormaBoca;
  cierre: number;
  mirar: number;
  colorPiel: string;
  colorCeja: string;
  grosorCeja?: number;
}> = ({ g, expresion, boca, cierre, mirar, colorPiel, colorCeja, grosorCeja = 8 }) => {
  const e = EXPR[expresion];
  const ry = g.ojos.ry * e.altoOjo;
  const crx = g.ojos.rx * (g.cejaRx ?? 1);
  const cry = g.ojos.ry * (g.cejaRy ?? 1);
  return (
    <>
      <Ojo cx={g.ojos.izq} cy={g.ojos.cy} rx={g.ojos.rx} ry={ry} cierre={cierre} pupila={g.pupila * e.pupila} mirarX={mirar} colorPiel={colorPiel} />
      <Ojo cx={g.ojos.der} cy={g.ojos.cy} rx={g.ojos.rx} ry={ry} cierre={cierre} pupila={g.pupila * e.pupila} mirarX={mirar} colorPiel={colorPiel} />
      <Ceja cx={g.ojos.izq} cy={g.ojos.cy} rx={crx} ry={cry} alturas={e.cejaIzq} lado="izq" color={colorCeja} grosor={grosorCeja} />
      <Ceja cx={g.ojos.der} cy={g.ojos.cy} rx={crx} ry={cry} alturas={e.cejaDer} lado="der" color={colorCeja} grosor={grosorCeja} />
      <Boca forma={boca} expresion={expresion} x={g.boca.x} y={g.boca.y} ancho={g.boca.ancho} />
      {e.sudor ? <Sudor x={g.sudor.x} y={g.sudor.y} escala={g.sudor.escala} /> : null}
    </>
  );
};
