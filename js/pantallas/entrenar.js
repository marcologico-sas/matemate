/* MateMate · pantallas/entrenar.js
   Temas de problemas de la vida diaria. Un tema se abre cuando su unidad está completada o
   saltada (o con el modo tutor). Mezcla reúne todos los temas disponibles. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;

  // Plantilla disponible: su unidad está terminada o saltada, o el modo tutor la abre
  function disponible(p) {
    const est = MM.estado.estadoUnidad(p.desde);
    return est === 'completada' || est === 'saltada' || MM.estado.ajuste('abrirTodo');
  }

  // Unidad que abre el tema: la primera de sus plantillas en el orden de la ruta
  function unidadQueAbre(tema) {
    const ids = MM.PROBLEMAS.filter(p => p.tema === tema).map(p => p.desde);
    const orden = MM.CURRICULO.map(u => u.id);
    const primera = ids.sort((a, b) => orden.indexOf(a) - orden.indexOf(b))[0];
    return MM.CURRICULO.find(u => u.id === primera);
  }

  function tarjeta(t) {
    const plantillas = MM.PROBLEMAS.filter(p => (t.id === 'mezcla' || p.tema === t.id));
    const hay = plantillas.some(disponible);
    const hechos = t.id === 'mezcla'
      ? Object.values(MM.estado.get().problemas.porTema).reduce((s, n) => s + n, 0)
      : (MM.estado.get().problemas.porTema[t.id] || 0);
    if (!hay) {
      const u = unidadQueAbre(t.id);
      return h('div', { class: 'tarjeta tema bloqueado centro', 'aria-disabled': 'true' },
        h('span', { class: 'icono', 'aria-hidden': 'true' }, t.icono),
        h('strong', null, t.titulo),
        h('small', null, u ? `Se abre al terminar ${u.icono} ${u.titulo}` : 'Pronto'));
    }
    return h('a', { class: 'tarjeta tema centro', href: `#/entrenar/${t.id}` },
      h('span', { class: 'icono', 'aria-hidden': 'true' }, t.icono),
      h('strong', null, t.titulo),
      h('small', null, `${hechos} resueltos`));
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.entrenar = {
    mostrar(params, raiz) {
      const temas = MM.TEMAS.concat([{ id: 'mezcla', titulo: 'Mezcla', icono: '🎲' }]);
      raiz.append(h('section', { class: 'columna' },
        h('div', { class: 'barra-superior' },
          h('a', { class: 'boton fantasma', href: '#/' }, '← Volver'),
          h('div', { class: 'titulo' }, '🦖 Entrenar'),
          h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
        h('p', null, 'Problemas de la vida diaria y misiones prehistóricas. Primero lees, luego eliges la operación.'),
        h('div', { class: 'cuadricula-temas' }, temas.map(tarjeta))));
    },
    salir() { MM.voz.callar(); }
  };
})(globalThis.MM = globalThis.MM || {});
