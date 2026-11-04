/* MateMate · ui/visuales-vida.js
   Visuales de la vida diaria: producto con precio, billetes y monedas de Colombia, mini álbum,
   tabla de datos y una operación pequeña (la de la tarjeta de explicación). Se registran en MM.visual. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const MAX_PIEZAS = 12;

  // Producto: tarjeta con emoji grande, nombre y etiqueta amarilla de precio
  MM.visual.registrar('producto', spec => h('div', { class: 'visual producto', 'aria-label': `${spec.nombre}, ${MM.util.pesos(spec.precio)}` },
    h('span', { class: 'emoji-grande', 'aria-hidden': 'true' }, spec.emoji),
    h('span', { class: 'etiqueta' }, spec.nombre),
    h('span', { class: 'precio-etiqueta' }, MM.util.pesos(spec.precio))));

  // Billetes y monedas. Con "monto", se descompone con las piezas más grandes posibles.
  function descomponer(monto) {
    const piezas = [];
    let resto = monto;
    const todas = MM.DATOS.BILLETES.concat(MM.DATOS.MONEDAS).sort((a, b) => b - a);
    todas.forEach(v => {
      while (resto >= v) { piezas.push(v); resto -= v; }
    });
    return piezas;
  }

  function pieza(valor) {
    const billete = MM.DATOS.BILLETES.includes(valor);
    return h('span', {
      class: (billete ? 'billete' : 'moneda') + ' v' + valor,
      'aria-label': MM.util.pesos(valor)
    }, billete ? MM.util.pesos(valor) : MM.util.fmt(valor));
  }

  MM.visual.registrar('dinero', spec => {
    const valores = spec.valores || descomponer(spec.monto);
    const mostrar = valores.slice(0, MAX_PIEZAS);
    const extra = valores.length - mostrar.length;
    const total = valores.reduce((s, v) => s + v, 0);
    return h('div', { class: 'visual dinero', 'aria-label': `Dinero: ${MM.util.pesos(total)}` },
      mostrar.map(pieza),
      extra > 0 ? h('span', { class: 'mas-piezas' }, `+${extra}`) : null);
  });

  // Mini página del álbum: 20 casillas llenas en proporción y el conteo
  MM.visual.registrar('album', spec => {
    const llenas = Math.round((spec.pegadas / spec.total) * 20);
    return h('div', { class: 'visual album', 'aria-label': `${spec.pegadas} de ${spec.total} láminas` },
      h('div', { class: 'mini-pagina' }, Array.from({ length: 20 }, (_, k) => h('span', { class: 'casilla' + (k < llenas ? ' llena' : '') }, k < llenas ? '🃏' : ''))),
      h('p', { class: 'etiqueta' }, `${spec.pegadas} de ${spec.total} pegadas`));
  });

  // Tabla simple de dos columnas
  MM.visual.registrar('tablaDatos', spec => h('div', { class: 'visual tabla-datos', 'aria-label': 'Tabla de datos' },
    h('table', null, h('tbody', null, spec.filas.map(([etiqueta, valor]) => h('tr', null,
      h('th', { scope: 'row' }, etiqueta),
      h('td', { class: 'numero' }, String(valor))))))));

  // Operación pequeña y estática (la de las tarjetas de explicación)
  MM.visual.registrar('operacion', spec => {
    const fn = MM.motor[spec.op];
    if (!fn) return h('span');
    const nums = spec.numeros.map(String);
    const ej = spec.op === 'suma' ? fn(nums) : fn(nums[0], nums[1]);
    const cuadricula = spec.resuelta ? MM.motor.resolverTodo(ej) : ej.cuadricula;
    return h('div', { class: 'visual operacion', 'aria-label': `Operación ${spec.numeros.join(' ')}` },
      MM.cuadriculaVista.dibujar(cuadricula, { estatica: true, lugares: false, celda: 26 }));
  });
})(globalThis.MM = globalThis.MM || {});
