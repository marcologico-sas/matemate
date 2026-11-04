# 05 · Entrenar (problemas de la vida diaria), vueltas y Mi cuaderno

> El banco de problemas ya existe y está probado: `plan/referencia/problemas.js`
> (39 plantillas en 6 temas: 🛒 tienda, 💵 plata y vueltas, 📒 álbum, 🧸 compartir, ⚽ fútbol, 🏆 Mundiales).
> Este documento define **cómo se presentan** y cómo se resuelven en la app.

## 1. Qué problemas aparecen

- Una plantilla está **disponible** si su unidad `desde` está *completada* o *saltada* (así nunca se pide una operación que el niño no ha visto), o si el **modo tutor** (`ajustes.abrirTodo`) está activo.
- Pantalla `#/entrenar`: 6 tarjetas de tema + **🎲 Mezcla**. Cada tarjeta muestra cuántos problemas resolvió. Si un tema no tiene plantillas disponibles: tarjeta gris con "Se abre al terminar ➕ Sumar llevando" (la unidad `desde` más temprana de ese tema).
- Elección del siguiente problema dentro de un tema (o en Mezcla):
  1. Candidatas = disponibles del tema, sin las últimas 3 usadas.
  2. Peso de cada una = `1 + 3 × tasaDeError(habilidad de su primera operación)`, con `tasaDeError = mal / (ok + mal)` de `estado.habilidades` (0 si no hay datos). Las habilidades débiles salen más.
  3. Elegir al azar con esos pesos y crear la instancia con `MM.problemas.crear(plantilla)`.

## 2. Los 5 momentos de un problema (`ui/problema-flujo.js`)

Arriba siempre: indicador ① Entender · ② Operación · ③ Resolver · ④ Responder · ⑤ Vueltas (el ⑤ solo si `instancia.vueltas`). Debajo, **siempre visibles**: los visuales del problema (`instancia.visual`, uno al lado del otro, que bajan de línea en celular) y el enunciado con 🔊.

### ① Entender
- Enunciado con `textoRico`; la **pregunta** (desde el último `¿`) va en negrita.
- Si `vozAuto`, se lee solo. Botón principal: **"Ya entendí ▶"**.

### ② Operación (una vez por cada operación del problema)
- Si hay 2 operaciones, primero se muestra `operacion.pregunta` ("Primero: ¿cuánto cuesta todo?").
- Operaciones básicas: 4 botones grandes **➕ Sumar · ➖ Restar · ✖️ Multiplicar · ➗ Dividir**.
  - Acierto: "¡Eso es!" + `operacion.porque` (refuerza el porqué).
  - Error 1: "Piensa en lo que te preguntan." + `operacion.porque` + la tabla de pistas de abajo.
  - Error 2: se resalta el botón correcto y se explica; cuenta 1 error y sigue.
- Operaciones `cadena:…` (fracciones, promedio): no se pregunta la operación; se muestra `operacion.porque` y **"Vamos ▶"**.
- **Planteamiento**: se muestra grande la cuenta que se va a hacer, con los números formateados (`5.000 − 1.800`); si un número es `'$0'`, se reemplaza por el resultado anterior. En restas y divisiones se agrega: "El número más grande va primero."

Tabla de pistas (se muestra en el error 1, como chips):

| Si te preguntan… | Normalmente es… |
|---|---|
| cuánto es **todo**, **en total**, **juntos** | ➕ sumar |
| cuánto **queda**, **sobra**, **falta**, **cuánto más**, **vueltas** | ➖ restar |
| **cada uno cuesta**, **varios iguales**, **grupos de** | ✖️ multiplicar |
| **repartir**, **partes iguales**, **cuántos grupos**, **cada uno recibe** | ➗ dividir |

### ③ Resolver
```js
const { ejercicio, valor, residuo } = MM.problemas.ejercicioDe(operacion, resultadosPrevios);
```
- `ejercicioDe` ya decide si es **cálculo mental** (números pequeños → cadena `directa` con dibujo) o **vertical** (cuadrícula).
- Se abre el **mismo reproductor** de Aprender: modo `rapido` si la unidad de esa habilidad ya está completada; si no, `detallado`. `permitirCambioModo: true`, `lugares: false`.
- Al terminar: `resultadosPrevios.push(valor)` y se suman sus errores a los del problema. Si hay otra operación, se vuelve a ②.

### ④ Responder
"¿Cuál es la respuesta completa?" con 3 opciones (barajadas):
- Correcta: `instancia.respuesta(valorFinal, { residuo })`.
- Distractor A: la misma frase con el resultado de la **otra** operación sobre los mismos números (suma↔resta, multiplicación→suma, división→multiplicación), si da un natural distinto.
- Distractor B: la frase con `valorFinal + 10^(cifras−1)` (o `+1` si el valor es de una cifra).
- Si el resultado es una fracción `[n/d]`: distractores `[d/n]` y `[n/(n+d)]`.
- Si alguna frase sale repetida, usar `valorFinal × 2`.
- Error: "Fíjate en el número que calculaste: 3.200." y se vuelve a elegir.

### ⑤ Vueltas (solo si `instancia.vueltas`)
Ver §3. Al terminar el problema: estrellas (misma regla del reproductor con los errores de todo el problema), `MM.estado.registrarProblema(tema, resumen)` (cada 5 problemas → lámina) y botones **"Otro problema ▶"** · **"Cambiar de tema"**.

## 3. Actividad "Arma las vueltas" (`ui/vueltas.js`)

Objetivo: practicar el dinero real colombiano y la composición aditiva.
```
┌─────────────────────────────────┐
│ 🧾 Te deben $3.200 de vueltas.   │
│ Arma esa plata con billetes y    │
│ monedas.                         │
│ En la mano: $2.000  [💵2.000]    │  ← tocar una pieza la devuelve
├─────────────────────────────────┤
│ (100) (200) (500) (1.000)        │  ← solo denominaciones ≤ monto
│ [2.000] [5.000] …                │
│ 💡 Pista            [✓ Listo]    │
└─────────────────────────────────┘
```
- Piezas: `MM.DATOS.MONEDAS` (50, 100, 200, 500, 1.000) y `MM.DATOS.BILLETES` (2.000 … 100.000), dibujadas como en el visual `dinero`. Se muestran solo las ≤ monto (y nunca la de 50 si el monto es múltiplo de 100).
- "En la mano" suma en vivo (`U.pesos`).
- **Listo**: exacto → "¡Exacto!"; además, si usó la **menor cantidad de piezas** (el método codicioso es óptimo con estas denominaciones) → "¡Y con la menor cantidad de billetes y monedas!" (+1 estrella extra en el resumen, máximo 3). Si se pasó: "Te pasaste por $300. Quita algo." Si falta: "Faltan $200."
- **💡 Pista**: "Empieza con el billete o la moneda más grande que no se pase: $2.000."

## 4. Mi cuaderno (`pantallas/cuaderno.js`)

Para revisar **las tareas del colegio**: el niño (o su acudiente) escribe la operación y la app la guía paso a paso.

- Dos campos (cajitas de la app, no `<input>`; se escriben con el teclado de la app), cuatro botones de operación, botón **"Resolver paso a paso ▶"**. Tocar un campo lo vuelve el activo.
- Validaciones (mensajes amables, nunca técnicos):

| Operación | Límites | Mensaje si no cumple |
|---|---|---|
| ➕ / ➖ | hasta 7 cifras enteras, hasta 2 decimales | "Usa números de hasta 7 cifras." |
| ➖ | el primero ≥ el segundo | "En la resta, el número de arriba debe ser el mayor." + botón **"Cambiarlos de lugar"** |
| ✖️ | 1.° hasta 5 cifras, 2.° hasta 3 cifras, hasta 2 decimales en total; ninguno 0 | "Prueba con números más pequeños." / "Multiplicar por 0 siempre da 0 😉" |
| ➗ | naturales; divisor de 1 o 2 cifras (1–99); dividendo hasta 6 cifras y ≥ divisor | "El divisor puede tener 1 o 2 cifras." / "El número a repartir debe ser mayor que el divisor." |

- Se construye con `MM.motor.suma([a, b])`, `MM.motor.resta(a, b)`, `MM.motor.multiplicacion(a, b)` o `MM.motor.division(a, b)` dentro de `try/catch` (si el motor lanza error, mostrar "Esa operación todavía no la sé hacer. Prueba con otros números.").
- Reproductor en modo detallado con 🐢/🐇. Sin estrellas; se guarda en el historial como `cuaderno`.

## 5. Cómo agregar más problemas (para después)

Copiar una plantilla de `problemas.js` del mismo tipo y cambiar texto y números. Reglas:
1. Siempre al menos un **visual** de lo que se cuenta.
2. Números que den resultados **naturales** (o fracciones simples), plata en **múltiplos de 100**.
3. Escribir el `porque` de cada operación en palabras de niño.
4. Datos reales solo de `MM.DATOS.MUNDIAL` (hechos verificados); si no, usar equipos y torneos inventados ("tu equipo", "el torneo del barrio").
5. Lenguaje neutro de género; nada de marcas comerciales.
6. Correr `node pruebas/correr.js`: valida automáticamente cada plantilla nueva (crea 60 instancias y las resuelve).
