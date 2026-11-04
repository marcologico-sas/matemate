/* MateMate · pantallas/progreso.js
   Progreso para el tutor (#/progreso): estrellas por unidad, porcentaje de pasos acertados al
   primer intento por habilidad y las 5 clases de error más frecuentes en lenguaje claro. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;

  // Nombres claros de las clases de error (plan/04 §7)
  const CLASES = {
    'suma-columna': 'Sumar una columna (a veces olvida lo que lleva)',
    'escribir-unidad': 'Saber qué cifra se escribe', 'escribir-lleva': 'Saber cuál cifra se lleva',
    'resta-alcanza': 'Pedir prestado', 'prestar': 'Pedir prestado', 'prestar-cero': 'Pedir prestado (con ceros)',
    'resta-columna': 'Restar una columna',
    'mult-tabla': 'Las tablas de multiplicar', 'mult-mas-lleva': 'Sumar lo que lleva después de multiplicar',
    'mult-ceros-lugar': 'Correr un puesto en la segunda fila',
    'division-alcanza': 'Estimar cuántas veces cabe', 'division-cociente': 'Estimar cuántas veces cabe',
    'division-producto': 'Los pasos de la galera', 'division-resta': 'Los pasos de la galera', 'division-bajar': 'Los pasos de la galera',
    'coma': 'La coma decimal', 'completar-ceros': 'La coma decimal', 'contar-decimales': 'La coma decimal', 'fraccion-decimal': 'La coma decimal',
    'comparar-simbolo': 'Comparar números', 'valor-cifra': 'El valor de cada cifra', 'redondear-elegir': 'Redondear',
    'potencia-significado': 'Qué significa una potencia'
  };
  const HABILIDADES = { suma: 'Sumar', resta: 'Restar', multiplicacion: 'Multiplicar', division: 'Dividir', fracciones: 'Fracciones', numeros: 'Números', problemas: 'Problemas', potencias: 'Potencias', promedio: 'Promedio', calculo: 'Cálculo mental' };

  function nombreClase(c) {
    if (CLASES[c]) return CLASES[c];
    if (/^fraccion|^simplificar/.test(c)) return 'Fracciones';
    return 'Otros pasos';
  }

  function barra(pct) {
    return h('div', { class: 'barra-pct', role: 'img', 'aria-label': `${pct} por ciento` },
      h('span', { style: `width:${pct}%` }));
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.progreso = {
    mostrar(params, raiz) {
      const e = MM.estado.get();
      const porUnidad = MM.CURRICULO.map(u => {
        const estrellas = u.niveles.reduce((s, n) => s + ((e.niveles[n.id] || {}).estrellas || 0), 0);
        const hechos = u.niveles.reduce((s, n) => s + ((e.niveles[n.id] || {}).hechos || 0), 0);
        return { u, estrellas, hechos, estado: MM.estado.estadoUnidad(u.id) };
      }).filter(x => x.hechos > 0 || x.estado !== 'bloqueada');

      const habilidades = Object.entries(e.habilidades).map(([k, v]) => {
        const total = v.ok + v.mal;
        return { k, pct: total ? Math.round((v.ok / total) * 100) : 0, total };
      });
      const errores = Object.entries(e.errores).sort((a, b) => b[1] - a[1]).slice(0, 5);

      raiz.append(h('section', { class: 'columna progreso' },
        h('div', { class: 'barra-superior' },
          h('a', { class: 'boton fantasma', href: '#/ajustes' }, '← Ajustes'),
          h('div', { class: 'titulo' }, '📈 Progreso (tutor)'),
          h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
        h('h2', null, 'Unidades'),
        h('div', { class: 'tarjeta columna' }, porUnidad.length ? porUnidad.map(x => h('div', { class: 'fila-progreso' },
          h('span', null, `${x.u.icono} ${x.u.titulo}`),
          h('span', { class: 'numero' }, `⭐ ${x.estrellas} · ${x.hechos} ejercicios`))) : h('p', null, 'Todavía no hay ejercicios hechos.')),
        h('h2', null, 'Pasos acertados al primer intento'),
        h('div', { class: 'tarjeta columna' }, habilidades.length ? habilidades.map(x => h('div', null,
          h('div', { class: 'fila', style: 'justify-content:space-between' }, h('span', null, HABILIDADES[x.k] || x.k), h('span', { class: 'numero' }, `${x.pct} % (${x.total})`)),
          barra(x.pct))) : h('p', null, 'Aún no hay datos.')),
        h('h2', null, 'Lo que más cuesta'),
        h('div', { class: 'tarjeta columna' }, errores.length ? errores.map(([c, n]) => h('div', { class: 'fila-progreso' },
          h('span', null, nombreClase(c)), h('span', { class: 'numero' }, `${n} veces`))) : h('p', null, 'Sin errores registrados.'))));
    },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
