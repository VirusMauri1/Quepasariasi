// Utilidades compartidas del pipeline de voz: rutas, .env, ElevenLabs, ffmpeg y Rhubarb.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PUBLIC = path.join(RAIZ, "public");
export const CONFIG_VOCES = path.join(RAIZ, "scripts", "voces.json");
export const RHUBARB = path.join(
  RAIZ,
  "herramientas",
  "rhubarb",
  process.platform === "win32" ? "rhubarb.exe" : "rhubarb",
);
const API = "https://api.elevenlabs.io";

export const leerJson = (archivo) => JSON.parse(readFileSync(archivo, "utf8"));
export const escribirJson = (archivo, datos) => {
  mkdirSync(path.dirname(archivo), { recursive: true });
  writeFileSync(archivo, JSON.stringify(datos, null, 2) + "\n");
};

export const slug = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Ruta relativa a public/ con barras normales, como la espera staticFile(). */
export const rutaPublic = (archivo) => path.relative(PUBLIC, archivo).split(path.sep).join("/");

const ejecutar = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.error) throw new Error(`No se pudo ejecutar ${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${path.basename(cmd)} falló:\n${r.stderr || r.stdout}`);
  return r.stdout;
};

// ---------- ElevenLabs ----------

export const clave = () => {
  const env = path.join(RAIZ, ".env");
  if (existsSync(env)) process.loadEnvFile(env);
  const k = process.env.ELEVENLABS_API_KEY;
  if (!k) {
    throw new Error(
      "Falta ELEVENLABS_API_KEY. Copia .env.example a .env y pega ahí tu clave de ElevenLabs.",
    );
  }
  return k;
};

export const elevenlabs = async (ruta, { method = "GET", body, binario = false } = {}) => {
  const r = await fetch(API + ruta, {
    method,
    headers: {
      "xi-api-key": clave(),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    const texto = await r.text();
    const permiso = texto.match(/missing the permission (\w+)/)?.[1];
    const ayuda = permiso
      ? `\n  → A la clave de API le falta el permiso "${permiso}". Actívalo en elevenlabs.io → Developers → API Keys → editar la clave` +
        (permiso.startsWith("voices") ? ' → "Voces": "Leer" o "Escribir".' : ".")
      : "";
    throw new Error(`ElevenLabs ${r.status} en ${ruta}: ${texto}${ayuda}`);
  }
  return binario ? Buffer.from(await r.arrayBuffer()) : r.json();
};

/**
 * Genera un mp3 con la voz indicada. Si el personaje tiene `filtro` (cadena -af de ffmpeg),
 * se aplica encima (p. ej. el toque robótico de Bit).
 */
export const generarVoz = async ({ vozId, texto, modelo, ajustes, filtro, salida }) => {
  const audio = await elevenlabs(
    `/v1/text-to-speech/${vozId}?output_format=mp3_44100_128`,
    { method: "POST", body: { text: texto, model_id: modelo, voice_settings: ajustes }, binario: true },
  );
  mkdirSync(path.dirname(salida), { recursive: true });
  if (!filtro) {
    writeFileSync(salida, audio);
    return;
  }
  const crudo = path.join(os.tmpdir(), `voz-cruda-${process.pid}-${Date.now()}.mp3`);
  writeFileSync(crudo, audio);
  try {
    ejecutar("ffmpeg", ["-y", "-loglevel", "error", "-i", crudo, "-af", filtro, "-b:a", "128k", salida]);
  } finally {
    rmSync(crudo, { force: true });
  }
};

// ---------- Rhubarb ----------

/**
 * Corre Rhubarb sobre un audio (mp3/wav/…) y deja `<mismo-nombre>.json` al lado.
 * Usa el reconocedor "phonetic", que no depende del idioma (el otro solo entiende inglés).
 */
export const generarBoca = (audio) => {
  if (!existsSync(RHUBARB)) {
    throw new Error(`No encuentro Rhubarb en ${RHUBARB}. Ver herramientas/README.md.`);
  }
  const wav = path.join(os.tmpdir(), `rhubarb-${process.pid}-${Date.now()}.wav`);
  const json = audio.replace(/\.[^.]+$/, ".json");
  try {
    ejecutar("ffmpeg", ["-y", "-loglevel", "error", "-i", audio, "-ac", "1", "-ar", "16000", wav]);
    ejecutar(RHUBARB, ["-q", "-r", "phonetic", "-f", "json", "-o", json, wav]);
  } finally {
    rmSync(wav, { force: true });
  }
  const datos = leerJson(json);
  datos.metadata.soundFile = rutaPublic(audio);
  escribirJson(json, datos);
  return { json, duracion: datos.metadata.duration, cues: datos.mouthCues.length };
};
