/* MateMate · pantallas/album.js
   Dinoálbum (#/album): 40 casillas ordenadas por era (Triásico → después de los dinosaurios).
   Las ganadas muestran emoji, número, nombre y era; al tocarlas se abre su ficha: dieta,
   cuándo vivió, nota y su tamaño comparado contigo. Las demás, un "?" con su número.
   Las doradas se cuentan aparte. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;

  // Ficha grande de un dinosaurio ganado
  function ficha(l) {
    const tamano = l.largo
      ? MM.visual.render({ tipo: 'tamanos', items: [{ emoji: l.emoji, nombre: l.nombre, largo: l.largo }] })
      : (MM.DATOS.ALAS[l.nombre]
        ? MM.visual.render({ tipo: 'tamanos', items: [{ emoji: l.emoji, nombre: `${l.nombre} (de ala a ala)`, largo: MM.DATOS.ALAS[l.nombre] }] })
        : null);
    return h('div', { class: 'tarjeta columna ficha-dino era-' + l.era, role: 'region', 'aria-label': `Ficha de ${l.nombre}` },
      h('div', { class: 'fila', style: 'gap:12px' },
        h('span', { class: 'ficha-emoji', 'aria-hidden': 'true' }, l.emoji),
        h('div', null,
          h('strong', { class: 'ficha-nombre' }, `#${l.n} ${l.nombre}`), h('br'),
          h('span', { class: 'etiqueta' }, `${l.eraNombre} · ${l.dietaIcono} ${l.dieta}`))),
      h('p', null, `⏳ Vivió hace unos ${l.hace} millones de años.`),
      l.nota ? h('p', null, `📌 ${l.nota}.`) : null,
      tamano);
  }

  function casilla(lamina, ganadas, alTocar) {
    const gana = ganadas.includes(lamina.n);
    if (!gana) {
      return h('div', { class: 'lamina-album falta', 'aria-label': `Lámina ${lamina.n}, sin pegar` },
        h('span', { class: 'lamina-numero' }, `#${lamina.n}`),
        h('span', { class: 'signo-pregunta', 'aria-hidden': 'true' }, '?'));
    }
    return h('button', {
      class: 'lamina-album era-' + lamina.era, type: 'button',
      'aria-label': `Lámina ${lamina.n}: ${lamina.nombre}, ${lamina.posicion}. Ver ficha`,
      onclick: () => alTocar(lamina)
    },
      h('span', { class: 'lamina-emoji', 'aria-hidden': 'true' }, lamina.emoji),
      h('span', { class: 'lamina-numero' }, `#${lamina.n}`),
      h('span', { class: 'lamina-nombre' }, lamina.nombre),
      h('span', { class: 'lamina-posicion' }, lamina.dietaIcono));
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.album = {
    mostrar(params, raiz) {
      const { laminas, doradas } = MM.estado.get();
      const total = MM.DATOS.LAMINAS.length;
      const zonaFicha = h('div', { 'aria-live': 'polite' },
        h('p', { class: 'centro etiqueta' }, laminas.length ? 'Toca una lámina para ver su ficha.' : 'Gana estrellas en Aprender para conseguir tus primeras láminas.'));
      const abrir = l => {
        zonaFicha.replaceChildren(ficha(l));
        zonaFicha.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      const secciones = MM.DATOS.ERAS.map(e => {
        const deEra = MM.DATOS.LAMINAS.filter(l => l.era === e.id);
        if (!deEra.length) return null;
        const tiene = deEra.filter(l => laminas.includes(l.n)).length;
        return h('section', { class: 'columna' },
          h('h2', { class: 'era-titulo era-' + e.id }, `${e.icono} ${e.nombre} `,
            h('small', { class: 'etiqueta' }, e.hasta ? `hace ${e.desde}–${e.hasta} millones de años · ${tiene}/${deEra.length}` : `${tiene}/${deEra.length}`)),
          h('div', { class: 'rejilla-album' }, deEra.map(l => casilla(l, laminas, abrir))));
      });
      raiz.append(h('section', { class: 'columna' },
        h('div', { class: 'barra-superior' },
          h('a', { class: 'boton fantasma', href: '#/' }, '← Volver'),
          h('div', { class: 'titulo' }, '🦕 Mi dinoálbum'),
          h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
        h('p', { class: 'centro numero-grande chico' }, `🦴 ${laminas.length} de ${total}`),
        doradas.length ? h('p', { class: 'centro etiqueta' }, `✨ Láminas doradas repetidas: ${doradas.length}`) : null,
        zonaFicha,
        ...secciones));
    },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
