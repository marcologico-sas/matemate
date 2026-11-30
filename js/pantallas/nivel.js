/* MateMate · pantallas/nivel.js
   Lección (#/nivel/:id): 4 ejercicios con el reproductor, mini-resultado entre ejercicios y
   fin de nivel con estrellas y láminas. Reto (#/reto/:unidad): 3 ejercicios del último nivel;
   si salen sin errores, la unidad y las anteriores quedan saltadas. Reglas de modo: plan/04 §5. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const MOTORES_VERTICALES = ['suma', 'resta', 'multiplicacion', 'division'];
  const HABILIDAD_CADENA = {
    sumaFracciones: 'fracciones', simplificar: 'fracciones', compararFracciones: 'fracciones',
    multiplicarFracciones: 'fracciones', fraccionEquivalente: 'fracciones', fraccionDeCantidad: 'fracciones',
    fraccionDeFigura: 'fracciones', fraccionADecimal: 'fracciones', potencia: 'potencias', promedio: 'promedio',
    directa: 'calculo'
  };

  // Habilidad para las estadísticas del tutor (plan/03 §6)
  function habilidadDe(gen) {
    if (MOTORES_VERTICALES.includes(gen.motor)) return gen.motor;
    if (HABILIDAD_CADENA[gen.tipo]) return HABILIDAD_CADENA[gen.tipo];
    return 'numeros';
  }

  // Reglas de modo por ejercicio (plan/04 §5): el 4.° es reto en verticales
  function decidirModo(k, resultados, nivel, vertical) {
    if (MM.estado.ajuste('modo') === 'detallado') return 'detallado';
    if (k === 3 && vertical) return 'reto';
    if (k === 0) return nivel.modoInicial || 'detallado';
    if (resultados[k - 1].errores >= 2) return 'detallado';
    return 'rapido';
  }

  function buscarNivel(id) {
    for (const u of MM.CURRICULO) {
      const n = u.niveles.find(x => x.id === id);
      if (n) return { unidad: u, nivel: n };
    }
    return null;
  }

  // Siguiente nivel de la ruta: el siguiente de la unidad o el primero de la unidad siguiente
  function siguienteNivel(unidad, nivel) {
    const k = unidad.niveles.indexOf(nivel);
    if (k < unidad.niveles.length - 1) return `#/nivel/${unidad.niveles[k + 1].id}`;
    const ku = MM.CURRICULO.indexOf(unidad);
    const siguiente = MM.CURRICULO[ku + 1];
    return siguiente ? `#/unidad/${siguiente.id}` : '#/aprender';
  }

  let activo = null;

  function cabecera(titulo, volver) {
    return h('div', { class: 'barra-superior' },
      h('a', { class: 'boton fantasma', href: volver }, '← Volver'),
      h('div', { class: 'titulo' }, titulo),
      h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠'));
  }

  // Ejecuta una serie de ejercicios. cfg: { titulo, volver, ejercicios, cortarConError, registrar, ejercicio(k, resultados), alFinal(resultados, zona) }
  function serie(raiz, cfg) {
    const resultados = [];
    const zona = h('div', { class: 'columna' });
    raiz.replaceChildren(cabecera(cfg.titulo, cfg.volver), zona);

    function ejercicio(k) {
      if (activo) activo.destruir();
      const { ej, modo, contador, habilidad, lugares } = cfg.ejercicio(k, resultados);
      zona.replaceChildren();
      const rep = MM.reproductor.crear(zona, ej, {
        modo, lugares, contador, habilidad,
        alSalir: () => MM.router.ir(cfg.volver),
        alTerminar: res => {
          resultados.push(res);
          if (cfg.registrar) MM.estado.registrarEjercicio(cfg.registrar, res);
          const ultimo = k === cfg.ejercicios - 1 || (cfg.cortarConError && res.errores > 0);
          zona.append(h('div', { class: 'tarjeta columna centro', role: 'status' },
            MM.recompensas.estrellas(res.estrellas, 3),
            h('button', { class: 'boton primario grande', type: 'button', onclick: () => ultimo ? cfg.alFinal(resultados, zona) : ejercicio(k + 1) },
              ultimo ? 'Ver el resultado' : 'Siguiente ▶')));
        }
      });
      activo = rep;
    }
    ejercicio(0);
  }

  // Lección normal (4 ejercicios)
  function lección(params, raiz) {
    const hallado = buscarNivel(params.id);
    if (!hallado) { raiz.append(h('p', null, 'No encuentro ese nivel.')); return; }
    const { unidad, nivel } = hallado;
    const vertical = nivel.gen.motor !== 'cadena';
    serie(raiz, {
      titulo: nivel.titulo, volver: `#/unidad/${unidad.id}`, ejercicios: 4, registrar: nivel.id,
      ejercicio: (k, resultados) => ({
        ej: MM.generar(nivel.gen),
        modo: decidirModo(k, resultados, nivel, vertical),
        contador: `${k + 1} de 4`,
        habilidad: habilidadDe(nivel.gen),
        lugares: !!(nivel.lugares && MM.estado.ajuste('lugares'))
      }),
      alFinal(resultados, zona) {
        const estrellas = Math.max(1, Math.round(resultados.reduce((s, r) => s + r.estrellas, 0) / resultados.length));
        const { laminasNuevas, unidadCompletada } = MM.estado.completarNivel(nivel.id, estrellas);
        MM.recompensas.lluvia();
        zona.replaceChildren(h('div', { class: 'tarjeta columna centro fin-nivel' },
          h('h2', null, '¡Nivel completado!'),
          MM.recompensas.estrellas(estrellas, 3),
          laminasNuevas.length ? h('p', null, '¡Nueva lámina!') : null,
          h('div', { class: 'fila', style: 'justify-content:center' }, laminasNuevas.map(MM.recompensas.lamina)),
          unidadCompletada ? h('p', { class: 'etiqueta' }, `¡Unidad completada! ${unidad.icono}`) : null,
          MM.recompensas.datoDino(),
          h('a', { class: 'boton primario grande', href: siguienteNivel(unidad, nivel) }, '▶ Siguiente'),
          h('div', { class: 'fila cuadricula-botones' },
            h('button', { class: 'boton secundario', type: 'button', onclick: () => MM.router.ir(`#/nivel/${nivel.id}`) }, '↻ Repetir'),
            h('a', { class: 'boton secundario', href: '#/aprender' }, '🗺️ Mapa'))));
      }
    });
  }

  // Reto para saltar: 3 ejercicios del último nivel; un error lo detiene
  function reto(params, raiz) {
    const unidad = MM.CURRICULO.find(x => x.id === params.id);
    if (!unidad) { raiz.append(h('p', null, 'No encuentro esa unidad.')); return; }
    const nivel = unidad.niveles[unidad.niveles.length - 1];
    const vertical = nivel.gen.motor !== 'cadena';
    serie(raiz, {
      titulo: `🔑 Reto · ${unidad.titulo}`, volver: '#/aprender', ejercicios: 3, cortarConError: true,
      ejercicio: (k) => ({
        ej: MM.generar(nivel.gen),
        modo: vertical ? 'reto' : 'rapido',
        contador: `${k + 1} de 3`,
        habilidad: habilidadDe(nivel.gen),
        lugares: !!nivel.lugares
      }),
      alFinal(resultados, zona) {
        const saltada = resultados.every(r => r.errores === 0);
        if (!saltada) {
          zona.replaceChildren(h('div', { class: 'tarjeta columna centro' },
            h('p', null, 'Todavía no. ¡Sigue la ruta y llegarás pronto!'),
            h('a', { class: 'boton primario grande', href: '#/aprender' }, '🗺️ Volver al mapa')));
          return;
        }
        MM.estado.saltarHasta(unidad.id);
        MM.recompensas.lluvia();
        zona.replaceChildren(h('div', { class: 'tarjeta columna centro' },
          h('h2', null, '¡Lo lograste! 🎉'),
          h('p', null, `Desbloqueaste hasta ${unidad.icono} ${unidad.titulo}.`),
          h('a', { class: 'boton primario grande', href: '#/aprender' }, '🗺️ Ver el mapa')));
      }
    });
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.nivel = {
    mostrar(params, raiz) { lección(params, raiz); },
    salir() { if (activo) { activo.destruir(); activo = null; } }
  };
  MM.pantallas.reto = {
    mostrar(params, raiz) { reto(params, raiz); },
    salir() { if (activo) { activo.destruir(); activo = null; } }
  };
})(globalThis.MM = globalThis.MM || {});
