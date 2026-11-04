/* MateMate · ui/problema-flujo.js
   Los 5 momentos de un problema (plan/05 §2): ① Entender ② Operación ③ Resolver (con el mismo
   reproductor) ④ Responder (3 opciones) ⑤ Vueltas (solo si hay). Los visuales y el enunciado
   quedan siempre arriba. MM.problemaFlujo.correr(raiz, instancia, { alTerminar(resumen) }). */
(function (MM) {
  'use strict';
  const { h, textoRico } = MM.dom;
  const U = MM.util;
  const BOTONES = [['suma', '➕ Sumar'], ['resta', '➖ Restar'], ['multiplicacion', '✖️ Multiplicar'], ['division', '➗ Dividir']];
  const SIMBOLO = MM.problemas.SIMBOLO;
  const PISTAS = [
    ['cuánto es todo, en total, juntos', '➕ sumar'],
    ['cuánto queda, sobra, falta, cuánto más, vueltas', '➖ restar'],
    ['cada uno cuesta, varios iguales, grupos de', '✖️ multiplicar'],
    ['repartir, partes iguales, cuántos grupos, cada uno recibe', '➗ dividir']
  ];

  // Habilidad de una operación (para el peso de los problemas y el tutor)
  function habilidadDeOp(op) {
    if (op.indexOf('cadena:') !== 0) return op;
    const n = op.slice(7);
    if (/raccion|simplificar/.test(n)) return 'fracciones';
    if (n === 'promedio') return 'promedio';
    if (n === 'potencia') return 'potencias';
    if (n === 'directa') return 'calculo';
    return 'numeros';
  }

  // Frase con la pregunta (desde el último ¿) en negrita
  function enunciado(texto) {
    const k = texto.lastIndexOf('¿');
    const antes = k >= 0 ? texto.slice(0, k) : texto;
    const pregunta = k >= 0 ? texto.slice(k) : '';
    return h('p', { class: 'enunciado-problema', html: textoRico(antes) + (pregunta ? '<strong>' + textoRico(pregunta) + '</strong>' : '') });
  }

  // Planteamiento: la cuenta grande con los números formateados
  function planteamiento(o, previos) {
    const ns = MM.problemas.numerosDe(o, previos);
    if (o.op.indexOf('cadena:') === 0) return null;
    const txt = ns.map(x => (typeof x === 'number' ? U.fmt(x) : String(x))).join(` ${SIMBOLO[o.op]} `);
    return h('p', { class: 'planteamiento numero' }, txt);
  }

  function correr(raiz, inst, opciones) {
    const op = opciones || {};
    const vueltas = inst.vueltas !== undefined;
    const momentos = ['Entender', 'Operación', 'Resolver', 'Responder'].concat(vueltas ? ['Vueltas'] : []);
    let errores = 0, previos = [], activo = null, menorVueltas = false;

    const indicador = h('nav', { class: 'pasos-problema', 'aria-label': 'Momentos del problema' },
      momentos.map((m, k) => h('span', { class: 'paso-m', 'data-k': k }, `${'①②③④⑤'[k]} ${m}`)));
    const visuales = h('div', { class: 'fila problema-visuales' }, inst.visual.map(v => MM.visual.render(v)));
    const cuerpo = h('div', { class: 'columna problema-cuerpo' });
    const marcar = k => indicador.querySelectorAll('.paso-m').forEach((el, j) => el.classList.toggle('actual', j === k));

    function limpiarActivo() { if (activo) { activo.destruir(); activo = null; } }
    function pintar(...hijos) { limpiarActivo(); cuerpo.replaceChildren(...hijos.filter(Boolean)); }

    // ① Entender
    function entender() {
      marcar(0);
      const boton = h('button', { class: 'boton secundario', type: 'button', onclick: () => MM.voz.decir(inst.texto) }, '🔊 Escuchar');
      pintar(h('p', { class: 'etiqueta' }, 'Lee el problema y mira los dibujos.'), boton,
        h('button', { class: 'boton primario grande', type: 'button', onclick: () => operacion(0) }, 'Ya entendí ▶'));
      if (MM.estado.ajuste('vozAuto')) MM.voz.decir(inst.texto);
    }

    // ② Operación k
    function operacion(k) {
      marcar(1);
      const o = inst.operaciones[k];
      const intro = inst.operaciones.length > 1 ? h('p', { class: 'etiqueta' }, o.pregunta || `Paso ${k + 1} de ${inst.operaciones.length}`) : null;
      if (o.op.indexOf('cadena:') === 0) {
        pintar(intro, h('p', null, o.porque),
          h('button', { class: 'boton primario grande', type: 'button', onclick: () => resolver(k) }, 'Vamos ▶'));
        return;
      }
      let intentos = 0;
      const mensaje = h('p', { class: 'rep-burbuja', 'aria-live': 'polite' }, '¿Qué operación resuelve esto?');
      const botones = h('div', { class: 'cuadricula-botones' }, BOTONES.map(([nombre, texto]) => h('button', {
        class: 'boton secundario', type: 'button', 'data-op': nombre,
        onclick: () => elegir(nombre)
      }, texto)));
      function elegir(nombre) {
        if (nombre === o.op) {
          pintar(intro, h('p', { class: 'rep-burbuja' }, `¡Eso es! ${o.porque}`), planteamiento(o, previos),
            h('button', { class: 'boton primario grande', type: 'button', onclick: () => resolver(k) }, 'Vamos ▶'));
          return;
        }
        intentos += 1;
        if (intentos === 1) {
          mensaje.textContent = 'Piensa en lo que te preguntan.';
          mensaje.after(h('p', null, o.porque), h('div', { class: 'pistas' }, PISTAS.map(([pregunta, op]) => h('span', { class: 'chip' }, `${pregunta} → ${op}`))));
          return;
        }
        errores += 1;
        botones.querySelectorAll('button').forEach(b => { if (b.dataset.op === o.op) b.classList.add('primario'); });
        mensaje.textContent = `La operación correcta está en verde. ${o.porque}`;
        setTimeout(() => resolver(k), 1600);
      }
      pintar(intro, mensaje, botones);
    }

    // ③ Resolver con el reproductor
    function resolver(k) {
      marcar(2);
      const o = inst.operaciones[k];
      const { ejercicio, valor, residuo } = MM.problemas.ejercicioDe(o, previos);
      const hab = habilidadDeOp(o.op);
      const completada = MM.CURRICULO.some(u => u.niveles.some(n => n.gen.motor === o.op) &&
        ['completada', 'saltada'].includes(MM.estado.estadoUnidad(u.id)));
      pintar(h('div', { class: 'columna' }));
      const zona = cuerpo.firstChild;
      activo = MM.reproductor.crear(zona, ejercicio, {
        modo: completada ? 'rapido' : 'detallado', lugares: false, habilidad: hab,
        titulo: `Operación ${k + 1}`,
        alTerminar: res => {
          errores += res.errores;
          previos.push(valor);
          zona.append(h('button', {
            class: 'boton primario grande', type: 'button',
            onclick: () => {
              if (k < inst.operaciones.length - 1) operacion(k + 1);
              else responder(valor, residuo);
            }
          }, k < inst.operaciones.length - 1 ? 'Siguiente operación ▶' : 'Ahora la respuesta ▶'));
        }
      });
    }

    // ④ Responder: 3 frases, una correcta
    function responder(valor, residuo) {
      marcar(3);
      const correcta = inst.respuesta(valor, { residuo });
      const otra = opciones2(valor);
      const frases = [correcta, ...otra.map(v => inst.respuesta(v, { residuo }))];
      const unicas = [...new Set(frases)];
      while (unicas.length < 3) unicas.push(inst.respuesta(Number(valor) * 2 || 2, { residuo }));
      const barajadas = U.barajar(unicas.slice(0, 3));
      const mensaje = h('p', { class: 'rep-burbuja' }, '¿Cuál es la respuesta completa?');
      pintar(mensaje, h('div', { class: 'columna' }, barajadas.map(f => h('button', {
        class: 'boton secundario respuesta', type: 'button',
        onclick: () => {
          if (f === correcta) {
            mensaje.textContent = '¡Muy bien! ' + f;
            setTimeout(() => (vueltas ? vueltasFase() : fin()), 900);
            return;
          }
          errores += 1;
          mensaje.textContent = `Fíjate en el número que calculaste: ${typeof valor === 'number' ? U.fmt(valor) : valor}.`;
        }
      }, f))));
    }

    // Frases de distractor: la otra operación y un número un poco más grande
    function opciones2(valor) {
      if (typeof valor !== 'number') {
        const m = String(valor).match(/^\[(\d+)\/(\d+)\]$/);
        if (!m) return [];
        return [`[${m[2]}/${m[1]}]`, `[${m[1]}/${Number(m[1]) + Number(m[2])}]`];
      }
      const cifras = String(Math.floor(valor)).length;
      const mas = valor + (cifras > 1 ? Math.pow(10, cifras - 1) : 1);
      return [mas];
    }

    // ⑤ Vueltas
    function vueltasFase() {
      marcar(4);
      const zona = h('div', { class: 'columna' });
      pintar(zona);
      MM.vueltas.crear(zona, inst.vueltas, {
        alTerminar: r => { menorVueltas = !!r.menor; fin(); }
      });
    }

    // Fin: estrellas y registro del problema
    function fin() {
      limpiarActivo();
      let estrellas = errores === 0 ? 3 : (errores <= 2 ? 2 : 1);
      if (menorVueltas) estrellas = Math.min(3, estrellas + 1);
      const laminaNueva = MM.estado.registrarProblema(inst.tema, { ok: errores === 0 });
      if (op.alTerminar) op.alTerminar({ estrellas, errores, laminaNueva });
    }

    raiz.replaceChildren(indicador, visuales, h('div', { class: 'tarjeta' }, enunciado(inst.texto)), cuerpo);
    entender();
    return { destruir: limpiarActivo };
  }

  MM.problemaFlujo = { correr, habilidadDeOp };
})(globalThis.MM = globalThis.MM || {});
