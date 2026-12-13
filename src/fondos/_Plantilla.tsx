import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { Cielo, NubesDeriva, repetir } from "./comun";

/*
 * PLANTILLA DE FONDO NUEVO. Los 5 fondos de la biblioteca (cuarto, ciudad, laboratorio, espacio, playa) son la base;
 * cuando un guion pide otro lugar ("Fondo: NUEVO — un bosque de noche"), se crea así:
 *
 *  1. Copia este archivo a src/fondos/<Nombre>.tsx (p. ej. Bosque.tsx) y renombra FondoPlantilla / COLOR_BASE_PLANTILLA.
 *  2. Dibuja por capas, de lejos a cerca. Coordenadas del mundo: suelo en y = 0, centro en x = 0, arriba es NEGATIVO.
 *     El personaje mide ~470–580 de alto (sus pies en y = 0).
 *  3. Regístralo en src/fondos/index.ts (nombre en minúsculas = el que se escribe en el guion) con una descripción.
 *  4. Revísalo en Studio → Fondos → PruebaUnFondo (cambia "lugar" en las props): la cámara va a los extremos
 *     (paneo ±1300, zoom 0.6 con giro, zoom 2.6). No debe verse NINGÚN borde ni hueco.
 *
 * REGLAS PARA QUE NO HAYA FALLAS:
 *  - Cada capa cubre x de −3300 a 3300 (usa repetir() para elementos que se repiten).
 *  - Todo lo que "toca el suelo" (montañas, edificios, paredes) se alarga HACIA ABAJO hasta y ≈ 2200
 *    con un rect, para que al alejar la cámara no aparezca el cielo por debajo.
 *  - El cielo va en <EnPantalla> (fijo en pantalla, nunca se le ven bordes).
 *  - colorBase = el color del suelo de la capa p = 1 (rellena cualquier esquina en zoom extremo).
 *  - p (parallax): 0.1 muy lejos, 0.3 lejos, 0.6 medio, 1 = donde están los personajes, 1.2–1.3 primer plano
 *    (objetos delante de los personajes: pocos y a los lados, nunca tapando el centro).
 *  - Nada de animación CSS: todo lo que se mueve usa useCurrentFrame() (nubes, agua, luces, pájaros).
 *  - Aleatorio siempre con random("semilla") de remotion (nunca Math.random): igual en cada render.
 *  - Estilo: colores pastel saturados, formas redondeadas, sin contornos negros gruesos en el fondo
 *    (los contornos son de los personajes, así se separan del fondo).
 */

export const COLOR_BASE_PLANTILLA = "#8CCB7E";

// Ejemplo: colinas que se repiten
const Colina: React.FC<{ x: number; ancho: number; alto: number; color: string }> = ({ x, ancho, alto, color }) => (
  <g>
    <ellipse cx={x} cy={0} rx={ancho / 2} ry={alto} fill={color} />
    {/* relleno hacia abajo: evita huecos al alejar */}
    <rect x={x - ancho / 2} y={0} width={ancho} height={2400} fill={color} />
  </g>
);

// Ejemplo de elemento animado con el frame
const Mariposa: React.FC<{ semilla: number }> = ({ semilla }) => {
  const frame = useCurrentFrame();
  const x = ((frame * 2 + random(`mp-x-${semilla}`) * 6400) % 6600) - 3300;
  const y = -320 - random(`mp-y-${semilla}`) * 260 + Math.sin(frame / 9 + semilla) * 40;
  const ala = 0.4 + Math.abs(Math.sin(frame / 2.5 + semilla)) * 0.6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={-12} cy={0} rx={14 * ala} ry={10} fill="#FFB0C8" />
      <ellipse cx={12} cy={0} rx={14 * ala} ry={10} fill="#FFB0C8" />
      <rect x={-2} y={-8} width={4} height={16} rx={2} fill="#5A4A6A" />
    </g>
  );
};

export const FondoPlantilla: React.FC = () => (
  <>
    {/* Cielo: fijo en pantalla */}
    <EnPantalla>
      <Cielo arriba="#7EC8F2" abajo="#D9F1FF" sol={{ x: "78%", y: "18%" }} />
    </EnPantalla>

    {/* Muy lejos: nubes */}
    <Capa p={0.1}>
      <Dibujo>
        <NubesDeriva semilla="plantilla" cantidad={10} yMin={-2000} yMax={-1100} velocidad={0.5} />
      </Dibujo>
    </Capa>

    {/* Lejos: montañas */}
    <Capa p={0.3}>
      <Dibujo>
        {repetir(-3300, 3300, 700).map((x, i) => (
          <path key={x} d={`M ${x - 520} 0 L ${x} ${-650 - random(`mt-${i}`) * 350} L ${x + 520} 0 Z`} fill="#A9C9E8" />
        ))}
        <rect x={-3300} y={-2} width={6600} height={2400} fill="#A9C9E8" />
      </Dibujo>
    </Capa>

    {/* Medio: colinas */}
    <Capa p={0.6}>
      <Dibujo>
        {repetir(-3300, 3300, 520).map((x, i) => (
          <Colina key={x} x={x} ancho={900} alto={260 + random(`col-${i}`) * 180} color={i % 2 ? "#9ED48F" : "#AEDD9E"} />
        ))}
      </Dibujo>
    </Capa>

    {/* Donde están los personajes (p = 1): el suelo y lo que los rodea */}
    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-40} width={6600} height={2400} fill={COLOR_BASE_PLANTILLA} />
        <rect x={-3300} y={-40} width={6600} height={18} fill="#A4DC95" />
        {repetir(-3300, 3300, 90).map((x, i) => (
          <circle key={x} cx={x + random(`flor-x-${i}`) * 60} cy={40 + random(`flor-y-${i}`) * 300} r={7} fill={i % 3 ? "#FFF3A6" : "#FFFFFF"} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Mariposa key={i} semilla={i} />
        ))}
      </Dibujo>
    </Capa>

    {/* Primer plano (delante de los personajes): solo a los lados */}
    <Capa p={1.25}>
      <Dibujo>
        {[-1500, 1500].map((x) => (
          <g key={x}>
            <circle cx={x} cy={-60} r={170} fill="#5FAF5A" />
            <circle cx={x + 120} cy={-20} r={120} fill="#6BBE65" />
          </g>
        ))}
      </Dibujo>
    </Capa>
  </>
);
