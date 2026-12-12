import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { Cielo, NubesDeriva, repetir } from "./comun";

export const COLOR_BASE_CIUDAD = "#BFE7FB";

const EdificioLejano: React.FC<{ x: number; ancho: number; alto: number; color: string }> = ({ x, ancho, alto, color }) => (
  <g>
    <rect x={x} y={-250 - alto} width={ancho} height={alto + 2500} fill={color} />
    {alto > 380 ? <rect x={x + ancho / 2 - 4} y={-250 - alto - 70} width={8} height={70} fill={color} /> : null}
  </g>
);

const PASTELES = ["#F29E96", "#F6C56E", "#8FD0BA", "#AFA0DE", "#F5B3C8", "#86C3E8"];

const EdificioMedio: React.FC<{ x: number; i: number }> = ({ x, i }) => {
  const ancho = 220 + Math.round(random(`em-a-${i}`) * 160);
  const alto = 420 + Math.round(random(`em-h-${i}`) * 520);
  const color = PASTELES[i % PASTELES.length];
  const base = -170;
  const top = base - alto;
  const cols = Math.max(2, Math.floor((ancho - 40) / 62));
  const filas = Math.floor((alto - 90) / 84);
  const ventanas: React.ReactNode[] = [];
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      const vx = x + 28 + c * ((ancho - 56) / cols) + 6;
      const vy = top + 60 + f * 84;
      const brillo = random(`em-v-${i}-${f}-${c}`) > 0.75;
      ventanas.push(
        <rect key={`${f}-${c}`} x={vx} y={vy} width={(ancho - 56) / cols - 12} height={48} rx={6} fill={brillo ? "#FFF6D0" : "#FFFFFF"} opacity={brillo ? 0.95 : 0.55} />,
      );
    }
  }
  return (
    <g>
      <rect x={x} y={top} width={ancho} height={alto + 2400} fill={color} />
      <rect x={x - 10} y={top - 18} width={ancho + 20} height={26} rx={6} fill={color} style={{ filter: "brightness(0.88)" }} />
      <rect x={x} y={top + 8} width={ancho} height={10} fill="#000" opacity={0.08} />
      {ventanas}
      {i % 3 === 0 ? <rect x={x + ancho * 0.25} y={top - 70} width={ancho * 0.3} height={52} rx={6} fill={color} style={{ filter: "brightness(0.8)" }} /> : null}
    </g>
  );
};

const Farol: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 9} y={-760} width={18} height={720} rx={9} fill="#3D4A5C" />
    <path d={`M ${x} -740 Q ${x} -800 ${x + 70} -800`} stroke="#3D4A5C" strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d={`M ${x + 40} -800 h 70 l -12 34 h -46 Z`} fill="#3D4A5C" />
    <ellipse cx={x + 75} cy={-764} rx={20} ry={8} fill="#FFF3B0" />
    <rect x={x - 22} y={-60} width={44} height={22} rx={6} fill="#2E3846" />
  </g>
);

const ArbolMaceta: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 10} y={-330} width={20} height={240} fill="#8A5A3C" />
    <circle cx={x - 70} cy={-360} r={85} fill="#5FB36B" />
    <circle cx={x + 60} cy={-380} r={95} fill="#6CC478" />
    <circle cx={x} cy={-460} r={100} fill="#79D184" />
    <circle cx={x + 30} cy={-450} r={40} fill="#8FE09A" opacity={0.7} />
    <rect x={x - 70} y={-110} width={140} height={78} rx={10} fill="#C46A4A" />
    <rect x={x - 80} y={-120} width={160} height={24} rx={8} fill="#D9805E" />
  </g>
);

const Pajaros: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => {
        const x = ((frame * 3.2 + i * 160) % 6400) - 3200;
        const y = -1250 - i * 60 + Math.sin(frame / 10 + i) * 14;
        const aleteo = Math.sin(frame / 3 + i * 2) * 14;
        return (
          <path
            key={i}
            d={`M ${x - 22} ${y - aleteo} Q ${x - 10} ${y - 8} ${x} ${y} Q ${x + 10} ${y - 8} ${x + 22} ${y - aleteo}`}
            stroke="#2D3A4D"
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
    </>
  );
};

/** Ciudad de día: calle al frente, edificios pastel y skyline lejano. */
export const FondoCiudad: React.FC = () => (
  <>
    <EnPantalla>
      <Cielo arriba="#5FBDF2" abajo="#D4F1FF" sol={{ x: "80%", y: "13%", color: "#FFF1A8", tam: 130 }} />
    </EnPantalla>

    <Capa p={0.1}>
      <Dibujo>
        <NubesDeriva semilla="ciudad" cantidad={12} yMin={-2000} yMax={-1050} velocidad={0.6} />
      </Dibujo>
    </Capa>

    <Capa p={0.3}>
      <Dibujo>
        <Pajaros />
        {repetir(-3300, 3200, 150).map((x, i) => (
          <EdificioLejano key={x} x={x} ancho={130 + random(`el-a-${i}`) * 90} alto={220 + random(`el-h-${i}`) * 420} color="#A7D2EA" />
        ))}
        <rect x={-3300} y={-262} width={6600} height={2600} fill="#A7D2EA" />
      </Dibujo>
    </Capa>

    <Capa p={0.6}>
      <Dibujo>
        {repetir(-3400, 3200, 330).map((x, i) => (
          <EdificioMedio key={x} x={x + Math.round(random(`em-dx-${i}`) * 60)} i={i} />
        ))}
        <rect x={-3400} y={-182} width={6800} height={2600} fill="#9CC7A4" />
        {repetir(-3300, 3300, 110).map((x, i) => (
          <circle key={x} cx={x} cy={-182} r={60 + random(`seto-${i}`) * 25} fill="#86BC8F" />
        ))}
      </Dibujo>
    </Capa>

    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-150} width={6600} height={160} fill="#EADFCB" />
        {repetir(-3300, 3300, 160).map((x) => (
          <line key={x} x1={x} y1={-150} x2={x - 30} y2={10} stroke="#D8CAB1" strokeWidth={4} />
        ))}
        <line x1={-3300} y1={-78} x2={3300} y2={-78} stroke="#D8CAB1" strokeWidth={4} />
        <rect x={-3300} y={10} width={6600} height={26} fill="#C7B89E" />
        <rect x={-3300} y={36} width={6600} height={2400} fill="#5B6573" />
        {repetir(-3300, 3300, 260).map((x) => (
          <rect key={x} x={x} y={290} width={140} height={16} rx={8} fill="#F2E6A0" />
        ))}
        {repetir(-3200, 3200, 1600).map((x) => (
          <React.Fragment key={x}>
            <Farol x={x - 820} />
            <ArbolMaceta x={x + 520} />
          </React.Fragment>
        ))}
        <g>
          <rect x={-1180} y={-130} width={44} height={96} rx={14} fill="#E54B4B" />
          <rect x={-1194} y={-140} width={72} height={20} rx={8} fill="#C93C3C" />
          <circle cx={-1158} cy={-150} r={18} fill="#E54B4B" />
        </g>
      </Dibujo>
    </Capa>
  </>
);
