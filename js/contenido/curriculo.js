/* MateMate · contenido/curriculo.js
   La ruta de aprendizaje: bloques → unidades → niveles. Solo datos.
   - tarjetas: la explicación inicial de la unidad (texto corto + visual). Se leen con 🔊.
   - niveles: cada uno genera ejercicios con MM.generar(nivel.gen).
   - lugares: true → la cuadrícula muestra los colores y siglas de los lugares (U, D, C…).
   - modoInicial: 'rapido' → operaciones largas que repiten un algoritmo ya aprendido: empiezan
     sin las mini-operaciones (el niño puede pedir "paso a paso" con un botón).
   Las unidades 'calentamiento' repasan 1.° y 2.°: el niño las puede saltar con el reto. */
(function (MM) {
  'use strict';
  const T = (texto, visual) => ({ texto, visual });
  const N = (id, titulo, gen, extra) => Object.assign({ id, titulo, gen }, extra || {});
  const op = (operacion, numeros) => ({ tipo: 'operacion', op: operacion, numeros, resuelta: true });
  const TODAS = [2, 3, 4, 5, 6, 7, 8, 9, 10];

  MM.BLOQUES = [
    { id: 'calentamiento', titulo: 'Calentamiento', subtitulo: 'Repaso rápido de lo básico', color: 'verde' },
    { id: 'tercero', titulo: 'Tercero', subtitulo: 'DBA de 3.°', color: 'azul' },
    { id: 'cuarto', titulo: 'Cuarto', subtitulo: 'DBA de 4.°', color: 'naranja' },
    { id: 'quinto', titulo: 'Quinto', subtitulo: 'DBA de 5.°', color: 'morado' }
  ];

  MM.CURRICULO = [
    // ===================== CALENTAMIENTO (1.° y 2.°) =====================
    {
      id: 'u00', bloque: 'calentamiento', icono: '🧱', titulo: 'Decenas y unidades', dba: ['Repaso de 1.° y 2.°'],
      tarjetas: [
        T('Contar de uno en uno es lento. Por eso agrupamos de a 10: un grupo de 10 se llama DECENA. Aquí hay 23 huesos de dinosaurio.', { tipo: 'objetos', emoji: '🦴', cantidad: 23 }),
        T('En 23 hay 2 decenas y 3 unidades sueltas.', { tipo: 'bloques', numero: 23 }),
        T('Cada cifra tiene su casa. La de la derecha es la de las unidades (U). La de su izquierda, la de las decenas (D).', { tipo: 'tablaPosicional', numero: 23 })
      ],
      niveles: [
        N('u00n1', '¿Qué cifra está en…?', { motor: 'cadena', tipo: 'cifraEnLugar', cifras: 2 }),
        N('u00n2', 'Descomponer', { motor: 'cadena', tipo: 'descomponer', cifras: 2 }),
        N('u00n3', '¿Cuál es mayor?', { motor: 'cadena', tipo: 'compararNumeros', cifras: 2 })
      ]
    },
    {
      id: 'u01', bloque: 'calentamiento', icono: '🥚', titulo: 'Sumas y restas sin llevar', dba: ['Repaso de 1.° y 2.°'],
      tarjetas: [
        T('Sumar es juntar: 4 dinosaurios y 3 dinosaurios son 7 dinosaurios.', { tipo: 'puntos', grupos: [4, 3], emoji: '🦕' }),
        T('Restar es quitar: si en un nido hay 9 huevos y nacen 4 crías, quedan 5 huevos.', { tipo: 'quitar', total: 9, quitar: 4, emoji: '🥚' }),
        T('Con números de dos cifras se escribe uno debajo del otro: unidades con unidades y decenas con decenas. Siempre se empieza por la derecha.', op('suma', ['42', '35']))
      ],
      niveles: [
        N('u01n1', 'Sumas rápidas hasta 20', { motor: 'cadena', tipo: 'directa', op: '+', max: 20 }),
        N('u01n2', 'Restas rápidas hasta 20', { motor: 'cadena', tipo: 'directa', op: '−', max: 20 }),
        N('u01n3', 'Suma en columna', { motor: 'suma', cifras: [2, 2], llevar: 'no' }, { lugares: true }),
        N('u01n4', 'Resta en columna', { motor: 'resta', cifras: [2, 2], prestar: 'no' }, { lugares: true })
      ]
    },
    {
      id: 'u02', bloque: 'calentamiento', icono: '🐾', titulo: 'Contar de 2 en 2, de 5 en 5 y de 10 en 10', dba: ['Repaso de 2.°'],
      tarjetas: [
        T('Las medias vienen de a 2. Para contar pares: 2, 4, 6, 8…', { tipo: 'serie', valores: [2, 4, 6, 8] }),
        T('Una mano tiene 5 dedos. Para contar manos: 5, 10, 15, 20…', { tipo: 'serie', valores: [5, 10, 15, 20] }),
        T('Multiplicar es sumar grupos iguales: 3 grupos de 5 son 5 + 5 + 5 = 15. Se escribe 3 × 5.', { tipo: 'arreglo', filas: 3, columnas: 5, emoji: '🖐️' })
      ],
      niveles: [
        N('u02n1', 'Series de 2, 5 y 10', { motor: 'cadena', tipo: 'serie', saltos: [2, 5, 10], largo: 4 }),
        N('u02n2', 'Tablas del 2, 5 y 10', { motor: 'cadena', tipo: 'directa', op: '×', tablas: [2, 5, 10] })
      ]
    },

    // ===================== TERCERO =====================
    {
      id: 'u03', bloque: 'tercero', icono: '🦴', titulo: 'Números hasta 9.999', dba: ['3.° DBA 1', '3.° DBA 2', '3.° DBA 3'],
      tarjetas: [
        T('10 decenas forman una centena (100). 10 centenas forman una unidad de mil (1.000).', { tipo: 'bloques', numero: 1234 }),
        T('En 3.482 hay 3 unidades de mil, 4 centenas, 8 decenas y 2 unidades.', { tipo: 'tablaPosicional', numero: 3482 }),
        T('Para comparar, mira primero cuántas cifras tiene cada número. Si tienen las mismas, compara de izquierda a derecha.', { tipo: 'bloquesComparar', a: 4327, b: 4372 }),
        T('Redondear es buscar el número "redondo" más cercano: 347 está más cerca de 350 que de 340.', { tipo: 'recta', min: 340, max: 350, marca: 347 })
      ],
      niveles: [
        N('u03n1', 'El valor de cada cifra', { motor: 'cadena', tipo: 'cifraEnLugar', cifras: 4 }),
        N('u03n2', 'Descomponer', { motor: 'cadena', tipo: 'descomponer', cifras: 4 }),
        N('u03n3', 'Leer números', { motor: 'cadena', tipo: 'leerNumero', cifras: 4 }),
        N('u03n4', 'Escribir números', { motor: 'cadena', tipo: 'escribirNumero', cifras: 4 }),
        N('u03n5', 'Comparar', { motor: 'cadena', tipo: 'compararNumeros', cifras: 4 }),
        N('u03n6', 'Redondear para estimar', { motor: 'cadena', tipo: 'redondear', cifras: 3, lugares: [1, 2] })
      ]
    },
    {
      id: 'u04', bloque: 'tercero', icono: '➕', titulo: 'Sumar llevando', dba: ['3.° DBA 1', '3.° DBA 2'],
      tarjetas: [
        T('Cuando juntas 10 unidades, se cambian por 1 decena. ¡Eso es "llevar"!', { tipo: 'bloques', numero: 12 }),
        T('7 + 5 = 12. Abajo escribes el 2, y el 1 (la decena) se lleva arriba, a la columna de al lado.', op('suma', ['47', '85'])),
        T('Lo que llevas se suma con las cifras de la siguiente columna. ¡No lo olvides!', { tipo: 'puntos', grupos: [1, 4, 8] })
      ],
      niveles: [
        N('u04n1', 'Dos cifras', { motor: 'suma', cifras: [2, 2], llevar: 'si' }, { lugares: true }),
        N('u04n2', 'Tres cifras', { motor: 'suma', cifras: [3, 3], llevar: 'si' }, { lugares: true }),
        N('u04n3', 'Cuatro cifras', { motor: 'suma', cifras: [4, 4], llevar: 'si' }),
        N('u04n4', 'Tres sumandos', { motor: 'suma', cifras: [3, 3, 2], llevar: 'si' })
      ]
    },
    {
      id: 'u05', bloque: 'tercero', icono: '➖', titulo: 'Restar prestando', dba: ['3.° DBA 1', '3.° DBA 2'],
      tarjetas: [
        T('32 son 3 decenas y 2 unidades. Si cambiamos 1 decena por 10 unidades, quedan 2 decenas y 12 unidades. ¡Es el mismo número!', { tipo: 'bloques', numero: 32 }),
        T('Si arriba hay menos que abajo, la vecina de la izquierda presta. Se tacha, se escribe arriba lo que le queda, y la que recibe se pone un 1 adelante.', op('resta', ['52', '27'])),
        T('Si la vecina tiene 0, no puede prestar: se le pide a la siguiente. El 0 recibe 10, presta 1 y queda en 9.', op('resta', ['503', '178']))
      ],
      niveles: [
        N('u05n1', 'Dos cifras', { motor: 'resta', cifras: [2, 2], prestar: 'si' }, { lugares: true }),
        N('u05n2', 'Tres cifras', { motor: 'resta', cifras: [3, 3], prestar: 'si' }, { lugares: true }),
        N('u05n3', 'Cuatro cifras', { motor: 'resta', cifras: [4, 3], prestar: 'si' }),
        N('u05n4', 'Con ceros, como las vueltas', { motor: 'resta', cifras: [4, 3], prestar: 'si', ceros: true })
      ]
    },
    {
      id: 'u06', bloque: 'tercero', icono: '✖️', titulo: 'Las tablas de multiplicar', dba: ['3.° DBA 1', '3.° DBA 2'],
      tarjetas: [
        T('4 × 3 son 4 filas de 3. Si cuentas todos los huevos, son 12.', { tipo: 'arreglo', filas: 4, columnas: 3, emoji: '🥚' }),
        T('El orden no cambia el resultado: 4 × 3 = 3 × 4.', { tipo: 'arreglo', filas: 3, columnas: 4, emoji: '🥚' }),
        T('Trucos: por 2 es el doble. Por 5 es la mitad de por 10. Por 9 es por 10 menos una vez. Por 10 se agrega un 0.', { tipo: 'tabla', n: 9, hasta: 10 })
      ],
      niveles: [
        N('u06n1', 'Tablas del 2 al 5', { motor: 'cadena', tipo: 'directa', op: '×', tablas: [2, 3, 4, 5] }),
        N('u06n2', 'Tablas del 6 al 9', { motor: 'cadena', tipo: 'directa', op: '×', tablas: [6, 7, 8, 9] }),
        N('u06n3', 'Todas mezcladas', { motor: 'cadena', tipo: 'directa', op: '×', tablas: TODAS })
      ]
    },
    {
      id: 'u07', bloque: 'tercero', icono: '🧮', titulo: 'Multiplicar por una cifra', dba: ['3.° DBA 2'],
      tarjetas: [
        T('Para hacer 23 × 3, multiplicas cada cifra de arriba por el 3, empezando por la derecha.', op('multiplicacion', ['23', '3'])),
        T('Si da 10 o más, escribes la última cifra y llevas la otra, como en la suma. Lo que llevas se suma DESPUÉS de multiplicar.', op('multiplicacion', ['47', '6']))
      ],
      niveles: [
        N('u07n1', 'Sin llevar', { motor: 'multiplicacion', cifras: [2, 1], llevar: 'no' }, { lugares: true }),
        N('u07n2', 'Llevando', { motor: 'multiplicacion', cifras: [2, 1], llevar: 'si' }, { lugares: true }),
        N('u07n3', 'Tres cifras', { motor: 'multiplicacion', cifras: [3, 1], llevar: 'si' })
      ]
    },
    {
      id: 'u08', bloque: 'tercero', icono: '➗', titulo: 'Dividir: repartir en partes iguales', dba: ['3.° DBA 1', '3.° DBA 2'],
      tarjetas: [
        T('Dividir es repartir en partes iguales. 12 hojas de helecho entre 3 crías: a cada una le tocan 4.', { tipo: 'reparto', total: 12, entre: 3, emoji: '🌿' }),
        T('Dividir es lo contrario de multiplicar: 12 ÷ 3 = 4 porque 4 × 3 = 12.', { tipo: 'tabla', n: 3, hasta: 10, marca: 12 }),
        T('A veces sobra: 14 ÷ 3 = 4 y sobran 2. Lo que sobra se llama residuo y siempre es menor que el divisor.', { tipo: 'reparto', total: 14, entre: 3, emoji: '🌿' }),
        T('En el cuaderno: lo que se reparte va a la izquierda, el divisor a la derecha y el resultado (cociente) debajo del divisor.', op('division', ['84', '4']))
      ],
      niveles: [
        N('u08n1', 'Repartir', { motor: 'cadena', tipo: 'directa', op: '÷', tablas: [2, 3, 4, 5] }),
        N('u08n2', 'En la galera, exacta', { motor: 'division', cifras: [2, 1], residuo: 'no', ceroCociente: false }),
        N('u08n3', 'Cuando sobra algo', { motor: 'division', cifras: [2, 1], residuo: 'si', ceroCociente: false })
      ]
    },
    {
      id: 'u09', bloque: 'tercero', icono: '🍕', titulo: 'Fracciones: partes de un todo', dba: ['Estándares 1.°–3.°', 'Prepara 4.° DBA 1'],
      tarjetas: [
        T('Una fracción es una parte de algo que se partió en partes IGUALES.', { tipo: 'fraccion', n: 1, d: 4, forma: 'circulo' }),
        T('El número de abajo (denominador) dice en cuántas partes se partió. El de arriba (numerador) dice cuántas tomamos: [3/4].', { tipo: 'fraccion', n: 3, d: 4, forma: 'circulo' }),
        T('[1/2] es la mitad, [1/3] es un tercio y [1/4] es un cuarto.', { tipo: 'fracciones', items: [{ n: 1, d: 2 }, { n: 1, d: 3 }, { n: 1, d: 4 }], signo: '' })
      ],
      niveles: [
        N('u09n1', '¿Qué fracción está pintada?', { motor: 'cadena', tipo: 'fraccionDeFigura', maxDen: 8 }),
        N('u09n2', 'La mitad y la cuarta parte', { motor: 'cadena', tipo: 'fraccionDeCantidad', dens: [2, 4], maxTotal: 20 })
      ]
    },

    // ===================== CUARTO =====================
    {
      id: 'u10', bloque: 'cuarto', icono: '🦕', titulo: 'Números hasta 999.999', dba: ['4.° DBA 2'],
      tarjetas: [
        T('Después de las unidades de mil vienen las decenas de mil y las centenas de mil. El punto separa de tres en tres: 245.380.', { tipo: 'tablaPosicional', numero: 245380 }),
        T('Se lee por grupos: 245.380 se lee "doscientos cuarenta y cinco MIL trescientos ochenta".', { tipo: 'tablaPosicional', numero: 245380 })
      ],
      niveles: [
        N('u10n1', 'El valor de cada cifra', { motor: 'cadena', tipo: 'cifraEnLugar', cifras: 6 }),
        N('u10n2', 'Leer números grandes', { motor: 'cadena', tipo: 'leerNumero', cifras: 6 }),
        N('u10n3', 'Escribir números grandes', { motor: 'cadena', tipo: 'escribirNumero', cifras: 5 }),
        N('u10n4', 'Comparar', { motor: 'cadena', tipo: 'compararNumeros', cifras: 6 }),
        N('u10n5', 'Redondear a los miles', { motor: 'cadena', tipo: 'redondear', cifras: 5, lugares: [3] })
      ]
    },
    {
      id: 'u11', bloque: 'cuarto', icono: '💰', titulo: 'Sumas y restas grandes', dba: ['4.° DBA 2'],
      tarjetas: [
        T('Con números grandes se hace igual: columna por columna, de derecha a izquierda.', op('suma', ['24350', '18475'])),
        T('Para dar las vueltas de un billete de $50.000 hay que prestar a través de muchos ceros. ¡Ya sabes cómo!', op('resta', ['50000', '12700']))
      ],
      niveles: [
        N('u11n1', 'Sumar con 5 cifras', { motor: 'suma', cifras: [5, 5], llevar: 'si' }, { modoInicial: 'rapido' }),
        N('u11n2', 'Tres sumandos grandes', { motor: 'suma', cifras: [5, 4, 3], llevar: 'si' }, { modoInicial: 'rapido' }),
        N('u11n3', 'Restar con 5 cifras', { motor: 'resta', cifras: [5, 5], prestar: 'si' }, { modoInicial: 'rapido' }),
        N('u11n4', 'Restar con muchos ceros', { motor: 'resta', cifras: [5, 4], prestar: 'si', ceros: true }, { modoInicial: 'rapido' })
      ]
    },
    {
      id: 'u12', bloque: 'cuarto', icono: '✖️', titulo: 'Multiplicar por dos cifras', dba: ['4.° DBA 2'],
      tarjetas: [
        T('34 × 12 es lo mismo que 34 × 2 más 34 × 10. Por eso salen dos filas de resultados.', { tipo: 'arreglo', filas: 3, columnas: 4 }),
        T('La segunda fila empieza con un 0, porque ahí multiplicamos por las decenas. Al final se suman las dos filas.', op('multiplicacion', ['34', '12']))
      ],
      niveles: [
        N('u12n1', 'Dos cifras por dos cifras', { motor: 'multiplicacion', cifras: [2, 2] }),
        N('u12n2', 'Tres cifras por dos cifras', { motor: 'multiplicacion', cifras: [3, 2] }, { modoInicial: 'rapido' })
      ]
    },
    {
      id: 'u13', bloque: 'cuarto', icono: '➗', titulo: 'Dividir números grandes', dba: ['4.° DBA 2'],
      tarjetas: [
        T('Primero mira si la primera cifra alcanza. Si no alcanza, toma dos cifras.', op('division', ['156', '3'])),
        T('Cada vuelta tiene 4 pasos: ¿cuántas veces cabe?, multiplica, resta y baja la siguiente cifra.', { tipo: 'tabla', n: 3, hasta: 10 }),
        T('Si el divisor no cabe, va un 0 en el cociente y se baja otra cifra.', op('division', ['612', '3']))
      ],
      niveles: [
        N('u13n1', 'Tres cifras, exacta', { motor: 'division', cifras: [3, 1], residuo: 'no', ceroCociente: false }),
        N('u13n2', 'Tres cifras, con residuo', { motor: 'division', cifras: [3, 1], residuo: 'si', ceroCociente: false }),
        N('u13n3', 'Con un 0 en el cociente', { motor: 'division', cifras: [3, 1], ceroCociente: true }),
        N('u13n4', 'Cuatro cifras', { motor: 'division', cifras: [4, 1] }, { modoInicial: 'rapido' })
      ]
    },
    {
      id: 'u14', bloque: 'cuarto', icono: '🔁', titulo: 'Múltiplos: las tablas por dentro', dba: ['Apoyo para fracciones (4.° DBA 1 y 3)'],
      tarjetas: [
        T('Los múltiplos de 4 son los números de su tabla: 4, 8, 12, 16…', { tipo: 'tabla', n: 4, hasta: 10 }),
        T('12 es múltiplo de 4 porque 12 ÷ 4 es exacta: no sobra nada.', { tipo: 'reparto', total: 12, entre: 4 }),
        T('Un múltiplo común está en dos tablas a la vez: el 12 está en la del 4 y en la del 6.', { tipo: 'listas', listas: [{ titulo: 'Tabla del 4', valores: [4, 8, 12, 16, 20, 24] }, { titulo: 'Tabla del 6', valores: [6, 12, 18, 24, 30, 36] }] })
      ],
      niveles: [
        N('u14n1', '¿Está en la tabla?', { motor: 'cadena', tipo: 'esMultiplo', tablas: TODAS }),
        N('u14n2', 'Múltiplo común', { motor: 'cadena', tipo: 'multiploComun', max: 10 })
      ]
    },
    {
      id: 'u15', bloque: 'cuarto', icono: '🍫', titulo: 'Fracciones', dba: ['4.° DBA 1', '4.° DBA 3'],
      tarjetas: [
        T('Una fracción sirve para tomar parte de una cantidad: [1/4] de 12 es repartir 12 en 4 grupos y tomar uno.', { tipo: 'grupos', emoji: '🦴', grupos: 4, porGrupo: 3, marcar: 1 }),
        T('Fracciones equivalentes valen lo mismo aunque se vean distintas: [1/2] = [2/4].', { tipo: 'fracciones', items: [{ n: 1, d: 2 }, { n: 2, d: 4 }], signo: '=' }),
        T('Simplificar es dividir arriba y abajo entre el mismo número: [6/8] = [3/4].', { tipo: 'fracciones', items: [{ n: 6, d: 8 }, { n: 3, d: 4 }], signo: '=' }),
        T('Con el mismo denominador se suma solo lo de arriba: [2/7] + [3/7] = [5/7].', { tipo: 'fracciones', items: [{ n: 2, d: 7 }, { n: 3, d: 7 }], signo: '+' })
      ],
      niveles: [
        N('u15n1', '¿Qué fracción es?', { motor: 'cadena', tipo: 'fraccionDeFigura', maxDen: 12 }),
        N('u15n2', 'Fracción de una cantidad', { motor: 'cadena', tipo: 'fraccionDeCantidad', dens: [2, 3, 4, 5, 6], maxTotal: 36 }),
        N('u15n3', 'Fracciones equivalentes', { motor: 'cadena', tipo: 'fraccionEquivalente', maxDen: 12 }),
        N('u15n4', 'Simplificar', { motor: 'cadena', tipo: 'simplificar', maxDen: 24 }),
        N('u15n5', 'Comparar', { motor: 'cadena', tipo: 'compararFracciones', modos: ['mismoDen', 'mismoNum'] }),
        N('u15n6', 'Sumar y restar (igual denominador)', { motor: 'cadena', tipo: 'sumaFracciones', den: 'igual', signo: 'mixto', maxDen: 12 })
      ]
    },
    {
      id: 'u16', bloque: 'cuarto', icono: '📏', titulo: 'Decimales: décimas y centésimas', dba: ['4.° DBA 2', '4.° DBA 3'],
      tarjetas: [
        T('Si partes una unidad en 10 partes, cada parte es una décima: [1/10] = 0,1.', { tipo: 'fraccion', n: 1, d: 10, forma: 'barra' }),
        T('En 100 partes, cada una es una centésima: [1/100] = 0,01. Un metro tiene 100 centímetros: 0,25 m son 25 cm.', { tipo: 'fraccion', n: 25, d: 100, forma: 'cuadricula100' }),
        T('Para sumar o restar decimales, las comas van una debajo de la otra.', op('suma', ['3,5', '12,25']))
      ],
      niveles: [
        N('u16n1', 'Décimas con coma', { motor: 'cadena', tipo: 'fraccionADecimal', den: 10 }),
        N('u16n2', 'Centésimas con coma', { motor: 'cadena', tipo: 'fraccionADecimal', den: 100 }),
        N('u16n3', 'Sumar decimales', { motor: 'suma', cifras: [2, 1], decimales: 2 }),
        N('u16n4', 'Restar decimales', { motor: 'resta', cifras: [2, 1], decimales: 2 })
      ]
    },
    {
      id: 'u17', bloque: 'cuarto', icono: '🔮', titulo: 'Patrones y secuencias', dba: ['4.° DBA 8'],
      tarjetas: [
        T('Una secuencia sigue una regla. 3, 7, 11, 15… suma 4 cada vez.', { tipo: 'serie', valores: [3, 7, 11, 15] }),
        T('Hay reglas que multiplican: 2, 4, 8, 16… se multiplica por 2 cada vez.', { tipo: 'serie', valores: [2, 4, 8, 16] })
      ],
      niveles: [
        N('u17n1', 'Secuencias que suben', { motor: 'cadena', tipo: 'serie', saltos: [3, 4, 6, 7, 8, 9, 11, 12, 15, 25], largo: 4 }),
        N('u17n2', 'Secuencias que bajan', { motor: 'cadena', tipo: 'serie', saltos: [3, 4, 5, 10, 25], largo: 4, decreciente: true }),
        N('u17n3', 'Secuencias que multiplican', { motor: 'cadena', tipo: 'serie', multiplicativa: true, largo: 4 })
      ]
    },

    // ===================== QUINTO =====================
    {
      id: 'u18', bloque: 'quinto', icono: '☄️', titulo: 'Millones', dba: ['5.° DBA 1'],
      tarjetas: [
        T('Mil veces mil es un millón: 1.000.000. ¡Tiene 6 ceros!', { tipo: 'tablaPosicional', numero: 1000000 }),
        T('Los últimos dinosaurios gigantes vivieron hace unos 66.000.000 de años: sesenta y seis millones. ¡Eso es muchísimo tiempo!', { tipo: 'tablaPosicional', numero: 66000000 }),
        T('Se lee por grupos de tres: 3.450.200 se lee "tres millones cuatrocientos cincuenta mil doscientos".', { tipo: 'tablaPosicional', numero: 3450200 })
      ],
      niveles: [
        N('u18n1', 'Leer millones', { motor: 'cadena', tipo: 'leerNumero', cifras: 7 }),
        N('u18n2', 'Escribir millones', { motor: 'cadena', tipo: 'escribirNumero', cifras: 7 }),
        N('u18n3', 'Comparar', { motor: 'cadena', tipo: 'compararNumeros', cifras: 7 }),
        N('u18n4', 'Redondear', { motor: 'cadena', tipo: 'redondear', cifras: 6, lugares: [3, 4] })
      ]
    },
    {
      id: 'u19', bloque: 'quinto', icono: '🧮', titulo: 'Multiplicar por tres cifras', dba: ['5.° DBA 2'],
      tarjetas: [
        T('Con tres cifras abajo salen tres filas: la segunda empieza con un 0 y la tercera con dos ceros. Al final se suman.', op('multiplicacion', ['215', '123']))
      ],
      niveles: [
        N('u19n1', 'Tres por tres cifras', { motor: 'multiplicacion', cifras: [3, 3] }, { modoInicial: 'rapido' }),
        N('u19n2', 'Cuatro por tres cifras', { motor: 'multiplicacion', cifras: [4, 3] }, { modoInicial: 'rapido' })
      ]
    },
    {
      id: 'u20', bloque: 'quinto', icono: '➗', titulo: 'Dividir entre dos cifras', dba: ['5.° DBA 2'],
      tarjetas: [
        T('Con dos cifras en el divisor, primero tomas dos cifras del dividendo. Si no alcanza, tomas tres.', op('division', ['744', '24'])),
        T('Para saber cuántas veces cabe, usa la tabla del divisor. Está en el botón 💡.', { tipo: 'tabla', n: 24, hasta: 10 })
      ],
      niveles: [
        N('u20n1', 'Tres cifras, exacta', { motor: 'division', cifras: [3, 2], residuo: 'no', divisorMax: 25 }),
        N('u20n2', 'Tres cifras', { motor: 'division', cifras: [3, 2] }),
        N('u20n3', 'Cuatro cifras', { motor: 'division', cifras: [4, 2] }, { modoInicial: 'rapido' })
      ]
    },
    {
      id: 'u21', bloque: 'quinto', icono: '🍕', titulo: 'Operaciones con fracciones', dba: ['5.° DBA 1', '5.° DBA 3'],
      tarjetas: [
        T('Para sumar fracciones con distinto denominador, primero se cambian a pedazos del mismo tamaño.', { tipo: 'fracciones', items: [{ n: 1, d: 2 }, { n: 1, d: 3 }], signo: '+' }),
        T('El denominador común se busca en las tablas de los dos denominadores.', { tipo: 'listas', listas: [{ titulo: 'Tabla del 2', valores: [2, 4, 6, 8, 10] }, { titulo: 'Tabla del 3', valores: [3, 6, 9, 12, 15] }] }),
        T('Para multiplicar fracciones: arriba por arriba y abajo por abajo.', { tipo: 'fracciones', items: [{ n: 2, d: 3 }, { n: 3, d: 4 }], signo: '×' })
      ],
      niveles: [
        N('u21n1', 'Sumar con distinto denominador', { motor: 'cadena', tipo: 'sumaFracciones', den: 'distinto', signo: '+', maxDen: 12 }),
        N('u21n2', 'Restar con distinto denominador', { motor: 'cadena', tipo: 'sumaFracciones', den: 'distinto', signo: '−', maxDen: 12 }),
        N('u21n3', 'Comparar y ordenar', { motor: 'cadena', tipo: 'compararFracciones', modos: ['distinto'] }),
        N('u21n4', 'Multiplicar fracciones', { motor: 'cadena', tipo: 'multiplicarFracciones', maxDen: 6 }),
        N('u21n5', 'Fracción de una cantidad', { motor: 'cadena', tipo: 'fraccionDeCantidad', dens: [3, 4, 5, 6, 8, 10], maxTotal: 100 })
      ]
    },
    {
      id: 'u22', bloque: 'quinto', icono: '📐', titulo: 'Multiplicar decimales', dba: ['4.° DBA 2', '5.° DBA 2'],
      tarjetas: [
        T('Se multiplica como si no hubiera coma. Al final cuentas las cifras que había después de la coma y la pones en el resultado.', op('multiplicacion', ['2,35', '4']))
      ],
      niveles: [
        N('u22n1', 'Una cifra decimal', { motor: 'multiplicacion', cifras: [1, 1], decimales: 1 }),
        N('u22n2', 'Dos cifras decimales', { motor: 'multiplicacion', cifras: [2, 1], decimales: 2 }, { modoInicial: 'rapido' })
      ]
    },
    {
      id: 'u23', bloque: 'quinto', icono: '⚡', titulo: 'Potencias', dba: ['5.° DBA 1', '5.° DBA 2'],
      tarjetas: [
        T('5^2 quiere decir 5 × 5. El número pequeño dice cuántas veces se multiplica el 5 por sí mismo.', { tipo: 'arreglo', filas: 5, columnas: 5 }),
        T('5^2 se lee "cinco al cuadrado" y 2^3 se lee "dos al cubo".', { tipo: 'potencia', base: 2, exp: 3 }),
        T('Las potencias de 10 son fáciles: 10^3 = 1.000, un 1 con tres ceros.', { tipo: 'potencia', base: 10, exp: 3 })
      ],
      niveles: [
        N('u23n1', 'Al cuadrado', { motor: 'cadena', tipo: 'potencia', bases: [2, 3, 4, 5, 6, 7, 8, 9, 10], exps: [2] }),
        N('u23n2', 'Al cubo', { motor: 'cadena', tipo: 'potencia', bases: [2, 3, 4, 5], exps: [3] }),
        N('u23n3', 'Potencias más grandes', { motor: 'cadena', tipo: 'potencia', bases: [2, 3, 10], exps: [4, 5] })
      ]
    },
    {
      id: 'u24', bloque: 'quinto', icono: '📊', titulo: 'El promedio', dba: ['5.° DBA 11'],
      tarjetas: [
        T('El promedio reparte todo en partes iguales. Si en 4 partidos hiciste 2, 3, 1 y 2 goles, el promedio es 2 goles por partido.', { tipo: 'barras', valores: [2, 3, 1, 2], etiqueta: 'goles' }),
        T('Primero sumas todos los datos y después divides entre la cantidad de datos.', { tipo: 'barras', valores: [2, 3, 1, 2], etiqueta: 'goles', mostrarPromedio: true })
      ],
      niveles: [
        N('u24n1', 'Tres datos', { motor: 'cadena', tipo: 'promedio', datos: 3, max: 9 }),
        N('u24n2', 'Cuatro datos', { motor: 'cadena', tipo: 'promedio', datos: 4, max: 12 }),
        N('u24n3', 'Cinco datos', { motor: 'cadena', tipo: 'promedio', datos: 5, max: 20 })
      ]
    }
  ];
})(globalThis.MM = globalThis.MM || {});
