/* MateMate · motor/reto.js
   - resolverTodo(ej): aplica todos los pasos con la respuesta correcta y devuelve la
     cuadrícula terminada. Sirve para las tarjetas (operación "resuelta") y para el reto.
   - reto(ej): versión "sin ayuda" de una operación vertical: solo se ven los números
     dados y la fila del resultado; el niño escribe el resultado completo de una vez.
     Si se equivoca, el reproductor repite la operación en modo paso a paso. */
(function (MM) {
  'use strict';
  const C = MM.cuadricula;
  MM.motor = MM.motor || {};

  function resolverTodo(ej) {
    const g = C.clonar(ej.cuadricula);
    ej.pasos.forEach(p => {
      (p.alIniciar || []).forEach(e => C.aplicarEfecto(g, e));
      if (p.tipo === 'celda') p.celdas.forEach((id, j) => { g.celdas[id].valor = p.esperado[j]; });
      (p.efectos || []).forEach(e => C.aplicarEfecto(g, e));
    });
    return g;
  }

  function reto(ej) {
    const fin = resolverTodo(ej), g0 = ej.cuadricula;
    const celdas = Object.values(g0.celdas);
    const division = ej.operacion === 'division';
    const filaRes = division ? 1 : ej.filaResultado;
    const conservar = [];
    for (let f = 0; f < g0.filas; f++) {
      const deFila = celdas.filter(c => c.fila === f);
      const dada = deFila.some(c => c.tipo === 'fijo');      // filas con números dados (no productos parciales)
      if (f === filaRes || (dada && g0.tipoFila[f] !== 'lleva' && (!division || f === 0))) conservar.push(f);
    }
    const g = C.crear(conservar.length, g0.columnas);
    g.lugar = Object.assign({}, g0.lugar);
    const idsRes = [];
    conservar.forEach((f, nueva) => {
      celdas.filter(c => c.fila === f).forEach(c => {
        if (division && f === filaRes && c.col < ej.columnaCociente) return;   // en la división solo queda el cociente
        const props = { tipo: c.tipo, valor: c.valor, lineaAbajo: c.lineaAbajo, lineaIzq: c.lineaIzq, coma: c.coma };
        if (f === filaRes && c.tipo === 'entrada') {
          props.valor = '';
          props.coma = fin.celdas[c.id].coma;
          idsRes.push({ id: C.id(nueva, c.col), col: c.col, valor: fin.celdas[c.id].valor });
        } else if (c.tipo === 'entrada') {
          props.tipo = 'fijo';                       // ceros de completar decimales: ya vienen escritos
          props.valor = fin.celdas[c.id].valor;
        }
        C.poner(g, nueva, c.col, props);
      });
    });
    // La línea de la operación: queda debajo de la última fila dada.
    if (!division) for (let c = 0; c < g.columnas; c++) C.poner(g, conservar.length - 2, c, { lineaAbajo: true });
    idsRes.sort((a, b) => a.col - b.col);

    const pasos = [{
      tipo: 'celda', celdas: idsRes.map(x => x.id), esperado: idsRes.map(x => x.valor).join(''),
      texto: division ? 'Reto: escribe el cociente completo. Puedes hacer las cuentas en una hoja.' : 'Reto: escribe el resultado completo. Puedes hacer las cuentas en una hoja.',
      ayuda: { clase: 'reto' }
    }];
    if (division) {
      pasos.push({ tipo: 'mini', expresion: 'Residuo', esperado: ej.resultado.residuo, texto: '¿Cuánto sobra (el residuo)?', ayuda: { clase: 'reto' } });
    }
    return { tipo: 'vertical', operacion: ej.operacion, cuadricula: g, pasos, resultado: ej.resultado, esReto: true, enunciado: ej.enunciado };
  }

  MM.motor.resolverTodo = resolverTodo;
  MM.motor.reto = reto;
})(globalThis.MM = globalThis.MM || {});
