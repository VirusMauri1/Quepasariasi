import React from "react";
import { Series, useVideoConfig } from "remotion";
import { Actor } from "../componentes/escena/Actor";
import { Capa } from "../componentes/escena/Escena";
import { Escenario } from "../fondos/Escenario";
import { FONDOS, NombreFondo } from "../fondos";

const SEG = 150;

/**
 * Control de calidad de fondos: cada fondo con la cámara llevada a los extremos
 * (paneo largo, alejarse mucho, acercarse mucho, inclinar). No debe verse ningún borde ni hueco.
 */
export const TramoFondo: React.FC<{ lugar: NombreFondo }> = ({ lugar }) => {
  const { height, width } = useVideoConfig();
  const vertical = height > width;
  const y = vertical ? -470 : -400;
  return (
    <Escenario
      lugar={lugar}
      camara={[
        { f: 0, x: 0, y, zoom: 1 },
        { f: 30, x: -1300, y, zoom: 1 },
        { f: 60, x: 1300, y, zoom: 1 },
        { f: 85, x: 0, y: y - 200, zoom: 0.6, rot: -4 },
        { f: 115, x: 150, y: -420, zoom: 2.6, rot: 0 },
        { f: 149, x: 0, y, zoom: 1 },
      ]}
    >
      <Capa p={1}>
        <Actor personaje="tito" x={-260} altura={560} semilla={0} />
        <Actor personaje="bit" x={60} altura={560} semilla={2} />
        <Actor personaje="michi" x={340} altura={470} semilla={4} />
      </Capa>
    </Escenario>
  );
};

export const PruebaFondos: React.FC = () => (
  <Series>
    {(Object.keys(FONDOS) as NombreFondo[]).map((lugar) => (
      <Series.Sequence key={lugar} name={lugar} durationInFrames={SEG}>
        <TramoFondo lugar={lugar} />
      </Series.Sequence>
    ))}
  </Series>
);

export const DURACION_TRAMO_FONDO = SEG;
export const DURACION_PRUEBA_FONDOS = SEG * Object.keys(FONDOS).length;
