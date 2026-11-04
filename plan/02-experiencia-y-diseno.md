# 02 · Experiencia y diseño visual

## 1. Reglas de experiencia (no negociables)

1. **Una acción principal por pantalla**, en un botón grande. Todo lo demás es secundario.
2. **Objetivos táctiles ≥ 48 px** (teclado: 56 px). Nada de gestos escondidos (deslizar, mantener presionado).
3. **Poco texto**: títulos de ≤ 5 palabras; el asistente, frases de ≤ 20 palabras. Todo texto largo tiene 🔊.
4. **Sin tiempo, sin vidas, sin "incorrecto"**. El rojo nunca ocupa áreas grandes (solo un borde que tiembla 300 ms).
5. **Siempre se puede volver**: barra superior con **← Volver** y **🏠** en todas las pantallas excepto Inicio. El botón "atrás" del celular funciona (rutas con `#`).
6. **No se abre el teclado del celular** durante los ejercicios: las casillas son `<div>` y se escribe con el **teclado en pantalla** de la app (el teclado físico también funciona en computador).
7. **Nada se pierde**: el progreso se guarda al terminar cada ejercicio.
8. **Funciona sin internet** después de cargar (no hay llamadas a servidores).

## 2. Mapa de pantallas y rutas

| Ruta | Pantalla | Archivo |
|---|---|---|
| `#/bienvenida` | Primera vez: nombre, avatar, punto de partida | `pantallas/bienvenida.js` |
| `#/` | Inicio | `pantallas/inicio.js` |
| `#/aprender` | Mapa de la ruta (bloques y unidades) | `pantallas/aprender.js` |
| `#/unidad/:id` | Unidad: explicación (tarjetas) + niveles | `pantallas/unidad.js` |
| `#/nivel/:id` | Lección: 4 ejercicios con el reproductor | `pantallas/nivel.js` |
| `#/reto/:id` | Reto para saltar una unidad | `pantallas/nivel.js` (modo reto) |
| `#/entrenar` | Temas de problemas | `pantallas/entrenar.js` |
| `#/entrenar/:tema` | Resolver problemas (`mezcla` = todos) | `pantallas/problema.js` |
| `#/cuaderno` | Mi cuaderno: operación libre paso a paso | `pantallas/cuaderno.js` |
| `#/album` | Álbum de láminas | `pantallas/album.js` |
| `#/progreso` | Progreso para el tutor | `pantallas/progreso.js` |
| `#/ajustes` | Ajustes | `pantallas/ajustes.js` |
| `#/demo/:op/:a/:b` | Solo desarrollo: probar una operación | `pantallas/demo.js` |

Si no hay perfil guardado, cualquier ruta redirige a `#/bienvenida`.

## 3. Bocetos (celular, ~375 px de ancho)

### Inicio
```
┌─────────────────────────────────┐
│ 🦉 ¡Hola, Sami!            ⚙️   │
│ ⭐ 34        🃏 12 de 40         │
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │ ▶ CONTINUAR                 │ │  ← botón principal: siguiente nivel recomendado
│ │ ➕ Sumar llevando · Tres cifras│ │
│ └─────────────────────────────┘ │
│ ┌─────────────┐ ┌─────────────┐ │
│ │ 📚 Aprender │ │ ⚽ Entrenar  │ │
│ └─────────────┘ └─────────────┘ │
│ ┌─────────────┐ ┌─────────────┐ │
│ │ 🧮 Mi       │ │ 📒 Mi álbum  │ │
│ │   cuaderno  │ │             │ │
│ └─────────────┘ └─────────────┘ │
│            📈 Progreso (tutor)   │
└─────────────────────────────────┘
```

### Aprender (mapa)
```
┌─────────────────────────────────┐
│ ← Volver      Aprender       🏠 │
├─────────────────────────────────┤
│ CALENTAMIENTO · repaso rápido   │
│  ✅ 🧱 Decenas y unidades  ⭐⭐⭐ │
│  ✅ 🌱 Sumas y restas sin…  ⭐⭐  │
│ TERCERO                          │
│  ▶ ➕ Sumar llevando   2 de 4    │  ← disponible: late suavemente
│  🔒 ➖ Restar prestando  [🔑 Reto]│
│  🔒 ✖️ Las tablas       [🔑 Reto]│
│  …                               │
└─────────────────────────────────┘
```

### Unidad
```
┌─────────────────────────────────┐
│ ← Volver   ➕ Sumar llevando  🏠 │
│ 3.° DBA 1 · 3.° DBA 2            │
├─────────────────────────────────┤
│ [📖 Ver la explicación]          │  ← se abre sola la primera vez
│ ┌─────────────────────────────┐ │
│ │ 1  Dos cifras        ⭐⭐⭐   │ │
│ │ 2  Tres cifras       ⭐      │ │
│ │ 3  Cuatro cifras     ▶       │ │
│ │ 4  Tres sumandos             │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```
**Tarjetas de explicación**: una a la vez, visual grande arriba, texto abajo, 🔊, botones ◀ ▶ y al final **"¡Entendí! A practicar"**.

### Ejercicio (el reproductor) — el corazón de la app
```
┌─────────────────────────────────┐
│ ← Salir   347 + 285   ▓▓▓▓░░░ 3/4│  ← progreso de pasos y ejercicio 3 de 4
├─────────────────────────────────┤
│        U   D   C   ← siglas (si lugares)
│          [1] [ ]          (llevadas, pequeñas)
│       3   4   7                 │
│   +   2   8   5                 │
│   ─────────────                 │
│       ▢   ▢  [2]                │  ← casilla activa amarilla, cursor que parpadea
├─────────────────────────────────┤
│ 🦉 Suma la columna de las       │
│    decenas. ¡No olvides el 1    │  🔊
│    que llevas!                  │
│        1 + 4 + 8 = [  ]         │  ← mini-operación (solo en modo detallado)
│   (pista visual si la hay)      │
├─────────────────────────────────┤
│  [1] [2] [3] [⌫]                │
│  [4] [5] [6] [,]                │
│  [7] [8] [9] [0]                │
│  [      ✓ Comprobar      ]      │
│  💡 Pista            🐢/🐇 Modo  │
└─────────────────────────────────┘
```
- En pasos de **opción** (Sí/No, <, >, =, frases) el teclado se oculta y aparecen botones grandes.
- En pasos **info** aparece un solo botón: **"Entendido 👍"**.
- En **computador (≥ 900 px)**: dos columnas. Izquierda: zona de trabajo (cuadrícula o pizarra + visual). Derecha: asistente + teclado.

### Fin del nivel
```
┌─────────────────────────────────┐
│        ¡Nivel completado!        │
│           ⭐ ⭐ ⭐               │  ← aparecen una a una
│   ┌───────┐                      │
│   │  🦊   │  ¡Nueva lámina!       │  ← tarjeta que se voltea
│   │ #8    │  Zorro · Delantero    │
│   └───────┘                      │
│ [▶ Siguiente nivel]              │
│ [↻ Repetir]   [🗺️ Volver al mapa]│
└─────────────────────────────────┘
```

### Entrenar → problema (5 momentos, con un indicador ① ② ③ ④ ⑤ arriba)
```
┌─────────────────────────────────┐
│ ← Volver   💵 Pagar y vueltas  🏠│
│ ① Entender ② Operación ③ Resolver ④ Responder ⑤ Vueltas
├─────────────────────────────────┤
│ 🥚 un huevo  [$600]   💵 $2.000  │  ← visuales del problema (SIEMPRE)
│ Compraste un huevo de $600 y     │
│ pagaste con un billete de $2.000.│
│ ¿Cuánto te deben dar de vueltas? │ 🔊
├─────────────────────────────────┤
│ ② ¿Qué operación lo resuelve?    │
│ [➕ Sumar]   [➖ Restar]          │
│ [✖️ Multiplicar] [➗ Dividir]     │
└─────────────────────────────────┘
```
③ Resolver usa **el mismo reproductor** de Aprender. ⑤ Vueltas: ver `05-entrenamiento-y-problemas.md`.

### Mi cuaderno
```
┌─────────────────────────────────┐
│ ← Volver    🧮 Mi cuaderno    🏠 │
│ Escribe una operación de tu      │
│ tarea y la hacemos paso a paso.  │
│  [   4 5 8 7   ]   ← número 1    │
│  [➕] [➖] [✖️] [➗]               │
│  [     3 9     ]   ← número 2    │
│  [▶ Resolver paso a paso]        │
│  (teclado de la app)             │
└─────────────────────────────────┘
```

### Álbum
Rejilla de 40 casillas (4 columnas en celular, 8 en computador). Ganada: emoji grande, número, nombre y posición. No ganada: "?" gris con su número. Arriba: "🃏 12 de 40".

## 4. Sistema visual (tokens en `css/base.css`, todo color sale de aquí)

```css
:root {
  /* papel y tinta */
  --fondo: #FFF8EC;        /* crema, como hoja */
  --papel: #FFFFFF;
  --rejilla: #D6E2F3;      /* líneas de cuaderno */
  --tinta: #1F2A44;        /* números dados y textos */
  --tinta-suave: #5B6478;
  --lapiz: #2554C7;        /* lo que escribe el niño */
  --lleva: #D9480F;        /* llevadas y préstamos */
  /* acciones */
  --primario: #1E7F4F;     /* verde cancha: botones principales */
  --primario-claro: #DDF2E6;
  --secundario: #2563C9;
  --secundario-claro: #E3ECFB;
  --estrella: #F2B705;
  --exito: #2E9D5B;
  --ayuda: #E8833A;        /* respuesta revelada, pistas */
  --ayuda-claro: #FDEBDC;
  --error: #C9452F;        /* solo bordes que tiemblan */
  --activo: #FFF1B8;       /* casilla esperando respuesta */
  --resaltado: #FFF8D6;    /* casillas involucradas en el paso */
  /* colores de los lugares (cuadrícula, bloques y tabla posicional) */
  --l0: #2563C9; --l1: #1E9E5A; --l2: #E07A16; --l3: #8B3FD1; --l4: #C2337A;
  --l5: #0F8B8D; --l6: #6B5B2E; --ld1: #4F7CAC; --ld2: #7A9E3B; --ld3: #9C6B30;
  /* forma */
  --radio: 14px; --radio-chico: 8px;
  --sombra: 0 2px 0 rgba(31,42,68,.12), 0 6px 16px rgba(31,42,68,.08);
  --celda: clamp(32px, 9vw, 56px);   /* el reproductor la recalcula según las columnas */
  --letra: 18px;                      /* 21px con "letra grande" */
  --fuente: "Nunito", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif;
}
```
- Fuente: Nunito desde Google Fonts (`display=swap`); si no hay internet, cae a la del sistema. Números siempre con `font-variant-numeric: tabular-nums`.
- Solo tema claro (es una app para un niño; el contraste ya cumple AA). Respetar `prefers-reduced-motion`.

## 5. La cuadrícula (`ui/cuadricula-vista.js` + `css/cuadricula.css`)

Se dibuja desde el objeto `cuadricula` del motor (ver `03-arquitectura-y-datos.md §3`).

- Contenedor `display: grid; grid-template-columns: repeat(columnas, var(--celda))`. Cada fila es una fila del grid; las filas con `tipoFila[f] === 'lleva'` miden `calc(var(--celda) * .55)` y su letra es pequeña y de color `--lleva`.
- **Tamaño de celda**: `celda = clamp(30, floor((anchoDisponible − 16) / columnas), 56)` px, calculado al dibujar y al cambiar el tamaño de la ventana. Si aun así no cabe (división de 6 cifras), la zona de trabajo hace scroll horizontal **dentro** de su caja, nunca la página.
- Cada celda: `<div class="celda t-{tipo} {l?} {estados}" data-id="f3c2"><span class="prefijo"></span><span class="valor"></span></div>`.

| Propiedad / estado | Cómo se ve |
|---|---|
| `tipo: 'fijo'` | dígito color `--tinta`, peso 700 |
| `tipo: 'entrada'` vacía | cuadro punteado gris claro |
| escrita por el niño | color `--lapiz` |
| `tipo: 'lleva'` | casilla pequeña sin borde; si tiene valor, color `--lleva` |
| `tipo: 'signo'` | +, −, × en `--tinta-suave` |
| `tachado: true` | línea diagonal roja-naranja encima (pseudo-elemento) y dígito al 45 % de opacidad |
| `prefijo: '1'` | "1" pequeño arriba a la izquierda del dígito (como ¹3), color `--lleva` |
| `coma: true` | coma dibujada abajo a la derecha de la celda (no ocupa columna) |
| `marca: 'bajada'` | pequeña flecha ↓ debajo del dígito del dividendo ya bajado |
| `lineaAbajo` / `lineaIzq` | borde de 3 px color `--tinta` (la raya de la operación y la "galera") |
| `.activa` | fondo `--activo` + cursor que parpadea si está vacía |
| `.resaltada` | fondo `--resaltado` |
| `.ok` | destello verde 400 ms |
| `.error` | borde `--error` + sacudida 300 ms, luego se vacía |
| `.revelada` | dígito color `--ayuda` |
| `l{k}` (si `lugares`) | fondo de la columna con el color del lugar al 8 % y fila superior con siglas (U, D, C, UM…) en ese color (`MM.util.siglaLugar`, `MM.util.claseLugar`) |

Las líneas tenues de cuaderno: `outline: 1px solid var(--rejilla)` en celdas de filas normales.

## 6. Catálogo de visuales (`MM.visual.render(spec) → HTMLElement`)

Todos devuelven un elemento con `role="img"` y `aria-label` descriptivo. Ninguno usa imágenes externas: solo emoji, CSS y SVG en línea. **Límites para que nunca se desborde**: si una cantidad supera el límite indicado, se usa la alternativa.

| `tipo` | Parámetros | Cómo se dibuja | Límite → alternativa |
|---|---|---|---|
| `objetos` | `emoji, cantidad, etiqueta?` | ≤ 20: emojis en filas de 5. 21–100: cajitas de 10 + sueltos. | > 100 → `bloques` + texto "347 ⚽" |
| `puntos` | `grupos[], emoji?` | cada grupo en burbuja de color distinto, "+" entre grupos, filas de 5 | grupo > 20 → número grande en la burbuja |
| `quitar` | `total, quitar, emoji?` | `total` objetos; los últimos `quitar` tachados con ✕ y opacos | total > 40 → texto "40 − 8" con barra |
| `comparar` | `a, b` | dos montones de puntos lado a lado con su número | > 20 → barras proporcionales |
| `arreglo` | `filas, columnas, emoji?, etiqueta?` | rejilla de puntos/emojis; abajo "filas × columnas" | > 12 en un lado → dibuja 12 y "…" + etiqueta |
| `tabla` | `n, hasta, marca?` | fichas "1 × n = n … hasta × n"; con `marca`: la mayor ≤ marca resaltada en verde y las mayores, opacas | — |
| `bloques` | `numero` | material base 10: cubo (1.000), placa 10×10 (100), barra de 10, cubito; color por lugar; agrupados por lugar con su cantidad | ≥ 10.000 → `tablaPosicional` |
| `tablaPosicional` | `numero, oculto?` | tabla con encabezados por lugar (solo los necesarios) en su color; `oculto` pone "?" | — |
| `bloquesComparar` | `a, b` | dos filas en la misma tabla posicional, alineadas por lugar | — |
| `recta` | `min, max, marca, etiquetas?` | SVG: recta con 10 divisiones, `min` y `max` rotulados, marcador ▼ con el valor `marca` | — |
| `serie` | `valores` | fichas en fila y una ficha final "?" (no mostrar el salto: es la pregunta) | — |
| `fraccion` | `n, d, forma, emoji?` | SVG: `circulo` (d sectores, n pintados), `barra` (d segmentos), `cuadricula100` (10×10, n pintadas); `emoji` (p. ej. 🍕) va pequeño al lado como referencia | d > 24 → barra |
| `fracciones` | `items[{n,d}], signo` | barras del **mismo ancho** (para comparar tamaños), signo entre ellas, `[n/d]` debajo | — |
| `grupos` | `emoji, grupos, porGrupo, marcar?, ocultarGrupos?` | `grupos` cajas con `porGrupo` objetos; las primeras `marcar` con borde verde ✓; `ocultarGrupos`: un montón de objetos sin cajas | porGrupo > 12 → la caja muestra "emoji × porGrupo"; grupos > 12 → 10 cajas + "…" |
| `listas` | `listas[{titulo, valores}]` | una fila de fichas por lista, con su título | — |
| `potencia` | `base, exp` | base grande con exp pequeño arriba y debajo fichas "base × base × …" | — |
| `barras` | `valores, etiqueta, mostrarPromedio?` | barras verticales con el valor encima y "P1, P2…" debajo; línea punteada en el promedio si se pide | — |
| `reparto` | `total, entre, emoji, partir?` | `entre` personas 🧑 con su parte debajo y "sobran r" aparte | total > 60 → números en vez de objetos |
| `producto` | `emoji, nombre, precio` | tarjeta con emoji grande, nombre y etiqueta amarilla de precio `$4.200` | — |
| `dinero` | `valores[]` o `monto` | billetes (rectángulos 96×48) y monedas (círculos 44 px) dibujados con CSS; `monto` se descompone con los billetes/monedas más grandes posibles | > 12 piezas → 12 + "+n" |
| `personas` | `cantidad` | 🧑 en filas de 5 | > 20 → cajitas de 10 |
| `album` | `total, pegadas` | barra de progreso + mini página de 20 casillas llenas en proporción + "pegadas de total" | — |
| `tablaDatos` | `filas[[etiqueta, valor]]` | tabla simple de 2 columnas | — |
| `operacion` | `op, numeros, resuelta` | genera la operación con el motor y la dibuja estática y pequeña (con `MM.motor.resolverTodo` si `resuelta`) | — |

Colores sugeridos (aproximados, no oficiales) de los billetes: 2.000 azul, 5.000 café, 10.000 rojo, 20.000 naranja, 50.000 morado, 100.000 verde. Monedas: 50/100/200 plateadas, 500 plateada con borde dorado, 1.000 dorada.

Trazo de un sector del círculo (fracciones):
```js
function sector(cx, cy, r, i, d) {          // i-ésima de d partes, empezando arriba
  const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
  const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${d === 1 ? 1 : 0} 1 ${x1},${y1} Z`;   // d === 1: círculo entero (usar <circle>)
}
```

## 7. Texto enriquecido y voz

- `MM.dom.textoRico(texto)` convierte en HTML: `[3/4]` → fracción apilada (`<span class="frac"><span>3</span><span>4</span></span>`), `5^2` → `5<sup>2</sup>`. Escapa todo lo demás (nunca insertar texto con `innerHTML` sin pasar por aquí).
- `MM.voz.decir(texto)` usa `speechSynthesis` con `MM.util.textoParaVoz(texto)` (ya probado: "[3/4] de $2.000" → "tres cuartos de 2000 pesos").
  - Voz: la primera disponible de `es-CO`, luego `es-419`/`es-MX`/`es-US`, luego cualquier `es-*`. `rate` 0.95 (0.8 en "voz lenta"), `pitch` 1.05.
  - Cada `decir` cancela lo que se estaba diciendo. Si `ajustes.voz` está apagado, no hace nada.
  - Con `ajustes.vozAuto`, el reproductor lee el texto de cada paso nuevo y cada explicación de error.
  - iOS exige un toque del usuario antes del primer audio: el primer `decir` va siempre detrás de un clic.

## 8. Teclado (`ui/teclado.js`)

- Distribución fija (arriba). La tecla `,` está **deshabilitada** salvo que el paso actual espere una coma.
- `⌫` borra la última cifra; `✓ Comprobar` (también Enter) envía. En pasos de casilla con varias casillas, cada cifra llena la siguiente casilla de izquierda a derecha.
- Teclado físico: `0-9`, `,` y `.` (coma), `Backspace`, `Enter`. Para opciones: `1`, `2`, `3`, `4` eligen la opción en ese orden.
- Vibración corta (`navigator.vibrate?.(10)`) al tocar, si existe.

## 9. Movimiento y celebración

- Acierto de paso: ✓ verde que aparece 400 ms junto a la casilla.
- Fin de columna / cifra del cociente: frase de `MM.diagnostico.felicitar()` en la burbuja.
- Fin de ejercicio: estrellas que aparecen una a una; fin de nivel: lluvia de ⭐⚽🎉 (20 spans con CSS, se borran a los 1,5 s).
- Todo se desactiva con `prefers-reduced-motion: reduce`.

## 10. Accesibilidad

- Contraste AA en todo texto. Nunca solo color: los estados llevan ícono o forma (✓, ✕, borde).
- La burbuja del asistente es `aria-live="polite"`. Botones con texto o `aria-label`.
- "Letra grande" en ajustes sube `--letra` a 21 px y la celda máxima a 64 px.
- Orden de foco lógico; foco visible (`outline: 3px solid var(--secundario)`).
