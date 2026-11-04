/* MateMate · motor/multiplicacion.js
   Multiplicación vertical: multiplicador de 1, 2 o 3 cifras, con productos parciales
   y suma final. Admite decimales (se multiplica sin coma y al final se ubica la coma).
   Las llevadas de la multiplicación van en la fila 0 (encima del multiplicando) y se
   borran al pasar a la siguiente cifra del multiplicador; las de la suma final van en
   su propia fila pequeña, encima del primer producto parcial. */
(function (MM) {
  'use strict';
  const C = MM.cuadricula, U = MM.util;
  MM.motor = MM.motor || {};
  const ORDINAL = ['primera', 'segunda', 'tercera', 'cuarta'];

  function multiplicacion(x, y) {
    const pa = U.partir(x), pb = U.partir(y);
    const dA = pa.dec.length, dB = pb.dec.length, d = dA + dB;
    const A = (pa.ent + pa.dec).replace(/^0+(?=\d)/, ''), B = (pb.ent + pb.dec).replace(/^0+(?=\d)/, '');
    if (Number(A) === 0 || Number(B) === 0) throw new Error('multiplicacion: los factores deben ser mayores que 0');
    const P = String(Number(A) * Number(B));
    if (d > 0 && P.length <= d) throw new Error('multiplicacion: con decimales, el producto debe ser 1 o más');

    const a = A.split('').reverse().map(Number);
    const bs = B.split('').reverse().map(Number);
    const k = bs.length;
    const parciales = bs.map((b, i) => (b === 0 ? '0'.repeat(a.length) : String(Number(A) * b)) + '0'.repeat(i));

    const ancho = Math.max((pa.ent + pa.dec).length, (pb.ent + pb.dec).length, P.length, ...parciales.map(p => p.length));
    const columnas = ancho + 1;
    const colDe = pos => columnas - 1 - pos;
    const FLm = 0, FA = 1, FB = 2, FLs = 3;           // llevadas mult., multiplicando, multiplicador, llevadas suma
    const FP0 = k === 1 ? 3 : 4;                      // fila del primer producto parcial
    const FR = k === 1 ? 3 : 4 + k;                   // fila del resultado
    const g = C.crear(FR + 1, columnas);
    g.tipoFila[FLm] = 'lleva';
    if (k > 1) g.tipoFila[FLs] = 'lleva';
    for (let pos = 0; pos < ancho; pos++) {
      if (d === 0) g.lugar[colDe(pos)] = pos;
      C.poner(g, FLm, colDe(pos), { tipo: 'lleva' });
      if (k > 1) C.poner(g, FLs, colDe(pos), { tipo: 'lleva' });
    }
    C.ponerNumero(g, FA, colDe, pa, dA);
    C.ponerNumero(g, FB, colDe, pb, dB);
    C.poner(g, FB, 0, { tipo: 'signo', valor: '×' });
    for (let c = 0; c < columnas; c++) C.poner(g, FB, c, { lineaAbajo: true });
    parciales.forEach((t, i) => {
      for (let pos = 0; pos < t.length; pos++) C.poner(g, FP0 + i, colDe(pos), { tipo: 'entrada' });
    });
    if (k > 1) {
      C.poner(g, FP0 + k - 1, 0, { tipo: 'signo', valor: '+' });
      for (let c = 0; c < columnas; c++) C.poner(g, FP0 + k - 1, c, { lineaAbajo: true });
      for (let pos = 0; pos < P.length; pos++) C.poner(g, FR, colDe(pos), { tipo: 'entrada' });
    }

    const pasos = [];
    bs.forEach((b, i) => {
      const fila = FP0 + i;
      const idB = C.id(FB, colDe(i));
      let primero = true;
      const push = p => {
        if (primero && i > 0) p.alIniciar = (p.alIniciar || []).concat([{ limpiarFila: FLm }]);
        primero = false;
        pasos.push(p);
      };
      if (i > 0) {
        const ids = [];
        for (let pos = i - 1; pos >= 0; pos--) ids.push(C.id(fila, colDe(pos)));
        const donde = d === 0 ? `que está en las ${U.nombreLugar(i)}` : `la ${ORDINAL[i]} cifra de abajo`;
        push({
          tipo: 'celda', celdas: ids, esperado: '0'.repeat(i), resaltar: [idB],
          texto: `Ahora multiplicamos por el ${b}, ${donde}. Borramos las llevadas de antes y escribimos ${i === 1 ? 'un 0' : i + ' ceros'} a la derecha, para correr un puesto.`,
          ayuda: { clase: 'mult-ceros-lugar', i }
        });
      }
      if (b === 0) {
        const ids = [];
        for (let pos = i + a.length - 1; pos >= i; pos--) ids.push(C.id(fila, colDe(pos)));
        push({
          tipo: 'celda', celdas: ids, esperado: '0'.repeat(a.length), resaltar: [idB],
          texto: `Todo número multiplicado por 0 da 0. Escribe ${a.length} ceros.`,
          ayuda: { clase: 'mult-por-cero', n: a.length }
        });
        return;
      }
      let lleva = 0;
      a.forEach((ad, j) => {
        const idA = C.id(FA, colDe(j));
        const p = ad * b, t = p + lleva, ultima = j === a.length - 1;
        const expr = `${b} × ${ad}` + (lleva ? ` + ${lleva}` : '');
        const rapido = `Multiplica ${b} × ${ad}` + (lleva ? ` y súmale el ${lleva} que llevas.` : '.');
        push({
          tipo: 'mini', omitible: true, resaltar: [idB, idA], expresion: `${b} × ${ad}`, esperado: String(p),
          texto: j === 0 ? `Multiplica el ${b} por el ${ad}.` : `Ahora el ${b} por el ${ad}.`,
          ayuda: { clase: 'mult-tabla', a: ad, b, producto: p }
        });
        if (lleva) {
          push({
            tipo: 'mini', omitible: true, resaltar: [C.id(FLm, colDe(j))], expresion: `${p} + ${lleva}`, esperado: String(t),
            texto: `Súmale el ${lleva} que llevas.`,
            ayuda: { clase: 'mult-mas-lleva', producto: p, lleva, total: t }
          });
        }
        if (ultima) {
          const ts = String(t);
          const celdas = ts.split('').map((_, q) => C.id(fila, colDe(i + j + ts.length - 1 - q)));
          push({
            tipo: 'celda', celdas, esperado: ts, resaltar: [idB, idA],
            texto: ts.length > 1 ? `Es la última cifra: escribe el ${t} completo.` : `Escribe el ${t}.`,
            textoRapido: `${rapido} Como es la última cifra, escribe el resultado completo.`,
            ayuda: { clase: 'escribir-resultado', expr, resultado: t }
          });
        } else if (t < 10) {
          push({
            tipo: 'celda', celdas: [C.id(fila, colDe(i + j))], esperado: String(t), resaltar: [idB, idA],
            texto: `Escribe el ${t} abajo.`, textoRapido: `${rapido} Escribe el resultado abajo.`,
            ayuda: { clase: 'escribir-resultado', expr, resultado: t }
          });
          lleva = 0;
        } else {
          const u = t % 10, dd = Math.floor(t / 10);
          push({
            tipo: 'celda', celdas: [C.id(fila, colDe(i + j))], esperado: String(u), resaltar: [idB, idA],
            texto: `${t}: escribe el ${u} abajo y llevas ${dd}.`,
            textoRapido: `${rapido} Si te da 10 o más, abajo escribe solo la última cifra.`,
            ayuda: { clase: 'escribir-unidad', suma: t, expr, lugar: null }
          });
          const idLleva = C.id(FLm, colDe(j + 1));
          push({
            tipo: 'celda', celdas: [idLleva], esperado: String(dd), resaltar: [idLleva, C.id(FA, colDe(j + 1))],
            texto: `Escribe el ${dd} que llevas arriba del ${a[j + 1]}.`,
            ayuda: { clase: 'escribir-lleva', suma: t, lleva: dd }
          });
          lleva = dd;
        }
      });
    });

    if (k > 1) {
      pasos.push({
        tipo: 'info', alIniciar: [{ limpiarFila: FLm }], ayuda: { clase: 'info' },
        texto: 'Ahora suma los resultados, columna por columna, como en una suma normal.'
      });
      MM.motor._sumarColumnas({
        filas: parciales.map((_, i) => FP0 + i), filaLleva: FLs, filaRes: FR, colDe, d: 0,
        maxPos: Math.max(...parciales.map(p => p.length)) - 1,
        valor: (f, pos) => { const t = parciales[f - FP0]; return pos < t.length ? Number(t[t.length - 1 - pos]) : null; }
      }, pasos);
    }
    if (d > 0) {
      const idsDec = [];
      for (let pos = 0; pos < dA; pos++) idsDec.push(C.id(FA, colDe(pos)));
      for (let pos = 0; pos < dB; pos++) idsDec.push(C.id(FB, colDe(pos)));
      pasos.push({
        tipo: 'mini', resaltar: idsDec, expresion: `${dA} + ${dB}`, esperado: String(d),
        texto: 'Cuenta cuántas cifras hay después de la coma en cada número y súmalas.',
        ayuda: { clase: 'contar-decimales', dA, dB }
      });
      pasos.push(MM.motor._decimales.coma(FR, colDe, P, d));
    }

    return { tipo: 'vertical', operacion: 'multiplicacion', cuadricula: g, pasos, resultado: U.conComa(P, d), filaResultado: FR };
  }

  MM.motor.multiplicacion = multiplicacion;
})(globalThis.MM = globalThis.MM || {});
