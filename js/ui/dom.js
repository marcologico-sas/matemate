/* MateMate · ui/dom.js
   Ayudas del DOM: h() crea elementos, limpiar() vacía, textoRico() convierte [3/4] y 5^2 en
   HTML seguro (escapa todo lo demás), dialogo() muestra un modal propio (nunca alert/confirm). */
(function (MM) {
  'use strict';

  function h(tag, attrs, ...hijos) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === false || v === null || v === undefined) return;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;       // SOLO con salida de textoRico()
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    hijos.flat().forEach(c => {
      if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : String(c));
    });
    return el;
  }

  function limpiar(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
    return el;
  }

  const escapar = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function textoRico(t) {
    return escapar(t)
      .replace(/\[(\d+|\?)\/(\d+)\]/g, '<span class="frac"><span>$1</span><span>$2</span></span>')
      .replace(/(\d+)\^(\d+)/g, '$1<sup>$2</sup>');
  }

  // dialogo({ titulo, texto, botones: [{ texto, accion, principal }] })
  function dialogo({ titulo, texto, botones }) {
    const cerrar = () => fondo.remove();
    const fondo = h('div', { class: 'dialogo-fondo', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo },
      h('div', { class: 'dialogo tarjeta' },
        h('h2', null, titulo),
        texto ? h('p', null, texto) : null,
        h('div', { class: 'dialogo-botones' },
          (botones || [{ texto: 'Entendido', principal: true }]).map(b =>
            h('button', {
              class: b.principal ? 'boton primario' : 'boton secundario',
              onclick: () => { cerrar(); if (b.accion) b.accion(); }
            }, b.texto))
        )));
    document.body.append(fondo);
    const primero = fondo.querySelector('button');
    if (primero) primero.focus();
    return { cerrar };
  }

  MM.dom = { h, limpiar, textoRico, escapar, dialogo };
})(globalThis.MM = globalThis.MM || {});
