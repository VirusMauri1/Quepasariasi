import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AudiosDialogo } from "../componentes/AudiosDialogo";
import {
  bocaDe,
  cargarDialogo,
  LineaCargada,
  LineaDialogo,
  lineaActual,
  NombrePersonaje,
} from "../componentes/dialogo";
import { ELENCO } from "../personajes";

export type PropsPruebaDialogo = {
  lineas: LineaDialogo[];
  aviso?: string;
  /** Lo llena calculateMetadata a partir de los .json de Rhubarb. */
  cargadas?: LineaCargada[];
};

const FUENTE = "Arial, sans-serif";

/** Escena simple para probar voces: los personajes que hablan en la lista, el que habla mueve la boca, subtítulo abajo. */
export const PruebaDialogo: React.FC<PropsPruebaDialogo> = ({ cargadas = [], aviso }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const actual = lineaActual(cargadas, frame);
  // Se muestran los personajes que hablan en la lista (máx. 4), o el elenco principal si no hay líneas
  const presentes = [...new Set(cargadas.map((l) => l.personaje))];
  const ORDEN: NombrePersonaje[] = presentes.length ? presentes.slice(0, 4) : ["tito", "bit", "michi"];
  const iHabla = actual ? ORDEN.indexOf(actual.personaje) : -1;

  const props = (p: NombrePersonaje, i: number) => ({
    boca: bocaDe(cargadas, p, frame, fps),
    expresion: actual?.personaje === p ? actual.expresion ?? "neutral" : "neutral",
    // Los que escuchan miran hacia quien habla; quien habla mira a cámara.
    mirar: iHabla < 0 || iHabla === i ? 0 : Math.sign(iHabla - i) * 0.7,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFE9C7" }}>
      <AbsoluteFill style={{ top: 760, backgroundColor: "#F5D29A" }} />
      <AudiosDialogo lineas={cargadas} />

      <div style={{ position: "absolute", top: 36, width: "100%", textAlign: "center", fontFamily: FUENTE, fontSize: 34, fontWeight: 700, color: "#4A4560" }}>
        {aviso ?? actual?.etiqueta ?? " "}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
        {ORDEN.map((p, i) => {
          const { Componente, altura } = ELENCO[p];
          return <Componente key={p} {...props(p, i)} altura={altura * 0.96} semilla={i * 2} />;
        })}
      </div>

      {actual?.texto ? (
        <div
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            bottom: 50,
            textAlign: "center",
            fontFamily: FUENTE,
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 1.15,
            color: "#FFFFFF",
            WebkitTextStroke: "10px #1F1B2E",
            paintOrder: "stroke fill",
          }}
        >
          {actual.texto}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Audio de relleno hecho con la voz local de Windows (no es ElevenLabs): solo para probar la sincronía.
export const LINEA_DEMO: LineaDialogo = {
  personaje: "tito",
  audio: "voces/000-prueba/01-tito.mp3",
  texto: "¿Qué pasaría si la Luna desapareciera mañana? Ok, pero… ¿y si nos lleva con ella? ¡Eso suena a un plan perfecto!",
  expresion: "sorprendido",
  etiqueta: "Voz de relleno (Windows) · solo para probar la boca",
};

/** Duración y boca salen de los .json de Rhubarb de las líneas que se pasen como props. */
export const metadataDialogo: CalculateMetadataFunction<PropsPruebaDialogo> = async ({ props }) => {
  const { lineas, duracionEnFrames } = await cargarDialogo(props.lineas, 30);
  return { durationInFrames: duracionEnFrames, props: { ...props, cargadas: lineas } };
};

/** Igual, pero las líneas vienen de public/voces/_pruebas/lista.json (lo escribe `npm run voces -- probar`). */
export const metadataPruebaVoces: CalculateMetadataFunction<PropsPruebaDialogo> = async ({ props }) => {
  const r = await fetch(staticFile("voces/_pruebas/lista.json"));
  const lista = r.ok ? ((await r.json()) as { lineas: LineaDialogo[] }) : null;
  const lineas = lista?.lineas.length ? lista.lineas : [LINEA_DEMO];
  const aviso = lista?.lineas.length
    ? undefined
    : "Aún no hay pruebas de ElevenLabs → npm run voces -- probar";
  const { lineas: cargadas, duracionEnFrames } = await cargarDialogo(lineas, 30, { pausa: 0.8 });
  return { durationInFrames: duracionEnFrames, props: { ...props, lineas, aviso, cargadas } };
};
