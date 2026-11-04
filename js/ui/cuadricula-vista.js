/* MateMate · ui/cuadricula-vista.js
   Dibuja la hoja cuadriculada (objeto `cuadricula` del motor) como una cuadrícula CSS.
   dibujar(g, { lugares, estatica, celda, marcas }) devuelve un elemento nuevo; para repintar,
   el reproductor lo reemplaza. marcas = { activas, resaltadas, reveladas, ok, error } con
   listas de ids de celda ("f2c3"). */
(function (MM) {
  'use strict';
  const { h } = MM.dom;

  // Texto de una celda: prefijo pequeño (¹3), valor y coma a la derecha (no ocupa columna)
  function contenidoCelda(c, marcas) {
    const partes = [];
    if (c.prefijo) partes.push(h('span', { class: 'prefijo' }, c.prefijo));
    if (c.valor !== undefined && c.valor !== '') partes.push(h('span', { class: 'valor' }, c.valor));
    if (c.marca === 'bajada') partes.push(h('span', { class: 'marca', 'aria-hidden': 'true' }, '↓'));
    if (c.coma) partes.push(h('span', { class: 'coma', 'aria-hidden': 'true' }, ','));
    return partes;
  }

  function clasesCelda(c, lugares, marcas) {
    const clases = ['celda', 't-' + c.tipo];
    if (lugares && c.lugarK !== undefined) clases.push(MM.util.claseLugar(c.lugarK));
    if (c.tachado) clases.push('tachado');
    if (c.lineaAbajo) clases.push('linea-abajo');
    if (c.lineaIzq) clases.push('linea-izq');
    if (c.tipo === 'entrada' && (c.valor === '' || c.valor === undefined)) clases.push('vacia');
    const id = c.id;
    if (marcas.activas && marcas.activas.includes(id)) clases.push('activa');
    if (marcas.resaltadas && marcas.resaltadas.includes(id)) clases.push('resaltada');
    if (marcas.reveladas && marcas.reveladas.includes(id)) clases.push('revelada');
    if (marcas.ok && marcas.ok.includes(id)) clases.push('ok');
    if (marcas.error && marcas.error.includes(id)) clases.push('error');
    return clases;
  }

  function dibujar(g, opciones) {
    const op = opciones || {};
    const marcas = op.marcas || {};
    const lugares = !!op.lugares;
    const celda = op.celda || 44;
    const filasEl = [];

    // Fila de siglas de los lugares (U, D, C…), en el color de cada lugar
    if (lugares && g.lugar && Object.keys(g.lugar).length) {
      const sig = [];
      for (let col = 0; col < g.columnas; col++) {
        const k = g.lugar[col];
        sig.push(h('div', { class: 'sigla ' + (k !== undefined ? MM.util.claseLugar(k) : ''), 'aria-hidden': 'true' },
          k !== undefined ? MM.util.siglaLugar(k) : ''));
      }
      filasEl.push({ alto: '1.1em', el: sig });
    }

    for (let f = 0; f < g.filas; f++) {
      const esLleva = g.tipoFila && g.tipoFila[f] === 'lleva';
      const celdas = [];
      for (let col = 0; col < g.columnas; col++) {
        const c = g.celdas[MM.cuadricula.id(f, col)];
        if (!c) { celdas.push(h('div', { class: 'celda vacia-fondo', 'aria-hidden': 'true' })); continue; }
        const info = Object.assign({}, c, { lugarK: g.lugar ? g.lugar[col] : undefined });
        const clases = clasesCelda(info, lugares, marcas);
        const nombre = c.valor ? c.valor : (c.tipo === 'entrada' ? 'casilla vacía' : '');
        celdas.push(h('div', {
          class: clases.join(' '), 'data-id': c.id, 'aria-label': nombre || null
        }, contenidoCelda(c, marcas)));
      }
      filasEl.push({ alto: esLleva ? 'calc(var(--celda) * .55)' : 'var(--celda)', el: celdas, lleva: esLleva });
    }

    const alturas = filasEl.map(f => f.alto).join(' ');
    const contenedor = h('div', {
      class: 'cuadricula' + (op.estatica ? ' estatica' : '') + (lugares ? ' con-lugares' : ''),
      role: 'img',
      'aria-label': `Cuadrícula de ${g.filas} filas y ${g.columnas} columnas`,
      style: `--celda:${celda}px;grid-template-columns:repeat(${g.columnas},var(--celda));grid-template-rows:${alturas}`
    });
    filasEl.forEach(f => f.el.forEach(e => contenedor.append(e)));
    return contenedor;
  }

  MM.cuadriculaVista = { dibujar };
})(globalThis.MM = globalThis.MM || {});
