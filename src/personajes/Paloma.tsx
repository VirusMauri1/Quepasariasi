import React from "react";
import { useCurrentFrame } from "remotion";
import { Ceja, Ojo } from "./partes";
import { Expresion, FormaBoca } from "./tipos";
import { EXPR, LINEA, parpadeo } from "./util";

/*
 * PALOMA — personaje "de mundo" (qps-006): se dibuja dentro de <Capa><Dibujo>, como los objetos, para poder poner
 * cientos a la vez. No está en ELENCO porque no tiene voz propia: Tito-paloma habla con la voz de Tito
 * (boca = g.boca("tito") abre el pico).
 *
 * Vista de perfil mirando a la DERECHA (voltear para la izquierda). Patas en (x, y); con escala 1 mide ~300 de alto
 * (junto a un humano de ~560 se ve bien con escala 0.6–0.7).
 *  - variante: "tito" (copete café y alas naranjas de su sudadera), "comun" (gris; `semilla` cambia el tono), "novia".
 *  - alas: "plegadas" | "aleteo" (vuela, aletea con el frame) | "abiertas" (extendidas, quietas).
 *  - pecho 0–1: infla el buche (cortejo). picar 0–1: baja la cabeza a comer. paso: fase de caminata (patas + cabeceo).
 *  - elevacion: altura sobre el piso (la sombra se queda en y). lagrima: lágrima de emoción.
 */

export type VariantePaloma = "tito" | "comun" | "novia";
export type AlasPaloma = "plegadas" | "aleteo" | "abiertas";

type Paleta = { cuerpo: string; cabeza: string; ala: string; barra: string; cuello1: string; cuello2: string; cola: string };

const COMUNES: Paleta[] = [
  { cuerpo: "#A9B4C8", cabeza: "#97A3BA", ala: "#BCC5D6", barra: "#4E5870", cuello1: "#6FBF9A", cuello2: "#9A7FC4", cola: "#7D879C" },
  { cuerpo: "#8F99AD", cabeza: "#7E889D", ala: "#A2ABBD", barra: "#3E465A", cuello1: "#62B08C", cuello2: "#8A70B8", cola: "#666F83" },
  { cuerpo: "#C9CED8", cabeza: "#B5BBC8", ala: "#DADEE6", barra: "#6A7287", cuello1: "#7FCBA6", cuello2: "#A98FD0", cola: "#9AA1B1" },
  { cuerpo: "#B8A28E", cabeza: "#A48D79", ala: "#CBB8A6", barra: "#5E4B3C", cuello1: "#78B88F", cuello2: "#A07FB0", cola: "#8C7663" },
  { cuerpo: "#EDEDF2", cabeza: "#DEDEE6", ala: "#F7F7FA", barra: "#9EA3B3", cuello1: "#9ED6BA", cuello2: "#C1AEE0", cola: "#C4C7D2" },
  { cuerpo: "#6F7890", cabeza: "#5E667C", ala: "#838CA3", barra: "#2E3447", cuello1: "#58A884", cuello2: "#7F66AE", cola: "#545C70" },
];

const PALETA_TITO: Paleta = { cuerpo: "#A9B4C8", cabeza: "#97A3BA", ala: "#F28C38", barra: "#C45F14", cuello1: "#6FBF9A", cuello2: "#9A7FC4", cola: "#D46A1C" };
const PALETA_NOVIA: Paleta = { cuerpo: "#F4EEF4", cabeza: "#EDE3EE", ala: "#F0D6E6", barra: "#C98BB0", cuello1: "#F5A8C8", cuello2: "#C9A8F0", cola: "#E2BCD3" };

export const paletaPaloma = (variante: VariantePaloma, semilla: number): Paleta =>
  variante === "tito" ? PALETA_TITO : variante === "novia" ? PALETA_NOVIA : COMUNES[Math.abs(Math.round(semilla)) % COMUNES.length];

/** Cuánto se abre el pico con cada forma de boca de Rhubarb. */
const APERTURA: Record<FormaBoca, number> = { X: 0, A: 0, B: 0.2, C: 0.55, D: 0.9, E: 0.65, F: 0.35, G: 0.25, H: 0.45 };

/** Ala extendida con el hombro en (0, 0), apuntando hacia atrás (izquierda). */
const AlaAbierta: React.FC<{ color: string; barra: string }> = ({ color, barra }) => (
  <g>
    <path
      d="M 6 -24 Q -110 -78 -250 -46 L -222 -26 L -258 -6 L -220 10 L -244 30 L -196 36 L -206 54 L -150 48 Q -70 44 6 22 Z"
      fill={color}
      stroke={LINEA}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path d="M -60 -38 Q -40 0 -66 34 M -110 -46 Q -88 -4 -112 40" stroke={barra} strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>
);

export const Paloma: React.FC<{
  x: number;
  y?: number;
  escala?: number;
  voltear?: boolean;
  variante?: VariantePaloma;
  semilla?: number;
  expresion?: Expresion;
  boca?: FormaBoca;
  /** -1..1: hacia dónde mira la pupila (1 = hacia el pico) */
  mirar?: number;
  alas?: AlasPaloma;
  pecho?: number;
  picar?: number;
  paso?: number;
  elevacion?: number;
  rot?: number;
  sombra?: boolean;
  /** Lágrima de emoción bajo el ojo */
  lagrima?: boolean;
}> = ({
  x,
  y = 0,
  escala = 1,
  voltear = false,
  variante = "comun",
  semilla = 0,
  expresion = "neutral",
  boca = "X",
  mirar = 0.5,
  alas = "plegadas",
  pecho = 0,
  picar = 0,
  paso,
  elevacion = 0,
  rot = 0,
  sombra = true,
  lagrima = false,
}) => {
  const frame = useCurrentFrame();
  const c = paletaPaloma(variante, semilla);
  const e = EXPR[expresion];
  const cierre = Math.max(e.cierre, parpadeo(frame, semilla + 3));
  const vuela = alas !== "plegadas";
  const camina = paso !== undefined && !vuela;
  const fase = paso ?? 0;
  const cabeceo = camina ? Math.sin(fase * 2) * 14 : 0;
  const abre = APERTURA[boca] * 30;
  const aleteo = alas === "aleteo" ? 30 + Math.sin(frame * 1.25 + semilla) * 58 : 62;
  const inflado = Math.max(0, Math.min(1, pecho));
  const sombraK = Math.max(0.2, 1 - elevacion / 900);

  // Patas: alternan al caminar; recogidas al volar
  const pata = (lado: number) => {
    const cadera = { x: lado < 0 ? -32 : 4, y: -62 };
    if (vuela) {
      return { cadera, pie: { x: cadera.x - 36, y: cadera.y + 22 } };
    }
    const s = camina ? Math.sin(fase + (lado < 0 ? 0 : Math.PI)) : 0;
    const alza = camina ? Math.max(0, Math.cos(fase + (lado < 0 ? 0 : Math.PI))) * 16 : 0;
    return { cadera, pie: { x: cadera.x + s * 22 - 4, y: -alza } };
  };

  return (
    <g transform={`translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala})`}>
      {sombra ? <ellipse cx={-14} cy={0} rx={96 * sombraK} ry={13 * sombraK} fill="#000" opacity={0.15} /> : null}
      <g transform={`translate(0 ${-elevacion}) rotate(${rot} -10 -120)`}>
        {/* Ala de atrás */}
        {vuela ? (
          <g transform={`translate(34 -152) rotate(${aleteo + 14})`} style={{ filter: "brightness(0.82)" }}>
            <AlaAbierta color={c.ala} barra={c.barra} />
          </g>
        ) : null}

        {/* Patas */}
        {[-1, 1].map((lado) => {
          const { cadera, pie } = pata(lado);
          return (
            <g key={lado}>
              <path d={`M ${cadera.x} ${cadera.y} L ${pie.x} ${pie.y}`} stroke={LINEA} strokeWidth={15} strokeLinecap="round" />
              <path d={`M ${cadera.x} ${cadera.y} L ${pie.x} ${pie.y}`} stroke="#E8707F" strokeWidth={8} strokeLinecap="round" />
              {vuela ? null : (
                <path
                  d={`M ${pie.x - 14} ${pie.y} L ${pie.x + 22} ${pie.y} M ${pie.x + 4} ${pie.y} L ${pie.x + 16} ${pie.y - 10}`}
                  stroke="#E8707F"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}

        {/* Cola */}
        <path d="M -118 -96 L -222 -76 Q -232 -58 -214 -46 L -106 -62 Z" fill={c.cola} stroke={LINEA} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -196 -78 L -186 -50" stroke={c.barra} strokeWidth={12} />

        {/* Cuerpo */}
        <ellipse cx={-16} cy={-108} rx={126} ry={72} transform="rotate(-12 -16 -108)" fill={c.cuerpo} stroke={LINEA} strokeWidth={5} />

        {/* Cuello y cabeza (cabecean al caminar, bajan al picar) */}
        <g transform={`translate(${cabeceo} 0) rotate(${picar * 72} 40 -130)`}>
          <path d="M 6 -150 Q 26 -214 54 -238 L 122 -226 Q 124 -168 104 -112 Z" fill={c.cabeza} stroke={LINEA} strokeWidth={5} strokeLinejoin="round" />
          {/* Buche: tornasol verde-morado; se infla */}
          <ellipse cx={74} cy={-142} rx={58 + inflado * 62} ry={54 + inflado * 50} fill={c.cuerpo} stroke={LINEA} strokeWidth={5} />
          <ellipse cx={70 + inflado * 4} cy={-168 - inflado * 10} rx={40 + inflado * 44} ry={30 + inflado * 30} fill={c.cuello1} opacity={0.85} />
          <ellipse cx={84 + inflado * 10} cy={-150 - inflado * 4} rx={26 + inflado * 34} ry={24 + inflado * 26} fill={c.cuello2} opacity={0.7} />
          <circle cx={86} cy={-232} r={50} fill={c.cabeza} stroke={LINEA} strokeWidth={5} />
          {/* tapa el contorno entre cabeza y cuello */}
          <ellipse cx={82} cy={-196} rx={34} ry={16} fill={c.cabeza} />

          {/* Ojo (anillo naranja de paloma) */}
          <circle cx={98} cy={-242} r={24} fill="#F29A38" stroke={LINEA} strokeWidth={4} />
          <Ojo cx={98} cy={-242} rx={16} ry={17 * e.altoOjo} cierre={cierre} pupila={7.5 * e.pupila} mirarX={mirar} colorPiel="#F29A38" />
          <Ceja cx={98} cy={-242} rx={18} ry={19} alturas={e.cejaIzq} lado="izq" color={LINEA} grosor={7} />
          {variante === "novia" ? (
            <path d="M 112 -262 l 14 -12 M 116 -254 l 17 -6 M 116 -246 l 18 0" stroke={LINEA} strokeWidth={4} strokeLinecap="round" />
          ) : null}
          {lagrima ? (
            <path transform="translate(104 -206)" d="M 0 -16 Q 12 2 0 10 Q -12 2 0 -16 Z" fill="#8FD3FF" stroke={LINEA} strokeWidth={3} />
          ) : null}
          {e.sudor ? <path transform="translate(60 -280)" d="M 0 -18 Q 13 2 0 10 Q -13 2 0 -18 Z" fill="#8FD3FF" stroke={LINEA} strokeWidth={3} /> : null}

          {/* Pico: el de abajo se abre al hablar */}
          <g transform={`rotate(${abre} 128 -226)`}>
            <path d="M 126 -228 Q 150 -228 164 -224 Q 150 -212 126 -216 Z" fill="#E0A23A" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
          </g>
          <path d="M 124 -246 Q 160 -242 172 -226 Q 150 -228 124 -224 Z" fill="#F2B84B" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
          <ellipse cx={132} cy={-242} rx={11} ry={7} fill="#F4F1EA" stroke={LINEA} strokeWidth={3} />

          {/* Copete de Tito */}
          {variante === "tito" ? (
            <g>
              <path
                d="M 54 -266 C 50 -300 78 -318 100 -300 C 98 -324 124 -332 138 -312 C 124 -306 118 -292 120 -276 C 104 -288 80 -286 54 -266 Z"
                fill="#4A2E1F"
                stroke={LINEA}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              <path d="M 96 -306 C 90 -334 112 -346 128 -336 C 116 -332 110 -324 110 -312 Z" fill="#4A2E1F" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
            </g>
          ) : null}
          {/* Moño de la novia */}
          {variante === "novia" ? (
            <g transform="translate(70 -280) rotate(-14)">
              <path d="M 0 0 L -34 -20 L -34 20 Z M 0 0 L 34 -20 L 34 20 Z" fill="#FF6F9F" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
              <circle r={10} fill="#FF8FB3" stroke={LINEA} strokeWidth={4} />
            </g>
          ) : null}
        </g>

        {/* Ala de enfrente */}
        {vuela ? (
          <g transform={`translate(18 -140) rotate(${aleteo})`}>
            <AlaAbierta color={c.ala} barra={c.barra} />
          </g>
        ) : (
          <g>
            <path
              d="M -124 -108 Q -64 -178 40 -150 Q 24 -94 -58 -68 Q -112 -66 -124 -108 Z"
              fill={c.ala}
              stroke={LINEA}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path d="M -36 -136 Q -8 -122 0 -98 M -70 -124 Q -42 -110 -34 -86" stroke={c.barra} strokeWidth={9} fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
};
