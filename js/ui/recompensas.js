/* MateMate · ui/recompensas.js
   Premios que se ven: estrellas que aparecen una a una, lluvia de ⭐🦖🦴🥚 al terminar un nivel,
   la tarjeta de lámina del dinoálbum (se voltea al aparecer) y un dato curioso de dinosaurios.
   Todo se desactiva con reduce-motion. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const reducido = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // n estrellas encendidas de un total; las apagadas son ☆
  function estrellas(n, total) {
    const t = total || 3;
    return h('div', { class: 'estrellas', 'aria-label': `${n} de ${t} estrellas` },
      Array.from({ length: t }, (_, k) => h('span', {
        class: 'estrella ' + (k < n ? 'on' : 'off'),
        style: reducido() ? null : `animation-delay:${k * 0.25}s`,
        'aria-hidden': 'true'
      }, k < n ? '⭐' : '☆')));
  }

  // Lluvia de emojis que se borra sola a los 1,5 s
  function lluvia() {
    if (reducido()) return;
    const emojis = ['⭐', '🦖', '🦴', '🦕', '🥚'];
    const capa = h('div', { class: 'lluvia', 'aria-hidden': 'true' },
      Array.from({ length: 20 }, (_, k) => h('span', {
        class: 'gota',
        style: `left:${(k * 37) % 100}%;animation-delay:${(k % 5) * 0.12}s`
      }, emojis[k % emojis.length])));
    document.body.append(capa);
    setTimeout(() => capa.remove(), 1500);
  }

  // Tarjeta de una lámina del dinoálbum: el color de arriba dice la era
  function lamina(l) {
    return h('div', {
      class: 'lamina era-' + l.era + (l.dorada ? ' dorada' : '') + (reducido() ? '' : ' voltear'),
      role: 'img',
      'aria-label': `Lámina ${l.n}: ${l.nombre}, ${l.posicion}`
    },
      h('span', { class: 'lamina-emoji', 'aria-hidden': 'true' }, l.emoji),
      h('span', { class: 'lamina-numero' }, `#${l.n}`),
      h('span', { class: 'lamina-nombre' }, l.nombre),
      h('span', { class: 'lamina-posicion' }, l.posicion),
      h('span', { class: 'lamina-posicion' }, l.largo ? `📏 unos ${l.largo} m` : l.nota));
  }

  // Un dato curioso al azar (o el número k de la lista, para que no cambie en cada pintada)
  function datoDino(k) {
    const lista = MM.DATOS.DATOS_DINO;
    const t = k === undefined ? MM.util.elegir(lista) : lista[k % lista.length];
    return h('p', { class: 'dato-dino' }, h('strong', null, '🦴 ¿Sabías que…? '), t);
  }

  MM.recompensas = { estrellas, lluvia, lamina, datoDino };
})(globalThis.MM = globalThis.MM || {});
