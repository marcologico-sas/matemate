/* MateMate · pantallas/demo.js
   Solo para desarrollo: #/demo/suma/347/285, #/demo/resta/503/178, #/demo/division/7452/23,
   #/demo/cadena/<nombre>/<args…>. Parámetro ?modo=rapido|reto. Abre el reproductor directamente. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const SIMBOLO = { suma: '+', resta: '−', multiplicacion: '×', division: '÷' };

  // Números del camino: "12,5" queda como texto (coma decimal); "3" también es texto válido
  const numeroOTexto = s => (/^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s);

  function construir(resto) {
    const [op, ...args] = resto;
    if (op === 'cadena') {
      const [nombre, ...valores] = args;
      const fn = MM.motor.cadenas && MM.motor.cadenas[nombre];
      if (!fn) return { error: `No conozco la cadena "${nombre}".` };
      return { ejercicio: fn(...valores.map(numeroOTexto)), titulo: nombre };
    }
    if (op === 'suma') {
      if (args.length < 2) return { error: 'Escribe al menos dos sumandos.' };
      return { ejercicio: MM.motor.suma(args), titulo: args.join(' + ') };
    }
    if (['resta', 'multiplicacion', 'division'].includes(op) && args.length === 2) {
      return { ejercicio: MM.motor[op](args[0], args[1]), titulo: `${args[0]} ${SIMBOLO[op]} ${args[1]}` };
    }
    return { error: 'Ruta de demo no reconocida. Prueba #/demo/suma/347/285' };
  }

  // Galería de todo el catálogo de dibujos con casos límite (#/demo/visuales)
  const EJEMPLOS = [
    ['objetos 7', { tipo: 'objetos', emoji: '⚽', cantidad: 7 }], ['objetos 45', { tipo: 'objetos', emoji: '⚽', cantidad: 45 }],
    ['objetos 347', { tipo: 'objetos', emoji: '⚽', cantidad: 347 }],
    ['puntos', { tipo: 'puntos', grupos: [4, 3], emoji: '⚽' }], ['quitar', { tipo: 'quitar', total: 9, quitar: 4, emoji: '🍬' }],
    ['quitar 45', { tipo: 'quitar', total: 45, quitar: 8 }], ['comparar', { tipo: 'comparar', a: 12, b: 7 }],
    ['arreglo', { tipo: 'arreglo', filas: 3, columnas: 5, emoji: '🖐️' }], ['tabla 23 hasta 74', { tipo: 'tabla', n: 23, hasta: 10, marca: 74 }],
    ['bloques 2.345', { tipo: 'bloques', numero: 2345 }], ['tablaPosicional 23', { tipo: 'tablaPosicional', numero: 23 }],
    ['tablaPosicional oculto', { tipo: 'tablaPosicional', numero: 4087, oculto: true }],
    ['bloquesComparar', { tipo: 'bloquesComparar', a: 1520, b: 980 }], ['recta', { tipo: 'recta', min: 0, max: 100, marca: 35 }],
    ['serie', { tipo: 'serie', valores: [2, 4, 6, 8] }],
    ['fracción círculo', { tipo: 'fraccion', n: 3, d: 4, forma: 'circulo', emoji: '🍕' }],
    ['fracción barra', { tipo: 'fraccion', n: 2, d: 5, forma: 'barra' }],
    ['fracción 100', { tipo: 'fraccion', n: 37, d: 100, forma: 'cuadricula100' }],
    ['fracciones', { tipo: 'fracciones', items: [{ n: 1, d: 2 }, { n: 1, d: 3 }], signo: '+' }],
    ['grupos', { tipo: 'grupos', emoji: '🥚', grupos: 3, porGrupo: 3000, marcar: 1 }],
    ['grupos sin cajas', { tipo: 'grupos', emoji: '⚽', grupos: 3, porGrupo: 4, ocultarGrupos: true }],
    ['listas', { tipo: 'listas', listas: [{ titulo: 'Tabla del 2', valores: [2, 4, 6] }, { titulo: 'Tabla del 3', valores: [3, 6, 9] }] }],
    ['potencia', { tipo: 'potencia', base: 2, exp: 5 }], ['barras', { tipo: 'barras', valores: [4, 6, 3], etiqueta: 'goles', mostrarPromedio: true }],
    ['reparto', { tipo: 'reparto', total: 12, entre: 3, emoji: '🍪' }], ['personas 45', { tipo: 'personas', cantidad: 45 }],
    ['producto', { tipo: 'producto', emoji: '🥖', nombre: 'Pan', precio: 700 }],
    ['tamaños', { tipo: 'tamanos', items: [{ emoji: '🦕', nombre: 'Argentinosaurio', largo: 35 }, { emoji: '🦖', nombre: 'Velociraptor', largo: 2 }] }],
    ['dinero 3200', { tipo: 'dinero', monto: 3200 }], ['dinero 100.000', { tipo: 'dinero', monto: 100000 }],
    ['álbum', { tipo: 'album', total: 40, pegadas: 12 }],
    ['tablaDatos', { tipo: 'tablaDatos', filas: [['Lunes', 12], ['Martes', 9]] }],
    ['operación', { tipo: 'operacion', op: 'suma', numeros: ['42', '35'], resuelta: true }]
  ];

  function galeria() {
    return h('section', { class: 'galeria' }, h('h2', null, 'Catálogo de dibujos'),
      h('div', { class: 'galeria-grid' }, EJEMPLOS.map(([nombre, spec]) => h('figure', { class: 'tarjeta galeria-item' },
        MM.visual.render(spec), h('figcaption', { class: 'etiqueta' }, nombre)))));
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.demo = {
    mostrar(params, raiz) {
      const resto = params.resto || [];
      const modo = ['rapido', 'reto'].includes(params.query && params.query.get('modo')) ? params.query.get('modo') : 'detallado';
      const barra = h('div', { class: 'barra-superior' },
        h('a', { class: 'boton fantasma', href: '#/' }, '← Volver'),
        h('div', { class: 'titulo' }, 'Demo'),
        h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠'));
      raiz.append(barra);
      if (resto[0] === 'visuales') { raiz.append(galeria()); return; }
      const r = construir(resto);
      if (r.error) { raiz.append(h('p', null, r.error)); return; }
      const cuerpo = h('div', { class: 'columna' });
      raiz.append(cuerpo);
      const reproduce = () => {
        cuerpo.replaceChildren();
        MM.pantallas.demo.actual = MM.reproductor.crear(cuerpo, r.ejercicio, {
          modo, titulo: r.titulo, lugares: true, permitirCambioModo: true, registrar: false,
          alTerminar: res => cuerpo.append(h('div', { class: 'fila' },
            h('button', { class: 'boton secundario', type: 'button', onclick: () => MM.router.ir(MM.router.actual()) }, '↻ Otra vez'),
            h('span', null, `Estrellas: ${res.estrellas} · errores: ${res.errores} · pasos: ${res.pasos}`)))
        });
      };
      reproduce();
    },
    salir() {
      if (MM.pantallas.demo.actual && MM.pantallas.demo.actual.destruir) MM.pantallas.demo.actual.destruir();
      MM.pantallas.demo.actual = null;
    }
  };
})(globalThis.MM = globalThis.MM || {});
