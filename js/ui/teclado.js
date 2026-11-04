/* MateMate · ui/teclado.js
   Teclado en pantalla (cifras, coma, ⌫ y Comprobar) y teclado físico (0-9, coma o punto,
   Backspace, Enter). Llama onTecla('7' | ',' | 'borrar' | 'ok'). La coma solo se habilita
   cuando el paso la espera. Devuelve { elemento, permitirComa(bool), destruir() }. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;

  function crear(opciones) {
    const op = opciones || {};
    let comaOk = !!op.permitirComa;
    const botonesComa = [];

    const tecla = (texto, valor, extra) => {
      const b = h('button', {
        class: 'tecla' + (extra ? ' ' + extra : ''), type: 'button',
        'aria-label': valor === 'borrar' ? 'Borrar' : valor === 'ok' ? 'Comprobar' : (valor === ',' ? 'Coma' : valor),
        onclick: () => {
          if (navigator.vibrate) navigator.vibrate(10);
          if (op.onTecla) op.onTecla(valor);
        }
      }, texto);
      return b;
    };

    const coma = tecla(',', ',');
    botonesComa.push(coma);
    coma.disabled = !comaOk;

    const elemento = h('div', { class: 'teclado', role: 'group', 'aria-label': 'Teclado de números' },
      h('div', { class: 'teclado-filas' },
        ['1', '2', '3'].map(d => tecla(d, d)),
        tecla('⌫', 'borrar', 'borrar')),
      h('div', { class: 'teclado-filas' },
        ['4', '5', '6'].map(d => tecla(d, d)),
        coma),
      h('div', { class: 'teclado-filas' },
        ['7', '8', '9'].map(d => tecla(d, d)),
        tecla('0', '0')),
      tecla('✓ Comprobar', 'ok', 'comprobar'));

    const alTeclear = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) { e.preventDefault(); op.onTecla && op.onTecla(e.key); }
      else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (comaOk && op.onTecla) op.onTecla(','); }
      else if (e.key === 'Backspace') { e.preventDefault(); op.onTecla && op.onTecla('borrar'); }
      else if (e.key === 'Enter') { e.preventDefault(); op.onTecla && op.onTecla('ok'); }
    };
    document.addEventListener('keydown', alTeclear);

    return {
      elemento,
      permitirComa(bool) {
        comaOk = !!bool;
        botonesComa.forEach(b => { b.disabled = !comaOk; });
      },
      destruir() { document.removeEventListener('keydown', alTeclear); }
    };
  }

  MM.teclado = { crear };
})(globalThis.MM = globalThis.MM || {});
