import React from "react";
import { useCurrentFrame } from "remotion";
import { GROSOR, LINEA } from "./util";

/*
 * Reno (qps-011): personaje "de mundo" como la Paloma: se dibuja dentro de un <Dibujo> con coordenadas del mundo
 * (pies en (x, y), ~560 de alto con escala 1). No está en ELENCO y no habla.
 * Diseño propio del canal: reno caricatura que camina en dos patas, nariz café (NO roja), cornamenta con puntas.
 *  - brazo: "abajo" | "saludo" (saluda moviendo la pezuña) | "bebida" (vaso con sombrillita) | "volante" (manejando)
 *  - lentes: lentes de sol · maleta: lleva una maleta en la otra mano · paso: 0–1 rebote al caminar
 */

export type BrazoReno = "abajo" | "saludo" | "bebida" | "volante";

const PELO = "#A86B3C";
const PELO_OSCURO = "#8A5430";
const CREMA = "#EED3AE";
const CUERNO = "#D9B077";

export const Reno: React.FC<{
  x: number;
  y?: number;
  escala?: number;
  voltear?: boolean;
  brazo?: BrazoReno;
  lentes?: boolean;
  maleta?: boolean;
  paso?: number;
  semilla?: number;
  nariz?: string;
}> = ({ x, y = 0, escala = 1, voltear = false, brazo = "abajo", lentes = false, maleta = false, paso = 0, semilla = 0, nariz = "#4A2E22" }) => {
  const frame = useCurrentFrame();
  const rebote = -Math.abs(Math.sin(paso * Math.PI)) * 24;
  const respira = Math.sin(frame / 20 + semilla) * 3;
  const parpadeo = (frame + semilla * 37) % 110 < 4;
  const saludo = Math.sin(frame / 3) * 18;
  const manoDer: [number, number] =
    brazo === "saludo" ? [140, -440] : brazo === "bebida" ? [118, -290] : brazo === "volante" ? [120, -300] : [110, -190];
  const codoDer: [number, number] = brazo === "saludo" ? [140, -330] : brazo === "abajo" ? [112, -250] : [110, -250];
  const manoIzq: [number, number] = brazo === "volante" ? [70, -310] : [-110, -190];
  const codoIzq: [number, number] = brazo === "volante" ? [-30, -250] : [-112, -250];
  return (
    <g transform={`translate(${x} ${y + rebote}) scale(${voltear ? -escala : escala} ${escala})`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill="#000" opacity={0.12} />
      {/* piernas y pezuñas */}
      {[-28, 28].map((px) => (
        <g key={px}>
          <rect x={px - 17} y={-160} width={34} height={150} rx={14} fill={PELO_OSCURO} stroke={LINEA} strokeWidth={GROSOR} />
          <ellipse cx={px} cy={-10} rx={30} ry={16} fill="#3B2A22" stroke={LINEA} strokeWidth={GROSOR} />
        </g>
      ))}
      {/* cola */}
      <ellipse cx={-92} cy={-190} rx={22} ry={16} fill={CREMA} stroke={LINEA} strokeWidth={4} />
      {/* cuerpo */}
      <g transform={`translate(0 ${respira})`}>
        <ellipse cx={0} cy={-240} rx={98} ry={118} fill={PELO} stroke={LINEA} strokeWidth={GROSOR} />
        <ellipse cx={0} cy={-222} rx={60} ry={80} fill={CREMA} />
        {/* bufanda */}
        <path d="M -70 -336 Q 0 -310 70 -336 L 66 -310 Q 0 -286 -66 -310 Z" fill="#3FA65A" stroke={LINEA} strokeWidth={4} />
        <rect x={34} y={-318} width={30} height={80} rx={10} fill="#3FA65A" stroke={LINEA} strokeWidth={4} transform="rotate(-10 50 -318)" />
      </g>
      {/* brazo izquierdo (con maleta) */}
      <path d={`M -80 -300 Q ${codoIzq[0]} ${codoIzq[1]} ${manoIzq[0]} ${manoIzq[1]}`} stroke={LINEA} strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d={`M -80 -300 Q ${codoIzq[0]} ${codoIzq[1]} ${manoIzq[0]} ${manoIzq[1]}`} stroke={PELO} strokeWidth={24} fill="none" strokeLinecap="round" />
      <circle cx={manoIzq[0]} cy={manoIzq[1]} r={16} fill="#3B2A22" stroke={LINEA} strokeWidth={4} />
      {maleta ? (
        <g transform={`translate(${manoIzq[0]} ${manoIzq[1]})`}>
          <path d="M -20 0 V -10 Q -20 -20 -10 -20 H 10 Q 20 -20 20 -10 V 0" stroke={LINEA} strokeWidth={8} fill="none" />
          <rect x={-60} y={0} width={120} height={100} rx={14} fill="#4FC3F7" stroke={LINEA} strokeWidth={GROSOR} />
          <rect x={-30} y={26} width={36} height={26} rx={5} fill="#FFD93D" stroke={LINEA} strokeWidth={3} transform="rotate(-10 -12 39)" />
          <circle cx={26} cy={66} r={12} fill="#FF8FA3" stroke={LINEA} strokeWidth={3} />
        </g>
      ) : null}
      {/* cabeza */}
      <g transform={`translate(0 ${respira * 1.5})`}>
        {/* cornamenta */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path
              d={`M ${s * 30} -470 Q ${s * 50} -540 ${s * 96} -600 M ${s * 52} -532 Q ${s * 94} -548 ${s * 124} -540 M ${s * 76} -572 Q ${s * 70} -620 ${s * 82} -650 M ${s * 96} -600 Q ${s * 130} -610 ${s * 150} -640`}
              stroke={LINEA}
              strokeWidth={22}
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M ${s * 30} -470 Q ${s * 50} -540 ${s * 96} -600 M ${s * 52} -532 Q ${s * 94} -548 ${s * 124} -540 M ${s * 76} -572 Q ${s * 70} -620 ${s * 82} -650 M ${s * 96} -600 Q ${s * 130} -610 ${s * 150} -640`}
              stroke={CUERNO}
              strokeWidth={13}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}
        {/* orejas */}
        <path d="M -60 -450 Q -130 -470 -128 -430 Q -110 -410 -62 -420 Z" fill={PELO} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 60 -450 Q 130 -470 128 -430 Q 110 -410 62 -420 Z" fill={PELO} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={0} cy={-420} rx={74} ry={68} fill={PELO} stroke={LINEA} strokeWidth={GROSOR} />
        <ellipse cx={0} cy={-374} rx={50} ry={36} fill={CREMA} stroke={LINEA} strokeWidth={4} />
        {/* ojos */}
        {lentes ? (
          <g>
            <path d="M -66 -446 H 66" stroke={LINEA} strokeWidth={7} />
            <path d="M -62 -452 H -8 V -432 Q -10 -412 -36 -412 Q -60 -412 -62 -432 Z" fill="#1F1B2E" stroke={LINEA} strokeWidth={4} />
            <path d="M 8 -452 H 62 V -432 Q 60 -412 36 -412 Q 10 -412 8 -432 Z" fill="#1F1B2E" stroke={LINEA} strokeWidth={4} />
            <path d="M -52 -444 l 12 0 M 18 -444 l 12 0" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          </g>
        ) : (
          [-28, 28].map((ox) => (
            <g key={ox}>
              <ellipse cx={ox} cy={-440} rx={14} ry={parpadeo ? 2 : 17} fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
              {parpadeo ? null : <circle cx={ox + 3} cy={-436} r={7} fill={LINEA} />}
            </g>
          ))
        )}
        {/* nariz y sonrisa */}
        <ellipse cx={0} cy={-392} rx={22} ry={16} fill={nariz} stroke={LINEA} strokeWidth={4} />
        <ellipse cx={-6} cy={-397} rx={6} ry={4} fill="#FFFFFF" opacity={0.5} />
        <path d="M -24 -360 Q 0 -340 24 -360" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {/* brazo derecho (encima) */}
      <g transform={brazo === "saludo" ? `rotate(${saludo} 80 -300)` : undefined}>
        <path d={`M 80 -300 Q ${codoDer[0]} ${codoDer[1]} ${manoDer[0]} ${manoDer[1]}`} stroke={LINEA} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d={`M 80 -300 Q ${codoDer[0]} ${codoDer[1]} ${manoDer[0]} ${manoDer[1]}`} stroke={PELO} strokeWidth={24} fill="none" strokeLinecap="round" />
        <circle cx={manoDer[0]} cy={manoDer[1]} r={16} fill="#3B2A22" stroke={LINEA} strokeWidth={4} />
        {brazo === "bebida" ? (
          <g transform={`translate(${manoDer[0] + 10} ${manoDer[1]})`}>
            <path d="M -26 -70 H 26 L 18 20 H -18 Z" fill="#FFB86B" opacity={0.9} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 8 -70 L 30 -130" stroke="#FF5D73" strokeWidth={6} strokeLinecap="round" />
            <path d="M -10 -110 Q 20 -150 50 -110 Z" fill="#FF8FA3" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 20 -110 V -80" stroke={LINEA} strokeWidth={4} />
            <circle cx={-14} cy={-74} r={10} fill="#8BE07A" stroke={LINEA} strokeWidth={3} />
          </g>
        ) : null}
      </g>
    </g>
  );
};
