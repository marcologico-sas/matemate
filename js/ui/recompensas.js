/* MateMate · ui/recompensas.js
   Premios que se ven: estrellas que aparecen una a una, lluvia de ⭐⚽🎉 al terminar un nivel,
   y la tarjeta de lámina (se voltea al aparecer). Todo se desactiva con reduce-motion. */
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
    const emojis = ['⭐', '⚽', '🎉'];
    const capa = h('div', { class: 'lluvia', 'aria-hidden': 'true' },
      Array.from({ length: 20 }, (_, k) => h('span', {
        class: 'gota',
        style: `left:${(k * 37) % 100}%;animation-delay:${(k % 5) * 0.12}s`
      }, emojis[k % emojis.length])));
    document.body.append(capa);
    setTimeout(() => capa.remove(), 1500);
  }

  // Tarjeta de una lámina del álbum
  function lamina(l) {
    return h('div', {
      class: 'lamina' + (l.dorada ? ' dorada' : '') + (reducido() ? '' : ' voltear'),
      role: 'img',
      'aria-label': `Lámina ${l.n}: ${l.nombre}, ${l.posicion}`
    },
      h('span', { class: 'lamina-emoji', 'aria-hidden': 'true' }, l.emoji),
      h('span', { class: 'lamina-numero' }, `#${l.n}`),
      h('span', { class: 'lamina-nombre' }, l.nombre),
      h('span', { class: 'lamina-posicion' }, l.posicion));
  }

  MM.recompensas = { estrellas, lluvia, lamina };
})(globalThis.MM = globalThis.MM || {});
