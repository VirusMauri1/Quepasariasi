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

## Uso en código

```tsx
import { Tito, Bit, Michi } from "../personajes";

<Tito expresion="sorprendido" pose="senalar" boca="D" mirar={1} altura={700} />
<Bit expresion="picaro" pose="pensar" boca="X" semilla={2} />
<Michi expresion="asustado" pose="panico" voltear />
```

| Prop | Valores |
|---|---|
| `expresion` | `neutral`, `feliz`, `sorprendido`, `molesto`, `asustado`, `picaro` |
| `pose` | `normal`, `senalar`, `panico`, `pensar` |
| `boca` | Formas Rhubarb `A`–`H` mientras habla, `X` en reposo (la boca de reposo cambia según la expresión) |
| `mirar` | `-1` (izquierda) a `1` (derecha) |
| `altura` | alto en px (el ancho es 2/3) |
| `semilla` | número distinto por personaje para que no parpadeen al mismo tiempo |
| `voltear` | espejo horizontal |

Automático: parpadeo, respiración, cola de Michi, flotar y propulsor de Bit, luz de la antena.

Vistas de prueba en Remotion Studio: `PruebaPersonajes`, `HojaExpresiones`, `HojaBocas`.

## Pendiente
- Transiciones suaves entre poses (interpolar brazos).
- Más poses: saludar, cruzar brazos, caminar.
