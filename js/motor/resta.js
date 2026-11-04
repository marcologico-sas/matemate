/* MateMate · motor/resta.js
   Resta vertical con préstamo (incluye préstamos a través de ceros y decimales).
   Representación en papel: la cifra que presta se tacha y su nuevo valor se escribe
   arriba (fila 0); la cifra que recibe muestra un "1" pequeño delante (prefijo). */
(function (MM) {
  'use strict';
  const C = MM.cuadricula, U = MM.util;
  MM.motor = MM.motor || {};

  function resta(minuendo, sustraendo) {
    const e = U.escalar([minuendo, sustraendo]);
    const A = e.textos[0], B = e.textos[1];
    if (Number(A) < Number(B)) throw new Error('resta: el minuendo debe ser mayor o igual que el sustraendo');
    const tRes = String(Number(A) - Number(B)).padStart(e.d + 1, '0');
    const columnas = A.length + 1;
    const colDe = pos => columnas - 1 - pos;
    const FP = 0, FA = 1, FB = 2, FR = 3;               // préstamos, minuendo, sustraendo, resultado
    const g = C.crear(4, columnas);
    g.tipoFila[FP] = 'lleva';
    for (let pos = 0; pos < A.length; pos++) {
      g.lugar[colDe(pos)] = pos - e.d;
      C.poner(g, FP, colDe(pos), { tipo: 'lleva' });
    }
    const vacias = [C.ponerNumero(g, FA, colDe, e.partes[0], e.d), C.ponerNumero(g, FB, colDe, e.partes[1], e.d)];
    C.poner(g, FB, 0, { tipo: 'signo', valor: '−' });
    for (let c = 0; c < columnas; c++) C.poner(g, FB, c, { lineaAbajo: true });
    for (let pos = 0; pos < tRes.length; pos++) C.poner(g, FR, colDe(pos), { tipo: 'entrada' });

    const pasos = [];
    if (e.d > 0) MM.motor._decimales.ceros(e, vacias, colDe, [FA, FB], pasos);

    const m = A.split('').reverse().map(Number);           // valor vigente de cada columna (pos 0 = derecha)
    const b = B.split('').reverse().map(Number);
    const actual = m.map((_, pos) => C.id(FA, colDe(pos))); // casilla que muestra el valor vigente

    for (let pos = 0; pos < m.length; pos++) {
      const k = pos - e.d, col = colDe(pos), nombre = U.nombreLugar(k);
      const abajo = pos < b.length ? b[pos] : null;
      const idAbajo = C.id(FB, col);

      if (abajo !== null && m[pos] < abajo) {
        const antes = m[pos];
        pasos.push({
          tipo: 'opcion', opciones: ['Sí', 'No'], esperado: 'No', resaltar: [actual[pos], idAbajo],
          texto: `En las ${nombre}: arriba hay ${antes} y abajo ${abajo}. ¿Al ${antes} le podemos quitar ${abajo}?`,
          ayuda: { clase: 'resta-alcanza', arriba: antes, abajo }
        });
        let j = pos + 1;
        while (m[j] === 0) j++;
        const nombreJ = U.nombreLugar(j - e.d);
        if (j > pos + 1) {
          pasos.push({
            tipo: 'info', resaltar: actual.slice(pos + 1, j + 1), ayuda: { clase: 'info' },
            texto: `Hay que pedir prestado, pero las ${U.nombreLugar(k + 1)} tienen 0. Buscamos más a la izquierda: las ${nombreJ} tienen ${m[j]}.`
          });
        }
        pasos.push({
          tipo: 'mini', omitible: true, resaltar: [actual[j]], expresion: `${m[j]} − 1`, esperado: String(m[j] - 1),
          texto: `Las ${nombreJ} prestan 1. Si tienen ${m[j]} y prestan 1, ¿cuántas les quedan?`,
          ayuda: { clase: 'prestar', valor: m[j] }
        });
        const idNuevoJ = C.id(FP, colDe(j));
        pasos.push({
          tipo: 'celda', alIniciar: [{ celda: actual[j], tachar: true }], celdas: [idNuevoJ], esperado: String(m[j] - 1), resaltar: [idNuevoJ],
          texto: `Tachamos el ${m[j]}. Escribe arriba el ${m[j] - 1}.`,
          textoRapido: `Las ${nombreJ} prestan 1: tachamos el ${m[j]}. Escribe arriba cuánto les queda.`,
          ayuda: { clase: 'prestar', valor: m[j] }
        });
        m[j] -= 1;
        actual[j] = idNuevoJ;
        for (let z = j - 1; z > pos; z--) {             // los ceros del medio: reciben 10 y prestan 1 → 9
          const nombreZ = U.nombreLugar(z - e.d), idNuevoZ = C.id(FP, colDe(z));
          pasos.push({
            tipo: 'mini', omitible: true, resaltar: [actual[z]], expresion: '10 − 1', esperado: '9',
            texto: `Las ${nombreZ} reciben 10 y le prestan 1 a su vecina de la derecha. ¿Cuánto les queda?`,
            ayuda: { clase: 'prestar-cero' }
          });
          pasos.push({
            tipo: 'celda', alIniciar: [{ celda: actual[z], tachar: true }], celdas: [idNuevoZ], esperado: '9', resaltar: [idNuevoZ],
            texto: 'Tachamos el 0. Escribe arriba el 9.',
            textoRapido: `Las ${nombreZ} tenían 0: reciben 10 y prestan 1. Tachamos el 0. Escribe arriba cuánto queda.`,
            ayuda: { clase: 'prestar-cero' }
          });
          m[z] = 9;
          actual[z] = idNuevoZ;
        }
        m[pos] += 10;
        pasos.push({
          tipo: 'info', alIniciar: [{ celda: actual[pos], prefijo: '1' }], resaltar: [actual[pos]], ayuda: { clase: 'info' },
          texto: `Las ${nombre} reciben 10: el ${antes} se convierte en ${m[pos]}.`
        });
      }

      const arriba = m[pos];
      const escribe = pos < tRes.length;               // los ceros a la izquierda no se escriben
      if (abajo === null) {
        if (escribe) {
          pasos.push({
            tipo: 'celda', celdas: [C.id(FR, col)], esperado: String(arriba), resaltar: [actual[pos]],
            texto: `En las ${nombre} no hay nada que quitar. Baja el ${arriba}.`,
            ayuda: { clase: 'escribir-resultado', expr: String(arriba), resultado: arriba }
          });
        } else {
          pasos.push({
            tipo: 'info', resaltar: [actual[pos]], ayuda: { clase: 'info' },
            texto: `En las ${nombre} quedó 0. Un 0 a la izquierda no se escribe.`
          });
        }
      } else {
        const r = arriba - abajo, expr = `${arriba} − ${abajo}`;
        pasos.push({
          tipo: 'mini', omitible: true, resaltar: [actual[pos], idAbajo], expresion: expr, esperado: String(r),
          texto: `Resta en las ${nombre}.`,
          ayuda: { clase: 'resta-columna', arriba, abajo, resultado: r, presto: arriba >= 10 }
        });
        if (escribe) {
          pasos.push({
            tipo: 'celda', celdas: [C.id(FR, col)], esperado: String(r), resaltar: [actual[pos], idAbajo],
            texto: `Escribe el ${r} abajo.`, textoRapido: `Resta ${expr} y escribe el resultado abajo.`,
            ayuda: { clase: 'escribir-resultado', expr, resultado: r }
          });
        } else {
          pasos.push({
            tipo: 'info', resaltar: [actual[pos], idAbajo], ayuda: { clase: 'info' },
            texto: `${expr} = 0, y como está a la izquierda, ese 0 no se escribe.`
          });
        }
      }
    }
    if (e.d > 0) pasos.push(MM.motor._decimales.coma(FR, colDe, tRes, e.d));

    return { tipo: 'vertical', operacion: 'resta', cuadricula: g, pasos, resultado: U.conComa(tRes, e.d), filaResultado: FR };
  }

  MM.motor.resta = resta;
})(globalThis.MM = globalThis.MM || {});
