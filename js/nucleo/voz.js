/* MateMate · nucleo/voz.js
   Voz del navegador (speechSynthesis) en español de Colombia. Si ajustes.voz está apagado,
   no hace nada. Cada decir() cancela lo que se estaba diciendo. El primer audio en iOS
   debe venir de un toque: por eso las llamadas van detrás de un clic. */
(function (MM) {
  'use strict';
  const hayVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

  function elegirVoz() {
    const voces = window.speechSynthesis.getVoices() || [];
    const prefs = ['es-CO', 'es-419', 'es-MX', 'es-US'];
    for (const p of prefs) {
      const v = voces.find(x => x.lang && x.lang.replace('_', '-') === p);
      if (v) return v;
    }
    return voces.find(x => x.lang && x.lang.startsWith('es')) || null;
  }

  function decir(texto, opciones) {
    if (!hayVoz() || !MM.estado.ajuste('voz')) return;
    try {
      const u = new SpeechSynthesisUtterance(MM.util.textoParaVoz(texto));
      const voz = elegirVoz();
      if (voz) u.voice = voz;
      u.lang = voz ? voz.lang : 'es-CO';
      u.rate = (opciones && opciones.lento) || MM.estado.ajuste('vozLenta') ? 0.8 : 0.95;
      u.pitch = 1.05;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) {
      console.error(e);
    }
  }

  function callar() {
    if (hayVoz()) window.speechSynthesis.cancel();
  }

  MM.voz = { decir, callar, disponible: hayVoz };
})(globalThis.MM = globalThis.MM || {});
