/* MateMate · motor/diagnostico.js
   El "asistente paciente": decide si una respuesta es correcta y, si no, explica
   en qué se falló y qué mini-operación hacer. Política de intentos:
     intento 1 → mensaje corto y específico (qué pasó + qué hacer)
     intento 2 → explicación más detallada + pista visual (dibujo para contar)
     intento 3 → se muestra la respuesta, se explica y se sigue (sin castigo)
   Devuelve { texto, pista?, revelar? }. La pista es una especificación visual que
   dibuja MM.visual (ver plan/02: catálogo de visuales). */
(function (MM) {
  'use strict';
  const U = MM.util;

  const ANIMO = ['¡Muy bien!', '¡Eso es!', '¡Rugido de campeón! 🦖', '¡Perfecto!', '¡Así se hace!', '¡Excelente!', '¡Bien pensado!', '¡Lo lograste!'];
  const CALMA = ['Casi. Vamos a revisarlo juntos.', 'Todavía no, pero vas muy bien.', 'Mmm, miremos con calma.', 'Equivocarse también es aprender.'];
  function felicitar() { return U.elegir(ANIMO); }

  // ---------- Comparación de respuestas ----------
  const limpiar = s => String(s === undefined || s === null ? '' : s).trim().replace('.', ',');
  function esCorrecta(paso, respuesta) {
    const r = limpiar(respuesta), e = limpiar(paso.esperado);
    if (paso.tipo === 'mini' && /^\d+(,\d+)?$/.test(r) && /^\d+(,\d+)?$/.test(e)) {
      return Number(r.replace(',', '.')) === Number(e.replace(',', '.'));   // "07" vale como "7"
    }
    return r === e;
  }

  // ---------- Pistas visuales ----------
  function pistaPara(expr) {
    if (!expr) return undefined;
    const m = String(expr).match(/^(\d+) ([+−×÷]) (\d+)(?: \+ (\d+))?$/);
    if (!m) return undefined;
    const x = Number(m[1]), y = Number(m[3]);
    if (m[2] === '+' && x + y <= 40) return { tipo: 'puntos', grupos: [x, y] };
    if (m[2] === '−' && x <= 40) return { tipo: 'quitar', total: x, quitar: y };
    if (m[2] === '×' && x <= 10 && y <= 10) return { tipo: 'arreglo', filas: x, columnas: y };
    if (m[2] === '÷' && y <= 10) return { tipo: 'tabla', n: y, hasta: 10, marca: x };
    return undefined;
  }
  function saltos(paso, veces) { return U.multiplos(paso, veces).join(', '); }
  function truco(a, b) {
    const t = [a, b];
    if (t.includes(0)) return 'Todo número multiplicado por 0 da 0.';
    if (t.includes(1)) return 'Multiplicar por 1 deja el número igual.';
    if (t.includes(10)) return 'Por 10: se le agrega un 0 al final.';
    if (t.includes(2)) return `Por 2 es el doble: ${Math.max(a, b) === 2 ? Math.min(a, b) : Math.max(a, b)} + ${Math.max(a, b) === 2 ? Math.min(a, b) : Math.max(a, b)}.`;
    if (t.includes(5)) { const o = a === 5 ? b : a; return `Por 5 es la mitad de por 10: ${o} × 10 = ${o * 10}, y la mitad es…`; }
    if (t.includes(9)) { const o = a === 9 ? b : a; return `Por 9 es por 10 menos una vez: ${o} × 10 = ${o * 10}, menos ${o}.`; }
    return '';
  }

  // ---------- Explicaciones por clase de paso ----------
  // Cada función recibe (n, a, intento, paso): n = respuesta (número si es numérica), a = paso.ayuda.
  // Devuelve { texto, pista? } o null para usar la explicación genérica.
  const CLASES = {
    'suma-columna'(n, a, intento) {
      const terminos = (a.lleva ? [a.lleva] : []).concat(a.digitos);
      if (a.lleva && n === a.suma - a.lleva) return { texto: `Sumaste bien las cifras, pero te faltó el ${a.lleva} que llevabas arriba. Haz ${n} + ${a.lleva}.` };
      if (a.suma >= 10 && n === a.suma % 10) return { texto: `Aquí va la suma completa, aunque tenga dos cifras. Suma otra vez ${a.expr}.` };
      if (terminos.length > 2) {
        return { texto: `Suma de a dos. Primero ${terminos[0]} + ${terminos[1]}, y a eso súmale ${terminos.slice(2).join(' + ')}.`, pista: { tipo: 'puntos', grupos: terminos } };
      }
      const [x, y] = terminos.slice().sort((p, q) => q - p);
      return intento === 1
        ? { texto: `Empieza en el ${x} y cuenta ${y} más con los dedos.` }
        : { texto: `Cuenta los puntos: primero ${x} y después ${y} más. ¿Cuántos son en total?`, pista: { tipo: 'puntos', grupos: [x, y] } };
    },
    'escribir-unidad'(n, a, intento) {
      const u = a.suma % 10, dd = Math.floor(a.suma / 10);
      if (n === dd && intento === 1) return { texto: `Ese ${dd} es el que se lleva arriba. Abajo va la última cifra.` };
      if (intento === 1) return { texto: `Revisa la cuenta ${a.expr}. Si da 10 o más, abajo va solo la última cifra.` };
      const partes = a.lugar === null || a.lugar === undefined
        ? `${a.suma} tiene dos cifras: ${dd} y ${u}`
        : `${a.suma} son ${U.cantidadLugar(dd, a.lugar + 1)} y ${U.cantidadLugar(u, a.lugar)}`;
      return { texto: `${a.expr} = ${a.suma}. ${partes}. Abajo va la última cifra; la otra se lleva.`, pista: { tipo: 'bloques', numero: a.suma } };
    },
    'escribir-lleva'(n, a) {
      return { texto: `De ${a.suma}, abajo ya quedó el ${a.suma % 10}. Arriba va la otra cifra: la que se lleva.`, pista: { tipo: 'bloques', numero: a.suma } };
    },
    'escribir-resultado'(n, a, intento) {
      if (!a.expr) return null;
      if (intento === 1) return { texto: `Revisa la cuenta: ${a.expr}.` };
      return { texto: `Haz despacio ${a.expr}. Usa el dibujo si te ayuda.`, pista: pistaPara(a.expr) };
    },
    'completar-ceros'() {
      return { texto: 'Aquí solo van ceros. Un 0 al final de los decimales no cambia el número: 2,5 es lo mismo que 2,50.' };
    },
    coma(n, a) {
      return { texto: `Las comas van en la misma columna. Cuenta ${a.d} ${a.d === 1 ? 'cifra' : 'cifras'} desde la derecha: ahí va la coma.` };
    },
    'contar-decimales'(n, a, intento) {
      if (intento === 1) return { texto: 'Cuenta solo las cifras que están a la derecha de la coma, en los dos números.' };
      return { texto: `El de arriba tiene ${a.dA} después de la coma y el de abajo tiene ${a.dB}. Súmalos.` };
    },
    'resta-alcanza'(n, a) {
      if (n === 'Sí') {
        return {
          texto: `Mira bien: ${a.arriba} es menos que ${a.abajo}. Si tienes ${a.arriba} láminas, no puedes regalar ${a.abajo}. Por eso hay que pedir prestado.`,
          pista: { tipo: 'comparar', a: a.arriba, b: a.abajo }
        };
      }
      return null;
    },
    'resta-columna'(n, a, intento) {
      if (n === a.arriba + a.abajo) return { texto: `¡Ojo! Sumaste. Aquí restamos: al ${a.arriba} le quitamos ${a.abajo}.` };
      if (a.presto && n === Math.abs(a.abajo - (a.arriba - 10))) return { texto: `Recuerda que arriba ahora hay ${a.arriba}, porque recibió 10 prestado. Haz ${a.arriba} − ${a.abajo}.` };
      if (intento === 1) return { texto: `Cuenta hacia adelante desde el ${a.abajo} hasta llegar al ${a.arriba}. ¿Cuántos saltos diste?` };
      return { texto: `Tienes ${a.arriba} y quitas ${a.abajo}. Mira el dibujo: cuenta los que no están tachados.`, pista: { tipo: 'quitar', total: a.arriba, quitar: a.abajo } };
    },
    prestar(n, a) {
      return { texto: `Prestar es dar 1. Si tienes ${a.valor} y das 1, te queda uno menos: ${a.valor} − 1.`, pista: { tipo: 'quitar', total: a.valor, quitar: 1 } };
    },
    'prestar-cero'() {
      return { texto: 'Tenía 0, recibió 10 de su vecina y ahora presta 1: 10 − 1.', pista: { tipo: 'quitar', total: 10, quitar: 1 } };
    },
    'mult-tabla'(n, a, intento) {
      const tr = truco(a.a, a.b);
      if (n === a.a + a.b && a.a + a.b !== a.producto) return { texto: `Sumaste ${a.b} + ${a.a}. Aquí multiplicamos: son ${a.b} grupos de ${a.a}.`, pista: { tipo: 'arreglo', filas: a.b, columnas: a.a } };
      if (intento === 1) return { texto: `${a.b} × ${a.a} es contar de ${a.a} en ${a.a}, ${a.b} ${a.b === 1 ? 'vez' : 'veces'}. ${tr}`.trim() };
      if (a.b >= 2 && a.b <= 10) {
        return { texto: `Cuenta de ${a.a} en ${a.a}: ${saltos(a.a, a.b - 1)}… ¿y el que sigue?`, pista: { tipo: 'arreglo', filas: a.b, columnas: a.a } };
      }
      return { texto: tr || `Piensa en ${a.b} grupos de ${a.a}.`, pista: { tipo: 'arreglo', filas: a.b, columnas: a.a } };
    },
    'mult-mas-lleva'(n, a) {
      if (n === a.producto) return { texto: `Te faltó sumar el ${a.lleva} que llevabas arriba.` };
      return { texto: `Empieza en ${a.producto} y cuenta ${a.lleva} más.` };
    },
    'mult-ceros-lugar'(n, a) {
      return { texto: `Como es la ${['', 'segunda', 'tercera', 'cuarta'][a.i]} cifra de abajo, el resultado se corre ${a.i === 1 ? 'un puesto' : a.i + ' puestos'} a la izquierda. Escribe ${a.i === 1 ? 'un 0' : a.i + ' ceros'}.` };
    },
    'mult-por-cero'(n, a) { return { texto: `Cualquier número por 0 da 0. Escribe ${a.n} ceros.` }; },
    'division-alcanza'(n, a) {
      if (n === 'Sí') return { texto: `${a.cur} es menos que ${a.divisor}: si repartes ${a.cur} entre ${a.divisor}, no alcanza ni para 1 a cada uno. Hay que tomar una cifra más.` };
      return { texto: `${a.cur} es igual o más que ${a.divisor}, así que sí alcanza para repartir.` };
    },
    'division-cociente'(n, a) {
      if (typeof n !== 'number') return null;
      const p = n * a.divisor, tabla = { tipo: 'tabla', n: a.divisor, hasta: 10, marca: a.cur };
      if (p > a.cur) return { texto: `Te pasaste: ${n} × ${a.divisor} = ${p}, y solo tienes ${a.cur}. Prueba con un número más pequeño.`, pista: tabla };
      if (a.cur - p >= a.divisor) return { texto: `Todavía cabe más: ${n} × ${a.divisor} = ${p} y sobran ${a.cur - p}. Con eso alcanza para otro ${a.divisor}. Prueba con un número más grande.`, pista: tabla };
      return { texto: `Busca en la tabla del ${a.divisor} el número más grande que no se pase de ${a.cur}.`, pista: tabla };
    },
    'division-producto'(n, a) {
      return { texto: `Multiplica el ${a.cociente} que pusiste en el cociente por el divisor, ${a.divisor}.`, pista: pistaPara(`${a.cociente} × ${a.divisor}`) };
    },
    'division-resta'(n, a, intento) {
      if (n === a.cur + a.producto) return { texto: '¡Ojo! Sumaste. Aquí restamos para ver cuánto sobra.' };
      if (typeof n === 'number' && n >= a.divisor) return { texto: `Lo que sobra tiene que ser menor que ${a.divisor}. Revisa la resta ${a.cur} − ${a.producto}.` };
      if (intento === 1) return { texto: `Cuenta desde ${a.producto} hasta ${a.cur}. ¿Cuántos saltos son?` };
      return { texto: `Tienes ${a.cur} y quitas ${a.producto}.`, pista: pistaPara(`${a.cur} − ${a.producto}`) };
    },
    'division-bajar'() {
      return { texto: 'Baja la cifra que sigue en el dividendo: la que está justo a la derecha de las que ya usamos. Mira la casilla resaltada arriba.' };
    },

    // ---- Cadenas (fracciones, potencias, números…) ----
    'fraccion-mismo-den'(n, a) {
      return { texto: `El denominador es el número de abajo. Aquí son ${a.b} y ${a.d}: ${a.b === a.d ? 'son iguales' : 'son diferentes'}.` };
    },
    'fraccion-comun'(n, a) {
      if (typeof n === 'number' && n % a.b === 0 && n % a.d === 0) return { texto: `${n} sí está en las dos tablas, pero hay uno más pequeño. Busca el primero que se repite.` };
      return { texto: `Mira las dos listas y busca el primer número que aparece en las dos.`, pista: { tipo: 'listas', listas: [{ titulo: `Tabla del ${a.b}`, valores: U.multiplos(a.b, 10) }, { titulo: `Tabla del ${a.d}`, valores: U.multiplos(a.d, 10) }] } };
    },
    'fraccion-factor'(n, a) {
      return { texto: `Recorre la tabla del ${a.y} hasta llegar a ${a.m}. ¿Cuántos saltos diste?`, pista: { tipo: 'tabla', n: a.y, hasta: 10, marca: a.m } };
    },
    'fraccion-denominador'(n, a) {
      if (n === a.suma) return { texto: `¡Ojo! Los denominadores no se suman. El de abajo dice el tamaño de los pedazos, y los pedazos siguen siendo del mismo tamaño: ${a.den}.` };
      return { texto: `Los pedazos son ${U.fraccionALetras(2, a.den).split(' ').slice(1).join(' ')}: el denominador se queda igual.` };
    },
    'simplificar-se-puede'(n, a) {
      if (a.g > 1) {
        let p = 2;
        while (a.n % p !== 0 || a.d % p !== 0) p++;
        return { texto: `Mira las dos listas: el ${p} está en las dos. El ${a.n} y el ${a.d} se pueden dividir exacto entre ${p}.` };
      }
      return { texto: `Revisa las listas: el único número que está en las dos es el 1. Entonces no se puede simplificar.` };
    },
    'simplificar-mcd'(n, a) {
      if (typeof n === 'number' && n > 1 && a.n % n === 0 && a.d % n === 0) return { texto: `${n} sí divide a los dos, pero hay uno más grande en las dos listas.` };
      return { texto: 'Busca el número más grande que esté en las dos listas.' };
    },
    'potencia-significado'(n, a) {
      if (n === `${a.base} × ${a.exp}`) return { texto: `Ese es el error más común. El ${a.exp} pequeño no multiplica: dice cuántas veces se escribe el ${a.base} para multiplicarlo por sí mismo.` };
      return { texto: `El ${a.exp} pequeño dice cuántas veces se multiplica el ${a.base} por sí mismo.` };
    },
    'comparar-simbolo'(n) {
      return { texto: 'Truco: la boca del cocodrilo (< o >) siempre se abre hacia el número más grande. Si son iguales, va =.' };
    },
    'redondear-elegir'(n, a) {
      return { texto: `La cifra que decide es ${a.cifra}. Si es 5 o más, se sube a ${U.fmt(a.arriba)}; si es menos de 5, se baja a ${U.fmt(a.abajo)}.`, pista: { tipo: 'recta', min: a.abajo, max: a.arriba, marca: a.n } };
    },
    'valor-cifra'(n, a) {
      return { texto: `El ${a.cifra} está en las ${U.nombreLugar(a.lugar)}. Escribe el ${a.cifra} y ${a.lugar === 0 ? 'nada más' : 'agrégale ' + a.lugar + (a.lugar === 1 ? ' cero' : ' ceros')}.`, pista: { tipo: 'bloques', numero: a.numero } };
    },
    'serie-salto'(n, a) {
      return { texto: `Mira dos números seguidos: del ${a.x} al ${a.y}. ¿Cuánto ${a.crece ? 'aumentó' : 'disminuyó'}?` };
    },
    'contar-partes'() {
      return { texto: 'Cuenta despacio, tocando cada parte con el dedo. Las partes deben ser todas del mismo tamaño.' };
    },
    'fraccion-decimal'(n, a, intento) {
      if (intento === 1) return { texto: `Después de la coma van ${a.dec === 1 ? 'una cifra (las décimas)' : 'dos cifras (las centésimas)'}. Antes de la coma va 0, porque no alcanza a ser un entero.` };
      return { texto: `Escribe 0, luego la coma y después ${a.dec === 1 ? 'el ' + a.n : (a.n < 10 ? '0' + a.n : a.n)}.` };
    },
    'fraccion-reparto'(n, a) {
      return { texto: `Lo que se reparte (${a.a}) va arriba y entre cuántas personas (${a.b}) va abajo.` };
    },
    'es-multiplo'(n, a) {
      return { texto: `Busca el ${a.n} en la tabla del ${a.m}. Si aparece, sí es múltiplo; si no aparece, no lo es.`, pista: { tipo: 'tabla', n: a.m, hasta: 10, marca: a.n } };
    },
    'promedio-reparto'(n, a) {
      return { texto: `Imagina que repartes los ${a.total} en ${a.n} grupos iguales. ¿Cuántos quedan en cada grupo?`, pista: pistaPara(`${a.total} ÷ ${a.n}`) };
    }
  };

  function generico(paso, resp, intento) {
    const expr = paso.expresion || (paso.ayuda && paso.ayuda.expr);
    if (intento === 1) return { texto: expr ? `No es ${resp}. Revisa otra vez: ${expr}.` : `No es ${resp}. Léelo otra vez con calma.` };
    return { texto: expr ? `Haz la cuenta ${expr} despacio. Usa el dibujo para ayudarte.` : 'Mira la parte resaltada y vuelve a intentarlo.', pista: pistaPara(expr) };
  }

  function diagnosticar(paso, respuesta, intento) {
    if (intento >= 3) {
      const porque = paso.expresion && paso.tipo === 'mini' ? ` porque ${paso.expresion} = ${paso.esperado}` : '';
      return { texto: `Te muestro: la respuesta es ${paso.esperado}${porque}. Mírala bien y sigamos.`, revelar: true };
    }
    const a = paso.ayuda || {};
    const r = limpiar(respuesta);
    const n = /^\d+$/.test(r) ? Number(r) : r;
    const f = CLASES[a.clase];
    const res = (f && f(n, a, intento, paso)) || generico(paso, r, intento);
    const pista = res.pista || (intento > 1 ? pistaPara(paso.expresion || a.expr) : undefined);
    return { texto: (intento === 1 ? U.elegir(CALMA) + ' ' : '') + res.texto, pista };
  }

  MM.diagnostico = { esCorrecta, diagnosticar, felicitar, pistaPara };
})(globalThis.MM = globalThis.MM || {});
