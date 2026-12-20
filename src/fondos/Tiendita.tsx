import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Capa, Dibujo, EnPantalla } from "../componentes/escena/Escena";
import { FUENTE_TITULO } from "../componentes/fuentes";
import { repetir } from "./comun";

/*
 * TIENDITA DE DON TOÑO (qps-006), interior. Se repite en bloques de 2600 px. En el bloque central (con la cámara en
 * su encuadre base): anaqueles en x ≈ −900 y −250, refri de refrescos en x ≈ 400, puerta con cortina de tiras en
 * x ≈ 1050 y el mostrador (con caja registradora y frasco de dulces) en x ≈ −1100 sobre el piso.
 * Todo genérico: productos de colores sin marcas.
 */

export const COLOR_BASE_TIENDITA = "#E3D2B4";

const PARED = "#F6D77A";
const COLORES = ["#E5484D", "#3D8BE5", "#F2C84B", "#5FB36B", "#AF7AC5", "#F28C38", "#3FB8AF", "#FF8FA3"];

const Producto: React.FC<{ x: number; y: number; semilla: string }> = ({ x, y, semilla }) => {
  const tipo = Math.floor(random(`${semilla}-t`) * 4);
  const color = COLORES[Math.floor(random(`${semilla}-c`) * COLORES.length)];
  switch (tipo) {
    case 0: // lata
      return (
        <g>
          <rect x={x - 22} y={y - 70} width={44} height={70} rx={6} fill={color} />
          <rect x={x - 22} y={y - 50} width={44} height={24} fill="#FFFFFF" opacity={0.75} />
          <ellipse cx={x} cy={y - 70} rx={22} ry={6} fill="#D7DCE4" />
        </g>
      );
    case 1: // caja
      return (
        <g>
          <rect x={x - 32} y={y - 110} width={64} height={110} rx={4} fill={color} />
          <circle cx={x} cy={y - 66} r={16} fill="#FFFFFF" opacity={0.8} />
        </g>
      );
    case 2: // bolsa de frituras
      return (
        <g>
          <path d={`M ${x - 34} ${y} L ${x - 30} ${y - 96} Q ${x} ${y - 108} ${x + 30} ${y - 96} L ${x + 34} ${y} Z`} fill={color} />
          <path d={`M ${x - 30} ${y - 96} l 6 -8 l 6 8 l 6 -8 l 6 8 l 6 -8 l 6 8 l 6 -8 l 6 8 l 6 -8 l 6 8`} stroke={color} strokeWidth={6} fill="none" />
          <ellipse cx={x} cy={y - 50} rx={18} ry={22} fill="#FFE98A" />
        </g>
      );
    default: // botella
      return (
        <g>
          <rect x={x - 20} y={y - 90} width={40} height={90} rx={12} fill={color} opacity={0.9} />
          <rect x={x - 9} y={y - 122} width={18} height={36} rx={6} fill={color} opacity={0.9} />
          <rect x={x - 11} y={y - 130} width={22} height={12} rx={4} fill="#FFFFFF" />
          <rect x={x - 20} y={y - 60} width={40} height={20} fill="#FFFFFF" opacity={0.7} />
        </g>
      );
  }
};

const Anaquel: React.FC<{ x: number; semilla: string }> = ({ x, semilla }) => {
  const repisas = [-860, -640, -420, -200];
  return (
    <g>
      <rect x={x - 290} y={-1100} width={580} height={1060} rx={10} fill="#B07A4F" />
      <rect x={x - 270} y={-1080} width={540} height={1020} fill="#E9C98F" />
      {repisas.map((ry, i) => (
        <g key={ry}>
          {repetir(x - 230, x + 230, 76).map((px, k) => (
            <Producto key={px} x={px} y={ry} semilla={`${semilla}-${i}-${k}`} />
          ))}
          <rect x={x - 280} y={ry} width={560} height={22} rx={4} fill="#9A6440" />
        </g>
      ))}
    </g>
  );
};

const Refri: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 230} y={-1160} width={460} height={1120} rx={30} fill="#E5484D" />
    <rect x={x - 200} y={-1130} width={400} height={130} rx={18} fill="#FFFFFF" />
    <text x={x} y={-1042} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={84} fill="#3D8BE5">
      ¡FRÍO!
    </text>
    <rect x={x - 190} y={-970} width={380} height={860} rx={16} fill="#BFE9FA" />
    {[-800, -580, -360].map((ry, i) => (
      <g key={ry}>
        {repetir(x - 150, x + 150, 60).map((px, k) => (
          <g key={px}>
            <rect x={px - 18} y={ry - 110} width={36} height={110} rx={10} fill={COLORES[(i * 3 + k) % COLORES.length]} opacity={0.85} />
            <rect x={px - 8} y={ry - 136} width={16} height={30} rx={5} fill={COLORES[(i * 3 + k) % COLORES.length]} opacity={0.85} />
          </g>
        ))}
        <rect x={x - 190} y={ry} width={380} height={12} fill="#FFFFFF" opacity={0.8} />
      </g>
    ))}
    <rect x={x - 160} y={-940} width={30} height={800} rx={15} fill="#FFFFFF" opacity={0.35} />
    <rect x={x + 170} y={-640} width={14} height={160} rx={7} fill="#C93C3C" />
  </g>
);

const Puerta: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={x - 240} y={-1120} width={480} height={1080} rx={12} fill="#8A5A3C" />
      <rect x={x - 210} y={-1090} width={420} height={1050} fill="#BFE7FB" />
      <rect x={x - 210} y={-300} width={420} height={260} fill="#EADFCB" />
      {repetir(x - 200, x + 200, 30).map((sx, i) => {
        const vaiven = Math.sin(frame / 14 + i * 0.7) * 10;
        return (
          <path
            key={sx}
            d={`M ${sx} -1090 Q ${sx + vaiven * 0.5} -600 ${sx + vaiven} -60`}
            stroke={COLORES[i % COLORES.length]}
            strokeWidth={20}
            strokeLinecap="round"
            opacity={0.9}
          />
        );
      })}
    </g>
  );
};

const PapelPicado: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <path d="M -3300 -1400 H 3300" stroke="#8A5A3C" strokeWidth={4} />
      {repetir(-3300, 3300, 110).map((x, i) => {
        const vaiven = Math.sin(frame / 10 + i) * 4;
        const c = COLORES[i % COLORES.length];
        return (
          <g key={x} transform={`rotate(${vaiven} ${x} -1400)`}>
            <path d={`M ${x - 44} -1400 H ${x + 44} V -1300 L ${x + 30} -1286 L ${x + 15} -1300 L ${x} -1286 L ${x - 15} -1300 L ${x - 30} -1286 L ${x - 44} -1300 Z`} fill={c} />
            <circle cx={x - 16} cy={-1360} r={9} fill={PARED} />
            <circle cx={x + 16} cy={-1360} r={9} fill={PARED} />
            <path d={`M ${x - 8} -1330 L ${x} -1342 L ${x + 8} -1330 Z`} fill={PARED} />
          </g>
        );
      })}
    </>
  );
};

const Mostrador: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {/* frasco de dulces */}
    <rect x={x - 250} y={-560} width={130} height={150} rx={30} fill="#DDF3FF" opacity={0.9} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <circle key={i} cx={x - 225 + (i % 4) * 26} cy={-440 - Math.floor(i / 4) * 34} r={14} fill={COLORES[i]} />
    ))}
    <rect x={x - 240} y={-585} width={110} height={30} rx={8} fill="#E5484D" />
    {/* caja registradora */}
    <path d={`M ${x + 60} -410 L ${x + 90} -560 H ${x + 290} L ${x + 300} -410 Z`} fill="#3FB8AF" />
    <rect x={x + 110} y={-540} width={160} height={50} rx={6} fill="#2D3A4D" />
    <text x={x + 190} y={-502} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={36} fill="#B4F08C">
      $0.50
    </text>
    {[0, 1, 2].map((i) => (
      <rect key={i} x={x + 110 + i * 56} y={-474} width={44} height={22} rx={5} fill="#FFFFFF" />
    ))}
    {/* mueble */}
    <rect x={x - 370} y={-410} width={740} height={370} rx={14} fill="#B07A4F" />
    <rect x={x - 390} y={-430} width={780} height={40} rx={12} fill="#C98F5E" />
    <rect x={x - 330} y={-360} width={300} height={270} rx={10} fill="#9A6440" />
    <rect x={x + 30} y={-360} width={300} height={270} rx={10} fill="#9A6440" />
  </g>
);

const Foco: React.FC<{ x: number }> = ({ x }) => {
  const frame = useCurrentFrame();
  const vaiven = Math.sin(frame / 20) * 4;
  return (
    <g transform={`rotate(${vaiven} ${x} -1600)`}>
      <path d={`M ${x} -1600 V -1210`} stroke="#3D4A5C" strokeWidth={6} />
      <circle cx={x} cy={-1160} r={90} fill="#FFF3B0" opacity={0.3} />
      <circle cx={x} cy={-1170} r={38} fill="#FFF6C9" />
      <rect x={x - 16} y={-1222} width={32} height={22} fill="#8C96A6" />
    </g>
  );
};

/** Tiendita de abarrotes de Don Toño (interior). */
export const FondoTiendita: React.FC = () => (
  <>
    <EnPantalla style={{ backgroundColor: PARED }}>{null}</EnPantalla>

    {/* Pared del fondo */}
    <Capa p={0.6}>
      <Dibujo>
        <rect x={-3300} y={-3400} width={6600} height={5800} fill={PARED} />
        {repetir(-3300, 3300, 140).map((x) => (
          <rect key={x} x={x} y={-3400} width={60} height={5800} fill="#F1CC64" opacity={0.5} />
        ))}
        <rect x={-3300} y={-1640} width={6600} height={40} fill="#E9B94F" />
        <rect x={-3300} y={-300} width={6600} height={2700} fill="#3FB8AF" />
        <rect x={-3300} y={-300} width={6600} height={18} fill="#35A39B" />
      </Dibujo>
    </Capa>

    {/* Anaqueles, refri, puerta y adornos */}
    <Capa p={0.8}>
      <Dibujo>
        <PapelPicado />
        {repetir(-2600, 2600, 2600).map((dx) => (
          <React.Fragment key={dx}>
            <Anaquel x={dx - 900} semilla={`an-a-${dx}`} />
            <Anaquel x={dx - 250} semilla={`an-b-${dx}`} />
            <Refri x={dx + 400} />
            <Puerta x={dx + 1050} />
            <g>
              <rect x={dx - 1100} y={-1290} width={1060} height={150} rx={20} fill="#E5484D" />
              <text x={dx - 570} y={-1190} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={80} fill="#FFF3B0">
                ABARROTES «DON TOÑO»
              </text>
            </g>
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>

    {/* Piso de mosaico y mostrador */}
    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-60} width={6600} height={2500} fill={COLOR_BASE_TIENDITA} />
        {repetir(-60, 2300, 140).flatMap((y, f) =>
          repetir(-3300, 3300, 140).map((x, c) => ((f + c) % 2 ? <rect key={`${x}/${y}`} x={x} y={y} width={140} height={140} fill="#D2BC96" /> : null)),
        )}
        <rect x={-3300} y={-76} width={6600} height={20} fill="#B07A4F" />
        {repetir(-2600, 2600, 2600).map((dx) => (
          <React.Fragment key={dx}>
            <Mostrador x={dx - 1250} />
            <Foco x={dx - 500} />
            <Foco x={dx + 700} />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>
  </>
);
