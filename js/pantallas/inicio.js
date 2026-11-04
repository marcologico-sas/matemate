/* MateMate · pantallas/inicio.js
   Inicio: saludo, estrellas y láminas, botón Continuar (siguiente nivel recomendado) y las
   cuatro áreas. Enlace de Progreso (tutor) y ⚙️ para ajustes. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;

  function totalEstrellas() {
    return Object.values(MM.estado.get().niveles).reduce((s, n) => s + (n.estrellas || 0), 0);
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.inicio = {
    mostrar(params, raiz) {
      const { perfil, laminas } = MM.estado.get();
      const sig = MM.estado.siguienteRecomendado();
      const area = (ruta, icono, titulo) => h('a', { class: 'tarjeta area centro', href: ruta },
        h('div', { class: 'icono', 'aria-hidden': 'true', style: 'font-size:2em' }, icono),
        h('div', { class: 'etiqueta' }, titulo));

      raiz.append(h('section', { class: 'columna' },
        h('header', { class: 'fila', style: 'justify-content:space-between;padding-top:12px' },
          h('h1', { style: 'margin:0' }, `${perfil.avatar} ¡Hola, ${perfil.nombre}!`),
          h('a', { class: 'boton fantasma', href: '#/ajustes', 'aria-label': 'Ajustes' }, '⚙️')),
        h('p', { class: 'fila' },
          h('span', null, `⭐ ${totalEstrellas()}`),
          h('span', null, `🃏 ${laminas.length} de ${MM.DATOS.LAMINAS.length}`)),
        sig
          ? h('a', { class: 'boton primario grande continuar', href: `#/nivel/${sig.nivel.id}` },
            h('span', null, '▶ Continuar'), h('small', null, sig.nivel.titulo))
          : h('a', { class: 'boton primario grande', href: '#/aprender' }, '📚 Ir a la ruta'),
        h('div', { class: 'cuadricula-areas' },
          area('#/aprender', '📚', 'Aprender'),
          area('#/entrenar', '⚽', 'Entrenar'),
          area('#/cuaderno', '🧮', 'Mi cuaderno'),
          area('#/album', '📒', 'Mi álbum')),
        h('p', { class: 'centro' }, h('a', { href: '#/progreso' }, '📈 Progreso (tutor)'))
      ));
    },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
