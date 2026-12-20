import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-007-no-desvelarte/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, PropsActor, segun } from "../componentes/escena/Actor";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { contorno, FUENTE_TEXTO, FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { PantallaBit } from "../componentes/PantallaBit";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, LineasAccion, Onomatopeya, Particulas, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import { BrazoMama, enCuerpo, PanFrijoles, Plato, PUNTOS_TITO, Zzz } from "../objetos/Objetos";
import { FormaBoca } from "../personajes/tipos";

/*
 * qps-007-no-desvelarte — ¿Qué pasaría si no te desvelaras hoy?
 * La noche y el día siguiente hora por hora: el calendario de siempre hace de reloj (CartelDia con "10:00" / "NOCHE").
 * Bit narra en off; Tito es "tú". Casi todo pasa en el cuarto: Tito sentado en la cama (cobija encima) o acostado.
 * Hilo visual: el celular del buró (se apaga a las 10, vibra a las 4 con el chat, regresa en el giro).
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const suave = Easing.bezier(0.45, 0, 0.2, 1);
const acelera = Easing.bezier(0.5, 0, 0.9, 0.6);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tramo = (frame: number, desde: number, dur: number) => clamp01((frame - desde) / dur);

const TITO = 580;
const MICHI = 470;
/** Centro de la cama del fondo `cuarto` (colchón arriba en y ≈ −250, cabecera a la izquierda). */
const CAMA = -980;
/** Buró a la izquierda de la cabecera; tapa en y = −300. */
const BURO = CAMA - 480;
const CEL_BURO = { x: BURO + 10, y: -322 };
/** Tito sentado en la cama: los pies quedan bajo la cobija. */
const SENTADO = { x: CAMA - 120, y: -250, altura: TITO };
/** Tito acostado: punto de los pies (la cabeza queda a la izquierda, en la almohada). */
const PIES = { x: CAMA + 230, y: -300 };
const CARA_ACOSTADO = { x: CAMA - 190, y: -300 };
const MICHI_CAMA = { x: CAMA + 210, y: -378, altura: MICHI };
const CARA_SENTADO = enCuerpo(SENTADO, PUNTOS_TITO.cara);

const mano = (pose: keyof typeof PUNTOS_TITO.manoDer) => enCuerpo(SENTADO, PUNTOS_TITO.manoDer[pose]);
/** Dónde queda el celular en la mano (pose "pensar"): a la altura del pecho, sin tapar la boca. */
const celEnMano = () => {
  const m = mano("pensar");
  return { x: m.x + 34, y: m.y + 44 };
};
/** Masticar sin audio. */
const masticar = (frame: number): FormaBoca => (["B", "X", "C", "X"] as FormaBoca[])[Math.floor(frame / 4) % 4];

// ---------- Piezas del cuarto ----------

const Acostado: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transformOrigin: "0 0", transform: "rotate(-90deg)" }}>{children}</div>
);

const TitoAcostado: React.FC<Omit<PropsActor, "personaje" | "x" | "altura">> = (props) => (
  <Acostado x={PIES.x} y={PIES.y}>
    <Actor personaje="tito" x={0} altura={TITO} {...props} />
  </Acostado>
);

/** Cobija sobre Tito acostado. */
const CobijaAcostado: React.FC = () => (
  <g>
    <path
      d={`M ${CAMA - 20} -330 Q ${CAMA - 30} -400 ${CAMA + 40} -400 H ${CAMA + 300} Q ${CAMA + 340} -400 ${CAMA + 330} -330 L ${CAMA + 320} -220 H ${CAMA - 10} Z`}
      fill="#3D8BE5"
      stroke={TINTA}
      strokeWidth={6}
    />
    <path d={`M ${CAMA - 10} -350 H ${CAMA + 320}`} stroke="#FFFFFF" strokeWidth={18} opacity={0.85} />
  </g>
);

/** Cobija sobre Tito sentado: alta en la cintura, baja hacia los pies de la cama. */
const CobijaSentado: React.FC = () => (
  <g>
    <path
      d={`M ${CAMA - 312} -440 Q ${CAMA - 230} -488 ${CAMA - 120} -486 Q ${CAMA + 30} -484 ${CAMA + 120} -424 Q ${CAMA + 240} -362 ${CAMA + 345} -372 L ${CAMA + 348} -170 Q ${CAMA + 190} -146 ${CAMA + 20} -172 Q ${CAMA - 150} -148 ${CAMA - 312} -170 Z`}
      fill="#3D8BE5"
      stroke={TINTA}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d={`M ${CAMA - 296} -420 Q ${CAMA - 120} -468 ${CAMA + 70} -432`} stroke="#FFFFFF" strokeWidth={18} fill="none" opacity={0.85} strokeLinecap="round" />
    <path d={`M ${CAMA - 300} -300 Q ${CAMA} -320 ${CAMA + 340} -290`} stroke="#5FA0EC" strokeWidth={14} fill="none" />
    <path d={`M ${CAMA - 300} -235 Q ${CAMA} -255 ${CAMA + 340} -225`} stroke="#5FA0EC" strokeWidth={14} fill="none" />
  </g>
);

/** Buró de madera con dos cajones. (x = centro, tapa en y = −300). */
const Buro: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 105} y={-60} width={24} height={60} rx={6} fill="#8A5A3C" stroke={TINTA} strokeWidth={4} />
    <rect x={x + 81} y={-60} width={24} height={60} rx={6} fill="#8A5A3C" stroke={TINTA} strokeWidth={4} />
    <rect x={x - 125} y={-300} width={250} height={250} rx={14} fill="#B07A4F" stroke={TINTA} strokeWidth={5} />
    <rect x={x - 102} y={-272} width={204} height={92} rx={10} fill="#C9935F" stroke={TINTA} strokeWidth={4} />
    <rect x={x - 102} y={-166} width={204} height={92} rx={10} fill="#C9935F" stroke={TINTA} strokeWidth={4} />
    <circle cx={x} cy={-226} r={9} fill="#F2C84B" stroke={TINTA} strokeWidth={3} />
    <circle cx={x} cy={-120} r={9} fill="#F2C84B" stroke={TINTA} strokeWidth={3} />
  </g>
);

/** Celular con la pantalla prendida (`luz` 1) o apagada (0). Acostado sobre el buró: rot ≈ −80. */
const Cel: React.FC<{ x: number; y: number; rot?: number; escala?: number; luz: number }> = ({ x, y, rot = 0, escala = 1, luz }) => {
  const frame = useCurrentFrame();
  const desp = (frame * 3) % 40;
  const id = `cel-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
      <rect x={-30} y={-52} width={60} height={104} rx={12} fill="#2D3A4D" stroke={TINTA} strokeWidth={5} />
      <rect x={-23} y={-44} width={46} height={86} rx={6} fill="#141B26" />
      {luz > 0 ? (
        <g opacity={luz}>
          <clipPath id={id}>
            <rect x={-23} y={-44} width={46} height={86} rx={6} />
          </clipPath>
          <rect x={-23} y={-44} width={46} height={86} rx={6} fill="#9AF4FF" />
          <g clipPath={`url(#${id})`}>
            {[-80, -40, 0, 40, 80].map((yy) => (
              <g key={yy}>
                <rect x={-18} y={yy - desp} width={36} height={22} rx={4} fill="#FF8FA3" />
                <rect x={-18} y={yy - desp + 26} width={24} height={6} rx={3} fill="#FFFFFF" />
              </g>
            ))}
          </g>
        </g>
      ) : null}
    </g>
  );
};

/** Tapa el cielo de día de la ventana del cuarto (Capa p 0.85, x = −560) con uno de noche: luna y estrellas. */
const VentanaNoche: React.FC = () => {
  const frame = useCurrentFrame();
  const x = -560;
  const y = -860;
  return (
    <Capa p={0.85}>
      <Dibujo>
        <defs>
          <linearGradient id="cielo-noche-007" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#141A3C" />
            <stop offset="1" stopColor="#3A3470" />
          </linearGradient>
        </defs>
        <rect x={x - 230} y={y - 200} width={460} height={400} rx={14} fill="url(#cielo-noche-007)" />
        <circle cx={x + 110} cy={y - 90} r={50} fill="#FFF6C8" />
        <circle cx={x + 132} cy={y - 104} r={44} fill="#262A58" />
        {[
          [-170, -150],
          [-90, -60],
          [-40, -170],
          [30, -110],
          [170, 30],
          [-150, 20],
          [60, -20],
        ].map(([sx, sy], i) => (
          <circle key={i} cx={x + sx} cy={y + sy} r={5 + (i % 3)} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.abs(Math.sin(frame / 12 + i))} />
        ))}
        <path d={`M ${x - 230} ${y + 130} Q ${x - 120} ${y + 60} ${x} ${y + 120} Q ${x + 120} ${y + 70} ${x + 230} ${y + 120} V ${y + 200} H ${x - 230} Z`} fill="#1E2A40" />
        <rect x={x - 8} y={y - 200} width={16} height={400} fill="#FFFFFF" />
        <rect x={x - 230} y={y - 8} width={460} height={16} fill="#FFFFFF" />
      </Dibujo>
    </Capa>
  );
};

/** Luz de la pantalla del celular: va en una <Capa> DESPUÉS de <Noche> para que alumbre en lo oscuro. */
const LuzCel: React.FC<{ x: number; y: number; luz: number; r?: number }> = ({ x, y, luz, r = 300 }) =>
  luz <= 0 ? null : (
    <g>
      <defs>
        <radialGradient id="luz-cel-007">
          <stop offset="0" stopColor="#9AF4FF" stopOpacity={0.3} />
          <stop offset="0.5" stopColor="#7CF5FF" stopOpacity={0.1} />
          <stop offset="1" stopColor="#9AF4FF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill="url(#luz-cel-007)" opacity={luz} />
    </g>
  );

/** Nube de pensamiento en el mundo; el contenido (children, centrado en 0,0) se recorta a la nube. */
const NubePensamiento: React.FC<{
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  desde: number;
  hasta: number;
  origen: { x: number; y: number };
  children?: React.ReactNode;
}> = ({ id, x, y, rx, ry, desde, hasta, origen, children }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const sale = tramo(frame, hasta - 7, 7);
  const k = pop(tramo(frame, desde + 8, 12)) * (1 - sale);
  const bumps = new Array(12).fill(0).map((_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { cx: Math.cos(a) * rx * 0.86, cy: Math.sin(a) * ry * 0.84, r: Math.min(rx, ry) * 0.42 + (i % 2) * 14 };
  });
  return (
    <g>
      {[0.22, 0.45, 0.68].map((p, i) => {
        const q = pop(tramo(frame, desde + i * 3, 8)) * (1 - sale);
        if (q <= 0) return null;
        return <circle key={p} cx={lerp(origen.x, x - rx * 0.5, p)} cy={lerp(origen.y, y + ry * 0.7, p)} r={(14 + i * 12) * q} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />;
      })}
      {k > 0 ? (
        <g transform={`translate(${x} ${y}) scale(${k})`}>
          {bumps.map((b, i) => (
            <circle key={`c${i}`} cx={b.cx} cy={b.cy} r={b.r} fill="#FFFFFF" stroke={TINTA} strokeWidth={10} />
          ))}
          {bumps.map((b, i) => (
            <circle key={`f${i}`} cx={b.cx} cy={b.cy} r={b.r} fill="#FFFFFF" />
          ))}
          <ellipse cx={0} cy={0} rx={rx * 0.92} ry={ry * 0.9} fill="#FFFFFF" />
          <clipPath id={id}>
            <ellipse cx={0} cy={0} rx={rx * 0.98} ry={ry * 0.95} />
          </clipPath>
          <g clipPath={`url(#${id})`}>{children}</g>
        </g>
      ) : null}
    </g>
  );
};

// ---------- Cosas que se imaginan o se ven ----------

/** Hipopótamo de caricatura con etiqueta de precio. Centrado en (0, 0), ~380 de ancho. */
const Hipopotamo: React.FC<{ etiqueta: number }> = ({ etiqueta }) => {
  const frame = useCurrentFrame();
  const C = "#9A8BC9";
  const CC = "#B9ADE0";
  return (
    <g transform="translate(10 30)">
      {[-80, -20, 60, 120].map((lx) => (
        <rect key={lx} x={lx - 24} y={40} width={48} height={70} rx={16} fill={C} stroke={TINTA} strokeWidth={5} />
      ))}
      <ellipse cx={30} cy={20} rx={150} ry={92} fill={C} stroke={TINTA} strokeWidth={6} />
      <path d="M 176 0 q 30 -10 26 20" stroke={TINTA} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={-30} cy={-30} rx={60} ry={24} fill={CC} opacity={0.6} />
      <ellipse cx={-128} cy={-24} rx={82} ry={66} fill={C} stroke={TINTA} strokeWidth={6} />
      <ellipse cx={-168} cy={14} rx={78} ry={52} fill={CC} stroke={TINTA} strokeWidth={6} />
      <ellipse cx={-190} cy={6} rx={8} ry={11} fill={TINTA} />
      <ellipse cx={-150} cy={6} rx={8} ry={11} fill={TINTA} />
      <path d="M -210 40 Q -170 56 -128 40" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={-150} cy={-82} rx={16} ry={12} fill={C} stroke={TINTA} strokeWidth={5} />
      <ellipse cx={-96} cy={-82} rx={16} ry={12} fill={C} stroke={TINTA} strokeWidth={5} />
      <circle cx={-142} cy={-52} r={13} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
      <circle cx={-106} cy={-52} r={13} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
      <circle cx={-144} cy={-50} r={6} fill={TINTA} />
      <circle cx={-108} cy={-50} r={6} fill={TINTA} />
      {etiqueta > 0 ? (
        <g transform={`translate(40 -70) rotate(${-10 + Math.sin(frame / 6) * 8}) scale(${etiqueta})`}>
          <path d="M 0 0 L 40 -70" stroke={TINTA} strokeWidth={4} />
          <path d="M 20 -70 L 150 -96 L 168 -40 L 38 -14 Z" fill="#FFD93D" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={40} cy={-50} r={7} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
          <text x={100} y={-42} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={44} fill={TINTA} transform="rotate(-11 100 -50)">
            $ ???
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** El cerebro acomodando cajas de recuerdos en un estante. Centrado en (0, 0). */
const CerebroGuarda: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const cajas = ["MATE", "NOMBRES", "CHISTES"];
  const huecos = [
    { x: 70, y: -90 },
    { x: 70, y: 0 },
    { x: 70, y: 90 },
  ];
  const brinco = Math.abs(Math.sin(frame / 5)) * 10;
  return (
    <g>
      {/* estante */}
      <rect x={-10} y={-150} width={200} height={300} rx={10} fill="#C9935F" stroke={TINTA} strokeWidth={5} />
      {[-45, 45].map((sy) => (
        <rect key={sy} x={-10} y={sy - 6} width={200} height={12} fill="#8A5A3C" />
      ))}
      {cajas.map((c, i) => {
        const q = suave(tramo(frame, desde + 12 + i * 20, 14));
        const bx = lerp(-150, huecos[i].x + 30, q);
        const by = lerp(-20 - brinco, huecos[i].y, q) - Math.sin(q * Math.PI) * 60;
        if (frame < desde + 12 + i * 20) return null;
        return (
          <g key={c} transform={`translate(${bx} ${by})`}>
            <rect x={-80} y={-34} width={160} height={68} rx={8} fill="#F2C27A" stroke={TINTA} strokeWidth={4} />
            <text x={0} y={12} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={c.length > 5 ? 30 : 36} fill={TINTA}>
              {c}
            </text>
          </g>
        );
      })}
      {/* cerebrito */}
      <g transform={`translate(-170 ${10 - brinco})`}>
        <path
          d="M -70 10 Q -86 -40 -50 -60 Q -30 -90 6 -76 Q 40 -92 62 -62 Q 92 -40 76 6 Q 84 46 46 56 Q 0 74 -40 56 Q -80 50 -70 10 Z"
          fill="#FF9EB5"
          stroke={TINTA}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d="M -40 -40 Q -20 -20 -40 0 M 10 -60 Q 0 -30 20 -10 M 40 -40 Q 56 -10 40 20" stroke="#E46A8A" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={-18} cy={10} r={9} fill={TINTA} />
        <circle cx={22} cy={10} r={9} fill={TINTA} />
        <path d="M -10 32 Q 2 42 14 32" stroke={TINTA} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M -60 60 L -66 96 M 50 60 L 56 96" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Burbujas del chat de los amigos que salen del celular (en el mundo). */
const ChatAmigos: React.FC<{ x: number; y: number; desde: number[] }> = ({ x, y, desde }) => {
  const frame = useCurrentFrame();
  const textos = ["¡EL GORILA!", "¡LOS 100!", "¿Y SI SON 200?", "¡GORILA!!!", "¡NO SABEN NADA!"];
  const colores = ["#FFFFFF", "#B4F08C", "#FFFFFF", "#B4F08C", "#FFFFFF"];
  return (
    <g>
      {desde.map((f, i) => {
        if (frame < f) return null;
        const k = pop(tramo(frame, f, 8));
        const ancho = textos[i].length * 24 + 50;
        const lado = i % 2 ? 1 : -1;
        const bx = x + lado * 40 + (i % 2 ? 0 : -ancho + 80);
        const subida = Math.min(4, desde.filter((d) => frame >= d).length - 1 - i);
        const by = y - 140 - i * 0 - subida * 92;
        return (
          <g key={i} transform={`translate(${bx + ancho / 2} ${by}) scale(${k}) translate(${-ancho / 2} 0)`} opacity={1 - Math.max(0, subida - 3) * 0.5}>
            <rect x={0} y={-36} width={ancho} height={72} rx={30} fill={colores[i]} stroke={TINTA} strokeWidth={5} />
            <path d={lado < 0 ? `M ${ancho - 60} 30 L ${ancho - 30} 62 L ${ancho - 30} 30` : "M 30 30 L 30 62 L 60 30"} fill={colores[i]} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
            <text x={ancho / 2} y={14} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={40} fill={TINTA}>
              {textos[i]}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Camión de cemento que va hacia la derecha. (x = centro, piso en y = 0). */
const CamionCemento: React.FC<{ x: number; y?: number }> = ({ x, y = 0 }) => {
  const frame = useCurrentFrame();
  const giro = (frame * 9) % 160;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={420} ry={26} fill="#000" opacity={0.16} />
      <rect x={-400} y={-130} width={760} height={50} rx={10} fill="#3D4A5C" stroke={TINTA} strokeWidth={5} />
      <clipPath id="tambor-007">
        <ellipse cx={-90} cy={-250} rx={250} ry={130} />
      </clipPath>
      <ellipse cx={-90} cy={-250} rx={250} ry={130} fill="#D7DCE4" />
      <g clipPath="url(#tambor-007)">
        {[-480, -320, -160, 0, 160, 320].map((sx) => (
          <path key={sx} d={`M ${sx + giro - 200} -400 l 120 0 l -160 300 l -120 0 Z`} fill="#F2A93B" />
        ))}
      </g>
      <ellipse cx={-90} cy={-250} rx={250} ry={130} fill="none" stroke={TINTA} strokeWidth={6} />
      <path d="M -330 -230 l -60 -40" stroke={TINTA} strokeWidth={14} strokeLinecap="round" />
      <path d="M 190 -360 H 300 Q 370 -360 390 -250 L 400 -130 H 190 Z" fill="#F2A93B" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 220 -330 H 296 Q 340 -330 352 -250 H 220 Z" fill="#A9D6EE" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <rect x={380} y={-180} width={30} height={22} rx={8} fill="#FFE66D" stroke={TINTA} strokeWidth={4} />
      {[-290, -110, 290].map((rx) => (
        <g key={rx}>
          <circle cx={rx} cy={-60} r={56} fill="#2D3A4D" stroke={TINTA} strokeWidth={6} />
          <circle cx={rx} cy={-60} r={22} fill="#D7DCE4" stroke={TINTA} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Escenario de festival escolar (para el recuerdo de 2014). Tablado con tapa en y = −200. */
const Tablado: React.FC = () => (
  <g>
    <rect x={-1500} y={-1500} width={3000} height={1500} fill="#5B3A6E" />
    {[-1400, 1000].map((cx) => (
      <path key={cx} d={`M ${cx} -1500 h 400 v 1500 q -100 -40 -200 0 q -100 -40 -200 0 Z`} fill="#D94A5A" stroke={TINTA} strokeWidth={6} />
    ))}
    <rect x={-1100} y={-1200} width={2200} height={170} rx={24} fill="#FFD93D" stroke={TINTA} strokeWidth={7} />
    <text x={0} y={-1085} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={110} fill={TINTA}>
      FESTIVAL 2014
    </text>
    <rect x={-900} y={-200} width={1800} height={240} fill="#B07A4F" stroke={TINTA} strokeWidth={7} />
    {[-700, -400, -100, 200, 500].map((tx) => (
      <path key={tx} d={`M ${tx} -200 V 40`} stroke="#8A5A3C" strokeWidth={6} />
    ))}
    <rect x={-920} y={-214} width={1840} height={30} rx={8} fill="#C9935F" stroke={TINTA} strokeWidth={6} />
  </g>
);

/** Disfraz de árbol para Tito chiquito: hojas alrededor de la cara y tronco sobre el cuerpo (coordenadas desde los pies). */
const DisfrazArbol: React.FC<{ altura: number }> = ({ altura }) => {
  const k = altura / 600;
  const cy = -altura * (582 / 600) + 152 * k;
  // Copa del árbol: un arco de hojas sobre la cabeza (de oreja a oreja), la cara queda libre
  const hojas = new Array(9).fill(0).map((_, i) => {
    const a = Math.PI * (0.95 + (i / 8) * 1.1);
    const lejos = i % 2 ? 1.05 : 1.3;
    return { x: Math.cos(a) * 150 * k * lejos, y: cy - 10 * k + Math.sin(a) * 150 * k * lejos, r: (i % 2 ? 70 : 82) * k };
  });
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
      <rect x={-80 * k} y={cy + 120 * k} width={160 * k} height={-cy - 120 * k - 6} rx={20 * k} fill="#8A5A3C" stroke={TINTA} strokeWidth={5} />
      <path d={`M ${-40 * k} ${cy + 200 * k} q 10 40 0 80 M ${30 * k} ${cy + 260 * k} q -10 40 0 80`} stroke="#6B4129" strokeWidth={6} fill="none" />
      <path d={`M ${-70 * k} ${cy + 220 * k} L ${-190 * k} ${cy + 120 * k} M ${70 * k} ${cy + 220 * k} L ${190 * k} ${cy + 130 * k}`} stroke="#8A5A3C" strokeWidth={22 * k} strokeLinecap="round" />
      {hojas.map((h, i) => (
        <circle key={i} cx={h.x} cy={h.y} r={h.r} fill={i % 2 ? "#5FB36B" : "#79D184"} stroke={TINTA} strokeWidth={5} />
      ))}
    </svg>
  );
};

/** Gira y traslada a un grupo desde un punto del mundo (x, y) = pivote. */
const Grupo: React.FC<{ x: number; y: number; dx?: number; dy?: number; rot?: number; children: React.ReactNode }> = ({ x, y, dx = 0, dy = 0, rot = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)` }}>
    {children}
  </div>
);

/** Ojeras de desvelado sobre Tito sentado. */
const Ojeras: React.FC = () => {
  const o = enCuerpo(SENTADO, PUNTOS_TITO.ojos);
  return (
    <g opacity={0.8}>
      {[-1, 1].map((l) => (
        <path key={l} d={`M ${o.x + l * 46 - 26} ${o.y + 30} Q ${o.x + l * 46} ${o.y + 48} ${o.x + l * 46 + 26} ${o.y + 30}`} stroke="#7B5AA6" strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

// ---------- Piezas en pantalla ----------

/** Diploma de "empleado del mes" del algoritmo (dentro de PantallaBit). */
const Diploma: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const k = pop(tramo(frame, desde, 12));
  return (
    <div
      style={{
        width: 760,
        padding: "40px 30px 46px",
        background: "#FFF8E6",
        border: `12px solid #E9C46A`,
        outline: `8px solid ${TINTA}`,
        borderRadius: 30,
        textAlign: "center",
        transform: `scale(${k}) rotate(-3deg)`,
        fontFamily: FUENTE_TITULO,
        color: TINTA,
      }}
    >
      <div style={{ fontSize: 70, color: "#E9A23B", ...contorno(6) }}>★ ★ ★</div>
      <div style={{ fontSize: 104, lineHeight: 1 }}>EMPLEADO</div>
      <div style={{ fontSize: 104, lineHeight: 1 }}>DEL MES</div>
      <div
        style={{
          margin: "26px auto",
          width: 220,
          height: 220,
          borderRadius: "50%",
          background: "#7CF5FF",
          border: `8px solid ${TINTA}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 120,
        }}
      >
        TÚ
      </div>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 46 }}>RÉCORD: 3:47 A. M.</div>
    </div>
  );
};

/** Barra de "nivel" que se llena (energía, concentración). */
const Medidor: React.FC<{ etiqueta: string; desde: number; hasta: number; top: number; color: string }> = ({ etiqueta, desde, hasta, top, color }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const entra = pop(tramo(frame, desde, 10));
  const lleno = Easing.bezier(0.2, 0.9, 0.3, 1)(tramo(frame, desde + 6, 26));
  const sale = tramo(frame, hasta - 6, 6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top, transform: `scale(${entra * (1 - sale)})`, transformOrigin: "50% 50%" }}>
        <div style={{ fontFamily: FUENTE_TITULO, fontSize: 64, color: "#FFFFFF", ...contorno(10), marginBottom: 6 }}>{etiqueta}</div>
        <div style={{ height: 64, borderRadius: 32, background: "#FFFFFF", border: `8px solid ${TINTA}`, overflow: "hidden" }}>
          <div style={{ width: `${lleno * 100}%`, height: "100%", background: color, borderRight: lleno > 0.02 ? `6px solid ${TINTA}` : undefined }} />
        </div>
        <div style={{ position: "absolute", right: 24, top: 82, fontFamily: FUENTE_TITULO, fontSize: 50, color: "#FFFFFF", ...contorno(8) }}>{Math.round(lleno * 100)} %</div>
      </div>
    </AbsoluteFill>
  );
};

/** Sol de mediodía, con cara, que se asoma arriba a la derecha. */
const SolMediodia: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const k = pop(tramo(frame, desde, 14));
  const giro = (frame - desde) * 1.5;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(800 520) scale(${k})`}>
          <g transform={`rotate(${giro})`}>
            {new Array(12).fill(0).map((_, i) => (
              <path key={i} transform={`rotate(${i * 30})`} d="M -26 -190 L 0 -270 L 26 -190 Z" fill="#FFB93D" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
            ))}
          </g>
          <circle r={170} fill="#FFD93D" stroke={TINTA} strokeWidth={9} />
          <circle cx={-56} cy={-20} r={16} fill={TINTA} />
          <circle cx={56} cy={-20} r={16} fill={TINTA} />
          <circle cx={-96} cy={34} r={22} fill="#FF9E7A" opacity={0.7} />
          <circle cx={96} cy={34} r={22} fill="#FF9E7A" opacity={0.7} />
          <path d="M -60 40 Q 0 100 60 40" stroke={TINTA} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** La pantalla del celular a las 4 a. m.: tutorial de la casa del cocodrilo. */
const TutorialCocodrilo: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const k = pop(tramo(frame, desde, 12));
  const asoma = Math.max(0, Math.sin((frame - desde) / 9)) * 14;
  const avance = 0.86 + tramo(frame, desde, 120) * 0.08;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(330 620) rotate(-5) scale(${k})`}>
          <rect x={-210} y={-330} width={420} height={660} rx={46} fill="#2D3A4D" stroke={TINTA} strokeWidth={10} />
          <rect x={-182} y={-296} width={364} height={592} rx={24} fill="#E9F7FF" />
          <rect x={-182} y={-296} width={364} height={84} rx={24} fill="#FF5D73" />
          <rect x={-182} y={-240} width={364} height={28} fill="#FF5D73" />
          <text x={0} y={-238} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={44} fill="#FFFFFF">
            TUTORIAL
          </text>
          {/* la casita y el cocodrilo */}
          <rect x={-182} y={60} width={364} height={60} fill="#9FD3A8" />
          <rect x={-120} y={-60} width={240} height={150} fill="#F2C27A" stroke={TINTA} strokeWidth={6} />
          <path d="M -150 -56 L 0 -170 L 150 -56 Z" fill="#E5484D" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -40 90 V 10 Q 0 -24 40 10 V 90 Z" fill="#5B3A2E" stroke={TINTA} strokeWidth={5} />
          <g transform={`translate(${-6 + asoma} 54)`}>
            <path d="M -30 0 Q -30 -34 6 -36 L 96 -30 Q 112 -24 104 -6 L 0 10 Z" fill="#5FB36B" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={6} cy={-38} r={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
            <circle cx={9} cy={-38} r={6} fill={TINTA} />
            <path d="M 30 -12 l 8 8 l 8 -8 l 8 8 l 8 -8 l 8 8" stroke="#FFFFFF" strokeWidth={4} fill="none" />
          </g>
          <text x={0} y={180} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={40} fill={TINTA}>
            PASO 47 DE 52
          </text>
          <rect x={-150} y={220} width={300} height={16} rx={8} fill="#C9D3E0" />
          <rect x={-150} y={220} width={300 * avance} height={16} rx={8} fill="#FF5D73" />
          <circle cx={-150 + 300 * avance} cy={228} r={14} fill="#FF5D73" stroke={TINTA} strokeWidth={4} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const desvelo = g.t("01", 20); // "…no me desvelo?"
  const michiHabla = g.t("02", -4);
  const vidas = g.t("02", 46); // "Ni en mis siete vidas."
  const juntos = g.fin("02", 2);
  const enMano = frame < desvelo;
  const cel = enMano ? celEnMano() : enCuerpo(SENTADO, PUNTOS_TITO.manoIzq.normal);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: SENTADO.x + 30, y: CARA_SENTADO.y + 40, zoom: 2.5 },
          { f: desvelo - 6, x: SENTADO.x + 30, y: CARA_SENTADO.y + 40, zoom: 2.4, curva: "lineal" },
          { f: desvelo + 8, x: SENTADO.x + 30, y: CARA_SENTADO.y + 60, zoom: 2.1, curva: "rapido" },
          { f: michiHabla, x: MICHI_CAMA.x, y: MICHI_CAMA.y - 240, zoom: 2.5, curva: "corte" },
          { f: juntos - 4, x: MICHI_CAMA.x, y: MICHI_CAMA.y - 230, zoom: 2.3, curva: "lineal" },
          { f: juntos + 8, x: CAMA - 80, y: -560, zoom: 1.5, curva: "rapido" },
        ]}
        sacudidas={[{ f: desvelo, fuerza: 8, dur: 8 }]}
      >
        <VentanaNoche />
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...SENTADO}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "neutral"], [desvelo - 6, "picaro"]])}
            pose={segun(frame, [[0, "pensar"], [desvelo, "senalar"]])}
            mirar={segun(frame, [[0, 0.4], [desvelo, 0], [juntos, 0.8]])}
          />
          <Dibujo>
            {enMano ? <Cel x={cel.x} y={cel.y} escala={0.95} rot={-8} luz={1} /> : null}
            <CobijaSentado />
          </Dibujo>
          <Actor
            personaje="michi"
            {...MICHI_CAMA}
            boca={g.boca("michi")}
            mirar={-1}
            expresion={segun(frame, [[0, "dormido"], [michiHabla, "sorprendido"], [vidas, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [vidas, "senalar"]])}
            movimientos={[{ tipo: "rebotar", desde: michiHabla, dur: 10 }]}
            semilla={2}
          />
        </Capa>
        <Noche opacidad={0.9} />
        <Capa p={1}>
          <Dibujo>
            <LuzCel x={cel.x} y={cel.y - 40} luz={enMano ? 1 : 0} />
          </Dibujo>
        </Capa>
      </Escenario>
      <Gancho pregunta="NO TE DESVELARAS HOY?" desde={0} dur={michiHabla} />
      <Signo x={700} y={640} desde={michiHabla + 2} texto="!" />
      <Onomatopeya texto="¿¡TÚ!?" x={540} y={560} desde={michiHabla + 6} dur={vidas - michiHabla - 6} tam={150} color="#FFD93D" rot={-6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={desvelo} volumen={0.5} />
      <Sfx nombre="whoosh" desde={michiHabla} volumen={0.4} />
      <Sfx nombre="tension" desde={juntos - 6} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. 10:00 — apagas el celular; la mano de mamá en la frente ----------

const EscDiez: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const lanza = g.t("03", 40); // "apagas el celular."
  const aterriza = lanza + 16;
  const mama = g.t("03", 88); // "Tu mamá te toca la frente:"
  const toca = mama + 14;
  const fiebre = g.t("03", 147); // "¿tendrás fiebre?"
  const desdeMano = celEnMano();
  const q = tramo(frame, lanza, aterriza - lanza);
  const cel =
    frame < lanza
      ? { x: desdeMano.x, y: desdeMano.y, rot: -8 }
      : { x: lerp(desdeMano.x, CEL_BURO.x, suave(q)), y: lerp(desdeMano.y, CEL_BURO.y, q) - Math.sin(q * Math.PI) * 220, rot: lerp(-8, -440, q) };
  const luz = 1 - tramo(frame, aterriza + 4, 6);
  const frente = enCuerpo(SENTADO, [200, 66]);
  const entra = Easing.bezier(0.2, 0.8, 0.3, 1)(tramo(frame, mama, toca - mama));
  const palmadita = frame >= toca && frame < toca + 26 ? -Math.abs(Math.sin(((frame - toca) / 26) * Math.PI * 3)) * 18 : 0;
  const brazo = { x: lerp(frente.x + 1500, frente.x + 70, entra), y: frente.y + 30 + palmadita };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: SENTADO.x - 60, y: -580, zoom: 1.7 },
          { f: lanza, x: BURO + 200, y: -460, zoom: 1.5, curva: "suave" },
          { f: aterriza + 4, x: BURO + 60, y: -380, zoom: 2.5, curva: "rapido" },
          { f: mama - 4, x: SENTADO.x + 120, y: -560, zoom: 1.5, curva: "corte" },
          { f: toca + 4, x: SENTADO.x + 90, y: -620, zoom: 2.0, curva: "rapido" },
        ]}
        sacudidas={[{ f: toca, fuerza: 6, dur: 8 }]}
      >
        <VentanaNoche />
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
            {frame >= aterriza ? <Cel x={CEL_BURO.x} y={CEL_BURO.y} rot={-80} escala={0.95} luz={luz} /> : null}
          </Dibujo>
          <Actor
            personaje="tito"
            {...SENTADO}
            expresion={segun(frame, [[0, "neutral"], [aterriza, "feliz"], [toca, "sorprendido"], [fiebre, "molesto"]])}
            pose={segun(frame, [[0, "pensar"], [lanza, "normal"]])}
            mirar={segun(frame, [[0, 0.3], [lanza, -1], [aterriza + 14, 0], [toca, 0.7]])}
          />
          <Dibujo>
            {frame < aterriza ? <Cel x={cel.x} y={cel.y} rot={cel.rot} escala={0.95} luz={1} /> : null}
            <CobijaSentado />
            {frame >= mama ? <BrazoMama x={brazo.x} y={brazo.y} escala={0.75} /> : null}
          </Dibujo>
        </Capa>
        <Noche opacidad={0.65} />
        <Capa p={1}>
          <Dibujo>
            <LuzCel x={frame < aterriza ? cel.x : CEL_BURO.x} y={frame < aterriza ? cel.y - 30 : CEL_BURO.y - 40} luz={luz} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "10:00", "NOCHE"]]} />
      <Onomatopeya texto="CLIC" x={560} y={760} desde={aterriza + 4} dur={22} tam={120} color="#FFFFFF" rot={-6} />
      <Signo x={760} y={560} desde={fiebre} dur={g.duracion - fiebre} texto="?" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={lanza} volumen={0.5} />
      <Sfx nombre="pop" desde={aterriza} volumen={0.6} />
      <Sfx nombre="whoosh" desde={mama} volumen={0.3} />
      <Sfx nombre="golpe" desde={toca} volumen={0.3} />
      <Sfx nombre="boing" desde={fiebre} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. 10:15 — el recuerdo vergonzoso de 2014 ----------

const KID = 480;
const TABLADO = -200;

const EscDiezCuarto: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const cierra = g.t("04", 43); // "cierras los ojos."
  const recuerda = g.t("04", 90); // "Tu cerebro te recuerda una tontería"
  const flashIni = recuerda + 2;
  const tropieza = g.t("04", 128);
  const cae = g.t("04", 140);
  const flashFin = g.fin("04", -6);
  const despierta = flashFin;
  const enRecuerdo = frame >= flashIni && frame < flashFin;
  const qc = acelera(tramo(frame, cae, 14));
  const qt = frame >= tropieza && frame < cae ? Math.sin(frame * 1.4) * 8 : 0;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: CAMA - 60, y: -440, zoom: 1.6 },
          { f: cierra, x: CARA_ACOSTADO.x + 40, y: -380, zoom: 2.4, curva: "suave" },
          { f: despierta, x: CARA_ACOSTADO.x + 20, y: -340, zoom: 2.8, curva: "corte" },
        ]}
        sacudidas={[{ f: despierta, fuerza: 18, dur: 16 }]}
      >
        <VentanaNoche />
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
            <Cel x={CEL_BURO.x} y={CEL_BURO.y} rot={-80} escala={0.95} luz={0} />
          </Dibujo>
          <TitoAcostado
            expresion={segun(frame, [[0, "neutral"], [cierra, "dormido"], [despierta, "asustado"]])}
            pose={frame >= despierta ? "panico" : "normal"}
            movimientos={[{ tipo: "temblar", desde: despierta, dur: 24, fuerza: 8 }]}
          />
          <Dibujo>
            <CobijaAcostado />
          </Dibujo>
        </Capa>
        <Noche opacidad={1.1} />
      </Escenario>
      {enRecuerdo ? (
        <AbsoluteFill style={{ filter: "sepia(0.55) saturate(0.85) brightness(1.04)" }}>
          <Escenario
            lugar="parque"
            camara={[
              { f: flashIni, x: 0, y: -560, zoom: 1.3 },
              { f: cae, x: 40, y: -540, zoom: 1.45, curva: "lineal" },
              { f: cae + 14, x: 340, y: -200, zoom: 1.4, curva: "rapido" },
            ]}
            sacudidas={[{ f: cae + 14, fuerza: 20, dur: 14 }]}
          >
            <Capa p={1}>
              <Dibujo>
                <Tablado />
              </Dibujo>
              <Grupo x={0} y={TABLADO} dx={qc * 150 + qt} dy={qc * 250} rot={qc * 82}>
                <Actor
                  personaje="tito"
                  x={0}
                  altura={KID}
                  expresion={segun(frame, [[0, "feliz"], [tropieza, "sorprendido"], [cae + 14, "asustado"]])}
                  pose={segun(frame, [[0, "senalar"], [tropieza, "panico"]])}
                  mirar={0}
                  boca={frame < tropieza ? masticar(frame) : "X"}
                />
                <DisfrazArbol altura={KID} />
              </Grupo>
              <Polvo x={330} y={60} desde={cae + 14} />
            </Capa>
            <Capa p={1.3}>
              <Dibujo>
                {[-900, -620, -340, -60, 220, 500, 780, 1060].map((hx, i) => (
                  <g key={hx} transform={`translate(${hx} ${300 + (i % 2) * 40 - (frame >= cae + 16 ? Math.abs(Math.sin((frame + i * 5) / 3)) * 24 : 0)})`}>
                    <circle cx={0} cy={0} r={110} fill="#2A2238" />
                    <rect x={-150} y={70} width={300} height={400} rx={80} fill="#2A2238" />
                  </g>
                ))}
              </Dibujo>
            </Capa>
          </Escenario>
          <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(60, 35, 10, 0.75)", border: `18px solid #F4E3C1`, borderRadius: 40 }} />
        </AbsoluteFill>
      ) : null}
      <CartelDia cambios={[[0, "10:00", "NOCHE"], [8, "10:15", "NOCHE"]]} hasta={flashIni} />
      <Destello desde={flashIni} dur={8} />
      <Onomatopeya texto="¡PUM!" x={700} y={760} desde={cae + 14} dur={20} tam={190} color="#FF8FA3" rot={8} />
      <Onomatopeya texto="JAJAJA" x={300} y={1050} desde={cae + 20} dur={flashFin - cae - 20} tam={110} color="#FFD93D" rot={-8} />
      <Onomatopeya texto="JAJAJA" x={780} y={980} desde={cae + 26} dur={flashFin - cae - 26} tam={90} color="#FFFFFF" rot={6} />
      <Destello desde={despierta} dur={6} />
      <LineasAccion desde={despierta} dur={g.duracion - despierta} />
      <Onomatopeya texto="¡NOOO!" x={540} y={620} desde={despierta + 2} dur={g.duracion - despierta - 2} tam={200} color="#FF8FA3" rot={-6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={flashIni} volumen={0.5} />
      <Sfx nombre="boing" desde={tropieza} volumen={0.5} />
      <Sfx nombre="golpe" desde={cae + 14} volumen={0.8} />
      <Sfx nombre="tension" desde={despierta} volumen={0.5} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 4. 11:00 — te duermes; el algoritmo pierde a su empleado ----------

const EscOnce: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const duerme = g.t("05", 32); // "te duermes."
  const pantalla = g.t("05", 72); // "El algoritmo pierde…"
  const comprometido = g.t("05", 140); // "…más comprometido."
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: CAMA - 40, y: -440, zoom: 1.4 },
          { f: pantalla, x: CARA_ACOSTADO.x + 60, y: -400, zoom: 1.9, curva: "lineal" },
        ]}
      >
        <VentanaNoche />
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
            <Cel x={CEL_BURO.x} y={CEL_BURO.y} rot={-80} escala={0.95} luz={0} />
          </Dibujo>
          <TitoAcostado expresion={frame < duerme - 10 ? "neutral" : "dormido"} />
          <Dibujo>
            <CobijaAcostado />
            <Zzz x={CARA_ACOSTADO.x - 40} y={-470} desde={duerme} escala={1.1} />
          </Dibujo>
        </Capa>
        <Noche opacidad={1.2} />
      </Escenario>
      <CartelDia cambios={[[0, "10:15", "NOCHE"], [8, "11:00", "NOCHE"]]} hasta={pantalla} />
      {frame >= pantalla ? (
        <PantallaBit titulo="ALGORITMO.EXE">
          <Diploma desde={pantalla + 4} />
        </PantallaBit>
      ) : null}
      <Sello texto="AUSENTE" tipo="no" desde={comprometido} dur={g.duracion - comprometido} y={980} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="glitch" desde={pantalla} volumen={0.6} />
      <Sfx nombre="ding" desde={pantalla + 6} volumen={0.4} />
      <Sfx nombre="golpe" desde={comprometido} volumen={0.8} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. 2:00 — descansas en vez de investigar cuánto cuesta un hipopótamo ----------

const EscDos: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const descansa = g.t("06", 32); // "descansas en vez de investigar"
  const cuanto = g.t("06", 96); // "cuánto cuesta un hipopótamo."
  const truena = g.fin("06", 6);
  const michi = { x: CAMA + 130, y: -398, altura: 400 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: CAMA - 20, y: -460, zoom: 1.35 },
          { f: cuanto - 8, x: CARA_ACOSTADO.x + 80, y: -400, zoom: 2.0, curva: "suave" },
          { f: cuanto + 6, x: CAMA - 80, y: -640, zoom: 1.45, curva: "rapido" },
          { f: truena - 2, x: CAMA - 80, y: -630, zoom: 1.5, curva: "lineal" },
          { f: truena + 8, x: CAMA - 40, y: -480, zoom: 1.5, curva: "rapido" },
        ]}
      >
        <VentanaNoche />
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
            <Cel x={CEL_BURO.x} y={CEL_BURO.y} rot={-80} escala={0.95} luz={0} />
          </Dibujo>
          <TitoAcostado expresion="dormido" movimientos={[{ tipo: "temblar", desde: truena, dur: 10, fuerza: 3 }]} />
          <Dibujo>
            <CobijaAcostado />
          </Dibujo>
          <Actor personaje="michi" {...michi} expresion="dormido" mirar={-0.5} semilla={4} />
          <Dibujo>
            <Zzz x={CARA_ACOSTADO.x - 40} y={-470} desde={0} escala={1.1} />
            <Zzz x={michi.x + 80} y={-640} desde={10} escala={0.8} />
            <NubePensamiento id="nube-hipo" x={CAMA - 60} y={-780} rx={320} ry={220} desde={cuanto - 8} hasta={truena} origen={{ x: CARA_ACOSTADO.x - 20, y: -380 }}>
              <g transform="scale(1.05)">
                <Hipopotamo etiqueta={pop(tramo(frame, cuanto + 24, 10))} />
              </g>
            </NubePensamiento>
          </Dibujo>
        </Capa>
        <Noche opacidad={1.15} />
      </Escenario>
      <CartelDia cambios={[[0, "11:00", "NOCHE"], [8, "2:00", "MADRUGADA"]]} hasta={cuanto - 8} />
      <Onomatopeya texto="¡PFF!" x={540} y={600} desde={truena} dur={g.duracion - truena} tam={170} color="#FFFFFF" rot={-6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="mareo" desde={descansa} volumen={0.25} />
      <Sfx nombre="pop" desde={cuanto - 6} volumen={0.6} />
      <Sfx nombre="ding" desde={cuanto + 24} volumen={0.5} />
      <Sfx nombre="pop" desde={truena} volumen={0.8} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. 4:00 — el cerebro guarda recuerdos; el chat sigue con el gorila ----------

const EscCuatro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const guarda = g.t("07", 30); // "tu cerebro guarda recuerdos."
  const amigos = g.t("07", 96); // "Tus amigos discuten si un gorila"
  const cien = g.t("07", 168); // "le gana a cien señores."
  const burbujas = [amigos + 6, amigos + 26, amigos + 48, amigos + 72, cien + 14];
  const vibra = frame >= amigos - 4 ? Math.sin(frame * 2.7) * 7 : 0;
  const luz = tramo(frame, amigos - 6, 4);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: CARA_ACOSTADO.x + 40, y: -400, zoom: 2.2 },
          { f: guarda - 10, x: CARA_ACOSTADO.x + 40, y: -410, zoom: 2.1, curva: "lineal" },
          { f: guarda + 6, x: CAMA - 60, y: -660, zoom: 1.45, curva: "rapido" },
          { f: amigos - 14, x: CAMA - 60, y: -650, zoom: 1.5, curva: "lineal" },
          { f: amigos, x: BURO + 30, y: -470, zoom: 2.0, curva: "rapido" },
          { f: cien, x: BURO + 30, y: -560, zoom: 1.55, curva: "suave" },
        ]}
      >
        <VentanaNoche />
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
            <Cel x={CEL_BURO.x + vibra} y={CEL_BURO.y} rot={-80 + vibra} escala={0.95} luz={luz} />
          </Dibujo>
          <TitoAcostado expresion="dormido" />
          <Dibujo>
            <CobijaAcostado />
            <Zzz x={CARA_ACOSTADO.x - 40} y={-470} desde={0} hasta={guarda} escala={1.1} />
            <NubePensamiento id="nube-cerebro" x={CAMA - 60} y={-800} rx={330} ry={230} desde={guarda - 6} hasta={amigos - 2} origen={{ x: CARA_ACOSTADO.x - 20, y: -380 }}>
              <CerebroGuarda desde={guarda} />
            </NubePensamiento>
          </Dibujo>
        </Capa>
        <Noche opacidad={1.2} />
        <Capa p={1}>
          <Dibujo>
            <LuzCel x={CEL_BURO.x} y={CEL_BURO.y - 60} luz={luz} r={360} />
            <ChatAmigos x={CEL_BURO.x} y={CEL_BURO.y} desde={burbujas} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "2:00", "MADRUGADA"], [8, "4:00", "MADRUGADA"]]} hasta={guarda - 4} />
      <Onomatopeya texto="BZZZ" x={820} y={1180} desde={amigos - 2} dur={30} tam={110} color="#7CF5FF" rot={8} />
      <TarjetaDato valor="1 vs 100" texto="debate de las 4 a. m." desde={cien + 4} dur={g.duracion - cien - 4} color="#B4F08C" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={guarda + 12} volumen={0.3} />
      <Sfx nombre="ding" desde={guarda + 32} volumen={0.3} />
      <Sfx nombre="ding" desde={guarda + 52} volumen={0.3} />
      <Sfx nombre="boing" desde={amigos - 4} volumen={0.3} />
      {burbujas.map((f) => (
        <Sfx key={f} nombre="pop" desde={f} volumen={0.45} />
      ))}
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. 7:00 — ocho horas de sueño y ningún camión de cemento ----------

const PARADO = { x: -360, altura: TITO };

const EscSiete: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const ocho = g.t("08", 34); // "dormiste ocho horas"
  const brinca = g.t("08", 78); // "y no sientes que te atropelló…"
  const salto = g.t("08", 112);
  const pasa = salto + 13;
  const enCama = frame < brinca;
  const camionX = PARADO.x + (frame - pasa) * 80;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: SENTADO.x + 40, y: -640, zoom: 2.0 },
          { f: ocho, x: SENTADO.x + 160, y: -580, zoom: 1.5, curva: "suave" },
          { f: brinca, x: PARADO.x + 60, y: -380, zoom: 1.25, curva: "corte" },
          { f: salto - 16, x: PARADO.x + 60, y: -470, zoom: 1.05, curva: "suave" },
        ]}
        sacudidas={[{ f: salto + 26, fuerza: 10, dur: 10 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
            <Cel x={CEL_BURO.x} y={CEL_BURO.y} rot={-80} escala={0.95} luz={0} />
          </Dibujo>
          {enCama ? (
            <>
              <Actor personaje="tito" {...SENTADO} expresion="feliz" pose={segun(frame, [[0, "panico"], [ocho + 30, "senalar"]])} mirar={0.3} movimientos={[{ tipo: "rebotar", desde: 6, dur: 12 }]} />
              <Dibujo>
                <CobijaSentado />
              </Dibujo>
              <Actor personaje="michi" {...MICHI_CAMA} expresion={segun(frame, [[0, "dormido"], [ocho, "sorprendido"]])} mirar={-1} semilla={2} />
            </>
          ) : (
            <>
              <Dibujo>
                <CobijaAcostado />
              </Dibujo>
              <Actor
                personaje="tito"
                {...PARADO}
                expresion={segun(frame, [[0, "feliz"], [salto - 10, "sorprendido"], [salto + 4, "picaro"]])}
                pose={segun(frame, [[0, "senalar"], [salto, "panico"], [salto + 26, "senalar"]])}
                mirar={segun(frame, [[0, 0], [salto - 14, -1], [salto + 26, 0.4]])}
                movimientos={[
                  { tipo: "aparecer", desde: brinca, dur: 6 },
                  { tipo: "saltar", desde: salto, dur: 26, altura: 440 },
                ]}
              />
              <Dibujo>{frame >= pasa - 34 && frame < pasa + 34 ? <CamionCemento x={camionX} y={20} /> : null}</Dibujo>
            </>
          )}
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "4:00", "MADRUGADA"], [8, "7:00", "MAÑANA"]]} hasta={ocho} />
      <Particulas tipo="chispas" desde={6} hasta={ocho} cantidad={30} />
      <TarjetaDato valor="8 h" texto="de sueño" desde={ocho + 2} dur={brinca - ocho - 2} color="#FFD93D" />
      <Destello desde={brinca} dur={6} color="#FFF3B0" />
      <LineasAccion desde={salto} dur={26} />
      <Onomatopeya texto="¡HOP!" x={540} y={520} desde={salto + 4} dur={24} tam={190} color="#B4F08C" rot={-8} />
      <Onomatopeya texto="¡NI UN RASGUÑO!" x={540} y={620} desde={salto + 30} dur={g.duracion - salto - 30} tam={110} color="#FFFFFF" rot={4} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={6} volumen={0.4} />
      <Sfx nombre="ding" desde={ocho + 2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={brinca} volumen={0.4} />
      <Sfx nombre="whoosh" desde={pasa - 20} volumen={0.8} />
      <Sfx nombre="boing" desde={salto} volumen={0.6} />
      <Sfx nombre="golpe" desde={salto + 26} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 8. 8:00 — desayunas a la hora del desayuno; Michi sospecha ----------

const ESCRITORIO = 900;

const EscOcho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const desayuna = g.t("09", 27); // "desayunas a la hora del desayuno."
  const michiHabla = g.t("10");
  const original = g.t("10", 36); // "Devuélvanme al original."
  const tito = { x: ESCRITORIO - 300, altura: TITO };
  const michi = { x: ESCRITORIO + 160, y: -330, altura: 380 };
  const pan = enCuerpo(tito, PUNTOS_TITO.manoDer.pensar);
  const mordida = frame >= desayuna ? Math.abs(Math.sin((frame - desayuna) / 7)) * 10 : 0;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: ESCRITORIO - 140, y: -440, zoom: 1.3 },
          { f: desayuna, x: tito.x + 60, y: -430, zoom: 1.9, curva: "suave" },
          { f: michiHabla - 2, x: michi.x, y: michi.y - 230, zoom: 2.4, curva: "corte" },
          { f: original - 4, x: michi.x, y: michi.y - 230, zoom: 2.3, curva: "lineal" },
          { f: original + 10, x: ESCRITORIO - 80, y: -460, zoom: 1.4, curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            expresion="feliz"
            pose="pensar"
            mirar={segun(frame, [[0, 0.6], [desayuna, 0]])}
            boca={frame >= desayuna && frame < michiHabla ? masticar(frame) : "X"}
          />
          <Dibujo>
            <PanFrijoles x={pan.x + 16} y={pan.y - 20 - mordida} escala={0.55} rot={-14} />
            <Plato x={ESCRITORIO - 60} y={-334} escala={0.9} />
          </Dibujo>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-1}
            expresion={segun(frame, [[0, "neutral"], [desayuna + 20, "sorprendido"], [michiHabla, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [original, "senalar"]])}
            semilla={2}
          />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "7:00", "MAÑANA"], [8, "8:00", "MAÑANA"]]} hasta={michiHabla} />
      <Onomatopeya texto="ÑAM" x={360} y={640} desde={desayuna + 8} dur={24} tam={130} color="#F2C27A" rot={-8} />
      <Onomatopeya texto="ÑAM" x={720} y={560} desde={desayuna + 36} dur={24} tam={110} color="#F2C27A" rot={8} />
      <Signo x={560} y={560} desde={michiHabla + 2} dur={original - michiHabla} texto="?" />
      <Particulas tipo="chispas" desde={original} hasta={g.duracion} cantidad={24} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={desayuna + 8} volumen={0.4} />
      <Sfx nombre="pop" desde={desayuna + 36} volumen={0.4} />
      <Sfx nombre="tension" desde={michiHabla} volumen={0.5} />
      <Sfx nombre="whoosh" desde={g.salida} volumen={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 9. 12:00 — más energía, más concentración; el día sí tiene mañana ----------

const EscDoce: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const energia = g.t("11", 32); // "más energía,"
  const concentra = g.t("11", 73); // "más concentración."
  const descubre = g.t("11", 134); // "Descubres que el día sí tiene mañana."
  const manana = g.t("11", 176);
  const x0 = -700;
  const recorre = 1000;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, x: x0 + 60, y: -470, zoom: 1.15 },
          { f: descubre, x: x0 + recorre + 60, y: -470, zoom: 1.15, curva: "suave" },
          { f: manana, x: x0 + recorre + 120, y: -700, zoom: 0.95, curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            x={x0}
            altura={TITO}
            expresion={segun(frame, [[0, "feliz"], [descubre + 6, "sorprendido"], [manana + 10, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [energia, "senalar"], [energia + 30, "normal"], [descubre + 6, "senalar"]])}
            mirar={segun(frame, [[0, 1], [descubre, 0.6]])}
            movimientos={[
              { tipo: "caminar", desde: 0, dur: descubre - 4, dx: recorre },
              { tipo: "rebotar", desde: descubre + 4, dur: 12 },
            ]}
          />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "8:00", "MAÑANA"], [8, "12:00", "MEDIODÍA"]]} hasta={energia} />
      <Medidor etiqueta="ENERGÍA" desde={energia} hasta={descubre} top={230} color="#FFD93D" />
      <Medidor etiqueta="CONCENTRACIÓN" desde={concentra} hasta={descubre} top={430} color="#7CF5FF" />
      <SolMediodia desde={descubre + 4} />
      <Destello desde={descubre + 4} dur={8} color="#FFF3B0" />
      <Onomatopeya texto="¿¡EXISTE LA MAÑANA!?" x={540} y={1000} desde={manana} dur={g.duracion - manana} tam={96} color="#FFFFFF" rot={-4} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={energia + 20} volumen={0.4} />
      <Sfx nombre="ding" desde={concentra + 20} volumen={0.4} />
      <Sfx nombre="whoosh" desde={descubre} volumen={0.5} />
      <Sfx nombre="tension" desde={manana} volumen={0.3} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 10. Giro: 10:00 otra vez… "nada más cinco minutitos" ----------

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const plan = g.t("12", 38); // "repites el plan."
  const toma = g.fin("12", 0);
  const llega = toma + 12;
  const tito = g.t("13");
  const michiCara = g.fin("13", 2);
  const enMano = celEnMano();
  const q = tramo(frame, toma, llega - toma);
  const cel =
    frame < toma
      ? { x: CEL_BURO.x, y: CEL_BURO.y, rot: -80 }
      : { x: lerp(CEL_BURO.x, enMano.x, suave(q)), y: lerp(CEL_BURO.y, enMano.y, q) - Math.sin(q * Math.PI) * 160, rot: lerp(-80, -8, q) };
  const luz = tramo(frame, llega, 4);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: CAMA - 160, y: -540, zoom: 1.4 },
          { f: toma - 8, x: BURO + 260, y: -480, zoom: 1.55, curva: "suave" },
          { f: tito - 2, x: SENTADO.x + 30, y: CARA_SENTADO.y + 50, zoom: 2.5, curva: "rapido" },
          { f: michiCara, x: MICHI_CAMA.x, y: MICHI_CAMA.y - 240, zoom: 2.5, curva: "corte" },
        ]}
      >
        <VentanaNoche />
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
            {frame < toma ? <Cel x={cel.x} y={cel.y} rot={cel.rot} escala={0.95} luz={0} /> : null}
          </Dibujo>
          <Actor
            personaje="tito"
            {...SENTADO}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "feliz"], [toma, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [plan, "senalar"], [toma - 4, "pensar"]])}
            mirar={segun(frame, [[0, 0.3], [toma - 8, -1], [llega, 0.2]])}
          />
          <Dibujo>
            {frame >= toma ? <Cel x={cel.x} y={cel.y} rot={cel.rot} escala={0.95} luz={luz} /> : null}
            <CobijaSentado />
          </Dibujo>
          <Actor
            personaje="michi"
            {...MICHI_CAMA}
            mirar={-1}
            expresion={segun(frame, [[0, "neutral"], [llega, "sorprendido"], [michiCara, "molesto"]])}
            pose="normal"
            semilla={2}
          />
        </Capa>
        <Noche opacidad={0.85} />
        <Capa p={1}>
          <Dibujo>
            <LuzCel x={cel.x} y={cel.y - 40} luz={luz} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "12:00", "MEDIODÍA"], [8, "10:00", "NOCHE"]]} hasta={tito} />
      <Onomatopeya texto="SÍ, CLARO." x={540} y={620} desde={michiCara + 2} dur={g.duracion - michiCara - 2} tam={130} color="#FFFFFF" rot={-6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={toma} volumen={0.5} />
      <Sfx nombre="ding" desde={llega} volumen={0.5} />
      <Sfx nombre="tension" desde={michiCara} volumen={0.6} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 11. Remate: 4:00, la casa del cocodrilo ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const cae = 12;
  const tito = g.t("15");
  const cierre = g.fin("15", 14);
  const cel = celEnMano();
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, x: CAMA - 160, y: -560, zoom: 1.4 },
          { f: cae + 4, x: SENTADO.x + 40, y: -620, zoom: 1.8, curva: "rapido" },
          { f: tito, x: SENTADO.x - 110, y: CARA_SENTADO.y - 60, zoom: 2.2, curva: "suave" },
        ]}
        sacudidas={[{ f: cae, fuerza: 14, dur: 10 }]}
      >
        <VentanaNoche />
        <Capa p={1}>
          <Dibujo>
            <Buro x={BURO} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...SENTADO}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "sorprendido"], [tito, "feliz"]])}
            pose="pensar"
            mirar={segun(frame, [[0, 0.2], [tito, 0.5]])}
          />
          <Dibujo>
            <Ojeras />
            <Cel x={cel.x} y={cel.y} escala={0.95} rot={-8} luz={1} />
            <CobijaSentado />
          </Dibujo>
          <Actor personaje="michi" {...MICHI_CAMA} expresion="dormido" mirar={-0.5} semilla={2} />
          <Dibujo>
            <Zzz x={MICHI_CAMA.x + 80} y={-700} desde={0} escala={0.9} />
          </Dibujo>
        </Capa>
        <Noche opacidad={1.1} />
        <Capa p={1}>
          <Dibujo>
            <LuzCel x={cel.x} y={cel.y - 40} luz={1} r={340} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "10:00", "NOCHE"], [cae, "4:00", "MADRUGADA"]]} hasta={tito} />
      <TutorialCocodrilo desde={tito + 2} hasta={cierre + 10} />
      <Cierre desde={cierre} frase="NADA MÁS CINCO MINUTITOS" />
      <Sfx nombre="golpe" desde={cae} volumen={0.7} />
      <Sfx nombre="pop" desde={tito + 2} volumen={0.5} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  diez: EscDiez,
  "diez-cuarto": EscDiezCuarto,
  once: EscOnce,
  dos: EscDos,
  cuatro: EscCuatro,
  siete: EscSiete,
  ocho: EscOcho,
  doce: EscDoce,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
