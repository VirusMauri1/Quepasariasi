import React from "react";
import { useCurrentFrame } from "remotion";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { Nube, repetir } from "./comun";

export const COLOR_BASE_CUARTO = "#F3C48C";

const Ventana: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const nx = ((frame * 0.8) % 520) - 260;
  return (
    <g>
      <defs>
        <clipPath id={`vidrio-${x}`}>
          <rect x={x - 230} y={y - 200} width={460} height={400} rx={14} />
        </clipPath>
        <linearGradient id={`cielo-ventana-${x}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#62C2F2" />
          <stop offset="1" stopColor="#CDEEFF" />
        </linearGradient>
      </defs>
      <rect x={x - 262} y={y - 232} width={524} height={464} rx={22} fill="#FFFFFF" />
      <g clipPath={`url(#vidrio-${x})`}>
        <rect x={x - 230} y={y - 200} width={460} height={400} fill={`url(#cielo-ventana-${x})`} />
        <circle cx={x + 120} cy={y - 90} r={46} fill="#FFF1A8" />
        <Nube x={x + nx} y={y - 20} escala={0.55} />
        <Nube x={x + nx - 520} y={y - 20} escala={0.55} />
        <rect x={x - 230} y={y + 110} width={460} height={100} fill="#9FD3A8" />
        <circle cx={x - 120} cy={y + 110} r={70} fill="#86C493" />
        <circle cx={x + 60} cy={y + 120} r={90} fill="#8FCB9B" />
      </g>
      <rect x={x - 8} y={y - 200} width={16} height={400} fill="#FFFFFF" />
      <rect x={x - 230} y={y - 8} width={460} height={16} fill="#FFFFFF" />
      <rect x={x - 290} y={y + 228} width={580} height={30} rx={10} fill="#F4F0E8" />
      <path d={`M ${x - 300} ${y - 250} Q ${x - 240} ${y} ${x - 300} ${y + 250} L ${x - 360} ${y + 250} L ${x - 360} ${y - 250} Z`} fill="#E86A5C" />
      <path d={`M ${x + 300} ${y - 250} Q ${x + 240} ${y} ${x + 300} ${y + 250} L ${x + 360} ${y + 250} L ${x + 360} ${y - 250} Z`} fill="#E86A5C" />
      <rect x={x - 380} y={y - 270} width={760} height={18} rx={9} fill="#8A5A3C" />
    </g>
  );
};

const PosterGalaxia: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`rotate(3 ${x} ${y})`}>
    <rect x={x - 150} y={y - 200} width={300} height={400} rx={8} fill="#2A2157" />
    <circle cx={x} cy={y - 20} r={70} fill="#F2A65A" />
    <ellipse cx={x} cy={y - 20} rx={120} ry={22} fill="none" stroke="#FCD38B" strokeWidth={10} />
    {[[-100, -150], [90, -160], [-80, 120], [110, 90], [20, 150], [-120, 0]].map(([dx, dy], i) => (
      <circle key={i} cx={x + dx} cy={y + dy} r={6} fill="#FFFFFF" />
    ))}
    <rect x={x - 110} y={y + 120} width={220} height={40} rx={6} fill="#FFFFFF" opacity={0.9} />
    <circle cx={x - 128} cy={y - 182} r={9} fill="#E54B4B" />
  </g>
);

const PosterPregunta: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`rotate(-4 ${x} ${y})`}>
    <rect x={x - 100} y={y - 130} width={200} height={260} rx={8} fill="#FFD84D" />
    <text x={x} y={y + 60} textAnchor="middle" fontSize={200} fontWeight={900} fill="#1F1B2E" fontFamily="Arial Black, Arial, sans-serif">
      ?
    </text>
    <circle cx={x} cy={y - 116} r={9} fill="#3D8BE5" />
  </g>
);

const Repisa: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const libros = ["#E54B4B", "#3D8BE5", "#F2C84B", "#5FB36B", "#AF7AC5", "#F28C38"];
  return (
    <g>
      {libros.map((c, i) => (
        <rect key={i} x={x - 160 + i * 42} y={y - 110 + (i % 3) * 10} width={36} height={110 - (i % 3) * 10} rx={4} fill={c} />
      ))}
      <rect x={x + 100} y={y - 70} width={50} height={70} rx={8} fill="#3FB8AF" />
      <circle cx={x + 125} cy={y - 86} r={18} fill="#3FB8AF" />
      <rect x={x - 200} y={y} width={400} height={22} rx={6} fill="#8A5A3C" />
    </g>
  );
};

const Guirnalda: React.FC = () => {
  const frame = useCurrentFrame();
  const colores = ["#FFE066", "#FF8FA3", "#7CF5FF", "#B4F08C"];
  return (
    <g>
      {repetir(-3200, 3000, 400).map((x) => (
        <path key={x} d={`M ${x} -1290 Q ${x + 200} -1200 ${x + 400} -1290`} stroke="#5A4535" strokeWidth={4} fill="none" />
      ))}
      {repetir(-3150, 3200, 100).map((x, i) => {
        const fase = ((x % 400) + 400) % 400;
        const y = -1290 + 90 * 4 * (fase / 400) * (1 - fase / 400) * 0.98;
        const on = Math.floor(frame / 12 + i) % 3 !== 0;
        return (
          <g key={x}>
            {on ? <circle cx={x} cy={y + 18} r={22} fill={colores[i % 4]} opacity={0.35} /> : null}
            <ellipse cx={x} cy={y + 18} rx={11} ry={15} fill={colores[i % 4]} opacity={on ? 1 : 0.55} />
          </g>
        );
      })}
    </g>
  );
};

const Cama: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 330} y={-420} width={40} height={380} rx={14} fill="#8A5A3C" />
    <rect x={x - 300} y={-250} width={620} height={150} rx={20} fill="#FFFFFF" />
    <rect x={x - 300} y={-230} width={620} height={190} rx={24} fill="#3D8BE5" />
    <path d={`M ${x - 300} -200 h 620`} stroke="#5FA0EC" strokeWidth={14} />
    <path d={`M ${x - 300} -150 h 620`} stroke="#5FA0EC" strokeWidth={14} />
    <rect x={x - 285} y={-310} width={170} height={80} rx={30} fill="#F4F0E8" />
    <rect x={x + 300} y={-300} width={34} height={260} rx={12} fill="#8A5A3C" />
  </g>
);

const Escritorio: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 260} y={-330} width={520} height={30} rx={8} fill="#B07A4F" />
    <rect x={x - 240} y={-300} width={26} height={260} fill="#8A5A3C" />
    <rect x={x + 214} y={-300} width={26} height={260} fill="#8A5A3C" />
    <rect x={x + 30} y={-300} width={180} height={150} rx={8} fill="#A06C44" />
    <rect x={x + 50} y={-270} width={140} height={14} rx={7} fill="#C9935F" />
    <rect x={x - 150} y={-560} width={260} height={180} rx={14} fill="#2D3A4D" />
    <rect x={x - 135} y={-545} width={230} height={150} rx={8} fill="#7CF5FF" opacity={0.85} />
    <rect x={x - 40} y={-380} width={40} height={50} fill="#2D3A4D" />
    <rect x={x - 90} y={-340} width={140} height={12} rx={6} fill="#2D3A4D" />
    <rect x={x + 150} y={-420} width={16} height={90} fill="#3D4A5C" />
    <path d={`M ${x + 158} -420 L ${x + 110} -480`} stroke="#3D4A5C" strokeWidth={12} strokeLinecap="round" />
    <path d={`M ${x + 70} -500 l 60 -20 l 20 50 l -60 20 Z`} fill="#F2C84B" />
  </g>
);

/** El cuarto de Tito: pared con ventana, pósters, guirnalda de luces, cama y escritorio. */
export const FondoCuarto: React.FC = () => (
  <>
    <Capa p={0.85}>
      <Dibujo>
        <rect x={-3300} y={-3400} width={6600} height={5600} fill="#F6C98F" />
        {repetir(-3300, 3300, 140).map((x) => (
          <rect key={x} x={x} y={-3400} width={60} height={5600} fill="#F1BC7C" opacity={0.55} />
        ))}
        <rect x={-3300} y={-1420} width={6600} height={26} fill="#E9AE6E" />
        <Guirnalda />
        {repetir(-3200, 3200, 3200).map((dx) => (
          <React.Fragment key={dx}>
            <Ventana x={dx - 560} y={-860} />
            <PosterGalaxia x={dx + 470} y={-940} />
            <PosterPregunta x={dx + 860} y={-1020} />
            <Repisa x={dx + 40} y={-640} />
            <rect x={dx + 1400} y={-1180} width={320} height={1180} rx={10} fill="#D9905A" />
            <circle cx={dx + 1670} cy={-580} r={16} fill="#F2C84B" />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>

    <Capa p={1}>
      <Dibujo>
        <rect x={-3300} y={-70} width={6600} height={2600} fill="#C98F5E" />
        {repetir(-70, 2000, 90).map((y, i) => (
          <line key={y} x1={-3300} y1={y + 45} x2={3300} y2={y + 45} stroke="#B67D4E" strokeWidth={5} opacity={i % 2 ? 0.7 : 1} />
        ))}
        {repetir(-3300, 3300, 300).map((x, i) => (
          <line key={x} x1={x + (i % 2) * 150} y1={-25} x2={x + (i % 2) * 150} y2={2000} stroke="#B67D4E" strokeWidth={4} opacity={0.5} />
        ))}
        <rect x={-3300} y={-100} width={6600} height={36} fill="#FBF3E6" />
        <rect x={-3300} y={-66} width={6600} height={6} fill="#E3D5BF" />
        <ellipse cx={0} cy={60} rx={560} ry={78} fill="#7FB7E6" />
        <ellipse cx={0} cy={60} rx={480} ry={60} fill="none" stroke="#B8D9F5" strokeWidth={10} strokeDasharray="30 22" />
        {repetir(-3200, 3200, 3200).map((dx) => (
          <React.Fragment key={dx}>
            <Cama x={dx - 980} />
            <Escritorio x={dx + 900} />
          </React.Fragment>
        ))}
      </Dibujo>
    </Capa>

    <Capa p={1.25}>
      <Dibujo>
        <g>
          <path d="M -1330 330 l 40 -150 h 120 l 40 150 Z" fill="#E07A5F" />
          <path d="M -1230 190 C -1300 60 -1380 20 -1420 -40 C -1340 -20 -1270 40 -1240 120 Z" fill="#5FB36B" />
          <path d="M -1230 190 C -1200 40 -1140 -40 -1080 -80 C -1110 0 -1170 80 -1215 170 Z" fill="#79D184" />
          <path d="M -1230 190 C -1250 60 -1240 -40 -1215 -110 C -1200 -20 -1205 90 -1222 180 Z" fill="#6CC478" />
        </g>
        <g>
          <rect x={1180} y={250} width={200} height={34} rx={6} fill="#E54B4B" transform="rotate(-4 1280 267)" />
          <rect x={1170} y={214} width={210} height={34} rx={6} fill="#3D8BE5" transform="rotate(3 1275 231)" />
          <rect x={1190} y={180} width={190} height={34} rx={6} fill="#F2C84B" transform="rotate(-2 1285 197)" />
        </g>
      </Dibujo>
    </Capa>
  </>
);
