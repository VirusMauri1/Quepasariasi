// Genera las formas de boca (Rhubarb) para uno o varios audios.
//   node scripts/boca.mjs public/voces/001-luna            → todos los audios de la carpeta
//   node scripts/boca.mjs public/voces/001-luna/01-tito.mp3
//   --forzar  regenera aunque el .json ya esté al día
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { generarBoca } from "./lib.mjs";

const args = process.argv.slice(2);
const forzar = args.includes("--forzar");
const rutas = args.filter((a) => !a.startsWith("--"));
if (rutas.length === 0) {
  console.log("Uso: node scripts/boca.mjs <carpeta|audio> [...] [--forzar]");
  process.exit(1);
}

const AUDIO = /\.(mp3|wav|ogg|m4a)$/i;
const audios = rutas.flatMap((r) => {
  const abs = path.resolve(r);
  if (!existsSync(abs)) throw new Error(`No existe: ${r}`);
  return statSync(abs).isDirectory()
    ? readdirSync(abs).filter((f) => AUDIO.test(f)).map((f) => path.join(abs, f))
    : [abs];
});

for (const audio of audios) {
  const json = audio.replace(/\.[^.]+$/, ".json");
  if (!forzar && existsSync(json) && statSync(json).mtimeMs > statSync(audio).mtimeMs) {
    console.log(`= ${path.basename(audio)} (ya tiene boca)`);
    continue;
  }
  const r = generarBoca(audio);
  console.log(`✓ ${path.basename(audio)} → ${path.basename(r.json)} (${r.duracion.toFixed(2)} s, ${r.cues} formas)`);
}
