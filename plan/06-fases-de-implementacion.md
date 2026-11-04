# 06 · Fases de implementación (guion para la sesión de código)

> Pensado para **una sola sesión** con un modelo económico (Claude Haiku 5.5).
> Toda la lógica difícil ya está hecha y probada en `plan/referencia/`. La sesión construye
> la **interfaz** encima, fase por fase, verificando cada una antes de seguir.

## 0. Protocolo de trabajo (leer antes de empezar)

1. **Orden fijo**: F0 → F7. No empezar una fase sin cerrar la anterior.
2. **Leer solo lo necesario**: cada fase dice qué documentos leer. No releer archivos grandes que ya se leyeron; usar los contratos de `03`.
3. **Cerrar cada fase** así:
   1. `node pruebas/correr.js` → debe terminar en `✓ … todas bien.`
   2. Revisar en el navegador de vista previa (ver F0) las pruebas de aceptación de la fase, en 375 px y en 1280 px, con la consola sin errores.
   3. `git add -A && git commit -m "<mensaje de la fase>"`.
   4. Marcar la fase en `plan/AVANCE.md` (con fecha y una línea de notas).
   5. Seguir con la siguiente fase **sin esperar** instrucciones.
4. **Detenerse y preguntar al humano solo para**: crear el repositorio en GitHub, hacer `push`, activar Pages, o una decisión pedagógica que el plan no cubra.
5. **No reescribir** lo copiado de `plan/referencia/`. Si algo del motor falla, primero se agrega un caso a `pruebas/correr.js` que lo muestre, luego se corrige.
6. **Si el contexto se está acabando**: terminar la fase en curso, hacer commit y dejar en `plan/AVANCE.md` qué falta exactamente. Otra sesión retoma desde ahí.
7. Mensajes de commit en español, imperativo, con prefijo `feat|fix|docs|chore|test|style(<alcance>):`.

Prioridades: **P0** = F0–F4 (sin esto no hay app). **P1** = F5–F6. **P2** = mejoras de F7 marcadas como opcionales.

---

## F0 · Andamiaje y copia del kit (P0)

**Leer**: `03` §2, §4, §5.

**Hacer** (desde la raíz del proyecto):
```bash
git init -b main
mkdir -p css js/nucleo js/motor js/contenido js/ui js/pantallas pruebas .claude
cp plan/referencia/util.js js/nucleo/
cp plan/referencia/cuadricula.js plan/referencia/suma.js plan/referencia/resta.js plan/referencia/multiplicacion.js plan/referencia/division.js plan/referencia/reto.js plan/referencia/cadenas.js plan/referencia/diagnostico.js js/motor/
cp plan/referencia/datos.js plan/referencia/curriculo.js plan/referencia/generadores.js plan/referencia/problemas.js js/contenido/
cp plan/referencia/prueba.js pruebas/correr.js
touch .nojekyll
printf '.DS_Store\n' > .gitignore
node pruebas/correr.js
```
- `.claude/launch.json`:
```json
{
  "version": "0.0.1",
  "configurations": [
    { "name": "matemate", "runtimeExecutable": "python3", "runtimeArgs": ["-m", "http.server", "8080"], "port": 8080 }
  ]
}
```
- `index.html` completo como en `03 §4`, con **todas** las etiquetas `<script>` de la lista (incluidas las pantallas: `bienvenida, inicio, aprender, unidad, nivel, entrenar, problema, cuaderno, album, progreso, ajustes, demo`).
- Crear cada archivo de `js/ui/`, `js/nucleo/{estado,voz,router}.js` y `js/pantallas/` con su cabecera y el esqueleto del patrón de `03 §5` (vacío pero válido), y los 4 CSS vacíos con un comentario.
- `js/app.js`: por ahora escribe "MateMate cargó ✓ — 25 unidades, 39 problemas" en `#app` (usando `MM.CURRICULO.length` y `MM.PROBLEMAS.length`).

**Aceptación**: las pruebas pasan; la vista previa muestra el mensaje con los números correctos; la consola no tiene errores ni archivos 404.
**Commit**: `chore: crea la estructura del proyecto y copia el motor verificado`

---

## F1 · Base: estilos, estado, rutas, voz, bienvenida e inicio (P0)

**Leer**: `02` §1–§4 (bocetos de Inicio), §7, §10; `03` §5–§8.

**Archivos**: `css/base.css`, `css/pantallas.css` (inicio, bienvenida, ajustes), `js/ui/dom.js`, `js/nucleo/estado.js` (API de `03 §6` completa, aunque algunas funciones se usen después), `js/nucleo/router.js`, `js/nucleo/voz.js`, `js/pantallas/bienvenida.js`, `inicio.js`, `ajustes.js` (versión básica: voz, lectura automática, letra grande, colores de lugares y **modo tutor: abrir todas las unidades**, que sirve también para probar), `js/app.js`.

**Detalles**:
- `css/base.css`: los tokens de `02 §4`, tipografía, `.boton` (primario, secundario, fantasma; alto mínimo 52 px), `.tarjeta`, `.barra-superior` (← Volver · título · 🏠), utilidades (`.fila`, `.columna`, `.centro`, `.oculto`), foco visible, `prefers-reduced-motion`. Ancho máximo del contenido: 960 px centrado; margen lateral 16 px.
- **Bienvenida**: nombre (cajita propia o `<input>` normal: aquí sí está bien el teclado del celular), avatar entre 🦊 🐯 🦁 🐼 🐸 🦉 🐬 🦄, y dos botones: **"Empezar desde el principio"** (recomendado) y **"Ya sé lo básico"**.
- **Inicio**: saludo con avatar y nombre, ⭐ total y 🃏 láminas, botón grande **▶ Continuar** (por ahora lleva a `#/aprender`), 4 tarjetas (Aprender, Entrenar, Mi cuaderno, Mi álbum) y enlace pequeño "📈 Progreso (tutor)". ⚙️ abre ajustes.
- **Ajustes** básicos + botón "🔊 Probar la voz" que dice "¡Hola, {nombre}! Vamos a aprender juntos."
- `app.js`: aplica `letraGrande` (clase en `<html>`), registra todas las rutas de `02 §2` (las que aún no existen muestran "Pronto ✨"), inicia el router.

**Aceptación**:
- Primera visita → bienvenida; al terminar → inicio con el nombre. Recargar mantiene todo.
- Los ajustes persisten; "Probar la voz" habla en español.
- El botón atrás del navegador funciona entre inicio y ajustes.
- 375 px: sin scroll horizontal; botones grandes y legibles.

**Commit**: `feat(base): agrega estado, rutas, voz, bienvenida e inicio`

---

## F2 · Cuadrícula, teclado y reproductor de operaciones verticales (P0) — la fase más importante

**Leer**: `04` completo; `02` §3 (boceto del ejercicio), §5, §8, §9; la cabecera de `js/motor/cuadricula.js` y de `js/motor/diagnostico.js`.

**Archivos**: `css/cuadricula.css`, `js/ui/cuadricula-vista.js`, `js/ui/teclado.js`, `js/ui/reproductor.js`, `js/pantallas/demo.js`, y en `js/ui/visuales.js` los visuales que usan las pistas: `puntos`, `quitar`, `comparar`, `arreglo`, `tabla`, `bloques`.

**Detalles**:
- `MM.cuadriculaVista.dibujar(g, { lugares, estatica })` devuelve el elemento; `actualizar(g)` repinta valores y clases sin recrear (o recrea: es pequeño). `estatica: true` para las tarjetas (sin estados).
- El reproductor sigue **al pie de la letra** el pseudocódigo de `04 §3`. Primero solo verticales; dejar un `if (ej.tipo === 'cadena')` con "Pronto" para F3.
- `MM.teclado.crear({ onTecla, permitirComa })` devuelve `{ elemento, permitirComa(bool), destruir() }`.
- Demo: `#/demo/suma/347/285` (números separados por `/`; en la suma, más de dos números = más sumandos), `#/demo/resta/503/178`, `#/demo/multiplicacion/345/12`, `#/demo/division/7452/23`. Parámetro `?modo=rapido|reto`.

**Aceptación** (probar cada una):
1. `#/demo/suma/347/285`: 8 pasos; la llevada aparece pequeña arriba; resultado 632.
2. `#/demo/resta/503/178`: el 5 y el 0 quedan tachados con 4 y 9 arriba; las unidades muestran ¹3; resultado 325.
3. `#/demo/multiplicacion/345/12`: dos filas parciales (690 y 3450 con el 0 escrito por el niño) y la suma 4.140; las llevadas de la primera fila se borran al pasar a la segunda.
4. `#/demo/division/7452/23`: galera con el divisor a la derecha y el cociente debajo; 💡 muestra la tabla del 23; resultado 324.
5. `#/demo/suma/12,5/3,75`: comas alineadas; paso "completa con un cero"; elegir dónde va la coma; resultado 16,25.
6. Responder mal 3 veces el mismo paso: mensaje corto → explicación con dibujo → "Te muestro…" con la respuesta en naranja y botón Seguir.
7. `?modo=rapido`: no aparecen las mini-operaciones; `?modo=reto`: solo números dados y fila del resultado; un error en el reto repite la operación paso a paso.
8. A 375 px, `#/demo/division/987654/32` hace scroll horizontal solo dentro de la zona de trabajo.
9. Teclado físico en computador: cifras, Backspace y Enter funcionan.

**Commit**: `feat(reproductor): resuelve operaciones verticales paso a paso`

---

## F3 · Ejercicios en cadena y catálogo completo de visuales (P0)

**Leer**: `02` §6 (catálogo), §7; cabecera de `js/motor/cadenas.js`.

**Archivos**: `js/ui/visuales.js`, `js/ui/visuales-numeros.js`, `js/ui/visuales-vida.js` (los 24 tipos), `css/visuales.css`, soporte de cadenas en `reproductor.js` (enunciado, visual del paso o del ejercicio, pizarra con `linea`, `textoRico`).

**Demo nueva**:
- `#/demo/cadena/<nombre>/<args…>`: p. ej. `sumaFracciones/1/2/1/3`, `fraccionDeCantidad/3/4/20/🃏`, `potencia/2/5`, `redondear/347/1`, `leerNumero/21500`, `compararFracciones/2/3/3/4`, `fraccionADecimal/7/100`. (Los argumentos numéricos se convierten con `Number`.)
- `#/demo/visuales`: galería que dibuja **todos** los tipos del catálogo con parámetros de ejemplo (incluidos los casos límite: `objetos` con 7, 45 y 347; `dinero` con `monto: 3200`; `grupos` con `porGrupo: 3000`; `fraccion` en círculo, barra y cuadrícula de 100).

**Aceptación**:
- Las 7 cadenas de ejemplo se resuelven de principio a fin; las fracciones se ven apiladas; la pizarra acumula renglones.
- En `#/demo/visuales` nada se desborda a 375 px; cada visual tiene `aria-label`.

**Commit**: `feat(visuales): agrega el catálogo de dibujos y los ejercicios en cadena`

---

## F4 · Aprender: mapa, unidades, lecciones, recompensas y reto para saltar (P0)

**Leer**: `01` §4–§6; `02` §3 (Aprender, Unidad, Fin del nivel); `04` §5; `03` §6.

**Archivos**: `js/pantallas/aprender.js`, `unidad.js`, `nivel.js`, `js/ui/recompensas.js`, completar `estado.js` (`estadoUnidad`, `completarNivel`, `saltarHasta`, `siguienteRecomendado`, `darLamina`), botón **Continuar** de inicio → `#/nivel/<siguienteRecomendado>`.

**Detalles**:
- Mapa agrupado por `MM.BLOQUES`; unidad con ícono, título, "x de y niveles" y su estado (✅ / ▶ late suave / 🔒 + "🔑 Reto").
- Unidad: chips con `dba`; "📖 Ver la explicación" abre las tarjetas (carrusel; se abre sola si `tarjetasVistas[u]` no existe). Las tarjetas usan `MM.visual.render(t.visual)`, incluida `operacion` estática.
- Lección: 4 ejercicios con `decidirModo` (`04 §5`), mini-resultado entre ejercicios, fin de nivel con estrellas, lámina nueva (tarjeta que se voltea) y lluvia de ⭐⚽🎉.

**Aceptación**:
1. Perfil nuevo "desde el principio": solo u00 disponible; el resto 🔒.
2. Completar los 3 niveles de u00 (con "Ajustes → Siempre paso a paso" apagado) → u00 ✅, u01 ▶, láminas ganadas visibles en inicio.
3. El 4.° ejercicio de un nivel vertical es reto; si se falla, se repite paso a paso.
4. Reto para saltar u05 con 3 ejercicios perfectos → u00…u05 quedan saltadas y u06 disponible. Con un error → mensaje amable y vuelve al mapa.
5. "Continuar" en inicio lleva al nivel recomendado correcto.
6. Perfil "ya sé lo básico": el Calentamiento aparece saltado y u03 disponible.

**Commit**: `feat(aprender): agrega la ruta, las unidades, las lecciones y el reto para saltar`

---

## F5 · Entrenar: problemas de la vida diaria y vueltas (P1)

**Leer**: `05` §1–§3; `02` §3 (Entrenar).

**Archivos**: `js/pantallas/entrenar.js`, `problema.js`, `js/ui/problema-flujo.js`, `js/ui/vueltas.js`, `estado.registrarProblema`.

**Aceptación** (para probar todos los temas, activar "Ajustes → Modo tutor: abrir todas las unidades"):
1. Tema 💵: problema de vueltas con los 5 momentos; elegir ➕ muestra el porqué; la resta se resuelve en la cuadrícula; la respuesta completa tiene 3 opciones; "Arma las vueltas" acepta el monto exacto y felicita si es con la menor cantidad de piezas.
2. Un problema de 2 operaciones (p. ej. `plata-dos-y-vueltas`) pide las dos operaciones en orden y usa el primer resultado en la segunda.
3. Un problema de fracciones (`tienda-queso` o `compartir-pizza`) no pregunta la operación y se resuelve como cadena.
4. Temas sin plantillas disponibles aparecen en gris con la unidad que los abre.
5. Cada 5 problemas resueltos aparece una lámina nueva.

**Commit**: `feat(entrenar): agrega problemas de la vida diaria y la actividad de vueltas`

---

## F6 · Mi cuaderno, álbum, progreso y ajustes completos (P1)

**Leer**: `05` §4; `02` §3 (Mi cuaderno, Álbum); `01` §7; `04` §7.

**Archivos**: `js/pantallas/cuaderno.js`, `album.js`, `progreso.js`, `ajustes.js` (completo).

**Detalles de ajustes completos**: voz, lectura automática, voz lenta, "Siempre paso a paso", letra grande, colores de los lugares, modo tutor (ya existe; agregar diálogo de confirmación), **Exportar progreso** (descarga `matemate-<nombre>-<fecha>.json` con `Blob` + enlace), **Importar progreso** (`<input type="file" accept=".json">`, valida `version === 1`), **Borrar todo** (dos confirmaciones), cambiar nombre y avatar.

**Aceptación**:
1. Mi cuaderno resuelve `4587 ÷ 39`, `1000 − 1`, `2,35 × 4` y rechaza con mensaje amable `5 − 8` (ofrece cambiarlos), `12 ÷ 0` y `123456789 + 1`.
2. Álbum: 40 casillas; las ganadas muestran emoji, número, nombre y posición.
3. Progreso: estrellas por unidad, porcentaje por habilidad, las 5 dificultades más frecuentes con los nombres de `04 §7`.
4. Exportar y luego importar en otro navegador (o tras "Borrar todo") recupera el progreso.

**Commit**: `feat(app): agrega mi cuaderno, el álbum, el progreso y los ajustes`

---

## F7 · Pulido, revisión con ojos de niño y publicación (P0 lo marcado, resto P2)

**Leer**: `02` §1, §9, §10; `03` §10.

**Revisión (P0)**:
- Recorrer como el niño: bienvenida → Continuar → 1 nivel completo → Entrenar → Mi cuaderno, a 375 px, **solo con el dedo** (sin teclado físico). Anotar y corregir todo lo que confunda.
- Consola limpia en todas las pantallas; sin scroll horizontal de la página en ninguna.
- `prefers-reduced-motion` y "letra grande" funcionan.
- Revisar textos: ninguno dice "incorrecto"; lenguaje neutro de género.
- `README.md`: qué es, para quién, cómo abrirla (doble clic en `index.html` o el enlace de GitHub Pages), cómo publicar (`03 §10`), cómo correr las pruebas, licencia (preguntar al humano; por defecto ninguna).
- Subir `?v=1` → `?v=2` si ya se había publicado antes.

**Publicación (preguntar antes)**: crear el repo y activar Pages siguiendo `03 §10`; abrir la URL publicada y repetir el recorrido corto.

**Opcionales (P2)**: `manifest.webmanifest` + íconos SVG para instalarla como app; edición dorada del álbum; modo oscuro; más plantillas de problemas (`05 §5`).

**Commit**: `docs: agrega README y prepara la publicación`

---

## Presupuesto aproximado de la sesión

| Fase | Archivos nuevos | Líneas aprox. |
|---|---|---|
| F0 | estructura + `index.html` | 120 |
| F1 | base.css, dom, estado, router, voz, 3 pantallas, app | 900 |
| F2 | cuadricula.css, cuadrícula-vista, teclado, reproductor, demo, 6 visuales | 900 |
| F3 | 3 archivos de visuales + css + cadenas en reproductor | 900 |
| F4 | aprender, unidad, nivel, recompensas | 600 |
| F5 | entrenar, problema, flujo, vueltas | 600 |
| F6 | cuaderno, álbum, progreso, ajustes | 600 |
| F7 | README + ajustes | 150 |
| **Total** | | **≈ 4.800** (más ≈ 2.900 ya hechas y probadas) |
