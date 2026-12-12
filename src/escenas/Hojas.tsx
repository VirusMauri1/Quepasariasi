import React from "react";
import { AbsoluteFill } from "remotion";
import { Bit, EXPRESIONES, FORMAS_BOCA, Michi, PropsPersonaje, Tito } from "../personajes";

const FILAS: { nombre: string; Comp: React.FC<PropsPersonaje> }[] = [
  { nombre: "Tito", Comp: Tito },
  { nombre: "Bit", Comp: Bit },
  { nombre: "Michi", Comp: Michi },
];

const Celda: React.FC<{ etiqueta: string; children: React.ReactNode }> = ({ etiqueta, children }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
    {children}
    <div style={{ fontFamily: "Arial, sans-serif", fontSize: 22, fontWeight: 700, color: "#1F1B2E", marginTop: 4 }}>{etiqueta}</div>
  </div>
);

/** Todas las expresiones de cada personaje (pose normal, boca en reposo). */
export const HojaExpresiones: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#FFF6E8", padding: "10px 0" }}>
    {FILAS.map(({ nombre, Comp }) => (
      <div key={nombre} style={{ flex: 1, display: "flex" }}>
        {EXPRESIONES.map((e) => (
          <Celda key={e} etiqueta={`${nombre} · ${e}`}>
            <Comp expresion={e} altura={310} />
          </Celda>
        ))}
      </div>
    ))}
  </AbsoluteFill>
);

/** Las 9 formas de boca de cada personaje. */
export const HojaBocas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#FFF6E8", padding: "10px 0" }}>
    {FILAS.map(({ nombre, Comp }) => (
      <div key={nombre} style={{ flex: 1, display: "flex" }}>
        {FORMAS_BOCA.map((b) => (
          <Celda key={b} etiqueta={`${nombre} · ${b}`}>
            <Comp boca={b} expresion="neutral" altura={300} />
          </Celda>
        ))}
      </div>
    ))}
  </AbsoluteFill>
);
