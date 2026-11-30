/* MateMate · pantallas/inicio.js
   Inicio: saludo, estrellas y láminas, rango de la expedición (🥚 → 🦖), botón Continuar
   (siguiente nivel recomendado), las cuatro áreas y el dato dino del día. Enlace de
   Progreso (tutor) y ⚙️ para ajustes. */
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
      const estrellas = totalEstrellas();
      const { actual, siguiente } = MM.DATOS.rangoDe(estrellas);
      const dia = Math.floor(Date.now() / 86400000);   // el dato cambia una vez al día
      const area = (ruta, icono, titulo) => h('a', { class: 'tarjeta area centro', href: ruta },
        h('div', { class: 'icono', 'aria-hidden': 'true', style: 'font-size:2em' }, icono),
        h('div', { class: 'etiqueta' }, titulo));

      raiz.append(h('section', { class: 'columna' },
        h('header', { class: 'fila', style: 'justify-content:space-between;padding-top:12px' },
          h('h1', { style: 'margin:0' }, `${perfil.avatar} ¡Hola, ${perfil.nombre}!`),
          h('a', { class: 'boton fantasma', href: '#/ajustes', 'aria-label': 'Ajustes' }, '⚙️')),
        h('p', { class: 'fila' },
          h('span', null, `⭐ ${estrellas}`),
          h('span', null, `🦕 ${laminas.length} de ${MM.DATOS.LAMINAS.length} láminas`)),
        h('div', { class: 'tarjeta rango fila' },
          h('span', { class: 'rango-icono', 'aria-hidden': 'true' }, actual.icono),
          h('span', null, h('small', { class: 'etiqueta' }, 'Tu rango en la expedición'), h('br'),
            h('strong', null, actual.nombre),
            siguiente ? h('small', { class: 'etiqueta' }, ` · faltan ${siguiente.desde - estrellas} ⭐ para ${siguiente.icono} ${siguiente.nombre}`) : null)),
        sig
          ? h('a', { class: 'boton primario grande continuar', href: `#/nivel/${sig.nivel.id}` },
            h('span', null, '▶ Continuar'), h('small', null, sig.nivel.titulo))
          : h('a', { class: 'boton primario grande', href: '#/aprender' }, '📚 Ir a la ruta'),
        h('div', { class: 'cuadricula-areas' },
          area('#/aprender', '📚', 'Aprender'),
          area('#/entrenar', '🦖', 'Entrenar'),
          area('#/cuaderno', '🧮', 'Mi cuaderno'),
          area('#/album', '🦕', 'Mi dinoálbum')),
        MM.recompensas.datoDino(dia),
        h('p', { class: 'centro' }, h('a', { href: '#/progreso' }, '📈 Progreso (tutor)'))
      ));
    },
    salir() {}
  };
})(globalThis.MM = globalThis.MM || {});
