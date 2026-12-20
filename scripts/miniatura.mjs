// Miniatura (portada) de un episodio: el fotograma del gancho con la pregunta en pantalla, sin subtítulos.
//
//   npm run miniatura -- <id>              fotograma 24 (la pregunta ya terminó de entrar)
//   npm run miniatura -- <id> --frame 30   otro fotograma (p. ej. si el personaje se ve mejor un poco después)
//
// Sale en out/<id>-miniatura.png a 1080×1920. Es un fotograma real del video: no se dibuja nada nuevo.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--") && !/^\d+$/.test(a));
const i = args.indexOf("--frame");
const frame = i >= 0 ? Number(args[i + 1]) : 24;
if (!id || !Number.isFinite(frame)) {
  console.error("Uso: npm run miniatura -- <id> [--frame N]");
  process.exit(1);
}
const salida = `out/${id}-miniatura.png`;
// Las props van en un archivo: en Windows la consola se come las comillas del JSON
mkdirSync("out", { recursive: true });
const props = "out/.miniatura-props.json";
writeFileSync(props, JSON.stringify({ miniatura: true }));
const r = spawnSync(`npx remotion still ${id} ${salida} --frame=${frame} --props=${props} --log=error`, { stdio: "inherit", shell: true });
rmSync(props, { force: true });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`✓ ${salida} (fotograma ${frame})`);
