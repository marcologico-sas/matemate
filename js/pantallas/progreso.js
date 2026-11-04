/* MateMate · pantallas/progreso.js
   Pantalla "progreso". Se completa en su fase. */
(function (MM) {
  'use strict';
  MM.pantallas = MM.pantallas || {};
  MM.pantallas.progreso = {
    mostrar(params, raiz) { raiz.textContent = 'Pronto ✨'; },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
