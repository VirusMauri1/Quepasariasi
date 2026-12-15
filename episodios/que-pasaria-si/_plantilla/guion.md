---
id: qps-000-slug          # lo pone `npm run episodio -- nuevo qps <slug>`
tipo: que-pasaria-si
titulo: "¿Qué pasaría si...?"
---

<!--
═══ "¿QUÉ PASARÍA SI?" ═══  Vertical 1080×1920 · 45 a 90 s · SIN votación al final.

DURACIÓN = palabras. Todo el diálogo junto debe sumar 80–160 palabras
  (≈ 45 s con 80 palabras, ≈ 65 s con 115, ≈ 90 s con 160; incluye pausas, acción y transiciones).
  Velocidad medida de las voces: Tito 2.4, Bit 2.0 (más lento), Michi 2.6 palabras/s.
  Una línea = máx. ~25 palabras (si es más larga, pártela en dos).
  `npm run episodio -- revisar <id>` calcula la duración exacta.

ESTRUCTURA (cada "# Escena: id" se vuelve una escena del video, con ese id):
  gancho          0–5 s    ≤ 15 palabras. La pregunta en pantalla DESDE EL FRAME 0 + algo visual fuerte.
  planteamiento   6–12 s   Bit pone la base con UN dato concreto (número grande = TarjetaDato o gráfica).
  consecuencia-1  8–14 s   Cada consecuencia más grande o absurda que la anterior.
  consecuencia-2  8–14 s   Cada una con algo que SE VEA (efecto, gráfica, personaje sufriendo).
  (consecuencia-3)         Opcional, para videos más largos.
  giro            8–12 s   La consecuencia más loca o inesperada. Clímax visual.
  remate          5–9 s    Chiste final + CIERRE (frase grande + "comenta otro qué pasaría si").
  Ninguna escena de más de ~15 s: si se alarga, pártela o mete cambios de plano.

CONVENCIONES (todo lo visual se decide aquí, no al animar):
  PERSONAJE (expresion, pose): texto     → una línea = un audio de voz. Personajes: TITO, BIT, MICHI
                                           y secundarios: CHELA, VALE, LU, SOFI, KEVIN, TOÑO, BIGOTES (máx. 1–2 por video)
  [acción]                               → lo que pasa sin diálogo (entrar, salir, caminar, saltar, caer, volar,
                                           flotar, temblar, aparecer, desaparecer, rebotar, congelarse…)
  PLANO: general | conjunto | medio de X | primer plano de X | detalle de X
  CAMARA: zoom rápido a X, paneo a la derecha, subir siguiendo a X, corte a…, girar
  EFECTO: explosión, polvo, estrellas de mareo, signo !/?, onomatopeya "¡BOOM!", líneas de acción, destello,
          nieve, confeti, chispas, burbujas, sacudida
  SFX: boom, whoosh, pop, boing, golpe, congelar, glitch, ding, barrido, mareo, tension, voto
  TEXTO: GANCHO "…" | DATO "33 %" "de las mareas de hoy"
  BIT-PANTALLA: lo que muestra la pantalla de Bit (gráfica de barras, texto de terminal)
  TRANSICION: barrido | glitch | iris | empujon | deslizar | cortina | fundido   (va al final de la escena)
  CIERRE: "FRASE FINAL"                  → tarjeta final (solo en la última escena)
Expresiones: neutral, feliz, sorprendido, molesto, asustado, picaro
Poses: normal, senalar, panico, pensar
Fondos base: cuarto, ciudad, laboratorio, espacio, playa.
  ¿Hace falta otro lugar? Escribe "Fondo: NUEVO — descripción" y se crea uno para este video (se queda en la biblioteca).
Ritmo: algo cambia en pantalla cada 2–3 s. Al menos la mitad del video muestra lo que pasa, no solo a quien habla.
Personajes: Tito (curioso, impulsivo, hace las preguntas), Bit (robot, datos, sarcasmo seco),
            Michi (gato, víctima de las consecuencias, dramático).
-->

# Idea

Una o dos frases: la pregunta y el giro gracioso o sorprendente.

# Datos que hay que verificar

- Dato 1 (fuente)
- Dato 2 (fuente)

# Escena: gancho

Fondo: cuarto
En escena: Tito (izquierda), Michi (derecha)

TEXTO: GANCHO "LA LUNA DESAPARECIERA?"
PLANO: primer plano de Tito
[Tito da un salto]
SFX: pop
TITO (picaro, senalar): ¿Y si mañana la Luna simplemente… desapareciera?
PLANO: primer plano de Michi
MICHI (molesto, normal): Ay no. Ya empezó.

TRANSICION: barrido

# Escena: planteamiento

Fondo: laboratorio
En escena: Bit (centro)

BIT (neutral, normal): Calculando. La Luna pesa setenta y tres trillones de millones de toneladas.
TEXTO: DATO "73 000 000 000 000 000 000" "toneladas pesa la Luna"
CAMARA: acercarse a plano medio de Bit
[Tito entra corriendo, en pánico]
TITO (sorprendido, panico): ¡Entonces alguien se la robó!
EFECTO: líneas de acción

TRANSICION: glitch

# Escena: consecuencia-1

Fondo: playa
En escena: Michi

BIT (neutral, normal): Primera consecuencia: las mareas bajarían a un tercio.
BIT-PANTALLA: gráfica "HOY 100 %" vs "SIN LUNA 33 %"
MICHI (molesto, normal): ¿Y los surfistas qué? ¿Surfean charcos?
EFECTO: onomatopeya "¿¡CHARCOS!?"

TRANSICION: deslizar

# Escena: consecuencia-2

...

# Escena: giro

...

# Escena: remate

Fondo: cuarto
En escena: Tito, Michi

TITO (feliz, senalar): Bueno, ya decidí. La Luna se queda.
MICHI (picaro, normal): Como si fuera tuya.
CIERRE: "LA LUNA SE QUEDA"

# Publicación

Título:
Descripción:
Hashtags:
