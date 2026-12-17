import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-005-tv-solano/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { FUENTE_TEXTO, FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Corazones, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, LineasAccion, Onomatopeya, Particulas, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import {
  Billete,
  CamaraTV,
  CanastaTamales,
  CarritoJuguete,
  Celular,
  enCuerpo,
  Escoba,
  Letrero,
  LlaveLlavero,
  MarcoTele,
  MesaCompu,
  Microfono,
  PanFrijoles,
  PUNTOS_TITO,
  Refresco,
  Sudor,
} from "../objetos/Objetos";
import { ELENCO } from "../personajes/elenco";

/*
 * qps-005-tv-solano — ¿Qué pasaría si aparecieras en TV Solano?
 * Línea de tiempo Minuto 1 → Día 365 con el calendario arriba (etiqueta MINUTO / HORA / DÍA); Bit narra en off y
 * Tito es "tú". Don Toño es el presentador. Casi todo pasa en el fondo `estudio` (creado para este video).
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);

const TITO = 580;
const MICHI = 470;
const BIT = 540;
const TONO = 560;

/** Manos de Don Toño en su SVG de 400×600. */
const MANOS_TONO = { der: { normal: [288, 426], senalar: [364, 222], panico: [302, 162] }, izq: [112, 426] } as const;

type Punto = { x: number; y: number };

/** Gira el punto p alrededor de c (grados, como CSS: positivo = horario). */
const girar = (p: Punto, c: Punto, grados: number): Punto => {
  const a = (grados * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) };
};

// ---------- Piezas del episodio ----------

/** Inclina todo lo de adentro alrededor del punto del piso (x, 0). Va dentro de una <Capa>. */
const Inclinar: React.FC<{ x: number; grados: number; children: React.ReactNode }> = ({ x, grados, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: `${x}px 0px`, transform: `rotate(${grados}deg)` }}>{children}</div>
);

/** Recorta lo de adentro a un rectángulo del mundo (la pantalla de una tele). Va dentro de una <Capa>. */
const Ventana: React.FC<{ x0: number; y0: number; ancho: number; alto: number; children: React.ReactNode }> = ({ x0, y0, ancho, alto, children }) => (
  <div style={{ position: "absolute", left: x0, top: y0, width: ancho, height: alto, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -x0, top: -y0, width: 0, height: 0 }}>{children}</div>
  </div>
);

/** Mesita de madera. Piso en y = 0, cubierta en y = −300. */
const Mesita: React.FC<{ x: number; ancho?: number }> = ({ x, ancho = 340 }) => (
  <g>
    <rect x={x - ancho / 2 + 20} y={-274} width={22} height={274} fill="#8A5A3C" stroke={TINTA} strokeWidth={4} />
    <rect x={x + ancho / 2 - 42} y={-274} width={22} height={274} fill="#8A5A3C" stroke={TINTA} strokeWidth={4} />
    <rect x={x - ancho / 2} y={-300} width={ancho} height={28} rx={8} fill="#B07A4F" stroke={TINTA} strokeWidth={5} />
  </g>
);

/** Barras de colores de "volvemos después de comerciales", a pantalla completa. */
const BarrasAjuste: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const abre = clamp01((frame - desde) / 6);
  const cierra = clamp01((hasta - frame) / 6);
  const sy = Math.min(abre, cierra);
  const temblor = Math.floor(frame / 2) % 3 === 0 ? 6 : 0;
  const colores = ["#E9E9E9", "#F2D23B", "#4FC9D9", "#5BC85B", "#D35BC8", "#E0473F", "#3F5BD3"];
  return (
    <AbsoluteFill style={{ backgroundColor: "#111", transform: `scaleY(${sy}) translateX(${temblor}px)` }}>
      <div style={{ display: "flex", height: "68%" }}>
        {colores.map((c) => (
          <div key={c} style={{ flex: 1, background: c }} />
        ))}
      </div>
      <div style={{ display: "flex", height: "8%" }}>
        {[...colores].reverse().map((c, i) => (
          <div key={c} style={{ flex: 1, background: i % 2 ? "#111" : c }} />
        ))}
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            marginTop: -260,
            background: "#111",
            border: "8px solid #FFFFFF",
            padding: "24px 40px 30px",
            fontFamily: FUENTE_TITULO,
            fontSize: 76,
            lineHeight: 1.05,
            color: "#FFFFFF",
            textAlign: "center",
          }}
        >
          VOLVEMOS
          <br />
          DESPUÉS DE
          <br />
          COMERCIALES
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Familiar en silueta (persona, no personaje) que aplaude. Piso en y = 0. */
const Familiar: React.FC<{ x: number; color: string; alto: number; aplaude: boolean; salto?: number }> = ({ x, color, alto, aplaude, salto = 0 }) => {
  const cabeza = alto * 0.2;
  const hombro = -alto + cabeza * 2.1;
  const manos = aplaude ? 30 : 70;
  return (
    <g transform={`translate(${x} ${-salto})`}>
      <rect x={-alto * 0.24} y={hombro} width={alto * 0.48} height={-hombro + 10} rx={alto * 0.18} fill={color} />
      <circle cx={0} cy={-alto + cabeza} r={cabeza} fill={color} />
      <path d={`M ${-alto * 0.2} ${hombro + 30} L ${-manos} ${hombro - 40} M ${alto * 0.2} ${hombro + 30} L ${manos} ${hombro - 40}`} stroke={color} strokeWidth={alto * 0.09} strokeLinecap="round" />
      <ellipse cx={-cabeza * 0.35} cy={-alto + cabeza * 0.9} rx={cabeza * 0.16} ry={cabeza * 0.22} fill="#FFFFFF" />
      <ellipse cx={cabeza * 0.35} cy={-alto + cabeza * 0.9} rx={cabeza * 0.16} ry={cabeza * 0.22} fill="#FFFFFF" />
      <path d={`M ${-cabeza * 0.35} ${-alto + cabeza * 1.35} Q 0 ${-alto + cabeza * 1.65} ${cabeza * 0.35} ${-alto + cabeza * 1.35}`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Tamal envuelto en hoja, para tener en la mano. */
const Tamal: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M -60 20 Q 0 -70 60 20 Q 0 40 -60 20 Z" fill="#9BC86A" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -40 14 Q 0 -40 40 14" stroke="#7BA34D" strokeWidth={5} fill="none" />
    <path d="M -10 -30 q 10 -30 0 -50 M 16 -26 q 10 -24 0 -44" stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
);

/** Portarretrato con un corazón y "MAMÁ". Base en (x, y). */
const FotoMama: React.FC<{ x: number; y: number; escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(6) scale(${escala})`}>
    <rect x={-70} y={-180} width={140} height={170} rx={10} fill="#F2C84B" stroke={TINTA} strokeWidth={5} />
    <rect x={-52} y={-162} width={104} height={110} rx={6} fill="#FFD1DC" stroke={TINTA} strokeWidth={4} />
    <path d="M 0 -78 C -40 -104 -34 -140 -12 -140 C -4 -140 0 -132 0 -126 C 0 -132 4 -140 12 -140 C 34 -140 40 -104 0 -78 Z" fill="#E5484D" stroke={TINTA} strokeWidth={4} />
    <text x={0} y={-22} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill={TINTA}>
      MAMÁ
    </text>
  </g>
);

/** Transportador con la línea a 45°. (x, y) = centro de la base. */
const Transportador: React.FC<{ x: number; y: number; escala?: number; aparece: number }> = ({ x, y, escala = 1, aparece }) => {
  if (aparece <= 0) return null;
  const r = 170;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala * aparece})`}>
      <path d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 Z`} fill="#FFE98A" fillOpacity={0.85} stroke={TINTA} strokeWidth={5} />
      {new Array(13).fill(0).map((_, i) => {
        const a = Math.PI + (i * Math.PI) / 12;
        const largo = i % 3 === 0 ? 30 : 16;
        return (
          <line key={i} x1={Math.cos(a) * r} y1={Math.sin(a) * r} x2={Math.cos(a) * (r - largo)} y2={Math.sin(a) * (r - largo)} stroke={TINTA} strokeWidth={4} />
        );
      })}
      <line x1={0} y1={0} x2={0} y2={-r} stroke={TINTA} strokeWidth={4} strokeDasharray="12 10" />
      <line x1={0} y1={0} x2={r * 0.92 * Math.SQRT1_2} y2={-r * 0.92 * Math.SQRT1_2} stroke="#E5484D" strokeWidth={10} strokeLinecap="round" />
      <path d={`M 0 -70 A 70 70 0 0 1 ${70 * Math.SQRT1_2} ${-70 * Math.SQRT1_2}`} stroke="#E5484D" strokeWidth={6} fill="none" />
      <text x={30} y={-90} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={46} fill="#E5484D" stroke={TINTA} strokeWidth={1.5}>
        45°
      </text>
    </g>
  );
};

/** Ondas de sonido que salen de un punto. */
const Ondas: React.FC<{ x: number; y: number; desde: number; rot?: number }> = ({ x, y, desde, rot = 0 }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 1, 2].map((i) => {
        const t = ((frame - desde + i * 8) % 24) / 24;
        const r = 50 + t * 110;
        return <path key={i} d={`M ${-r * 0.5} ${-r * 0.86} A ${r} ${r} 0 0 1 ${r * 0.5} ${-r * 0.86}`} stroke="#4FC3F7" strokeWidth={10} fill="none" strokeLinecap="round" opacity={1 - t} />;
      })}
    </g>
  );
};

/** Marquesina con focos que parpadean. (x, y) = centro. */
const Marquesina: React.FC<{ x: number; y: number; texto: string; prendida: number; escala?: number }> = ({ x, y, texto, prendida, escala = 1 }) => {
  const frame = useCurrentFrame();
  const ancho = 900;
  const alto = 220;
  const focos: Punto[] = [];
  for (let i = 0; i <= 14; i++) {
    focos.push({ x: -ancho / 2 + (i * ancho) / 14, y: -alto / 2 });
    focos.push({ x: -ancho / 2 + (i * ancho) / 14, y: alto / 2 });
  }
  for (let i = 1; i < 4; i++) {
    focos.push({ x: -ancho / 2, y: -alto / 2 + (i * alto) / 4 });
    focos.push({ x: ancho / 2, y: -alto / 2 + (i * alto) / 4 });
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <rect x={-ancho / 2 - 30} y={-alto / 2 - 30} width={ancho + 60} height={alto + 60} rx={40} fill="#E5484D" stroke={TINTA} strokeWidth={6} />
      <rect x={-ancho / 2 + 20} y={-alto / 2 + 20} width={ancho - 40} height={alto - 40} rx={24} fill="#FFD93D" stroke={TINTA} strokeWidth={5} />
      <text x={0} y={34} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={104} fill="#E5484D" stroke={TINTA} strokeWidth={3}>
        {texto}
      </text>
      {focos.map((f, i) => {
        const on = prendida > 0 && Math.floor(frame / 5 + i) % 2 === 0;
        return <circle key={i} cx={f.x} cy={f.y} r={13} fill={on ? "#FFF6C9" : "#B98A2E"} stroke={TINTA} strokeWidth={3} />;
      })}
    </g>
  );
};

/** Contrato que se desenrolla de la mano hasta el piso y sigue hacia la cámara. `largo` 0–1. */
const Contrato: React.FC<{ x: number; y: number; largo: number }> = ({ x, y, largo }) => {
  if (largo <= 0) return null;
  const caida = -y * Math.min(1, largo * 1.6);
  const piso = Math.max(0, largo * 1.6 - 1) * 900;
  const lineasTexto = Math.floor((caida + piso) / 34);
  return (
    <g>
      <rect x={x - 60} y={y} width={120} height={caida} fill="#FFFBEF" stroke={TINTA} strokeWidth={4} />
      {piso > 0 ? <path d={`M ${x - 60} 0 L ${x - 60 - piso * 0.15} ${piso} H ${x + 60 + piso * 0.15} L ${x + 60} 0 Z`} fill="#FFFBEF" stroke={TINTA} strokeWidth={4} /> : null}
      {new Array(Math.max(0, lineasTexto)).fill(0).map((_, i) => {
        const yy = y + 24 + i * 34;
        if (yy > 0) {
          const d = yy;
          const ex = 60 + d * 0.15 - 18;
          return <line key={i} x1={x - ex} y1={d} x2={x + ex * (i % 3 ? 1 : 0.4)} y2={d} stroke="#B9C2CF" strokeWidth={6} />;
        }
        return <line key={i} x1={x - 42} y1={yy} x2={x + (i % 3 ? 42 : 0)} y2={yy} stroke="#B9C2CF" strokeWidth={6} />;
      })}
      <rect x={x - 76} y={y - 22} width={152} height={30} rx={14} fill="#F4E7C1" stroke={TINTA} strokeWidth={4} />
    </g>
  );
};

/** El clip viral en un celular gigante: Toño muy serio y Tito estornudando al lado. */
const ClipViral: React.FC<{ desde: number; hasta: number; estornudo: number; serio: number }> = ({ desde, hasta, estornudo, serio }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const entra = pop(clamp01((frame - desde) / 12));
  const sale = clamp01((frame - hasta + 8) / 8);
  const vistas = Math.floor(10 ** (1 + 5.2 * clamp01((frame - desde) / 110)));
  const texto = vistas >= 1000000 ? `${(vistas / 1000000).toFixed(1)} M` : vistas >= 1000 ? `${Math.floor(vistas / 1000)} mil` : `${vistas}`;
  const achu = frame >= estornudo && frame < estornudo + 26;
  const sacude = achu ? Math.sin(frame * 2.3) * 10 : 0;
  const Tito = ELENCO.tito.Componente;
  const Tono = ELENCO.tono.Componente;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          width: 640,
          height: 1080,
          marginTop: 120,
          borderRadius: 70,
          background: "#2D3A4D",
          border: `10px solid ${TINTA}`,
          boxShadow: `0 16px 0 ${TINTA}`,
          transform: `scale(${entra * (1 - sale)}) rotate(${-3 + sacude * 0.2}deg) translateX(${sacude}px)`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: 26, top: 60, right: 26, bottom: 60, borderRadius: 30, background: "#7A63C9", overflow: "hidden" }}>
          {/* cortina de fondo */}
          {new Array(8).fill(0).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: i * 76, top: 0, width: 30, height: "100%", background: "#6A54B8" }} />
          ))}
          <div style={{ position: "absolute", left: -10, top: 250, transform: "rotate(-4deg)" }}>
            <Tono altura={520} expresion={frame >= serio ? "molesto" : "neutral"} mirar={frame >= serio ? 0.8 : 0} sombra={false} />
          </div>
          <div style={{ position: "absolute", left: 250, top: 230, transform: `rotate(${achu ? -12 : 0}deg)` }}>
            <Tito altura={540} expresion={achu ? "dormido" : frame >= estornudo - 20 ? "sorprendido" : "feliz"} boca={achu ? "D" : "X"} sombra={false} />
          </div>
          {/* cintillo de noticia seria */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, background: "#E5484D", borderTop: `6px solid ${TINTA}`, borderBottom: `6px solid ${TINTA}`, padding: "10px 18px" }}>
            <div style={{ fontFamily: FUENTE_TITULO, fontSize: 40, color: "#FFFFFF" }}>ÚLTIMA HORA</div>
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 30, color: "#FFFFFF" }}>UN TEMA MUY, MUY SERIO</div>
          </div>
          <div style={{ position: "absolute", left: 20, top: 20, background: "#E5484D", borderRadius: 10, padding: "4px 14px", fontFamily: FUENTE_TITULO, fontSize: 30, color: "#FFFFFF" }}>
            ● EN VIVO
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center", fontFamily: FUENTE_TITULO, fontSize: 40, color: "#FFFFFF" }}>
          {texto} vistas ♥
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const solano = g.t("01", 47); // "¡A TV Solano!"
  const michiHabla = g.t("02", -4);
  const tito = { x: 0, altura: TITO };
  const michi = { x: 860, altura: MICHI };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="estudio"
        camara={[
          { f: 0, ...plano("medio", { x: 0, altura: TITO }) },
          { f: solano - 10, ...plano("medio", { x: 0, altura: TITO }), zoom: 1.45, curva: "lineal" },
          { f: solano, x: 0, y: -1000, zoom: 1.1, curva: "rapido" },
          { f: michiHabla, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-0.6}
            expresion={segun(frame, [[0, "neutral"], [michiHabla, "molesto"]])}
            semilla={2}
          />
          <Dibujo>
            <CamaraTV x={600} voltear escala={0.9} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0], [solano, -0.4]])}
            boca={g.boca("tito")}
            expresion="feliz"
            pose={segun(frame, [[0, "normal"], [g.t("01", 8), "senalar"], [solano, "panico"]])}
            movimientos={[
              { tipo: "rebotar", desde: g.t("01", 8), dur: 12 },
              { tipo: "saltar", desde: solano, dur: 18, altura: 90 },
            ]}
          />
        </Capa>
      </Escenario>
      {/* El gancho tiene que estar en pantalla desde el frame 0 */}
      <Gancho pregunta="APARECIERAS EN TV SOLANO?" desde={0} dur={michiHabla} />
      <Destello desde={solano} dur={7} color="#FFF3B0" />
      <Particulas tipo="confeti" desde={solano} hasta={michiHabla} cantidad={50} />
      <Onomatopeya texto="¡FAMA!" x={540} y={1560} desde={solano + 4} dur={michiHabla - solano - 4} tam={170} rot={-6} />
      <Signo x={michi.x} y={-560} desde={michiHabla + 2} texto="…" />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="ding" desde={solano} volumen={0.7} />
      <Sfx nombre="whoosh" desde={michiHabla} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Minuto 1: el presupuesto ----------

const EscMinuto1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const presupuesto = g.t("03", 43); // "presupuesto:"
  const quetzales = g.t("03", 80); // "treinta y cinco quetzales"
  const refresco = g.t("03", 130); // "y un refresco de tres litros"
  const congelada = g.t("03", 172);
  const tito = { x: -180, altura: TITO };
  const mesa = 380;
  const billetes = [
    { dx: -70, rot: -14 },
    { dx: 10, rot: 8 },
    { dx: -20, rot: 24 },
  ];
  const bote = pop(clamp01((frame - refresco) / 12));
  const cabeza = enCuerpo(tito, PUNTOS_TITO.cabeza);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="estudio"
        camara={[
          { f: 0, ...plano("conjunto", { x: 120 }) },
          { f: presupuesto, x: mesa - 20, y: -380, zoom: 2.6, curva: "corte" },
          { f: refresco, x: mesa + 40, y: -480, zoom: 2.0, curva: "rapido" },
          { f: congelada, ...plano("primer", tito), curva: "corte" },
        ]}
        sacudidas={[{ f: refresco, fuerza: 10, dur: 10 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.6], [congelada, 0]])}
            expresion={segun(frame, [[0, "feliz"], [quetzales, "sorprendido"], [congelada, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [quetzales, "panico"], [congelada, "normal"]])}
            movimientos={[{ tipo: "temblar", desde: congelada + 6, dur: 60, fuerza: 3 }]}
          />
          <Dibujo>
            <Sudor x={cabeza.x + 90} y={cabeza.y} desde={congelada + 6} />
            <Mesita x={mesa} />
            {billetes.map((b, i) => {
              const cae = salida(clamp01((frame - quetzales - i * 6) / 12));
              return cae > 0 ? <Billete key={i} x={mesa + b.dx} y={-330 - (1 - cae) * 500} rot={b.rot} escala={0.55} simbolo="Q" /> : null;
            })}
            {bote > 0 ? <Refresco x={mesa + 100} y={-300} escala={0.85 * bote} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "MINUTO"]]} hasta={quetzales} />
      <TarjetaDato valor="Q35" texto="presupuesto total" desde={quetzales} dur={congelada - quetzales} color="#8BE07A" />
      <Onomatopeya texto="¡3 LITROS!" x={540} y={1500} desde={refresco + 6} dur={congelada - refresco - 6} tam={130} color="#FF9F43" rot={6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={presupuesto} volumen={0.4} />
      {[0, 6, 12].map((d) => (
        <Sfx key={d} nombre="pop" desde={quetzales + d + 10} volumen={0.35} />
      ))}
      <Sfx nombre="boing" desde={refresco} volumen={0.6} />
      <Sfx nombre="congelar" desde={congelada + 2} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Minuto 5: el micrófono a 45 grados ----------

const EscMinuto5: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const micro = g.t("04", 45); // "el micrófono solo funciona"
  const inclinado = g.t("04", 92); // "inclinado"
  const grados = g.t("04", 119); // "a cuarenta y cinco grados"
  const tito = { x: 0, altura: TITO };
  const inclina = 22 * salida(clamp01((frame - inclinado) / 14));
  const giroMicro = 23 * salida(clamp01((frame - inclinado) / 14));
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  const manoMundo = girar(mano, { x: tito.x, y: 0 }, inclina);
  const cabezaMicro = girar({ x: mano.x, y: mano.y - 86 * 0.8 }, mano, giroMicro);
  const cabezaMundo = girar(cabezaMicro, { x: tito.x, y: 0 }, inclina);
  const funciona = frame >= grados + 10;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="estudio"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }) },
          { f: micro, ...plano("medio", { x: 0, altura: TITO }), curva: "rapido" },
          { f: inclinado, x: 120, y: -420, zoom: 1.5, rot: 6, curva: "suave" },
          { f: grados, x: manoMundo.x - 60, y: manoMundo.y + 20, zoom: 1.9, rot: 6, curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          <Inclinar x={tito.x} grados={inclina}>
            <Actor
              personaje="tito"
              {...tito}
              mirar={segun(frame, [[0, 0], [micro, 0.3]])}
              expresion={segun(frame, [[0, "feliz"], [micro + 20, "molesto"], [inclinado, "sorprendido"], [grados + 10, "feliz"]])}
              pose="senalar"
            />
            <Dibujo>
              <Microfono x={mano.x} y={mano.y} escala={0.8} rot={giroMicro} />
            </Dibujo>
          </Inclinar>
          <Dibujo>
            <Transportador x={manoMundo.x + 40} y={manoMundo.y} escala={0.62} aparece={pop(clamp01((frame - grados) / 10))} />
            {funciona ? <Ondas x={cabezaMundo.x} y={cabezaMundo.y} desde={grados + 10} rot={45} /> : null}
          </Dibujo>
          <Signo x={0} y={-640} desde={micro + 24} dur={inclinado - micro - 24} texto="?" />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "5", "MINUTO"]]} />
      <Onomatopeya texto="¿HOLA? ¿HOLA?" x={540} y={1500} desde={micro + 10} dur={inclinado - micro - 10} tam={110} color="#B9C2CF" rot={-4} />
      <Onomatopeya texto="¡AHORA SÍ!" x={540} y={1520} desde={grados + 12} dur={g.duracion - grados - 12} tam={140} color="#4FC3F7" rot={-6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="glitch" desde={micro + 10} volumen={0.4} />
      <Sfx nombre="whoosh" desde={inclinado} volumen={0.4} />
      <Sfx nombre="ding" desde={grados + 10} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 4. Minuto 10: la entrevista ----------

const EscMinuto10: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const pregunta = g.t("05");
  const responde = g.t("06");
  const bosteza = g.t("06", 22);
  const corta = g.t("07");
  const barras = g.t("07", 34);
  const tono = { x: -290, altura: TONO };
  const tito = { x: 290, altura: TITO };
  const manoIzq = enCuerpo(tono, MANOS_TONO.izq);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="estudio"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }), zoom: 1.05 },
          { f: pregunta + 6, ...plano("medio", { x: tono.x + 40, altura: TONO }), curva: "suave" },
          { f: responde, ...plano("primer", tito), curva: "corte" },
          { f: bosteza, ...plano("medio", { x: 0, altura: TITO }), zoom: 1.2, curva: "suave" },
          { f: corta, ...plano("primer", tono), zoom: 2.7, curva: "rapido" },
        ]}
        sacudidas={[{ f: corta, fuerza: 12, dur: 10 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tono"
            {...tono}
            boca={g.boca("tono")}
            mirar={segun(frame, [[0, 0.5], [corta, 0]])}
            expresion={segun(frame, [[0, "feliz"], [bosteza, "dormido"], [corta, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [pregunta, "senalar"], [g.fin("05"), "normal"], [corta, "senalar"]])}
            movimientos={[{ tipo: "saltar", desde: corta, dur: 12, altura: 40 }]}
          />
          <Dibujo>
            <g transform={`translate(${manoIzq.x} ${manoIzq.y}) rotate(-12)`}>
              <rect x={-36} y={-60} width={72} height={100} rx={6} fill="#FFFBEF" stroke={TINTA} strokeWidth={4} />
              <rect x={-30} y={-54} width={72} height={100} rx={6} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
              <path d="M -18 -30 H 26 M -18 -14 H 26 M -18 2 H 10" stroke="#B9C2CF" strokeWidth={5} />
            </g>
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={-0.6}
            expresion={segun(frame, [[0, "neutral"], [pregunta + 20, "feliz"], [corta, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [responde, "senalar"], [corta, "panico"]])}
            movimientos={[{ tipo: "rebotar", desde: responde, dur: 12 }]}
          />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "10", "MINUTO"]]} hasta={barras} />
      <Onomatopeya texto="BOSTEZO…" x={300} y={1450} desde={bosteza + 6} dur={corta - bosteza - 6} tam={90} color="#B9A8F0" rot={-6} />
      <BarrasAjuste desde={barras} hasta={g.duracion + 30} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={responde} volumen={0.4} />
      <Sfx nombre="mareo" desde={bosteza + 4} volumen={0.3} />
      <Sfx nombre="golpe" desde={corta} volumen={0.6} />
      <Sfx nombre="glitch" desde={barras} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. Minuto 15: el patrocinador ----------

const EscMinuto15: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const patrocinador = g.t("08", 41); // "el único patrocinador"
  const tamales = g.t("08", 88); // "son los tamales"
  const mama = g.t("08", 118); // "de la mamá del presentador"
  const ofrece = g.t("09");
  const tono = { x: -260, altura: TONO };
  const canasta = 330;
  const manoSenalar = enCuerpo(tono, MANOS_TONO.der.senalar);
  const letrero = pop(clamp01((frame - patrocinador) / 12));
  const foto = pop(clamp01((frame - mama) / 10));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="estudio"
        camara={[
          { f: 0, ...plano("conjunto", { x: 40 }) },
          { f: patrocinador, x: canasta, y: -560, zoom: 1.5, curva: "rapido" },
          { f: tamales, x: canasta, y: -430, zoom: 2.4, curva: "rapido" },
          { f: mama, x: canasta + 60, y: -420, zoom: 2.0, curva: "suave" },
          { f: ofrece, ...plano("primer", tono), zoom: 2.1, curva: "corte" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="tono"
            {...tono}
            boca={g.boca("tono")}
            mirar={segun(frame, [[0, 0.6], [ofrece, 0]])}
            expresion={segun(frame, [[0, "feliz"], [ofrece, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [patrocinador, "senalar"], [mama, "normal"], [ofrece, "senalar"]])}
          />
          <Dibujo>
            {frame >= ofrece ? <Tamal x={manoSenalar.x + 10} y={manoSenalar.y - 30} escala={0.9} rot={-10} /> : null}
            <Mesita x={canasta} ancho={420} />
            <CanastaTamales x={canasta - 30} y={-300} escala={0.8} cartel="TAMALES DE MI MAMÁ" />
            {foto > 0 ? <FotoMama x={canasta + 175} y={-300} escala={0.7 * foto} /> : null}
            {letrero > 0 ? <Letrero x={canasta} y={-860} lineas={["PATROCINADOR", "OFICIAL"]} escala={letrero} rot={-3} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <BarrasAjuste desde={-30} hasta={14} />
      <CartelDia cambios={[[14, "15", "MINUTO"]]} hasta={patrocinador} />
      <Corazones desde={mama + 4} hasta={ofrece} x={760} y={900} />
      <Onomatopeya texto="¡DE CHIPILÍN!" x={540} y={1520} desde={ofrece + 26} dur={g.duracion - ofrece - 26} tam={120} color="#9BC86A" rot={-5} />
      <Sfx nombre="glitch" desde={8} volumen={0.5} />
      <Sfx nombre="pop" desde={patrocinador} volumen={0.6} />
      <Sfx nombre="whoosh" desde={tamales} volumen={0.4} />
      <Sfx nombre="ding" desde={mama + 4} volumen={0.5} />
      <Sfx nombre="pop" desde={ofrece} volumen={0.5} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Minuto 30: miles de espectadores (en una tienda) ----------

const PANTALLAS = [-420, 0, 420].flatMap((x) => [-880, -540].map((y) => ({ x, y })));
const ANCHO_PANTALLA = 330;
const ALTO_PANTALLA = 210;

const EscMinuto30: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const miles = g.t("10", 44); // "te ven miles."
  const familia = g.t("10", 82); // "Tres son tu familia;"
  const resto = g.t("10", 129); // "el resto,"
  const exhibicion = g.t("10", 163); // "teles de exhibición."
  const precios = pop(clamp01((frame - resto - 10) / 10));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, x: 0, y: -880, zoom: 3.4 },
          { f: miles - 8, x: 0, y: -880, zoom: 3.2, curva: "lineal" },
          { f: miles, x: 0, y: -760, zoom: 1.25, curva: "rapido" },
          { f: familia, x: -420, y: -460, zoom: 1.6, curva: "suave" },
          { f: resto, x: 300, y: -560, zoom: 0.8, curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Dibujo>
            {/* fachada de la tienda */}
            <rect x={-760} y={-1420} width={1520} height={1420} fill="#F2A65A" />
            <rect x={-700} y={-1080} width={1400} height={820} rx={20} fill="#3A3350" stroke={TINTA} strokeWidth={6} />
            <rect x={-700} y={-300} width={1400} height={30} fill="#5A5270" />
            <rect x={-520} y={-1360} width={1040} height={190} rx={30} fill="#3D8BE5" stroke={TINTA} strokeWidth={6} />
            <text x={0} y={-1232} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={110} fill="#FFFFFF" stroke={TINTA} strokeWidth={3}>
              ¡OFERTAS!
            </text>
            {PANTALLAS.map((p) => (
              <rect key={`${p.x}${p.y}`} x={p.x - ANCHO_PANTALLA / 2} y={p.y - ALTO_PANTALLA / 2} width={ANCHO_PANTALLA} height={ALTO_PANTALLA} fill="#8C77D9" />
            ))}
          </Dibujo>
          {PANTALLAS.map((p, i) => (
            <Ventana key={`${p.x}${p.y}`} x0={p.x - ANCHO_PANTALLA / 2} y0={p.y - ALTO_PANTALLA / 2} ancho={ANCHO_PANTALLA} alto={ALTO_PANTALLA}>
              <Actor
                personaje="tito"
                x={p.x}
                y={p.y + 200}
                altura={300}
                expresion="feliz"
                pose={Math.floor((frame + i * 7) / 10) % 2 ? "senalar" : "normal"}
                mirar={0}
              />
            </Ventana>
          ))}
          <Dibujo>
            {PANTALLAS.map((p) => (
              <MarcoTele key={`${p.x}${p.y}`} x={p.x} y={p.y} ancho={ANCHO_PANTALLA} alto={ALTO_PANTALLA} pata={false} precio={precios > 0 ? "OFERTA" : undefined} />
            ))}
            {/* la familia, aplaudiendo frente a la tienda */}
            {[
              { x: -560, c: "#6E5A8A" },
              { x: -400, c: "#4C6CA6" },
              { x: -250, c: "#B8403A" },
            ].map((f, i) => (
              <Familiar key={f.x} x={f.x} color={f.c} alto={[380, 300, 340][i]} aplaude={Math.floor(frame / 5 + i) % 2 === 0} salto={Math.abs(Math.sin(frame / 4 + i)) * 12} />
            ))}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "30", "MINUTO"]]} />
      <Onomatopeya texto="¡MILES!" x={540} y={1500} desde={miles + 4} dur={familia - miles - 4} tam={160} rot={-6} />
      <Corazones desde={familia + 6} hasta={resto} x={540} y={760} />
      <Sello texto="EN EXHIBICIÓN" tipo="no" desde={exhibicion} dur={g.duracion - exhibicion} y={760} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={miles} volumen={0.5} />
      <Sfx nombre="ding" desde={familia + 6} volumen={0.4} />
      <Sfx nombre="whoosh" desde={resto} volumen={0.4} />
      <Sfx nombre="golpe" desde={exhibicion} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Hora 1: el concurso ----------

const EscHora1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const carro = g.t("11", 38); // "concursas por un carro."
  const aciertas = g.t("11", 98); // "Aciertas todo…"
  const esto = g.t("11", 148); // "y te dan esto."
  const zoom = g.t("11", 166);
  const tito = { x: -230, altura: TITO };
  const tono = { x: 260, altura: TONO };
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  const manoTono = enCuerpo(tono, MANOS_TONO.izq);
  const tiene = frame >= esto + 6;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="estudio"
        camara={[
          { f: 0, x: 0, y: -560, zoom: 0.85 },
          { f: carro - 8, x: 0, y: -580, zoom: 0.9, curva: "lineal" },
          { f: carro, x: 0, y: -900, zoom: 1.5, curva: "rapido" },
          { f: aciertas, ...plano("medio", { x: -60, altura: TITO }), curva: "corte" },
          { f: esto, ...plano("medio", { x: -60, altura: TITO }), zoom: 1.5, curva: "suave" },
          { f: zoom, x: mano.x, y: mano.y + 10, zoom: 4.2, curva: "rapido" },
        ]}
        sacudidas={[{ f: zoom + 10, fuerza: 12, dur: 12 }]}
      >
        <Capa p={1}>
          <Dibujo>
            <Marquesina x={0} y={-960} escala={0.75} texto="¡GANA UN CARRO!" prendida={frame >= carro ? 1 : 0} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.4], [zoom, 0.6]])}
            expresion={segun(frame, [[0, "feliz"], [aciertas, "feliz"], [zoom, "sorprendido"], [zoom + 24, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [aciertas, "panico"], [esto, "senalar"]])}
            movimientos={[{ tipo: "saltar", desde: aciertas + 4, dur: 16, altura: 80 }]}
          />
          <Actor
            personaje="tono"
            {...tono}
            mirar={-0.6}
            expresion={segun(frame, [[0, "feliz"], [esto, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [aciertas, "panico"], [esto, "senalar"]])}
          />
          <Dibujo>
            <Microfono x={manoTono.x} y={manoTono.y} escala={0.7} rot={-10} />
            {tiene ? <CarritoJuguete x={mano.x + 6} y={mano.y - 4} escala={0.42} /> : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "HORA"]]} hasta={zoom} />
      <Particulas tipo="confeti" desde={aciertas} hasta={esto} cantidad={70} />
      <Sello texto="¡CORRECTO!" tipo="si" desde={aciertas + 6} dur={esto - aciertas - 6} y={760} />
      <Destello desde={zoom} dur={6} />
      <Onomatopeya texto="¿¡ESTO!?" x={540} y={600} desde={zoom + 10} dur={g.duracion - zoom - 10} tam={180} rot={6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={carro} volumen={0.6} />
      {[0, 8, 16].map((d) => (
        <Sfx key={d} nombre="ding" desde={aciertas + d} volumen={0.4} />
      ))}
      <Sfx nombre="voto" desde={aciertas + 6} volumen={0.4} />
      <Sfx nombre="whoosh" desde={zoom} volumen={0.5} />
      <Sfx nombre="boing" desde={zoom + 10} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 8. Día 1: viral por estornudar ----------

const EscDia1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const viral = g.t("12", 41); // "te haces viral…"
  const estornudar = g.t("12", 89); // "por estornudar"
  const serio = g.t("12", 125); // "en el momento más serio."
  const cierra = g.fin("12", 6);
  const tito = { x: 0, altura: TITO };
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.pensar);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: 0, altura: TITO }) },
          { f: viral - 6, ...plano("primer", tito), curva: "suave" },
          { f: cierra, ...plano("primer", tito), zoom: 2.0, curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            mirar={segun(frame, [[0, 0.3], [cierra, 0]])}
            expresion={segun(frame, [[0, "feliz"], [cierra, "asustado"]])}
            pose="pensar"
            movimientos={[{ tipo: "temblar", desde: cierra, dur: 24, fuerza: 6 }]}
          />
          <Dibujo>
            <Celular x={mano.x} y={mano.y - 20} escala={0.9} />
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1"]]} hasta={viral} />
      <ClipViral desde={viral} hasta={cierra} estornudo={estornudar + 14} serio={serio} />
      <Onomatopeya texto="¡ACHÚ!" x={600} y={720} desde={estornudar + 14} dur={30} tam={190} color="#7CF5FF" rot={-8} />
      <Onomatopeya texto="¡TRÁGAME TIERRA!" x={540} y={1500} desde={cierra + 4} dur={g.duracion - cierra - 4} tam={110} color="#FF8FA3" rot={-4} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={viral} volumen={0.6} />
      <Sfx nombre="boing" desde={estornudar + 14} volumen={0.7} />
      <Sfx nombre="tension" desde={serio} volumen={0.5} />
      <Sfx nombre="whoosh" desde={cierra} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 9. Día 7: el contrato ----------

const EscDia7: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const contrato = g.t("13", 40); // "contrato exclusivo."
  const pago = g.t("13", 96); // "Pago:"
  const exposicion = g.t("13", 121); // "exposición,"
  const panes = g.t("13", 162); // "dos panes con frijoles"
  const bano = g.t("13", 212); // "y derecho a baño."
  const acepto = g.t("14");
  const tono = { x: -400, altura: TONO };
  const tito = { x: 400, altura: TITO };
  const manoTono = enCuerpo(tono, MANOS_TONO.der.normal);
  const desenrolla = clamp01((frame - contrato) / 40);
  const luz = clamp01((frame - exposicion) / 8);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="estudio"
        camara={[
          { f: 0, ...plano("conjunto", { x: 0 }) },
          { f: contrato, x: tono.x + 60, y: -320, zoom: 1.4, curva: "suave" },
          { f: contrato + 30, x: tono.x + 60, y: 40, zoom: 1.4, curva: "suave" },
          { f: exposicion, ...plano("medio", { x: tito.x, altura: TITO }), curva: "corte" },
          { f: panes, x: 0, y: -380, zoom: 2.2, curva: "corte" },
          { f: acepto, ...plano("primer", tito), curva: "corte" },
        ]}
        sacudidas={[{ f: acepto + 10, fuerza: 14, dur: 12 }]}
      >
        <Capa p={1}>
          <Dibujo>
            {luz > 0 ? <path d={`M ${tito.x - 40} -1700 L ${tito.x - 320} 40 L ${tito.x + 320} 40 L ${tito.x + 40} -1700 Z`} fill="#FFF3B0" opacity={0.35 * luz} /> : null}
            <Mesita x={0} ancho={300} />
          </Dibujo>
          <Actor
            personaje="tono"
            {...tono}
            mirar={0.6}
            expresion={segun(frame, [[0, "feliz"], [pago, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [pago, "senalar"]])}
          />
          <Dibujo>
            <Contrato x={manoTono.x} y={manoTono.y} largo={desenrolla} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, -0.5], [exposicion, 0], [panes, -0.6], [acepto, 0]])}
            expresion={segun(frame, [[0, "neutral"], [contrato, "sorprendido"], [exposicion, "feliz"]])}
            pose={segun(frame, [[0, "normal"], [exposicion, "panico"], [panes, "normal"], [acepto, "senalar"]])}
            movimientos={[{ tipo: "saltar", desde: acepto, dur: 16, altura: 70 }]}
          />
          <Dibujo>
            {[0, 1].map((i) => {
              const k = pop(clamp01((frame - panes - 6 - i * 10) / 10));
              return k > 0 ? <PanFrijoles key={i} x={-70 + i * 90} y={-330 - i * 4} escala={0.7 * k} rot={i ? 8 : -6} /> : null;
            })}
            {frame >= bano ? (
              <LlaveLlavero x={-10} y={-470 + Math.sin(frame / 6) * 8} escala={0.7 * pop(clamp01((frame - bano) / 10))} rot={6} />
            ) : null}
          </Dibujo>
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "7"]]} />
      <Onomatopeya texto="¡EXCLUSIVO!" x={540} y={1500} desde={contrato + 6} dur={pago - contrato - 6} tam={120} color="#FFFBEF" rot={-5} />
      <Onomatopeya texto="¡FAMA GRATIS!" x={540} y={1500} desde={exposicion + 4} dur={panes - exposicion - 4} tam={130} color="#FFF3B0" rot={4} />
      <Sello texto="¡CONTRATADO!" tipo="si" desde={acepto + 10} dur={g.duracion - acepto - 10} y={800} />
      <Destello desde={exposicion} dur={6} color="#FFF3B0" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={contrato} volumen={0.5} />
      <Sfx nombre="ding" desde={exposicion} volumen={0.5} />
      <Sfx nombre="pop" desde={panes + 6} volumen={0.5} />
      <Sfx nombre="pop" desde={panes + 16} volumen={0.5} />
      <Sfx nombre="ding" desde={bano + 2} volumen={0.4} />
      <Sfx nombre="golpe" desde={acepto + 10} volumen={0.7} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 10. Giro: Día 365, eres todo el programa ----------

const PUESTOS = [-1120, -560, 0, 560, 1120];

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const vuela = g.t("15", 40);
  const cambios = [g.t("15", 73), g.t("15", 121), g.t("15", 158), g.t("15", 191), g.t("15", 236)];
  const final = g.t("15", 268);
  const [presenta, graba, edita, barre, ve] = PUESTOS.map((x) => ({ x, altura: TITO }));
  const manoPresenta = enCuerpo(presenta, PUNTOS_TITO.manoDer.senalar);
  const manoBarre = enCuerpo(barre, PUNTOS_TITO.manoDer.normal);
  const aplaude = Math.floor(frame / 5) % 2 === 0;
  const tele = { x: ve.x + 260, y: -560 };
  return (
    <AbsoluteFill>
      <Escenario
        lugar="estudio"
        camara={[
          { f: 0, x: 0, y: -520, zoom: 0.55 },
          ...cambios.flatMap((f, i) => {
            const encuadre = plano("medio", { x: PUESTOS[i] + (i === 4 ? 120 : 60), altura: TITO });
            const siguiente = cambios[i + 1] ?? final;
            return [
              { f, ...encuadre, curva: i === 0 ? ("corte" as const) : ("rapido" as const) },
              { f: siguiente - 7, ...encuadre, zoom: encuadre.zoom * 1.08, curva: "lineal" as const },
            ];
          }),
          { f: final, x: 0, y: -520, zoom: 0.55, curva: "suave" as const },
        ]}
      >
        <Capa p={1}>
          {/* 1: presentador */}
          <Actor personaje="tito" {...presenta} expresion="feliz" pose="senalar" mirar={0} />
          <Dibujo>
            <Microfono x={manoPresenta.x} y={manoPresenta.y} escala={0.75} rot={-20} />
            {/* 2: camarógrafo */}
            <CamaraTV x={graba.x + 120} escala={0.85} voltear />
          </Dibujo>
          <Actor personaje="tito" {...graba} expresion="neutral" pose="pensar" mirar={0.6} semilla={1} />
          {/* 3: editor */}
          <Actor personaje="tito" {...edita} x={edita.x - 110} expresion="molesto" pose="pensar" mirar={0.7} semilla={2} />
          <Dibujo>
            <MesaCompu x={edita.x + 130} escala={0.95} />
          </Dibujo>
          {/* 4: limpieza */}
          <Actor personaje="tito" {...barre} expresion="molesto" pose="normal" mirar={-0.4} semilla={3} />
          <Dibujo>
            <Escoba x={manoBarre.x} y={manoBarre.y} pivote={manoBarre.y * -1 - 10} rot={Math.sin(frame / 5) * 14} escala={1} />
            {/* 5: espectador, frente a la tele */}
            <rect x={tele.x - 120} y={tele.y - 75} width={240} height={150} fill="#8C77D9" />
          </Dibujo>
          <Ventana x0={tele.x - 120} y0={tele.y - 75} ancho={240} alto={150}>
            <Actor personaje="tito" x={tele.x} y={tele.y + 150} altura={220} expresion="feliz" pose="senalar" mirar={0} />
          </Ventana>
          <Dibujo>
            <MarcoTele x={tele.x} y={tele.y} ancho={240} alto={150} />
            <rect x={tele.x - 60} y={tele.y + 120} width={120} height={500} fill="#6B4A35" stroke={TINTA} strokeWidth={4} />
          </Dibujo>
          <Actor
            personaje="tito"
            {...ve}
            x={ve.x - 80}
            expresion="feliz"
            pose={frame >= cambios[4] && aplaude ? "panico" : "normal"}
            mirar={0.7}
            semilla={4}
            movimientos={[{ tipo: "rebotar", desde: cambios[4], dur: 10 }]}
          />
        </Capa>
        <Noche opacidad={0.45} />
      </Escenario>
      <CartelDia cambios={[[0, "365"]]} volar={vuela} />
      {cambios.map((f) => (
        <LineasAccion key={f} desde={f} dur={10} />
      ))}
      <Onomatopeya texto="*cri cri*" x={540} y={600} desde={final + 6} dur={g.duracion - final - 6} tam={110} color="#B4F08C" rot={6} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={vuela} volumen={0.5} />
      {cambios.map((f) => (
        <Sfx key={f} nombre="whoosh" desde={f} volumen={0.45} />
      ))}
      <Sfx nombre="pop" desde={cambios[4] + 4} volumen={0.4} />
      <Sfx nombre="tension" desde={final} volumen={0.4} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 11. Remate: Michi y el contenido ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const habla = g.t("16");
  const contenido = g.t("16", 50);
  const cierre = g.fin("16", 8);
  const tito = { x: -330, altura: TITO };
  const bit = { x: 120, altura: BIT };
  const michi = { x: 520, altura: MICHI };
  const mano = enCuerpo(tito, PUNTOS_TITO.manoDer.senalar);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x + 60, altura: TITO }) },
          { f: habla, ...plano("primer", { x: michi.x, altura: MICHI }), curva: "corte" },
          { f: cierre - 1, ...plano("primer", { x: michi.x, altura: MICHI }), zoom: 2.45, curva: "lineal" },
          { f: cierre, ...plano("conjunto", { x: 80 }), zoom: 0.9, curva: "suave" },
        ]}
      >
        <Capa p={1}>
          <Actor personaje="tito" {...tito} mirar={0.3} expresion="feliz" pose="senalar" movimientos={[{ tipo: "rebotar", desde: 4, dur: 12 }]} />
          <Dibujo>
            <CarritoJuguete x={mano.x + 6} y={mano.y - 4} escala={0.42} />
          </Dibujo>
          <Actor personaje="bit" {...bit} voltear mirar={-0.5} expresion="molesto" semilla={2} />
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={segun(frame, [[0, -0.6], [habla, 0]])}
            expresion={segun(frame, [[0, "molesto"], [habla, "picaro"]])}
            pose={segun(frame, [[0, "normal"], [contenido, "senalar"]])}
            semilla={2}
          />
        </Capa>
      </Escenario>
      <Onomatopeya texto="¡ME FUE INCREÍBLE!" x={540} y={1500} desde={4} dur={habla - 4} tam={100} rot={-4} />
      <Cierre desde={cierre} frase="¿ACEPTARÍAS EL CONTRATO?" />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={habla} volumen={0.4} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  "minuto-1": EscMinuto1,
  "minuto-5": EscMinuto5,
  "minuto-10": EscMinuto10,
  "minuto-15": EscMinuto15,
  "minuto-30": EscMinuto30,
  "hora-1": EscHora1,
  "dia-1": EscDia1,
  "dia-7": EscDia7,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
