/* MateMate · pantallas/ajustes.js
   Ajustes básicos de F1: voz, letra grande, modo tutor (abrir todas las unidades) y
   probar la voz. F6 agrega exportar, importar, borrar y cambiar nombre/avatar. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;

  function interruptor(clave, texto) {
    const on = !!MM.estado.ajuste(clave);
    const boton = h('button', {
      class: 'boton ' + (on ? 'primario' : 'secundario'), type: 'button',
      'aria-pressed': on ? 'true' : 'false',
      onclick: () => {
        const nuevo = !MM.estado.ajuste(clave);
        MM.estado.cambiarAjuste(clave, nuevo);
        boton.classList.toggle('primario', nuevo);
        boton.classList.toggle('secundario', !nuevo);
        boton.setAttribute('aria-pressed', nuevo ? 'true' : 'false');
        boton.textContent = nuevo ? 'Sí' : 'No';
        if (clave === 'letraGrande') document.documentElement.classList.toggle('letra-grande', nuevo);
      }
    }, on ? 'Sí' : 'No');
    return h('div', { class: 'fila', style: 'justify-content:space-between' }, h('span', null, texto), boton);
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.ajustes = {
    mostrar(params, raiz) {
      raiz.append(h('section', { class: 'columna' },
        h('div', { class: 'barra-superior' },
          h('a', { class: 'boton fantasma', href: '#/' }, '← Volver'),
          h('div', { class: 'titulo' }, '⚙️ Ajustes'),
          h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
        h('div', { class: 'tarjeta columna' },
          interruptor('voz', '🔊 Voz'),
          interruptor('letraGrande', '🔠 Letra grande'),
          interruptor('abrirTodo', '🔓 Modo tutor: abrir todas las unidades'),
          h('button', {
            class: 'boton secundario grande', type: 'button',
            onclick: () => MM.voz.decir(`¡Hola, ${MM.estado.get().perfil.nombre}! Vamos a aprender juntos.`)
          }, '🔊 Probar la voz')),
        h('p', { class: 'etiqueta' }, 'Nombre y avatar, respaldo y borrar progreso: pronto.')
      ));
    },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
