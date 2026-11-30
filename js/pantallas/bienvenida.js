/* MateMate · pantallas/bienvenida.js
   Primera vez: nombre, avatar y punto de partida. Al terminar → Inicio. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const AVATARES = ['🦖', '🦕', '🐊', '🦎', '🐢', '🐉', '🥚', '🦴'];

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.bienvenida = {
    mostrar(params, raiz) {
      let avatar = AVATARES[0];
      const campo = h('input', {
        type: 'text', id: 'nombre', maxlength: '20', autocomplete: 'given-name',
        placeholder: 'Escribe tu nombre', 'aria-label': 'Tu nombre'
      });
      const botonesAvatar = AVATARES.map(a => h('button', {
        class: 'boton secundario avatar' + (a === avatar ? ' elegido' : ''),
        type: 'button', 'aria-label': 'Avatar ' + a,
        'aria-pressed': a === avatar ? 'true' : 'false',
        style: 'min-width:56px;font-size:1.6em;padding:0',
        onclick: () => {
          avatar = a;
          botonesAvatar.forEach((b, i) => {
            const on = AVATARES[i] === a;
            b.classList.toggle('primario', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        }
      }, a));
      const empezar = inicio => {
        const nombre = campo.value.trim();
        if (!nombre) { campo.focus(); campo.classList.add('falta'); return; }
        MM.estado.crearPerfil({ nombre, avatar, inicio });
        MM.router.ir('#/');
      };
      raiz.append(h('section', { class: 'columna bienvenida' },
        h('h1', { class: 'centro' }, '¡Hola! Soy Rex 🦖'),
        h('p', null, 'Soy tu dino guía. Vamos a viajar por el Triásico, el Jurásico y el Cretácico aprendiendo matemáticas paso a paso, como en el cuaderno.'),
        h('p', null, 'Con cada nivel ganas láminas para tu dinoálbum. ¿Llenarás las 40?'),
        h('div', { class: 'tarjeta columna' },
          h('label', { for: 'nombre' }, '¿Cómo te llamas?'),
          campo,
          h('p', { class: 'etiqueta' }, 'Elige tu avatar:'),
          h('div', { class: 'fila', role: 'group', 'aria-label': 'Avatares' }, botonesAvatar)
        ),
        h('button', { class: 'boton primario grande', type: 'button', onclick: () => empezar('inicio') },
          'Empezar desde el principio'),
        h('button', { class: 'boton secundario grande', type: 'button', onclick: () => empezar('basico') },
          'Ya sé lo básico')
      ));
      campo.focus();
    },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
