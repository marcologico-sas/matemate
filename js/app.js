/* MateMate · app.js
   Arranque: aplica la letra grande, registra todas las rutas (las que aún no existen
   muestran "Pronto ✨") y arranca el router. */
(function (MM) {
  'use strict';
  const pronto = { mostrar(params, raiz) { raiz.append(MM.dom.h('p', { class: 'centro' }, 'Pronto ✨')); }, salir() {} };
  const R = MM.router.registrar;

  if (MM.estado.ajuste('letraGrande')) document.documentElement.classList.add('letra-grande');
  if (MM.estado.sinGuardar) {
    document.getElementById('app').before(MM.dom.h('div', { class: 'aviso app', role: 'status' },
      'Este navegador no está guardando el progreso. Se perderá al cerrar la página.'));
  }

  R('#/bienvenida', MM.pantallas.bienvenida);
  R('#/', MM.pantallas.inicio);
  R('#/aprender', MM.pantallas.aprender || pronto);
  R('#/unidad/:id', MM.pantallas.unidad || pronto);
  R('#/nivel/:id', MM.pantallas.nivel || pronto);
  R('#/reto/:id', MM.pantallas.nivel || pronto);
  R('#/entrenar', MM.pantallas.entrenar || pronto);
  R('#/entrenar/:tema', MM.pantallas.problema || pronto);
  R('#/cuaderno', MM.pantallas.cuaderno || pronto);
  R('#/album', MM.pantallas.album || pronto);
  R('#/progreso', MM.pantallas.progreso || pronto);
  R('#/ajustes', MM.pantallas.ajustes);
  R('#/demo/:resto*', MM.pantallas.demo || pronto);

  MM.router.iniciar();
})(globalThis.MM = globalThis.MM || {});
