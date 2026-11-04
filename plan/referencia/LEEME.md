# Kit de referencia verificado

Código ya escrito y probado que la sesión de implementación **copia sin modificar** a `js/` (ver `plan/06`, fase F0).

| Archivo | Va a | Qué hace |
|---|---|---|
| `util.js` | `js/nucleo/` | Azar, formato `$2.000`, coma decimal, nombres de lugares, números y fracciones en letras, texto para la voz |
| `cuadricula.js` | `js/motor/` | Modelo de la hoja cuadriculada (celdas, efectos, lectura) |
| `suma.js` | `js/motor/` | Suma vertical (2+ sumandos, decimales) paso a paso |
| `resta.js` | `js/motor/` | Resta con préstamos (incluye préstamos a través de ceros y decimales) |
| `multiplicacion.js` | `js/motor/` | Multiplicación con productos parciales, llevadas y decimales |
| `division.js` | `js/motor/` | División en galera latinoamericana (divisor de 1–3 cifras) |
| `reto.js` | `js/motor/` | Versión "reto" (sin ayuda) y resolución completa para tarjetas |
| `diagnostico.js` | `js/motor/` | El asistente: compara respuestas y explica cada error (3 intentos) |
| `cadenas.js` | `js/motor/` | 21 tipos de ejercicios horizontales: fracciones, potencias, promedio, series, valor posicional, comparar, redondear, leer/escribir números, cálculo mental |
| `datos.js` | `js/contenido/` | Productos y precios, billetes y monedas de Colombia, láminas del álbum, datos verificados del Mundial |
| `curriculo.js` | `js/contenido/` | La ruta: 4 bloques, 25 unidades, 86 niveles con sus tarjetas de explicación |
| `generadores.js` | `js/contenido/` | Crea ejercicios al azar que cumplen las condiciones de cada nivel |
| `problemas.js` | `js/contenido/` | 39 plantillas de problemas de la vida diaria en 6 temas |
| `prueba.js` | `pruebas/correr.js` | Pruebas: casos fijos, 400 rondas al azar por operación, cada nivel del currículo, cada plantilla de problema, reto, voz y números en letras |

```bash
node plan/referencia/prueba.js     # ✓ más de 2 millones de comprobaciones, todas bien
```

`prueba.js` busca los archivos junto a sí mismo o en `js/nucleo`, `js/motor` y `js/contenido`, así que la copia en `pruebas/correr.js` funciona sin cambios.
