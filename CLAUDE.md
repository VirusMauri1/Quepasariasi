# ¿Qué pasaría si...? — Canal de videos animados

Videos animados cortos y **verticales para TikTok** (también sirven para Reels/Shorts). Todo se hace con código: personajes en SVG animados con **Remotion** (React + TypeScript), voz de ElevenLabs y sincronía de boca automática con Rhubarb.

Idioma del contenido: **español** (latino neutro). Idioma de trabajo con Claude: español.

## Los dos tipos de video

| | **"¿Qué pasaría si?"** (`qps`) | **Historia de opción múltiple** (`hist`) |
|---|---|---|
| Qué es | Un escenario hipotético contado con humor y datos | Una historia por partes; el público decide cómo sigue |
| Final | Remate + `<Cierre>` ("¿qué otro qué pasaría si quieres ver?"). **Sin votación** | Suspenso + escena `votacion` con 2–3 opciones (`<Votacion>`) |
| Inicio | Gancho: la pregunta en pantalla desde el frame 0 | Parte 1: gancho. Parte 2+: `<Recapitulacion>` (qué pasó y qué ganó) |
| Carpeta | `episodios/que-pasaria-si/qps-NNN-slug/` | `episodios/historias/hist-NNN-slug/` |
| Plantilla de guion | [que-pasaria-si/_plantilla/guion.md](episodios/que-pasaria-si/_plantilla/guion.md) | [historias/_plantilla/guion.md](episodios/historias/_plantilla/guion.md) |
| Ejemplo de código | `src/episodios/_plantillas/QuePasariaSi.tsx` | `src/episodios/_plantillas/Historia.tsx` |
| Continuidad | — | **Leer y actualizar [HISTORIA.md](HISTORIA.md)** |

Cada tipo tiene su propia numeración (qps-001, qps-002… y hist-001, hist-002…).

## Formato de salida

**Solo vertical: 1080×1920, 30 fps, entre 45 y 90 segundos.** (El formato horizontal de YouTube queda fuera por ahora.)
Subtítulos grandes quemados siempre (mucha gente ve sin sonido). Las reglas de tiempo están en `src/componentes/episodio/reglas.json`, compartidas por el video y por los scripts.

### Duración = palabras
- Velocidad medida de las voces: Tito 2.4, Bit 2.0, Michi 2.6 palabras/s.
- Con pausas, acción y transiciones, un video rinde ~1.75 palabras/s: **80 palabras ≈ 45 s, 115 ≈ 65 s, 160 ≈ 90 s** (historias: 70–150, porque la votación dura 6–8 s sin diálogo).
- Una línea de diálogo: máx. ~25 palabras. Una escena: máx. ~15 s (si no, partirla o meter cambios de plano).
- `npm run episodio -- revisar <id>` da la duración por escena y total (estimada sin voces, exacta con voces). En Studio, un aviso rojo/naranja (que **no** sale en el render) indica si está fuera de 45–90 s o faltan voces.

## Flujo de producción (cuando llega un guion)

1. **Crear el episodio**: `npm run episodio -- nuevo qps <slug> "Título"` o `npm run episodio -- nuevo historia <slug> "Título"`.
   Crea `episodios/<carpeta>/<id>/guion.md` + `lineas.json`, `src/episodios/<id>.tsx` (esqueleto) y lo registra en Studio (`src/episodios/index.ts` → carpetas QuePasariaSi / Historias).
2. **Guion** → pegarlo en `guion.md`. Si llega una idea suelta o un guion sin formato, convertirlo al formato de la plantilla del tipo y **confirmarlo con el usuario antes de generar voces** (las voces cuestan créditos).
   Revisar: estructura del tipo, 80–160 palabras, datos verificados, gancho en los primeros 2 s, nada que dependa de derechos de terceros.
3. **lineas.json** (la fuente de verdad del diálogo; formato en `src/componentes/episodio/datos.ts`): una entrada por `# Escena: id` del guion, con `fondo`, `transicion` (la del final de la escena) y sus `lineas` (`id` "01", "02"… en orden global, `personaje`, `texto`). Opcionales por escena: `antes`/`despues` (segundos de acción antes de la primera línea / después de la última), `minimo`, `subtitulosAbajo` (escenas con gráfica o texto grande al centro), `pausaAntes` por línea. Historias: `votacion` y, desde la parte 2, `anterior`.
   Correr `npm run episodio -- revisar <id>` y ajustar hasta quedar en 45–90 s **antes** de generar voces.
4. **Voces**: `npm run episodio -- voces <id>` genera solo las líneas que faltan o cuyo texto cambió (ElevenLabs + Rhubarb → `public/voces/<id>/NN-personaje.mp3/.json`). `--solo 03,07` para rehacer líneas concretas, `--rehacer` para todas.
5. **Animación** en `src/episodios/<id>.tsx`: un componente por escena, registrado en `ESCENAS` con el mismo id que en `lineas.json`. Las escenas sin componente se ven como tarjeta "Escena pendiente" con su diálogo (sirve para revisar el ritmo con las voces antes de animar). Copiar patrones del ejemplo del tipo (`src/episodios/_plantillas/`).
   - **Los tiempos nunca se escriben a mano**: las escenas se alargan solas según los audios y las transiciones no tapan diálogo. Dentro de una escena todo se ancla a las líneas con `useGuion()`: `g.t("05", 10)` (inicio de la línea 05 + 10 frames), `g.fin("05")`, `g.boca("bit")`, `g.habla("tito")`, `g.salida` (inicio de la transición de salida), `g.duracion`.
   - Voces, subtítulos, transiciones y aviso de duración los pone `<Episodio>`: la escena solo dibuja fondo, personajes, efectos, textos y sfx.
6. **Revisión** en Studio (`npm run dev`) y control visual con fotogramas sueltos (`npx remotion still <id> out/x.png --frame=N --scale=0.5`) antes del render final.
7. **Render**: `npx remotion render <id> out/<id>.mp4` y después `npm run normalizar -- out/<id>.mp4` (deja el audio en −14 LUFS, el nivel de TikTok/Reels/Shorts, sin picos que saturen).
8. **Miniatura** (siempre, en cada video): `npm run miniatura -- <id>` → `out/<id>-miniatura.png`. Es un fotograma real del gancho (la pregunta ya en pantalla, fotograma 24) renderizado **sin subtítulos**; no se dibuja arte nuevo. Revisarla y, si el personaje se ve mejor un poco después, repetir con `--frame N`.
9. Rellenar la sección Publicación del guion. Historias: tras publicar, anotar en `HISTORIA.md` las opciones, la ganadora (con %) y los hechos establecidos.

## Fondos

- **Biblioteca base** (`src/fondos/`, catálogo en `index.ts`): `cuarto`, `ciudad`, `laboratorio`, `espacio`, `playa`. Son la base de todo; se reutilizan siempre que el guion lo permita.
- **Fondos agregados por videos**: `obra` (obra en construcción con grúas y tierra; qps-001), `estudio` (set de tele de bajo presupuesto con cortina, letrero "TV SOLANO" y sillón parchado; qps-005), `parque` (caminito de tierra, bancas, faroles, árboles y fuente; qps-006), `tiendita` (abarrotes de Don Toño: anaqueles, refri, mostrador, cortina de tiras; qps-006), `gimnasio` (gimnasio de barrio: ventanales, espejos, mancuernas, banca con barra, costal de box; centro libre para aparatos de la escena; qps-009), `comedor` (sala-comedor familiar de noche: cuadros con foto de bodas, vitrina con vajilla, ventana, reloj de pared y puerta; la mesa y los adornos van como objetos; qps-010), `polo-norte` (taller de Santa de noche: casita de troncos con ventana iluminada —`VENTANA_POLO` / `MarcoVentanaPolo` para asomar a alguien—, nieve, pinos, auroras y foquitos; qps-011).
- **Fondos nuevos por video**: si el guion pide otro lugar (`Fondo: NUEVO — descripción`), se crea copiando [src/fondos/_Plantilla.tsx](src/fondos/_Plantilla.tsx) (trae las instrucciones y las reglas), se registra en `src/fondos/index.ts` y queda en la biblioteca para próximos videos. Mismo estilo que los existentes: pastel saturado, formas redondeadas, animación ambiental, sin contornos gruesos (esos son de los personajes).
- **Fondos sin fallas** (obligatorio): cada capa cubre x −3300..3300 y se extiende hacia abajo hasta y ≈ 2200 (`<Dibujo>` ya trae ese tamaño); el cielo en `<EnPantalla>`; elementos repetidos con `repetir()`; `colorBase` = color del suelo; aleatorio con `random("semilla")`. Revisar en Studio → Fondos → **PruebaUnFondo** (cambiar `lugar` en las props) o `PruebaFondos` (todos): paneo ±1300, zoom 0.6 inclinado y zoom 2.6, sin ningún borde ni hueco.

## Estructura

```
episodios/que-pasaria-si/<id>/  guion.md + lineas.json de cada "¿Qué pasaría si?"
episodios/historias/<id>/       guion.md + lineas.json de cada historia
HISTORIA.md                     continuidad de las historias (votos, hechos establecidos)
public/voces/<id>/              audios de voz + json de Rhubarb (+ textos.json para saber qué cambió)
public/sfx/                     efectos de sonido (ElevenLabs)
src/episodios/                  un .tsx por episodio + index.ts (catálogo) + _plantillas/ (ejemplos de cada tipo)
src/componentes/episodio/       motor: reglas.json, datos.ts (formato y validación), planificar.ts (tiempos), Episodio.tsx
src/componentes/escena/         cámara virtual, capas, <Actor> con movimientos
src/componentes/texto/          Subtitulos, Gancho, TarjetaDato, Votacion (Textos.tsx) · Cierre, Recapitulacion (Cierres.tsx)
                                · CartelDia, Sello, BotonOmitir, SolSinFiltro, Corazones, MonedaTachada, FlechaDeslizar, Noche (Carteles.tsx)
src/componentes/                PantallaBit, transiciones, Sfx, fuentes, dialogo
src/personajes/                 elenco en SVG + elenco.ts (registro de todos) + base.tsx (piezas comunes) — ficha en README.md
src/fondos/                     fondos por capas + catálogo + <Escenario> + _Plantilla.tsx
src/efectos/                    explosión, polvo, mareo, signos, onomatopeyas, líneas de acción, destello, partículas
src/objetos/                    props del mundo (celular, pala, casco, lentes, flor, billete, foco, casa, carro, audífonos, almohada, aro de luz, fantasma del abuelo, espectacular, cinta de pelea, lata de atún, corona, cojín de rey, arenero, perro guardaespaldas, hámster, letrero, cinta de distancia, Zzz, nube de olor, mosca, bacteria, desodorante, bomba de petróleo, calzones, fogata, hongo, jabón, pinza de nariz, sombrero de explorador, brocha, placa de patrimonio, toalla, plato, cinta de precaución, micrófono, refresco, canasta de tamales, carrito de juguete, cámara de tele, marco de tele, pan con frijoles, llave con llavero, escoba, mesa con compu, camión urbano (con pasajeros adentro), persona genérica de relleno, perfume, limón, árbol de Navidad, regalo, mesa del comedor con mantel largo, `Fiesta` (hatchback de Santa en dos partes `atras`/`frente` para meter gente adentro, con cofre, cajuela y daños; ver `CarroSanta` en qps-011), bicicleta, licuadora, dentadura, amortiguador, vaso de leche, galleta, llave inglesa, costal; `Carro` acepta `color`…) + enCuerpo() (`PUNTOS_TITO`, `PUNTOS_MICHI`) para ponerlos en la mano/cabeza
src/escenas/                    pruebas internas (DemoKit, PruebaFondos, hojas de personajes, pruebas de voz)
scripts/                        episodio.mjs (crear/revisar/voces), voces.mjs, boca.mjs, sfx.mjs, normalizar.mjs
herramientas/                   Rhubarb (no va en git) · out/ renders (no van en git)
```

## Sistema de personajes

- Elenco: **Tito** (el curioso, pregunta e improvisa), **Bit** (robot sarcástico, da los datos), **Michi** (gato dramático, sufre las consecuencias). Tono juvenil y con humor. Ficha completa en [src/personajes/README.md](src/personajes/README.md).
- **Paloma** (`src/personajes/Paloma.tsx`, qps-006): personaje "de mundo" que se dibuja en `<Dibujo>` (caben cientos); `variante` tito/comun/novia, alas, pecho, picar, paso, elevacion. No está en `ELENCO`: Tito-paloma usa la voz de Tito (`boca={g.boca("tito")}`).
- **Reno** (`src/personajes/Reno.tsx`, qps-011): también "de mundo" y sin voz; diseño propio (nariz café); `brazo` abajo/saludo/bebida/volante, `lentes`, `maleta`, `paso`. Rodolfo es un Reno.
- **Disfraces**: prop `disfraz` → Tito `"santa"` (traje con panza, barba y gorro; la boca sigue visible), Michi `"duende"` (gorrito con cascabel). Ver qps-011.
- Secundarios (**máx. 1–2 por video**, nunca le roban el protagonismo al trío): **Abuela Chela** (`chela`, contraste "en mis tiempos", mentora con pasado misterioso), **Vale** (`vale`, inventora: sus máquinas arrancan los desastres; rival de Bit), **Lu** (`lu`, siempre grabando: opinión de internet, "el chat" en historias), **Sofi** (`sofi`, deportista: escenarios físicos), **Kevin** (`kevin`, dice el mito que Bit desmiente), **Don Toño** (`tono`, la tiendita: consigue cualquier objeto y sabe los chismes), **Bigotes** (`bigotes`, gato callejero, rival de Michi y villano de historias). En guiones van en mayúsculas (`TOÑO` → `tono` en código). Registro con estaturas en `src/personajes/elenco.ts`; ficha, muletillas y paletas en el README. **Sus voces todavía no están elegidas**: antes de usarlos con diálogo, `npm run voces -- buscar <personaje>` → `agregar` → `probar` → `elegir`.
- Estilo **2D plano** con contorno `#1F1B2E`, colores sólidos, legible en celular.
- Props: `expresion` (neutral, feliz, sorprendido, molesto, asustado, picaro, dormido), `pose` (normal, senalar, panico, pensar), `boca`, `mirar`, `altura`, `semilla`, `voltear`. Parpadeo, respiración, cola y antena son automáticos; boca por formas Rhubarb (A–H, X).
- Para agregar una expresión o pose: tipo en `tipos.ts`, `EXPR` en `util.ts` (y `OjoPantalla` en `Bit.tsx`), tabla `POSES_*` de cada personaje; revisar en `HojaExpresiones` / `PruebaPersonajes` (hojas internas en 16:9, no se publican).

## Kit visual

**Ritmo: algo cambia en pantalla cada 2–3 segundos** (plano, acción, efecto, texto o escena). Nada de personajes hablando quietos. Al menos la mitad del video muestra *lo que pasa*, no solo a quien lo cuenta.

- **Escena y cámara**: `<Escenario lugar="ciudad" camara={[...]} sacudidas={[...]}>`. Mundo: piso y = 0, centro x = 0, arriba negativo. Claves `{ f, x, y, zoom, rot, curva }` (curvas `suave | rapido | lineal | rebote | corte`); `plano("general" | "conjunto" | "medio" | "primer" | "detalle", { x, altura })` da encuadres típicos. `sacudidas: [{ f, fuerza, dur }]`.
- **Capas**: `<Capa p={1}>` plano de los personajes; p < 1 más lejos, p > 1 primer término. `<EnPantalla>` fijo.
- **Actores**: `<Actor personaje="michi" x altura movimientos congelado={{ desde }} entre={[desde, hasta]} />` + props del personaje. Movimientos: `entrar, salir, caminar, saltar, caer, volar, flotar, temblar, aparecer, desaparecer, rebotar`. `segun(frame, [[0, "neutral"], [g.t("03"), "asustado"]])` cambia expresión/pose en el tiempo.
- **Efectos**: en el mundo (`<Capa>`): `Explosion`, `Polvo`, `EstrellasMareo`, `Signo`; en pantalla: `Onomatopeya`, `LineasAccion`, `Destello`, `Particulas` (nieve, confeti, chispas, burbujas).
- **Textos**: `Gancho` (con `etiqueta` configurable), `TarjetaDato` (cuenta el número), `Votacion` (2–3 opciones; solo historias), `Cierre` (solo qps), `Recapitulacion` (historias parte 2+). Subtítulos automáticos.
- **Carteles** (`Carteles.tsx`): `CartelDia` (formato "Día 1, Día 2…", la hoja se arranca; etiqueta opcional: `[f, "1", "SEGUNDO"]`; también hace de reloj: `[f, "10:00", "NOCHE"]`, ver qps-007), `Sello` (sí/no), `BotonOmitir`, `SolSinFiltro`, `Corazones`, `MonedaTachada`, `FlechaDeslizar`, `Noche` (oscurece la escena).
- **Objetos** (`src/objetos/Objetos.tsx`): props con contorno para dibujar en `<Capa><Dibujo>`. `enCuerpo(actor, PUNTOS_TITO.manoDer.normal)` da el punto del mundo de una mano/cabeza; si el actor se mueve, mover el objeto igual (ver `caminata`/`temblor` en qps-001).
- **Pantalla de Bit** (`PantallaBit`, `GraficaBarras`, `TextoTerminal`): ocupa toda la pantalla; usarla como corte de unos segundos dentro de una escena (ver `consecuencia-1` del ejemplo qps) y marcar la escena con `subtitulosAbajo`.
- **Transiciones** (en `lineas.json`): `barrido` (la del canal), `glitch`, `iris`, `empujon`, `deslizar`, `cortina`, `fundido`. Duraciones en `reglas.json`.
- **Sonido**: `<Sfx nombre="boom" desde={g.t("04")} />`. Catálogo: boom, whoosh, pop, boing, golpe, congelar, glitch, ding, barrido, mareo, tension, voto (`scripts/sfx.json`; nuevo: agregarlo al json y a `NombreSfx`, `npm run sfx -- nombre`).
- **Fuentes**: `FUENTE_TITULO` (Lilita One), `FUENTE_TEXTO` (Nunito).

## Reglas

- **Todo original**: nada de personajes, música, logos o arte de terceros. Audio solo de fuentes libres o generado.
- Los guiones aportan algo propio (datos, humor, giro). Datos científicos verificados; si es especulación, el guion lo dice.
- Claves de API solo en `.env` (ver `.env.example`), nunca en código ni git. ElevenLabs: con plan gratis no hay uso comercial; para monetizar hace falta Starter o superior.
- TypeScript; seguir las skills de Remotion en `.claude/skills/` (`remotion-best-practices`).
- Animación siempre con `useCurrentFrame()` / `interpolate()` / `spring()` — nunca CSS animations, `setTimeout` ni `Math.random`.
- `npm run lint` debe pasar antes de cada commit.

## Comandos

```bash
npm run dev                                          # Remotion Studio
npm run episodio -- nuevo qps|historia <slug> "Título"
npm run episodio -- revisar <id>                     # duración por escena (también qps-000-plantilla / hist-000-plantilla)
npm run episodio -- voces <id> [--solo 03,07] [--rehacer]
npm run episodio -- lista
npx remotion still <id> out/x.png --frame=N --scale=0.5
npx remotion render <id> out/<id>.mp4
npm run normalizar -- out/<id>.mp4                 # volumen a −14 LUFS (siempre después del render)
npm run miniatura -- <id> [--frame N]               # portada: fotograma del gancho sin subtítulos → out/<id>-miniatura.png
npm run lint                                         # eslint + tsc
npm run voces -- probar|elegir|listar                # gestión de voces (scripts/voces.json)
npm run sfx -- [nombre] [--rehacer]
```

## Estado

- [x] Personajes Tito, Bit y Michi (v1).
- [x] Voz: ElevenLabs `eleven_multilingual_v2` — Tito = Will, Bit = Daniel (+ filtro robótico), Michi = Laura (`scripts/voces.json`).
- [x] Rhubarb Lip Sync v1.14.0 (reconocedor `phonetic`).
- [x] Kit visual, 5 fondos base, 12 sfx (demo en `DemoKit`).
- [x] Motor de episodios con tiempos automáticos, dos tipos de video y plantillas.
- [ ] Nombre del canal.
- [ ] Primer episodio piloto.

## Modelo recomendado

- **Opus**: guiones, fondos nuevos, decisiones de estructura, errores difíciles.
- **Sonnet**: producción del día a día (animar escenas a partir de un guion ya cerrado, ajustes, renders).
