import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { repetir } from "./comun";

/*
 * COMEDOR (qps-010): sala-comedor de casa familiar, de noche. Se repite en bloques de 2800 px. En el bloque central
 * (con la cámara en su encuadre base): cuadros de la familia (con la foto de bodas) en x ≈ −1050, vitrina con la
 * vajilla "de las visitas" en x ≈ −450, lámpara colgante en x ≈ 0, ventana de noche en x ≈ 350, reloj de pared en
 * x ≈ 700 y la puerta de la calle en x ≈ 1050. El centro (−700..700) queda libre para los personajes.
 * La mesa (`MesaComedor`), el árbol (`ArbolNavidad`) y demás adornos van como objetos en cada escena, así el fondo
 * sirve todo el año.
 */

export const COLOR_BASE_COMEDOR = "#D9B48A";

const PARED = "#BFE3CF";
const RAYA = "#AED8C1";
const LAMBRIN = "#E8B987";

const Cuadro: React.FC<{ x: number; y: number; ancho: number; alto: number; marco: string; children?: React.ReactNode }> = ({
  x,
  y,
  ancho,
  alto,
  marco,
  children,
}) => (
  <g>
    <rect x={x - ancho / 2 - 18} y={y - alto / 2 - 18} width={ancho + 36} height={alto + 36} rx={10} fill={marco} />
    <rect x={x - ancho / 2} y={y - alto / 2} width={ancho} height={alto} rx={4} fill="#FFF6E4" />
    {children}
  </g>
);

/** Cabecita sonriente para las fotos de la pared. */
const Cabecita: React.FC<{ x: number; y: number; r: number; piel: string; pelo: string; velo?: boolean }> = ({ x, y, r, piel, pelo, velo }) => (
  <g>
    {velo ? <path d={`M ${x - r * 1.1} ${y - r * 0.3} Q ${x} ${y - r * 1.8} ${x + r * 1.1} ${y - r * 0.3} L ${x + r * 1.5} ${y + r * 2.4} H ${x - r * 1.5} Z`} fill="#FFFFFF" opacity={0.9} /> : null}
    <rect x={x - r * 0.9} y={y + r * 0.8} width={r * 1.8} height={r * 1.6} rx={r * 0.6} fill={velo ? "#FFFFFF" : "#3D4A5C"} />
    <circle cx={x} cy={y} r={r} fill={piel} />
    <path d={`M ${x - r} ${y - r * 0.1} Q ${x - r} ${y - r * 1.2} ${x} ${y - r * 1.1} Q ${x + r} ${y - r * 1.2} ${x + r} ${y - r * 0.1} Q ${x} ${y - r * 0.7} ${x - r} ${y - r * 0.1} Z`} fill={pelo} />
    <circle cx={x - r * 0.35} cy={y + r * 0.05} r={r * 0.11} fill="#1F1B2E" />
    <circle cx={x + r * 0.35} cy={y + r * 0.05} r={r * 0.11} fill="#1F1B2E" />
    <path d={`M ${x - r * 0.35} ${y + r * 0.4} Q ${x} ${y + r * 0.7} ${x + r * 0.35} ${y + r * 0.4}`} stroke="#1F1B2E" strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
  </g>
);

const Cuadros: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {/* foto de bodas de los papás */}
    <Cuadro x={x} y={-1020} ancho={300} alto={360} marco="#C9A227">
      <rect x={x - 150} y={-1200} width={300} height={360} fill="#F7E3EC" />
      <Cabecita x={x - 55} y={-1060} r={44} piel="#E8B48C" pelo="#3B2A1E" />
      <Cabecita x={x + 55} y={-1050} r={42} piel="#F1C9A5" pelo="#5A3E2B" velo />
      <path d={`M ${x - 30} -930 q 30 -26 60 0`} stroke="#E5484D" strokeWidth={8} fill="none" />
    </Cuadro>
    {/* fotos chicas */}
    <Cuadro x={x - 280} y={-1180} ancho={150} alto={180} marco="#B07A4F">
      <rect x={x - 355} y={-1270} width={150} height={180} fill="#DDEFFF" />
      <Cabecita x={x - 280} y={-1190} r={36} piel="#E8B48C" pelo="#C9C9C9" />
    </Cuadro>
    <Cuadro x={x - 270} y={-860} ancho={170} alto={130} marco="#9A6440">
      <rect x={x - 355} y={-925} width={170} height={130} fill="#FFF1B8" />
      <Cabecita x={x - 300} y={-870} r={26} piel="#F1C9A5" pelo="#3B2A1E" />
      <Cabecita x={x - 240} y={-866} r={24} piel="#D9A27A" pelo="#1F1B2E" />
    </Cuadro>
    <Cuadro x={x + 270} y={-1160} ancho={140} alto={140} marco="#9A6440">
      <rect x={x + 200} y={-1230} width={140} height={140} fill="#E6DCFF" />
      <Cabecita x={x + 270} y={-1166} r={34} piel="#F4C7A1" pelo="#7A4B2A" />
    </Cuadro>
  </g>
);

const Vitrina: React.FC<{ x: number }> = ({ x }) => {
  const platos = ["#FFFFFF", "#F7E3EC", "#DDEFFF", "#FFF1B8"];
  return (
    <g>
      <rect x={x - 250} y={-1180} width={500} height={1110} rx={16} fill="#9A6440" />
      <path d={`M ${x - 270} -1180 H ${x + 270} L ${x + 240} -1240 H ${x - 240} Z`} fill="#8A5A3C" />
      <rect x={x - 220} y={-1150} width={440} height={720} rx={8} fill="#D8F0F5" />
      {[-950, -720, -490].map((ry, i) => (
        <g key={ry}>
          {repetir(x - 170, x + 170, 85).map((px, k) =>
            (i + k) % 2 ? (
              <g key={px}>
                <ellipse cx={px} cy={ry - 60} rx={38} ry={58} fill={platos[(i + k) % 4]} />
                <ellipse cx={px} cy={ry - 60} rx={24} ry={38} fill="none" stroke="#7FB7E6" strokeWidth={4} />
              </g>
            ) : (
              <g key={px}>
                <path d={`M ${px - 26} ${ry - 60} h 52 l -6 56 h -40 Z`} fill={platos[(i + k + 1) % 4]} />
                <path d={`M ${px + 26} ${ry - 50} q 20 4 8 24`} stroke={platos[(i + k + 1) % 4]} strokeWidth={8} fill="none" />
              </g>
            ),
          )}
          <rect x={x - 220} y={ry} width={440} height={14} fill="#C98F5E" />
        </g>
      ))}
      {/* reflejo del vidrio y división de las puertas */}
      <path d={`M ${x} -1150 V -430`} stroke="#9A6440" strokeWidth={12} />
      <path d={`M ${x - 200} -760 L ${x - 120} -1120 M ${x + 40} -760 L ${x + 110} -1080`} stroke="#FFFFFF" strokeWidth={18} opacity={0.35} strokeLinecap="round" />
      {/* cajones */}
      <rect x={x - 220} y={-400} width={440} height={140} rx={8} fill="#B07A4F" />
      <rect x={x - 220} y={-240} width={440} height={140} rx={8} fill="#B07A4F" />
      <circle cx={x - 60} cy={-330} r={12} fill="#F2C84B" />
      <circle cx={x + 60} cy={-330} r={12} fill="#F2C84B" />
      <circle cx={x - 60} cy={-170} r={12} fill="#F2C84B" />
      <circle cx={x + 60} cy={-170} r={12} fill="#F2C84B" />
    </g>
  );
};

const Ventana: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  const y = -900;
  return (
    <g>
      <defs>
        <clipPath id={`vidrio-comedor-${x}`}>
          <rect x={x - 220} y={y - 230} width={440} height={460} rx={12} />
        </clipPath>
      </defs>
      <rect x={x - 252} y={y - 262} width={504} height={524} rx={20} fill="#FFFFFF" />
      <g clipPath={`url(#vidrio-comedor-${x})`}>
        <rect x={x - 220} y={y - 230} width={440} height={460} fill="#2E3A78" />
        <rect x={x - 220} y={y - 20} width={440} height={250} fill="#3B4A8C" />
        <circle cx={x + 120} cy={y - 140} r={44} fill="#FFF6C9" />
        <circle cx={x + 136} cy={y - 150} r={40} fill="#2E3A78" />
        {new Array(12).fill(0).map((_, i) => {
          const sx = x - 200 + random(`com-est-x-${i}`) * 400;
          const sy = y - 220 + random(`com-est-y-${i}`) * 180;
          return <circle key={i} cx={sx} cy={sy} r={3 + random(`com-est-r-${i}`) * 3} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.abs(Math.sin(frame / 15 + i))} />;
        })}
        {/* casas de enfrente con luces */}
        <rect x={x - 230} y={y + 40} width={180} height={200} fill="#232C5E" />
        <path d={`M ${x - 240} ${y + 44} L ${x - 140} ${y - 30} L ${x - 40} ${y + 44} Z`} fill="#232C5E" />
        <rect x={x + 10} y={y + 70} width={220} height={170} fill="#283266" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={x - 200 + i * 52} y={y + 100} width={34} height={40} rx={4} fill="#FFE07A" opacity={(Math.floor(frame / 20) + i) % 3 ? 0.9 : 0.5} />
        ))}
        <rect x={x + 60} y={y + 120} width={44} height={50} rx={4} fill="#FFE07A" opacity={0.85} />
        <rect x={x + 150} y={y + 120} width={44} height={50} rx={4} fill="#FFB0C8" opacity={0.85} />
      </g>
      <rect x={x - 10} y={y - 230} width={20} height={460} fill="#FFFFFF" />
      <rect x={x - 220} y={y - 8} width={440} height={16} fill="#FFFFFF" />
      {/* cortinas */}
      {[-1, 1].map((s) => (
        <path
          key={s}
          d={`M ${x + s * 230} ${y - 300} Q ${x + s * 300} ${y} ${x + s * 250} ${y + 300} L ${x + s * 340} ${y + 300} Q ${x + s * 360} ${y} ${x + s * 330} ${y - 300} Z`}
          fill="#F28C8C"
        />
      ))}
      <rect x={x - 360} y={y - 320} width={720} height={26} rx={13} fill="#9A6440" />
      <rect x={x - 270} y={y + 262} width={540} height={30} rx={8} fill="#F6EEDC" />
    </g>
  );
};

const Reloj: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const pendulo = Math.sin(frame / 9) * 14;
  return (
    <g>
      <rect x={x - 70} y={y - 120} width={140} height={360} rx={40} fill="#9A6440" />
      <circle cx={x} cy={y - 40} r={62} fill="#FFF6E4" />
      {repetir(0, 330, 30).map((a) => (
        <circle key={a} cx={x + Math.sin((a * Math.PI) / 180) * 48} cy={y - 40 - Math.cos((a * Math.PI) / 180) * 48} r={5} fill="#5A3E2B" />
      ))}
      <path d={`M ${x} ${y - 40} L ${x} ${y - 86}`} stroke="#1F1B2E" strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${x} ${y - 40} L ${x + 28} ${y - 54}`} stroke="#1F1B2E" strokeWidth={10} strokeLinecap="round" />
      <g transform={`rotate(${pendulo} ${x} ${y + 40})`}>
        <path d={`M ${x} ${y + 40} V ${y + 170}`} stroke="#C9A227" strokeWidth={6} />
        <circle cx={x} cy={y + 180} r={22} fill="#F2C84B" />
      </g>
    </g>
  );
};

const Puerta: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 230} y={-1160} width={460} height={1100} rx={14} fill="#F6EEDC" />
    <rect x={x - 200} y={-1130} width={400} height={1070} rx={8} fill="#B5653A" />
    <rect x={x - 160} y={-1080} width={140} height={420} rx={10} fill="#A3582F" />
    <rect x={x + 20} y={-1080} width={140} height={420} rx={10} fill="#A3582F" />
    <rect x={x - 160} y={-600} width={140} height={480} rx={10} fill="#A3582F" />
    <rect x={x + 20} y={-600} width={140} height={480} rx={10} fill="#A3582F" />
    <circle cx={x + 150} cy={-560} r={20} fill="#F2C84B" />
    <rect x={x - 260} y={-80} width={520} height={30} rx={8} fill="#8A5A3C" />
  </g>
);

const Lampara: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  const vaiven = Math.sin(frame / 24) * 2;
  return (
    <g transform={`rotate(${vaiven} ${x} -2200)`}>
      <path d={`M ${x} -2200 V -1500`} stroke="#5A3E2B" strokeWidth={8} />
      <circle cx={x} cy={-1380} r={200} fill="#FFF3B0" opacity={0.18} />
      <path d={`M ${x - 170} -1380 Q ${x} -1560 ${x + 170} -1380 Z`} fill="#F28C38" />
      <rect x={x - 170} y={-1392} width={340} height={20} rx={10} fill="#E07A2E" />
      <ellipse cx={x} cy={-1372} rx={60} ry={22} fill="#FFF6C9" />
    </g>
  );
};

const Planta: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {[-60, -25, 10, 45].map((d, i) => (
      <path key={d} d={`M ${x} -200 Q ${x + d * 2} -500 ${x + d * 4} ${-560 - (i % 2) * 80}`} stroke="#5FB36B" strokeWidth={26} fill="none" strokeLinecap="round" />
    ))}
    <ellipse cx={x - 120} cy={-480} rx={70} ry={34} fill="#6CC478" transform={`rotate(-30 ${x - 120} -480)`} />
    <ellipse cx={x + 140} cy={-500} rx={70} ry={34} fill="#79D184" transform={`rotate(30 ${x + 140} -500)`} />
    <path d={`M ${x - 110} -230 L ${x - 80} -40 H ${x + 80} L ${x + 110} -230 Z`} fill="#E07A5F" />
    <rect x={x - 124} y={-250} width={248} height={36} rx={10} fill="#C9654B" />
  </g>
);

/** Sala-comedor de la casa de la familia (interior, de noche). */
export const FondoComedor: React.FC = () => (
  <>
    <EnPantalla style={{ backgroundColor: PARED }}>{null}</EnPantalla>

    {/* Pared con papel tapiz, lambrín y todo lo colgado */}
    <Capa p={0.85}>
      <Dibujo>
        <rect x={-3300} y={-3400} width={6600} height={5800} fill={PARED} />
        {repetir(-3300, 3300, 160).map((x) => (
          <rect key={x} x={x} y={-3400} width={50} height={5800} fill={RAYA} opacity={0.7} />
        ))}
        {repetir(-3300, 3300, 160).map((x) => (
          <circle key={x} cx={x + 105} cy={-1500} r={10} fill="#FFFFFF" opacity={0.5} />
        ))}
        <rect x={-3300} y={-1640} width={6600} height={30} fill="#9FCDB4" />
        <rect x={-3300} y={-420} width={6600} height={2800} fill={LAMBRIN} />
        <rect x={-3300} y={-440} width={6600} height={26} rx={6} fill="#C98F5E" />
        {repetir(-3300, 3300, 120).map((x) => (
          <rect key={x} x={x} y={-400} width={8} height={2800} fill="#D9A877" />
        ))}
        {repetir(-2800, 2800, 2800).map((dx) => (
          <React.Fragment key={dx}>
            <Cuadros x={dx - 1050} />
            <Vitrina x={dx - 450} />
            <Ventana x={dx + 350} />
            <Reloj x={dx + 700} y={-1120} />
            <Puerta x={dx + 1050} />
            <Planta x={dx + 1400} />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>

    {/* Piso de mosaico, zoclo y lámpara */}
    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-70} width={6600} height={2600} fill={COLOR_BASE_COMEDOR} />
        {repetir(-70, 2300, 130).flatMap((y, f) =>
          repetir(-3300, 3300, 130).map((x, c) => ((f + c) % 2 ? <rect key={`${x}/${y}`} x={x} y={y} width={130} height={130} fill="#CFA67A" /> : null)),
        )}
        <rect x={-3300} y={-90} width={6600} height={30} fill="#8A5A3C" />
        <ellipse cx={0} cy={70} rx={620} ry={80} fill="#C0504D" />
        <ellipse cx={0} cy={70} rx={540} ry={62} fill="none" stroke="#F2C84B" strokeWidth={10} strokeDasharray="34 20" />
        {repetir(-2800, 2800, 2800).map((dx) => (
          <Lampara key={dx} x={dx} />
        ))}
      </Dibujo>
    </Capa>
  </>
);
