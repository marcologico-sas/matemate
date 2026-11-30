/* MateMate · ui/reproductor.js
   Corre los pasos de un ejercicio "como en el cuaderno, un paso a la vez" (plan/04 §3).
   MM.reproductor.crear(raiz, ejercicio, opciones) → { elemento, destruir() }.
   Modos: 'detallado' (todas las mini-operaciones), 'rapido' (se saltan los pasos omitibles),
   'reto' (verticales sin ayuda: un error vuelve al modo detallado).
   Las cadenas (fracciones, potencias…) se resuelven en F3; aquí solo las verticales. */
(function (MM) {
  'use strict';
  const { h, textoRico, limpiar } = MM.dom;
  const PATRON_CUENTA = /^[\d\s+−×÷?=\[\]\/^,]+$/;
  const esperaComa = p => !!(p && p.esperado !== undefined && String(p.esperado).includes(','));

  function crear(raiz, ejercicio, opciones) {
    const o = Object.assign({ modo: 'detallado', lugares: true, permitirCambioModo: true, habilidad: 'general', registrar: true }, opciones || {});
    const original = ejercicio;
    const vertical = ejercicio.tipo === 'vertical';
    const eraReto = o.modo === 'reto' && vertical;
    let modo = o.modo === 'reto' && !vertical ? 'rapido' : o.modo;
    let ej, g, pasos, i, p, intento, entrada, celdaBuf, errores, ayudas, fallos, mostrados, retoFallado, reveladas, marcaOk, marcaError, aciertosCelda, timer, terminado;

    // ---------- Elementos fijos ----------
    const barra = h('span', { style: 'width:0%' });
    const titulo = h('div', { class: 'titulo', html: textoRico(o.titulo || ejercicio.enunciado || '') });
    const contador = h('div', { class: 'rep-contador' }, o.contador || '');
    const btnSalir = h('button', { class: 'boton fantasma', type: 'button', onclick: pedirSalir }, '← Salir');
    const trabajo = h('div', { class: 'rep-trabajo' });
    const pizarra = h('div', { class: 'pizarra', 'aria-label': 'Pizarra' });
    const burbuja = h('div', { class: 'rep-burbuja', 'aria-live': 'polite' });
    const zonaMini = h('div', { class: 'rep-mini' });
    const zonaOpciones = h('div', { class: 'rep-opciones' });
    const zonaInfo = h('div', { class: 'rep-botones' });
    const zonaPista = h('div', { class: 'rep-pista' });
    const btnModo = h('button', { class: 'boton secundario', type: 'button', onclick: alternarModo }, modo === 'rapido' ? '🐢 Paso a paso' : '🐇 Rápido');
    const btnPista = h('button', { class: 'boton secundario', type: 'button', onclick: mostrarPista }, '💡 Pista');
    const teclado = MM.teclado.crear({ onTecla: tecla, permitirComa: false });
    const elemento = h('section', { class: 'reproductor' + (vertical ? ' dos-columnas' : ''), 'aria-label': 'Ejercicio paso a paso' },
      h('div', { class: 'rep-cabecera' }, btnSalir, titulo, h('div', { class: 'rep-progreso', style: 'flex:1;max-width:140px' }, barra)),
      contador,
      trabajo,
      h('div', { class: 'rep-asistente' }, h('div', { class: 'fila', style: 'gap:8px' }, h('span', { 'aria-hidden': 'true', class: 'guia-rex' }, '🦖')), burbuja, zonaMini, zonaOpciones, zonaInfo, zonaPista),
      h('div', { class: 'rep-controles' }, teclado.elemento, h('div', { class: 'rep-botones' }, btnPista, o.permitirCambioModo && !eraReto ? btnModo : null)));
    raiz.append(elemento);

    // ---------- Inicio y reinicio ----------
    function empezar(conModo, base) {
      modo = conModo;
      ej = base || ((modo === 'reto' && vertical) ? MM.motor.reto(original) : original);
      g = vertical ? MM.cuadricula.clonar(ej.cuadricula) : null;
      pasos = ej.pasos || [];
      i = 0; intento = 1; entrada = ''; celdaBuf = []; reveladas = []; marcaOk = []; marcaError = []; terminado = false;
      siguiente();
    }

    function reiniciarEnDetallado() {
      retoFallado = true;
      modo = 'detallado';
      empezar('detallado', original);
    }

    // ---------- Flujo ----------
    const debeOmitir = paso => modo === 'rapido' && paso.omitible === true;

    function aplicarEfectos(lista) {
      if (!g) return;
      (lista || []).forEach(e => MM.cuadricula.aplicarEfecto(g, e));
    }

    function siguiente() {
      clearTimeout(timer);
      while (i < pasos.length && debeOmitir(pasos[i])) {
        aplicarEfectos(pasos[i].alIniciar);
        aplicarEfectos(pasos[i].efectos);
        i++;
      }
      if (i >= pasos.length) { terminar(); return; }
      p = pasos[i];
      intento = 1; entrada = ''; celdaBuf = []; reveladas = []; marcaOk = []; marcaError = [];
      mostrados += 1;
      aplicarEfectos(p.alIniciar);
      pintarPaso();
    }

    function pintarPaso() {
      const texto = (modo === 'rapido' && p.textoRapido) ? p.textoRapido : p.texto;
      pintarBurbuja(texto, false);
      zonaOpciones.replaceChildren();
      zonaInfo.replaceChildren();
      zonaPista.replaceChildren();
      teclado.elemento.classList.toggle('oculto', p.tipo === 'opcion' || p.tipo === 'info');
      teclado.permitirComa(p.tipo === 'mini' && esperaComa(p));
      if (p.tipo === 'opcion') {
        zonaOpciones.replaceChildren(...p.opciones.map((t, k) => h('button', {
          class: 'boton secundario', type: 'button', onclick: () => comprobar(t)
        }, t)));
      }
      if (p.tipo === 'info') {
        zonaInfo.append(h('button', { class: 'boton primario', type: 'button', onclick: () => acierto() }, 'Entendido 👍'));
      }
      pintarMini(); pintarGrid(); progreso();
      if (MM.estado.ajuste('vozAuto')) MM.voz.decir(texto);
    }

    // ---------- Pintado ----------
    function pintarBurbuja(texto, esAyuda) {
      burbuja.className = 'rep-burbuja' + (esAyuda ? ' ayuda' : '');
      limpiar(burbuja).append(h('p', { html: textoRico(texto) }));
      if (esAyuda && MM.estado.ajuste('vozAuto')) MM.voz.decir(texto);
    }

    function pintarMini() {
      limpiar(zonaMini);
      if (!p || p.tipo !== 'mini') return;
      const revelada = reveladas.length > 0;
      const caja = h('span', { class: 'rep-cajita' + (revelada ? ' revelada' : ''), 'aria-label': 'Tu respuesta' }, entrada || ' ');
      const expr = p.expresion || '';
      if (expr.includes('?')) {
        const trozos = expr.split('?');
        zonaMini.append(...trozos.flatMap((t, k) => k < trozos.length - 1 ? [h('span', { html: textoRico(t) }), caja] : [h('span', { html: textoRico(t) })]));
      } else if (expr) {
        zonaMini.append(h('span', { html: textoRico(expr) }), PATRON_CUENTA.test(expr) ? ' = ' : ': ', caja);
      } else {
        zonaMini.append(caja);
      }
    }

    function pintarCadena() {
      const vis = (p && p.visual) || ej.visual;
      trabajo.replaceChildren(h('div', { class: 'enunciado', html: textoRico(ej.enunciado || '') }), vis ? MM.visual.render(vis) : null, pizarra);
    }

    function pintarGrid() {
      if (!g) { pintarCadena(); return; }
      const marcas = {
        activas: [],
        resaltadas: (p && p.resaltar) || [],
        reveladas,
        ok: marcaOk,
        error: marcaError
      };
      if (p && p.tipo === 'celda' && p.celdas[celdaBuf.length] !== undefined) marcas.activas = [p.celdas[celdaBuf.length]];
      const nueva = MM.cuadriculaVista.dibujar(g, { lugares: o.lugares && ej.cuadricula && !!ej.cuadricula.lugar, marcas, celda: tamanoCelda() });
      trabajo.replaceChildren(nueva);
    }

    function tamanoCelda() {
      const grande = document.documentElement.classList.contains('letra-grande') ? 64 : 56;
      return Math.max(30, Math.min(Math.floor((trabajo.clientWidth - 40) / (g ? g.columnas : 1)), grande));
    }

    function progreso() {
      barra.style.width = (pasos.length ? Math.round((Math.min(i, pasos.length) / pasos.length) * 100) : 0) + '%';
    }

    // ---------- Entrada ----------
    function tecla(t) {
      if (terminado || !p) return;
      if (p.tipo === 'opcion' || p.tipo === 'info') {
        if (p.tipo === 'opcion' && /^[1-9]$/.test(t) && Number(t) <= p.opciones.length) comprobar(p.opciones[Number(t) - 1]);
        return;
      }
      if (p.tipo === 'mini') {
        if (t === 'borrar') entrada = entrada.slice(0, -1);
        else if (t === 'ok') { if (entrada) comprobar(entrada); return; }
        else if (t === ',' ) { if (esperaComa(p) && !entrada.includes(',') && entrada) entrada += t; }
        else if (/^\d$/.test(t) && entrada.length < String(p.esperado).length + 3) entrada += t;
        pintarMini();
        return;
      }
      if (p.tipo === 'celda' && g) {
        if (t === 'borrar') {
          if (!celdaBuf.length) return;
          celdaBuf.pop();
          g.celdas[p.celdas[celdaBuf.length]].valor = '';
          pintarGrid();
          return;
        }
        if (t === 'ok') { if (celdaBuf.length === p.celdas.length) comprobar(celdaBuf.join('')); return; }
        if (/^\d$/.test(t) && celdaBuf.length < p.celdas.length) {
          g.celdas[p.celdas[celdaBuf.length]].valor = t;
          celdaBuf.push(t);
          pintarGrid();
          if (celdaBuf.length === p.celdas.length) comprobar(celdaBuf.join(''));
        }
      }
    }

    function comprobar(respuesta) {
      if (terminado || !p) return;
      if (MM.diagnostico.esCorrecta(p, respuesta)) acierto();
      else fallo(respuesta);
    }

    function acierto() {
      const paso = p;
      if (paso.tipo !== 'info') {
        if (intento === 1 && o.registrar) MM.estado.registrarPaso(o.habilidad, true);
      }
      marcaOk = paso.tipo === 'celda' ? paso.celdas.slice() : [];
      if (paso.linea) pizarra.append(h('div', { class: 'renglon', html: textoRico(paso.linea) }));
      aplicarEfectos(paso.efectos);
      if (paso.tipo === 'celda') {
        aciertosCelda += 1;
        if (aciertosCelda % 3 === 0) pintarBurbuja(MM.diagnostico.felicitar(), false);
      }
      pintarGrid();
      i += 1;
      clearTimeout(timer);
      timer = setTimeout(siguiente, 450);
    }

    function fallo(respuesta) {
      if (ej.esReto) {
        errores += 1;
        pintarBurbuja('No es ese. ¡Hagámosla juntos, paso a paso!', true);
        timer = setTimeout(reiniciarEnDetallado, 900);
        return;
      }
      errores += 1;
      if (intento === 1) {
        fallos.push({ clase: p.ayuda && p.ayuda.clase, habilidad: o.habilidad });
        if (o.registrar) MM.estado.registrarPaso(o.habilidad, false);
      }
      const d = MM.diagnostico.diagnosticar(p, respuesta, intento);
      pintarBurbuja(d.texto, true);
      zonaPista.replaceChildren();
      if (d.pista) zonaPista.append(MM.visual.render(d.pista));
      if (d.revelar) {
        ayudas += 1;
        revelar();
      } else {
        intento += 1;
        limpiarIntento();
      }
    }

    function limpiarIntento() {
      if (p.tipo === 'mini') { entrada = ''; pintarMini(); return; }
      if (p.tipo === 'celda') {
        p.celdas.forEach(id => { if (g.celdas[id]) g.celdas[id].valor = ''; });
        marcaError = p.celdas.slice();
        celdaBuf = [];
        pintarGrid();
        timer = setTimeout(() => { marcaError = []; pintarGrid(); }, 300);
      }
    }

    function revelar() {
      const respuesta = String(p.esperado);
      if (p.tipo === 'celda') {
        p.celdas.forEach((id, k) => { if (g.celdas[id]) g.celdas[id].valor = respuesta[k] || ''; });
        reveladas = p.celdas.slice();
        celdaBuf = respuesta.split('');
        pintarGrid();
      } else if (p.tipo === 'mini') {
        entrada = respuesta;
        reveladas = ['mini'];
        pintarMini();
      } else if (p.tipo === 'opcion') {
        zonaOpciones.querySelectorAll('button').forEach(b => { if (b.textContent === respuesta) b.classList.add('revelada'); });
        reveladas = ['opcion'];
      }
      zonaInfo.replaceChildren(h('button', {
        class: 'boton primario', type: 'button', onclick: () => {
          aplicarEfectos(p.efectos);
          i += 1;
          siguiente();
        }
      }, 'Seguir'));
    }

    function mostrarPista() {
      if (terminado || !p) return;
      const apoyo = p.apoyo || MM.diagnostico.pistaPara(p.expresion || (p.ayuda && p.ayuda.expr));
      zonaPista.replaceChildren();
      if (apoyo) zonaPista.append(MM.visual.render(apoyo));
      else pintarBurbuja('Mira las casillas resaltadas: ahí está todo lo que necesitas.', true);
    }

    function alternarModo() {
      const nuevo = modo === 'detallado' ? 'rapido' : 'detallado';
      modo = nuevo;
      btnModo.textContent = modo === 'detallado' ? '🐇 Rápido' : '🐢 Paso a paso';
      if (p && debeOmitir(p) && i < pasos.length) {
        aplicarEfectos(p.efectos);
        i += 1;
        siguiente();
      } else if (p) {
        pintarPaso();
      }
    }

    // ---------- Final ----------
    function terminar() {
      terminado = true;
      clearTimeout(timer);
      let estrellas = errores === 0 ? 3 : (ayudas === 0 && errores <= 2 ? 2 : 1);
      if (retoFallado) estrellas = Math.min(estrellas, 2);
      p = null;
      teclado.elemento.classList.add('oculto');
      zonaOpciones.replaceChildren();
      zonaInfo.replaceChildren(); zonaPista.replaceChildren(); zonaMini.replaceChildren();
      if (g && ej.filaResultado !== undefined) {
        const resaltadas = Object.values(g.celdas).filter(c => c.fila === ej.filaResultado).map(c => c.id);
        reveladas = [];
        marcaOk = resaltadas;
        pintarGrid();
      }
      const res = ej.resultado;
      const frase = typeof res === 'object'
        ? `El cociente es ${res.cociente}${res.residuo && res.residuo !== '0' ? ' y sobra ' + res.residuo : ''}.`
        : `El resultado es ${res}.`;
      pintarBurbuja('¡Terminaste! ' + frase, false);
      barra.style.width = '100%';
      if (o.alTerminar) o.alTerminar({
        estrellas, errores, ayudas, pasos: mostrados, fallos,
        aprobadoReto: eraReto ? !retoFallado : undefined
      });
    }

    function pedirSalir() {
      if (terminado || !i) { if (o.alSalir) o.alSalir(); return; }
      MM.dom.dialogo({
        titulo: '¿Salir?',
        texto: 'Este ejercicio no se guardará (tus estrellas sí).',
        botones: [
          { texto: 'Seguir aquí', principal: true },
          { texto: 'Salir', accion: () => o.alSalir && o.alSalir() }
        ]
      });
    }

    // ---------- Arranque ----------
    errores = 0; ayudas = 0; fallos = []; mostrados = 0; retoFallado = false; aciertosCelda = 0;
    const onResize = () => { if (g && !terminado) pintarGrid(); };
    window.addEventListener('resize', onResize);
    empezar(modo);

    return {
      elemento,
      destruir() {
        clearTimeout(timer);
        teclado.destruir();
        window.removeEventListener('resize', onResize);
      }
    };
  }

  MM.reproductor = { crear };
})(globalThis.MM = globalThis.MM || {});
