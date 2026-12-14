// Normaliza el volumen de un video renderizado al nivel de redes sociales (TikTok/Reels/Shorts).
//
//   npm run normalizar -- out/<id>.mp4          reemplaza el archivo por la versión normalizada
//
// loudnorm de ffmpeg en dos pasadas: −14 LUFS integrados, picos reales ≤ −2 dBTP (deja margen para la recompresión AAC).
// El video se copia sin recomprimir; solo se recodifica el audio (AAC 192k).
import { existsSync, renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const OBJETIVO = { I: -14, TP: -2, LRA: 11 };

const ffmpeg = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-y", ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`No se pudo ejecutar ffmpeg: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffmpeg falló:\n${r.stderr}`);
  return r.stderr;
};

const medir = (archivo) => {
  const salida = ffmpeg(["-i", archivo, "-af", `loudnorm=I=${OBJETIVO.I}:TP=${OBJETIVO.TP}:LRA=${OBJETIVO.LRA}:print_format=json`, "-vn", "-f", "null", "-"]);
  const json = salida.slice(salida.lastIndexOf("{"), salida.lastIndexOf("}") + 1);
  return JSON.parse(json);
};

const archivo = process.argv[2];
if (!archivo || !existsSync(archivo)) {
  console.error("Uso: npm run normalizar -- out/<id>.mp4");
  process.exit(1);
}

const antes = medir(archivo);
console.log(`Antes:   ${antes.input_i} LUFS, pico ${antes.input_tp} dBTP`);

const temporal = path.join(path.dirname(archivo), `.normalizando-${path.basename(archivo)}`);
const filtro =
  `loudnorm=I=${OBJETIVO.I}:TP=${OBJETIVO.TP}:LRA=${OBJETIVO.LRA}` +
  `:measured_I=${antes.input_i}:measured_TP=${antes.input_tp}:measured_LRA=${antes.input_lra}` +
  `:measured_thresh=${antes.input_thresh}:offset=${antes.target_offset}:linear=true`;
ffmpeg(["-i", archivo, "-c:v", "copy", "-af", filtro, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", temporal]);
renameSync(temporal, archivo);

const despues = medir(archivo);
console.log(`Después: ${despues.input_i} LUFS, pico ${despues.input_tp} dBTP  (objetivo ${OBJETIVO.I} LUFS, ≤ ${OBJETIVO.TP} dBTP)`);
console.log(`✓ ${archivo}`);
