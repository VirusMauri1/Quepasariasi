import { Audio } from "@remotion/media";
import React from "react";
import { Sequence, staticFile } from "remotion";
import type { LineaCargada } from "./dialogo";

/** Pone cada audio de voz en su lugar de la línea de tiempo (una pista por línea en Studio). */
export const AudiosDialogo: React.FC<{ lineas: LineaCargada[] }> = ({ lineas }) => (
  <>
    {lineas.map((l, i) => (
      <Sequence
        key={`${l.audio}-${i}`}
        name={`${String(i + 1).padStart(2, "0")} ${l.personaje}`}
        from={l.desde}
        durationInFrames={l.duracion}
        layout="none"
      >
        <Audio src={staticFile(l.audio)} />
      </Sequence>
    ))}
  </>
);
