# ¿Qué pasaría si...? — Canal de videos animados

Proyecto para producir videos animados cortos estilo **"¿Qué pasaría si...?"** para YouTube (largo y Shorts) y TikTok.
Todo se hace con código: personajes en SVG animados con **Remotion** (React + TypeScript), voz generada y sincronía de boca automática.

Idioma del contenido: **español** (latino neutro). Idioma de trabajo con Claude: español.

## Formato del canal

- Cada video plantea un escenario hipotético ("¿Qué pasaría si la Luna desapareciera?") y lo cuenta con personajes recurrentes.
- **Gancho en los primeros 2 segundos**: la pregunta en pantalla + voz, sin intro larga.
- **Fase 2 (cuando haya público): historias interactivas.** El video termina con 2–3 opciones (A / B / C) y la gente vota en comentarios; la parte siguiente sigue la opción ganadora. Toda decisión y dato establecido se registra en [HISTORIA.md](HISTORIA.md) — leerlo antes de escribir un episodio nuevo.
- En TikTok, la siguiente parte puede publicarse como "respuesta en video" al comentario ganador.

## Formatos de salida

| Destino | Tamaño | FPS | Duración típica |
|---|---|---|---|
| TikTok / Shorts / Reels | 1080×1920 (9:16) | 30 | 30–90 s |
| YouTube largo | 1920×1080 (16:9) | 30 | 3–8 min |

Cada episodio se compone para que se pueda sacar en ambos formatos desde el mismo código cuando tenga sentido (layout que se adapta al ancho/alto).
Subtítulos grandes quemados en el video siempre (mucha gente ve sin sonido).

## Flujo de producción de un episodio

1. **Idea y guion** → `episodios/NNN-slug/guion.md`, copiando [episodios/_plantilla/guion.md](episodios/_plantilla/guion.md). Convenciones del guion:
   - `PERSONAJE (expresion, pose): texto` — una línea = un audio de voz. Expresiones y poses con los nombres del código.
   - `[acción]` entre corchetes = lo que pasa en pantalla sin diálogo.
   - `BIT-PANTALLA: ...` = lo que muestra la cara/pecho de Bit.
   - `Fondo:` y `En escena:` al inicio de cada escena.
   - Si el usuario manda solo una idea suelta o un guion sin formato, Claude lo convierte a este formato y lo confirma antes de producir.
2. **Voz** → generar un audio por línea de diálogo en `public/voces/NNN-slug/` (nombre: `NN-personaje.mp3`): `npm run voces -- linea NNN-slug NN personaje "texto"`. Voces, ajustes y filtros por personaje en `scripts/voces.json`; clave en `.env` (ver `.env.example`).
3. **Boca** → Rhubarb Lip Sync sobre cada audio → `.json` con las formas de boca junto al audio (`linea` ya lo hace; a mano: `npm run boca -- public/voces/NNN-slug`). En la composición: `cargarDialogo` en `calculateMetadata` + `bocaDe()` y `<AudiosDialogo>` (`src/componentes/`); ejemplo en `src/escenas/PruebaDialogo.tsx`.
4. **Animación** → `src/episodios/NNN-slug.tsx` arma las escenas con los componentes de personajes, fondos y subtítulos; se registra en `src/Root.tsx`.
5. **Revisión** en Remotion Studio (`npm run dev`).
6. **Render** → `out/NNN-slug-vertical.mp4` / `out/NNN-slug-horizontal.mp4`.
7. Tras publicar: actualizar `HISTORIA.md`.

## Estructura

```
episodios/NNN-slug/     guion, notas, descripción/título/hashtags para publicar
public/personajes/      arte extra de personajes (accesorios, imágenes de referencia)
public/fondos/          fondos de escena
public/musica/, sfx/    audio libre de derechos (anotar licencia/fuente)
public/voces/NNN-slug/  audios de voz + json de Rhubarb
src/personajes/         componentes React de cada personaje (poses, ojos, boca)
src/escenas/            escenas/plantillas reutilizables (intro, pregunta, votación)
src/componentes/        piezas genéricas (subtítulos, cámara, transiciones)
src/episodios/          una composición por episodio
herramientas/           binarios locales (Rhubarb, Piper) — no van en git
out/                    renders — no van en git
```

## Sistema de personajes

- Elenco: **Tito** (el curioso, pregunta), **Bit** (robot sarcástico, explica), **Michi** (gato caótico, sufre las consecuencias y es quien "decide" en los videos interactivos). Tono juvenil y con humor. Ficha completa (personalidad, muletillas, voz, paleta, uso en código) en [src/personajes/README.md](src/personajes/README.md).
- Estilo **2D plano (flat)** con contorno oscuro `#1F1B2E`, colores sólidos, fácil de leer en pantalla de celular.
- Cada personaje es un **componente React que dibuja SVG** (`src/personajes/Tito.tsx`, `Bit.tsx`, `Michi.tsx`) con props `expresion`, `pose`, `boca`, `mirar`, `altura`, `semilla`, `voltear`. Las piezas compartidas (ojo, ceja, boca, brazo) están en `partes.tsx`; la tabla de expresiones en `util.ts`.
- Animación **limitada**: parpadeo, respiración, cola, flotar y antena son automáticos; boca por formas Rhubarb (A–H, X); poses y expresiones se cambian por escena. Nada de animación cuadro a cuadro.
- Para agregar una expresión o pose: añadirla al tipo en `tipos.ts`, a `EXPR` en `util.ts` (y a `OjoPantalla` en `Bit.tsx`) y a la tabla `POSES_*` de cada personaje. Revisar en las composiciones `HojaExpresiones`, `HojaBocas` y `PruebaPersonajes`.

## Reglas

- **Todo original**: nada de personajes, música, logos o arte de terceros con derechos. Música y efectos solo de fuentes libres de derechos, anotando la fuente.
- Los guiones deben aportar algo propio (datos, humor, giro). YouTube penaliza contenido repetitivo producido en masa.
- Datos científicos o históricos en los guiones: verificarlos; si es especulación, que el guion lo diga.
- Claves de API (ElevenLabs, etc.) solo en `.env`, nunca en el código ni en git.
- Componentes en TypeScript; seguir las skills de Remotion instaladas en `.claude/skills/` (empezar por `remotion-best-practices`).
- Animaciones siempre con `useCurrentFrame()` / `interpolate()` / `spring()` — nunca CSS animations ni `setTimeout` (no se renderizan bien).

## Comandos

```bash
npm run dev                                   # Remotion Studio (vista previa)
npx remotion render <id> out/<archivo>.mp4    # render de una composición
npm run lint                                  # eslint + tsc
```

## Decisiones pendientes

- [ ] Nombre del canal y estilo visual (paleta, tipografía).
- [x] Personajes principales: Tito, Bit y Michi (versión 1, a validar en el piloto).
- [x] Proveedor de voz: **ElevenLabs** (`eleven_multilingual_v2`). Voces: Tito = Will, Bit = Daniel (+ filtro robótico), Michi = Laura — IDs y ajustes en `scripts/voces.json`. Para cambiar una: `npm run voces -- probar <personaje>`, escuchar en `PruebaVoces`, `npm run voces -- elegir`.
- [x] Instalar Rhubarb Lip Sync en `herramientas/` (v1.14.0, reconocedor `phonetic` porque el otro solo entiende inglés).
- [ ] Primer episodio piloto.

## Modelo recomendado

- **Opus**: diseño del sistema de personajes, guiones, decisiones de estructura, errores difíciles.
- **Sonnet**: producción del día a día (armar escenas, ajustes, renders).
