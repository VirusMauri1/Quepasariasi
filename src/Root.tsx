import React from "react";
import { Composition, Folder, Still } from "remotion";
import { HojaBocas, HojaExpresiones } from "./escenas/Hojas";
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
    </>
  );
};
