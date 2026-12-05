/* MateMate · nucleo/instalar.js
   App instalable y versión para descargar.
   - Registra sw.js (solo en http/https: en la versión de un solo archivo no aplica).
   - Guarda el aviso "Instalar" que da Chrome para mostrarlo con un botón en Ajustes.
   API: MM.instalar.enLinea, .instalada(), .puedePedir(), .pedir(), .alCambiar(fn) */
(function (MM) {
  'use strict';
  const enLinea = /^https?:$/.test(location.protocol);
  let aviso = null;
  let oyente = null;

  if (enLinea && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(e => console.warn('Sin modo sin conexión:', e));
    });
  }
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    aviso = e;
    if (oyente) oyente();
  });
  window.addEventListener('appinstalled', () => {
    aviso = null;
    if (oyente) oyente();
  });

  const instalada = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  async function pedir() {
    if (!aviso) return false;
    aviso.prompt();
    const r = await aviso.userChoice;
    aviso = null;
    if (oyente) oyente();
    return r && r.outcome === 'accepted';
  }

  MM.instalar = {
    enLinea,
    instalada,
    puedePedir: () => !!aviso,
    pedir,
    alCambiar(fn) { oyente = fn; }
  };
})(globalThis.MM = globalThis.MM || {});
