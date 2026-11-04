# MateMate · Plan de desarrollo

**MateMate** es una aplicación web sencilla (un `index.html` que se publica en GitHub Pages) para que un niño de 10 años en extra-edad, que se está reincorporando al colegio, **aprenda y refuerce las operaciones aritméticas de los DBA de Matemáticas de 3.°, 4.° y 5.°**, desde el celular o el computador:

- **📚 Aprender**: una ruta gradual (repaso rápido → 3.° → 4.° → 5.°) donde cada operación se hace **paso a paso, como en el cuaderno** (sumas con llevadas, restas prestando y tachando, multiplicación con productos parciales, división en galera), y cada paso se aprueba antes de pasar al siguiente. Si se equivoca, un asistente paciente explica qué pasó y qué mini-operación hacer.
- **⚽ Entrenar**: problemas de la vida diaria —mandados a la tienda, pagar y recibir vueltas, llenar el álbum de láminas, compartir, goles, Copas del Mundo— siempre con el dibujo de lo que se cuenta.
- **🧮 Mi cuaderno**: escribir cualquier operación de la tarea y resolverla guiado.
- **📒 Mi álbum**: láminas que se ganan practicando (motivación sin castigo).

## Estado actual

| Parte | Estado |
|---|---|
| Plan pedagógico, de diseño, de arquitectura y por fases | ✅ Listo (`plan/01` … `plan/06`) |
| **Kit de referencia verificado** (`plan/referencia/`): motor paso a paso de las 4 operaciones con decimales, diagnóstico de errores, 21 tipos de ejercicios en cadena (fracciones, potencias, valor posicional…), currículo (25 unidades, 86 niveles), generadores de ejercicios, 39 plantillas de problemas, datos, modo reto | ✅ Listo y probado: `node plan/referencia/prueba.js` → **más de 2 millones de comprobaciones, todas bien** |
| Interfaz (pantallas, cuadrícula, teclado, visuales, voz, progreso) | ⬜ Por construir en una sesión con Claude Haiku 5.5 siguiendo `plan/06` |
| Publicación en GitHub Pages | ⬜ Al final de la sesión, con autorización humana |

La lógica difícil (y la que más errores tendría con un modelo económico) ya está escrita y probada. La sesión de código **copia** el kit y construye la interfaz encima, fase por fase.

## Decisiones clave

- **HTML + CSS + JavaScript puro**, sin frameworks, sin npm, sin compilación. Scripts clásicos que cuelgan de `globalThis.MM` → funciona con doble clic y en GitHub Pages, y el motor se prueba en Node.
- **Sin servidor ni cuentas**: el progreso vive en el navegador (`localStorage`), con exportar/importar.
- **Voz** del navegador en español para todo texto (el niño puede leer despacio).
- **Dibujos con emoji, CSS y SVG** en línea: cero imágenes que mantener.
- **Español de Colombia**: plata, vueltas, tienda, láminas, pesos ($2.000), coma decimal, galera latinoamericana.

## Documentos

| Documento | Contenido | Cuándo leerlo |
|---|---|---|
| [`plan/01-pedagogia-y-curriculo.md`](plan/01-pedagogia-y-curriculo.md) | Perfil del niño, principios, asistente, modos de ayuda, ruta y DBA, desbloqueo, recompensas | Antes de F4 |
| [`plan/02-experiencia-y-diseno.md`](plan/02-experiencia-y-diseno.md) | Reglas de UX, pantallas y bocetos, tokens de diseño, cuadrícula, catálogo de visuales, voz, teclado | F1–F3 |
| [`plan/03-arquitectura-y-datos.md`](plan/03-arquitectura-y-datos.md) | Estructura de archivos, contratos de datos, estado, rutas, reglas de código, publicación | F0–F1 y como referencia |
| [`plan/04-reproductor-y-asistente.md`](plan/04-reproductor-y-asistente.md) | El reproductor paso a paso: algoritmo exacto, modos, intentos, reto, lecciones | F2 y F4 |
| [`plan/05-entrenamiento-y-problemas.md`](plan/05-entrenamiento-y-problemas.md) | Los 5 momentos de un problema, actividad de vueltas, Mi cuaderno | F5–F6 |
| [`plan/06-fases-de-implementacion.md`](plan/06-fases-de-implementacion.md) | **Guion de la sesión**: fases F0–F7 con archivos, aceptación y commits | Siempre |
| [`plan/referencia/`](plan/referencia/LEEME.md) | Código verificado que se copia a `js/` | F0 |
| [`plan/AVANCE.md`](plan/AVANCE.md) | Bitácora de fases (la actualiza la sesión de código) | Siempre |
| [`plan/PROMPT_INICIO.md`](plan/PROMPT_INICIO.md) | Texto para iniciar la sesión con Haiku | Al empezar |
| [`CLAUDE.md`](CLAUDE.md) | Reglas para cualquier agente de código en este repo | Automático |

## Fases (resumen de `plan/06`)

| Fase | Resultado | Prioridad |
|---|---|---|
| F0 | Estructura, copia del kit, `index.html`, pruebas en verde | P0 |
| F1 | Estilos base, estado, rutas, voz, bienvenida, inicio, ajustes básicos | P0 |
| F2 | Cuadrícula + teclado + reproductor de operaciones verticales (demo) | P0 |
| F3 | Ejercicios en cadena + catálogo completo de visuales | P0 |
| F4 | Aprender: mapa, unidades, lecciones, estrellas, láminas, reto para saltar | P0 |
| F5 | Entrenar: problemas cotidianos en 5 momentos + "arma las vueltas" | P1 |
| F6 | Mi cuaderno, álbum, progreso del tutor, ajustes completos | P1 |
| F7 | Pulido, revisión con ojos de niño, README, publicación | P0 / P2 |

## Definición de terminado

1. `node pruebas/correr.js` en verde.
2. En un celular (375 px) y en un computador: se puede ir de la bienvenida a terminar un nivel, resolver un problema de vueltas y una operación de Mi cuaderno **solo con toques**, sin errores en consola y sin scroll horizontal.
3. Toda operación vertical se ve como en el cuaderno y cada paso exige aprobación; todo error produce una explicación específica y, al tercer intento, se muestra la respuesta y se sigue.
4. Todo problema y toda explicación tienen dibujo y se pueden escuchar.
5. El progreso sobrevive a recargar la página.
6. Publicada en `https://<usuario>.github.io/matemate/`.

## Pendientes humanos

- [ ] Confirmar contra el PDF oficial del MEN la redacción de **3.° DBA 1-3, 4.° DBA 8 y 5.° DBA 11** (ver `plan/01 §5`).
- [ ] Elegir nombre del repositorio y autorizar su creación y publicación en GitHub Pages.
- [ ] Probar 2–3 sesiones con el niño y anotar dónde se traba (ajustar textos y niveles).
