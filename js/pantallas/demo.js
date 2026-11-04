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
      const r = construir(resto);
      if (r.error) { raiz.append(h('p', null, r.error)); return; }
      const cuerpo = h('div', { class: 'columna' });
      raiz.append(cuerpo);
      const reproduce = () => {
        cuerpo.replaceChildren();
        MM.pantallas.demo.actual = MM.reproductor.crear(cuerpo, r.ejercicio, {
          modo, titulo: r.titulo, lugares: true, permitirCambioModo: true, registrar: false,
          alTerminar: res => cuerpo.append(h('div', { class: 'fila' },
            h('button', { class: 'boton secundario', type: 'button', onclick: () => MM.router.ir(location.hash) }, '↻ Otra vez'),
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
