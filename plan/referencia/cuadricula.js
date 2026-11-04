/* MateMate · motor/cuadricula.js
   Modelo de la "hoja cuadriculada" donde se escriben las operaciones verticales.
   Una cuadrícula es un objeto plano (se puede clonar con JSON):
     { filas, columnas, celdas: { "f2c3": Celda }, tipoFila: { 0: 'lleva' }, lugar: { col: k } }
   Celda: { id, fila, col, tipo, valor, tachado?, prefijo?, coma?, marca?, lineaAbajo?, lineaIzq? }
     tipo: 'fijo' (cifra dada) | 'entrada' (la escribe el niño) | 'lleva' (casilla pequeña de llevadas/préstamos)
           | 'signo' (+ − ×) | 'vacia' (solo sirve para dibujar líneas) */
(function (MM) {
  'use strict';

  function crear(filas, columnas) {
    return { filas, columnas, celdas: {}, tipoFila: {}, lugar: {} };
  }
  function id(f, c) { return 'f' + f + 'c' + c; }

  // Crea la celda si no existe y le mezcla las propiedades. Devuelve el id.
  function poner(g, f, c, props) {
    const k = id(f, c);
    if (!g.celdas[k]) g.celdas[k] = { id: k, fila: f, col: c, tipo: 'vacia', valor: '' };
    Object.assign(g.celdas[k], props);
    return k;
  }

  // Escribe un número partido ({ent, dec}) alineado por lugares, con d decimales en total.
  // Las cifras decimales que le faltan quedan como casillas 'entrada' (para completar con 0).
  // Devuelve los ids de esas casillas vacías, de izquierda a derecha.
  function ponerNumero(g, f, colDe, parte, d) {
    const dados = parte.ent + parte.dec;
    const faltan = d - parte.dec.length;
    for (let i = 0; i < dados.length; i++) {
      poner(g, f, colDe(dados.length - 1 - i + faltan), { tipo: 'fijo', valor: dados[i] });
    }
    const vacias = [];
    for (let pos = faltan - 1; pos >= 0; pos--) vacias.push(poner(g, f, colDe(pos), { tipo: 'entrada' }));
    if (d > 0) g.celdas[id(f, colDe(d))].coma = true;
    return vacias;
  }

  // Efectos que el reproductor aplica al iniciar o al acertar un paso.
  function aplicarEfecto(g, e) {
    if (e.limpiarFila !== undefined) {
      Object.values(g.celdas).forEach(c => {
        if (c.fila === e.limpiarFila && c.tipo === 'lleva') { c.valor = ''; c.prefijo = ''; c.tachado = false; }
      });
      return;
    }
    const c = g.celdas[e.celda];
    if (e.valor !== undefined) c.valor = e.valor;
    if (e.tachar) c.tachado = true;
    if (e.prefijo !== undefined) c.prefijo = e.prefijo;
    if (e.coma) c.coma = true;
    if (e.marca) c.marca = e.marca;
  }

  // Lee las cifras escritas en una fila, de izquierda a derecha, con la coma si la hay.
  function leerFila(g, f, desdeCol) {
    return Object.values(g.celdas)
      .filter(c => c.fila === f && c.col >= (desdeCol || 0) && /^\d$/.test(c.valor))
      .sort((a, b) => a.col - b.col)
      .map(c => c.valor + (c.coma ? ',' : ''))
      .join('')
      .replace(/,$/, '');
  }

  function clonar(g) { return JSON.parse(JSON.stringify(g)); }

  MM.cuadricula = { crear, id, poner, ponerNumero, aplicarEfecto, leerFila, clonar };
})(globalThis.MM = globalThis.MM || {});
