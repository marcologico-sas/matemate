/* MateMate · util.js
   Utilidades puras (sin DOM): azar, formato de números, nombres de los lugares
   (unidades, decenas…), números en letras y aritmética de apoyo.
   Funciona igual en el navegador (<script>) y en Node (require). */
(function (MM) {
  'use strict';

  // ---------- Azar ----------
  function azar(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  function elegir(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function barajar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- Formato: 2000 → "2.000", 1234.5 → "1.234,5" (sin depender de toLocaleString) ----------
  function fmt(x) {
    let s = String(x).replace('.', ',');
    const neg = s[0] === '-';
    if (neg) s = s.slice(1);
    const [ent, dec] = s.split(',');
    const e = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : '') + e + (dec !== undefined ? ',' + dec : '');
  }
  function pesos(x) { return '$' + fmt(x); }

  // ---------- Números con coma decimal ----------
  // "12,5" | 12.5 | "347" → { ent: "12", dec: "5" }
  function partir(x) {
    const s = String(x).trim().replace('.', ',');
    if (!/^\d+(,\d+)?$/.test(s)) throw new Error('Número no válido: ' + x);
    const [ent, dec = ''] = s.split(',');
    return { ent: ent.replace(/^0+(?=\d)/, ''), dec };
  }
  // Iguala la cantidad de decimales: ["12,5", "3,75"] → { d: 2, textos: ["1250", "375"] }
  function escalar(numeros) {
    const partes = numeros.map(partir);
    const d = Math.max(...partes.map(p => p.dec.length));
    return { d, partes, textos: partes.map(p => p.ent + p.dec.padEnd(d, '0')) };
  }
  // ("1625", 2) → "16,25"
  function conComa(digitos, d) {
    if (!d) return digitos;
    return digitos.slice(0, digitos.length - d) + ',' + digitos.slice(digitos.length - d);
  }

  // ---------- Aritmética ----------
  function mcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
  function mcm(a, b) { return a / mcd(a, b) * b; }
  function multiplos(n, cuantos) { return Array.from({ length: cuantos }, (_, i) => n * (i + 1)); }
  function divisores(n) { const r = []; for (let i = 1; i <= n; i++) if (n % i === 0) r.push(i); return r; }

  // ---------- Lugares (k: 0 = unidades, 1 = decenas, …, -1 = décimas) ----------
  const SING = ['unidad', 'decena', 'centena', 'unidad de mil', 'decena de mil', 'centena de mil', 'unidad de millón', 'decena de millón', 'centena de millón'];
  const PLUR = ['unidades', 'decenas', 'centenas', 'unidades de mil', 'decenas de mil', 'centenas de mil', 'unidades de millón', 'decenas de millón', 'centenas de millón'];
  const DEC_S = ['décima', 'centésima', 'milésima'];
  const DEC_P = ['décimas', 'centésimas', 'milésimas'];
  const SIGLA = ['U', 'D', 'C', 'UM', 'DM', 'CM', 'UMi', 'DMi', 'CMi'];
  const SIGLA_DEC = ['d', 'c', 'm'];

  function nombreLugar(k, plural) {
    if (k >= 0) return (plural === false ? SING : PLUR)[k];
    return (plural === false ? DEC_S : DEC_P)[-k - 1];
  }
  function cantidadLugar(n, k) { return n + ' ' + nombreLugar(k, n !== 1); }   // "1 decena", "3 unidades"
  function siglaLugar(k) { return k >= 0 ? SIGLA[k] : SIGLA_DEC[-k - 1]; }
  function claseLugar(k) { return k >= 0 ? 'l' + k : 'ld' + (-k); }           // clase CSS de color por lugar

  // ---------- Números en letras (0 … 999.999.999) ----------
  const UNI = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
    'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
    'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const CIENTOS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

  function hasta999(n) {
    if (n === 100) return 'cien';
    const c = Math.floor(n / 100), r = n % 100, partes = [];
    if (c) partes.push(CIENTOS[c]);
    if (r) partes.push(r < 30 ? UNI[r] : DECENAS[Math.floor(r / 10)] + (r % 10 ? ' y ' + UNI[r % 10] : ''));
    return partes.join(' ');
  }
  const apocope = s => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');   // "veintiún mil", "ciento un mil"

  function numeroALetras(n) {
    n = Math.floor(n);
    if (n === 0) return 'cero';
    const millones = Math.floor(n / 1e6), miles = Math.floor(n / 1000) % 1000, resto = n % 1000, partes = [];
    if (millones) partes.push(millones === 1 ? 'un millón' : apocope(hasta999(millones)) + ' millones');
    if (miles) partes.push(miles === 1 ? 'mil' : apocope(hasta999(miles)) + ' mil');
    if (resto) partes.push(hasta999(resto));
    return partes.join(' ');
  }

  const DEN = { 2: ['medio', 'medios'], 3: ['tercio', 'tercios'], 4: ['cuarto', 'cuartos'], 5: ['quinto', 'quintos'],
    6: ['sexto', 'sextos'], 7: ['séptimo', 'séptimos'], 8: ['octavo', 'octavos'], 9: ['noveno', 'novenos'],
    10: ['décimo', 'décimos'], 100: ['centésimo', 'centésimos'] };
  function fraccionALetras(n, d) {
    const nombre = DEN[d] || [numeroALetras(d) + 'avo', numeroALetras(d) + 'avos'];
    return (n === 1 ? 'un' : numeroALetras(n)) + ' ' + nombre[n === 1 ? 0 : 1];
  }

  // ---------- Texto para la voz (speechSynthesis) ----------
  // "[3/4] de $2.000 − 5^2" → "tres cuartos de 2000 pesos menos 5 al cuadrado"
  function textoParaVoz(t) {
    return String(t)
      .replace(/\[(\d+)\/(\d+)\]/g, (_, n, d) => fraccionALetras(Number(n), Number(d)))
      .replace(/\[\?\/(\d+)\]/g, (_, d) => 'cuántos sobre ' + d)
      .replace(/(\d+)\^2\b/g, '$1 al cuadrado')
      .replace(/(\d+)\^3\b/g, '$1 al cubo')
      .replace(/(\d+)\^(\d+)/g, '$1 elevado a la $2')
      .replace(/\$(\d{1,3}(?:\.\d{3})+|\d+)/g, (_, x) => x + ' pesos')
      .replace(/(\d)\.(?=\d{3}\b)/g, '$1')
      .replace(/ \+ /g, ' más ').replace(/ − /g, ' menos ').replace(/ × /g, ' por ').replace(/ ÷ /g, ' entre ')
      .replace(/ = /g, ' es igual a ').replace(/ < /g, ' es menor que ').replace(/ > /g, ' es mayor que ').replace(/ ≈ /g, ' es más o menos ')
      .replace(/__/g, ' ¿qué símbolo va? ')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  MM.util = {
    azar, elegir, barajar, fmt, pesos, partir, escalar, conComa,
    mcd, mcm, multiplos, divisores,
    nombreLugar, cantidadLugar, siglaLugar, claseLugar,
    numeroALetras, fraccionALetras, textoParaVoz
  };
})(globalThis.MM = globalThis.MM || {});
