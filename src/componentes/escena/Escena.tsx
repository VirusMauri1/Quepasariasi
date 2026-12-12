import React, { createContext, useContext } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { camaraEn, ClaveCamara, encuadreBase, EstadoCamara, Sacudida, sacudidaEn } from "./camara";

type ValorEscena = {
  cam: EstadoCamara;
  ref: EstadoCamara;
  ancho: number;
  alto: number;
  vertical: boolean;
};

const ContextoEscena = createContext<ValorEscena | null>(null);

export const useEscena = (): ValorEscena => {
  const v = useContext(ContextoEscena);
  if (!v) throw new Error("Este componente tiene que ir dentro de <Escena>.");
  return v;
};

type PropsEscena = {
  /** Un fondo de src/fondos (que dibuja sus propias capas) */
  fondo?: React.ReactNode;
  camara?: ClaveCamara[];
  sacudidas?: Sacudida[];
  /** Color de seguridad detrás de todo (debe parecerse al cielo/pared del fondo) */
  colorBase?: string;
  children?: React.ReactNode;
};

/**
 * Un escenario con cámara. Todo lo que va dentro se dibuja en coordenadas del mundo
 * a través de <Capa p={...}>; lo que va en <EnPantalla> no se mueve con la cámara.
 */
export const Escena: React.FC<PropsEscena> = ({
  fondo,
  camara = [],
  sacudidas = [],
  colorBase = "#9ED8F5",
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ref = encuadreBase(width, height);
  const c = camaraEn(camara, frame, ref);
  const s = sacudidaEn(sacudidas, frame);
  const cam: EstadoCamara = { x: c.x - s.x / c.zoom, y: c.y - s.y / c.zoom, zoom: c.zoom, rot: c.rot + s.rot };

  return (
    <AbsoluteFill style={{ backgroundColor: colorBase, overflow: "hidden" }}>
      <ContextoEscena.Provider value={{ cam, ref, ancho: width, alto: height, vertical: height > width }}>
        {fondo}
        {children}
      </ContextoEscena.Provider>
    </AbsoluteFill>
  );
};

/**
 * Capa con profundidad. p = 1 es el plano de los personajes; p < 1 está más lejos (se mueve menos);
 * p > 1 está más cerca de la cámara (primer término, se mueve más).
 * Con la cámara en el encuadre base, todas las capas coinciden con las coordenadas del mundo.
 */
export const Capa: React.FC<{ p?: number; children: React.ReactNode; opacidad?: number }> = ({
  p = 1,
  children,
  opacidad,
}) => {
  const { cam, ref, ancho, alto } = useEscena();
  const zp = Math.pow(cam.zoom / ref.zoom, p) * ref.zoom;
  const ox = ref.x + (cam.x - ref.x) * p;
  const oy = ref.y + (cam.y - ref.y) * p;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        opacity: opacidad,
        transformOrigin: "0 0",
        transform: `translate(${ancho / 2}px, ${alto / 2}px) rotate(${cam.rot * Math.min(1, p)}deg) scale(${zp}) translate(${-ox}px, ${-oy}px)`,
      }}
    >
      {children}
    </div>
  );
};

/** Contenido fijo en la pantalla (cielo, textos, efectos de pantalla). */
export const EnPantalla: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => <AbsoluteFill style={{ pointerEvents: "none", ...style }}>{children}</AbsoluteFill>;

/**
 * SVG cuyo sistema de coordenadas ES el del mundo (dentro de una <Capa>).
 * Por defecto cubre un área enorme para que nunca se vea el borde aunque la cámara se aleje.
 */
export const Dibujo: React.FC<{
  x0?: number;
  y0?: number;
  ancho?: number;
  alto?: number;
  children: React.ReactNode;
}> = ({ x0 = -3200, y0 = -3200, ancho = 6400, alto = 5200, children }) => (
  <svg
    viewBox={`${x0} ${y0} ${ancho} ${alto}`}
    width={ancho}
    height={alto}
    style={{ position: "absolute", left: x0, top: y0, overflow: "visible" }}
  >
    {children}
  </svg>
);
