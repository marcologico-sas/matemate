# 03 · Arquitectura, contratos de datos y despliegue

## 1. Decisiones técnicas

| Tema | Decisión | Por qué |
|---|---|---|
| Tecnología | HTML + CSS + JavaScript **puro**. Sin frameworks, sin npm, sin compilación. | Se publica tal cual en GitHub Pages; cualquier modelo lo mantiene; carga rápido en celulares modestos. |
| Módulos | Scripts **clásicos** (`<script src>`), cada archivo es una IIFE que cuelga su parte de `globalThis.MM`. | Funciona con doble clic (`file://`) y en GitHub Pages; los mismos archivos del motor se prueban en Node con `require`. Los módulos ES fallan en `file://`. |
| Rutas | `location.hash` (`#/unidad/u04`). | GitHub Pages no tiene reescritura de URLs; el botón atrás funciona. |
| Datos | `localStorage` (clave `matemate.v1`), envuelto en `try/catch`. | Sin servidor ni cuentas; privacidad del niño. Exportar/importar JSON para cambiar de equipo. |
| Voz | Web Speech API (`speechSynthesis`). | Nativa en Android, iOS y escritorio; sin costo. |
| Dibujos | Emoji + CSS + SVG en línea. | Cero imágenes que mantener; escala en cualquier pantalla. |
| Pruebas | `node pruebas/correr.js` (sin dependencias) + revisión en navegador. | El motor es lógica pura: se prueba a fondo sin navegador. |

## 2. Estructura final del repositorio

```
/                         (raíz del repo = raíz de GitHub Pages)
├── index.html
├── .nojekyll             (vacío: GitHub Pages no procesa nada)
├── README.md             (qué es, cómo abrir, cómo publicar)
├── CLAUDE.md             (reglas para agentes de código)
├── PLAN.md               (índice del plan)
├── plan/                 (este plan + plan/referencia/ con el kit verificado)
├── .claude/launch.json   (servidor local para la vista previa)
├── css/
│   ├── base.css          tokens, tipografía, botones, barra superior, tarjetas, utilidades
│   ├── cuadricula.css    celdas, estados, líneas, llevadas, tachado, coma, galera
│   ├── visuales.css      catálogo de visuales, billetes, monedas, bloques, fracciones
│   └── pantallas.css     inicio, mapa, unidad, reproductor, problema, álbum, ajustes
├── js/
│   ├── nucleo/
│   │   ├── util.js            ← COPIA de plan/referencia/util.js
│   │   ├── estado.js          progreso y ajustes (único que toca localStorage)
│   │   ├── voz.js             speechSynthesis
│   │   └── router.js          rutas con hash
│   ├── motor/                 ← COPIAS de plan/referencia (no reescribir)
│   │   ├── cuadricula.js  suma.js  resta.js  multiplicacion.js  division.js
│   │   ├── reto.js  cadenas.js  diagnostico.js
│   ├── contenido/             ← COPIAS de plan/referencia
│   │   ├── datos.js  curriculo.js  generadores.js  problemas.js
│   ├── ui/
│   │   ├── dom.js             h(), limpiar(), textoRico(), dialogo()
│   │   ├── visuales.js        MM.visual.render(spec): núcleo + cantidades (objetos, puntos, quitar, arreglo, grupos, reparto, personas…)
│   │   ├── visuales-numeros.js bloques, tabla posicional, recta, fracciones, potencia, barras, listas, serie, tabla
│   │   ├── visuales-vida.js   producto, dinero, álbum, tabla de datos, operación estática
│   │   ├── cuadricula-vista.js dibuja y actualiza la cuadrícula
│   │   ├── teclado.js         teclado en pantalla + físico
│   │   ├── reproductor.js     corre los pasos de un ejercicio (vertical y cadena)
│   │   ├── problema-flujo.js  los 5 momentos de un problema
│   │   ├── vueltas.js         actividad "arma las vueltas"
│   │   └── recompensas.js     estrellas, láminas, celebración
│   ├── pantallas/
│   │   ├── bienvenida.js  inicio.js  aprender.js  unidad.js  nivel.js
│   │   ├── entrenar.js  problema.js  cuaderno.js  album.js  progreso.js
│   │   ├── ajustes.js  demo.js
│   └── app.js                 arranque: registra rutas, aplica ajustes, inicia router
└── pruebas/
    └── correr.js              ← COPIA de plan/referencia/prueba.js (encuentra los archivos en js/)
```

**Regla de oro**: los archivos marcados "COPIA" ya están probados (más de 2 millones de comprobaciones). Se copian **sin modificar**. Si algo del motor parece estar mal, primero se reproduce con una prueba en `pruebas/correr.js`, luego se corrige y se vuelve a correr todo.

## 3. Contratos de datos (lo que produce el motor y consume la interfaz)

### Ejercicio
```js
// vertical (suma, resta, multiplicacion, division) — también lo que devuelve MM.motor.reto(ej)
{ tipo: 'vertical', operacion: 'suma'|'resta'|'multiplicacion'|'division',
  cuadricula, pasos: Paso[], enunciado: '347 + 285',
  resultado: '632' | '16,25' | { cociente: '282', residuo: '1' },
  filaResultado?: 3, filaCociente?: 1, columnaCociente?: 5, esReto?: true }

// cadena (fracciones, potencias, números, cálculo mental…)
{ tipo: 'cadena', enunciado: '[1/2] + [1/3]', visual: VisualSpec, pasos: Paso[], resultado: '[5/6]' }
```

### Paso
```js
{ tipo: 'mini' | 'celda' | 'opcion' | 'info',
  texto: 'Suma la columna de las decenas. ¡No olvides el 1 que llevas!',
  textoRapido?: 'Suma 1 + 4 + 8 y escribe…',  // se usa en modo rápido cuando existe
  expresion?: '1 + 4 + 8',      // mini: se muestra como "1 + 4 + 8 = ▢"
  esperado?: '13',              // texto exacto esperado (en 'celda', una cifra por casilla)
  celdas?: ['f4c2', 'f4c3'],    // 'celda': casillas a llenar, de izquierda a derecha
  opciones?: ['Sí', 'No'],      // 'opcion'
  resaltar?: ['f1c2', 'f2c2'],  // casillas a resaltar mientras dura el paso
  omitible?: true,              // se salta en modo rápido
  alIniciar?: Efecto[],         // se aplican cuando el paso empieza (p. ej. tachar)
  efectos?: Efecto[],           // se aplican al acertar (después de escribir las casillas)
  visual?: VisualSpec,          // dibujo propio del paso (cadenas)
  apoyo?: VisualSpec,           // lo que muestra el botón 💡 (si no hay: pistaPara(expresion))
  linea?: '[1/2] = [3/6]',      // cadenas: renglón que se agrega a la pizarra al acertar
  ayuda: { clase: 'suma-columna', …datos } }   // insumo del diagnóstico
```
### Efecto
`{ celda: id, tachar?: true, prefijo?: '1', coma?: true, marca?: 'bajada', valor?: '4' }` o `{ limpiarFila: n }` (borra la fila de llevadas). Se aplican con `MM.cuadricula.aplicarEfecto(g, e)`.

### Cuadrícula
`{ filas, columnas, celdas: { 'f2c3': Celda }, tipoFila: { 0: 'lleva' }, lugar: { col: k } }` — ver cabecera de `cuadricula.js`. La interfaz **trabaja sobre un clon** (`MM.cuadricula.clonar`) y lo va modificando a medida que el niño acierta.

### Instancia de problema (Entrenar)
Ver cabecera de `problemas.js`: `{ id, tema, texto, visual[], operaciones[{op, numeros, porque, pregunta?}], respuesta(valor, {residuo}), vueltas? }`.

### API del contenido (ya implementada)
| Llamada | Devuelve |
|---|---|
| `MM.generar(nivel.gen)` | Ejercicio nuevo al azar para ese nivel |
| `MM.motor.reto(ej)` | Versión reto (solo vertical) |
| `MM.motor.resolverTodo(ej)` | Cuadrícula terminada (para tarjetas) |
| `MM.motor.suma(['47','85'])`, `.resta(a,b)`, `.multiplicacion(a,b)`, `.division(a,b)` | Ejercicio vertical (números como texto; coma decimal `,`) |
| `MM.motor.cadenas.<nombre>(…)` | Ejercicio cadena |
| `MM.diagnostico.esCorrecta(paso, resp)` / `.diagnosticar(paso, resp, intento)` / `.felicitar()` / `.pistaPara(expr)` | ver `04` |
| `MM.problemas.crear(plantilla)` / `.ejercicioDe(operacion, previos)` | ver `05` |
| `MM.CURRICULO`, `MM.BLOQUES`, `MM.PROBLEMAS`, `MM.TEMAS`, `MM.DATOS` | datos |
| `MM.util.*` | `fmt`, `pesos`, `numeroALetras`, `fraccionALetras`, `textoParaVoz`, `nombreLugar`, `siglaLugar`, `claseLugar`, `azar`, `elegir`, `barajar`, `mcd`, `mcm`… |

## 4. Orden de carga en `index.html`

```html
<!doctype html>
<html lang="es-CO">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>MateMate · Matemáticas paso a paso</title>
  <meta name="description" content="Aprende y practica las operaciones de 3.°, 4.° y 5.° paso a paso, como en el cuaderno.">
  <meta name="theme-color" content="#1E7F4F">
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🦉</text></svg>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&display=swap">
  <link rel="stylesheet" href="css/base.css?v=1">
  <link rel="stylesheet" href="css/cuadricula.css?v=1">
  <link rel="stylesheet" href="css/visuales.css?v=1">
  <link rel="stylesheet" href="css/pantallas.css?v=1">
</head>
<body>
  <main id="app" class="app" aria-live="off"></main>
  <noscript>MateMate necesita JavaScript activado.</noscript>
  <!-- núcleo y motor (mismo orden que pruebas/correr.js) -->
  <script src="js/nucleo/util.js?v=1"></script>
  <script src="js/motor/cuadricula.js?v=1"></script>
  <script src="js/motor/suma.js?v=1"></script>
  <script src="js/motor/resta.js?v=1"></script>
  <script src="js/motor/multiplicacion.js?v=1"></script>
  <script src="js/motor/division.js?v=1"></script>
  <script src="js/motor/reto.js?v=1"></script>
  <script src="js/motor/diagnostico.js?v=1"></script>
  <script src="js/motor/cadenas.js?v=1"></script>
  <!-- contenido -->
  <script src="js/contenido/datos.js?v=1"></script>
  <script src="js/contenido/curriculo.js?v=1"></script>
  <script src="js/contenido/generadores.js?v=1"></script>
  <script src="js/contenido/problemas.js?v=1"></script>
  <!-- servicios -->
  <script src="js/nucleo/estado.js?v=1"></script>
  <script src="js/nucleo/voz.js?v=1"></script>
  <script src="js/nucleo/router.js?v=1"></script>
  <!-- interfaz -->
  <script src="js/ui/dom.js?v=1"></script>
  <script src="js/ui/visuales.js?v=1"></script>
  <script src="js/ui/visuales-numeros.js?v=1"></script>
  <script src="js/ui/visuales-vida.js?v=1"></script>
  <script src="js/ui/cuadricula-vista.js?v=1"></script>
  <script src="js/ui/teclado.js?v=1"></script>
  <script src="js/ui/reproductor.js?v=1"></script>
  <script src="js/ui/vueltas.js?v=1"></script>
  <script src="js/ui/problema-flujo.js?v=1"></script>
  <script src="js/ui/recompensas.js?v=1"></script>
  <!-- pantallas (una por archivo) -->
  <script src="js/pantallas/bienvenida.js?v=1"></script>
  <!-- … inicio, aprender, unidad, nivel, entrenar, problema, cuaderno, album, progreso, ajustes, demo … -->
  <script src="js/app.js?v=1"></script>
</body>
</html>
```
Al publicar una versión nueva, subir `?v=1` → `?v=2` en todas las etiquetas (evita que el celular use archivos viejos en caché).

## 5. Patrón de archivo

Igual que los de referencia:
```js
/* MateMate · ui/teclado.js
   Teclado en pantalla y teclado físico. Llama a onTecla('7' | ',' | 'borrar' | 'ok'). */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  function crear(opciones) { /* … */ }
  MM.teclado = { crear };
})(globalThis.MM = globalThis.MM || {});
```
Las pantallas se registran así y el router las llama:
```js
MM.pantallas = MM.pantallas || {};
MM.pantallas.unidad = {
  mostrar(params, raiz) { /* dibuja dentro de raiz */ },
  salir() { /* opcional: quitar listeners, MM.voz.callar() */ }
};
```

### `ui/dom.js` (núcleo de la interfaz)
```js
function h(tag, attrs, ...hijos) {
  const el = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (v === false || v === null || v === undefined) return;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;                 // SOLO con salida de textoRico()
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  });
  hijos.flat().forEach(c => { if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : String(c)); });
  return el;
}
const escapar = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function textoRico(t) {
  return escapar(t)
    .replace(/\[(\d+|\?)\/(\d+)\]/g, '<span class="frac"><span>$1</span><span>$2</span></span>')
    .replace(/(\d+)\^(\d+)/g, '$1<sup>$2</sup>');
}
```
`dialogo({ titulo, texto, botones: [{ texto, accion, principal }] })` muestra un modal propio (no usar `alert`/`confirm`).

## 6. Estado y progreso (`nucleo/estado.js`)

Único archivo que toca `localStorage` (clave `matemate.v1`). Si `localStorage` falla (navegación privada), guarda en memoria y la app muestra una franja: "Este navegador no está guardando el progreso".

```js
// Forma del estado guardado
{
  version: 1,
  perfil: { nombre: 'Sami', avatar: '🦊', creado: '2026-11-04' } /* o null */,
  ajustes: { voz: true, vozAuto: false, vozLenta: false, modo: 'auto' /* | 'detallado' */, letraGrande: false, lugares: true,
             abrirTodo: false /* modo tutor: todas las unidades disponibles, sin marcarlas como hechas */ },
  niveles: { u04n1: { estrellas: 3, hechos: 4, ultimaVez: '2026-11-04' } },
  unidades: { u00: 'saltada', u01: 'completada' },        // solo las terminadas o saltadas
  tarjetasVistas: { u04: true },
  habilidades: { suma: { ok: 40, mal: 6 } },               // pasos acertados al primer intento vs. no
  errores: { 'suma-columna': 3, 'division-cociente': 5 },  // clase de paso → veces fallada
  laminas: [3, 7, 12], doradas: [],
  problemas: { total: 14, porTema: { tienda: 5 } },
  historial: [{ f: '2026-11-04T15:02', tipo: 'nivel', id: 'u04n1', estrellas: 3, errores: 0 }]   // máximo 300
}
```

API mínima (todas guardan solas):
| Función | Hace |
|---|---|
| `get()` | el objeto de estado (no mutarlo fuera de estado.js) |
| `crearPerfil({ nombre, avatar, inicio })` | `inicio: 'basico'` marca el bloque Calentamiento como saltado |
| `ajuste(clave)` / `cambiarAjuste(clave, valor)` | leer / cambiar un ajuste |
| `estadoUnidad(id)` | `'completada' \| 'saltada' \| 'disponible' \| 'bloqueada'` (reglas en `01 §5`; con `ajustes.abrirTodo`, nunca `'bloqueada'`) |
| `estadoNivel(id)` | `{ estrellas, hechos }` o `null` |
| `registrarEjercicio(nivelId, r)` | `r` = resumen del reproductor (`04 §6`); suma `hechos`, cuenta `fallos` en `errores`, agrega al historial. Las estadísticas por paso (`habilidades.ok/mal`) las registra el reproductor con `registrarPaso(habilidad, acerto)` |
| `registrarPaso(habilidad, acerto)` | suma 1 a `habilidades[habilidad].ok` o `.mal` |
| `completarNivel(nivelId, estrellas)` | guarda `max(estrellas previas, estrellas)`; si es la primera vez con ≥1 estrella → `darLamina()`; si con eso se completa la unidad → marca `completada` y `darLamina()` ×2. Devuelve `{ laminasNuevas: [lámina…], unidadCompletada: bool }` |
| `saltarHasta(unidadId)` | marca como `saltada` esa unidad y todas las anteriores sin completar |
| `siguienteRecomendado()` | `{ unidad, nivel }`: primer nivel sin estrellas de la primera unidad disponible |
| `registrarProblema(tema, r)` | suma al total; cada 5 → `darLamina()` |
| `darLamina()` | agrega la siguiente lámina que falta (al azar entre las que faltan); si están las 40, empieza `doradas` |
| `exportar()` / `importar(texto)` / `borrarTodo()` | respaldo y reinicio |

Habilidad de un nivel: `gen.motor` si es vertical; para cadenas: `fracciones` (tipos que empiezan por `fraccion`, `sumaFracciones`, `simplificar`, `compararFracciones`, `multiplicarFracciones`), `potencias`, `promedio`, `calculo` (`directa`) y `numeros` (el resto).

## 7. Router (`nucleo/router.js`)

```js
MM.router = {
  registrar(patron, pantalla),   // patron: '#/unidad/:id'
  ir(ruta),                      // location.hash = ruta
  iniciar()                      // escucha hashchange y muestra la ruta actual
};
```
Al cambiar de ruta: llama `salir()` de la pantalla anterior, `MM.voz.callar()`, vacía `#app`, sube el scroll y llama `mostrar(params, raiz)`. Sin perfil → `#/bienvenida`. Ruta desconocida → `#/`.

## 8. Reglas de código

1. **Cero dependencias, cero compilación, cero frameworks.** Nada de npm.
2. Nombres y comentarios en **español**, como en el kit de referencia. Una cabecera por archivo explicando qué hace.
3. Archivos de **≤ 350 líneas**; si crece, se divide.
4. Nunca `innerHTML` con texto sin pasar por `textoRico()`. Lo que escribe el niño en Mi cuaderno se valida con expresión regular (solo cifras y una coma).
5. Nunca `localStorage` fuera de `estado.js`. Nunca `alert`/`confirm`/`prompt`.
6. Todo color en CSS sale de variables de `base.css`. Sin estilos en línea salvo `--celda` y posiciones calculadas.
7. Rutas de archivos **relativas** (sin `/` inicial): GitHub Pages publica en `/<repo>/`.
8. Sin `console.log` en lo que se publica (sí `console.error` en `catch`).

## 9. Verificación

- **Motor y contenido**: `node pruebas/correr.js` → debe terminar en `✓ … comprobaciones, todas bien.` Correrlo después de cualquier cambio en `js/motor` o `js/contenido`.
- **Navegador**: servidor estático `python3 -m http.server 8080` (vía `.claude/launch.json`, ver `06`), revisar consola sin errores, probar en 375 px y en 1280 px.
- **Ruta de demo** `#/demo/suma/347/285` (y `resta`, `multiplicacion`, `division`, `cadena`) para probar el reproductor sin pasar por el currículo.

## 10. Publicación en GitHub Pages

1. `git init -b main`, commits por fase (ver `06`).
2. Crear el repositorio en GitHub (el humano lo autoriza): `gh repo create matemate --public --source . --push`.
3. GitHub → Settings → Pages → *Build and deployment*: **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
4. En 1–2 minutos queda en `https://<usuario>.github.io/matemate/`. El archivo `.nojekyll` evita que GitHub procese la carpeta.
5. En el celular: abrir el enlace y "Agregar a la pantalla de inicio" para usarla como app.
