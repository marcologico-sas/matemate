/* MateMate · ui/visuales-numeros.js
   Visuales de números y fracciones: tabla posicional, bloques comparados, recta numérica,
   serie, fracción (círculo, barra, cuadrícula de 100), fracciones del mismo tamaño,
   potencia, listas de números y barras con promedio. Se registran en MM.visual. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const U = MM.util;
  const NS = 'http://www.w3.org/2000/svg';

  // Encabezados de lugares de un número (solo los necesarios, de mayor a menor)
  function lugaresDe(n) {
    const cifras = String(n).length;
    const lugares = [];
    for (let k = cifras - 1; k >= 0; k--) lugares.push(k);
    return lugares;
  }

  // Tabla posicional: encabezados por lugar en su color; "oculto" pone "?" en la cifra
  MM.visual.registrar('tablaPosicional', spec => {
    const cifras = String(spec.numero).split('');
    const lugares = lugaresDe(spec.numero);
    return h('div', { class: 'visual tabla-posicional', 'aria-label': `Tabla de lugares del ${spec.numero}` },
      h('table', { class: 'tabla-lugares' },
        h('thead', null, h('tr', null, lugares.map(k => h('th', { class: MM.util.claseLugar(k) }, U.nombreLugar(k, false))))),
        h('tbody', null, h('tr', null, cifras.map((c, i) => h('td', { class: 'cifra ' + MM.util.claseLugar(lugares[i]) },
          spec.oculto && i === cifras.length - 1 ? '?' : c))))));
  });

  // Dos números en la misma tabla, alineados por lugar
  MM.visual.registrar('bloquesComparar', spec => {
    const largo = Math.max(String(spec.a).length, String(spec.b).length);
    const lugares = Array.from({ length: largo }, (_, k) => largo - 1 - k);
    const fila = n => {
      const cifras = String(n).padStart(largo, ' ').split('');
      return h('tr', null, cifras.map((c, i) => h('td', { class: 'cifra ' + MM.util.claseLugar(lugares[i]) }, c.trim())));
    };
    return h('div', { class: 'visual tabla-posicional', 'aria-label': `Comparar ${spec.a} y ${spec.b}` },
      h('table', { class: 'tabla-lugares' },
        h('thead', null, h('tr', null, lugares.map(k => h('th', { class: MM.util.claseLugar(k) }, U.nombreLugar(k, false))))),
        h('tbody', null, fila(spec.a), fila(spec.b))));
  });

  // Recta numérica con 10 divisiones y un marcador ▼
  MM.visual.registrar('recta', spec => {
    const ancho = 300, alto = 70, x0 = 20, x1 = ancho - 20;
    const pos = v => x0 + ((v - spec.min) / (spec.max - spec.min)) * (x1 - x0);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
    svg.setAttribute('class', 'recta');
    const linea = (x, y1, y2, w) => {
      const l = document.createElementNS(NS, 'line');
      Object.entries({ x1: x, x2: x, y1, y2, stroke: 'currentColor', 'stroke-width': w }).forEach(([k, v]) => l.setAttribute(k, v));
      return l;
    };
    const texto = (x, y, t, extra) => {
      const el = document.createElementNS(NS, 'text');
      el.setAttribute('x', x); el.setAttribute('y', y); el.setAttribute('text-anchor', 'middle');
      el.setAttribute('font-size', extra || 13); el.setAttribute('font-weight', '700');
      el.textContent = t;
      return el;
    };
    const base = document.createElementNS(NS, 'line');
    base.setAttribute('x1', x0); base.setAttribute('x2', x1); base.setAttribute('y1', 40); base.setAttribute('y2', 40);
    base.setAttribute('stroke', 'currentColor'); base.setAttribute('stroke-width', 2);
    svg.append(base);
    for (let k = 0; k <= 10; k++) {
      const x = x0 + (k / 10) * (x1 - x0);
      svg.append(linea(x, 34, 46, 2));
    }
    svg.append(texto(x0, 62, String(spec.min)), texto(x1, 62, String(spec.max)));
    if (spec.marca !== undefined) {
      const x = pos(spec.marca);
      svg.append(texto(x, 26, '▼', 16), texto(x, 14, String(spec.marca), 12));
    }
    return h('div', { class: 'visual recta', 'aria-label': `Recta de ${spec.min} a ${spec.max}` }, svg);
  });

  // Serie: fichas en fila y una ficha "?" al final (el salto es la pregunta)
  MM.visual.registrar('serie', spec => h('div', { class: 'visual serie', 'aria-label': `Serie ${spec.valores.join(', ')}, y ?` },
    spec.valores.map(v => h('span', { class: 'ficha' }, String(v))),
    h('span', { class: 'ficha pregunta' }, '?')));

  // Fracción: círculo (d sectores, n pintados), barra o cuadrícula de 100
  function sector(cx, cy, r, i, d) {
    const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${d === 1 ? 1 : 0} 1 ${x1},${y1} Z`;
  }
  function svgEl(attrs, hijos) {
    const el = document.createElementNS(NS, 'svg');
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    (hijos || []).forEach(c => el.append(c));
    return el;
  }
  function pathEl(d, relleno) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', relleno ? 'var(--secundario)' : 'var(--papel)');
    p.setAttribute('stroke', 'var(--tinta)');
    p.setAttribute('stroke-width', 1.5);
    return p;
  }

  MM.visual.registrar('fraccion', spec => {
    const { n, d } = spec;
    let dibujo;
    const forma = spec.forma || 'circulo';
    if (forma === 'cuadricula100') {
      const celdas = [];
      for (let k = 0; k < 100; k++) {
        const r = Math.floor(k / 10), c = k % 10;
        const rect = document.createElementNS(NS, 'rect');
        rect.setAttribute('x', c * 14 + 1); rect.setAttribute('y', r * 14 + 1); rect.setAttribute('width', 12); rect.setAttribute('height', 12);
        rect.setAttribute('fill', k < n ? 'var(--secundario)' : 'var(--papel)'); rect.setAttribute('stroke', 'var(--rejilla)');
        celdas.push(rect);
      }
      dibujo = svgEl({ viewBox: '0 0 140 140', width: 180, height: 180, role: 'img' }, celdas);
    } else if (forma === 'barra' || d > 24) {
      const partes = [];
      for (let k = 0; k < d; k++) {
        const rect = document.createElementNS(NS, 'rect');
        rect.setAttribute('x', 4 + k * (280 / d)); rect.setAttribute('y', 4); rect.setAttribute('width', 280 / d); rect.setAttribute('height', 52);
        rect.setAttribute('fill', k < n ? 'var(--secundario)' : 'var(--papel)'); rect.setAttribute('stroke', 'var(--tinta)');
        partes.push(rect);
      }
      dibujo = svgEl({ viewBox: '0 0 288 60', width: 288, height: 60, role: 'img' }, partes);
    } else {
      const piezas = [];
      if (d === 1) piezas.push(pathEl('M80,80 m-70,0 a70,70 0 1,0 140,0 a70,70 0 1,0 -140,0', n >= 1));
      else for (let k = 0; k < d; k++) piezas.push(pathEl(sector(80, 80, 70, k, d), k < n));
      dibujo = svgEl({ viewBox: '0 0 160 160', width: 160, height: 160, role: 'img' }, piezas);
    }
    return h('div', { class: 'visual fraccion', 'aria-label': `Fracción ${n} de ${d}` },
      dibujo, spec.emoji ? h('span', { class: 'obj chico', 'aria-hidden': 'true' }, spec.emoji) : null);
  });

  // Fracciones del mismo ancho (para comparar tamaños), con su signo y [n/d] debajo
  MM.visual.registrar('fracciones', spec => {
    const piezas = [];
    spec.items.forEach((it, k) => {
      if (k > 0 && spec.signo) piezas.push(h('span', { class: 'signo' }, spec.signo));
      piezas.push(h('div', { class: 'fraccion-barra' },
        h('div', { class: 'barra-fraccion' }, Array.from({ length: it.d }, (_, j) => h('span', { class: 'parte' + (j < it.n ? ' pintada' : '') }))),
        h('div', { class: 'frac-texto', html: MM.dom.textoRico(`[${it.n}/${it.d}]`) })));
    });
    return h('div', { class: 'visual fracciones', 'aria-label': spec.items.map(it => `${it.n} de ${it.d}`).join(' y ') }, piezas);
  });

  // Potencia: base con exponente arriba, y las fichas "base × base × …"
  MM.visual.registrar('potencia', spec => h('div', { class: 'visual potencia', 'aria-label': `${spec.base} a la ${spec.exp}` },
    h('span', { class: 'base' }, [String(spec.base), h('sup', null, String(spec.exp))]),
    h('span', { class: 'signo' }, '='),
    h('span', { class: 'factores' }, Array.from({ length: spec.exp }, () => String(spec.base)).join(' × '))));

  // Listas de números, una fila por lista
  MM.visual.registrar('listas', spec => h('div', { class: 'visual listas', 'aria-label': 'Listas de números' },
    spec.listas.map(l => h('div', { class: 'lista' },
      h('div', { class: 'etiqueta' }, l.titulo),
      h('div', { class: 'fila-fichas' }, l.valores.map(v => h('span', { class: 'ficha' }, String(v))))))));

  // Barras verticales con su valor; línea punteada en el promedio si se pide
  MM.visual.registrar('barras', spec => {
    const max = Math.max(...spec.valores, 1);
    const prom = spec.valores.reduce((s, v) => s + v, 0) / spec.valores.length;
    return h('div', { class: 'visual barras', 'aria-label': `Barras: ${spec.valores.join(', ')}` },
      h('div', { class: 'columnas-barras' }, spec.valores.map((v, k) => h('div', { class: 'col-barra' },
        h('span', { class: 'valor-barra' }, String(v)),
        h('div', { class: 'barra', style: `height:${Math.round((v / max) * 120)}px` }),
        h('span', { class: 'etiqueta' }, `P${k + 1}`)))),
      spec.mostrarPromedio ? h('p', { class: 'etiqueta' }, `Promedio: ${U.fmt ? U.fmt(prom) : prom}`) : null);
  });
})(globalThis.MM = globalThis.MM || {});
