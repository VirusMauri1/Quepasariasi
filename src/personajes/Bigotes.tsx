import React from "react";
import { Cara, GeometriaCara, Lienzo, useVida } from "./base";
import { Brazo } from "./partes";
import { Pose, PoseBrazos, PropsPersonaje } from "./tipos";
import { GROSOR, LINEA, respirar } from "./util";

// Bigotes — gato callejero rudo, rival de Michi y villano recurrente de las historias.
export const COLORES_BIGOTES = {
  pelaje: "#7D7B88",
  pelajeOscuro: "#55535F",
  panza: "#C9C6D3",
  rosa: "#D98A9E",
  collar: "#2A2733",
  picos: "#C9D1D9",
  curita: "#F2C99A",
  ojo: "#F2D24B",
};
const C = COLORES_BIGOTES;

const HOMBRO_IZQ: [number, number] = [134, 338];
const HOMBRO_DER: [number, number] = [266, 338];

const POSES_BIGOTES: Record<Pose, PoseBrazos> = {
  // Brazos cruzados... casi: puños abajo, hombros anchos
  normal: { izq: { codo: [104, 400], mano: [126, 452] }, der: { codo: [296, 400], mano: [274, 452] } },
  senalar: {
    izq: { codo: [104, 400], mano: [126, 452] },
    der: { codo: [318, 312], mano: [360, 266] },
    dedo: "der",
  },
  panico: { izq: { codo: [74, 286], mano: [80, 200] }, der: { codo: [326, 286], mano: [320, 200] } },
  pensar: { izq: { codo: [104, 400], mano: [126, 452] }, der: { codo: [300, 382], mano: [240, 312] } },
};

const CARA: GeometriaCara = {
  ojos: { izq: 160, der: 240, cy: 214, rx: 22, ry: 24 },
  pupila: 9,
  boca: { x: 200, y: 282, ancho: 56 },
  sudor: { x: 318, y: 152, escala: 1.2 },
  cejaRx: 0.85,
  cejaRy: 0.85,
};

export const Bigotes: React.FC<PropsPersonaje> = ({
  expresion = "neutral",
  pose = "normal",
  boca = "X",
  mirar = 0,
  altura = 600,
  semilla = 0,
  voltear = false,
  sombra = true,
}) => {
  // Párpados más caídos que los de Michi: siempre se ve "de vuelta de todo"
  const { r, cierre, frame, fps } = useVida(expresion, semilla, expresion === "neutral" || expresion === "molesto" ? 0.15 : 0);
  const cola = respirar(frame, fps, semilla + 3, 0.4) * 6;
  const brazos = POSES_BIGOTES[pose];
  const erizado = expresion === "asustado" || expresion === "sorprendido" || expresion === "molesto";

  return (
    <Lienzo altura={altura} voltear={voltear} sombra={sombra} anchoSombra={108}>
      {/* Cola con quiebre */}
      <g transform={`rotate(${cola} 268 476)`}>
        <path d="M 268 476 C 322 470 336 430 326 396 L 352 360" stroke={LINEA} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M 268 476 C 322 470 336 430 326 396 L 352 360" stroke={C.pelaje} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M 320 440 L 334 432 M 328 410 L 342 404" stroke={C.pelajeOscuro} strokeWidth={6} strokeLinecap="round" />
      </g>

      {/* Patas */}
      <rect x={144} y={496} width={42} height={68} rx={16} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />
      <rect x={214} y={496} width={42} height={68} rx={16} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />
      <ellipse cx={160} cy={566} rx={34} ry={16} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />
      <ellipse cx={240} cy={566} rx={34} ry={16} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />

      {/* Cuerpo ancho, atigrado */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <path
          d="M 200 296 C 296 296 316 420 304 484 C 294 542 106 542 96 484 C 84 420 104 296 200 296 Z"
          fill={C.pelaje}
          stroke={LINEA}
          strokeWidth={GROSOR}
        />
        <path d="M 108 390 Q 126 394 132 410 M 102 430 Q 122 432 128 448 M 292 390 Q 274 394 268 410 M 298 430 Q 278 432 272 448" stroke={C.pelajeOscuro} strokeWidth={8} strokeLinecap="round" fill="none" />
        <ellipse cx={200} cy={452} rx={56} ry={60} fill={C.panza} />
        <path d="M 182 420 L 196 432 M 204 440 L 218 452" stroke={C.pelajeOscuro} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
        {/* collar de picos */}
        <path d="M 132 304 Q 200 330 268 304 L 268 322 Q 200 348 132 322 Z" fill={C.collar} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        {[150, 175, 200, 225, 250].map((x, i) => {
          const y = 318 + Math.sin(((i + 0.5) / 5) * Math.PI) * 13;
          return <path key={x} d={`M ${x - 7} ${y} L ${x} ${y + 15} L ${x + 7} ${y} Z`} fill={C.picos} stroke={LINEA} strokeWidth={2.5} strokeLinejoin="round" />;
        })}
      </g>

      {/* Cabeza */}
      <g transform={`translate(0 ${r * 3})`}>
        {/* oreja izquierda mordida */}
        <path d="M 102 180 L 110 86 L 136 112 L 132 96 L 168 130 Z" fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 298 180 L 290 84 L 232 130 Z" fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} strokeLinejoin="round" />
        <path d="M 278 154 L 276 110 L 244 136 Z" fill={C.rosa} />
        <ellipse cx={200} cy={220} rx={110} ry={90} fill={C.pelaje} stroke={LINEA} strokeWidth={GROSOR} />
        {erizado ? (
          <path d="M 168 134 L 176 102 L 188 130 L 200 96 L 212 130 L 224 102 L 232 134" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" fill={C.pelaje} />
        ) : null}
        {/* rayas de la frente */}
        <path d="M 200 134 V 162 M 176 138 L 182 160 M 224 138 L 218 160" stroke={C.pelajeOscuro} strokeWidth={8} strokeLinecap="round" />
        <path d="M 96 214 L 122 220 M 98 236 L 120 238 M 304 214 L 278 220 M 302 236 L 280 238" stroke={C.pelajeOscuro} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={200} cy={266} rx={44} ry={28} fill={C.panza} />

        <Cara g={CARA} expresion={expresion} boca={boca} cierre={cierre} mirar={mirar} colorPiel={C.pelaje} colorCeja={C.pelajeOscuro} grosorCeja={10} />
        {/* cicatriz sobre el ojo derecho (de la pantalla) */}
        <path d="M 252 176 L 230 252" stroke={C.rosa} strokeWidth={5} strokeLinecap="round" />
        <path d="M 234 196 L 248 200 M 230 214 L 244 218 M 236 234 L 248 238" stroke={C.rosa} strokeWidth={3.5} strokeLinecap="round" />
        {/* curita */}
        <g transform="rotate(-20 142 262)">
          <rect x={120} y={252} width={44} height={18} rx={8} fill={C.curita} stroke={LINEA} strokeWidth={3} />
          <rect x={136} y={254} width={12} height={14} fill="#E0B07E" />
        </g>

        <path d="M 188 250 H 212 L 200 262 Z" fill={C.rosa} stroke={LINEA} strokeWidth={3.5} strokeLinejoin="round" />
        {/* bigotes largos y despeinados (de ahí el nombre) */}
        <path
          d="M 156 270 Q 110 250 70 262 M 156 278 Q 108 280 66 296 M 158 286 Q 116 300 84 326 M 244 270 Q 292 248 334 254 M 244 278 Q 294 284 330 300 M 242 286 Q 284 304 312 332"
          stroke={LINEA}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Brazos */}
      <g transform={`translate(0 ${r * 1.5})`}>
        <Brazo hombro={HOMBRO_IZQ} {...brazos.izq} color={C.pelaje} grosor={28} colorMano={C.pelaje} radioMano={18} dedo={brazos.dedo === "izq"} />
        <Brazo hombro={HOMBRO_DER} {...brazos.der} color={C.pelaje} grosor={28} colorMano={C.pelaje} radioMano={18} dedo={brazos.dedo === "der"} />
      </g>
    </Lienzo>
  );
};
