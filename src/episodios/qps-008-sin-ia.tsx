import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-008-sin-ia/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Corazones } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, LineasAccion, Onomatopeya, Particulas, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import { Celular, enCuerpo, PUNTOS_TITO, Sudor, Tumbona } from "../objetos/Objetos";
import { Expresion, FormaBoca } from "../personajes/tipos";
import { respirar } from "../personajes/util";

/*
 * qps-008-sin-ia — ¿Qué pasaría si la IA desapareciera un año?
 * Bit ES inteligencia artificial: desaparece con un glitch en el gancho y narra el año desde la playa
 * (cortes a Bit con lentes y un coco). Cada salto del calendario (CartelDia: DÍA / MES) apaga algo:
 * el filtro de spam, el "para ti", el tráfico de los mapas, el autocorrector. Lo que pasa en las pantallas se
 * ve en un celular grande en pantalla (TelefonoGrande), siempre en la mitad de arriba y a un lado del personaje.
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const suave = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tramo = (frame: number, desde: number, dur: number) => clamp01((frame - desde) / dur);

const TITO = 580;
const BIT = 560;
const MICHI = 470;
const TONO = 560;
/** Puntos del SVG de Bit (400×600). */
const BIT_OJOS = [200, 180] as const;
const BIT_MANO_PENSAR = [236, 300] as const;
const BIT_MANO_IZQ = { normal: [120, 445], panico: [70, 190] } as const;
/** Escritorio del fondo `cuarto`: tapa en y ≈ −334. */
const ESCRITORIO = 900;

// ---------- Piezas del mundo ----------

/** Copias desfasadas en rojo y cian que tiemblan: el glitch de Bit al irse y al volver. */
const Glitch: React.FC<{ activo: boolean; children: React.ReactNode }> = ({ activo, children }) => {
  const frame = useCurrentFrame();
  if (!activo) return <>{children}</>;
  const dx = Math.sin(frame * 7.3) * 18;
  const capa = (desp: number, filtro?: string, opacidad = 1): React.CSSProperties => ({
    position: "absolute",
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    transform: `translateX(${desp}px)`,
    filter: filtro,
    opacity: opacidad,
  });
  return (
    <>
      <div style={capa(-16 + dx, "sepia(1) saturate(8) hue-rotate(-50deg)", 0.6)}>{children}</div>
      <div style={capa(16 - dx, "sepia(1) saturate(8) hue-rotate(140deg)", 0.6)}>{children}</div>
      <div style={capa(dx * 0.5)}>{children}</div>
    </>
  );
};

/**
 * Lentes de sol para Bit: armazón de color (en su pantalla oscura unos lentes negros no se ven).
 * Siguen la flotación de Bit (el mismo vaivén que dibuja Bit.tsx); `sube` 0..1 los sube a la frente (deja ver los ojos y la boca).
 */
const LentesBit: React.FC<{ actor: { x: number; y?: number; altura: number }; semilla: number; sube?: number }> = ({ actor, semilla, sube = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = enCuerpo(actor, BIT_OJOS);
  const flota = (respirar(frame, fps, semilla, 0.5) * 9 - 20) * o.k;
  return (
    <g transform={`translate(${o.x} ${o.y + flota - sube * 62 * o.k}) scale(${o.k})`}>
      <path d="M -84 -10 H 84" stroke="#FF5D73" strokeWidth={10} strokeLinecap="round" />
      {[-1, 1].map((l) => (
        <g key={l}>
          <path
            d={`M ${l * 6} -30 H ${l * 78} V 4 Q ${l * 76} 36 ${l * 42} 36 Q ${l * 8} 36 ${l * 6} 4 Z`}
            fill="#3A2F5C"
            stroke="#FF5D73"
            strokeWidth={9}
            strokeLinejoin="round"
          />
          <path d={`M ${l * 22} -16 L ${l * 40} -16`} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
        </g>
      ))}
    </g>
  );
};

/** Coco con popote y sombrillita. (x, y) = donde se agarra (la base). */
const Coco: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M 8 -96 L 40 -190" stroke="#FF8FA3" strokeWidth={9} strokeLinecap="round" />
    <path d="M -30 -150 L 30 -186 L 40 -130 Z" fill="#FFD93D" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 5 -158 L 18 -96" stroke={TINTA} strokeWidth={4} />
    <circle cx={0} cy={-50} r={60} fill="#8A5A3C" stroke={TINTA} strokeWidth={5} />
    <ellipse cx={0} cy={-92} rx={42} ry={12} fill="#F6EEDC" stroke={TINTA} strokeWidth={4} />
    <path d="M -36 -40 Q -30 -10 -10 0" stroke="#6B4129" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

/** Mapa de papel desdoblado, agarrado con las dos manos. (x, y) = centro. */
const MapaPapel: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -170 -110 L -85 -122 L 0 -110 L 85 -122 L 170 -110 L 170 110 L 85 122 L 0 110 L -85 122 L -170 110 Z" fill="#F3E7C4" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -85 -122 V 122 M 0 -110 V 110 M 85 -122 V 122" stroke="#D9C79A" strokeWidth={5} />
    <path d="M -150 60 Q -60 -40 20 30 T 150 -60" stroke="#E5484D" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M -140 -60 Q -40 -20 60 -90" stroke="#3D8BE5" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -120 90 Q 0 70 140 100" stroke="#5FB36B" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M 40 -20 l 30 30 m 0 -30 l -30 30" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
  </g>
);

/** Lápiz; (x, y) = la punta. */
const Lapiz: React.FC<{ x: number; y: number; rot?: number; escala?: number }> = ({ x, y, rot = 0, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M 0 0 L 14 -30 L -14 -30 Z" fill="#F2C27A" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 0 0 L 5 -11 L -5 -11 Z" fill={TINTA} />
    <rect x={-14} y={-150} width={28} height={120} fill="#FFD93D" stroke={TINTA} strokeWidth={4} />
    <rect x={-14} y={-176} width={28} height={26} rx={6} fill="#FF8FA3" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Cuaderno abierto sobre el escritorio. (x, y) = centro de la base. */
const Cuaderno: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -130 0 L -110 -40 L 0 -34 L 110 -40 L 130 0 L 0 6 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 0 -34 V 6" stroke={TINTA} strokeWidth={4} />
    <path d="M -100 -26 H -20 M -104 -14 H -24 M 24 -26 H 100 M 22 -14 H 96" stroke="#8FB8E8" strokeWidth={4} />
  </g>
);

// ---------- Piezas en pantalla ----------

/** Celular grande en pantalla; el contenido (children) va en coordenadas de la pantalla: x −182..182, y −296..296. */
const TelefonoGrande: React.FC<{
  id: string;
  desde: number;
  hasta: number;
  x: number;
  y: number;
  escala?: number;
  rot?: number;
  children: React.ReactNode;
}> = ({ id, desde, hasta, x, y, escala = 1, rot = 0, children }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const k = pop(tramo(frame, desde, 12)) * (1 - tramo(frame, hasta - 6, 6)) * escala;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
          <rect x={-210} y={-330} width={420} height={660} rx={46} fill="#2D3A4D" stroke={TINTA} strokeWidth={10} />
          <clipPath id={id}>
            <rect x={-182} y={-296} width={364} height={592} rx={24} />
          </clipPath>
          <rect x={-182} y={-296} width={364} height={592} rx={24} fill="#F4F8FC" />
          <g clipPath={`url(#${id})`}>{children}</g>
          <rect x={-46} y={-318} width={92} height={12} rx={6} fill={TINTA} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Barra de título de una app dentro de TelefonoGrande. */
const BarraApp: React.FC<{ texto: string; color: string }> = ({ texto, color }) => (
  <g>
    <rect x={-182} y={-296} width={364} height={90} fill={color} />
    <text x={0} y={-236} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={44} fill="#FFFFFF">
      {texto}
    </text>
  </g>
);

/** Correos basura que llueven sobre la pantalla (cada uno entra en su frame). */
const SPAM = [
  "¡GANASTE UN MILLÓN!",
  "¡FELICIDADES, GANADOR!",
  "¡RECLAMA TU PREMIO!",
  "¡GANASTE OTRO MILLÓN!",
  "¡HEREDASTE UN CASTILLO!",
  "¡TU PAQUETE TE ESPERA!",
  "¡GANASTE UN MILLÓN!",
  "¡ÚLTIMO AVISO, GANADOR!",
  "¡GANASTE UN AUTO!",
  "¡OTRO MILLÓN PARA TI!",
];
const POS_SPAM = [
  [540, 470, -4],
  [560, 640, 3],
  [500, 820, -2],
  [580, 380, 5],
  [520, 1000, -5],
  [560, 560, 2],
  [500, 740, -3],
  [580, 920, 4],
  [530, 1120, -2],
  [550, 300, 3],
] as const;

const Notificaciones: React.FC<{ tiempos: number[] }> = ({ tiempos }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {tiempos.map((f, i) => {
          if (frame < f || i >= SPAM.length) return null;
          const [cx, cy, rot] = POS_SPAM[i];
          const k = pop(tramo(frame, f, 8));
          return (
            <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${k})`}>
              <rect x={-390} y={-62} width={780} height={124} rx={30} fill="#FFFFFF" stroke={TINTA} strokeWidth={7} />
              <circle cx={-318} cy={0} r={42} fill="#E5484D" stroke={TINTA} strokeWidth={5} />
              <rect x={-344} y={-18} width={52} height={36} rx={4} fill="#FFFFFF" />
              <path d="M -344 -18 L -318 4 L -292 -18" stroke="#E5484D" strokeWidth={5} fill="none" strokeLinejoin="round" />
              <text x={-252} y={16} fontFamily={FUENTE_TITULO} fontSize={50} fill={TINTA}>
                {SPAM[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Miniaturas de los videos que el feed "recomienda" sin conocerte. */
const VIDEOS = [
  { titulo: ["CÓMO PELAR", "UNA PAPA"], sub: "PARTE 9 DE 30", color: "#F7E3B5" },
  { titulo: ["RESEÑA DE", "TORNILLOS"], sub: "3 HORAS", color: "#DCE3EC" },
  { titulo: ["SEÑOR LEE EL", "DICCIONARIO"], sub: "LETRA A", color: "#DFF5D0" },
];

const Miniatura: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  if (i === 0)
    return (
      <g>
        <ellipse cx={0} cy={-90} rx={110} ry={80} fill="#C9935F" stroke={TINTA} strokeWidth={6} />
        <circle cx={-30} cy={-100} r={9} fill={TINTA} />
        <circle cx={30} cy={-100} r={9} fill={TINTA} />
        <path d="M -20 -60 Q 0 -74 20 -60" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={-60} cy={-130} r={6} fill="#8A5A3C" />
        <circle cx={70} cy={-70} r={6} fill="#8A5A3C" />
      </g>
    );
  if (i === 1)
    return (
      <g transform={`rotate(${Math.sin(frame / 8) * 6} 0 -90)`}>
        <rect x={-70} y={-180} width={140} height={44} rx={10} fill="#8C96A6" stroke={TINTA} strokeWidth={6} />
        <rect x={-26} y={-136} width={52} height={130} fill="#B9C2CF" stroke={TINTA} strokeWidth={6} />
        {[-120, -96, -72, -48, -24].map((yy) => (
          <path key={yy} d={`M -26 ${yy} L 26 ${yy + 10}`} stroke={TINTA} strokeWidth={4} />
        ))}
      </g>
    );
  return (
    <g>
      <rect x={-100} y={-170} width={200} height={150} rx={10} fill="#3D8BE5" stroke={TINTA} strokeWidth={6} />
      <rect x={-86} y={-156} width={172} height={122} rx={6} fill="#FFFFFF" />
      <text x={0} y={-74} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={70} fill={TINTA}>
        A
      </text>
    </g>
  );
};

/** Lavadora con ropa dando vueltas y un señor con bigote que la arregla. */
const VideoLavadora: React.FC = () => {
  const frame = useCurrentFrame();
  const giro = frame * 9;
  return (
    <g>
      <rect x={-140} y={-196} width={190} height={210} rx={18} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
      <rect x={-140} y={-196} width={190} height={40} rx={18} fill="#DCE3EC" stroke={TINTA} strokeWidth={6} />
      <circle cx={-45} cy={-74} r={66} fill="#7CF5FF" stroke={TINTA} strokeWidth={6} />
      <g transform={`rotate(${giro} -45 -74)`}>
        <circle cx={-70} cy={-90} r={18} fill="#FF8FA3" />
        <circle cx={-20} cy={-60} r={16} fill="#FFD93D" />
        <circle cx={-50} cy={-40} r={12} fill="#B4F08C" />
      </g>
      {/* el señor */}
      <rect x={70} y={-70} width={110} height={110} rx={40} fill="#3D8BE5" stroke={TINTA} strokeWidth={6} />
      <circle cx={125} cy={-110} r={50} fill="#F2C9A0" stroke={TINTA} strokeWidth={6} />
      <path d="M 90 -138 Q 125 -176 160 -138" fill="#5B3A2E" stroke={TINTA} strokeWidth={5} />
      <circle cx={108} cy={-112} r={6} fill={TINTA} />
      <circle cx={142} cy={-112} r={6} fill={TINTA} />
      <path d="M 100 -90 Q 125 -104 150 -90 Q 125 -82 100 -90 Z" fill="#5B3A2E" stroke={TINTA} strokeWidth={4} />
      <path d={`M 80 -20 L ${30 + Math.sin(frame / 3) * 10} -40`} stroke="#B9C2CF" strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

/** El feed sin algoritmo: cambia de video cada 14 frames hasta `fijo`, ahí se queda en la lavadora. */
const FeedContenido: React.FC<{ desde: number; fijo: number; hora2: number }> = ({ desde, fijo, hora2 }) => {
  const frame = useCurrentFrame();
  const enLavadora = frame >= fijo;
  const n = Math.floor((frame - desde) / 14);
  const cambio = enLavadora ? fijo : desde + n * 14;
  const entra = (1 - suave(tramo(frame, cambio, 6))) * 260;
  const i = n % VIDEOS.length;
  const v = VIDEOS[i];
  const seg = 17 + Math.floor((frame - fijo) / 30);
  const resalta = frame >= hora2 ? 1 + Math.abs(Math.sin((frame - hora2) / 5)) * 0.18 : 1;
  return (
    <g>
      <BarraApp texto="PARA TI (¿?)" color="#FF5D73" />
      <g transform={`translate(0 ${entra})`}>
        <rect x={-182} y={-206} width={364} height={502} fill={enLavadora ? "#EAF4FF" : v.color} />
        <g transform="translate(0 40)">{enLavadora ? <VideoLavadora /> : <Miniatura i={i} />}</g>
        <text x={0} y={110} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={38} fill={TINTA}>
          {enLavadora ? "SEÑOR ARREGLANDO" : v.titulo[0]}
        </text>
        <text x={0} y={154} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={38} fill={TINTA}>
          {enLavadora ? "UNA LAVADORA" : v.titulo[1]}
        </text>
        <text x={0} y={196} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill="#E5484D">
          {enLavadora ? "4 HORAS · SIN CORTES" : v.sub}
        </text>
        {enLavadora ? (
          <g>
            <rect x={-150} y={226} width={300} height={16} rx={8} fill="#C9D3E0" />
            <rect x={-150} y={226} width={150} height={16} rx={8} fill="#FF5D73" />
            <circle cx={0} cy={234} r={14} fill="#FF5D73" stroke={TINTA} strokeWidth={4} />
            <g transform={`translate(0 272) scale(${resalta})`}>
              {frame >= hora2 ? <rect x={-150} y={-30} width={300} height={44} rx={14} fill="#FFD93D" stroke={TINTA} strokeWidth={4} /> : null}
              <text x={0} y={2} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill={TINTA}>
                {`2:01:${String(seg % 60).padStart(2, "0")} / 4:00:00`}
              </text>
            </g>
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** App de mapas sin IA: no sabe del tráfico y la hora de llegada cambia sin parar. */
const LLEGADAS = ["12 MIN", "3 H", "¿MARTES?", "40 MIN", "¿2027?"];

const MapaAppContenido: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const llegada = LLEGADAS[Math.floor(Math.max(0, frame - desde) / 12) % LLEGADAS.length];
  const giro = frame * 12;
  return (
    <g>
      <rect x={-182} y={-296} width={364} height={592} fill="#DFF0D6" />
      {[-140, -40, 60, 160].map((yy) => (
        <path key={`h${yy}`} d={`M -182 ${yy} H 182`} stroke="#FFFFFF" strokeWidth={22} />
      ))}
      {[-110, 0, 110].map((xx) => (
        <path key={`v${xx}`} d={`M ${xx} -296 V 296`} stroke="#FFFFFF" strokeWidth={22} />
      ))}
      <path d="M -110 160 V 60 H 0 V -40 H 110 V -140 H 0 V 60 H 110 V 160" stroke="#3D8BE5" strokeWidth={12} fill="none" strokeLinejoin="round" strokeDasharray="1 0" />
      <circle cx={-110} cy={160} r={18} fill="#3D8BE5" stroke="#FFFFFF" strokeWidth={6} />
      <path d="M 110 130 m 0 30 q -34 -40 -34 -62 a 34 34 0 0 1 68 0 q 0 22 -34 62 Z" fill="#E5484D" stroke={TINTA} strokeWidth={4} />
      <rect x={-182} y={-296} width={364} height={84} fill="#E5484D" />
      <text x={0} y={-242} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={38} fill="#FFFFFF">
        TRÁFICO: ¿?
      </text>
      <rect x={-160} y={200} width={320} height={80} rx={20} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(-118 240) rotate(${giro})`}>
        <circle r={18} fill="none" stroke="#C9D3E0" strokeWidth={7} />
        <path d="M 0 -18 A 18 18 0 0 1 18 0" stroke="#3D8BE5" strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
      <text x={20} y={254} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={38} fill={TINTA}>
        {llegada}
      </text>
    </g>
  );
};

/** Chat con mamá: se apaga el autocorrector, Tito escribe como escribe, mamá no lo reconoce. */
const MENSAJE = ["ola ma ya", "yege a la", "ezcuela"];

const ChatContenido: React.FC<{ apagado: number; escribe: number; envia: number; respuesta: number }> = ({ apagado, escribe, envia, respuesta }) => {
  const frame = useCurrentFrame();
  const total = MENSAJE.join("").length;
  const letras = Math.floor(total * tramo(frame, escribe, envia - escribe));
  const lineasMsg = MENSAJE.map((l, i) => {
    const antes = MENSAJE.slice(0, i).join("").length;
    return l.slice(0, Math.max(0, letras - antes));
  });
  const ultima = lineasMsg.reduce((u, l, i) => (l.length > 0 ? i : u), 0);
  const enviado = frame >= envia;
  const subeQ = suave(tramo(frame, envia, 8));
  const aviso = pop(tramo(frame, apagado, 10));
  const cursor = Math.floor(frame / 8) % 2 === 0 ? "|" : "";
  return (
    <g>
      <rect x={-182} y={-296} width={364} height={592} fill="#EFE7DC" />
      <rect x={-182} y={-296} width={364} height={90} fill="#3FB8AF" />
      <circle cx={-128} cy={-251} r={28} fill="#FF8FA3" stroke="#FFFFFF" strokeWidth={4} />
      <text x={-80} y={-236} fontFamily={FUENTE_TITULO} fontSize={44} fill="#FFFFFF">
        MAMÁ
      </text>
      {frame >= apagado ? (
        <g transform={`translate(0 -168) scale(${aviso})`}>
          <rect x={-172} y={-38} width={344} height={76} rx={14} fill="#E5484D" stroke={TINTA} strokeWidth={4} />
          <text x={0} y={-6} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill="#FFFFFF">
            AUTOCORRECTOR:
          </text>
          <text x={0} y={26} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill="#FFFFFF">
            DESCONECTADO
          </text>
        </g>
      ) : null}
      {/* el mensaje: primero en la caja de texto (abajo), al enviarlo sube como burbuja verde */}
      {frame >= escribe ? (
        <g transform={`translate(0 ${lerp(160, -5, subeQ)})`}>
          <rect x={-150} y={-115} width={310} height={230} rx={26} fill={enviado ? "#C8F2B0" : "#FFFFFF"} stroke={TINTA} strokeWidth={5} />
          {lineasMsg.map((l, i) => (
            <text key={i} x={-126} y={-50 + i * 58 + 16} fontFamily={FUENTE_TITULO} fontSize={50} fill={TINTA}>
              {l}
              {!enviado && i === ultima ? cursor : ""}
            </text>
          ))}
          {enviado ? (
            <text x={146} y={104} textAnchor="end" fontFamily={FUENTE_TITULO} fontSize={28} fill="#3D8BE5">
              ✓✓
            </text>
          ) : null}
        </g>
      ) : null}
      {frame >= respuesta ? (
        <g transform={`translate(-50 196) scale(${pop(tramo(frame, respuesta, 8))})`}>
          <rect x={-110} y={-36} width={220} height={72} rx={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
          <text x={0} y={14} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={38} fill={TINTA}>
            ¿¿TITO??
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** Las indicaciones de Don Toño, dibujadas a mano en una hoja: derecho, el árbol que ya no está, a la izquierda. */
const Indicaciones: React.FC<{ desde: number; arbol: number; izq: number; hasta: number }> = ({ desde, arbol, izq, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const k = pop(tramo(frame, desde, 12)) * (1 - tramo(frame, hasta - 6, 6));
  const sube = suave(tramo(frame, desde + 6, arbol - desde - 6));
  const yTope = lerp(250, -40, sube);
  const tocon = pop(tramo(frame, arbol, 10));
  const vuelta = suave(tramo(frame, izq, 18));
  const xFin = lerp(0, -170, vuelta);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(780 640) rotate(4) scale(${k})`}>
          <rect x={-250} y={-360} width={500} height={720} rx={16} fill="#FFF8E6" stroke={TINTA} strokeWidth={8} />
          {[-260, -180, -100, -20, 60, 140, 220, 300].map((yy) => (
            <path key={yy} d={`M -230 ${yy} H 230`} stroke="#CFE0F2" strokeWidth={4} />
          ))}
          <text x={0} y={-290} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={48} fill={TINTA}>
            CÓMO LLEGAR
          </text>
          <circle cx={0} cy={270} r={22} fill="#3D8BE5" stroke={TINTA} strokeWidth={5} />
          <text x={40} y={286} fontFamily={FUENTE_TITULO} fontSize={40} fill={TINTA}>
            TÚ
          </text>
          <path d={`M 0 250 V ${yTope}`} stroke="#E5484D" strokeWidth={12} strokeDasharray="26 18" strokeLinecap="round" />
          {frame >= arbol ? (
            <g transform={`translate(0 -40) scale(${tocon})`}>
              {/* el árbol que ya no está: fantasma punteado y tachado */}
              <circle cx={0} cy={-150} r={80} fill="none" stroke="#9AA6B5" strokeWidth={5} strokeDasharray="14 10" />
              <path d="M -60 -210 L 60 -90 M 60 -210 L -60 -90" stroke="#E5484D" strokeWidth={10} strokeLinecap="round" />
              <path d="M -46 0 L -40 -50 H 40 L 46 0 Z" fill="#B07A4F" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
              <ellipse cx={0} cy={-50} rx={40} ry={12} fill="#E3C49A" stroke={TINTA} strokeWidth={5} />
            </g>
          ) : null}
          {frame >= izq ? (
            <g>
              <path d={`M 0 -40 H ${xFin}`} stroke="#E5484D" strokeWidth={12} strokeDasharray="26 18" strokeLinecap="round" />
              {vuelta > 0.9 ? <path d="M -150 -66 L -196 -40 L -150 -14" stroke="#E5484D" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
              {vuelta > 0.9 ? (
                <text x={-170} y={60} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={64} fill={TINTA}>
                  ¿?
                </text>
              ) : null}
            </g>
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** La tarea hecha a mano: borrones, un 6 en rojo… y es suya. */
const Examen: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const k = pop(tramo(frame, desde, 12));
  const sello = pop(tramo(frame, desde + 10, 10));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 600) rotate(-4) scale(${k})`}>
          <rect x={-300} y={-380} width={600} height={720} rx={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={9} />
          <path d="M -230 -380 V 340" stroke="#FF8FA3" strokeWidth={4} />
          {[-240, -170, -100, -30, 40, 110, 180, 250].map((yy) => (
            <path key={yy} d={`M -300 ${yy} H 300`} stroke="#CFE0F2" strokeWidth={4} />
          ))}
          <text x={-200} y={-290} fontFamily={FUENTE_TITULO} fontSize={58} fill={TINTA}>
            TAREA DE MATE
          </text>
          {[-200, -130, -60, 10].map((yy, i) => (
            <path key={yy} d={`M -200 ${yy} q 30 -20 60 0 t 60 0 t 60 0 t ${40 + i * 10} 0`} stroke="#5A6475" strokeWidth={6} fill="none" strokeLinecap="round" />
          ))}
          <ellipse cx={120} cy={-130} rx={70} ry={26} fill="#B9C2CF" opacity={0.6} />
          <ellipse cx={-60} cy={20} rx={60} ry={22} fill="#B9C2CF" opacity={0.6} />
          <g transform={`translate(150 170) scale(${sello}) rotate(-10)`}>
            <circle r={120} fill="none" stroke="#E5484D" strokeWidth={14} />
            <text x={0} y={60} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={190} fill="#E5484D">
              6
            </text>
          </g>
          <text x={-130} y={300} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={44} fill="#3D8BE5" transform="rotate(-4 -130 300)">
            HECHA POR MÍ
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Bit de vacaciones (playa) ----------

const BIT_PLAYA = { x: -80, altura: BIT };

const BitPlaya: React.FC<{ boca: FormaBoca; expresion: Expresion; subeLentes?: number }> = ({
  boca,
  expresion,
  subeLentes = 0,
}) => {
  const mano = enCuerpo(BIT_PLAYA, BIT_MANO_PENSAR);
  return (
    <Capa p={1}>
      <Dibujo>
        <Tumbona x={130} />
      </Dibujo>
      <Actor personaje="bit" {...BIT_PLAYA} boca={boca} expresion={expresion} pose="pensar" mirar={0.2} semilla={3} />
      <Dibujo>
        <LentesBit actor={BIT_PLAYA} semilla={3} sube={subeLentes} />
        <Coco x={mano.x + 6} y={mano.y + 40} escala={0.7} />
      </Dibujo>
    </Capa>
  );
};

// ---------- 1. Gancho: Bit es IA… y se va ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -330, altura: TITO };
  const bit = { x: 40, altura: BIT };
  const michi = { x: 360, altura: MICHI };
  const adios = g.t("02", 71); // "Nos vemos en un año."
  const glitch = g.fin("02", -2);
  const seVa = glitch + 12;
  const michiHabla = g.t("03");
  const paz = g.t("03", 41); // "Por fin, paz."
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("primer", tito) },
          { f: g.t("01", 40), ...plano("medio", tito), curva: "suave" },
          { f: g.t("02", -4), ...plano("medio", bit), curva: "corte" },
          { f: adios, ...plano("primer", bit), curva: "suave" },
          { f: glitch, ...plano("primer", bit) },
          { f: seVa, ...plano("conjunto"), curva: "rapido" },
          { f: michiHabla - 2, ...plano("primer", michi), curva: "corte" },
          { f: paz, ...plano("medio", michi), curva: "suave" },
        ]}
        sacudidas={[{ f: glitch, fuerza: 10, dur: 12 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "feliz"], [g.t("01", 25), "picaro"], [glitch, "sorprendido"]])}
            pose={segun(frame, [[0, "senalar"], [g.t("02"), "normal"], [glitch, "panico"]])}
            mirar={segun(frame, [[0, 0], [g.t("02"), 0.7]])}
            movimientos={[{ tipo: "saltar", desde: 2, altura: 120 }]}
          />
          <Glitch activo={frame >= glitch && frame < seVa}>
            <Actor
              personaje="bit"
              {...bit}
              boca={g.boca("bit")}
              expresion={segun(frame, [[0, "neutral"], [adios, "feliz"]])}
              pose={segun(frame, [[0, "normal"], [adios, "senalar"]])}
              mirar={segun(frame, [[0, -0.6], [adios, 0]])}
              movimientos={[{ tipo: "desaparecer", desde: seVa - 6, dur: 6 }]}
              entre={[0, seVa]}
              semilla={3}
            />
          </Glitch>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-0.6}
            expresion={segun(frame, [[0, "neutral"], [g.t("02"), "molesto"], [michiHabla, "feliz"], [paz, "dormido"]])}
            pose={segun(frame, [[0, "normal"], [michiHabla, "senalar"], [paz, "normal"]])}
            movimientos={[{ tipo: "rebotar", desde: michiHabla, dur: 12 }]}
            semilla={2}
          />
        </Capa>
      </Escenario>
      <Gancho pregunta="LA IA DESAPARECIERA UN AÑO?" desde={0} dur={g.fin("01", 10)} />
      <Signo x={560} y={560} desde={g.t("02", 4)} dur={adios - g.t("02", 4)} texto="!" />
      <Destello desde={seVa - 4} dur={8} color="#7CF5FF" />
      <Onomatopeya texto="¡BZZT!" x={540} y={560} desde={glitch} dur={22} tam={170} color="#7CF5FF" rot={-6} />
      <Corazones desde={paz} hasta={g.duracion} x={540} y={760} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={adios} volumen={0.3} />
      <Sfx nombre="glitch" desde={glitch} volumen={0.7} />
      <Sfx nombre="pop" desde={paz} volumen={0.4} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 2. Día 1: sin filtro de spam ----------

const EscDia1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const corte = g.t("04", 58); // "Día uno:"
  const spam = g.t("04", 98); // "se apagan los filtros de spam."
  const millon = g.t("05");
  const otro1 = g.t("05", 30);
  const otro2 = g.t("05", 50);
  const enPlaya = frame < corte;
  const tito = { x: -150, altura: TITO };
  const michi = { x: 300, altura: MICHI };
  const pose: "normal" | "panico" = frame < millon ? "normal" : "panico";
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer[pose]);
  const tiempos = [spam + 26, spam + 40, spam + 50, millon - 8, millon + 6, millon + 20, otro1 + 2, otro1 + 10, otro2 + 2, otro2 + 10];
  return (
    <AbsoluteFill>
      {enPlaya ? (
        <Escenario
          lugar="playa"
          camara={[
            { f: 0, ...plano("medio", { x: BIT_PLAYA.x + 60, altura: BIT }) },
            { f: corte, ...plano("primer", { x: BIT_PLAYA.x + 20, altura: BIT }), curva: "lineal" },
          ]}
        >
          <BitPlaya boca={g.boca("bit")} expresion="feliz" />
        </Escenario>
      ) : (
        <Escenario
          lugar="cuarto"
          camara={[
            { f: corte, ...plano("medio", { x: tito.x + 120, altura: TITO }) },
            { f: spam, ...plano("medio", { x: tito.x + 120, altura: TITO }), zoom: 1.3, curva: "lineal" },
            { f: millon, ...plano("conjunto", { x: 60 }), curva: "rapido" },
          ]}
          sacudidas={[millon, otro1, otro2].map((f) => ({ f, fuerza: 10, dur: 8 }))}
        >
          <Capa p={1}>
            <Actor
              personaje="tito"
              {...tito}
              boca={g.boca("tito")}
              expresion={segun(frame, [[0, "neutral"], [spam + 26, "sorprendido"], [millon, "feliz"]])}
              pose={pose}
              mirar={0.3}
              movimientos={[otro1, otro2].map((f) => ({ tipo: "rebotar" as const, desde: f, dur: 10 }))}
            />
            <Dibujo>
              <Celular x={mano.x - 10} y={mano.y - 40} escala={0.9} brillo={0.5} />
            </Dibujo>
            <Actor
              personaje="michi"
              {...michi}
              mirar={-0.8}
              expresion={segun(frame, [[0, "neutral"], [spam + 40, "sorprendido"], [otro1, "molesto"]])}
              semilla={2}
            />
          </Capa>
        </Escenario>
      )}
      <CartelDia cambios={[[corte - 4, "1"]]} hasta={spam} />
      <TarjetaDato valor="99.9 %" texto="del spam lo frenaba la IA de tu correo" desde={spam} dur={millon - spam - 10} color="#FF8FA3" />
      <Notificaciones tiempos={tiempos} />
      <LineasAccion desde={millon} dur={g.salida - millon} />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="whoosh" desde={corte} volumen={0.4} />
      <Sfx nombre="ding" desde={spam} volumen={0.4} />
      {tiempos.map((f) => (
        <Sfx key={f} nombre="ding" desde={f} volumen={0.3} />
      ))}
      <Sfx nombre="boing" desde={millon} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Día 3: el feed ya no te conoce ----------

const EscDia3: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const feed = g.t("06", 35); // "tu feed ya no sabe qué te gusta."
  const lavadora = g.t("07");
  const hora2 = g.t("08");
  const atrapado = g.fin("08", 2);
  const tito = { x: -160, altura: TITO };
  const michi = { x: 280, altura: MICHI };
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.normal);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: 60 }) },
          { f: feed, ...plano("medio", tito), x: tito.x - 160, curva: "suave" },
          { f: lavadora, ...plano("primer", tito), x: tito.x - 120, curva: "rapido" },
          { f: hora2 - 2, ...plano("primer", michi), x: michi.x - 130, curva: "corte" },
          { f: atrapado, ...plano("primer", tito), x: tito.x - 120, curva: "corte" },
        ]}
        sacudidas={[{ f: atrapado, fuerza: 8, dur: 8 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "neutral"], [feed + 20, "molesto"], [atrapado, "asustado"]])}
            pose="normal"
            mirar={segun(frame, [[0, 0.3], [atrapado, 0.8]])}
          />
          <Dibujo>
            <Celular x={mano.x - 10} y={mano.y - 40} escala={0.9} brillo={0.5} />
            <Sudor x={tito.x + 80} y={-520} desde={atrapado} />
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-1}
            expresion={segun(frame, [[0, "neutral"], [lavadora, "molesto"], [hora2, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [hora2, "senalar"]])}
            semilla={2}
          />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1"], [8, "3"]]} hasta={feed} />
      <TelefonoGrande id="tel-feed" desde={feed} hasta={g.salida + 10} x={300} y={600} escala={0.82} rot={-4}>
        <FeedContenido desde={feed} fijo={lavadora} hora2={hora2} />
      </TelefonoGrande>
      <Signo x={820} y={560} desde={atrapado} dur={g.duracion - atrapado} texto="!" />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      {[0, 14, 28, 42].map((d) => (feed + d < lavadora ? <Sfx key={d} nombre="whoosh" desde={feed + d} volumen={0.25} /> : null))}
      <Sfx nombre="pop" desde={lavadora} volumen={0.5} />
      <Sfx nombre="boing" desde={hora2} volumen={0.5} />
      <Sfx nombre="tension" desde={atrapado} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Mes 1: sin tráfico en los mapas; Don Toño da indicaciones ----------

const EscMes1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const mapas = g.t("09", 34); // "los mapas ya no calculan el tráfico."
  const preguntar = g.t("09", 107); // "Toca preguntar."
  const tonoHabla = g.t("10");
  const arbol = g.t("10", 40); // "…el árbol que tumbaron,"
  const izq = g.t("10", 87); // "y luego a la izquierda."
  const congela = g.fin("10", -2);
  const tito = { x: 280, altura: TITO };
  const tono = { x: -260, altura: TONO };
  const mapa = enCuerpo(tito, [200, 380]);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="tiendita"
        camara={[
          { f: 0, ...plano("medio", tito), x: tito.x - 150 },
          { f: preguntar, ...plano("conjunto", { x: 0 }), curva: "rapido" },
          { f: tonoHabla - 2, ...plano("medio", tono), x: tono.x + 160, curva: "corte" },
          { f: congela, ...plano("primer", tito), curva: "corte" },
        ]}
        sacudidas={[{ f: congela, fuerza: 8, dur: 8 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tono"
            {...tono}
            boca={g.boca("tono")}
            mirar={segun(frame, [[0, 0.4], [tonoHabla, 1]])}
            expresion={segun(frame, [[0, "neutral"], [preguntar, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [tonoHabla, "senalar"]])}
            semilla={4}
          />
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0], [preguntar, -1]])}
            expresion={segun(frame, [[0, "molesto"], [preguntar, "neutral"], [izq, "sorprendido"]])}
            congelado={{ desde: congela }}
          />
          <Dibujo>
            <MapaPapel x={mapa.x} y={mapa.y} escala={0.95} rot={frame < congela ? Math.sin(frame / 4) * 6 : 0} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "3"], [8, "1", "MES"]]} hasta={mapas} />
      <TelefonoGrande id="tel-mapa" desde={mapas} hasta={preguntar} x={290} y={600} escala={0.82} rot={-4}>
        <MapaAppContenido desde={mapas} />
      </TelefonoGrande>
      <Indicaciones desde={tonoHabla + 6} arbol={arbol} izq={izq} hasta={congela} />
      <Signo x={540} y={600} desde={congela + 2} dur={g.duracion - congela - 2} texto="?" />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="pop" desde={mapas} volumen={0.5} />
      <Sfx nombre="ding" desde={preguntar} volumen={0.4} />
      <Sfx nombre="pop" desde={arbol} volumen={0.5} />
      <Sfx nombre="whoosh" desde={izq} volumen={0.4} />
      <Sfx nombre="congelar" desde={congela} volumen={0.6} />
      <Sfx nombre="whoosh" desde={g.salida} volumen={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 5. Mes 6: sin autocorrector ----------

const EscMes6: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const apagado = g.t("11", 41); // "sin autocorrector,"
  const escribe = g.t("11", 56);
  const envia = g.t("11", 150);
  const michiHabla = g.t("12");
  const respuesta = g.fin("12", 2);
  const tito = { x: -170, altura: TITO };
  const michi = { x: 230, altura: MICHI };
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.normal);
  const tecleo = frame >= escribe && frame < envia ? Math.abs(Math.sin(frame / 2)) * 6 : 0;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", tito), x: tito.x - 150 },
          { f: envia, ...plano("primer", tito), x: tito.x - 120, curva: "suave" },
          { f: michiHabla - 2, ...plano("primer", michi), x: michi.x - 130, curva: "corte" },
        ]}
        sacudidas={[{ f: michiHabla + 4, fuerza: 14, dur: 12 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            expresion={segun(frame, [[0, "neutral"], [escribe, "feliz"]])}
            pose="normal"
            mirar={0.3}
          />
          <Dibujo>
            <Celular x={mano.x - 10} y={mano.y - 40 + tecleo} escala={0.9} brillo={0.5} />
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-1}
            expresion={segun(frame, [[0, "neutral"], [envia, "sorprendido"], [michiHabla, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [michiHabla, "panico"]])}
            movimientos={[{ tipo: "temblar", desde: michiHabla, dur: 20, fuerza: 6 }]}
            semilla={2}
          />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "MES"], [8, "6", "MES"]]} hasta={apagado} />
      <TelefonoGrande id="tel-chat" desde={apagado} hasta={g.salida + 10} x={300} y={600} escala={0.82} rot={-4}>
        <ChatContenido apagado={apagado} escribe={escribe} envia={envia} respuesta={respuesta} />
      </TelefonoGrande>
      <Onomatopeya texto="¡¿YEGÉ?!" x={760} y={420} desde={michiHabla + 4} dur={g.duracion - michiHabla - 4} tam={130} color="#FF8FA3" rot={8} />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="glitch" desde={apagado} volumen={0.5} />
      {new Array(10).fill(0).map((_, i) => (
        <Sfx key={i} nombre="pop" desde={escribe + i * 9} volumen={0.15} />
      ))}
      <Sfx nombre="whoosh" desde={envia} volumen={0.4} />
      <Sfx nombre="golpe" desde={michiHabla + 4} volumen={0.6} />
      <Sfx nombre="ding" desde={respuesta} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Giro — mes 11: la tarea, solito. Sacó seis… pero es suyo ----------

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tarea = g.t("13", 35); // "Tito hace la tarea solito."
  const michiHabla = g.t("14");
  const bitHabla = g.t("15");
  const suyo = g.t("15", 32); // "Pero es suyo."
  const enPlaya = frame >= bitHabla - 2 && frame < suyo;
  const tito = { x: ESCRITORIO - 300, altura: TITO };
  const michi = { x: 220, altura: MICHI };
  const conLapiz = frame < suyo;
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer[conLapiz ? "pensar" : "senalar"]);
  const borra = frame >= tarea && frame < michiHabla ? Math.sin(frame / 2.2) * 26 : 0;
  return (
    <AbsoluteFill>
      {enPlaya ? (
        <Escenario lugar="playa" camara={[{ f: bitHabla - 2, ...plano("primer", { x: BIT_PLAYA.x, altura: BIT }), zoom: 2.2 }]}>
          <BitPlaya boca={g.boca("bit")} expresion="picaro" subeLentes={suave(tramo(frame, bitHabla + 4, 10))} />
        </Escenario>
      ) : (
        <Escenario
          lugar="cuarto"
          camara={[
            { f: 0, ...plano("conjunto", { x: ESCRITORIO - 300 }) },
            { f: tarea, ...plano("medio", tito), x: tito.x + 80, curva: "suave" },
            { f: michiHabla - 2, ...plano("primer", michi), curva: "corte" },
            { f: suyo, ...plano("conjunto", { x: ESCRITORIO - 380 }), curva: "corte" },
          ]}
        >
          <Capa p={1}>
            <Dibujo>
              <Cuaderno x={ESCRITORIO - 70} y={-334} />
            </Dibujo>
            <Actor
              personaje="tito"
              {...tito}
              expresion={segun(frame, [[0, "molesto"], [tarea, "asustado"], [suyo, "feliz"]])}
              pose={conLapiz ? "pensar" : "senalar"}
              mirar={segun(frame, [[0, 0.8], [suyo, -0.4]])}
              movimientos={[{ tipo: "rebotar", desde: suyo + 2, dur: 12 }]}
            />
            <Dibujo>
              {conLapiz ? <Lapiz x={mano.x + 40 + borra} y={mano.y + 10} rot={30} escala={0.8} /> : null}
              <Sudor x={tito.x + 90} y={-540} desde={tarea} hasta={michiHabla} />
            </Dibujo>
            <Actor
              personaje="michi"
              {...michi}
              boca={g.boca("michi")}
              mirar={1}
              expresion={segun(frame, [[0, "neutral"], [michiHabla, "sorprendido"], [suyo, "feliz"]])}
              pose={segun(frame, [[0, "normal"], [suyo, "panico"]])}
              movimientos={[suyo + 4, suyo + 18, suyo + 32].map((f) => ({ tipo: "rebotar" as const, desde: f, dur: 12 }))}
              semilla={2}
            />
          </Capa>
        </Escenario>
      )}
      <CartelDia cambios={[[0, "6", "MES"], [8, "11", "MES"]]} hasta={michiHabla} />
      <Onomatopeya texto="¡ÑIC! ¡ÑIC!" x={760} y={600} desde={tarea + 10} dur={michiHabla - tarea - 10} tam={100} color="#FFFFFF" rot={6} />
      <Examen desde={suyo + 2} />
      <Particulas tipo="confeti" desde={suyo + 8} hasta={g.duracion} cantidad={50} />
      <Sfx nombre="pop" desde={2} volumen={0.4} />
      <Sfx nombre="tension" desde={tarea} volumen={0.3} />
      <Sfx nombre="boing" desde={michiHabla} volumen={0.4} />
      <Sfx nombre="whoosh" desde={bitHabla - 2} volumen={0.4} />
      <Sfx nombre="ding" desde={suyo + 2} volumen={0.6} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 7. Remate — día 365: Bit vuelve ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const aparece = 4;
  const volvi = g.t("16", 68); // "Volví."
  const extranaron = g.t("16", 98); // "¿Me extrañaron?"
  const titoHabla = g.t("17");
  const entra = titoHabla - 14;
  const michiHabla = g.t("18");
  const cierre = g.fin("18", 10);
  const bit = { x: 60, altura: BIT };
  const tito = { x: -300, altura: TITO };
  const michi = { x: 370, altura: MICHI };
  const visible = frame >= aparece + 4;
  const coco = enCuerpo(bit, BIT_MANO_IZQ[frame >= titoHabla ? "panico" : "normal"]);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", bit) },
          { f: extranaron, ...plano("primer", bit), curva: "suave" },
          { f: entra, ...plano("conjunto", { x: -60 }), curva: "rapido" },
          { f: michiHabla - 2, ...plano("primer", michi), curva: "corte" },
          { f: cierre - 4, ...plano("conjunto", { x: 0 }), curva: "suave" },
        ]}
        sacudidas={[{ f: aparece, fuerza: 10, dur: 12 }]}
      >
        <Capa p={1}>
          <Glitch activo={frame >= aparece && frame < aparece + 14}>
            <Actor
              personaje="bit"
              {...bit}
              boca={g.boca("bit")}
              expresion={segun(frame, [[0, "feliz"], [titoHabla, "sorprendido"], [michiHabla, "molesto"]])}
              pose={segun(frame, [[0, "normal"], [volvi, "senalar"], [titoHabla, "panico"]])}
              mirar={segun(frame, [[0, 0], [titoHabla, -0.8]])}
              movimientos={[{ tipo: "aparecer", desde: aparece, dur: 10 }]}
              semilla={3}
            />
          </Glitch>
          <Dibujo>
            {visible ? <Coco x={coco.x} y={coco.y + 30} escala={0.6} /> : null}
            {visible ? <LentesBit actor={bit} semilla={3} /> : null}
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            expresion="feliz"
            pose="senalar"
            mirar={0.8}
            movimientos={[
              { tipo: "entrar", desde: entra, dur: 14, dx: -700 },
              { tipo: "rebotar", desde: titoHabla + 12, dur: 12 },
            ]}
            entre={[entra, g.duracion]}
          />
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-0.8}
            expresion={segun(frame, [[0, "dormido"], [aparece + 10, "sorprendido"], [titoHabla, "molesto"]])}
            semilla={2}
          />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "11", "MES"], [8, "365"]]} volar={g.t("16", 60)} hasta={volvi + 20} />
      <Destello desde={aparece + 6} dur={8} color="#7CF5FF" />
      <Onomatopeya texto="¡BZZT!" x={540} y={1000} desde={aparece} dur={20} tam={150} color="#7CF5FF" rot={6} />
      <LineasAccion desde={titoHabla} dur={20} />
      <Onomatopeya texto="¡HAZME LA TAREA!" x={540} y={520} desde={titoHabla + 12} dur={michiHabla - titoHabla - 12} tam={100} color="#FFD93D" rot={-5} />
      <Cierre desde={cierre} frase="BIT, HAZME LA TAREA" />
      <Sfx nombre="glitch" desde={aparece} volumen={0.7} />
      <Sfx nombre="ding" desde={volvi} volumen={0.4} />
      <Sfx nombre="whoosh" desde={entra} volumen={0.6} />
      <Sfx nombre="boing" desde={titoHabla + 12} volumen={0.4} />
      <Sfx nombre="tension" desde={michiHabla} volumen={0.4} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  "dia-1": EscDia1,
  "dia-3": EscDia3,
  "mes-1": EscMes1,
  "mes-6": EscMes6,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
