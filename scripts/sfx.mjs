// Genera efectos de sonido con ElevenLabs (endpoint sound-generation) en public/sfx/<nombre>.mp3.
// Uso:  npm run sfx                  → genera los que falten del catálogo scripts/sfx.json
//       npm run sfx -- boom whoosh   → solo esos (si faltan)
//       npm run sfx -- boom --rehacer → los vuelve a generar aunque existan
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { elevenlabs, leerJson, PUBLIC, RAIZ } from "./lib.mjs";

const { efectos } = leerJson(path.join(RAIZ, "scripts", "sfx.json"));
const args = process.argv.slice(2);
const rehacer = args.includes("--rehacer");
const pedidos = args.filter((a) => !a.startsWith("--"));
const nombres = pedidos.length ? pedidos : Object.keys(efectos);
const carpeta = path.join(PUBLIC, "sfx");
mkdirSync(carpeta, { recursive: true });

for (const nombre of nombres) {
  const ef = efectos[nombre];
  if (!ef) {
    console.error(`✗ ${nombre}: no está en scripts/sfx.json`);
    process.exitCode = 1;
    continue;
  }
  const salida = path.join(carpeta, `${nombre}.mp3`);
  if (existsSync(salida) && !rehacer) {
    console.log(`· ${nombre}: ya existe`);
    continue;
  }
  const audio = await elevenlabs("/v1/sound-generation?output_format=mp3_44100_128", {
    method: "POST",
    body: { text: ef.texto, duration_seconds: ef.segundos, prompt_influence: 0.5 },
    binario: true,
  });
  writeFileSync(salida, audio);
  console.log(`✓ ${nombre}: ${(audio.length / 1024).toFixed(0)} KB`);
}
