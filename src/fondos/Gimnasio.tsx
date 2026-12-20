import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { FUENTE_TITULO } from "../componentes/fuentes";
import { Cielo, NubesDeriva, repetir } from "./comun";

/*
 * GIMNASIO DE BARRIO (qps-009), interior. Se repite en bloques de 3200 px. En el bloque central (con la cámara en su
 * encuadre base): ventanales arriba de x ≈ −1200 a 1200 (con cielo y edificios afuera), franja de espejos en la pared,
 * rack de mancuernas en x ≈ −900, letrero "GYM" en x ≈ 0 arriba, banca con barra en x ≈ 950, costal de box en
 * x ≈ 1680 y colchonetas en el piso. La zona x ≈ −300..300 queda libre para poner aparatos de la escena
 * (barra de dominadas, caminadora…). Sirve también para escenas de Sofi.
 */

export const COLOR_BASE_GIMNASIO = "#8FA6C9";

const PARED = "#C9E4DE";
const BLOQUE = 3200;
/** Ancho del muro entre ventanales (a cada lado del ventanal de 2480). */
const MURO = BLOQUE / 2 - 1230;

/** Ventanal con marco: afuera se ve el cielo (EnPantalla) y edificios lejanos (capa 0.3). */
const Ventanal: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {/* el hueco se "pinta" con el marco: cuatro barras gruesas alrededor y dos divisiones */}
    <rect x={x - 1240} y={-1900} width={2480} height={40} rx={10} fill="#F4F7F6" />
    <rect x={x - 1240} y={-1180} width={2480} height={40} rx={10} fill="#F4F7F6" />
    {[-1240, -620, 0, 620, 1200].map((dx) => (
      <rect key={dx} x={x + dx} y={-1900} width={40} height={760} rx={10} fill="#F4F7F6" />
    ))}
    <rect x={x - 1240} y={-1140} width={2480} height={24} fill="#A9CBC4" />
  </g>
);

const Mancuerna: React.FC<{ x: number; y: number; tam: number; color: string }> = ({ x, y, tam, color }) => (
  <g>
    <rect x={x - tam * 1.1} y={y - 6} width={tam * 2.2} height={12} rx={6} fill="#8C96A6" />
    <rect x={x - tam * 1.25} y={y - tam * 0.55} width={tam * 0.5} height={tam * 1.1} rx={tam * 0.18} fill={color} />
    <rect x={x + tam * 0.75} y={y - tam * 0.55} width={tam * 0.5} height={tam * 1.1} rx={tam * 0.18} fill={color} />
  </g>
);

const RackMancuernas: React.FC<{ x: number }> = ({ x }) => {
  const colores = ["#E5484D", "#3D8BE5", "#F2C84B", "#5FB36B", "#AF7AC5"];
  return (
    <g>
      {[-330, 330].map((dx) => (
        <rect key={dx} x={x + dx - 14} y={-520} width={28} height={480} rx={10} fill="#4A5568" />
      ))}
      {[-470, -300, -130].map((y, fila) => (
        <g key={y}>
          <rect x={x - 360} y={y} width={720} height={22} rx={8} fill="#5B6678" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Mancuerna key={i} x={x - 270 + i * 135} y={y - 30 + fila * 2} tam={30 + fila * 6} color={colores[(i + fila) % colores.length]} />
          ))}
        </g>
      ))}
    </g>
  );
};

const BancaBarra: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {/* soportes */}
    {[-300, 300].map((dx) => (
      <g key={dx}>
        <rect x={x + dx - 14} y={-560} width={28} height={520} rx={10} fill="#4A5568" />
        <path d={`M ${x + dx - 14} -540 h -30 v 40 h 30`} fill="#4A5568" />
      </g>
    ))}
    {/* barra con discos */}
    <rect x={x - 460} y={-560} width={920} height={18} rx={9} fill="#A0AABA" />
    {[-1, 1].map((s) => (
      <g key={s}>
        <rect x={x + s * 360 - 20} y={-660} width={40} height={220} rx={12} fill="#2D3A4D" />
        <rect x={x + s * 400 - 14} y={-630} width={28} height={160} rx={10} fill="#3D4A5C" />
      </g>
    ))}
    {/* banca acolchada */}
    <rect x={x - 240} y={-230} width={480} height={56} rx={24} fill="#E5484D" />
    <rect x={x - 200} y={-174} width={24} height={134} fill="#4A5568" />
    <rect x={x + 176} y={-174} width={24} height={134} fill="#4A5568" />
  </g>
);

const CostalBox: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  const vaiven = Math.sin(frame / 22 + x) * 3;
  return (
    <g transform={`rotate(${vaiven} ${x} -1100)`}>
      <path d={`M ${x} -1100 V -900`} stroke="#5B6678" strokeWidth={8} />
      <rect x={x - 90} y={-900} width={180} height={520} rx={70} fill="#E5484D" />
      <rect x={x - 90} y={-800} width={180} height={34} fill="#C73A3F" />
      <rect x={x - 90} y={-520} width={180} height={34} fill="#C73A3F" />
    </g>
  );
};

const LetreroGym: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 330} y={-1060} width={660} height={170} rx={34} fill="#3D8BE5" />
    <text x={x} y={-940} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={120} fill="#FFFFFF">
      GYM
    </text>
    <Mancuerna x={x - 240} y={-975} tam={34} color="#F2C84B" />
    <Mancuerna x={x + 240} y={-975} tam={34} color="#F2C84B" />
  </g>
);

/** Brillo que recorre los espejos. */
const Espejos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <rect x={-3300} y={-1080} width={6600} height={760} fill="#DFF3F7" />
      {repetir(-3300, 3300, 400).map((x, i) => (
        <g key={x}>
          <rect x={x + 6} y={-1080} width={8} height={760} fill="#B8D8DE" />
          <path
            d={`M ${x + 80 + ((frame * 3 + i * 90) % 400) - 200} -1080 l 90 0 l -140 760 l -90 0 Z`}
            fill="#FFFFFF"
            opacity={0.35}
          />
        </g>
      ))}
      <rect x={-3300} y={-1100} width={6600} height={24} fill="#A9CBC4" />
    </>
  );
};

/** Gimnasio de barrio (interior), de día. */
export const FondoGimnasio: React.FC = () => (
  <>
    {/* Cielo: se ve por los ventanales */}
    <EnPantalla>
      <Cielo arriba="#7EC8F2" abajo="#D9F1FF" />
    </EnPantalla>

    {/* Afuera: nubes y edificios lejanos (solo asoman por los ventanales) */}
    <Capa p={0.1}>
      <Dibujo>
        <NubesDeriva semilla="gym" cantidad={8} yMin={-2300} yMax={-1700} velocidad={0.4} />
      </Dibujo>
    </Capa>
    <Capa p={0.3}>
      <Dibujo>
        {repetir(-3300, 3300, 260).map((x, i) => (
          <rect
            key={x}
            x={x}
            y={-1200 - random(`gym-ed-${i}`) * 500}
            width={220}
            height={2400}
            rx={10}
            fill={i % 2 ? "#A9C2E8" : "#B9CDEE"}
          />
        ))}
      </Dibujo>
    </Capa>

    {/* Pared con ventanales, espejos y aparatos */}
    <Capa p={0.75}>
      <Dibujo>
        {/* pared: arriba de los ventanales, entre ventanales y abajo (sin tapar los huecos) */}
        <rect x={-3300} y={-4400} width={6600} height={2510} fill={PARED} />
        {repetir(-BLOQUE, BLOQUE, BLOQUE).map((dx) => (
          <React.Fragment key={dx}>
            <rect x={dx - BLOQUE / 2} y={-1900} width={MURO} height={800} fill={PARED} />
            <rect x={dx + 1230} y={-1900} width={MURO} height={800} fill={PARED} />
            <Ventanal x={dx} />
          </React.Fragment>
        ))}
        <rect x={-3300} y={-1120} width={6600} height={3500} fill={PARED} />
        <Espejos />
        <rect x={-3300} y={-320} width={6600} height={2700} fill="#B3D4CD" />
        <rect x={-3300} y={-320} width={6600} height={16} fill="#9CC4BC" />
        {repetir(-BLOQUE, BLOQUE, BLOQUE).map((dx) => (
          <React.Fragment key={dx}>
            <LetreroGym x={dx} />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>

    {/* Piso de hule y aparatos junto a los personajes */}
    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-50} width={6600} height={2500} fill={COLOR_BASE_GIMNASIO} />
        <rect x={-3300} y={-66} width={6600} height={20} fill="#6E85AB" />
        {repetir(-3300, 3300, 240).map((x) => (
          <rect key={x} x={x} y={-50} width={6} height={2500} fill="#8299BD" />
        ))}
        {repetir(-BLOQUE, BLOQUE, BLOQUE).map((dx) => (
          <React.Fragment key={dx}>
            {/* colchonetas */}
            <rect x={dx - 1350} y={-30} width={900} height={70} rx={20} fill="#5FB36B" />
            <rect x={dx + 500} y={-30} width={900} height={70} rx={20} fill="#F2C84B" />
            <RackMancuernas x={dx - 900} />
            <BancaBarra x={dx + 950} />
            <CostalBox x={dx + 1680} />
            {/* botellas de agua en el piso */}
            <rect x={dx - 470} y={-110} width={36} height={80} rx={12} fill="#7CC7FF" opacity={0.9} />
            <rect x={dx - 462} y={-128} width={20} height={20} rx={4} fill="#3D8BE5" />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>
  </>
);
