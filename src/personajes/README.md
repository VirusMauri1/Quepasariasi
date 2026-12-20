# Elenco

Tono general: **juvenil y con humor**. Diálogos rápidos, reacciones exageradas, nada infantil.

## Tito — el curioso
- **Rol**: abre cada video con la pregunta "¿Qué pasaría si...?". Es quien propone las ideas absurdas.
- **Personalidad**: adolescente (15–16), impulsivo, entusiasta, cero filtro. Se emociona con lo catastrófico.
- **Muletillas**: "Ok, pero… ¿y si…?", "Eso suena a un plan perfecto.", "No pasa nada… ¿verdad?"
- **Voz**: adolescente, energética, habla rápido.
- **Voz ElevenLabs**: Will (`bIHbv24MWmeRgasZH58o`). Ajustes en `scripts/voces.json`.
- **Paleta**: sudadera naranja `#F28C38`, jeans `#33456B`, pelo café `#4A2E1F`.

## Bit — el robot que explica
- **Rol**: explica la ciencia detrás de cada escenario, con datos.
- **Personalidad**: sabelotodo, sarcástico y seco. Su cara por defecto dice "no me impresiona". Se queja de las ideas de Tito, pero igual las explica (y en el fondo le encantan).
- **Muletillas**: "Técnicamente…", "Calculando… sí, es tan mala idea como suena.", "Dato curioso:"
- **Voz**: tranquila, monótona, con un filtro robótico leve.
- **Voz ElevenLabs**: Daniel (`onwK4e9ZLuTAKqWW03F9`) + filtro robótico leve de ffmpeg. Ajustes en `scripts/voces.json`.
- **Extra**: la pantalla de su cara y la de su pecho pueden mostrar gráficas, íconos o mapas en las escenas.
- **Paleta**: carcasa turquesa `#3FB8AF`, luz cian `#7CF5FF`, pantalla `#16212E`.

## Michi — el gato caótico
- **Rol**: vive las consecuencias de cada escenario (sale volando, se congela, flota…). En los videos interactivos, **Michi es quien toma la decisión** que vota el público: "¿Qué hace Michi ahora? A, B o C".
- **Personalidad**: dramático, caótico, se cree el protagonista. Habla poco: frases cortas y exageradas.
- **Muletillas**: "¡¿POR QUÉ SIEMPRE YO?!", "Exijo hablar con el gerente del universo."
- **Voz**: aguda, exagerada, teatral.
- **Voz ElevenLabs**: Laura (`FGY2WhTYpPnrIDTdsKH5`). Ajustes en `scripts/voces.json`.
- **Paleta**: pelaje lila `#9B8AC4`, panza `#EDE6F8`, bandana roja `#E94B4B`.

## Secundarios

Aparecen de apoyo: **uno o dos por video como máximo**, sin robarle protagonismo a Tito, Bit y Michi. En guiones se escriben en mayúsculas (`CHELA`, `VALE`, `LU`, `SOFI`, `KEVIN`, `TOÑO`, `BIGOTES`); en código y en `lineas.json` van en minúsculas y sin ñ (`chela`, `vale`, `lu`, `sofi`, `kevin`, `tono`, `bigotes`).

### Abuela Chela — la abuela de Tito
- **Para qué sirve**: el contraste generacional ("en mis tiempos…"): ideal para escenarios sin internet, sin luz o sin tecnología, porque ella ya vivió así y está feliz. En historias, mentora secreta con un pasado misterioso (¿piloto?, ¿espía?) y un ático lleno de cosas raras.
- **Personalidad**: tierna, ofrece comida en plena catástrofe, pero se pone ruda con el bastón.
- **Muletillas**: "¿Ya comiste, mijo?", "En mis tiempos…"
- **Detalle**: en la pose `panico` levanta el bastón como arma.
- **Paleta**: vestido menta `#7FC8A9`, chal morado `#9A63B8`, lentes rojos `#D9534F`, pelo canoso con chongo.

### Vale — la inventora del barrio
- **Para qué sirve**: arranca los desastres (máquina del tiempo, portal, rayo encogedor) y es la excusa perfecta para el "¿qué pasaría si…?". Rival intelectual de Bit: lo corrige y él lo odia.
- **Personalidad**: segura, rápida, optimista con sus inventos aunque exploten.
- **Muletillas**: "Técnicamente funciona.", "¡Pásame la cinta!"
- **Paleta**: overol azul `#4D6FD6`, playera amarilla `#FFD166`, gafas de soldar naranjas, pelo rizado.

### Lu — la que graba todo
- **Para qué sirve**: la voz de internet y de la opinión pública; en las historias es el puente con el público ("¡el chat decidió!"). Siempre tiene el celular en la mano izquierda (grabando).
- **Personalidad**: hiperentusiasta, todo es contenido.
- **Muletillas**: "¡Esto va directo a mis historias!", "No van a creer esto."
- **Paleta**: sudadera rosa `#FF8FBF`, pelo morado oscuro con mecha rosa, celular morado.

### Sofi — la deportista intensa
- **Para qué sirve**: escenarios físicos (sin gravedad, gravedad doble, más oxígeno, correr en la Luna): ella prueba los límites con el cuerpo. Valiente donde Tito es impulsivo y Michi es cobarde.
- **Personalidad**: competitiva, todo es reto. Pose normal: manos en la cintura.
- **Muletillas**: "¿A ver quién llega primero?", "Eso es entrenamiento gratis."
- **Paleta**: chamarra verde `#2EBD6B`, banda roja `#F25C54`, coleta pelirroja, silbato.

### Kevin — "lo vi en un video"
- **Para qué sirve**: dice el mito y Bit lo desmiente con el dato real. Es lo que hace que un "¿Qué pasaría si?" aporte algo.
- **Personalidad**: buena onda, crédulo, seguro de cosas falsas.
- **Muletillas**: "Bro, lo vi en un video.", "Es ciencia."
- **Paleta**: gorra amarilla de lado, playera verde lima con alien, audífonos al cuello.

### Don Toño — el de la tiendita
- **Para qué sirve**: consigue cualquier objeto que necesite una historia ("¿Un traje espacial? Me queda uno en talla M") y sabe todos los chismes. Bueno para escenarios de dinero y economía.
- **Personalidad**: bonachón, comerciante, chismoso.
- **Muletillas**: "Me queda uno.", "Y te cuento un chisme de gratis."
- **Paleta**: camisa a cuadros roja, mandil azul `#2F4B7C`, bigotazo, lápiz en la oreja.

### Bigotes — el gato callejero
- **Para qué sirve**: rival de Michi y villano recurrente de las historias.
- **Personalidad**: rudo, cree que el barrio es suyo; en el fondo, más miedoso de lo que aparenta.
- **Muletillas**: "Este barrio es mío.", "Mira nada más…"
- **Detalle**: párpados caídos, oreja mordida, cicatriz, curita, collar de picos y cola quebrada.
- **Paleta**: gris atigrado `#7D7B88`.

Voces: todavía sin elegir (`scripts/voces.json` tiene la línea de prueba y los filtros de búsqueda de cada uno). Flujo: `npm run voces -- buscar <personaje>` → `agregar` → añadir a `candidatos` → `probar` → escuchar en `PruebaVoces` → `elegir`.

## Uso en código

```tsx
import { Tito, Bit, Michi, Chela, ELENCO } from "../personajes";

<Tito expresion="sorprendido" pose="senalar" boca="D" mirar={1} altura={700} />
<Bit expresion="picaro" pose="pensar" boca="X" semilla={2} />
<Michi expresion="asustado" pose="panico" voltear />
<Chela pose="panico" />  // todos aceptan las mismas props

// En escenas, mejor con <Actor personaje="chela" x={...} altura={ELENCO.chela.altura} />
```

| Prop | Valores |
|---|---|
| `expresion` | `neutral`, `feliz`, `sorprendido`, `molesto`, `asustado`, `picaro`, `dormido` |
| `pose` | `normal`, `senalar`, `panico`, `pensar` |
| `boca` | Formas Rhubarb `A`–`H` mientras habla, `X` en reposo (la boca de reposo cambia según la expresión) |
| `mirar` | `-1` (izquierda) a `1` (derecha) |
| `altura` | alto en px (el ancho es 2/3) |
| `semilla` | número distinto por personaje para que no parpadeen al mismo tiempo |
| `voltear` | espejo horizontal |

Automático: parpadeo, respiración, cola de Michi y de Bigotes, coleta de Sofi, flotar y propulsor de Bit, luz de la antena, luz REC del celular de Lu.

El registro de todo el elenco (nombre, componente, estatura sugerida en escena, rol) está en `elenco.ts`. Estaturas en escena: Tito 580, Bit 560, Michi 470, Chela 480, Vale 560, Lu 565, Sofi 600, Kevin 590, Don Toño 560, Bigotes 480.
Para agregar un personaje: su componente (copiar uno de los secundarios, usan `base.tsx`), una entrada en `elenco.ts`, su velocidad de voz en `src/componentes/episodio/reglas.json` y su entrada en `scripts/voces.json`.

Vistas de prueba en Remotion Studio: `PruebaPersonajes`, `HojaExpresiones`, `HojaBocas`, `HojaElenco` (todos en fila a su estatura), `HojaExpresionesSecundarios`, `HojaPosesSecundarios`.

## Pendiente
- Transiciones suaves entre poses (interpolar brazos).
- Más poses: saludar, cruzar brazos, caminar.

## Paloma (qps-006)

Personaje "de mundo" en `Paloma.tsx`: se dibuja dentro de `<Capa><Dibujo>` como los objetos (no es un `<Actor>`), así caben cientos en pantalla. Perfil mirando a la derecha, patas en `(x, y)`, ~300 de alto con `escala` 1 (junto a humanos, `escala` 0.6).

- `variante`: `tito` (copete café y alas naranjas de su sudadera), `comun` (gris; `semilla` cambia el tono), `novia` (blanca con moño y pestañas).
- `alas`: `plegadas` · `aleteo` · `abiertas`. `pecho` 0–1 infla el buche, `picar` 0–1 baja la cabeza, `paso` = fase de caminata, `elevacion` = altura de vuelo (la sombra se queda en el piso), `lagrima`.
- Usa las mismas `expresion` que el elenco; el pico se abre con `boca` (Tito-paloma: `g.boca("tito")`). No está en `ELENCO` porque no tiene voz propia.
