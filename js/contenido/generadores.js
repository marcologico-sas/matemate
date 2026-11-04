/* MateMate · contenido/generadores.js
   Crea ejercicios al azar a partir de los parámetros "gen" de cada nivel del currículo.
     MM.generar(gen) → ejercicio del motor ({ tipo: 'vertical' | 'cadena', pasos, … }) + enunciado
   Parámetros por motor (ver plan/01 §5):
     suma            { cifras: [3,3(,2)], llevar: 'si'|'no'|'cualquiera', decimales?: 1|2 }
     resta           { cifras: [4,3], prestar: 'si'|'no'|'cualquiera', ceros?: true, decimales?: 1|2 }
     multiplicacion  { cifras: [3,2], llevar: 'si'|'no'|'cualquiera', decimales?: 1|2 }
     division        { cifras: [3,1], residuo: 'si'|'no'|'cualquiera', ceroCociente?: true|false, divisorMax?: n }
     cadena          { tipo: '<nombre en MM.motor.cadenas>', …parámetros propios } */
(function (MM) {
  'use strict';
  const U = MM.util;

  function intentar(crear, valido) {
    for (let i = 0; i < 2000; i++) {
      const x = crear();
      if (x && (!valido || valido(x))) return x;
    }
    throw new Error('generador: no encontré un ejercicio que cumpla las condiciones');
  }
  const natural = c => (c <= 1 ? U.azar(1, 9) : U.azar(Math.pow(10, c - 1), Math.pow(10, c) - 1));
  function decimal(cEnt, dec) {   // "12,35": parte entera de cEnt cifras y exactamente dec decimales (sin 0 final)
    const ent = cEnt <= 1 ? U.azar(0, 9) : natural(cEnt);
    let d;
    do { d = String(U.azar(1, Math.pow(10, dec) - 1)).padStart(dec, '0'); } while (d.endsWith('0'));
    return ent + ',' + d;
  }
  const cifrasDe = t => t.split('').reverse().map(Number);
  const cumple = (modo, cantidad) => modo === 'si' ? cantidad > 0 : modo === 'no' ? cantidad === 0 : true;

  function contarLlevadas(textos) {
    let lleva = 0, n = 0;
    const L = Math.max(...textos.map(t => t.length));
    for (let pos = 0; pos < L; pos++) {
      const s = textos.reduce((a, t) => a + (pos < t.length ? Number(t[t.length - 1 - pos]) : 0), 0) + lleva;
      lleva = Math.floor(s / 10);
      if (lleva) n++;
    }
    return n;
  }
  function contarPrestamos(A, B) {
    const a = cifrasDe(A), b = cifrasDe(B);
    let presta = 0, n = 0;
    for (let pos = 0; pos < a.length; pos++) {
      const arriba = a[pos] - presta, abajo = pos < b.length ? b[pos] : 0;
      presta = arriba < abajo ? 1 : 0;
      n += presta;
    }
    return n;
  }
  function llevaEnMultiplicacion(A, B) {   // ¿alguna llevada intermedia?
    const a = cifrasDe(A);
    return cifrasDe(B).some(b => {
      let lleva = 0;
      return a.some((x, j) => { lleva = Math.floor((x * b + lleva) / 10); return lleva > 0 && j < a.length - 1; });
    });
  }
  const sinCeros = n => !String(n).includes('0');

  const GEN = {
    suma(p) {
      const nums = intentar(() => {
        const ns = p.cifras.map((c, i) => (p.decimales ? decimal(c, i === 0 ? p.decimales : U.azar(1, p.decimales)) : String(natural(c))));
        return cumple(p.llevar || 'cualquiera', contarLlevadas(U.escalar(ns).textos)) ? ns : null;
      });
      const ej = MM.motor.suma(nums);
      ej.enunciado = nums.map(U.fmt).join(' + ');
      return ej;
    },

    resta(p) {
      const [ca, cb] = p.cifras;
      const par = intentar(() => {
        let A;
        if (p.decimales) A = decimal(ca, U.azar(1, p.decimales));
        else if (p.ceros && Math.random() < 0.5) A = String(U.azar(1, 9) * Math.pow(10, ca - 1));          // 500, 3000…
        else if (p.ceros) { const s = String(natural(ca)).split(''); s[U.azar(1, Math.max(1, ca - 2))] = '0'; A = s.join(''); }
        else A = String(natural(ca));
        const B = p.decimales ? decimal(cb, p.decimales) : String(natural(cb));
        const e = U.escalar([A, B]);
        if (Number(e.textos[0]) <= Number(e.textos[1])) return null;
        if (!cumple(p.prestar || 'cualquiera', contarPrestamos(e.textos[0], e.textos[1]))) return null;
        if (p.ceros && !e.textos[0].slice(1).includes('0')) return null;
        return [A, B];
      });
      const ej = MM.motor.resta(par[0], par[1]);
      ej.enunciado = `${U.fmt(par[0])} − ${U.fmt(par[1])}`;
      return ej;
    },

    multiplicacion(p) {
      const [ca, cb] = p.cifras;
      const par = intentar(() => {
        const A = p.decimales ? decimal(ca, p.decimales) : String(natural(ca));
        const B = String(cb === 1 ? U.azar(2, 9) : natural(cb));
        if (!sinCeros(B)) return null;                                     // sin ceros en el multiplicador
        const sa = U.partir(A), digA = (sa.ent + sa.dec).replace(/^0+(?=\d)/, '');
        if (!cumple(p.llevar || 'cualquiera', llevaEnMultiplicacion(digA, B) ? 1 : 0)) return null;
        if (p.decimales) {
          const P = String(Number(digA) * Number(B));
          if (P.length <= sa.dec.length || P.endsWith('0')) return null;    // producto ≥ 1 y sin 0 al final
        }
        return [A, B];
      });
      const ej = MM.motor.multiplicacion(par[0], par[1]);
      ej.enunciado = `${U.fmt(par[0])} × ${U.fmt(par[1])}`;
      return ej;
    },

    division(p) {
      const [ca, cb] = p.cifras;
      const x = intentar(() => {
        const d = cb === 1 ? U.azar(2, 9) : U.azar(11, p.divisorMax || 39);
        const min = Math.pow(10, ca - 1), max = Math.pow(10, ca) - 1;
        const qMin = Math.ceil(min / d), qMax = Math.floor(max / d);
        if (qMin > qMax) return null;
        const q = U.azar(qMin, qMax);
        const r = p.residuo === 'no' ? 0 : p.residuo === 'si' ? U.azar(1, d - 1) : U.azar(0, d - 1);
        const D = q * d + r;
        if (D > max || D < min) return null;
        const cociente = String(Math.floor(D / d));
        if (p.ceroCociente === true && !cociente.includes('0')) return null;
        if (p.ceroCociente === false && cociente.includes('0')) return null;
        return { D, d };
      });
      const ej = MM.motor.division(String(x.D), String(x.d));
      ej.enunciado = `${U.fmt(x.D)} ÷ ${x.d}`;
      return ej;
    },

    cadena(p) {
      const f = CADENA[p.tipo];
      if (!f) throw new Error('generador: cadena desconocida ' + p.tipo);
      return f(p, MM.motor.cadenas);
    }
  };

  const EMOJIS = ['⚽', '🍬', '🃏', '🍎', '⭐', '🧃', '🖍️', '🏀'];
  const DENS = [2, 3, 4, 5, 6, 8, 10, 12];
  const propia = b => intentar(() => U.azar(1, b - 1), x => U.mcd(x, b) === 1);   // numerador sin simplificar posible

  const CADENA = {
    directa(p, K) {
      const emoji = p.emoji || U.elegir(EMOJIS);
      if (p.op === '+') { const a = U.azar(1, p.max - 1); return K.directa(a, '+', U.azar(1, p.max - a), emoji); }
      if (p.op === '−') { const a = U.azar(2, p.max); return K.directa(a, '−', U.azar(1, a - 1), emoji); }
      if (p.op === '×') return K.directa(U.elegir(p.tablas), '×', U.azar(1, 10), emoji);
      const d = U.elegir(p.tablas);
      return K.directa(d * U.azar(1, 10), '÷', d, emoji);
    },
    cifraEnLugar: (p, K) => { const n = natural(p.cifras); return K.cifraEnLugar(n, U.azar(0, p.cifras - 1)); },
    descomponer: (p, K) => K.descomponer(natural(p.cifras)),
    leerNumero: (p, K) => K.leerNumero(natural(p.cifras)),
    escribirNumero: (p, K) => K.escribirNumero(natural(p.cifras)),
    compararNumeros(p, K) {
      const a = natural(p.cifras), azar = Math.random();
      if (azar < 0.1) return K.compararNumeros(a, a);
      if (azar < 0.4 && p.cifras > 1) return K.compararNumeros(a, natural(p.cifras - 1));
      const s = String(a).split(''), i = U.azar(1, s.length - 1);
      s[i] = String((Number(s[i]) + U.azar(1, 9)) % 10);
      return Math.random() < 0.5 ? K.compararNumeros(a, Number(s.join(''))) : K.compararNumeros(Number(s.join('')), a);
    },
    redondear(p, K) {
      const lugar = U.elegir(p.lugares || [1]);
      const n = intentar(() => natural(p.cifras), x => x % Math.pow(10, lugar) !== 0 && x > Math.pow(10, lugar));
      return K.redondear(n, lugar);
    },
    serie(p, K) {
      const largo = p.largo || 4;
      if (p.multiplicativa) {
        const r = U.elegir([2, 3]), inicio = U.azar(1, 5);
        return K.serie(Array.from({ length: largo }, (_, i) => inicio * Math.pow(r, i)), true);
      }
      const s = U.elegir(p.saltos);
      if (p.decreciente) {
        const inicio = s * (largo + U.azar(1, 5)) + U.azar(0, s - 1);
        return K.serie(Array.from({ length: largo }, (_, i) => inicio - s * i));
      }
      const inicio = U.azar(1, s * 3);
      return K.serie(Array.from({ length: largo }, (_, i) => inicio + s * i));
    },
    fraccionDeFigura(p, K) {
      const d = U.azar(2, p.maxDen);
      return K.fraccionDeFigura(U.azar(1, d - 1), d, d <= 8 && Math.random() < 0.5 ? 'circulo' : 'barra');
    },
    fraccionDeCantidad(p, K) {
      const d = U.elegir(p.dens), veces = U.azar(2, Math.max(2, Math.floor(p.maxTotal / d)));
      return K.fraccionDeCantidad(propia(d), d, d * veces, p.emoji || U.elegir(EMOJIS));
    },
    fraccionEquivalente(p, K) {
      const b = U.azar(2, Math.floor(p.maxDen / 2));
      return K.fraccionEquivalente(propia(b), b, b * U.azar(2, Math.floor(p.maxDen / b)));
    },
    simplificar(p, K) {
      const b = U.azar(2, Math.floor(p.maxDen / 2)), f = U.azar(2, Math.floor(p.maxDen / b));
      return K.simplificar(propia(b) * f, b * f);
    },
    compararFracciones(p, K) {
      const modo = U.elegir(p.modos);
      if (modo === 'mismoDen') { const d = U.azar(3, 12); const [a, c] = U.barajar([U.azar(1, d - 1), U.azar(1, d - 1)]); return K.compararFracciones(a, d, c, d); }
      if (modo === 'mismoNum') { const [b, d] = U.barajar(DENS).slice(0, 2); const n = U.azar(1, Math.min(b, d) - 1); return K.compararFracciones(n, b, n, d); }
      return intentar(() => {
        const [b, d] = U.barajar(DENS).slice(0, 2);
        return U.mcm(b, d) <= 24 ? K.compararFracciones(propia(b), b, propia(d), d) : null;
      });
    },
    sumaFracciones(p, K) {
      const signo = p.signo === 'mixto' ? U.elegir(['+', '−']) : p.signo;
      return intentar(() => {
        let a, b, c, d;
        if (p.den === 'igual') { b = d = U.azar(3, p.maxDen); a = U.azar(1, b - 1); c = U.azar(1, b - 1); }
        else {
          [b, d] = U.barajar(DENS.filter(x => x <= p.maxDen)).slice(0, 2);
          if (U.mcm(b, d) > 24) return null;
          a = propia(b); c = propia(d);
        }
        if (signo === '+' && a * d + c * b > b * d) return null;            // que no pase de 1 entero
        if (signo === '−' && a * d <= c * b) return null;                  // que dé positivo
        return K.sumaFracciones(a, b, c, d, signo);
      });
    },
    multiplicarFracciones(p, K) {
      const b = U.azar(2, p.maxDen), d = U.azar(2, p.maxDen);
      return K.multiplicarFracciones(propia(b), b, propia(d), d);
    },
    fraccionADecimal: (p, K) => K.fraccionADecimal(p.den === 10 ? U.azar(1, 9) : intentar(() => U.azar(1, 99), x => x % 10 !== 0), p.den),
    esMultiplo(p, K) {
      const m = U.elegir(p.tablas);
      return K.esMultiplo(Math.random() < 0.5 ? m * U.azar(2, 10) : m * U.azar(2, 9) + U.azar(1, m - 1), m);
    },
    multiploComun(p, K) {
      return intentar(() => {
        const a = U.azar(2, p.max), b = U.azar(2, p.max), m = U.mcm(a, b);
        return a !== b && m !== Math.max(a, b) && m / a <= 10 && m / b <= 10 ? K.multiploComun(a, b) : null;
      });
    },
    potencia: (p, K) => K.potencia(U.elegir(p.bases), U.elegir(p.exps)),
    promedio(p, K) {
      return intentar(() => {
        const datos = Array.from({ length: p.datos }, () => U.azar(0, p.max));
        const total = datos.reduce((x, y) => x + y, 0);
        return total > 0 && total % p.datos === 0 ? K.promedio(datos, p.etiqueta || 'goles') : null;
      });
    }
  };

  MM.generar = gen => GEN[gen.motor](gen);
  MM.generadores = { GEN, CADENA, contarLlevadas, contarPrestamos };
})(globalThis.MM = globalThis.MM || {});
