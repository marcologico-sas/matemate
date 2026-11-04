/* MateMate · pantallas/album.js
   Álbum de láminas (#/album): 40 casillas. Las ganadas muestran emoji, número, nombre y
   posición; las demás, un "?" con su número. Las doradas se cuentan aparte. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;

  function casilla(lamina, ganadas) {
    const gana = ganadas.includes(lamina.n);
    if (!gana) {
      return h('div', { class: 'lamina-album falta', 'aria-label': `Lámina ${lamina.n}, sin pegar` },
        h('span', { class: 'lamina-numero' }, `#${lamina.n}`),
        h('span', { class: 'signo-pregunta', 'aria-hidden': 'true' }, '?'));
    }
    return h('div', { class: 'lamina-album', 'aria-label': `Lámina ${lamina.n}: ${lamina.nombre}, ${lamina.posicion}` },
      h('span', { class: 'lamina-emoji', 'aria-hidden': 'true' }, lamina.emoji),
      h('span', { class: 'lamina-numero' }, `#${lamina.n}`),
      h('span', { class: 'lamina-nombre' }, lamina.nombre),
      h('span', { class: 'lamina-posicion' }, lamina.posicion));
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.album = {
    mostrar(params, raiz) {
      const { laminas, doradas } = MM.estado.get();
      const total = MM.DATOS.LAMINAS.length;
      raiz.append(h('section', { class: 'columna' },
        h('div', { class: 'barra-superior' },
          h('a', { class: 'boton fantasma', href: '#/' }, '← Volver'),
          h('div', { class: 'titulo' }, '📒 Mi álbum'),
          h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
        h('p', { class: 'centro numero-grande chico' }, `🃏 ${laminas.length} de ${total}`),
        doradas.length ? h('p', { class: 'centro etiqueta' }, `✨ Láminas doradas repetidas: ${doradas.length}`) : null,
        h('div', { class: 'rejilla-album' }, MM.DATOS.LAMINAS.map(l => casilla(l, laminas)))));
    },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
