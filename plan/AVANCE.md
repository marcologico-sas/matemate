# Avance de la implementación

> La sesión de código actualiza este archivo al cerrar cada fase (`plan/06`).
> Formato: `- [x] F2 · 2026-11-05 · notas cortas (qué quedó, qué falta, decisiones)`

## Planeación

- [x] P · 2026-11-04 · Plan completo (`plan/01`–`06`) y kit de referencia verificado (`plan/referencia/`, `node plan/referencia/prueba.js` en verde: 25 unidades, 86 niveles, 39 plantillas de problemas).

## Implementación

- [x] F0 · 2026-11-04 · Estructura, kit copiado sin cambios, pruebas en verde, index.html con todas las etiquetas, vista previa sin errores de consola.
- [x] F1 · 2026-11-04 · Estilos base, estado (API completa de 03 §6), rutas, voz, bienvenida, inicio, ajustes básicos. Verificado en 375 px y 1280 px sin errores de consola. Pendiente: ajustes completos (F6).
- [x] F2 · 2026-11-04 · Cuadrícula, teclado (físico y en pantalla), reproductor vertical con 3 intentos y revelado, modo rápido y reto, demo. Verificados en navegador: suma 347+285=632, resta 503−178=325, 345×12=4140, 7452÷23=324 (cociente), 12,5+3,75=16,25; reto con error vuelve a paso a paso. Cadenas: "Pronto" hasta F3.
- [x] F3 · 2026-11-04 · Catálogo de visuales completo (objetos, puntos, quitar, comparar, arreglo, tabla, bloques, tablaPosicional, recta, serie, fracción, fracciones, grupos, reparto, personas, potencia, listas, barras, producto, dinero, álbum, tablaDatos, operación). Cadenas en el reproductor con enunciado, dibujo y pizarra; las 7 cadenas de ejemplo terminan. Galería #/demo/visuales sin desbordes a 375 px.
- [x] F4 · 2026-11-04 · Mapa por bloques, unidades con tarjetas, lecciones de 4 ejercicios (modos según plan/04 §5), estrellas, láminas, unidad completada y reto para saltar. Verificado en navegador: u00n1–u00n3 (unidad completada, u01 disponible, láminas), reto u05 (u00–u05 saltadas, u06 disponible). Pendiente: revisión visual de la pantalla de fin en F7.
- [x] F5 · 2026-11-04 · Temas (con tarjetas bloqueadas y Mezcla), problemas en 5 momentos con reproductor, cuatro operaciones y 3 opciones de respuesta, "Arma las vueltas" con pista y menor cantidad de piezas, lámina cada 5 problemas. Verificado: problema con una operación completo; vueltas exactas y mínimas; sin scroll horizontal a 375 px. Pendiente de revisión humana: textos de los problemas.
- [x] F6 · 2026-11-04 · Mi cuaderno (validaciones amables y motor en try/catch), álbum de 40 casillas, progreso del tutor, ajustes completos (exportar, importar, borrar con dos confirmaciones, modo tutor con confirmación, perfil). Verificado: 5 rechazos y operaciones de cuaderno, álbum a 375 px sin desbordes.
- [x] F7 · 2026-11-04 · Revisión y README listos; publicación PENDIENTE (requiere autorización: crear repo, push y Pages). Sin desbordes horizontales a 375 px en las 12 rutas; colores auxiliares movidos a base.css; sin console.log, alert/confirm ni innerHTML fuera de textoRico.

- [x] D1 · 2026-11-30 · Mundo dinosaurio: guía Rex 🦖, avatares, dinoálbum de 40 láminas por era con fichas y tamaño comparado (`contenido/dinos.js`, visual `tamanos`), rango por estrellas, dato curioso diario, ruta por eras, lecciones con ejemplos dino. Problemas: tienda, plata, fútbol y Mundial intactos; álbum y compartir pasan a dinosaurios; 27 plantillas nuevas en 5 temas (`contenido/problemas-dino.js`). Pruebas en verde (66 plantillas, 11 temas) y verificado a 375 y 1280 px sin errores de consola. Caché ?v=3 (corrige la ficha del álbum en pantalla ancha).
- [x] D2 · 2026-12-05 · Versión sin conexión en un solo archivo (`matemate-offline.html`, generada con `node herramientas/empaquetar.js`). El router usa una ruta en memoria cuando la página se abre como `data:` (el navegador no deja cambiar el hash). Arreglado el aviso de «no se guarda», que ocupaba toda la pantalla. Caché ?v=4. Probado como `data:` a 375 px con clics reales; la original sigue con rutas por hash.
- [x] D3 · 2026-12-05 · App instalable: `manifest.webmanifest`, íconos en `iconos/`, `sw.js` (guarda lo que carga index.html; .html primero la red, lo demás primero lo guardado) y `js/nucleo/instalar.js`. Ajustes tiene «📲 Usar sin internet» con botón de instalar y descarga del archivo único. Probado: con el servidor apagado la app recarga y funciona. Caché ?v=5.

## Notas para la siguiente sesión

- Publicar: crear repo en GitHub, push y Pages (plan/03 §10), solo con autorización humana. Luego ?v=1 → ?v=2 si se vuelve a publicar.
- Tras cada cambio en la app, volver a correr `node herramientas/empaquetar.js` para que `matemate-offline.html` no quede atrás.
- Pendiente humano: revisar las medidas y edades aproximadas de `js/contenido/dinos.js` y los datos curiosos; probar el dinoálbum con el niño.
- Nota: `js/contenido/problemas.js`, `curriculo.js`, `generadores.js` y el texto de ánimo de `motor/diagnostico.js` ya difieren de `plan/referencia/` (solo textos y emojis, a pedido del humano).
- Pendiente humano: confirmar DBA 3.° 1-3, 4.° 8, 5.° 11 contra el PDF del MEN; elegir licencia; probar con el niño.
- Revisión que falta: recorrido completo en celular real con el dedo (solo se probó en la vista previa a 375 px); textos de problemas y de la lección con lenguaje neutro (revisión de estilo, no técnica).
- Opcionales P2 sin hacer: manifest e íconos, edición dorada del álbum (ya hay datos), modo oscuro, más plantillas de problemas.
- Decisiones tomadas en la sesión: el modo de cada ejercicio de problema usa "rápido" si alguna unidad que enseña esa operación está completada o saltada; el reto fallido corta la serie al primer ejercicio con error; Mi cuaderno no guarda estrellas, solo historial.
