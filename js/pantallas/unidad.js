/* MateMate · pantallas/unidad.js
   Una unidad: chips de DBA, la explicación en tarjetas (se abre sola la primera vez) y la
   lista de niveles con sus estrellas. Si la unidad está bloqueada, solo ofrece el reto. */
(function (MM) {
  'use strict';
  const { h, textoRico } = MM.dom;

  // Tarjetas de explicación: una a la vez, visual grande, texto, 🔊 y ◀ ▶
  function carrusel(unidad, alTerminar) {
    let i = 0;
    const tarjetas = unidad.tarjetas;
    const cuerpo = h('div', { class: 'tarjeta columna tarjetas', 'aria-live': 'polite' });
    const puntos = h('div', { class: 'puntos', 'aria-hidden': 'true' });

    function pintar() {
      const t = tarjetas[i];
      cuerpo.replaceChildren(
        h('div', { class: 'tarjeta-visual' }, MM.visual.render(t.visual)),
        h('p', { class: 'tarjeta-texto', html: textoRico(t.texto) }),
        h('div', { class: 'fila', style: 'justify-content:space-between' },
          h('button', { class: 'boton secundario', type: 'button', onclick: () => MM.voz.decir(t.texto), 'aria-label': 'Escuchar' }, '🔊 Escuchar'),
          h('span', { class: 'etiqueta' }, `${i + 1} de ${tarjetas.length}`)),
        h('div', { class: 'fila cuadricula-botones' },
          h('button', { class: 'boton secundario', type: 'button', disabled: i === 0, onclick: () => { i -= 1; pintar(); } }, '◀ Antes'),
          i < tarjetas.length - 1
            ? h('button', { class: 'boton primario', type: 'button', onclick: () => { i += 1; pintar(); } }, 'Siguiente ▶')
            : h('button', { class: 'boton primario', type: 'button', onclick: alTerminar }, '¡Entendí! A practicar')));
      puntos.replaceChildren(...tarjetas.map((_, k) => h('span', { class: 'punto' + (k === i ? ' activo' : '') })));
      MM.voz.callar();
    }
    pintar();
    return h('div', { class: 'carrusel' }, cuerpo, puntos);
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.unidad = {
    mostrar(params, raiz) {
      const u = MM.CURRICULO.find(x => x.id === params.id);
      if (!u) { raiz.append(h('p', null, 'No encuentro esa unidad.')); return; }
      const est = MM.estado.estadoUnidad(u.id);
      if (est === 'bloqueada') { MM.router.ir(`#/aprender`); return; }

      const zona = h('div', { class: 'columna' });
      const verTarjetas = () => {
        zona.replaceChildren(carrusel(u, () => {
          MM.estado.marcarTarjetasVistas(u.id);
          pintarLista();
        }));
      };
      const pintarLista = () => {
        zona.replaceChildren(
          h('button', { class: 'boton secundario', type: 'button', onclick: verTarjetas }, '📖 Ver la explicación'),
          h('div', { class: 'tarjeta columna' },
            u.niveles.map((n, k) => {
              const e = MM.estado.estadoNivel(n.id);
              return h('a', { class: 'nivel-fila', href: `#/nivel/${n.id}` },
                h('span', { class: 'numero' }, String(k + 1)),
                h('span', { class: 'texto' }, n.titulo),
                MM.recompensas.estrellas(e ? e.estrellas : 0, 3));
            })));
      };

      raiz.append(h('section', { class: 'columna' },
        h('div', { class: 'barra-superior' },
          h('a', { class: 'boton fantasma', href: '#/aprender' }, '← Volver'),
          h('div', { class: 'titulo' }, `${u.icono} ${u.titulo}`),
          h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
        h('div', { class: 'fila' }, u.dba.map(d => h('span', { class: 'chip' }, d))),
        zona));

      if (!MM.estado.get().tarjetasVistas[u.id]) verTarjetas(); else pintarLista();
    },
    salir() { MM.voz.callar(); }
  };
})(globalThis.MM = globalThis.MM || {});
