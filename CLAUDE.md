# CLAUDE.md · MateMate

App web estática (GitHub Pages) para que un niño de 10 años aprenda las operaciones de los DBA de 3.° a 5.° paso a paso. Todo en español de Colombia.

## Antes de escribir código

1. Lee `PLAN.md` y `plan/06-fases-de-implementacion.md` (el guion de trabajo).
2. Lee `plan/AVANCE.md` para saber en qué fase vas. Continúa desde la primera fase sin marcar.
3. En cada fase, lee **solo** los documentos que esa fase indica.

## Reglas que no se rompen

- **Sin dependencias, sin npm, sin compilación, sin frameworks.** HTML + CSS + JS puro, scripts clásicos que cuelgan de `globalThis.MM` (patrón en `plan/03 §5`).
- **El motor ya está probado.** `js/motor/*`, `js/contenido/*`, `js/nucleo/util.js` y `pruebas/correr.js` son copias de `plan/referencia/`. No se reescriben ni se "mejoran". Si encuentras un fallo: primero un caso en `pruebas/correr.js` que lo muestre, luego la corrección, luego `node pruebas/correr.js` en verde.
- `node pruebas/correr.js` debe quedar en verde al cerrar cada fase.
- Nunca `innerHTML` con texto sin pasar por `MM.dom.textoRico()`. Nunca `localStorage` fuera de `js/nucleo/estado.js`. Nunca `alert`/`confirm`/`prompt`.
- Todo color sale de las variables de `css/base.css`. Rutas de archivos relativas (sin `/` inicial).
- Archivos de ≤ 350 líneas; nombres y comentarios en español; una cabecera por archivo.
- Textos para el niño: frases cortas, "tú", **lenguaje neutro de género**, nunca "incorrecto"/"mal"/"error".
- Commits en español: `feat|fix|docs|chore|test|style(<alcance>): <qué hace, en imperativo>`. Un commit por fase como mínimo.
- Pide autorización al humano antes de crear el repositorio en GitHub, hacer `push` o activar Pages.

## Comandos

```bash
node pruebas/correr.js          # pruebas del motor, currículo y problemas (antes de F0: node plan/referencia/prueba.js)
python3 -m http.server 8080     # servidor local (usar la vista previa "matemate" de .claude/launch.json)
```

## Verificación en navegador

Usa la vista previa (`matemate` en `.claude/launch.json`). Revisa consola sin errores y prueba a 375 px y 1280 px. Rutas útiles: `#/demo/suma/347/285`, `#/demo/division/7452/23?modo=reto`, `#/demo/cadena/sumaFracciones/1/2/1/3`, `#/demo/visuales`.
