/* MateMate · pantallas/problema.js
   Resuelve problemas de un tema (#/entrenar/:tema). Elige el siguiente con peso: las
   habilidades con más errores salen más seguido; no repite los últimos 3. Al terminar,
   estrellas, lámina (cada 5 problemas) y los botones de seguir. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const recientes = [];
  let flujo = null;

  function disponible(p) {
    const est = MM.estado.estadoUnidad(p.desde);
    return est === 'completada' || est === 'saltada' || MM.estado.ajuste('abrirTodo');
  }

  // Tasa de error de una habilidad: mal / (ok + mal), 0 si no hay datos
  function tasa(hab) {
    const x = MM.estado.get().habilidades[hab];
    return x && x.ok + x.mal > 0 ? x.mal / (x.ok + x.mal) : 0;
  }

  function elegirProblema(tema) {
    const plantillas = MM.PROBLEMAS.filter(p => (tema === 'mezcla' || p.tema === tema) && disponible(p));
    if (!plantillas.length) return null;
    let candidatas = plantillas.filter(p => !recientes.includes(p.id));
    if (!candidatas.length) candidatas = plantillas;
    const instancias = candidatas.map(p => MM.problemas.crear(p));
    const pesos = instancias.map(i => 1 + 3 * tasa(MM.problemaFlujo.habilidadDeOp(i.operaciones[0].op)));
    let r = Math.random() * pesos.reduce((s, w) => s + w, 0);
    let k = 0;
    while (k < pesos.length - 1 && r >= pesos[k]) { r -= pesos[k]; k += 1; }
    recientes.push(instancias[k].id);
    if (recientes.length > 3) recientes.shift();
    return instancias[k];
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.problema = {
    mostrar(params, raiz) {
      const tema = params.tema;
      const info = MM.TEMAS.find(t => t.id === tema) || (tema === 'mezcla' ? { titulo: 'Mezcla', icono: '🎲' } : null);
      if (!info) { MM.router.ir('#/entrenar'); return; }
      const zona = h('div', { class: 'columna' });
      raiz.append(h('div', { class: 'barra-superior' },
        h('a', { class: 'boton fantasma', href: '#/entrenar' }, '← Temas'),
        h('div', { class: 'titulo' }, `${info.icono} ${info.titulo}`),
        h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')), zona);

      const siguiente = () => {
        if (flujo) flujo.destruir();
        const inst = elegirProblema(tema);
        if (!inst) { zona.replaceChildren(h('p', null, 'Todavía no hay problemas aquí. Termina una unidad para abrirlos.')); return; }
        zona.replaceChildren();
        const contenedor = h('div', { class: 'columna' });
        zona.append(contenedor);
        flujo = MM.problemaFlujo.correr(contenedor, inst, {
          alTerminar: res => {
            contenedor.replaceChildren(h('div', { class: 'tarjeta columna centro', role: 'status' },
              h('h2', null, res.errores === 0 ? '¡Muy bien!' : '¡Lo lograste!'),
              MM.recompensas.estrellas(res.estrellas, 3),
              res.laminaNueva ? h('p', null, '¡Nueva lámina!') : null,
              res.laminaNueva ? MM.recompensas.lamina(res.laminaNueva) : null,
              h('div', { class: 'fila cuadricula-botones' },
                h('button', { class: 'boton primario', type: 'button', onclick: siguiente }, 'Otro problema ▶'),
                h('a', { class: 'boton secundario', href: '#/entrenar' }, 'Cambiar de tema'))));
          }
        });
      };
      siguiente();
    },
    salir() {
      if (flujo) { flujo.destruir(); flujo = null; }
      MM.voz.callar();
    }
  };
})(globalThis.MM = globalThis.MM || {});
