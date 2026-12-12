import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bit, EXPRESIONES, FormaBoca, Michi, POSES, Tito } from "../personajes";

const SECUENCIA_HABLA: FormaBoca[] = ["B", "C", "D", "C", "E", "B", "A", "F", "C", "D", "G", "H", "B", "E", "X"];

const bocaHablando = (frame: number, desfase: number): FormaBoca =>
  SECUENCIA_HABLA[Math.floor((frame + desfase) / 4) % SECUENCIA_HABLA.length];

const Etiqueta: React.FC<{ nombre: string; detalle: string }> = ({ nombre, detalle }) => (
  <div style={{ textAlign: "center", fontFamily: "Arial, sans-serif" }}>
    <div style={{ fontSize: 44, fontWeight: 900, color: "#1F1B2E" }}>{nombre}</div>
    <div style={{ fontSize: 26, color: "#4A4560" }}>{detalle}</div>
  </div>
);

/** 12 s: rota expresiones cada 2 s, poses cada 3 s, y quien habla cada 2 s. */
export const PruebaPersonajes: React.FC = () => {
  const frame = useCurrentFrame();
  const expresion = EXPRESIONES[Math.floor(frame / 60) % EXPRESIONES.length];
  const pose = POSES[Math.floor(frame / 90) % POSES.length];
  const habla = Math.floor(frame / 60) % 3;
  const mirar = Math.sin(frame / 25) * 0.6;

  const personajes = [
    { nombre: "Tito", el: <Tito expresion={expresion} pose={pose} boca={habla === 0 ? bocaHablando(frame, 0) : "X"} mirar={mirar} altura={640} semilla={0} /> },
    { nombre: "Bit", el: <Bit expresion={expresion} pose={pose} boca={habla === 1 ? bocaHablando(frame, 5) : "X"} mirar={mirar} altura={640} semilla={2} /> },
    { nombre: "Michi", el: <Michi expresion={expresion} pose={pose} boca={habla === 2 ? bocaHablando(frame, 9) : "X"} mirar={mirar} altura={560} semilla={4} /> },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFE9C7" }}>
      <AbsoluteFill style={{ top: 840, backgroundColor: "#F5D29A" }} />
      <div
        style={{
          position: "absolute",
          top: 40,
          width: "100%",
          textAlign: "center",
          fontFamily: "Arial, sans-serif",
          fontSize: 40,
          fontWeight: 900,
          color: "#1F1B2E",
        }}
      >
        {expresion} · {pose}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
        {personajes.map((p, i) => (
          <div key={p.nombre} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            {p.el}
            <Etiqueta nombre={p.nombre} detalle={habla === i ? "hablando" : " "} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
