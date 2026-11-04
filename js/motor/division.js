/* MateMate · motor/division.js
   División larga en "galera" latinoamericana, con las restas escritas:

      8 4 7 │ 3          dividendo a la izquierda, divisor a la derecha,
    − 6     └────        cociente debajo del divisor.
      2 4   2 8 2
    − 2 4
      0 0 7  …

   Divisor de 1 a 3 cifras; dividendo natural. El residuo queda en la última fila. */
(function (MM) {
  'use strict';
  const C = MM.cuadricula, U = MM.util;
  MM.motor = MM.motor || {};

  function division(dividendo, divisor) {
    const D = String(dividendo).replace(/^0+(?=\d)/, ''), dv = Number(divisor), ds = String(dv);
    if (!/^\d+$/.test(D) || !Number.isInteger(dv) || dv < 1) throw new Error('division: solo números naturales');
    if (Number(D) < dv) throw new Error('division: el dividendo debe ser mayor o igual que el divisor');
    const Q = String(Math.floor(Number(D) / dv)), R = Number(D) % dv;
    const n = D.length;
    const cDiv = 1 + n;                                // primera columna del divisor
    const columnas = cDiv + Math.max(ds.length, Q.length);
    const colD = i => 1 + i;                           // columna de la cifra i del dividendo (0 = izquierda)

    const g = C.crear(2, columnas);
    for (let i = 0; i < n; i++) C.poner(g, 0, colD(i), { tipo: 'fijo', valor: D[i] });
    for (let c = cDiv; c < columnas; c++) C.poner(g, 0, c, { lineaAbajo: true });
    ds.split('').forEach((ch, i) => C.poner(g, 0, cDiv + i, { tipo: 'fijo', valor: ch }));
    C.poner(g, 0, cDiv, { lineaIzq: true });
    C.poner(g, 1, cDiv, { lineaIzq: true });
    for (let i = 0; i < Q.length; i++) C.poner(g, 1, cDiv + i, { tipo: 'entrada' });
    const idsDivisor = ds.split('').map((_, i) => C.id(0, cDiv + i));
    const rango = (f, desde, hasta) => { const r = []; for (let c = desde; c <= hasta; c++) r.push(C.id(f, c)); return r; };

    const pasos = [];
    let tomar = ds.length, cur = Number(D.slice(0, tomar));
    pasos.push({
      tipo: 'opcion', omitible: true, opciones: ['Sí', 'No'], esperado: cur >= dv ? 'Sí' : 'No',
      resaltar: rango(0, colD(0), colD(tomar - 1)).concat(idsDivisor),
      texto: `Empezamos por la izquierda. ¿El ${cur} alcanza para dividirlo entre ${dv}?`,
      ayuda: { clase: 'division-alcanza', cur, divisor: dv }
    });
    if (cur < dv) {
      tomar++;
      cur = Number(D.slice(0, tomar));
      pasos.push({
        tipo: 'info', omitible: true, resaltar: rango(0, colD(0), colD(tomar - 1)), ayuda: { clase: 'info' },
        texto: `Tomamos una cifra más: ahora tenemos ${cur}.`
      });
    }

    let idx = tomar - 1;          // índice de la última cifra del dividendo que estamos usando
    let fila = 0;                 // fila donde se ve el número actual (cur)
    let inicio = colD(0);         // columna donde empieza cur
    let qi = 0;                   // cifra del cociente que sigue
    let filaLibre = 1;            // siguiente fila libre a la izquierda
    for (;;) {
      const q = Math.floor(cur / dv), prod = q * dv, r = cur - prod;
      const idsCur = rango(fila, inicio, colD(idx));
      const idQ = C.id(1, cDiv + qi);
      const apoyo = { tipo: 'tabla', n: dv, hasta: 10, marca: cur };   // botón 💡: la tabla del divisor
      pasos.push({
        tipo: 'mini', omitible: true, resaltar: idsCur.concat(idsDivisor), expresion: `${cur} ÷ ${dv}`, esperado: String(q), apoyo,
        texto: `¿Cuántas veces cabe el ${dv} en ${cur}?`,
        ayuda: { clase: 'division-cociente', cur, divisor: dv, cociente: q }
      });
      pasos.push({
        tipo: 'celda', celdas: [idQ], esperado: String(q), resaltar: idsCur.concat(idsDivisor), apoyo,
        texto: `Escribe el ${q} en el cociente.`,
        textoRapido: `¿Cuántas veces cabe el ${dv} en ${cur}? Escríbelo en el cociente.`,
        ayuda: { clase: 'division-cociente', cur, divisor: dv, cociente: q }
      });
      qi++;

      if (q > 0) {
        const fp = filaLibre, fr = filaLibre + 1;
        filaLibre += 2;
        const ps = String(prod), cFin = colD(idx);
        const idsProd = ps.split('').map((ch, i) => C.poner(g, fp, cFin - (ps.length - 1 - i), { tipo: 'entrada' }));
        C.poner(g, fp, cFin - ps.length, { tipo: 'signo', valor: '−' });
        for (let c = Math.min(inicio, cFin - ps.length); c <= cFin; c++) C.poner(g, fp, c, { lineaAbajo: true });
        pasos.push({
          tipo: 'mini', omitible: true, resaltar: [idQ].concat(idsDivisor), expresion: `${q} × ${dv}`, esperado: ps,
          texto: `Multiplica el ${q} del cociente por el ${dv}.`,
          ayuda: { clase: 'mult-tabla', a: dv, b: q, producto: prod }
        });
        pasos.push({
          tipo: 'celda', celdas: idsProd, esperado: ps, resaltar: idsCur,
          texto: `Escribe el ${prod} debajo del ${cur}, para restar.`,
          textoRapido: `Multiplica ${q} × ${dv} y escribe el resultado debajo del ${cur}.`,
          ayuda: { clase: 'division-producto', cociente: q, divisor: dv, producto: prod }
        });
        const rs = String(r);
        const idsR = rs.split('').map((ch, i) => C.poner(g, fr, cFin - (rs.length - 1 - i), { tipo: 'entrada' }));
        pasos.push({
          tipo: 'mini', omitible: true, resaltar: idsCur.concat(idsProd), expresion: `${cur} − ${prod}`, esperado: rs,
          texto: `Resta ${cur} menos ${prod}.`,
          ayuda: { clase: 'division-resta', cur, producto: prod, resto: r, divisor: dv }
        });
        pasos.push({
          tipo: 'celda', celdas: idsR, esperado: rs, resaltar: idsCur.concat(idsProd),
          texto: `Escribe el ${r} debajo.`,
          textoRapido: `Resta ${cur} − ${prod} y escribe lo que sobra debajo.`,
          ayuda: { clase: 'division-resta', cur, producto: prod, resto: r, divisor: dv }
        });
        fila = fr;
        inicio = cFin - (rs.length - 1);
      }
      cur = r;                    // lo que sobra es el nuevo punto de partida

      if (idx + 1 >= n) break;
      idx++;
      const cifra = D[idx];
      const idOrigen = C.id(0, colD(idx));
      const idBaja = C.poner(g, fila, colD(idx), { tipo: 'entrada' });
      pasos.push({
        tipo: 'celda', celdas: [idBaja], esperado: cifra, resaltar: [idOrigen],
        efectos: [{ celda: idOrigen, marca: 'bajada' }],
        texto: q === 0
          ? `El ${dv} no cabe en ${r}: por eso va 0 en el cociente. Baja la siguiente cifra: el ${cifra}.`
          : `Baja la siguiente cifra del dividendo: el ${cifra}.`,
        ayuda: { clase: 'division-bajar', cifra }
      });
      cur = cur * 10 + Number(cifra);
    }
    g.filas = Math.max(filaLibre, 2);

    pasos.push({
      tipo: 'info', ayuda: { clase: 'info' },
      texto: `¡Terminamos! ${U.fmt(D)} ÷ ${dv} = ${U.fmt(Q)}` + (R ? ` y ${R === 1 ? 'sobra' : 'sobran'} ${R}.` : ', y no sobra nada.') +
        ` Para comprobar: ${U.fmt(Q)} × ${dv}` + (R ? ` + ${R}` : '') + ` = ${U.fmt(D)}.`
    });

    return { tipo: 'vertical', operacion: 'division', cuadricula: g, pasos, resultado: { cociente: Q, residuo: String(R) }, filaCociente: 1, columnaCociente: cDiv };
  }

  MM.motor.division = division;
})(globalThis.MM = globalThis.MM || {});
