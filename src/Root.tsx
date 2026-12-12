import React from "react";
import { Composition, Folder, Still } from "remotion";
import { HojaBocas, HojaExpresiones } from "./escenas/Hojas";
import {
  LINEA_DEMO,
  metadataDialogo,
  metadataPruebaVoces,
  PruebaDialogo,
} from "./escenas/PruebaDialogo";
import { DemoKit, DURACION_DEMO, metadataDemo } from "./escenas/DemoKit";
import { DURACION_PRUEBA_FONDOS, PruebaFondos } from "./escenas/PruebaFondos";
import { PruebaPersonajes } from "./escenas/PruebaPersonajes";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Personajes">
        <Composition
          id="PruebaPersonajes"
          component={PruebaPersonajes}
          durationInFrames={360}
          fps={30}
          width={1920}
          height={1080}
        />
        <Still id="HojaExpresiones" component={HojaExpresiones} width={1920} height={1080} />
        <Still id="HojaBocas" component={HojaBocas} width={1920} height={1080} />
      </Folder>
      <Folder name="Kit">
        <Composition id="DemoKitVertical" component={DemoKit} calculateMetadata={metadataDemo} defaultProps={{}} durationInFrames={DURACION_DEMO} fps={30} width={1080} height={1920} />
        <Composition id="DemoKitHorizontal" component={DemoKit} calculateMetadata={metadataDemo} defaultProps={{}} durationInFrames={DURACION_DEMO} fps={30} width={1920} height={1080} />
      </Folder>
      <Folder name="Fondos">
        <Composition id="PruebaFondosVertical" component={PruebaFondos} durationInFrames={DURACION_PRUEBA_FONDOS} fps={30} width={1080} height={1920} />
        <Composition id="PruebaFondosHorizontal" component={PruebaFondos} durationInFrames={DURACION_PRUEBA_FONDOS} fps={30} width={1920} height={1080} />
      </Folder>
      <Folder name="Voz">
        {/* Una línea de audio moviendo la boca (Rhubarb). */}
        <Composition
          id="PruebaVoz"
          component={PruebaDialogo}
          calculateMetadata={metadataDialogo}
          defaultProps={{ lineas: [LINEA_DEMO] }}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
        />
        {/* Candidatos de ElevenLabs generados con `npm run voces -- probar`. */}
        <Composition
          id="PruebaVoces"
          component={PruebaDialogo}
          calculateMetadata={metadataPruebaVoces}
          defaultProps={{ lineas: [] }}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
    </>
  );
};
