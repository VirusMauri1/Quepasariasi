import React from "react";
import { AbsoluteFill } from "remotion";
import { ELENCO, EXPRESIONES, NOMBRES_PERSONAJES, NombrePersonaje, POSES } from "../personajes";

const FUENTE = "Arial, sans-serif";
const SECUNDARIOS = NOMBRES_PERSONAJES.filter((p) => ELENCO[p].tipo === "secundario");

/** Todo el elenco en fila, a su estatura real de escena. */
export const HojaElenco: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#FFF6E8" }}>
    <AbsoluteFill style={{ top: 860, backgroundColor: "#F5D29A" }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 300, height: 560, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
      {NOMBRES_PERSONAJES.map((p, i) => {
        const { Componente, altura, nombre } = ELENCO[p];
        const h = altura * 0.85;
        return (
          <div key={p} style={{ width: 186, height: h, position: "relative", display: "flex", justifyContent: "center" }}>
            <div style={{ position: "absolute", bottom: -h * 0.03 }}>
              <Componente altura={h} semilla={i * 3} mirar={i < 5 ? 0.3 : -0.3} />
            </div>
            <div style={{ position: "absolute", top: h + 40, fontFamily: FUENTE, fontWeight: 900, fontSize: 26, color: "#1F1B2E", whiteSpace: "nowrap" }}>{nombre}</div>
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);

const Celda: React.FC<{ etiqueta: string; children: React.ReactNode }> = ({ etiqueta, children }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
    {children}
    <div style={{ fontFamily: FUENTE, fontSize: 18, fontWeight: 700, color: "#1F1B2E" }}>{etiqueta}</div>
  </div>
);

const Fila: React.FC<{ p: NombrePersonaje; children: (C: (typeof ELENCO)[NombrePersonaje]["Componente"]) => React.ReactNode }> = ({ p, children }) => (
  <div style={{ flex: 1, display: "flex" }}>{children(ELENCO[p].Componente)}</div>
);

/** Expresiones de los personajes secundarios (boca en reposo). */
export const HojaExpresionesSecundarios: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#FFF6E8", padding: "6px 0" }}>
    {SECUNDARIOS.map((p) => (
      <Fila key={p} p={p}>
        {(Comp) =>
          EXPRESIONES.map((e) => (
            <Celda key={e} etiqueta={`${ELENCO[p].nombre} · ${e}`}>
              <Comp expresion={e} altura={240} />
            </Celda>
          ))
        }
      </Fila>
    ))}
  </AbsoluteFill>
);

/** Poses y algunas bocas de los secundarios. */
export const HojaPosesSecundarios: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#FFF6E8", padding: "6px 0" }}>
    {SECUNDARIOS.map((p) => (
      <Fila key={p} p={p}>
        {(Comp) => (
          <>
            {POSES.map((pose) => (
              <Celda key={pose} etiqueta={pose}>
                <Comp pose={pose} expresion={pose === "panico" ? "asustado" : pose === "pensar" ? "picaro" : "neutral"} altura={240} />
              </Celda>
            ))}
            {(["A", "D", "E", "F"] as const).map((b) => (
              <Celda key={b} etiqueta={`boca ${b}`}>
                <Comp boca={b} altura={240} />
              </Celda>
            ))}
          </>
        )}
      </Fila>
    ))}
  </AbsoluteFill>
);
