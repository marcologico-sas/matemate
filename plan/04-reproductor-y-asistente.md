# 04 · El reproductor paso a paso y el asistente

`ui/reproductor.js` es la pieza que convierte un **ejercicio** del motor en la experiencia "como en el cuaderno, un paso a la vez". Lo usan Aprender, Entrenar, Mi cuaderno y la demo. La lógica de los pasos y de las explicaciones **ya existe** (`motor/*.js`, `diagnostico.js`); el reproductor solo la muestra y la recorre.

## 1. API

```js
const r = MM.reproductor.crear(raiz, ejercicio, {
  modo: 'detallado' | 'rapido' | 'reto',   // 'reto' solo aplica a verticales; en cadenas se trata como 'rapido'
  lugares: true,                           // colores y siglas de los lugares en la cuadrícula
  titulo: '347 + 285',                     // por defecto ejercicio.enunciado
  contador: '3 de 4',                      // texto opcional junto a la barra de progreso
  permitirCambioModo: true,                // muestra el botón 🐢/🐇
  habilidad: 'suma',                       // para las estadísticas
  alTerminar(resumen) {},                  // ver §6
  alSalir() {}                             // botón ← Salir (con confirmación)
});
r.destruir();                              // quita listeners del teclado físico y de resize
```

## 2. Estructura en pantalla

```
.reproductor
├── .rep-cabecera      ← Salir · título (textoRico) · barra de progreso · contador
├── .rep-trabajo       zona de trabajo (scroll horizontal propio si hace falta)
│   ├── vertical: MM.cuadriculaVista.dibujar(g, { lugares })
│   └── cadena:   enunciado grande + visual (el del paso si tiene, si no el del ejercicio) + .pizarra (renglones `linea`)
├── .rep-asistente     🦉 + burbuja (aria-live="polite") + 🔊
│   ├── .rep-mini      "1 + 4 + 8 = [  ]"  (solo pasos mini)
│   ├── .rep-opciones  botones grandes     (solo pasos opción)
│   ├── .rep-info      botón "Entendido 👍" (solo pasos info, y "Seguir" tras revelar)
│   └── .rep-pista     visual de la pista (cuando la hay)
└── .rep-controles     teclado (MM.teclado) · 💡 Pista · 🐢/🐇
```
En ≥ 900 px: `.rep-trabajo` a la izquierda (60 %), el resto a la derecha.

## 3. Algoritmo (pseudocódigo fiel)

```text
crear():
  original ← ejercicio
  ej ← (modo = 'reto' y ejercicio.tipo = 'vertical') ? MM.motor.reto(ejercicio) : ejercicio
  g ← ej.tipo = 'vertical' ? MM.cuadricula.clonar(ej.cuadricula) : null
  i ← 0; errores ← 0; ayudas ← 0; fallos ← []; pizarra ← []
  siguiente()

siguiente():
  mientras i < pasos.length y debeOmitir(pasos[i]):
      aplicar(pasos[i].alIniciar); aplicar(pasos[i].efectos); i ← i + 1       ← los efectos de un paso omitido SÍ se aplican
  si i = pasos.length: terminar(); salir
  p ← pasos[i]; intento ← 1; entrada ← ''
  aplicar(p.alIniciar)
  texto ← (modo = 'rapido' y p.textoRapido) ? p.textoRapido : p.texto
  pintar(p, texto)          ← resaltar p.resaltar; si p.tipo = 'celda', marcar .activa la primera casilla de p.celdas
  si ajustes.vozAuto: MM.voz.decir(texto)

debeOmitir(p) = modo = 'rapido' y p.omitible = true

al tocar una cifra o ',':
  si p.tipo = 'mini':  entrada ← entrada + tecla   (máximo esperado.length + 3 caracteres); se ve en la cajita
  si p.tipo = 'celda': escribir la cifra en la casilla activa (clase .escrita) y pasar a la siguiente;
                       cuando se llenan TODAS las casillas del paso → comprobar(entrada) automáticamente
al tocar ⌫: borrar la última cifra (en celda: vaciar la casilla anterior y volverla activa)
al tocar ✓ (o Enter): si p.tipo = 'mini' y entrada ≠ '': comprobar(entrada)
al tocar una opción: comprobar(textoDeLaOpcion)
al tocar "Entendido": acierto()

comprobar(resp):
  si MM.diagnostico.esCorrecta(p, resp): acierto() si no: fallo(resp)

acierto():
  si p.tipo = 'celda': fijar los valores en g (valor = cifra) y animar .ok
  aplicar(p.efectos)
  si p.linea: pizarra.push(p.linea)
  si p.tipo ≠ 'info' y intento = 1: estadística habilidad.ok + 1
  mostrar ✓; cada tercer acierto de tipo 'celda' (o al terminar una columna) decir MM.diagnostico.felicitar()
  i ← i + 1; esperar 450 ms; siguiente()

fallo(resp):
  si ej.esReto:
      errores ← errores + 1
      burbuja: "No es ese. ¡Hagámosla juntos, paso a paso!"
      reiniciar con original en modo 'detallado' (conservando errores) y marcar retoFallado
      salir
  errores ← errores + 1
  si intento = 1: fallos.push({ clase: p.ayuda.clase, habilidad }); estadística habilidad.mal + 1
  d ← MM.diagnostico.diagnosticar(p, resp, intento)
  burbuja en estilo "ayuda" con d.texto (+ voz si vozAuto); si d.pista: dibujar MM.visual.render(d.pista) en .rep-pista
  si d.revelar:
      ayudas ← ayudas + 1
      celda: escribir p.esperado en las casillas con clase .revelada; mini: mostrar p.esperado en la cajita
      botón "Seguir" → aplicar(p.efectos); pizarra.push(p.linea); i ← i + 1; siguiente()
  si no:
      intento ← intento + 1
      celda: sacudir y vaciar las casillas del paso, volver a activar la primera; mini: vaciar la cajita

terminar():
  estrellas ← errores = 0 ? 3 : (ayudas = 0 y errores ≤ 2 ? 2 : 1)
  si retoFallado: estrellas ← mínimo(estrellas, 2)
  mostrar el resultado final resaltado (vertical: la fila del resultado brilla; cadena: último renglón)
  alTerminar({ estrellas, errores, ayudas, pasos: cantidad de pasos mostrados, fallos,
               aprobadoReto: original fue reto ? (no retoFallado) : undefined })
```

## 4. Detalles de cada tipo de paso

| Tipo | Se ve | Se responde | Notas |
|---|---|---|---|
| `mini` | En la burbuja: `expresion = ▢` si la expresión es una cuenta; `expresion: ▢` si es una etiqueta (p. ej. "Partes iguales: ▢", "Residuo: ▢") | Teclado + ✓ | Es cuenta si coincide con `/^[\d\s+−×÷?=\[\]\/^,]+$/`. Usar `textoRico` (puede traer `[n/d]`). |
| `celda` | Casillas activas en la cuadrícula | Teclado; se comprueba solo al llenar todas | La tecla `,` solo se habilita si `p.esperado` contiene coma. |
| `opcion` | Botones grandes en columna (si un texto pasa de 12 caracteres) o en fila | Toque | `p.opciones` ya vienen en orden; no rebarajar. Teclas 1–4 en el teclado físico. |
| `info` | Solo el texto | Botón "Entendido 👍" | Nunca cuenta como error. |

- **Resaltar**: quitar `.resaltada` de todo y ponerla en `p.resaltar`. En verticales se ve qué columna se está trabajando.
- **Botón 💡 Pista** (siempre visible, nunca penaliza): muestra `p.apoyo` o `MM.diagnostico.pistaPara(p.expresion || p.ayuda.expr)`; si no hay nada, la burbuja dice "Mira las casillas resaltadas: ahí está todo lo que necesitas."
- **Botón 🐢/🐇**: alterna detallado ↔ rápido (no aparece en reto). Si pasa a rápido y el paso actual es omitible, lo salta de inmediato (aplicando sus efectos).
- **Tamaño de celda**: al dibujar y al `resize`, `--celda = clamp(30px, (ancho de .rep-trabajo − 16) / columnas, 56px)` (64px con letra grande).
- **Salir a mitad**: diálogo "¿Salir? Este ejercicio no se guardará (tus estrellas sí)." [Seguir aquí] [Salir].

## 5. Cómo usa el reproductor cada pantalla

### Lección (`pantallas/nivel.js`, ruta `#/nivel/:id`)
```text
nivel ← buscar en MM.CURRICULO; unidad ← su unidad; vertical ← nivel.gen.motor ≠ 'cadena'
resultados ← []
para k = 0..3:
    modo ← decidirModo(k, resultados, nivel, vertical)
    ej ← MM.generar(nivel.gen)
    reproductor con { modo, lugares: nivel.lugares && ajustes.lugares, contador: `${k+1} de 4`, habilidad }
    al terminar: MM.estado.registrarEjercicio(nivel.id, resumen); resultados.push(resumen)
                 mostrar mini-resultado (estrellas del ejercicio) y botón "Siguiente ▶"
al final: estrellasNivel ← redondear(promedio de las estrellas)
          { laminasNuevas, unidadCompletada } ← MM.estado.completarNivel(nivel.id, estrellasNivel)
          pantalla de fin de nivel (02 §3) con las láminas nuevas

decidirModo(k, resultados, nivel, vertical):
    si ajustes.modo = 'detallado': 'detallado'
    si k = 3 y vertical: 'reto'
    si k = 0: nivel.modoInicial || 'detallado'
    si resultados[k-1].errores ≥ 2: 'detallado'
    'rapido'
```

### Reto para saltar (`#/reto/:unidadId`, misma pantalla en modo reto)
3 ejercicios del **último nivel** de la unidad: verticales en modo `reto`, cadenas en `rapido`. Pasa si los 3 terminan con `errores = 0`. Al primer ejercicio con errores se detiene: "Todavía no. ¡Sigue la ruta y llegarás pronto!" → volver al mapa. Si pasa: `MM.estado.saltarHasta(unidadId)` y celebración ("¡Desbloqueaste hasta ➖ Restar prestando!"). Saltar no da láminas.

### Mi cuaderno
Modo detallado, `permitirCambioModo: true`, sin estrellas (solo historial `tipo: 'cuaderno'`). Al terminar: "¿Otra operación?".

### Entrenar
Ver `05`: el reproductor resuelve cada operación del problema dentro del flujo de 5 momentos.

### Demo (`#/demo/:op/:a/:b`, solo para desarrollo)
`op` ∈ `suma|resta|multiplicacion|division`, o `cadena/<nombre>/<arg1>/<arg2>…`. Construye el ejercicio con el motor y lo abre en modo detallado. Con `?modo=rapido` o `?modo=reto` cambia el modo.

## 6. Resumen que entrega `alTerminar`

```js
{ estrellas: 1 | 2 | 3,
  errores: 2,        // respuestas equivocadas en total
  ayudas: 0,         // pasos donde se reveló la respuesta
  pasos: 13,         // pasos mostrados (sin contar omitidos)
  fallos: [{ clase: 'suma-columna', habilidad: 'suma' }],   // un registro por paso fallado
  aprobadoReto: true | false | undefined }
```

## 7. Nombres claros de las clases de error (pantalla Progreso)

| clase | Se muestra como |
|---|---|
| `suma-columna` | Sumar una columna (a veces olvida lo que lleva) |
| `escribir-unidad`, `escribir-lleva` | Saber qué cifra se escribe y cuál se lleva |
| `resta-alcanza`, `prestar`, `prestar-cero` | Pedir prestado (sobre todo con ceros) |
| `resta-columna` | Restar una columna |
| `mult-tabla` | Las tablas de multiplicar |
| `mult-mas-lleva` | Sumar lo que lleva después de multiplicar |
| `mult-ceros-lugar` | Correr un puesto en la segunda fila |
| `division-alcanza`, `division-cociente` | Estimar cuántas veces cabe |
| `division-producto`, `division-resta`, `division-bajar` | Los pasos de la galera |
| `coma`, `completar-ceros`, `contar-decimales`, `fraccion-decimal` | La coma decimal |
| `fraccion-*`, `simplificar-*` | Fracciones |
| `comparar-simbolo`, `valor-cifra`, `redondear-elegir` | Valor posicional y comparación |
| `potencia-significado` | Qué significa una potencia |
| (cualquier otra) | Otros pasos |
