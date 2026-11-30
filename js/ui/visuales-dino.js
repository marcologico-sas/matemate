/* MateMate · ui/visuales-dino.js
   Visuales del mundo dinosaurio. "tamanos": barras horizontales proporcionales al largo de
   cada dinosaurio, con una barra de referencia para ti (unos 1,4 m), así se SIENTE lo enorme
   que eran. Spec: { tipo: 'tamanos', items: [{ emoji, nombre, largo }], sinTi? } */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const U = MM.util;

  function fila(emoji, nombre, largo, max, clase) {
    const pct = Math.max(2, Math.round((largo / max) * 100));
    return h('div', { class: 'tamano-fila ' + (clase || '') },
      h('span', { class: 'tamano-nombre' }, h('span', { 'aria-hidden': 'true' }, emoji + ' '), nombre),
      h('div', { class: 'tamano-pista' },
        h('span', { class: 'tamano-carril' }, h('span', { class: 'tamano-barra', style: `width:${pct}%` })),
        h('span', { class: 'tamano-valor' }, `${U.fmt(largo)} m`)));
  }

  MM.visual.registrar('tamanos', spec => {
    const tu = MM.DATOS.TU_ALTURA;
    const max = Math.max(tu, ...spec.items.map(i => i.largo));
    return h('div', {
      class: 'visual tamanos',
      'aria-label': 'Tamaños: ' + spec.items.map(i => `${i.nombre} ${U.fmt(i.largo)} metros`).join(', ')
    },
      spec.items.map(i => fila(i.emoji, i.nombre, i.largo, max)),
      spec.sinTi ? null : fila('🧒', 'Tú', tu, max, 'tu'));
  });
})(globalThis.MM = globalThis.MM || {});
