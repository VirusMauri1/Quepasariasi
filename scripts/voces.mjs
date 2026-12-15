// Pipeline de voz con ElevenLabs. Configuración en scripts/voces.json; clave en .env.
//
//   npm run voces -- listar                      voces de tu cuenta (id, género, edad, acento)
//   npm run voces -- buscar <personaje> [texto]  voces en español de la biblioteca pública (con link de muestra gratis)
//   npm run voces -- agregar <owner_id> <voice_id> <nombre>   añade una voz de la biblioteca a tu cuenta
//   npm run voces -- probar [personaje...] [--elegida]   línea de prueba con cada candidato (o solo la voz elegida) → public/voces/_pruebas/
//   npm run voces -- elegir <personaje> <voice_id>            fija la voz del personaje en voces.json
//   npm run voces -- linea <episodio> <NN> <personaje> "<texto>"
//                                                 una línea de diálogo con la voz elegida → public/voces/<episodio>/NN-personaje.mp3
//
// Cada audio generado pasa por Rhubarb y queda con su .json de boca al lado.
import { existsSync } from "node:fs";
import path from "node:path";
import {
  CONFIG_VOCES,
  PUBLIC,
  clave,
  elevenlabs,
  escribirJson,
  generarBoca,
  generarVoz,
  leerJson,
  rutaPublic,
  slug,
} from "./lib.mjs";

const config = leerJson(CONFIG_VOCES);
const [comando, ...args] = process.argv.slice(2);

const personaje = (nombre) => {
  const p = config.personajes[nombre?.toLowerCase()];
  if (!p) throw new Error(`Personaje desconocido: "${nombre}". Opciones: ${Object.keys(config.personajes).join(", ")}`);
  return p;
};

const comandos = {
  async listar() {
    const { voices } = await elevenlabs("/v1/voices");
    for (const v of voices) {
      const l = v.labels ?? {};
      console.log(
        `${v.name.padEnd(28)} ${v.voice_id}  ${[l.gender, l.age, l.accent, l.descriptive ?? l.description].filter(Boolean).join(" · ")}  [${v.category}]`,
      );
    }
  },

  async buscar(nombre, ...texto) {
    const p = personaje(nombre);
    const q = new URLSearchParams({ page_size: "15", language: "es", sort: "trending", ...p.busqueda });
    if (texto.length) q.set("search", texto.join(" "));
    const { voices } = await elevenlabs(`/v1/shared-voices?${q}`);
    if (!voices?.length) return console.log("Sin resultados. Prueba con otro texto de búsqueda.");
    for (const v of voices) {
      console.log(`\n${v.name}  (${[v.gender, v.age, v.accent, v.locale, v.descriptive].filter(Boolean).join(" · ")})`);
      console.log(`  voice_id: ${v.voice_id}   owner_id: ${v.public_owner_id}`);
      if (v.preview_url) console.log(`  muestra:  ${v.preview_url}`);
    }
    console.log(`\nPara probar una: npm run voces -- agregar <owner_id> <voice_id> <nombre>  y añádela a "candidatos" en scripts/voces.json`);
  },

  async agregar(ownerId, vozId, ...nombre) {
    if (!ownerId || !vozId || !nombre.length) throw new Error("Uso: agregar <owner_id> <voice_id> <nombre>");
    const r = await elevenlabs(`/v1/voices/add/${ownerId}/${vozId}`, {
      method: "POST",
      body: { new_name: nombre.join(" ") },
    });
    console.log(`✓ Añadida a tu cuenta con id ${r.voice_id ?? vozId}`);
  },

  async probar(...args) {
    clave();
    // --elegida: solo la voz ya elegida de cada personaje (no todos los candidatos: gasta menos créditos)
    const elegida = args.includes("--elegida");
    const pedidos = args.filter((a) => !a.startsWith("--")).map((a) => a.toLowerCase());
    const nombres = pedidos.length ? pedidos : Object.keys(config.personajes);
    const listaArchivo = path.join(PUBLIC, "voces", "_pruebas", "lista.json");
    const lista = existsSync(listaArchivo) ? leerJson(listaArchivo) : { lineas: [] };

    for (const nombre of nombres) {
      const p = personaje(nombre);
      const voces = elegida
        ? p.voz
          ? [{ nombre: p.candidatos.find((c) => c.id === p.voz)?.nombre ?? "elegida", id: p.voz }]
          : []
        : p.candidatos;
      if (!voces.length) {
        console.log(`${nombre}: sin voz elegida, se salta`);
        continue;
      }
      lista.lineas = lista.lineas.filter((l) => l.personaje !== nombre);
      for (const c of voces) {
        const salida = path.join(PUBLIC, "voces", "_pruebas", `${nombre}-${slug(c.nombre)}.mp3`);
        process.stdout.write(`${nombre} · ${c.nombre}… `);
        try {
          await generarVoz({ vozId: c.id, texto: p.lineaPrueba, modelo: config.modelo, ajustes: p.ajustes, filtro: p.filtro, salida });
          const b = generarBoca(salida);
          console.log(`✓ ${b.duracion.toFixed(1)} s`);
          lista.lineas.push({
            personaje: nombre,
            audio: rutaPublic(salida),
            texto: p.lineaPrueba,
            expresion: p.expresionPrueba,
            etiqueta: `${nombre} · voz ${c.nombre} (${c.id})`,
          });
        } catch (e) {
          console.log(`✗ ${e.message.split("\n")[0]}`);
        }
      }
    }
    const orden = Object.keys(config.personajes);
    lista.lineas.sort((a, b) => orden.indexOf(a.personaje) - orden.indexOf(b.personaje));
    escribirJson(listaArchivo, lista);
    console.log(`\nEscúchalas con boca en Remotion Studio → composición "PruebaVoces" (npm run dev).`);
    console.log(`Cuando decidas: npm run voces -- elegir <personaje> <voice_id>`);
  },

  async elegir(nombre, vozId) {
    if (!vozId) throw new Error("Uso: elegir <personaje> <voice_id>");
    personaje(nombre).voz = vozId;
    escribirJson(CONFIG_VOCES, config);
    console.log(`✓ ${nombre} → ${vozId}`);
  },

  async linea(episodio, numero, nombre, ...texto) {
    if (!episodio || !numero || !nombre || !texto.length) {
      throw new Error('Uso: linea <episodio> <NN> <personaje> "<texto>"');
    }
    const p = personaje(nombre);
    if (!p.voz) throw new Error(`${nombre} todavía no tiene voz. Usa: npm run voces -- elegir ${nombre} <voice_id>`);
    const salida = path.join(PUBLIC, "voces", episodio, `${numero.padStart(2, "0")}-${nombre.toLowerCase()}.mp3`);
    await generarVoz({ vozId: p.voz, texto: texto.join(" "), modelo: config.modelo, ajustes: p.ajustes, filtro: p.filtro, salida });
    const b = generarBoca(salida);
    console.log(`✓ ${rutaPublic(salida)} (${b.duracion.toFixed(1)} s) + boca`);
  },
};

if (!comandos[comando]) {
  console.log("Comandos: " + Object.keys(comandos).join(", ") + "  (detalles al inicio de scripts/voces.mjs)");
  process.exit(1);
}
try {
  await comandos[comando](...args);
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exitCode = 1; // sin process.exit(): en Windows corta fetch a medias y Node truena
}
