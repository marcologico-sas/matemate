/* MateMate · pantallas/aprender.js
   Mapa de la ruta: bloques (Calentamiento, Tercero, Cuarto, Quinto) y sus unidades con su
   estado. Las bloqueadas ofrecen "🔑 Reto para saltar". */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const ESTADO_TEXTO = {
    completada: '✅',
    saltada: '⏭️',
    disponible: '▶',
    bloqueada: '🔒'
  };
  // La ruta es un viaje en el tiempo: cada bloque es una era
  const ERA_BLOQUE = { calentamiento: '🥚 El nido', tercero: '🦎 Triásico', cuarto: '🦕 Jurásico', quinto: '🦖 Cretácico' };

  function niveles(u) {
    return u.niveles.filter(n => MM.estado.estadoNivel(n.id) && MM.estado.estadoNivel(n.id).estrellas >= 1).length;
  }

  function fila(u) {
    const est = MM.estado.estadoUnidad(u.id);
    const bloqueada = est === 'bloqueada';
    const cuerpo = [
      h('span', { class: 'icono', 'aria-hidden': 'true' }, u.icono),
      h('span', { class: 'texto' },
        h('strong', null, u.titulo),
        h('small', null, `${niveles(u)} de ${u.niveles.length} niveles`))
    ];
    if (bloqueada) {
      return h('div', { class: 'unidad-fila bloqueada' },
        h('span', { class: 'estado', 'aria-label': 'Bloqueada' }, ESTADO_TEXTO[est]),
        ...cuerpo,
        h('a', { class: 'boton secundario', href: `#/reto/${u.id}` }, '🔑 Reto'));
    }
    return h('a', { class: 'unidad-fila ' + est, href: `#/unidad/${u.id}`, 'aria-label': `${u.titulo}, ${est}` },
      h('span', { class: 'estado', 'aria-hidden': 'true' }, ESTADO_TEXTO[est]),
      ...cuerpo);
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.aprender = {
    mostrar(params, raiz) {
      raiz.append(h('section', { class: 'columna' },
        h('div', { class: 'barra-superior' },
          h('a', { class: 'boton fantasma', href: '#/' }, '← Volver'),
          h('div', { class: 'titulo' }, '🗺️ Aprender'),
          h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
        ...MM.BLOQUES.map(b => h('section', { class: 'bloque-ruta' },
          h('p', { class: 'era-bloque era-' + b.id }, ERA_BLOQUE[b.id] || ''),
          h('h2', null, b.titulo, h('small', { class: 'etiqueta' }, ` · ${b.subtitulo}`)),
          h('div', { class: 'columna' },
            MM.CURRICULO.filter(u => u.bloque === b.id).map(fila))))));
    },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
