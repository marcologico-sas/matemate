# 01 · Pedagogía y currículo

> Fuente de verdad del contenido: `plan/referencia/curriculo.js` (unidades, tarjetas y niveles)
> y `plan/referencia/generadores.js` (cómo se crean los ejercicios). Este documento explica
> **por qué** están así y **cómo** debe comportarse la app con el niño.

## 1. Para quién es

- Un niño de **10 años, en extra-edad**, que se está reincorporando al colegio.
- Supuestos de diseño (si alguno no se cumple, ajustar en `ajustes`):
  - Puede tener **vacíos de 1.° y 2.°** (valor posicional, sumas con llevada, tablas). Por eso existe el bloque **Calentamiento**, que se puede saltar rápido con un reto.
  - Puede **leer despacio**. Por eso: frases cortas, todo con botón 🔊 y opción de lectura automática.
  - Su **autoestima escolar puede estar golpeada**. Por eso: nunca hay castigo, cronómetro, vidas ni "¡Incorrecto!". El error se trata como información.
  - Tiene 10 años, no 7: **no infantilizar**. Temas de su edad (fútbol, plata, tienda, álbum), tono de entrenador, nada de "¡bebé lindo!".
  - Usa **celular o computador**, probablemente sin un adulto al lado todo el tiempo.

## 2. Principios didácticos (cada pantalla debe cumplirlos)

| # | Principio | Cómo se ve en la app |
|---|---|---|
| P1 | **Concreto → dibujo → símbolo** | Cada unidad abre con tarjetas que muestran objetos (⚽, 🍬, bloques de base 10) antes de la operación. Cada paso puede mostrar una pista dibujada. |
| P2 | **Un paso a la vez, con aprobación** | El reproductor no avanza hasta que el paso actual está bien. Cada paso es una mini-acción: una cuenta pequeña, una casilla, una decisión. |
| P3 | **El error es información** | Diagnóstico específico: *qué pasó* + *qué mini-operación hacer*. Máximo 3 intentos; al tercero se muestra y se explica, y se sigue. |
| P4 | **Andamiaje que se retira** | Modo **detallado** (con mini-operaciones) → modo **rápido** (escribe directo en la cuadrícula) → **reto** (solo el resultado). |
| P5 | **Rápido para lo que ya sabe** | Cualquier unidad bloqueada se puede abrir con un **reto de 3 ejercicios sin errores**. El calentamiento completo se puede saltar desde la bienvenida. |
| P6 | **Matemática de la vida real** | El módulo Entrenar usa mandados, vueltas, álbum, compartir, fútbol y Mundiales, siempre con dibujo de lo que se cuenta. |
| P7 | **Igual que en el cuaderno** | Las operaciones verticales se ven como en papel cuadriculado colombiano: llevadas arriba, préstamos tachando, división en galera con el divisor a la derecha. |
| P8 | **Oír además de leer** | Todo texto del asistente y de los problemas se puede escuchar (voz del navegador, español). |

## 3. El asistente ("Profe Búho" 🦉)

- Habla en **segunda persona, "tú"**, frases de **máximo ~20 palabras**, una idea por frase.
- **Lenguaje neutro de género** en todo mensaje ("¡Lo lograste!", "¡Excelente!"; nunca "¡Eres un campeón!"/"¡Bien, campeona!").
- Vocabulario colombiano: *plata, vueltas, tienda, mandado, láminas, álbum, cancha, pesos*.
- Nunca dice "incorrecto", "mal" ni "error". Usa: *"Casi. Vamos a revisarlo juntos."*, *"Todavía no, pero vas muy bien."*
- Felicita con palabras **de vez en cuando** (más o menos cada tercera casilla acertada, o al cerrar una columna), no en cada tecla: si felicita todo, la felicitación pierde valor. En los demás aciertos basta un ✓ verde animado.

### Política de intentos (implementada en `diagnostico.js`, la aplica el reproductor)

| Intento fallido | Qué hace la app |
|---|---|
| 1.° | Mensaje corto y específico: qué pasó y qué mini-operación hacer. Se borra lo escrito (con una pequeña sacudida) y se vuelve a intentar. |
| 2.° | Explicación más detallada **+ pista visual** (puntos para contar, cosas tachadas, arreglo de la tabla, tabla del divisor, bloques). |
| 3.° | "Te muestro…": se escribe la respuesta en color de *ayuda* (naranja), se explica por qué, botón **Seguir**. El paso cuenta como *ayudado*. |

Ejemplos reales que produce el motor (no inventar otros: usar `MM.diagnostico.diagnosticar`):

- Suma, olvidó la llevada: *"Sumaste bien las cifras, pero te faltó el 1 que llevabas arriba. Haz 12 + 1."*
- División, cociente muy grande: *"Te pasaste: 9 × 3 = 27, y solo tienes 24. Prueba con un número más pequeño."*
- División, cociente muy pequeño: *"Todavía cabe más: 6 × 3 = 18 y sobran 6. Con eso alcanza para otro 3."*
- Multiplicación, sumó en vez de multiplicar: *"Sumaste 6 + 4. Aquí multiplicamos: son 6 grupos de 4."* + arreglo de puntos.
- Resta, sumó: *"¡Ojo! Sumaste. Aquí restamos: al 13 le quitamos 8."*
- Fracciones, sumó denominadores: *"¡Ojo! Los denominadores no se suman. El de abajo dice el tamaño de los pedazos…"*
- Potencias, confundió 2^3 con 2 × 3: *"Ese es el error más común. El 3 pequeño no multiplica: dice cuántas veces se escribe el 2…"*

## 4. Los tres modos de ayuda y la progresión dentro de un nivel

| Modo | Qué ve el niño | Cuándo |
|---|---|---|
| 🐢 **Detallado** | Todos los pasos, incluidas las mini-operaciones (`7 + 5 = ▢`) antes de escribir en la cuadrícula. | Primeros ejercicios de cada nivel. |
| 🐇 **Rápido** | Se omiten los pasos con `omitible: true`; el texto de las casillas usa `textoRapido` ("Suma 7 + 5 y escribe el resultado abajo"). | Cuando ya mostró que entiende. |
| 🏆 **Reto** | Solo los números dados y la fila del resultado (`MM.motor.reto`). Si falla, se repite **la misma operación** en modo detallado. | Último ejercicio del nivel y retos de unidad. Solo operaciones verticales. |

**Cada nivel = 4 ejercicios** (constante `EJERCICIOS_POR_NIVEL = 4`):

1. Ejercicio 1 → detallado
2. Ejercicio 2 → detallado si el 1 tuvo 2+ errores; si no, rápido
3. Ejercicio 3 → rápido (vuelve a detallado si el anterior tuvo 2+ errores)
4. Ejercicio 4 → reto (verticales) / rápido (cadenas)

Excepciones:
- Niveles con `modoInicial: 'rapido'` (operaciones largas de un algoritmo ya aprendido, p. ej. 4 × 3 cifras) empiezan en rápido.
- Ajustes → "Siempre paso a paso" fuerza detallado.
- El botón **🐢/🐇** del reproductor cambia de modo en cualquier momento (afecta los pasos siguientes).

## 5. Ruta de aprendizaje (resumen de `curriculo.js`)

Bloques: **Calentamiento** (repaso 1.°–2.°) → **Tercero** → **Cuarto** → **Quinto**.
25 unidades, 86 niveles, ~344 ejercicios guiados (más los aleatorios que se repitan).

| Unidad | Título | DBA | Niveles (motor) |
|---|---|---|---|
| u00 🧱 | Decenas y unidades | Repaso | cifra en lugar · descomponer · comparar (2 cifras) |
| u01 🌱 | Sumas y restas sin llevar | Repaso | mental +/− hasta 20 · suma vertical · resta vertical |
| u02 🔢 | Contar de 2, 5 y 10 | Repaso | series · tablas 2, 5, 10 |
| u03 🏟️ | Números hasta 9.999 | 3.° DBA 1-3 | valor · descomponer · leer · escribir · comparar · redondear |
| u04 ➕ | Sumar llevando | 3.° DBA 1-2 | 2, 3, 4 cifras · tres sumandos |
| u05 ➖ | Restar prestando | 3.° DBA 1-2 | 2, 3, 4 cifras · **con ceros (vueltas)** |
| u06 ✖️ | Tablas de multiplicar | 3.° DBA 1-2 | tablas 2-5 · 6-9 · mezcladas (con arreglos) |
| u07 🧮 | Multiplicar por una cifra | 3.° DBA 2 | sin llevar · llevando · 3 cifras |
| u08 ➗ | Dividir: repartir | 3.° DBA 1-2 | repartir mental · galera exacta · con residuo |
| u09 🍕 | Fracciones: partes de un todo | EBC 1.°-3.° | fracción pintada · mitad y cuarta parte |
| u10 🏙️ | Números hasta 999.999 | 4.° DBA 2 | valor · leer · escribir · comparar · redondear a miles |
| u11 💰 | Sumas y restas grandes | 4.° DBA 2 | 5 cifras · 3 sumandos · resta · resta con muchos ceros |
| u12 ✖️ | Multiplicar por dos cifras | 4.° DBA 2 | 2×2 · 3×2 |
| u13 ➗ | Dividir números grandes | 4.° DBA 2 | 3 cifras exacta · con residuo · 0 en el cociente · 4 cifras |
| u14 🔁 | Múltiplos | apoyo 4.° DBA 1,3 | ¿está en la tabla? · múltiplo común |
| u15 🍫 | Fracciones | 4.° DBA 1, 3 | figura · de una cantidad · equivalentes · simplificar · comparar · sumar/restar igual den. |
| u16 📏 | Decimales | 4.° DBA 2, 3 | décimas · centésimas · sumar · restar |
| u17 🔮 | Patrones y secuencias | 4.° DBA 8 | suben · bajan · multiplican |
| u18 🌎 | Millones | 5.° DBA 1 | leer · escribir · comparar · redondear |
| u19 🧮 | Multiplicar por tres cifras | 5.° DBA 2 | 3×3 · 4×3 |
| u20 ➗ | Dividir entre dos cifras | 5.° DBA 2 | 3 cifras exacta · 3 cifras · 4 cifras |
| u21 🍕 | Operaciones con fracciones | 5.° DBA 1, 3 | sumar/restar distinto den. · comparar · multiplicar · de una cantidad |
| u22 📐 | Multiplicar decimales | 4.°/5.° DBA 2 | una y dos cifras decimales |
| u23 ⚡ | Potencias | 5.° DBA 1, 2 | cuadrados · cubos · potencias grandes |
| u24 📊 | El promedio | 5.° DBA 11 | 3, 4 y 5 datos |

### Correspondencia con los DBA (Matemáticas, V2, MEN 2016)

- **4.° DBA 1, 2, 3** y **5.° DBA 1, 2, 3** se verificaron contra el texto citado por Gómez y Velasco (Uniandes, 2016).
- **3.° DBA 1, 2, 3**, **4.° DBA 8** y **5.° DBA 11** se tomaron del documento oficial de memoria: **⚠ pendiente humano** confirmar la redacción exacta contra el PDF del MEN antes de mostrarla en la app. En la app, por ahora, solo se muestra la etiqueta corta ("3.° DBA 1"), no el enunciado.
- Las fracciones en 3.° se apoyan en los Estándares Básicos de Competencia (1.° a 3.°) y preparan 4.° DBA 1.
- **Fuera de alcance** (no son operaciones aritméticas): geometría, medición, estadística salvo la media, probabilidad.

### Reglas de desbloqueo

1. La primera unidad no completada de la ruta está **disponible**; las siguientes, **bloqueadas** 🔒.
2. Una unidad se **completa** cuando todos sus niveles tienen al menos 1 estrella.
3. Toda unidad bloqueada muestra **"🔑 Reto para saltar"**: 3 ejercicios del **último nivel** de esa unidad (en modo reto si son verticales). Si los 3 salen **sin errores**, la unidad y todas las anteriores quedan *saltadas* (cuentan como completadas, sin láminas).
4. En la bienvenida: **"Empezar desde el principio"** (recomendado) o **"Ya sé lo básico"** (marca el Calentamiento como saltado).
5. Dentro de una unidad disponible, los niveles se pueden hacer en cualquier orden (se recomienda el orden).

## 6. Recompensas (motivación sin castigo)

- **Estrellas por ejercicio**: ⭐⭐⭐ sin errores · ⭐⭐ con 1-2 errores y sin respuestas reveladas · ⭐ terminado con ayuda.
- **Estrellas del nivel**: la mejor marca de sus ejercicios, promediada y redondeada.
- **Láminas del álbum** (40 jugadores animales de `datos.js`): +1 al completar cada nivel por primera vez, +2 al completar una unidad, +1 cada 5 problemas de Entrenar resueltos. Cuando se llena el álbum, se vuelve a empezar con "edición dorada" (borde dorado).
- Nunca se pierden estrellas ni láminas.

## 7. Lo que ve el tutor (pantalla Progreso)

Para el acudiente o docente que acompaña: por unidad, estrellas y ejercicios hechos; por habilidad (`suma`, `resta`, `multiplicacion`, `division`, `fracciones`, `numeros`, `problemas`) el porcentaje de pasos acertados al primer intento; y las **5 clases de error más frecuentes** (`ayuda.clase` de los pasos fallados, traducidas a lenguaje claro: "olvida sumar lo que lleva", "se pasa al estimar el cociente"…). Esto permite al adulto saber qué reforzar en papel.
