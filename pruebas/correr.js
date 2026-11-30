/* MateMate · pruebas del motor (Node, sin dependencias)
   Uso:  node plan/referencia/prueba.js            (en la app final: node pruebas/correr.js)
   Simula a un niño que responde cada paso correctamente y verifica que:
   - cada paso está bien formado (texto, esperado, casillas que existen, opciones)
   - al terminar no queda ninguna casilla de entrada vacía
   - lo que quedó escrito en la cuadrícula es el resultado correcto
   - el diagnóstico responde algo sensato ante respuestas equivocadas
   Además corre cientos de operaciones al azar (prueba de "fuzz"). */
'use strict';
const path = require('path');
const fs = require('fs');
// Busca cada archivo junto a este script (plan/referencia) o en la app (js/nucleo, js/motor, js/contenido).
const CARPETAS = [__dirname, ...['nucleo', 'motor', 'contenido'].map(c => path.join(__dirname, '..', 'js', c))];
function cargar(nombre) {
  const ruta = CARPETAS.map(c => path.join(c, nombre + '.js')).find(r => fs.existsSync(r));
  if (!ruta) throw new Error('No encuentro ' + nombre + '.js en ' + CARPETAS.join(', '));
  require(ruta);
}
['util', 'cuadricula', 'suma', 'resta', 'multiplicacion', 'division', 'reto', 'diagnostico', 'cadenas', 'generadores', 'curriculo', 'datos', 'dinos', 'problemas', 'problemas-dino']
  .forEach(cargar);
const MM = globalThis.MM, C = MM.cuadricula, U = MM.util;

let fallas = 0, total = 0;
function ok(cond, msg) { total++; if (!cond) { fallas++; console.log('  ✗ ' + msg); } }
const malo = s => /undefined|NaN|\[object/.test(String(s));

function revisarPaso(p, i, g, etiqueta) {
  const donde = `${etiqueta} paso ${i} (${p.tipo})`;
  ok(['mini', 'celda', 'opcion', 'info'].includes(p.tipo), `${donde}: tipo inválido`);
  ok(typeof p.texto === 'string' && p.texto.length > 3 && !malo(p.texto), `${donde}: texto inválido "${p.texto}"`);
  if (p.textoRapido) ok(!malo(p.textoRapido), `${donde}: textoRapido inválido`);
  if (p.expresion) ok(!malo(p.expresion), `${donde}: expresión inválida`);
  if (p.linea) ok(!malo(p.linea), `${donde}: línea inválida`);
  if (p.tipo !== 'info') ok(typeof p.esperado === 'string' && p.esperado.length > 0 && !malo(p.esperado), `${donde}: esperado inválido`);
  if (p.tipo === 'opcion') ok(Array.isArray(p.opciones) && p.opciones.includes(p.esperado) && new Set(p.opciones).size === p.opciones.length, `${donde}: opciones inválidas ${JSON.stringify(p.opciones)} / ${p.esperado}`);
  if (p.tipo === 'mini') ok(typeof p.expresion === 'string', `${donde}: mini sin expresión`);
  if (g) {
    (p.resaltar || []).forEach(id => ok(!!g.celdas[id], `${donde}: resaltar ${id} no existe`));
    (p.alIniciar || []).concat(p.efectos || []).forEach(e => ok(e.limpiarFila !== undefined || !!g.celdas[e.celda], `${donde}: efecto sobre ${e.celda} que no existe`));
  }
  if (p.tipo === 'celda') {
    ok(g && Array.isArray(p.celdas) && p.celdas.length === p.esperado.length, `${donde}: celdas (${p.celdas}) no coinciden con "${p.esperado}"`);
    (p.celdas || []).forEach(id => {
      const c = g && g.celdas[id];
      ok(!!c && (c.tipo === 'entrada' || c.tipo === 'lleva'), `${donde}: casilla ${id} no es de entrada`);
      ok(!!c && c.valor === '', `${donde}: casilla ${id} ya tenía "${c && c.valor}"`);
    });
  }
  // Diagnóstico ante respuestas equivocadas
  if (p.tipo !== 'info') {
    const entero = /^\d+$/.test(p.esperado);
    const malas = p.tipo === 'opcion' ? p.opciones.filter(o => o !== p.esperado)
      : entero ? [String(Number(p.esperado) + 1), '0', String(Number(p.esperado) * 2 + 3)] : ['1', '0', '0,5'];
    malas.filter(m => !MM.diagnostico.esCorrecta(p, m)).forEach(m => [1, 2, 3].forEach(intento => {
      const d = MM.diagnostico.diagnosticar(p, m, intento);
      ok(d && typeof d.texto === 'string' && d.texto.length > 10 && !malo(d.texto), `${donde}: diagnóstico vacío o raro para "${m}" (intento ${intento}): ${d && d.texto}`);
    }));
    ok(MM.diagnostico.esCorrecta(p, p.esperado), `${donde}: esCorrecta rechaza la respuesta esperada`);
  }
}

// Simula la operación vertical respondiendo bien todos los pasos.
function simularVertical(r, etiqueta) {
  const g = C.clonar(r.cuadricula);
  r.pasos.forEach((p, i) => {
    revisarPaso(p, i, g, etiqueta);
    (p.alIniciar || []).forEach(e => C.aplicarEfecto(g, e));
    if (p.tipo === 'celda') p.celdas.forEach((id, j) => { if (g.celdas[id]) g.celdas[id].valor = p.esperado[j]; });
    (p.efectos || []).forEach(e => C.aplicarEfecto(g, e));
  });
  const vacias = Object.values(g.celdas).filter(c => c.tipo === 'entrada' && c.valor === '');
  ok(vacias.length === 0, `${etiqueta}: quedaron casillas vacías ${vacias.map(c => c.id)}`);
  if (!r.esReto) probarReto(r, etiqueta);
  return g;
}
// El reto (sin ayuda) de la misma operación: una sola casilla de resultado, que al llenarse da el resultado correcto.
function probarReto(r, etiqueta) {
  const et = etiqueta + ' [reto]';
  const x = MM.motor.reto(r);
  const g = simularVertical(x, et);
  if (r.operacion === 'division') {
    ok(C.leerFila(g, 1, r.columnaCociente) === r.resultado.cociente, `${et}: cociente ${C.leerFila(g, 1, r.columnaCociente)} ≠ ${r.resultado.cociente}`);
  } else {
    ok(C.leerFila(g, x.cuadricula.filas - 1) === r.resultado, `${et}: dice ${C.leerFila(g, x.cuadricula.filas - 1)} ≠ ${r.resultado}`);
    ok(Object.values(x.cuadricula.celdas).every(c => c.tipo !== 'lleva'), `${et}: quedaron casillas de llevadas`);
  }
}

function probarSuma(nums, esperado) {
  const et = `suma ${nums.join(' + ')}`;
  const r = MM.motor.suma(nums);
  const g = simularVertical(r, et);
  ok(r.resultado === esperado, `${et}: resultado ${r.resultado} ≠ ${esperado}`);
  ok(C.leerFila(g, r.filaResultado) === esperado, `${et}: la cuadrícula dice ${C.leerFila(g, r.filaResultado)} ≠ ${esperado}`);
  return r;
}
function probarResta(a, b, esperado) {
  const et = `resta ${a} − ${b}`;
  const r = MM.motor.resta(a, b);
  const g = simularVertical(r, et);
  ok(r.resultado === esperado, `${et}: resultado ${r.resultado} ≠ ${esperado}`);
  ok(C.leerFila(g, r.filaResultado) === esperado, `${et}: la cuadrícula dice ${C.leerFila(g, r.filaResultado)} ≠ ${esperado}`);
  return r;
}
function probarMult(a, b, esperado) {
  const et = `mult ${a} × ${b}`;
  const r = MM.motor.multiplicacion(a, b);
  const g = simularVertical(r, et);
  ok(r.resultado === esperado, `${et}: resultado ${r.resultado} ≠ ${esperado}`);
  ok(C.leerFila(g, r.filaResultado) === esperado, `${et}: la cuadrícula dice ${C.leerFila(g, r.filaResultado)} ≠ ${esperado}`);
  return r;
}
function probarDiv(a, b, q, res) {
  const et = `div ${a} ÷ ${b}`;
  const r = MM.motor.division(a, b);
  const g = simularVertical(r, et);
  ok(r.resultado.cociente === q && r.resultado.residuo === res, `${et}: resultado ${JSON.stringify(r.resultado)} ≠ ${q} r ${res}`);
  ok(C.leerFila(g, r.filaCociente, r.columnaCociente) === q, `${et}: el cociente escrito es ${C.leerFila(g, r.filaCociente, r.columnaCociente)} ≠ ${q}`);
  return r;
}
function simularCadena(r, etiqueta) {
  r.pasos.forEach((p, i) => revisarPaso(p, i, null, etiqueta));
  ok(typeof r.resultado === 'string' && !malo(r.resultado), `${etiqueta}: resultado inválido`);
  ok(!malo(r.enunciado), `${etiqueta}: enunciado inválido`);
}

// ---------------- Casos fijos ----------------
console.log('Casos fijos…');
const largo = {};
largo.suma = probarSuma(['347', '285'], '632').pasos.length;
probarSuma(['85', '47'], '132');
probarSuma(['999', '1'], '1000');
probarSuma(['2.026'.replace('.', ''), '1930'], '3956');
probarSuma(['125', '348', '219'], '692');
probarSuma(['12,5', '3,75'], '16,25');
probarSuma(['0,5', '0,3'], '0,8');
probarSuma(['4,8', '5,2'], '10,0');
largo.resta = probarResta('503', '178', '325').pasos.length;
probarResta('1000', '1', '999');
probarResta('1002', '999', '3');
probarResta('512', '49', '463');
probarResta('95', '91', '4');
probarResta('5000', '1800', '3200');
probarResta('10000', '3450', '6550');
probarResta('5', '2,75', '2,25');
probarResta('3,4', '1,25', '2,15');
largo.mult = probarMult('347', '6', '2082').pasos.length;
largo.mult2 = probarMult('345', '12', '4140').pasos.length;
probarMult('345', '102', '35190');
probarMult('99', '99', '9801');
probarMult('2,5', '4', '10,0');
probarMult('1,25', '3', '3,75');
probarMult('0,5', '12', '6,0');
probarMult('123', '456', '56088');
largo.div = probarDiv('847', '3', '282', '1').pasos.length;
probarDiv('612', '3', '204', '0');
probarDiv('125', '5', '25', '0');
probarDiv('300', '3', '100', '0');
probarDiv('61', '3', '20', '1');
probarDiv('1000', '7', '142', '6');
largo.div2 = probarDiv('7452', '23', '324', '0').pasos.length;
probarDiv('9876', '12', '823', '0');
probarDiv('5', '5', '1', '0');

// ---------------- Fuzz ----------------
console.log('Operaciones al azar…');
const r = (a, b) => U.azar(a, b);
for (let i = 0; i < 400; i++) {
  const x = r(0, 999999), y = r(0, 999999), z = r(0, 9999);
  probarSuma([String(x), String(y)], String(x + y));
  probarSuma([String(x), String(y), String(z)], String(x + y + z));
  const [M, m] = x >= y ? [x, y] : [y, x];
  probarResta(String(M), String(m), String(M - m));
  const f1 = r(1, 99999), f2 = r(1, 999);
  probarMult(String(f1), String(f2), String(f1 * f2));
  const dv = r(1, 99), dd = r(dv, 999999);
  probarDiv(String(dd), String(dv), String(Math.floor(dd / dv)), String(dd % dv));
  // decimales con 1 o 2 cifras
  const a = r(0, 99999) / 100, b = r(0, 9999) / 10;
  const textoDec = v => String(v).replace('.', ',');
  const sumaDec = Math.round((a + b) * 100);
  const escalaSuma = Math.max((textoDec(a).split(',')[1] || '').length, (textoDec(b).split(',')[1] || '').length);
  if (escalaSuma > 0) probarSuma([textoDec(a), textoDec(b)], U.conComa(String(Math.round((a + b) * Math.pow(10, escalaSuma))).padStart(escalaSuma + 1, '0'), escalaSuma));
  void sumaDec;
}

// ---------------- Cadenas ----------------
console.log('Cadenas…');
const K = MM.motor.cadenas;
const cadenas = [
  ['suma igual den', K.sumaFracciones(2, 7, 3, 7), '[5/7]'],
  ['suma distinto den', K.sumaFracciones(1, 2, 1, 3), '[5/6]'],
  ['suma que simplifica', K.sumaFracciones(1, 4, 1, 4), '[1/2]'],
  ['resta fracciones', K.sumaFracciones(3, 4, 1, 6, '−'), '[7/12]'],
  ['resta a cero', K.sumaFracciones(2, 5, 2, 5, '−'), '0'],
  ['fracción de cantidad', K.fraccionDeCantidad(3, 4, 20, '🃏'), '15'],
  ['equivalente', K.fraccionEquivalente(2, 3, 12), '[8/12]'],
  ['comparar mismo den', K.compararFracciones(3, 8, 5, 8), '<'],
  ['comparar mismo num', K.compararFracciones(1, 3, 1, 5), '>'],
  ['comparar distinto', K.compararFracciones(2, 3, 3, 4), '<'],
  ['comparar iguales', K.compararFracciones(1, 2, 2, 4), '='],
  ['multiplicar', K.multiplicarFracciones(2, 3, 3, 4), '[1/2]'],
  ['potencia 2^5', K.potencia(2, 5), '32'],
  ['potencia 7^2', K.potencia(7, 2), '49'],
  ['potencia 2^2', K.potencia(2, 2), '4'],
  ['potencia 10^3', K.potencia(10, 3), '1000'],
  ['promedio', K.promedio([2, 3, 1, 2], 'goles'), '2'],
  ['serie +3', K.serie([2, 5, 8, 11]), '14'],
  ['serie −5', K.serie([40, 35, 30]), '25'],
  ['serie ×2', K.serie([3, 6, 12, 24], true), '48'],
  ['descomponer', K.descomponer(3482), '3000+400+80+2'],
  ['descomponer con cero', K.descomponer(5047), '5000+40+7'],
  ['cifra en lugar', K.cifraEnLugar(3482, 2), '4'],
  ['comparar números', K.compararNumeros(4327, 4372), '<'],
  ['comparar largos', K.compararNumeros(10500, 9999), '>'],
  ['redondear', K.redondear(347, 1), '350'],
  ['redondear centena', K.redondear(2449, 2), '2400'],
  ['leer número', K.leerNumero(21500), 'veintiún mil quinientos'],
  ['escribir número', K.escribirNumero(1306), '1306'],
  ['directa ×', K.directa(7, '×', 8), '56'],
  ['directa ÷', K.directa(20, '÷', 4), '5'],
  ['fracción de figura', K.fraccionDeFigura(3, 8), '[3/8]'],
  ['simplificar', K.simplificar(8, 12), '[2/3]'],
  ['décimas', K.fraccionADecimal(3, 10), '0,3'],
  ['centésimas', K.fraccionADecimal(7, 100), '0,07'],
  ['es múltiplo', K.esMultiplo(24, 6), 'Sí'],
  ['no es múltiplo', K.esMultiplo(25, 6), 'No'],
  ['múltiplo común', K.multiploComun(4, 6), '12']
];
cadenas.forEach(([et, c, esp]) => { simularCadena(c, et); ok(c.resultado === esp, `${et}: resultado ${c.resultado} ≠ ${esp}`); });

// ---------------- Currículo + generadores ----------------
console.log('Currículo: cada nivel genera ejercicios válidos…');
const ids = new Set();
const VISUALES = ['objetos', 'bloques', 'tablaPosicional', 'puntos', 'quitar', 'operacion', 'serie', 'arreglo', 'bloquesComparar', 'recta',
  'tabla', 'reparto', 'fraccion', 'fracciones', 'grupos', 'listas', 'potencia', 'barras'];
let nNiveles = 0;
MM.CURRICULO.forEach(u => {
  ok(!ids.has(u.id), `id repetido ${u.id}`); ids.add(u.id);
  ok(MM.BLOQUES.some(b => b.id === u.bloque), `${u.id}: bloque desconocido`);
  ok(u.tarjetas.length >= 1 && u.niveles.length >= 1, `${u.id}: sin tarjetas o niveles`);
  u.tarjetas.forEach((t, i) => {
    ok(VISUALES.includes(t.visual.tipo), `${u.id} tarjeta ${i}: visual desconocido ${t.visual.tipo}`);
    if (t.visual.tipo === 'operacion') {
      const v = t.visual;
      const ej = v.op === 'suma' ? MM.motor.suma(v.numeros) : MM.motor[v.op](v.numeros[0], v.numeros[1]);
      simularVertical(ej, `${u.id} tarjeta ${i}`);
    }
  });
  u.niveles.forEach(n => {
    nNiveles++;
    ok(!ids.has(n.id) && n.id.startsWith(u.id), `id de nivel inválido ${n.id}`); ids.add(n.id);
    for (let i = 0; i < 40; i++) {
      let ej;
      try { ej = MM.generar(n.gen); } catch (e) { ok(false, `${n.id}: ${e.message}`); break; }
      if (ej.tipo === 'vertical') simularVertical(ej, `${n.id} ${ej.enunciado}`);
      else simularCadena(ej, `${n.id} ${ej.enunciado}`);
      ok(typeof ej.enunciado === 'string' && !malo(ej.enunciado), `${n.id}: sin enunciado`);
    }
  });
});
console.log(`  ${MM.CURRICULO.length} unidades, ${nNiveles} niveles.`);

// ---------------- Problemas cotidianos ----------------
console.log('Problemas: cada plantilla crea instancias que se pueden resolver…');
const VISUALES_PROBLEMA = VISUALES.concat(['producto', 'dinero', 'personas', 'album', 'tablaDatos', 'tamanos']);
const unidades = new Set(MM.CURRICULO.map(u => u.id));
const idsProblemas = new Set();
MM.PROBLEMAS.forEach(pl => {
  ok(!idsProblemas.has(pl.id), `problema repetido ${pl.id}`); idsProblemas.add(pl.id);
  ok(MM.TEMAS.some(t => t.id === pl.tema), `${pl.id}: tema desconocido`);
  ok(unidades.has(pl.desde), `${pl.id}: unidad 'desde' desconocida`);
  for (let i = 0; i < 60; i++) {
    let x;
    try { x = MM.problemas.crear(pl); } catch (e) { ok(false, `${pl.id}: ${e.message}`); break; }
    const et = `${pl.id} «${x.texto.slice(0, 40)}…»`;
    ok(typeof x.texto === 'string' && !malo(x.texto), `${et}: texto inválido`);
    ok(Array.isArray(x.visual) && x.visual.length >= 1, `${et}: sin visual`);
    x.visual.forEach(v => ok(VISUALES_PROBLEMA.includes(v.tipo), `${et}: visual desconocido ${v.tipo}`));
    ok(x.operaciones.length >= 1 && x.operaciones.length <= 2, `${et}: operaciones`);
    const previos = [];
    let ultimo;
    x.operaciones.forEach((o, j) => {
      ok(typeof o.porque === 'string' && o.porque.length > 10, `${et}: operación ${j} sin "porque"`);
      if (x.operaciones.length > 1) ok(typeof o.pregunta === 'string', `${et}: operación ${j} sin pregunta`);
      try {
        ultimo = MM.problemas.ejercicioDe(o, previos);
        if (ultimo.ejercicio.tipo === 'vertical') simularVertical(ultimo.ejercicio, `${et} op ${j}`);
        else simularCadena(ultimo.ejercicio, `${et} op ${j}`);
        previos.push(ultimo.valor);
      } catch (e) { ok(false, `${et}: operación ${j} falló: ${e.message} ${JSON.stringify(o.numeros)} ${JSON.stringify(previos)}`); }
    });
    if (ultimo) ok(!malo(x.respuesta(ultimo.valor, { residuo: ultimo.residuo })), `${et}: respuesta inválida`);
    if (x.vueltas !== undefined) ok(x.vueltas === ultimo.valor && x.vueltas > 0, `${et}: vueltas ${x.vueltas} ≠ ${ultimo && ultimo.valor}`);
  }
});
console.log(`  ${MM.PROBLEMAS.length} plantillas en ${MM.TEMAS.length} temas.`);

// ---------------- Mundo dinosaurio ----------------
console.log('Dinoálbum, eras y rangos…');
ok(MM.DATOS.LAMINAS.length === 40 && MM.DATOS.LAMINAS === MM.DATOS.DINOS, 'el dinoálbum debe tener 40 láminas');
MM.DATOS.LAMINAS.forEach((l, i) => {
  ok(l.n === i + 1 && l.emoji && l.nombre && l.posicion && !malo(l.posicion), `lámina ${i + 1} incompleta`);
  ok(MM.DATOS.ERAS.some(e => e.id === l.era), `lámina ${l.nombre}: era desconocida`);
  ok(MM.DATOS.eraDe(l.hace).id === l.era, `lámina ${l.nombre}: ${l.hace} millones no cae en su era`);
  ok(l.largo === null || l.largo > 0, `lámina ${l.nombre}: largo inválido`);
});
ok(MM.DATOS.rangoDe(0).actual.nombre === 'Huevo' && MM.DATOS.rangoDe(35).actual.nombre === 'Rastreo de huellas' && MM.DATOS.rangoDe(999).siguiente === null, 'rangos por estrellas');
ok(MM.DATOS.DATOS_DINO.every(t => typeof t === 'string' && t.length > 10), 'datos curiosos');

// ---------------- Voz ----------------
[['[3/4] de $2.000', 'tres cuartos de 2000 pesos'], ['5^2 + 2^3', '5 al cuadrado más 2 al cubo'], ['1.250.000 − 3 = ?', '1250000 menos 3 es igual a ?'],
  ['¡Golazo! ⚽', '¡Golazo!'], ['4.327 __ 4.372', '4327 ¿qué símbolo va? 4372']]
  .forEach(([t, v]) => ok(U.textoParaVoz(t) === v, `textoParaVoz("${t}") = "${U.textoParaVoz(t)}" ≠ "${v}"`));

// ---------------- Números en letras ----------------
console.log('Números en letras…');
[[0, 'cero'], [16, 'dieciséis'], [21, 'veintiuno'], [100, 'cien'], [101, 'ciento uno'], [555, 'quinientos cincuenta y cinco'],
  [1000, 'mil'], [1001, 'mil uno'], [2026, 'dos mil veintiséis'], [21000, 'veintiún mil'], [101000, 'ciento un mil'],
  [100000, 'cien mil'], [1000000, 'un millón'], [2500000, 'dos millones quinientos mil'], [31041, 'treinta y un mil cuarenta y uno']]
  .forEach(([n, t]) => ok(U.numeroALetras(n) === t, `numeroALetras(${n}) = "${U.numeroALetras(n)}" ≠ "${t}"`));
ok(U.fmt(2000) === '2.000' && U.fmt(1234567) === '1.234.567' && U.fmt('12,5') === '12,5' && U.fmt(1234.5) === '1.234,5', 'fmt');
ok(U.fraccionALetras(3, 4) === 'tres cuartos' && U.fraccionALetras(1, 2) === 'un medio' && U.fraccionALetras(5, 12) === 'cinco doceavos', 'fraccionALetras');

console.log(`\nPasos de ejemplo: suma 347+285 = ${largo.suma}, resta 503−178 = ${largo.resta}, 347×6 = ${largo.mult}, 345×12 = ${largo.mult2}, 847÷3 = ${largo.div}, 7452÷23 = ${largo.div2}`);
console.log(fallas === 0 ? `✓ ${total} comprobaciones, todas bien.` : `✗ ${fallas} de ${total} comprobaciones fallaron.`);
process.exit(fallas ? 1 : 0);
