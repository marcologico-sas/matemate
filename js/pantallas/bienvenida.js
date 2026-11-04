/* MateMate · pantallas/bienvenida.js
   Pantalla "bienvenida". Se completa en su fase. */
(function (MM) {
  'use strict';
  MM.pantallas = MM.pantallas || {};
  MM.pantallas.bienvenida = {
    mostrar(params, raiz) { raiz.textContent = 'Pronto ✨'; },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
