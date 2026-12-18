import React from "react";
import { Composition, Folder, Still } from "remotion";
import { HojaBocas, HojaExpresiones } from "./escenas/Hojas";
import { HojaElenco, HojaExpresionesSecundarios, HojaPosesSecundarios } from "./escenas/HojasElenco";
import { ALTO_BANNER, ANCHO_BANNER, BannerYouTube } from "./escenas/Banner";
import {
  LINEA_DEMO,
  metadataDialogo,
  metadataPruebaVoces,
  PruebaDialogo,
} from "./escenas/PruebaDialogo";
import { DemoKit, DURACION_DEMO, metadataDemo } from "./escenas/DemoKit";
import { DURACION_PRUEBA_FONDOS, DURACION_TRAMO_FONDO, PruebaFondos, TramoFondo } from "./escenas/PruebaFondos";
import { PruebaPersonajes } from "./escenas/PruebaPersonajes";
import { REGLAS } from "./componentes/episodio/datos";
import { EPISODIOS, EntradaEpisodio } from "./episodios";

// Todo lo que se publica es vertical (TikTok / Reels / Shorts): 1080×1920 a 30 fps.
const episodio = (e: EntradaEpisodio) => (
  <Composition
    key={e.id}
    id={e.id}
    component={e.modulo.Video}
    calculateMetadata={e.modulo.metadata}
    defaultProps={{}}
    durationInFrames={REGLAS.fps * REGLAS.duracionMinima}
    fps={REGLAS.fps}
    width={REGLAS.ancho}
    height={REGLAS.alto}
  />
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="QuePasariaSi">{EPISODIOS.filter((e) => e.tipo === "que-pasaria-si").map(episodio)}</Folder>
      <Folder name="Historias">{EPISODIOS.filter((e) => e.tipo === "historia").map(episodio)}</Folder>
      <Folder name="Plantillas">{EPISODIOS.filter((e) => e.tipo === "plantilla").map(episodio)}</Folder>
      {/* Herramientas internas (hojas de personajes y pruebas de voz en 16:9: no se publican) */}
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
        <Still id="HojaElenco" component={HojaElenco} width={1920} height={1080} />
        <Still id="HojaExpresionesSecundarios" component={HojaExpresionesSecundarios} width={1920} height={2160} />
        <Still id="HojaPosesSecundarios" component={HojaPosesSecundarios} width={1920} height={2160} />
      </Folder>
      <Folder name="Canal">
        <Still id="BannerYouTube" component={BannerYouTube} defaultProps={{ guias: false }} width={ANCHO_BANNER} height={ALTO_BANNER} />
      </Folder>
      <Folder name="Kit">
        <Composition id="DemoKit" component={DemoKit} calculateMetadata={metadataDemo} defaultProps={{}} durationInFrames={DURACION_DEMO} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="Fondos">
        <Composition id="PruebaFondos" component={PruebaFondos} durationInFrames={DURACION_PRUEBA_FONDOS} fps={30} width={1080} height={1920} />
        {/* Un solo fondo (cambia "lugar" en el panel de props de Studio): para revisar un fondo nuevo */}
        <Composition id="PruebaUnFondo" component={TramoFondo} defaultProps={{ lugar: "cuarto" as const }} durationInFrames={DURACION_TRAMO_FONDO} fps={30} width={1080} height={1920} />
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
