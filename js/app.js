/* MateMate · app.js
   Arranque: por ahora solo confirma que el motor y el contenido cargaron. */
(function (MM) {
  'use strict';
  const app = document.getElementById('app');
  app.textContent = `MateMate cargó ✓ — ${MM.CURRICULO.length} unidades, ${MM.PROBLEMAS.length} problemas`;
})(globalThis.MM = globalThis.MM || {});
