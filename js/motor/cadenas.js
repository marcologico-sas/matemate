/* MateMate · motor/cadenas.js
   Ejercicios "en cadena" (horizontales): una serie de mini-pasos que se van anotando
   en una pizarra. Se usan para fracciones, potencias, promedio, series, redondeo,
   valor posicional, comparar y leer números, tablas y cálculo mental.
   Cada generador devuelve { tipo: 'cadena', enunciado, visual, pasos, resultado }.
   Convenciones de texto (las dibuja la interfaz y las lee la voz):
     [3/4]  → fracción apilada          5^2 → potencia (5 con un 2 pequeño arriba)
   Campo extra de los pasos: linea → texto que se agrega a la pizarra al acertar. */
(function (MM) {
  'use strict';
  const U = MM.util;
  MM.motor = MM.motor || {};
  const F = (n, d) => `[${n}/${d}]`;
  const cadena = (enunciado, visual, pasos, resultado) => ({ tipo: 'cadena', enunciado, visual, pasos, resultado });

  // ---------- Fracciones ----------
  function pasosSimplificar(n, d, pasos) {
    const g = U.mcd(n, d);
    const listas = { tipo: 'listas', listas: [{ titulo: `Divisores de ${n}`, valores: U.divisores(n) }, { titulo: `Divisores de ${d}`, valores: U.divisores(d) }] };
    pasos.push({
      tipo: 'opcion', opciones: ['Sí', 'No'], esperado: g > 1 ? 'Sí' : 'No', visual: listas,
      texto: `¿Se puede simplificar ${F(n, d)}? Es decir: ¿hay un número mayor que 1 que divida exacto al ${n} y al ${d}?`,
      ayuda: { clase: 'simplificar-se-puede', n, d, g }
    });
    if (g === 1) return [n, d];
    pasos.push({
      tipo: 'mini', expresion: `Mayor divisor de ${n} y ${d}`, esperado: String(g), visual: listas,
      texto: 'Busca el número más grande que esté en las dos listas.',
      ayuda: { clase: 'simplificar-mcd', n, d, g }
    });
    pasos.push({ tipo: 'mini', expresion: `${n} ÷ ${g}`, esperado: String(n / g), texto: `Divide el numerador entre ${g}.`, ayuda: { clase: 'directa' } });
    pasos.push({
      tipo: 'mini', expresion: `${d} ÷ ${g}`, esperado: String(d / g), texto: `Divide el denominador entre ${g}.`,
      linea: `${F(n, d)} = ${F(n / g, d / g)}`, ayuda: { clase: 'directa' }
    });
    return [n / g, d / g];
  }

  // ¿Qué fracción está pintada?
  function fraccionDeFigura(n, d, forma) {
    const visual = { tipo: 'fraccion', n, d, forma: forma || 'barra' };
    const pasos = [
      { tipo: 'mini', expresion: 'Partes iguales', esperado: String(d), texto: '¿En cuántas partes iguales está dividida la figura?', visual, ayuda: { clase: 'contar-partes' } },
      { tipo: 'mini', expresion: 'Partes pintadas', esperado: String(n), texto: '¿Cuántas partes están pintadas?', visual, ayuda: { clase: 'contar-partes' } },
      {
        tipo: 'info', ayuda: { clase: 'info' }, linea: `Pintado: ${F(n, d)}`,
        texto: `Las pintadas van arriba (numerador) y el total de partes va abajo (denominador): ${F(n, d)}. Se lee ${U.fraccionALetras(n, d)}.`
      }
    ];
    return cadena('¿Qué fracción está pintada?', visual, pasos, F(n, d));
  }

  function simplificar(n, d) {
    const pasos = [];
    const [rn, rd] = pasosSimplificar(n, d, pasos);
    return cadena(`Simplifica ${F(n, d)}`, { tipo: 'fracciones', items: [{ n, d }], signo: '' }, pasos, F(rn, rd));
  }

  // [3/10] → 0,3   ·   [25/100] → 0,25
  function fraccionADecimal(n, den) {
    const dec = den === 10 ? 1 : 2;
    const valor = U.conComa(String(n).padStart(dec + 1, '0'), dec);
    const nombre = den === 10 ? 'décimas' : 'centésimas';
    const pasos = [
      {
        tipo: 'info', ayuda: { clase: 'info' },
        texto: `${F(n, den)} son ${n} ${n === 1 ? nombre.slice(0, -1) : nombre}. Las ${nombre} se escriben con ${dec === 1 ? 'una cifra' : 'dos cifras'} después de la coma.`
      },
      {
        tipo: 'mini', expresion: F(n, den), esperado: valor, texto: 'Escríbelo con coma. Usa la tecla de la coma.',
        linea: `${F(n, den)} = ${valor}`, ayuda: { clase: 'fraccion-decimal', n, den, valor, dec }
      }
    ];
    return cadena(`${F(n, den)} con coma`, { tipo: 'fraccion', n, d: den, forma: den === 10 ? 'barra' : 'cuadricula100' }, pasos, valor);
  }

  // Fracción como reparto (cociente): a tortas entre b personas → [a/b] para cada una (a < b)
  function fraccionComoReparto(a, b, emoji) {
    const opciones = U.barajar([...new Set([F(a, b), F(b, a), F(1, b)])]);
    const pasos = [
      {
        tipo: 'info', ayuda: { clase: 'info' }, visual: { tipo: 'reparto', total: a, entre: b, emoji: emoji || '🎂', partir: true },
        texto: `Hay menos ${emoji === '🍕' ? 'pizzas' : 'tortas'} que personas: hay que partir cada una en ${b} pedazos iguales y darle un pedazo de cada una a cada persona.`
      },
      {
        tipo: 'opcion', opciones, esperado: F(a, b), linea: `${a} ÷ ${b} = ${F(a, b)}`,
        texto: `A cada persona le toca un pedazo de cada una: ${a} ${a === 1 ? 'pedazo' : 'pedazos'} de [1/${b}]. ¿Qué fracción le toca a cada persona?`,
        ayuda: { clase: 'fraccion-reparto', a, b }
      }
    ];
    return cadena(`${a} ÷ ${b}`, { tipo: 'reparto', total: a, entre: b, emoji: emoji || '🎂', partir: true }, pasos, F(a, b));
  }

  // ¿n es múltiplo de m?
  function esMultiplo(n, m) {
    const si = n % m === 0;
    const pasos = [{
      tipo: 'opcion', opciones: ['Sí', 'No'], esperado: si ? 'Sí' : 'No', visual: { tipo: 'tabla', n: m, hasta: 10, marca: n },
      texto: `¿El ${n} está en la tabla del ${m}? Es decir, ¿${n} es múltiplo de ${m}?`,
      linea: si ? `${n} = ${m} × ${n / m}: sí es múltiplo de ${m}` : `${n} no está en la tabla del ${m}`,
      ayuda: { clase: 'es-multiplo', n, m }
    }];
    return cadena(`¿${n} es múltiplo de ${m}?`, { tipo: 'tabla', n: m, hasta: 10 }, pasos, si ? 'Sí' : 'No');
  }

  // Primer múltiplo común (el que se usa para sumar fracciones)
  function multiploComun(a, b) {
    const m = U.mcm(a, b);
    const listas = { tipo: 'listas', listas: [{ titulo: `Tabla del ${a}`, valores: U.multiplos(a, 10) }, { titulo: `Tabla del ${b}`, valores: U.multiplos(b, 10) }] };
    const pasos = [{
      tipo: 'mini', expresion: `Primer número común de ${a} y ${b}`, esperado: String(m), visual: listas,
      texto: `Busca el primer número que aparece en la tabla del ${a} y también en la del ${b}.`,
      linea: `El primer múltiplo común de ${a} y ${b} es ${m}`, ayuda: { clase: 'fraccion-comun', b: a, d: b, m }
    }];
    return cadena(`Múltiplo común de ${a} y ${b}`, listas, pasos, String(m));
  }

  // [a/b] ± [c/d]  (con igual o distinto denominador; el resultado se simplifica)
  function sumaFracciones(a, b, c, d, signo) {
    signo = signo || '+';
    const pasos = [];
    const iguales = b === d;
    pasos.push({
      tipo: 'opcion', opciones: ['Sí', 'No'], esperado: iguales ? 'Sí' : 'No',
      texto: '¿Las dos fracciones tienen el mismo denominador (el número de abajo)?',
      ayuda: { clase: 'fraccion-mismo-den', b, d }
    });
    let n1 = a, n2 = c, den = b;
    if (!iguales) {
      const m = U.mcm(b, d);
      pasos.push({
        tipo: 'mini', expresion: `Primer número común de ${b} y ${d}`, esperado: String(m),
        visual: { tipo: 'listas', listas: [{ titulo: `Tabla del ${b}`, valores: U.multiplos(b, 10) }, { titulo: `Tabla del ${d}`, valores: U.multiplos(d, 10) }] },
        texto: `Para sumar, los pedazos deben ser del mismo tamaño. Busca el primer número que esté en la tabla del ${b} y en la del ${d}.`,
        ayuda: { clase: 'fraccion-comun', b, d, m }
      });
      [[a, b], [c, d]].forEach(([x, y], i) => {
        const f = m / y;
        pasos.push({
          tipo: 'mini', expresion: `${y} × ? = ${m}`, esperado: String(f),
          texto: `¿Por cuánto multiplicamos el ${y} para llegar a ${m}?`, ayuda: { clase: 'fraccion-factor', y, m }
        });
        pasos.push({
          tipo: 'mini', expresion: `${x} × ${f}`, esperado: String(x * f),
          texto: `Lo de arriba se multiplica por lo mismo: ${x} × ${f}.`,
          linea: `${F(x, y)} = ${F(x * f, m)}`, ayuda: { clase: 'directa' }
        });
        if (i === 0) n1 = x * f; else n2 = x * f;
      });
      den = m;
    }
    pasos.push({
      tipo: 'mini', expresion: `Denominador del resultado`, esperado: String(den),
      texto: `Los pedazos son del mismo tamaño. ¿Qué número va abajo en el resultado?`,
      ayuda: { clase: 'fraccion-denominador', den, suma: iguales ? b + d : den * 2 }
    });
    const num = signo === '+' ? n1 + n2 : n1 - n2;
    pasos.push({
      tipo: 'mini', expresion: `${n1} ${signo} ${n2}`, esperado: String(num),
      texto: `Ahora ${signo === '+' ? 'suma' : 'resta'} los numeradores (los de arriba).`,
      linea: `${F(n1, den)} ${signo} ${F(n2, den)} = ${F(num, den)}`, ayuda: { clase: 'directa' }
    });
    let res = F(num, den);
    if (num === 0) {
      pasos.push({ tipo: 'info', texto: 'Da 0: no queda nada.', ayuda: { clase: 'info' } });
      res = '0';
    } else {
      const [rn, rd] = pasosSimplificar(num, den, pasos);
      res = F(rn, rd);
    }
    return cadena(`${F(a, b)} ${signo} ${F(c, d)}`, { tipo: 'fracciones', items: [{ n: a, d: b }, { n: c, d }], signo }, pasos, res);
  }

  // [n/d] de una cantidad: 3/4 de 20 láminas
  function fraccionDeCantidad(n, d, total, emoji) {
    if (total % d !== 0) throw new Error('fraccionDeCantidad: el total debe ser divisible por el denominador');
    const grupo = total / d;
    const pasos = [
      {
        tipo: 'mini', expresion: `${total} ÷ ${d}`, esperado: String(grupo),
        texto: `El ${d} de abajo dice en cuántos grupos iguales repartimos. Reparte las ${total} en ${d} grupos: ¿cuántas quedan en cada uno?`,
        visual: { tipo: 'grupos', emoji, grupos: d, porGrupo: grupo }, ayuda: { clase: 'directa' }
      },
      {
        tipo: 'mini', expresion: `${n} × ${grupo}`, esperado: String(n * grupo),
        texto: `El ${n} de arriba dice cuántos grupos tomamos. Toma ${n} ${n === 1 ? 'grupo' : 'grupos'} de ${grupo}.`,
        visual: { tipo: 'grupos', emoji, grupos: d, porGrupo: grupo, marcar: n },
        linea: `${F(n, d)} de ${total} = ${n * grupo}`, ayuda: { clase: 'directa' }
      }
    ];
    return cadena(`${F(n, d)} de ${total}`, { tipo: 'grupos', emoji, grupos: d, porGrupo: grupo }, pasos, String(n * grupo));
  }

  // [a/b] = [?/nuevoDen]
  function fraccionEquivalente(a, b, nuevoDen) {
    const f = nuevoDen / b;
    const pasos = [
      { tipo: 'mini', expresion: `${b} × ? = ${nuevoDen}`, esperado: String(f), texto: `¿Por cuánto multiplicamos el ${b} para llegar a ${nuevoDen}?`, ayuda: { clase: 'fraccion-factor', y: b, m: nuevoDen } },
      { tipo: 'mini', expresion: `${a} × ${f}`, esperado: String(a * f), texto: `Arriba se multiplica por el mismo número: ${a} × ${f}.`, linea: `${F(a, b)} = ${F(a * f, nuevoDen)}`, ayuda: { clase: 'directa' } }
    ];
    return cadena(`${F(a, b)} = ${F('?', nuevoDen)}`, { tipo: 'fracciones', items: [{ n: a, d: b }, { n: a * f, d: nuevoDen }], signo: '=' }, pasos, F(a * f, nuevoDen));
  }

  // [a/b] ? [c/d]  → '<', '>' o '='
  function compararFracciones(a, b, c, d) {
    const pasos = [];
    let x = a, y = c;
    const simbolo = (p, q) => (p < q ? '<' : p > q ? '>' : '=');
    if (b === d) {
      pasos.push({ tipo: 'info', texto: `Tienen el mismo denominador: los pedazos son del mismo tamaño. Gana la que tenga más pedazos (el número de arriba).`, ayuda: { clase: 'info' } });
    } else if (a === c) {
      pasos.push({ tipo: 'info', texto: `Tienen el mismo numerador. Entre más partes se corte el entero, más pequeño es cada pedazo: ${F(1, Math.min(b, d))} es más grande que ${F(1, Math.max(b, d))}.`, ayuda: { clase: 'info' } });
      x = 1 / b; y = 1 / d;
    } else {
      const m = U.mcm(b, d);
      pasos.push({
        tipo: 'mini', expresion: `Primer número común de ${b} y ${d}`, esperado: String(m),
        visual: { tipo: 'listas', listas: [{ titulo: `Tabla del ${b}`, valores: U.multiplos(b, 10) }, { titulo: `Tabla del ${d}`, valores: U.multiplos(d, 10) }] },
        texto: 'Para comparar, convertimos las dos a pedazos del mismo tamaño. Busca el primer número común de las dos tablas.',
        ayuda: { clase: 'fraccion-comun', b, d, m }
      });
      pasos.push({ tipo: 'mini', expresion: `${a} × ${m / b}`, esperado: String(a * m / b), texto: `${F(a, b)} = ${F('?', m)}. Multiplica arriba por ${m / b}.`, linea: `${F(a, b)} = ${F(a * m / b, m)}`, ayuda: { clase: 'directa' } });
      pasos.push({ tipo: 'mini', expresion: `${c} × ${m / d}`, esperado: String(c * m / d), texto: `${F(c, d)} = ${F('?', m)}. Multiplica arriba por ${m / d}.`, linea: `${F(c, d)} = ${F(c * m / d, m)}`, ayuda: { clase: 'directa' } });
      x = a * m / b; y = c * m / d;
    }
    const s = simbolo(x, y);
    pasos.push({ tipo: 'opcion', opciones: ['<', '>', '='], esperado: s, texto: `¿Qué símbolo va? ${F(a, b)} __ ${F(c, d)}`, linea: `${F(a, b)} ${s} ${F(c, d)}`, ayuda: { clase: 'comparar-simbolo' } });
    return cadena(`${F(a, b)} __ ${F(c, d)}`, { tipo: 'fracciones', items: [{ n: a, d: b }, { n: c, d }], signo: '?' }, pasos, s);
  }

  // [a/b] × [c/d]
  function multiplicarFracciones(a, b, c, d) {
    const pasos = [
      { tipo: 'mini', expresion: `${a} × ${c}`, esperado: String(a * c), texto: 'Multiplica los de arriba (numeradores).', ayuda: { clase: 'directa' } },
      { tipo: 'mini', expresion: `${b} × ${d}`, esperado: String(b * d), texto: 'Ahora multiplica los de abajo (denominadores).', linea: `${F(a, b)} × ${F(c, d)} = ${F(a * c, b * d)}`, ayuda: { clase: 'directa' } }
    ];
    const [rn, rd] = pasosSimplificar(a * c, b * d, pasos);
    return cadena(`${F(a, b)} × ${F(c, d)}`, { tipo: 'fracciones', items: [{ n: a, d: b }, { n: c, d }], signo: '×' }, pasos, F(rn, rd));
  }

  // ---------- Potencias ----------
  function potencia(base, exp) {
    const factores = Array(exp).fill(base).join(' × ');
    const opciones = [...new Set([factores, `${base} × ${exp}`, `${base} + ${exp}`])];   // 2^2: evita opciones repetidas
    const pasos = [{
      tipo: 'opcion', opciones: U.barajar(opciones), esperado: factores,
      texto: `¿Qué quiere decir ${base}^${exp}?`, linea: `${base}^${exp} = ${factores}`,
      ayuda: { clase: 'potencia-significado', base, exp }
    }];
    let acc = base;
    for (let i = 2; i <= exp; i++) {
      pasos.push({
        tipo: 'mini', expresion: `${acc} × ${base}`, esperado: String(acc * base),
        texto: i === 2 ? 'Multiplica de a dos, de izquierda a derecha.' : 'Sigue multiplicando por la base.',
        linea: i === exp ? `${base}^${exp} = ${acc * base}` : undefined, ayuda: { clase: 'mult-tabla', a: base, b: acc, producto: acc * base }
      });
      acc *= base;
    }
    const visual = exp === 2 ? { tipo: 'arreglo', filas: base, columnas: base } : { tipo: 'potencia', base, exp };
    return cadena(`${base}^${exp}`, visual, pasos, String(acc));
  }

  // ---------- Promedio (media) ----------
  function promedio(datos, etiqueta) {
    const total = datos.reduce((x, y) => x + y, 0);
    if (total % datos.length !== 0) throw new Error('promedio: la suma debe ser divisible por la cantidad de datos');
    const pasos = [];
    let acc = datos[0];
    for (let i = 1; i < datos.length; i++) {
      pasos.push({
        tipo: 'mini', expresion: `${acc} + ${datos[i]}`, esperado: String(acc + datos[i]),
        texto: i === 1 ? 'Primero suma todos los datos, de a dos.' : 'Súmale el siguiente.',
        linea: i === datos.length - 1 ? `${datos.join(' + ')} = ${total}` : undefined, ayuda: { clase: 'directa' }
      });
      acc += datos[i];
    }
    pasos.push({
      tipo: 'mini', expresion: `${total} ÷ ${datos.length}`, esperado: String(total / datos.length),
      texto: `Ahora reparte el total en partes iguales: hay ${datos.length} datos.`,
      linea: `Promedio = ${total} ÷ ${datos.length} = ${total / datos.length}`, ayuda: { clase: 'promedio-reparto', total, n: datos.length }
    });
    return cadena(`Promedio de ${datos.join(', ')}`, { tipo: 'barras', valores: datos, etiqueta }, pasos, String(total / datos.length));
  }

  // ---------- Series (patrones) ----------
  function serie(valores, multiplicativa) {
    const [x, y] = valores, ultimo = valores[valores.length - 1];
    const pasos = [];
    let sig;
    if (multiplicativa) {
      const r = y / x;
      sig = ultimo * r;
      pasos.push({ tipo: 'mini', expresion: `${x} × ? = ${y}`, esperado: String(r), texto: '¿Por cuánto se multiplica cada número para dar el siguiente?', ayuda: { clase: 'serie-salto', x, y, crece: true } });
      pasos.push({ tipo: 'mini', expresion: `${ultimo} × ${r}`, esperado: String(sig), texto: 'Aplica la misma regla al último número.', linea: `${valores.join(', ')}, ${sig}`, ayuda: { clase: 'directa' } });
    } else {
      const s = y - x, crece = s > 0;
      sig = ultimo + s;
      pasos.push({ tipo: 'mini', expresion: crece ? `${y} − ${x}` : `${x} − ${y}`, esperado: String(Math.abs(s)), texto: `¿Cuánto ${crece ? 'aumenta' : 'disminuye'} cada vez?`, ayuda: { clase: 'serie-salto', x, y, crece } });
      pasos.push({ tipo: 'mini', expresion: crece ? `${ultimo} + ${s}` : `${ultimo} − ${-s}`, esperado: String(sig), texto: 'Aplica el mismo salto al último número.', linea: `${valores.join(', ')}, ${sig}`, ayuda: { clase: 'directa' } });
    }
    return cadena(`${valores.join(', ')}, ?`, { tipo: 'serie', valores }, pasos, String(sig));
  }

  // ---------- Números: valor posicional, comparar, redondear, leer ----------
  function descomponer(numero) {
    const s = String(numero), pasos = [], partes = [];
    s.split('').forEach((ch, i) => {
      const lugar = s.length - 1 - i, valor = Number(ch) * Math.pow(10, lugar);
      if (ch === '0') return;
      partes.push(valor);
      pasos.push({
        tipo: 'mini', expresion: `El ${ch} de las ${U.nombreLugar(lugar)}`, esperado: String(valor),
        texto: `¿Cuánto vale el ${ch} en ${U.fmt(numero)}?`,
        ayuda: { clase: 'valor-cifra', cifra: Number(ch), lugar, numero }
      });
    });
    pasos[pasos.length - 1].linea = `${U.fmt(numero)} = ${partes.map(U.fmt).join(' + ')}`;
    return cadena(`Descompón ${U.fmt(numero)}`, { tipo: 'bloques', numero }, pasos, partes.join('+'));
  }

  function cifraEnLugar(numero, lugar) {
    const cifra = Math.floor(numero / Math.pow(10, lugar)) % 10;
    const pasos = [{
      tipo: 'mini', expresion: `Cifra de las ${U.nombreLugar(lugar)}`, esperado: String(cifra),
      texto: `En ${U.fmt(numero)}, ¿qué cifra está en las ${U.nombreLugar(lugar)}? Usa la tabla de colores.`,
      ayuda: { clase: 'valor-cifra', cifra, lugar, numero }
    }];
    return cadena(`${U.fmt(numero)}`, { tipo: 'tablaPosicional', numero }, pasos, String(cifra));
  }

  function compararNumeros(a, b) {
    const sa = String(a), sb = String(b), pasos = [];
    const s = a < b ? '<' : a > b ? '>' : '=';
    if (sa.length !== sb.length) {
      pasos.push({ tipo: 'info', texto: `${U.fmt(a)} tiene ${sa.length} cifras y ${U.fmt(b)} tiene ${sb.length}. El que tiene más cifras es el mayor.`, ayuda: { clase: 'info' } });
    } else {
      let i = 0;
      while (i < sa.length && sa[i] === sb[i]) i++;
      if (i < sa.length) {
        const lugar = sa.length - 1 - i;
        pasos.push({
          tipo: 'info', ayuda: { clase: 'info' },
          texto: (i > 0 ? 'Tienen las mismas cifras al comienzo. ' : 'Tienen la misma cantidad de cifras: comparamos de izquierda a derecha. ') +
            `En las ${U.nombreLugar(lugar)}: ${sa[i]} y ${sb[i]}.`
        });
      } else {
        pasos.push({ tipo: 'info', texto: 'Tienen exactamente las mismas cifras.', ayuda: { clase: 'info' } });
      }
    }
    pasos.push({ tipo: 'opcion', opciones: ['<', '>', '='], esperado: s, texto: `¿Qué símbolo va? ${U.fmt(a)} __ ${U.fmt(b)}`, linea: `${U.fmt(a)} ${s} ${U.fmt(b)}`, ayuda: { clase: 'comparar-simbolo' } });
    return cadena(`${U.fmt(a)} __ ${U.fmt(b)}`, { tipo: 'bloquesComparar', a, b }, pasos, s);
  }

  function redondear(numero, lugar) {          // lugar: 1 = decena, 2 = centena, 3 = mil
    const p = Math.pow(10, lugar);
    const abajo = Math.floor(numero / p) * p, arriba = abajo + p;
    const cifra = Math.floor(numero / (p / 10)) % 10;
    const r = cifra >= 5 ? arriba : abajo;
    const pasos = [
      { tipo: 'info', texto: `${U.fmt(numero)} está entre ${U.fmt(abajo)} y ${U.fmt(arriba)}.`, visual: { tipo: 'recta', min: abajo, max: arriba, marca: numero }, ayuda: { clase: 'info' } },
      {
        tipo: 'mini', expresion: `Cifra de las ${U.nombreLugar(lugar - 1)}`, esperado: String(cifra),
        texto: `La que decide es la cifra de las ${U.nombreLugar(lugar - 1)}. ¿Cuál es?`, ayuda: { clase: 'valor-cifra', cifra, lugar: lugar - 1, numero }
      },
      {
        tipo: 'opcion', opciones: [U.fmt(abajo), U.fmt(arriba)], esperado: U.fmt(r),
        texto: 'Si esa cifra es 5 o más, subimos. Si es menos de 5, bajamos. ¿A cuál redondeamos?',
        linea: `${U.fmt(numero)} ≈ ${U.fmt(r)}`, ayuda: { clase: 'redondear-elegir', cifra, abajo, arriba, n: numero }
      }
    ];
    return cadena(`Redondea ${U.fmt(numero)} a la ${U.nombreLugar(lugar, false)} más cercana`, { tipo: 'recta', min: abajo, max: arriba, marca: numero }, pasos, String(r));
  }

  function leerNumero(numero) {
    const s = String(numero), candidatos = new Set();
    for (let i = 0; i < s.length - 1 && candidatos.size < 4; i++) {          // cambiar dos cifras vecinas
      if (s[i] !== s[i + 1] && !(i === 0 && s[1] === '0')) candidatos.add(Number(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)));
    }
    candidatos.add(numero + Math.pow(10, Math.max(0, s.length - 2)));
    candidatos.add(numero * 10);
    candidatos.delete(numero);
    const distractores = U.barajar([...candidatos]).slice(0, 2).map(U.numeroALetras);
    const correcta = U.numeroALetras(numero);
    const pasos = [{
      tipo: 'opcion', opciones: U.barajar([correcta].concat(distractores)), esperado: correcta,
      texto: `¿Cómo se lee ${U.fmt(numero)}?`, ayuda: { clase: 'leer-numero' }
    }];
    return cadena(U.fmt(numero), { tipo: 'tablaPosicional', numero }, pasos, correcta);
  }

  function escribirNumero(numero) {
    const pasos = [{
      tipo: 'mini', expresion: U.numeroALetras(numero), esperado: String(numero),
      texto: 'Escribe este número con cifras.', ayuda: { clase: 'escribir-numero' }
    }];
    return cadena(U.numeroALetras(numero), { tipo: 'tablaPosicional', numero, oculto: true }, pasos, String(numero));
  }

  // ---------- Cálculo directo (tablas, sumas y restas pequeñas, repartos) ----------
  function directa(a, op, b, emoji) {
    const r = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
    if (!Number.isInteger(r) || r < 0) throw new Error('directa: el resultado debe ser natural');
    const visual = op === '+' ? { tipo: 'puntos', grupos: [a, b], emoji }
      : op === '−' ? { tipo: 'quitar', total: a, quitar: b, emoji }
        : op === '×' ? { tipo: 'arreglo', filas: a, columnas: b, emoji }
          : { tipo: 'reparto', total: a, entre: b, emoji };
    const clase = op === '×' ? 'mult-tabla' : 'directa';
    const pasos = [{
      tipo: 'mini', expresion: `${a} ${op} ${b}`, esperado: String(r), texto: 'Resuelve. Puedes contar en el dibujo.',
      linea: `${a} ${op} ${b} = ${r}`, ayuda: { clase, a: b, b: a, producto: r }
    }];
    return cadena(`${a} ${op} ${b}`, visual, pasos, String(r));
  }

  MM.motor.cadenas = {
    fraccionDeFigura, simplificar, fraccionADecimal, esMultiplo, multiploComun, fraccionComoReparto,
    sumaFracciones, fraccionDeCantidad, fraccionEquivalente, compararFracciones, multiplicarFracciones,
    potencia, promedio, serie, descomponer, cifraEnLugar, compararNumeros, redondear, leerNumero, escribirNumero, directa
  };
})(globalThis.MM = globalThis.MM || {});
