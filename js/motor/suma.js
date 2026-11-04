/* MateMate · motor/suma.js
   Suma vertical (2 o más sumandos, naturales o decimales) → { cuadricula, pasos, resultado }.
   También exporta:
     MM.motor._sumarColumnas  (la usa la multiplicación para sumar los productos parciales)
     MM.motor._decimales      (pasos de "completa con ceros" y "¿dónde va la coma?", los usa la resta) */
(function (MM) {
  'use strict';
  const C = MM.cuadricula, U = MM.util;
  MM.motor = MM.motor || {};

  // Pasos para sumar columna por columna, de derecha a izquierda.
  // o = { filas, filaLleva, filaRes, colDe(pos), d, maxPos, valor(fila, pos) → número | null }
  function sumarColumnas(o, pasos) {
    let lleva = 0;
    for (let pos = 0; pos <= o.maxPos; pos++) {
      const k = pos - o.d;
      const col = o.colDe(pos);
      const nombre = U.nombreLugar(k);
      const conCifra = o.filas.filter(f => o.valor(f, pos) !== null);
      const digitos = conCifra.map(f => o.valor(f, pos));
      const terminos = (lleva ? [lleva] : []).concat(digitos);
      const s = terminos.reduce((x, y) => x + y, 0);
      const expr = terminos.join(' + ');
      const resaltar = conCifra.map(f => C.id(f, col)).concat(lleva ? [C.id(o.filaLleva, col)] : []);
      const ultima = pos === o.maxPos;
      const ayuda = { clase: 'suma-columna', digitos, lleva, suma: s, lugar: k, expr };

      if (terminos.length > 1) {
        pasos.push({
          tipo: 'mini', omitible: true, resaltar, ayuda, expresion: expr, esperado: String(s),
          texto: lleva ? `Suma la columna de las ${nombre}. ¡No olvides el ${lleva} que llevas!` : `Suma la columna de las ${nombre}.`
        });
      }
      if (ultima || s < 10) {
        const t = String(s);
        const celdas = t.split('').map((_, i) => C.id(o.filaRes, o.colDe(pos + t.length - 1 - i)));
        let texto;
        if (terminos.length === 1) texto = `En las ${nombre} solo hay un ${s}. Bájalo al resultado.`;
        else if (t.length > 1) texto = `Es la última columna: escribe el ${s} completo.`;
        else texto = `Escribe el ${s} abajo, en las ${nombre}.`;
        pasos.push({
          tipo: 'celda', resaltar, celdas, esperado: t, texto,
          textoRapido: terminos.length === 1 ? texto : `Suma ${expr} y escribe el resultado abajo.`,
          ayuda: Object.assign({}, ayuda, { clase: 'escribir-resultado', resultado: s })
        });
        lleva = 0;
      } else {
        const u = s % 10, dd = Math.floor(s / 10);
        pasos.push({
          tipo: 'celda', resaltar, celdas: [C.id(o.filaRes, col)], esperado: String(u),
          texto: `${s} ${nombre} son ${U.cantidadLugar(dd, k + 1)} y ${U.cantidadLugar(u, k)}. Escribe el ${u} abajo.`,
          textoRapido: `Suma ${expr}. Si te da 10 o más, abajo escribe solo la última cifra.`,
          ayuda: Object.assign({}, ayuda, { clase: 'escribir-unidad' })
        });
        const idLleva = C.id(o.filaLleva, o.colDe(pos + 1));
        pasos.push({
          tipo: 'celda', celdas: [idLleva], esperado: String(dd), resaltar: [idLleva],
          texto: `Lleva el ${dd} arriba, en la columna de las ${U.nombreLugar(k + 1)}.`,
          ayuda: Object.assign({}, ayuda, { clase: 'escribir-lleva', lleva: dd })
        });
        lleva = dd;
      }
    }
  }

  // Decimales: explicar que las comas van alineadas y completar con ceros.
  function pasosCeros(e, vacias, colDe, filas, pasos) {
    pasos.push({
      tipo: 'info', resaltar: filas.map(f => C.id(f, colDe(e.d))), ayuda: { clase: 'info' },
      texto: 'Con decimales, las comas van una debajo de la otra: así quedan unidades con unidades y décimas con décimas.'
    });
    vacias.forEach((ids, i) => {
      if (!ids.length) return;
      const p = e.partes[i];
      const original = U.fmt(p.ent + (p.dec ? ',' + p.dec : ''));
      const uno = ids.length === 1;
      const ceros = uno ? 'un cero' : ids.length + ' ceros';
      const completo = U.fmt(p.ent + ',' + p.dec + '0'.repeat(ids.length));
      pasos.push({
        tipo: 'celda', celdas: ids, esperado: '0'.repeat(ids.length), resaltar: ids,
        texto: p.dec
          ? `Al ${original} le ${uno ? 'falta una cifra' : 'faltan ' + ids.length + ' cifras'} después de la coma. Completa con ${ceros}: ${original} es lo mismo que ${completo}.`
          : `El ${original} no tiene decimales: le ponemos la coma y completamos con ${ceros}. ${original} es lo mismo que ${completo}.`,
        ayuda: { clase: 'completar-ceros', faltan: ids.length }
      });
    });
  }

  // Decimales: elegir dónde va la coma del resultado (3 opciones: correcta, una a cada lado).
  function pasoComa(fila, colDe, digitos, d) {
    const leer = p => (Number(digitos) / Math.pow(10, p)).toFixed(p).replace('.', ',');
    const opciones = [d - 1, d, d + 1].filter(p => p >= 0).map(leer);
    return {
      tipo: 'opcion', opciones, esperado: leer(d),
      texto: `¿Dónde va la coma en el resultado? Debe quedar con ${d} ${d === 1 ? 'cifra' : 'cifras'} después de la coma.`,
      efectos: [{ celda: C.id(fila, colDe(d)), coma: true }],
      ayuda: { clase: 'coma', d }
    };
  }

  function suma(numeros) {
    if (numeros.length < 2) throw new Error('suma: se necesitan al menos 2 sumandos');
    const e = U.escalar(numeros);
    const n = e.textos.length;
    const total = e.textos.reduce((acc, t) => acc + Number(t), 0);
    const tTotal = String(total).padStart(e.d + 1, '0');
    const maxLen = Math.max(...e.textos.map(t => t.length));
    const ancho = Math.max(maxLen, tTotal.length);
    const columnas = ancho + 1;                       // la columna 0 es para el signo
    const colDe = pos => columnas - 1 - pos;
    const FL = 0, FR = n + 1;                          // fila de llevadas, fila del resultado
    const g = C.crear(n + 2, columnas);
    g.tipoFila[FL] = 'lleva';
    for (let pos = 0; pos < ancho; pos++) {
      g.lugar[colDe(pos)] = pos - e.d;
      C.poner(g, FL, colDe(pos), { tipo: 'lleva' });
    }
    const vacias = e.partes.map((p, i) => C.ponerNumero(g, i + 1, colDe, p, e.d));
    C.poner(g, n, 0, { tipo: 'signo', valor: '+' });
    for (let c = 0; c < columnas; c++) C.poner(g, n, c, { lineaAbajo: true });
    for (let pos = 0; pos < tTotal.length; pos++) C.poner(g, FR, colDe(pos), { tipo: 'entrada' });

    const pasos = [];
    const filas = e.textos.map((_, i) => i + 1);
    if (e.d > 0) pasosCeros(e, vacias, colDe, filas, pasos);
    sumarColumnas({
      filas, filaLleva: FL, filaRes: FR, colDe, d: e.d, maxPos: maxLen - 1,
      valor: (f, pos) => { const t = e.textos[f - 1]; return pos < t.length ? Number(t[t.length - 1 - pos]) : null; }
    }, pasos);
    if (e.d > 0) pasos.push(pasoComa(FR, colDe, tTotal, e.d));

    return { tipo: 'vertical', operacion: 'suma', cuadricula: g, pasos, resultado: U.conComa(tTotal, e.d), filaResultado: FR };
  }

  MM.motor.suma = suma;
  MM.motor._sumarColumnas = sumarColumnas;
  MM.motor._decimales = { ceros: pasosCeros, coma: pasoComa };
})(globalThis.MM = globalThis.MM || {});
