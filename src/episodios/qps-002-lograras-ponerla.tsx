import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import lineas from "../../episodios/que-pasaria-si/qps-002-lograras-ponerla/lineas.json";
import { Episodio, metadataEpisodio, PropsEpisodio, useGuion } from "../componentes/episodio/Episodio";
import { Actor, segun } from "../componentes/escena/Actor";
import { plano } from "../componentes/escena/camara";
import { Capa, Dibujo } from "../componentes/escena/Escena";
import { AMARILLO, contorno, FUENTE_TEXTO, FUENTE_TITULO, TINTA } from "../componentes/fuentes";
import { PantallaBit, TextoTerminal } from "../componentes/PantallaBit";
import { Sfx } from "../componentes/Sfx";
import { CartelDia, Corazones, Noche, Sello } from "../componentes/texto/Carteles";
import { Cierre } from "../componentes/texto/Cierres";
import { Gancho, TarjetaDato } from "../componentes/texto/Textos";
import { Destello, LineasAccion, Onomatopeya, Particulas, Polvo, Signo } from "../efectos/Efectos";
import { Escenario } from "../fondos/Escenario";
import { Almohada, AroDeLuz, Audifonos, enCuerpo, Espectacular, FantasmaAbuelo, PUNTOS_TITO } from "../objetos/Objetos";

/*
 * qps-002-lograras-ponerla — ¿Qué pasaría si un día lograras ponerla?
 * Línea de tiempo que escala (Segundo 1 → Día 365): Bit narra en off y el calendario de arriba marca cada salto
 * (con etiqueta SEGUNDO / MINUTO / HORA / DÍA). Giro final: era un sueño.
 * Los +N frames dentro de una línea salen de las pausas de cada audio (public/voces/<id>/NN-personaje.json).
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = Easing.bezier(0.34, 1.6, 0.64, 1);
const salida = Easing.bezier(0.2, 0.8, 0.3, 1);
const caida = Easing.bezier(0.5, 0, 0.9, 0.6);

const TITO = 580;
const MICHI = 470;
const BIT = 540;

/** Temblor horizontal que también pueden usar los objetos que lleva el personaje. */
const temblor = (frame: number, desde: number, dur: number, fuerza: number) => {
  const t = frame - desde;
  return t < 0 || t >= dur ? 0 : Math.sin(t * 2.6) * fuerza * (1 - t / dur);
};

const caraTito = (x: number, y = 0) => enCuerpo({ x, y, altura: TITO }, PUNTOS_TITO.cara);

// ---------- Monitor del escritorio del cuarto (fondo "cuarto", escritorio en x = 900) ----------

const MON = { x: 765, y: -545, w: 230, h: 150 };
const CAM_MONITOR = { x: MON.x + MON.w / 2, y: MON.y + MON.h / 2, zoom: 4.3 };

/** Dibuja `children` en la pantalla del monitor, en coordenadas locales 230 × 150. */
const Monitor: React.FC<{ fondo?: string; children: React.ReactNode }> = ({ fondo = "#1B1F3A", children }) => (
  <g>
    <clipPath id="clip-monitor-qps002">
      <rect x={MON.x} y={MON.y} width={MON.w} height={MON.h} rx={8} />
    </clipPath>
    <g clipPath="url(#clip-monitor-qps002)">
      <rect x={MON.x} y={MON.y} width={MON.w} height={MON.h} fill={fondo} />
      <g transform={`translate(${MON.x} ${MON.y})`}>{children}</g>
    </g>
  </g>
);

const TXT: React.CSSProperties = { fontFamily: FUENTE_TEXTO, fontWeight: 900 };

/** Chat de voz del servidor: Tito pasa a AUSENTE y luego salta la alerta. */
const ChatVoz: React.FC<{ ausente: number; alerta: number }> = ({ ausente, alerta }) => {
  const frame = useCurrentFrame();
  const amigos = [
    { n: "Tito_GG", c: "#FFD93D" },
    { n: "ElKraken", c: "#8BE07A" },
    { n: "Lagger99", c: "#B388FF" },
    { n: "Panchito_07", c: "#FF8FA3" },
  ];
  const fuera = frame >= ausente;
  const enAlerta = frame >= alerta;
  const parpadeo = Math.floor(frame / 5) % 2 === 0;
  return (
    <>
      <rect x={0} y={0} width={230} height={24} fill="#2B2F55" />
      <text x={10} y={17} fontSize={13} fill="#7CF5FF" style={TXT}>
        SERVIDOR GAMER · VOZ
      </text>
      {amigos.map((a, i) => {
        const y = 40 + i * 28;
        const esTito = i === 0;
        const rojo = esTito && fuera;
        return (
          <g key={a.n} opacity={esTito && fuera ? 0.6 + 0.4 * Number(parpadeo) : 1}>
            <circle cx={20} cy={y} r={10} fill={rojo ? "#5A5F7A" : a.c} />
            <text x={38} y={y + 5} fontSize={13} fill="#FFFFFF" style={TXT}>
              {a.n}
            </text>
            <circle cx={150} cy={y} r={5} fill={rojo ? "#E5484D" : "#3FAE5A"} />
            <text x={160} y={y + 4} fontSize={10} fill={rojo ? "#FF8A8A" : "#9AE6A8"} style={TXT}>
              {rojo ? "AUSENTE" : "EN LÍNEA"}
            </text>
          </g>
        );
      })}
      {enAlerta ? (
        <g>
          <rect x={0} y={0} width={230} height={150} fill="#E5484D" opacity={parpadeo ? 0.92 : 0.75} />
          <path d="M 115 22 L 145 74 H 85 Z" fill={AMARILLO} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
          <text x={115} y={68} textAnchor="middle" fontSize={34} fill={TINTA} style={TXT}>
            !
          </text>
          <text x={115} y={102} textAnchor="middle" fontSize={18} fill="#FFFFFF" fontFamily={FUENTE_TITULO} stroke={TINTA} strokeWidth={3} paintOrder="stroke">
            ALERTA DE EMERGENCIA
          </text>
          <text x={115} y={128} textAnchor="middle" fontSize={14} fill="#FFFFFF" style={TXT}>
            TITO SE DESCONECTÓ
          </text>
        </g>
      ) : null}
    </>
  );
};

/** Perfil con foto de anime (original) que se desintegra en `borra`. */
const PerfilAnime: React.FC<{ borra: number }> = ({ borra }) => {
  const frame = useCurrentFrame();
  const q = clamp01((frame - borra) / 24);
  const cx = 62;
  const cy = 86;
  return (
    <>
      <rect x={0} y={0} width={230} height={24} fill="#2B2F55" />
      <text x={10} y={17} fontSize={13} fill="#7CF5FF" style={TXT}>
        MI PERFIL
      </text>
      {/* foto nueva: silueta gris por defecto */}
      <g opacity={q}>
        <circle cx={cx} cy={cy} r={42} fill="#5A5F7A" />
        <circle cx={cx} cy={cy - 10} r={14} fill="#8C93B0" />
        <path d={`M ${cx - 26} ${cy + 30} Q ${cx} ${cy + 4} ${cx + 26} ${cy + 30} Z`} fill="#8C93B0" />
      </g>
      {/* foto de anime: pelo en picos, ojos enormes */}
      <g opacity={1 - q}>
        <circle cx={cx} cy={cy} r={42} fill="#FFB3D1" />
        <path d={`M ${cx - 34} ${cy - 2} L ${cx - 40} ${cy - 38} L ${cx - 18} ${cy - 24} L ${cx - 10} ${cy - 50} L ${cx + 4} ${cy - 26} L ${cx + 22} ${cy - 46} L ${cx + 22} ${cy - 20} L ${cx + 42} ${cy - 30} L ${cx + 34} ${cy - 2} Z`} fill="#8E5BE8" />
        <ellipse cx={cx} cy={cy + 12} rx={26} ry={24} fill="#FFE3D3" />
        {[-11, 11].map((dx) => (
          <g key={dx}>
            <ellipse cx={cx + dx} cy={cy + 10} rx={8} ry={11} fill="#3D7BE5" />
            <circle cx={cx + dx + 3} cy={cy + 6} r={3.5} fill="#FFFFFF" />
          </g>
        ))}
        <path d={`M ${cx - 4} ${cy + 26} Q ${cx} ${cy + 29} ${cx + 4} ${cy + 26}`} stroke="#C0506A" strokeWidth={2} fill="none" />
      </g>
      {/* pedacitos que salen volando */}
      {q > 0 && q < 1
        ? new Array(26).fill(0).map((_, i) => {
            const ox = cx - 36 + random(`pa-x-${i}`) * 72;
            const oy = cy - 36 + random(`pa-y-${i}`) * 72;
            return (
              <rect
                key={i}
                x={ox + q * (60 + random(`pa-v-${i}`) * 120)}
                y={oy - q * (20 + random(`pa-w-${i}`) * 60)}
                width={8}
                height={8}
                fill={["#8E5BE8", "#FFB3D1", "#3D7BE5", "#FFE3D3"][i % 4]}
                opacity={1 - q}
              />
            );
          })
        : null}
      <text x={118} y={74} fontSize={14} fill="#FFFFFF" style={TXT}>
        xX_Tito_Xx
      </text>
      <text x={118} y={94} fontSize={10} fill="#9AA3C7" style={TXT}>
        Nivel 99 · soltero
      </text>
      <text x={118} y={112} fontSize={10} fill="#9AA3C7" style={TXT}>
        {frame >= borra + 12 ? "Foto eliminada" : "Waifu: sí"}
      </text>
    </>
  );
};

/** Pantalla del juego en el remate: contador de horas jugadas. */
const Juego17h: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const parpadeo = Math.floor(frame / 15) % 2 === 0;
  const seg = Math.floor(Math.max(0, frame - desde) / 30);
  return (
    <>
      <rect x={0} y={0} width={230} height={150} fill="#22164A" />
      {new Array(12).fill(0).map((_, i) => (
        <circle key={i} cx={random(`jg-x-${i}`) * 230} cy={random(`jg-y-${i}`) * 90} r={1.5} fill="#FFFFFF" />
      ))}
      <path d="M 0 150 L 0 112 L 40 98 L 80 110 L 130 92 L 180 106 L 230 96 L 230 150 Z" fill="#4E3A8C" />
      <text x={115} y={40} textAnchor="middle" fontSize={13} fill="#7CF5FF" style={TXT}>
        TIEMPO JUGADO
      </text>
      <text x={115} y={86} textAnchor="middle" fontSize={40} fill={AMARILLO} fontFamily={FUENTE_TITULO} stroke={TINTA} strokeWidth={4} paintOrder="stroke">
        {`17:00:${String(seg).padStart(2, "0")}`}
      </text>
      <text x={115} y={136} textAnchor="middle" fontSize={11} fill="#FFFFFF" opacity={parpadeo ? 1 : 0.3} style={TXT}>
        ¿SEGUIR JUGANDO? ▶ SÍ
      </text>
    </>
  );
};

// ---------- Overlays de pantalla ----------

/** Luces de sirena roja que barren la pantalla. */
const Sirena: React.FC<{ desde: number; hasta?: number }> = ({ desde, hasta = Infinity }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const t = frame - desde;
  const pulso = 0.5 + 0.5 * Math.sin(t / 3);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${200 + 120 * pulso}px rgba(229,72,77,${0.55 + 0.35 * pulso})` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", mixBlendMode: "screen" }}>
        {[0, 180].map((a) => (
          <path key={a} d="M 0 0 L 1600 -260 L 1600 260 Z" fill="#FF5D73" opacity={0.22} transform={`translate(540 140) rotate(${t * 9 + a})`} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Aviso tipo videojuego: "LOGRO DESBLOQUEADO". */
const Logro: React.FC<{ desde: number; dur: number; titulo: string; texto: string }> = ({ desde, dur, titulo, texto }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || t >= dur) return null;
  const entra = salida(clamp01(t / 12));
  const sale = clamp01((t - dur + 8) / 8);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 520,
          transform: `translate(-50%, ${(1 - entra) * -200 - sale * 200}px)`,
          opacity: 1 - sale,
          display: "flex",
          alignItems: "center",
          gap: 26,
          padding: "22px 40px 22px 26px",
          background: "#1F1B2E",
          border: `7px solid ${AMARILLO}`,
          borderRadius: 30,
          boxShadow: `0 0 50px rgba(255,217,61,0.6), 0 12px 0 ${TINTA}`,
          whiteSpace: "nowrap",
        }}
      >
        <svg width={110} height={110} viewBox="-55 -55 110 110">
          <circle r={52} fill="#3A2F18" />
          <path d="M -26 -34 H 26 V -8 Q 26 18 0 22 Q -26 18 -26 -8 Z" fill={AMARILLO} stroke={TINTA} strokeWidth={5} />
          <path d="M -26 -26 Q -46 -26 -40 -6 Q -36 6 -22 6 M 26 -26 Q 46 -26 40 -6 Q 36 6 22 6" stroke={AMARILLO} strokeWidth={7} fill="none" />
          <rect x={-8} y={20} width={16} height={14} fill={AMARILLO} stroke={TINTA} strokeWidth={4} />
          <rect x={-22} y={32} width={44} height={12} rx={4} fill="#F2A33D" stroke={TINTA} strokeWidth={4} />
        </svg>
        <div>
          <div style={{ fontFamily: FUENTE_TITULO, fontSize: 64, color: AMARILLO, lineHeight: 1 }}>{titulo}</div>
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: "#FFFFFF", marginTop: 6 }}>{texto}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Barra de progreso "ACTUALIZANDO…" que se atora en 3 %. */
const Actualizando: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0 || frame >= hasta) return null;
  const entra = pop(clamp01(t / 10));
  const pct = Math.min(3, Math.floor(t / 12));
  const puntos = ".".repeat(1 + (Math.floor(t / 8) % 3));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div style={{ position: "absolute", top: 470, width: 840, transform: `scale(${entra})`, textAlign: "center" }}>
        <div style={{ fontFamily: FUENTE_TITULO, fontSize: 70, color: "#FFFFFF", ...contorno(12) }}>ACTUALIZANDO{puntos}</div>
        <div style={{ marginTop: 18, height: 70, borderRadius: 35, background: "#FFFFFF", border: `8px solid ${TINTA}`, overflow: "hidden", position: "relative" }}>
          <div style={{ width: `${Math.max(6, pct * 3)}%`, height: "100%", background: "#4FC3F7" }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...TXT, fontSize: 44, color: TINTA }}>{pct} %</div>
        </div>
        <div style={{ marginTop: 14, ...TXT, fontSize: 38, color: "#FFFFFF", ...contorno(8) }}>No apagues al humano</div>
      </div>
    </AbsoluteFill>
  );
};

/** Diálogo "¿Reiniciar ahora?" con dos botones. */
const DialogoReiniciar: React.FC<{ desde: number; elige: number }> = ({ desde, elige }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0) return null;
  const entra = pop(clamp01(t / 10));
  const hundido = frame >= elige && frame < elige + 6;
  const boton = (texto: string, color: string, activo: boolean): React.ReactNode => (
    <div
      style={{
        flex: 1,
        padding: "18px 0 22px",
        borderRadius: 20,
        background: color,
        border: `6px solid ${TINTA}`,
        boxShadow: activo && hundido ? "none" : `0 8px 0 ${TINTA}`,
        transform: activo && hundido ? "translateY(8px)" : undefined,
        fontFamily: FUENTE_TITULO,
        fontSize: 52,
        color: "#FFFFFF",
        textAlign: "center",
        ...contorno(8),
      }}
    >
      {texto}
    </div>
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1060,
          width: 820,
          padding: "34px 40px 40px",
          background: "#FFFFFF",
          border: `8px solid ${TINTA}`,
          borderRadius: 34,
          boxShadow: `0 14px 0 ${TINTA}`,
          transform: `scale(${entra})`,
        }}
      >
        <div style={{ ...TXT, fontSize: 34, color: "#6B7280" }}>Actualización del sistema</div>
        <div style={{ fontFamily: FUENTE_TITULO, fontSize: 70, color: TINTA, margin: "6px 0 26px" }}>¿Reiniciar ahora?</div>
        <div style={{ display: "flex", gap: 30 }}>
          {boton("AHORA", "#3FAE5A", false)}
          {boton("MÁS TARDE", "#4FC3F7", true)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Ondas que doblan el espacio-tiempo alrededor de un punto del mundo. */
const Ondas: React.FC<{ x: number; y: number; desde: number; hasta?: number; r0?: number }> = ({ x, y, desde, hasta = Infinity, r0 = 260 }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const t = frame - desde;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const vida = (t + i * 12) % 48;
        const r = r0 + vida * 14;
        const op = (1 - vida / 48) * clamp01(t / 6);
        const d = new Array(49)
          .fill(0)
          .map((_, k) => {
            const a = (k / 48) * Math.PI * 2;
            const rr = r + Math.sin(a * 6 + t / 3) * 16;
            return `${k === 0 ? "M" : "L"} ${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr * 0.9}`;
          })
          .join(" ");
        return <path key={i} d={`${d} Z`} fill="none" stroke={i % 2 ? "#FF6BD6" : "#7CF5FF"} strokeWidth={12} opacity={op} />;
      })}
    </g>
  );
};

/** Comparación de probabilidades para la pantalla de Bit. */
const Probabilidades: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  const fila = (i: number, etiqueta: string, valor: string, ancho: number, color: string) => {
    const q = Easing.bezier(0.2, 0.9, 0.3, 1.1)(clamp01((t - 14 - i * 14) / 22));
    return (
      <div style={{ width: 860, opacity: clamp01((t - 10 - i * 14) / 6) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ ...TXT, fontSize: 52, color: "#7CF5FF" }}>{etiqueta}</div>
          <div style={{ fontFamily: FUENTE_TITULO, fontSize: 80, color: "#FFFFFF", ...contorno(8, "#0B1622") }}>{valor}</div>
        </div>
        <div style={{ marginTop: 10, height: 70, borderRadius: 18, background: "rgba(124,245,255,0.1)", border: "4px solid #7CF5FF" }}>
          <div style={{ width: `${Math.max(1, ancho * q)}%`, height: "100%", borderRadius: 14, background: color, boxShadow: `0 0 30px ${color}` }} />
        </div>
      </div>
    );
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 60 }}>
      <TextoTerminal texto="PROBABILIDAD DE…" desde={desde} porFrame={1.5} tam={64} />
      {fila(0, "VIDA EN MARTE", "2 %", 100, "#8BE07A")}
      {fila(1, "LO TUYO", "0.0001 %", 0.5, "#FF5D73")}
    </div>
  );
};

/** Lista de requisitos del notario: cada punto aparece en su frame. */
const Requisitos: React.FC<{ items: [number, string][]; hasta: number }> = ({ items, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < items[0][0] || frame >= hasta) return null;
  const entra = pop(clamp01((frame - items[0][0]) / 10));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 300,
          width: 760,
          padding: "28px 44px 34px",
          background: "#FFFBEF",
          border: `8px solid ${TINTA}`,
          borderRadius: 24,
          boxShadow: `0 14px 0 ${TINTA}`,
          transform: `rotate(-2deg) scale(${entra})`,
        }}
      >
        <div style={{ fontFamily: FUENTE_TITULO, fontSize: 64, color: "#E5484D", textAlign: "center", marginBottom: 14 }}>PARA CREERTE:</div>
        {items.map(([f, texto]) => {
          const q = pop(clamp01((frame - f) / 8));
          return frame < f ? null : (
            <div key={texto} style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 14, transform: `scale(${q})`, transformOrigin: "0 50%" }}>
              <div style={{ width: 58, height: 58, borderRadius: 12, border: `6px solid ${TINTA}`, background: "#FFFFFF" }} />
              <div style={{ ...TXT, fontSize: 56, color: TINTA }}>{texto}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Etiqueta de transmisión en vivo con espectadores. */
const EnVivo: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  const t = frame - desde;
  const vistas = Math.floor(3 + t * 0.35);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 70, top: 480, display: "flex", gap: 14, transform: `scale(${pop(clamp01(t / 10))})`, transformOrigin: "0 50%" }}>
        <div style={{ padding: "8px 22px", borderRadius: 14, background: "#E5484D", fontFamily: FUENTE_TITULO, fontSize: 48, color: "#FFFFFF", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: "#FFFFFF", opacity: Math.floor(t / 10) % 2 ? 0.4 : 1 }} />
          EN VIVO
        </div>
        <div style={{ padding: "8px 22px", borderRadius: 14, background: "rgba(31,27,46,0.8)", ...TXT, fontSize: 44, color: "#FFFFFF" }}>{vistas} viendo</div>
      </div>
    </AbsoluteFill>
  );
};

/** Línea de la historia partida en dos: a. T. | d. T. */
const NuevaEra: React.FC<{ antes: number; despues: number; hasta: number }> = ({ antes, despues, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < antes || frame >= hasta) return null;
  const linea = salida(clamp01((frame - antes) / 14));
  const izq = pop(clamp01((frame - antes - 6) / 12));
  const der = pop(clamp01((frame - despues) / 12));
  const lado = (sigla: string, texto: string, color: string, q: number, x: number): React.ReactNode => (
    <div style={{ position: "absolute", left: x, top: 640, width: 440, textAlign: "center", transform: `scale(${q})`, opacity: q > 0 ? 1 : 0 }}>
      <div style={{ fontFamily: FUENTE_TITULO, fontSize: 150, color, lineHeight: 1, ...contorno(16) }}>{sigla}</div>
      <div style={{ ...TXT, fontSize: 44, color: "#FFFFFF", marginTop: 8, ...contorno(8) }}>{texto}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 540 - 480 * linea, top: 930, width: 960 * linea, height: 22, borderRadius: 11, background: "#FFFFFF", border: `6px solid ${TINTA}` }} />
      <div style={{ position: "absolute", left: 540 - 22, top: 880, width: 44, height: 120, borderRadius: 14, background: AMARILLO, border: `6px solid ${TINTA}`, transform: `scaleY(${linea})` }} />
      <div style={{ position: "absolute", left: 340, top: 1030, width: 400, textAlign: "center", fontFamily: FUENTE_TITULO, fontSize: 56, color: AMARILLO, opacity: linea, ...contorno(9) }}>AÑO 0</div>
      {lado("a. T.", "ANTES DE TITO", "#7CF5FF", izq, 40)}
      {lado("d. T.", "DESPUÉS DE TITO", "#FF8FC8", der, 600)}
    </AbsoluteFill>
  );
};

/**
 * Hojas de calendario girando alrededor de un punto (la Tierra). Se usa dos veces: `parte="atras"` en una capa
 * detrás y `parte="adelante"` en otra delante, para que las hojas pasen por detrás y por delante.
 */
const Orbita: React.FC<{ x: number; y: number; desde: number; parte: "atras" | "adelante" }> = ({ x, y, desde, parte }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0) return null;
  const crece = pop(clamp01(t / 14));
  return (
    <g>
      {new Array(12).fill(0).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + t / 40;
        const z = Math.sin(a);
        if ((z < 0) !== (parte === "atras")) return null;
        const hx = x + Math.cos(a) * 470 * crece;
        const hy = y + z * 140 * crece;
        return (
          <g key={i} transform={`translate(${hx} ${hy}) scale(${(0.75 + 0.25 * (z + 1)) * crece})`}>
            <rect x={-40} y={-46} width={80} height={92} rx={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
            <rect x={-40} y={-46} width={80} height={26} rx={8} fill="#FF5D73" stroke={TINTA} strokeWidth={6} />
            <text x={0} y={30} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={40} fill={TINTA}>
              {i + 1}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- 1. Gancho ----------

const EscGancho: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -120, altura: TITO };
  const michi = { x: 340, altura: MICHI };
  const ceja = g.t("01", 30); // "…por fin la pongo?"
  const reaccion = g.fin("01", 2);
  const cara = caraTito(tito.x);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("primer", tito) },
          { f: ceja, ...plano("primer", tito) },
          { f: ceja + 10, ...plano("primer", tito), zoom: 2.6, curva: "rapido" },
          { f: reaccion, ...plano("medio", michi), curva: "corte" },
        ]}
        sacudidas={[{ f: reaccion, fuerza: 20, dur: 16 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.7}
            expresion={segun(frame, [[0, "neutral"], [reaccion, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [reaccion, "panico"]])}
            movimientos={[{ tipo: "saltar", desde: reaccion, altura: 260, dur: 24 }]}
          />
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.15}
            boca={g.boca("tito")}
            expresion={segun(frame, [[0, "neutral"], [ceja, "picaro"]])}
            pose={segun(frame, [[0, "pensar"], [ceja, "senalar"]])}
          />
          <Dibujo>
            <Audifonos x={cara.x} y={cara.y} escala={cara.k} />
          </Dibujo>
          <Signo x={michi.x} y={-560} desde={reaccion + 4} texto="!" />
        </Capa>
      </Escenario>
      {/* El gancho tiene que estar en pantalla desde el frame 0 */}
      <Gancho pregunta="UN DÍA LOGRARAS PONERLA?" desde={0} dur={g.duracion} />
      <Onomatopeya texto="¿¡QUÉ!?" x={540} y={1180} desde={reaccion} dur={g.duracion - reaccion} tam={190} color="#FF8FA3" rot={6} />
      <LineasAccion desde={reaccion} dur={20} />
      <Sfx nombre="pop" desde={2} />
      <Sfx nombre="boing" desde={reaccion} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2. Segundo 1: el servidor detecta tu ausencia ----------

const EscSegundo1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: 620, altura: TITO };
  const logras = g.t("02", 40); // "lo logras"
  const monitor = g.t("02", 70); // "Tu servidor gamer…"
  const ausente = g.t("02", 110); // "…tu ausencia"
  const alerta = g.t("02", 150); // "y activa la alerta"
  const cara = caraTito(tito.x);
  const q = caida(clamp01((frame - logras - 4) / 16));
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto", { x: 760 }) },
          { f: logras - 6, ...plano("medio", { x: 700, altura: TITO }) },
          { f: monitor - 6, ...plano("medio", { x: 760, altura: TITO }) },
          { f: monitor + 14, ...CAM_MONITOR, curva: "rapido" },
          { f: alerta, ...CAM_MONITOR },
          { f: alerta + 6, ...CAM_MONITOR, zoom: 4.6, curva: "rebote" },
        ]}
        sacudidas={[{ f: alerta, fuerza: 14, dur: 30 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.9}
            expresion={segun(frame, [[0, "neutral"], [logras - 20, "sorprendido"]])}
            pose="normal"
            movimientos={[{ tipo: "desaparecer", desde: logras }]}
          />
          <Dibujo>
            <g transform={`translate(${cara.x + 80 * q} ${cara.y + (-cara.y - 40) * q}) rotate(${-150 * q}) translate(${-cara.x} ${-cara.y})`}>
              <Audifonos x={cara.x} y={cara.y} escala={cara.k} />
            </g>
            <Monitor>
              <ChatVoz ausente={ausente} alerta={alerta} />
            </Monitor>
          </Dibujo>
        </Capa>
      </Escenario>
      <Sirena desde={alerta} />
      <CartelDia cambios={[[0, "1", "SEGUNDO"]]} />
      <Onomatopeya texto="¡PUF!" x={540} y={1000} desde={logras} dur={26} tam={200} color={AMARILLO} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="pop" desde={logras} volumen={0.8} />
      <Sfx nombre="golpe" desde={logras + 20} volumen={0.4} />
      <Sfx nombre="whoosh" desde={monitor + 2} volumen={0.4} />
      <Sfx nombre="tension" desde={alerta} volumen={0.7} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3. Segundo 3: logro desbloqueado y actualización ----------

const EscSegundo3: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const logro = g.t("03", 30); // "logro oculto desbloqueado"
  const actualiza = g.t("03", 104); // "Tu cuerpo empieza a actualizarse"
  const pregunta = g.t("04");
  const elige = g.fin("04", 4);
  const sacude = temblor(frame, actualiza, pregunta - actualiza, 10);
  const tito = { x: sacude, altura: TITO };
  const cara = caraTito(tito.x);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("conjunto") },
          { f: logro, ...plano("medio", { altura: TITO }), curva: "rapido" },
          { f: actualiza, ...plano("medio", { altura: TITO }) },
          { f: actualiza + 30, ...plano("primer", { altura: TITO }), curva: "suave" },
          { f: pregunta, x: 0, y: -330, zoom: 1.5, curva: "corte" },
        ]}
        sacudidas={[{ f: logro, fuerza: 10, dur: 12 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0], [pregunta, 0.4]])}
            expresion={segun(frame, [[0, "feliz"], [actualiza, "sorprendido"], [pregunta, "asustado"]])}
            pose={segun(frame, [[0, "normal"], [logro, "senalar"], [actualiza, "panico"]])}
          />
          <Dibujo>
            <Audifonos x={cara.x} y={cara.y} escala={cara.k} />
          </Dibujo>
        </Capa>
      </Escenario>
      {frame >= actualiza && frame < pregunta ? <AbsoluteFill style={{ backgroundColor: "rgba(79,195,247,0.14)", pointerEvents: "none" }} /> : null}
      <CartelDia cambios={[[0, "3", "SEGUNDO"]]} hasta={actualiza} />
      <Logro desde={logro} dur={actualiza - logro} titulo="¡LOGRO DESBLOQUEADO!" texto="Contra todo pronóstico" />
      <Destello desde={logro} dur={10} color="#FFF3B0" />
      <Particulas tipo="chispas" desde={logro} hasta={actualiza} cantidad={40} />
      <Actualizando desde={actualiza} hasta={g.salida + 20} />
      <Particulas tipo="chispas" desde={actualiza + 10} hasta={pregunta} cantidad={30} />
      <DialogoReiniciar desde={pregunta - 4} elige={elige} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="ding" desde={logro} volumen={0.8} />
      <Sfx nombre="glitch" desde={actualiza} volumen={0.4} />
      <Sfx nombre="pop" desde={pregunta - 4} volumen={0.6} />
      <Sfx nombre="pop" desde={elige} volumen={0.5} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 4. Minuto 1: la NASA detecta una anomalía ----------

const TIERRA = { x: 620, y: -1130 }; // en la capa p = 0.3 del fondo "espacio"
/** Cámara que deja la Tierra (capa 0.3) centrada en pantalla. */
const CAM_TIERRA = { x: TIERRA.x / 0.3, y: -470 + (TIERRA.y + 470) / 0.3, zoom: 1 };

const EscMinuto1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const bit = { x: -120, altura: BIT };
  const nasa = g.t("05", 40); // "la NASA detecta"
  const anomalia = g.t("05", 74); // "una anomalía en el espacio-tiempo"
  const corte = g.t("06", -6);
  const enPantalla = frame >= corte;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="espacio"
        camara={[
          { f: 0, ...plano("conjunto", { x: bit.x }) },
          { f: nasa - 10, ...plano("medio", { x: bit.x, altura: BIT }) },
          { f: anomalia - 4, ...CAM_TIERRA, curva: "suave" },
          { f: anomalia + 14, ...CAM_TIERRA, rot: 5, curva: "rebote" },
          { f: anomalia + 34, ...CAM_TIERRA, rot: -4 },
          { f: anomalia + 54, ...CAM_TIERRA, rot: 3 },
          { f: corte, ...CAM_TIERRA, rot: 0 },
        ]}
        sacudidas={[{ f: anomalia, fuerza: 18, dur: 24 }]}
      >
        <Capa p={0.3}>
          <Dibujo>
            <Ondas x={TIERRA.x} y={TIERRA.y} desde={anomalia} />
          </Dibujo>
        </Capa>
        <Capa p={1}>
          <Actor
            personaje="bit"
            {...bit}
            semilla={3}
            boca={g.boca("bit")}
            mirar={segun(frame, [[0, 0.2], [nasa - 10, 0.7]])}
            expresion={segun(frame, [[0, "neutral"], [nasa, "sorprendido"]])}
            pose={segun(frame, [[0, "normal"], [nasa, "senalar"]])}
            movimientos={[{ tipo: "flotar", desde: 0, dur: 30, altura: 40 }]}
          />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "MINUTO"]]} hasta={corte} />
      <Onomatopeya texto="¿¡ANOMALÍA!?" x={540} y={1480} desde={anomalia + 6} dur={corte - anomalia - 6} tam={130} color="#FF6BD6" rot={-4} />
      {enPantalla ? (
        <PantallaBit titulo="PROBABILIDAD.EXE">
          <Probabilidades desde={corte} />
        </PantallaBit>
      ) : null}
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={anomalia - 6} volumen={0.6} />
      <Sfx nombre="tension" desde={anomalia} volumen={0.5} />
      <Sfx nombre="glitch" desde={corte} volumen={0.4} />
      <Sfx nombre="ding" desde={corte + 40} volumen={0.4} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5. Hora 1: nadie te cree ----------

const EscHora1: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const tito = { x: -230, altura: TITO };
  const michi = { x: 250, altura: MICHI };
  const cuenta = g.t("07", 30); // "se lo cuentas a tus amigos"
  const notario = g.t("08");
  const testigos = g.t("08", 24); // "Dos testigos"
  const declaracion = g.t("08", 60); // "Y una declaración ante notario"
  const sello = g.fin("08", -6);
  const cara = caraTito(tito.x);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="ciudad"
        camara={[
          { f: 0, ...plano("conjunto") },
          { f: cuenta, ...plano("medio", { x: -100, altura: TITO }), curva: "rapido" },
          { f: notario, ...plano("medio", { x: michi.x, altura: MICHI }), curva: "corte" },
          { f: sello, ...plano("conjunto"), curva: "corte" },
        ]}
        sacudidas={[{ f: sello + 5, fuerza: 16, dur: 14 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            mirar={0.6}
            expresion={segun(frame, [[0, "feliz"], [sello + 4, "molesto"]])}
            pose={segun(frame, [[0, "senalar"], [notario, "normal"], [sello + 4, "panico"]])}
            movimientos={[0, 14].map((d) => ({ tipo: "saltar" as const, desde: cuenta + d, altura: 70, dur: 14 }))}
          />
          <Actor
            personaje="michi"
            {...michi}
            mirar={-0.6}
            boca={g.boca("michi")}
            expresion={segun(frame, [[0, "neutral"], [cuenta + 10, "molesto"]])}
            pose={segun(frame, [[0, "normal"], [notario, "senalar"], [declaracion, "pensar"]])}
          />
          <Signo x={cara.x} y={-700} desde={sello + 6} texto="?" />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1", "HORA"]]} hasta={notario} />
      <Onomatopeya texto="¡LO LOGRÉ!" x={420} y={1180} desde={cuenta} dur={notario - cuenta} tam={130} color={AMARILLO} rot={-6} />
      <Requisitos
        items={[
          [notario, "Pruebas"],
          [testigos, "2 testigos"],
          [declaracion, "Notario"],
        ]}
        hasta={sello}
      />
      <Sello texto="NO TE CREEMOS" tipo="no" desde={sello} dur={g.duracion - sello} y={760} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boing" desde={cuenta} volumen={0.5} />
      <Sfx nombre="pop" desde={notario} volumen={0.5} />
      <Sfx nombre="pop" desde={testigos} volumen={0.5} />
      <Sfx nombre="pop" desde={declaracion} volumen={0.5} />
      <Sfx nombre="golpe" desde={sello + 5} volumen={0.8} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 6. Días 1 y 3: adiós foto de anime, hola gurú del amor ----------

const EscDia13: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const borra = g.t("09", 62); // "…se borra sola"
  const dia3 = g.t("10");
  const amor = g.t("10", 43); // "das consejos de amor"
  const siete = g.t("10", 97); // "con siete segundos de experiencia"
  const confianza = g.t("11", 20); // "…confianza"
  const tito = { x: -170, altura: TITO };
  const cara = caraTito(tito.x);
  const enCuarto = frame >= dia3;
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...CAM_MONITOR, zoom: 3.2 },
          { f: borra - 4, ...CAM_MONITOR, curva: "suave" },
          { f: dia3, ...plano("conjunto", { x: 0 }), curva: "corte" },
          { f: amor, ...plano("medio", { x: tito.x + 60, altura: TITO }), curva: "suave" },
          { f: g.t("11"), ...plano("primer", tito), curva: "corte" },
          { f: confianza, ...plano("primer", tito), zoom: 2.7, curva: "rapido" },
        ]}
      >
        <Capa p={1}>
          {enCuarto ? (
            <>
              <Actor
                personaje="tito"
                {...tito}
                boca={g.boca("tito")}
                mirar={0.25}
                expresion={segun(frame, [[0, "picaro"], [siete, "feliz"], [g.t("11"), "picaro"]])}
                pose={segun(frame, [[0, "pensar"], [amor, "senalar"], [siete, "normal"], [g.t("11"), "senalar"]])}
              />
              <Dibujo>
                <Audifonos x={cara.x} y={cara.y} escala={cara.k} color="#FF8FC8" />
                <AroDeLuz x={260} luz={1} />
              </Dibujo>
            </>
          ) : null}
          <Dibujo>
            <Monitor>
              <PerfilAnime borra={borra} />
            </Monitor>
          </Dibujo>
          <Polvo x={MON.x + 60} y={MON.y + 110} desde={borra} ancho={0.25} />
        </Capa>
      </Escenario>
      <CartelDia cambios={[[0, "1"], [dia3, "3"]]} hasta={siete - 2} />
      <EnVivo desde={dia3 + 6} hasta={siete - 2} />
      <Corazones desde={amor} hasta={siete} x={540} y={1100} />
      <TarjetaDato valor="7 s" texto="de experiencia" desde={siete} dur={g.t("11") - siete + 4} color="#FF5D73" />
      <Onomatopeya texto="¡CONFIANZA!" x={540} y={560} desde={confianza} dur={g.duracion - confianza} tam={140} color={AMARILLO} rot={-5} />
      <Destello desde={confianza} dur={8} color="#FFF3B0" />
      <Particulas tipo="chispas" desde={confianza} cantidad={30} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={borra} volumen={0.6} />
      <Sfx nombre="pop" desde={dia3 + 2} volumen={0.5} />
      <Sfx nombre="ding" desde={siete + 2} volumen={0.5} />
      <Sfx nombre="ding" desde={confianza} volumen={0.6} />
      <Sfx nombre="barrido" desde={g.salida} volumen={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7. Días 7 y 30: el abuelo y la serie ----------

const EscDia730: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const sale = g.t("12", 44); // "tu abuelo sale de la tumba"
  const felicita = g.t("12", 88); // "…a felicitarte"
  const apellido = g.t("13");
  const dia30 = g.t("14");
  const serie = g.t("14", 42); // "tu historia se vuelve serie…"
  const ficcion = g.t("14", 110); // "…de ciencia ficción"
  const enCiudad = frame >= dia30;
  const tito = { x: -260, altura: TITO };
  const michi = { x: 430, altura: MICHI };
  const cara = caraTito(tito.x);
  const sube = salida(clamp01((frame - sale) / 26));
  const fantasmaY = 600 * (1 - sube) - 40;
  const titoCiudad = { x: -330, altura: TITO };
  const caraCiudad = caraTito(titoCiudad.x);
  return (
    <AbsoluteFill>
      {!enCiudad ? (
        <Escenario
          lugar="cuarto"
          camara={[
            { f: 0, ...plano("conjunto", { x: 40 }) },
            { f: sale + 6, ...plano("conjunto", { x: 20 }), zoom: 1.08, curva: "rapido" },
            { f: apellido, ...plano("medio", michi), curva: "corte" },
          ]}
          sacudidas={[{ f: sale, fuerza: 14, dur: 18 }]}
        >
          <Capa p={1}>
            <Actor
              personaje="tito"
              {...tito}
              mirar={0.8}
              expresion={segun(frame, [[0, "neutral"], [sale + 4, "asustado"], [felicita + 10, "feliz"]])}
              pose={segun(frame, [[0, "normal"], [sale + 4, "panico"], [felicita + 10, "senalar"]])}
            />
            <Actor
              personaje="michi"
              {...michi}
              mirar={-0.7}
              boca={g.boca("michi")}
              expresion={segun(frame, [[0, "neutral"], [sale + 4, "sorprendido"], [apellido, "feliz"]])}
              pose={segun(frame, [[0, "normal"], [apellido, "panico"]])}
              movimientos={[0, 10, 20].map((d) => ({ tipo: "rebotar" as const, desde: apellido + d, dur: 10 }))}
            />
            <Dibujo>
              <Audifonos x={cara.x} y={cara.y} escala={cara.k} />
              {frame >= sale ? <FantasmaAbuelo x={30} y={fantasmaY} escala={0.95} opacidad={0.92 * clamp01((frame - sale) / 10)} /> : null}
            </Dibujo>
          </Capa>
        </Escenario>
      ) : (
        <Escenario
          lugar="ciudad"
          camara={[
            { f: dia30, x: 100, y: -820, zoom: 0.78 },
            { f: ficcion, x: 100, y: -820, zoom: 0.78 },
            { f: ficcion + 12, x: 100, y: -900, zoom: 0.92, curva: "rebote" },
          ]}
        >
          <Capa p={1}>
            <Dibujo>
              <Espectacular x={150} escala={0.85} titulo="EL QUE LA PUSO" subtitulo={frame >= ficcion ? "UNA SERIE DE CIENCIA FICCIÓN" : "BASADA EN HECHOS REALES"} />
            </Dibujo>
            <Actor
              personaje="tito"
              {...titoCiudad}
              mirar={0.7}
              expresion={segun(frame, [[0, "feliz"], [ficcion + 4, "molesto"]])}
              pose={segun(frame, [[0, "senalar"], [ficcion + 4, "panico"]])}
            />
            <Dibujo>
              <Audifonos x={caraCiudad.x} y={caraCiudad.y} escala={caraCiudad.k} />
            </Dibujo>
            <Signo x={titoCiudad.x} y={-680} desde={ficcion + 6} texto="!" />
          </Capa>
        </Escenario>
      )}
      <CartelDia cambios={[[0, "7"], [dia30, "30"]]} />
      <Onomatopeya texto="¡BUUU!" x={700} y={1250} desde={sale + 4} dur={28} tam={150} color="#BDEBFF" rot={6} />
      <Particulas tipo="confeti" desde={apellido} hasta={dia30} cantidad={40} />
      {frame >= serie && frame < ficcion ? <Particulas tipo="chispas" desde={serie} hasta={ficcion} cantidad={24} /> : null}
      <Destello desde={ficcion} dur={8} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="whoosh" desde={sale} volumen={0.7} />
      <Sfx nombre="boing" desde={sale + 6} volumen={0.4} />
      <Sfx nombre="pop" desde={apellido} volumen={0.6} />
      <Sfx nombre="pop" desde={dia30 + 2} volumen={0.5} />
      <Sfx nombre="ding" desde={ficcion} volumen={0.7} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 8. Giro: día 365, nuevo calendario ----------

const EscGiro: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const nuevo = g.t("15", 77); // "nuevo calendario"
  const antes = g.t("15", 130); // "Antes de que la pusieras…"
  const despues = g.t("15", 192); // "y después"
  return (
    <AbsoluteFill>
      <Escenario
        lugar="espacio"
        camara={[
          { f: 0, ...CAM_TIERRA, zoom: 0.8 },
          { f: nuevo, ...CAM_TIERRA, zoom: 1, curva: "suave" },
          { f: nuevo + 14, ...CAM_TIERRA, zoom: 1.5, curva: "rebote" },
          { f: antes, ...CAM_TIERRA, zoom: 1.6 },
          { f: g.duracion, ...CAM_TIERRA, zoom: 1.75, curva: "lineal" },
        ]}
        sacudidas={[{ f: nuevo, fuerza: 20, dur: 20 }]}
      >
        <Capa p={0.3}>
          <Dibujo>
            <Orbita x={TIERRA.x} y={TIERRA.y} desde={nuevo} parte="atras" />
          </Dibujo>
        </Capa>
        <Capa p={0.31}>
          <Dibujo>
            <Orbita x={TIERRA.x} y={TIERRA.y} desde={nuevo} parte="adelante" />
          </Dibujo>
        </Capa>
      </Escenario>
      {frame >= antes ? <AbsoluteFill style={{ backgroundColor: "rgba(11,12,42,0.6)", pointerEvents: "none" }} /> : null}
      <CartelDia cambios={[[0, "365"]]} volar={nuevo} />
      <Destello desde={nuevo} dur={10} color="#FFF3B0" />
      <Particulas tipo="confeti" desde={nuevo} hasta={antes} />
      <NuevaEra antes={antes} despues={despues} hasta={g.duracion} />
      <Sfx nombre="pop" desde={2} volumen={0.5} />
      <Sfx nombre="boom" desde={nuevo} volumen={0.7} />
      <Sfx nombre="whoosh" desde={antes} volumen={0.5} />
      <Sfx nombre="ding" desde={despues} volumen={0.7} />
      <Sfx nombre="glitch" desde={g.salida} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 9. Remate: era un sueño ----------

const EscRemate: React.FC = () => {
  const g = useGuion();
  const frame = useCurrentFrame();
  const despierta = 6;
  const horas = g.t("16", 30); // "Llevas diecisiete horas jugando"
  const nasa = g.t("17", 36); // "La NASA cancela la alerta"
  const pregunta = g.t("18");
  const cierre = g.fin("18", 8);
  const sacude = temblor(frame, despierta, 26, 18);
  const tito = { x: -520 + sacude, altura: TITO };
  const michi = { x: 30, altura: MICHI };
  const bit = { x: 360, altura: 500 };
  const cara = caraTito(tito.x);
  const pecho = enCuerpo(tito, [200, 330]);
  return (
    <AbsoluteFill>
      <Escenario
        lugar="cuarto"
        camara={[
          { f: 0, ...plano("medio", { x: tito.x, altura: TITO }) },
          { f: g.t("16"), ...plano("conjunto", { x: -200 }), curva: "corte" },
          { f: horas - 4, ...plano("conjunto", { x: -200 }) },
          { f: horas + 10, ...CAM_MONITOR, zoom: 3.4, curva: "rapido" },
          { f: g.t("17"), ...plano("medio", { x: bit.x, altura: 500 }), curva: "corte" },
          { f: pregunta, ...plano("primer", { x: -520, altura: TITO }), curva: "corte" },
          { f: cierre, ...plano("conjunto", { x: -200 }), curva: "suave" },
        ]}
        sacudidas={[{ f: despierta, fuerza: 22, dur: 26 }]}
      >
        <Capa p={1}>
          <Actor
            personaje="tito"
            {...tito}
            boca={g.boca("tito")}
            mirar={segun(frame, [[0, 0.3], [pregunta, -0.3], [pregunta + 20, 0]])}
            expresion={segun(frame, [[0, "sorprendido"], [g.t("16"), "molesto"], [pregunta, "picaro"]])}
            pose={segun(frame, [[0, "panico"], [despierta + 26, "normal"], [pregunta + 20, "pensar"]])}
          />
          <Actor
            personaje="michi"
            {...michi}
            boca={g.boca("michi")}
            mirar={-0.7}
            expresion={segun(frame, [[0, "neutral"], [g.t("16"), "picaro"]])}
            pose={segun(frame, [[0, "normal"], [horas, "senalar"]])}
          />
          <Actor
            personaje="bit"
            {...bit}
            semilla={4}
            boca={g.boca("bit")}
            mirar={-0.6}
            expresion={segun(frame, [[0, "neutral"], [nasa, "picaro"]])}
            movimientos={[{ tipo: "flotar", desde: 0, dur: 24, altura: 40 }]}
          />
          <Dibujo>
            <Audifonos x={cara.x} y={cara.y} escala={cara.k} />
            <Almohada x={pecho.x} y={pecho.y} rot={-8} escala={pecho.k * 0.95} />
          </Dibujo>
        </Capa>
        <Noche opacidad={0.75} />
        <Capa p={1}>
          <Dibujo>
            <Monitor>
              <Juego17h desde={0} />
            </Monitor>
          </Dibujo>
        </Capa>
      </Escenario>
      <Onomatopeya texto="¡RIIING!" x={560} y={620} desde={0} dur={34} tam={190} color={AMARILLO} rot={-8} />
      <LineasAccion desde={0} dur={22} />
      <TarjetaDato valor="17 h" texto="jugando sin parar" desde={horas + 10} dur={g.t("17") - horas - 10} color="#B388FF" />
      <Sello texto="ALERTA" tipo="no" desde={nasa} dur={pregunta - nasa} />
      <Signo x={540} y={560} desde={pregunta + 20} dur={30} texto="?" />
      <Cierre desde={cierre} frase="¿Y SI MAÑANA SÍ?" />
      <Sfx nombre="ding" desde={0} volumen={0.8} />
      <Sfx nombre="ding" desde={6} volumen={0.8} />
      <Sfx nombre="ding" desde={12} volumen={0.8} />
      <Sfx nombre="boing" desde={despierta} volumen={0.5} />
      <Sfx nombre="ding" desde={horas + 10} volumen={0.4} />
      <Sfx nombre="golpe" desde={nasa + 5} volumen={0.6} />
      <Sfx nombre="ding" desde={cierre} volumen={0.6} />
    </AbsoluteFill>
  );
};

// ---------- Video ----------

const ESCENAS: Record<string, React.FC> = {
  gancho: EscGancho,
  "segundo-1": EscSegundo1,
  "segundo-3": EscSegundo3,
  "minuto-1": EscMinuto1,
  "hora-1": EscHora1,
  "dia-1-3": EscDia13,
  "dia-7-30": EscDia730,
  giro: EscGiro,
  remate: EscRemate,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
