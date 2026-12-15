// Herramientas de episodio. El diálogo vive en episodios/<carpeta>/<id>/lineas.json.
//
//   npm run episodio -- nuevo qps <slug> ["Título"]       crea un "¿Qué pasaría si?"  (qps-NNN-slug)
//   npm run episodio -- nuevo historia <slug> ["Título"]  crea una historia de opción múltiple (hist-NNN-slug)
//        → episodios/<carpeta>/<id>/guion.md + lineas.json, src/episodios/<id>.tsx y lo registra en Studio
//   npm run episodio -- revisar <id>                      valida lineas.json y calcula la duración (estimada o real)
//                                                         (también: qps-000-plantilla / hist-000-plantilla)
//   npm run episodio -- voces <id> [--rehacer] [--solo 03,07]
//        genera con ElevenLabs + Rhubarb las líneas que falten o cuyo texto cambió → public/voces/<id>/
//   npm run episodio -- lista                             todos los episodios con su duración
//
// Las reglas de tiempo (45–90 s, pausas, transiciones, palabras por segundo) están en
// src/componentes/episodio/reglas.json y son las mismas que usa el video.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CONFIG_VOCES, PUBLIC, RAIZ, escribirJson, generarBoca, generarVoz, leerJson, rutaPublic, slug } from "./lib.mjs";

const REGLAS = leerJson(path.join(RAIZ, "src", "componentes", "episodio", "reglas.json"));
const TIPOS = {
  qps: { tipo: "que-pasaria-si", carpeta: "que-pasaria-si", plantilla: "QuePasariaSi.tsx", json: "qps-000-plantilla.json" },
  historia: { tipo: "historia", carpeta: "historias", plantilla: "Historia.tsx", json: "hist-000-plantilla.json" },
};
const PREFIJO = { "que-pasaria-si": "qps", historia: "hist" };
const EPISODIOS = path.join(RAIZ, "episodios");
const REGISTRO = path.join(RAIZ, "src", "episodios", "index.ts");

const palabras = (t) => t.split(/\s+/).filter(Boolean).length;
const seg = (frames) => (frames / REGLAS.fps).toFixed(1);

// ---------- Localizar episodios ----------

const todos = () =>
  Object.values(TIPOS).flatMap(({ carpeta }) => {
    const dir = path.join(EPISODIOS, carpeta);
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^(qps|hist)-\d{3}-/.test(d.name))
      .map((d) => ({ id: d.name, dir: path.join(dir, d.name) }));
  });

const buscar = (id) => {
  if (!id) throw new Error("Falta el id del episodio (p. ej. qps-001-luna). Usa: npm run episodio -- lista");
  const plantilla = path.join(RAIZ, "src", "episodios", "_plantillas", `${id}.json`);
  if (/-000-plantilla$/.test(id) && existsSync(plantilla)) return { id, dir: path.dirname(plantilla), archivo: plantilla, datos: leerJson(plantilla) };
  const e = todos().find((x) => x.id === id || x.id.startsWith(id + "-"));
  if (!e) throw new Error(`No encuentro el episodio "${id}". Usa: npm run episodio -- lista`);
  const archivo = path.join(e.dir, "lineas.json");
  if (!existsSync(archivo)) throw new Error(`Falta ${path.relative(RAIZ, archivo)}`);
  return { ...e, archivo, datos: leerJson(archivo) };
};

// ---------- Validación y plan de tiempos (mismo algoritmo que src/componentes/episodio/planificar.ts) ----------

const validar = (ep) => {
  const errores = [];
  const avisos = [];
  if (!/^(qps|hist)-\d{3}-[a-z0-9-]+$/.test(ep.id ?? "")) errores.push(`id "${ep.id}" debe ser qps-NNN-slug o hist-NNN-slug`);
  if (ep.tipo === "que-pasaria-si" && ep.votacion) errores.push(`los "¿Qué pasaría si?" no llevan votación (eso es de las historias)`);
  if (ep.tipo === "historia" && !(ep.votacion?.opciones?.length >= 2 && ep.votacion.opciones.length <= 3)) {
    errores.push("las historias necesitan votacion con 2 o 3 opciones");
  }
  const vistas = new Set();
  for (const e of ep.escenas ?? []) {
    if (e.transicion && !(e.transicion in REGLAS.transiciones)) errores.push(`escena ${e.id}: transición "${e.transicion}" no existe`);
    for (const l of e.lineas ?? []) {
      if (vistas.has(l.id)) errores.push(`línea repetida: ${l.id}`);
      vistas.add(l.id);
      if (!(l.personaje in REGLAS.palabrasPorSegundo)) errores.push(`línea ${l.id}: personaje "${l.personaje}" no existe`);
      const n = palabras(l.texto ?? "");
      if (n === 0) errores.push(`línea ${l.id}: sin texto`);
      if (n > 28) avisos.push(`línea ${l.id} tiene ${n} palabras: pártela en dos (más de ~10 s de una sola voz aburre)`);
    }
  }
  return { errores, avisos };
};

const rutaAudio = (id, l) => path.join(PUBLIC, "voces", id, `${l.id}-${l.personaje}.mp3`);

const planear = (ep) => {
  const s = (x) => Math.round(x * REGLAS.fps);
  const n = ep.escenas.length;
  const trans = ep.escenas.map((e, k) => (k < n - 1 && e.transicion ? REGLAS.transiciones[e.transicion] : 0));
  let inicio = 0;
  let faltan = 0;
  const escenas = ep.escenas.map((e, k) => {
    const entrada = k > 0 ? trans[k - 1] : 0;
    const salida = trans[k];
    let cursor = Math.max(s(e.antes ?? REGLAS.antes), entrada + 4);
    let habla = 0;
    e.lineas.forEach((l, i) => {
      if (i > 0) cursor += s(l.pausaAntes ?? REGLAS.pausa);
      const json = rutaAudio(ep.id, l).replace(/\.mp3$/, ".json");
      let dur;
      if (existsSync(json)) dur = leerJson(json).metadata.duration;
      else {
        faltan++;
        dur = palabras(l.texto) / (REGLAS.palabrasPorSegundo[l.personaje] ?? 2.4) + 0.3;
      }
      const f = Math.ceil(dur * REGLAS.fps);
      habla += f;
      cursor += f;
    });
    let duracion = e.lineas.length
      ? cursor + Math.max(s(e.despues ?? REGLAS.despues), salida + 4)
      : Math.max(entrada + salida + 10, s(e.minimo ?? 2));
    duracion = Math.max(duracion, s(e.minimo ?? 0));
    const r = { id: e.id, inicio, duracion, habla, palabras: e.lineas.reduce((a, l) => a + palabras(l.texto), 0) };
    inicio += duracion - salida;
    return r;
  });
  const ultima = escenas[escenas.length - 1];
  return { escenas, total: ultima.inicio + ultima.duracion, faltan };
};

const informe = (ep) => {
  const { errores, avisos } = validar(ep);
  if (errores.length) throw new Error(`lineas.json de ${ep.id} tiene problemas:\n  - ${errores.join("\n  - ")}`);
  const p = planear(ep);
  console.log(`\n${ep.id} — ${ep.titulo ?? ""}  (${ep.tipo})`);
  console.log("  escena                 inicio   dura  palabras");
  for (const e of p.escenas) {
    const larga = e.duracion / REGLAS.fps > 15 ? "  ← más de 15 s: divídela o mete cortes de cámara" : "";
    console.log(`  ${e.id.padEnd(22)} ${seg(e.inicio).padStart(5)} s ${seg(e.duracion).padStart(5)} s  ${String(e.palabras).padStart(4)}${larga}`);
  }
  const total = p.total / REGLAS.fps;
  const totalPalabras = p.escenas.reduce((a, e) => a + e.palabras, 0);
  const estado =
    total < REGLAS.duracionMinima ? `✗ CORTO: faltan ${(REGLAS.duracionMinima - total).toFixed(1)} s` : total > REGLAS.duracionMaxima ? `✗ LARGO: sobran ${(total - REGLAS.duracionMaxima).toFixed(1)} s` : "✓ dentro de rango";
  console.log(`  ${"TOTAL".padEnd(22)}         ${total.toFixed(1).padStart(5)} s  ${String(totalPalabras).padStart(4)}   ${estado} (${REGLAS.duracionMinima}–${REGLAS.duracionMaxima} s)`);
  console.log(p.faltan ? `  (${p.faltan} líneas sin audio: duración ESTIMADA por palabras)` : "  (duración REAL, medida de los audios)");
  for (const a of avisos) console.log(`  ! ${a}`);
  return p;
};

// ---------- Comandos ----------

const comandos = {
  lista() {
    const eps = todos();
    if (!eps.length) return console.log("Todavía no hay episodios. Crea uno con: npm run episodio -- nuevo qps <slug>");
    for (const e of eps) {
      try {
        const ep = leerJson(path.join(e.dir, "lineas.json"));
        const p = planear(ep);
        console.log(`${e.id.padEnd(32)} ${seg(p.total).padStart(5)} s${p.faltan ? ` (estimado, faltan ${p.faltan} voces)` : ""}  ${ep.titulo ?? ""}`);
      } catch (err) {
        console.log(`${e.id.padEnd(32)} ✗ ${err.message.split("\n")[0]}`);
      }
    }
  },

  revisar(id) {
    const { datos } = buscar(id);
    informe(datos);
  },

  nuevo(clase, nombre, ...titulo) {
    const t = TIPOS[clase];
    if (!t || !nombre) throw new Error('Uso: nuevo qps|historia <slug> ["Título"]');
    const pre = PREFIJO[t.tipo];
    const usados = todos()
      .filter((e) => e.id.startsWith(pre + "-"))
      .map((e) => Number(e.id.split("-")[1]));
    const numero = String(Math.max(0, ...usados) + 1).padStart(3, "0");
    const id = `${pre}-${numero}-${slug(nombre)}`;
    const dir = path.join(EPISODIOS, t.carpeta, id);
    const tsx = path.join(RAIZ, "src", "episodios", `${id}.tsx`);
    if (existsSync(dir) || existsSync(tsx)) throw new Error(`Ya existe ${id}`);
    const tituloTxt = titulo.join(" ") || nombre;

    // 1) guion.md desde la plantilla del tipo
    mkdirSync(dir, { recursive: true });
    const guion = readFileSync(path.join(EPISODIOS, t.carpeta, "_plantilla", "guion.md"), "utf8")
      .replace(/^id:.*$/m, `id: ${id}`)
      .replace(/^titulo:.*$/m, `titulo: "${tituloTxt}"`);
    writeFileSync(path.join(dir, "guion.md"), guion);

    // 2) lineas.json mínimo (se llena desde el guion)
    const lineas = {
      id,
      tipo: t.tipo,
      titulo: tituloTxt,
      ...(t.tipo === "historia" ? { votacion: { pregunta: "¿QUÉ HACEMOS?", opciones: ["Opción A", "Opción B"] } } : {}),
      escenas: [{ id: "gancho", fondo: "cuarto", lineas: [{ id: "01", personaje: "tito", texto: "Escribe aquí la primera línea." }] }],
    };
    escribirJson(path.join(dir, "lineas.json"), lineas);

    // 3) código del video: esqueleto (las escenas se escriben siguiendo la plantilla de ejemplo)
    const rel = path.relative(path.join(RAIZ, "src", "episodios"), path.join(dir, "lineas.json")).split(path.sep).join("/");
    const codigo = `import React from "react";
import { Episodio, metadataEpisodio, PropsEpisodio } from "../componentes/episodio/Episodio";
import lineas from "${rel}";

/*
 * ${id} — ${tituloTxt}
 *
 * Cada escena de lineas.json necesita aquí un componente con el MISMO id (en ESCENAS). Mientras no exista,
 * la escena se ve como tarjeta "Escena pendiente" con su diálogo: sirve para revisar el ritmo con las voces
 * antes de animar. Ejemplo completo de cómo se escriben las escenas: src/episodios/_plantillas/${t.plantilla}
 */

const ESCENAS: Record<string, React.FC> = {
  // gancho: EscGancho,
};

export const metadata = metadataEpisodio(lineas);

export const Video: React.FC<PropsEpisodio> = ({ plan }) => (plan ? <Episodio plan={plan} escenas={ESCENAS} /> : null);
`;
    writeFileSync(tsx, codigo);

    // 4) registro en Studio
    const ident = id.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("");
    let reg = readFileSync(REGISTRO, "utf8");
    reg = reg
      .replace("// @importar-episodios", `import * as ${ident} from "./${id}";\n// @importar-episodios`)
      .replace("  // @registrar-episodios", `  { id: "${id}", tipo: "${t.tipo}", modulo: ${ident} },\n  // @registrar-episodios`);
    writeFileSync(REGISTRO, reg);

    console.log(`✓ ${id}
  episodios/${t.carpeta}/${id}/guion.md     ← pega/escribe aquí el guion
  episodios/${t.carpeta}/${id}/lineas.json  ← diálogo por escenas (lo que se convierte en voz)
  src/episodios/${id}.tsx           ← animación (una escena por id; ejemplo en src/episodios/_plantillas/)
  Registrado en Studio, carpeta ${t.tipo === "historia" ? "Historias" : "QuePasariaSi"}.`);
  },

  async voces(id, ...flags) {
    const { datos: ep } = buscar(id);
    const { errores } = validar(ep);
    if (errores.length) throw new Error(`Arregla lineas.json primero:\n  - ${errores.join("\n  - ")}`);
    const config = leerJson(CONFIG_VOCES);
    const rehacer = flags.includes("--rehacer");
    const i = flags.indexOf("--solo");
    const solo = i >= 0 ? new Set((flags[i + 1] ?? "").split(",").map((x) => x.trim().padStart(2, "0"))) : null;
    const dir = path.join(PUBLIC, "voces", ep.id);
    const registro = path.join(dir, "textos.json");
    const previos = existsSync(registro) ? leerJson(registro) : {};

    const lineas = ep.escenas.flatMap((e) => e.lineas);
    let hechas = 0;
    for (const l of lineas) {
      const salida = rutaAudio(ep.id, l);
      const firma = `${l.personaje}|${l.texto}`;
      const existe = existsSync(salida) && existsSync(salida.replace(/\.mp3$/, ".json"));
      const cambio = previos[l.id] !== undefined && previos[l.id] !== firma;
      const toca = solo ? solo.has(l.id) : rehacer || !existe || cambio;
      if (!toca) continue;
      const p = config.personajes[l.personaje];
      if (!p?.voz) throw new Error(`${l.personaje} todavía no tiene voz. Búscala con: npm run voces -- buscar ${l.personaje}  (y luego agregar / probar / elegir)`);
      process.stdout.write(`  ${l.id} ${l.personaje.padEnd(6)} ${cambio ? "(texto cambió) " : ""}… `);
      await generarVoz({ vozId: p.voz, texto: l.texto, modelo: config.modelo, ajustes: p.ajustes, filtro: p.filtro, salida });
      const b = generarBoca(salida);
      previos[l.id] = firma;
      escribirJson(registro, previos);
      hechas++;
      console.log(`${b.duracion.toFixed(1)} s ✓  ${rutaPublic(salida)}`);
    }
    // Audios que ya no corresponden a ninguna línea (se dejan, pero se avisa)
    if (existsSync(dir)) {
      const validos = new Set(lineas.map((l) => path.basename(rutaAudio(ep.id, l))));
      const huerfanos = readdirSync(dir).filter((f) => f.endsWith(".mp3") && !validos.has(f));
      if (huerfanos.length) console.log(`  ! Audios que ya no se usan (puedes borrarlos): ${huerfanos.join(", ")}`);
    }
    console.log(hechas ? `✓ ${hechas} voces generadas` : "✓ Todas las voces ya estaban al día");
    informe(ep);
  },
};

const [comando, ...args] = process.argv.slice(2);
if (!comandos[comando]) {
  console.log("Comandos: " + Object.keys(comandos).join(", ") + "  (detalles al inicio de scripts/episodio.mjs)");
  process.exit(1);
}
try {
  await comandos[comando](...args);
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exitCode = 1; // sin process.exit(): en Windows corta fetch a medias y Node truena
}
