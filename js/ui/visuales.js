/* MateMate · ui/visuales.js
   Núcleo del catálogo de dibujos: MM.visual.render(spec) → elemento con role="img".
   Cada tipo se registra con MM.visual.registrar(tipo, fn(spec) → elemento). Este archivo
   trae las cantidades (puntos, quitar, comparar, arreglo, tabla, bloques); los números
   (visuales-numeros.js) y la vida diaria (visuales-vida.js) se registran en otros archivos.
   Si un tipo no existe, se dibuja un aviso amable en vez de romper la pantalla. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const registro = {};

  function registrar(tipo, fn) { registro[tipo] = fn; }

  function render(spec) {
    if (!spec) return h('span');
    const fn = registro[spec.tipo];
    if (!fn) return h('div', { class: 'visual vacio', role: 'img', 'aria-label': 'Dibujo' }, '✨');
    try {
      const el = fn(spec);
      if (!el.getAttribute('role')) el.setAttribute('role', 'img');
      return el;
    } catch (e) {
      console.error(e);
      return h('div', { class: 'visual vacio', role: 'img', 'aria-label': 'Dibujo' }, '✨');
    }
  }

  const EMOJI_POR_DEFECTO = '⚫';
  const LIMITE_PUNTOS = 20;

  // Un montón de n emojis en filas de 5; si son muchos, cajitas de 10
  function montón(n, emoji, etiqueta) {
    const e = emoji || EMOJI_POR_DEFECTO;
    if (n > LIMITE_PUNTOS) {
      return h('div', { class: 'montón grande', 'aria-label': `${n} ${etiqueta || 'objetos'}` },
        h('span', { class: 'numero-grande' }, String(n)));
    }
    const filas = [];
    for (let i = 0; i < n; i += 5) {
      filas.push(h('div', { class: 'fila-objetos' }, Array.from({ length: Math.min(5, n - i) }, () => h('span', { class: 'obj' }, e))));
    }
    return h('div', { class: 'montón' }, filas);
  }

  registrar('puntos', spec => {
    const grupos = spec.grupos || [];
    const hijos = [];
    grupos.forEach((n, k) => {
      if (k > 0) hijos.push(h('span', { class: 'signo', 'aria-hidden': 'true' }, '+'));
      hijos.push(h('div', { class: `burbuja c${k % 6}` }, montón(n, spec.emoji, 'objetos')));
    });
    const total = grupos.reduce((s, n) => s + n, 0);
    return h('div', { class: 'visual puntos', 'aria-label': `${grupos.join(' y ')} objetos, en total ${total}` }, hijos);
  });

  registrar('quitar', spec => {
    const total = spec.total, quitar = spec.quitar;
    if (total > 40) {
      return h('div', { class: 'visual quitar-texto', 'aria-label': `${total} menos ${quitar}` },
        h('div', { class: 'barra-total' },
          h('span', { class: 'parte-que-queda', style: `flex:${total - quitar}` }),
          h('span', { class: 'parte-quitada', style: `flex:${quitar}` })),
        h('p', { class: 'numero-grande' }, `${total} − ${quitar}`));
    }
    const items = [];
    for (let k = 0; k < total; k++) {
      const quitado = k >= total - quitar;
      items.push(h('span', { class: 'obj' + (quitado ? ' quitado' : '') }, spec.emoji || EMOJI_POR_DEFECTO));
    }
    return h('div', { class: 'visual quitar', 'aria-label': `${total} objetos, se quitan ${quitar}` },
      h('div', { class: 'fila-objetos envolver' }, items));
  });

  registrar('comparar', spec => {
    const lados = [spec.a, spec.b].map((n, k) => h('div', { class: `lado c${k}` },
      n > LIMITE_PUNTOS
        ? h('div', { class: 'barra-vertical', style: `height:${Math.min(160, n)}px` })
        : montón(n, spec.emoji, 'objetos'),
      h('div', { class: 'numero-grande chico' }, String(n))));
    return h('div', { class: 'visual comparar', 'aria-label': `${spec.a} frente a ${spec.b}` }, lados);
  });

  registrar('arreglo', spec => {
    const filas = Math.min(spec.filas, 12), columnas = Math.min(spec.columnas, 12);
    const celdas = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < columnas; c++) {
      celdas.push(h('span', { class: 'obj' }, spec.emoji || '●'));
    }
    const recortado = filas < spec.filas || columnas < spec.columnas;
    return h('div', { class: 'visual arreglo', 'aria-label': `${spec.filas} filas de ${spec.columnas}${spec.etiqueta ? ' ' + spec.etiqueta : ''}` },
      h('div', { class: 'rejilla-arreglo', style: `grid-template-columns:repeat(${columnas},auto)` }, celdas),
      h('p', { class: 'etiqueta' }, `${spec.filas} × ${spec.columnas}${recortado ? ' …' : ''}`));
  });

  registrar('tabla', spec => {
    const hasta = spec.hasta || 10;
    const marca = spec.marca;
    let mayorOk = null;
    if (marca !== undefined) for (let k = 1; k <= hasta; k++) if (k * spec.n <= marca) mayorOk = k;
    const fichas = [];
    for (let k = 1; k <= hasta; k++) {
      const clase = marca === undefined ? '' : (k === mayorOk ? ' ok' : (k * spec.n > marca ? ' pasado' : ''));
      fichas.push(h('div', { class: 'ficha' + clase }, `${k} × ${spec.n} = ${k * spec.n}`));
    }
    return h('div', { class: 'visual tabla-ficha', 'aria-label': `Tabla del ${spec.n}` }, fichas);
  });

  // Material base 10: cubo (1.000), placa (100), barra (10), cubito (1)
  const PIEZAS = ['cubito', 'barra', 'placa', 'cubo'];
  registrar('bloques', spec => {
    const n = spec.numero;
    const cifras = String(n).split('').reverse();
    const filas = [];
    for (let k = cifras.length - 1; k >= 0; k--) {
      const cantidad = Number(cifras[k]);
      if (cantidad === 0) continue;
      const piezas = Array.from({ length: cantidad }, () => h('span', { class: `bloque ${PIEZAS[k]} l${k}` }));
      filas.push(h('div', { class: 'fila-bloques' },
        h('span', { class: 'etiqueta' }, MM.util.cantidadLugar(cantidad, k)),
        h('div', { class: 'piezas' }, piezas)));
    }
    return h('div', { class: 'visual bloques', 'aria-label': `El número ${n} con bloques` }, filas);
  });

  // Objetos sueltos: hasta 20 en filas de 5; de 21 a 100, cajitas de 10 + sueltos; más → número
  registrar('objetos', spec => {
    const n = spec.cantidad;
    if (n <= 20) return h('div', { class: 'visual objetos', 'aria-label': `${n} ${spec.etiqueta || 'objetos'}` }, montón(n, spec.emoji, spec.etiqueta));
    if (n > 100) return h('div', { class: 'visual', 'aria-label': `${n} ${spec.etiqueta || 'objetos'}` },
      h('p', { class: 'numero-grande' }, `${n} ${spec.emoji || ''}`));
    const cajas = [];
    for (let k = 0; k < Math.floor(n / 10); k++) {
      cajas.push(h('div', { class: 'caja-diez', 'aria-hidden': 'true' }, Array.from({ length: 10 }, () => h('span', { class: 'obj chico' }, spec.emoji || EMOJI_POR_DEFECTO))));
    }
    const sueltos = n % 10;
    return h('div', { class: 'visual objetos', 'aria-label': `${n} ${spec.etiqueta || 'objetos'}` },
      cajas, sueltos ? montón(sueltos, spec.emoji, spec.etiqueta) : null);
  });

  // Grupos iguales: cajas de porGrupo objetos; las primeras "marcar" con ✓
  registrar('grupos', spec => {
    const cajas = [];
    const tope = Math.min(spec.grupos, 10);
    for (let k = 0; k < tope; k++) {
      const marcada = k < (spec.marcar || 0);
      cajas.push(h('div', { class: 'caja-grupo' + (marcada ? ' marcada' : '') },
        spec.porGrupo > 12
          ? h('span', { class: 'numero-grande chico' }, `${spec.emoji || ''} × ${spec.porGrupo}`)
          : montón(spec.porGrupo, spec.emoji, 'objetos'),
        marcada ? h('span', { class: 'marca-ok', 'aria-hidden': 'true' }, '✓') : null));
    }
    if (spec.grupos > 10) cajas.push(h('span', { class: 'numero-grande chico' }, '…'));
    if (spec.ocultarGrupos) return h('div', { class: 'visual', 'aria-label': `${spec.grupos * spec.porGrupo} objetos` },
      montón(spec.grupos * spec.porGrupo, spec.emoji, 'objetos'));
    return h('div', { class: 'visual grupos', 'aria-label': `${spec.grupos} grupos de ${spec.porGrupo}` }, cajas);
  });

  // Reparto: "entre" personas, cada una con su parte; lo que sobra aparte
  registrar('reparto', spec => {
    const parte = Math.floor(spec.total / spec.entre), sobra = spec.total % spec.entre;
    if (spec.total > 60) return h('div', { class: 'visual', 'aria-label': `${spec.total} entre ${spec.entre}` },
      h('p', { class: 'numero-grande' }, `${spec.total} ÷ ${spec.entre} = ${parte}${sobra ? ' y sobran ' + sobra : ''}`));
    const personas = Array.from({ length: spec.entre }, () => h('div', { class: 'persona' },
      h('span', { class: 'obj', 'aria-hidden': 'true' }, '🧑'),
      h('div', { class: 'fila-objetos' }, Array.from({ length: parte }, () => h('span', { class: 'obj chico' }, spec.emoji || EMOJI_POR_DEFECTO)))));
    return h('div', { class: 'visual reparto', 'aria-label': `${spec.total} repartidos entre ${spec.entre}: a ${parte} cada una` },
      personas, sobra ? h('div', { class: 'sobra' }, `sobran ${sobra}`) : null);
  });

  registrar('personas', spec => h('div', { class: 'visual', 'aria-label': `${spec.cantidad} personas` },
    spec.cantidad > 20
      ? h('div', { class: 'numero-grande chico' }, `🧑 × ${spec.cantidad}`)
      : montón(spec.cantidad, '🧑', 'personas')));

  MM.visual = { render, registrar };
})(globalThis.MM = globalThis.MM || {});
