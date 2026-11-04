/* MateMate · nucleo/estado.js
   Progreso y ajustes del niño. Es el ÚNICO archivo que toca localStorage (clave matemate.v1).
   Si el navegador no guarda (modo privado, datos bloqueados), todo queda en memoria y
   MM.estado.sinGuardar = true para que la app avise con una franja.
   Forma del estado y reglas de desbloqueo: plan/03 §6 y plan/01 §5. */
(function (MM) {
  'use strict';
  const CLAVE = 'matemate.v1';
  let estado = null;
  let sinGuardar = false;

  const hoy = () => new Date().toISOString().slice(0, 10);

  function vacio() {
    return {
      version: 1,
      perfil: null,
      ajustes: { voz: true, vozAuto: false, vozLenta: false, modo: 'auto', letraGrande: false, lugares: true, abrirTodo: false },
      niveles: {},          // id nivel → { estrellas, hechos, ultimaVez }
      unidades: {},         // id unidad → 'completada' | 'saltada'
      tarjetasVistas: {},   // id unidad → true
      habilidades: {},      // habilidad → { ok, mal }
      errores: {},          // clase de paso → veces fallada
      laminas: [],          // números de lámina ganados
      doradas: [],
      problemas: { total: 0, porTema: {} },
      historial: []         // máximo 300 registros
    };
  }

  function cargar() {
    try {
      const texto = localStorage.getItem(CLAVE);
      if (!texto) return vacio();
      const datos = JSON.parse(texto);
      if (datos && datos.version === 1) return Object.assign(vacio(), datos);
      return vacio();
    } catch (e) {
      sinGuardar = true;
      return vacio();
    }
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch (e) {
      sinGuardar = true;
    }
  }

  function registrarHistorial(registro) {
    estado.historial.push(Object.assign({ f: new Date().toISOString().slice(0, 16) }, registro));
    if (estado.historial.length > 300) estado.historial.splice(0, estado.historial.length - 300);
  }

  // Unidades en orden de la ruta
  const orden = () => MM.CURRICULO.map(u => u.id);
  const unidadDe = id => MM.CURRICULO.find(u => u.id === id) || null;
  const unidadDeNivel = nivelId => MM.CURRICULO.find(u => u.niveles.some(n => n.id === nivelId)) || null;

  function get() { return estado; }

  function crearPerfil({ nombre, avatar, inicio }) {
    estado.perfil = { nombre, avatar, creado: hoy() };
    if (inicio === 'basico') {
      MM.CURRICULO.filter(u => u.bloque === 'calentamiento').forEach(u => { estado.unidades[u.id] = 'saltada'; });
    }
    guardar();
  }

  function cambiarPerfil({ nombre, avatar }) {
    estado.perfil = Object.assign({}, estado.perfil, { nombre, avatar });
    guardar();
  }

  function ajuste(clave) { return estado.ajustes[clave]; }

  function cambiarAjuste(clave, valor) {
    estado.ajustes[clave] = valor;
    guardar();
  }

  // 'completada' | 'saltada' | 'disponible' | 'bloqueada' (plan/01 §5)
  function estadoUnidad(id) {
    if (estado.unidades[id]) return estado.unidades[id];
    if (estado.ajustes.abrirTodo) return 'disponible';
    const primera = orden().find(uid => !estado.unidades[uid]);
    return id === primera ? 'disponible' : 'bloqueada';
  }

  function estadoNivel(id) { return estado.niveles[id] || null; }

  // r = resumen del reproductor (plan/04 §6): { fallos: [{ clase, habilidad }], ayudas, pasos }
  function registrarEjercicio(nivelId, r) {
    const n = estado.niveles[nivelId] || (estado.niveles[nivelId] = { estrellas: 0, hechos: 0, ultimaVez: null });
    n.hechos += 1;
    n.ultimaVez = hoy();
    (r.fallos || []).forEach(f => { estado.errores[f.clase] = (estado.errores[f.clase] || 0) + 1; });
    guardar();
  }

  function registrarPaso(habilidad, acerto) {
    const h = estado.habilidades[habilidad] || (estado.habilidades[habilidad] = { ok: 0, mal: 0 });
    if (acerto) h.ok += 1; else h.mal += 1;
    guardar();
  }

  // Lámina nueva: al azar entre las que faltan; con las 40 ganadas, empieza las doradas
  function darLamina() {
    const total = MM.DATOS.LAMINAS.length;
    const faltan = MM.DATOS.LAMINAS.map(l => l.n).filter(n => !estado.laminas.includes(n));
    if (faltan.length) {
      const n = MM.util.elegir(faltan);
      estado.laminas.push(n);
      guardar();
      return MM.DATOS.LAMINAS[n - 1];
    }
    const doradaN = (estado.doradas.length % total) + 1;
    estado.doradas.push(doradaN);
    guardar();
    return Object.assign({ dorada: true }, MM.DATOS.LAMINAS[doradaN - 1]);
  }

  // Guarda max(estrellas previas, estrellas). Primera vez con ≥ 1 estrella → 1 lámina.
  // Si con eso se completa la unidad → 2 láminas más.
  function completarNivel(nivelId, estrellas) {
    const laminasNuevas = [];
    const previo = estado.niveles[nivelId] || { estrellas: 0, hechos: 0, ultimaVez: null };
    const primeraVez = previo.estrellas === 0 && estrellas >= 1;
    previo.estrellas = Math.max(previo.estrellas, estrellas);
    estado.niveles[nivelId] = previo;
    if (primeraVez) laminasNuevas.push(darLamina());

    const unidad = unidadDeNivel(nivelId);
    let unidadCompletada = false;
    if (unidad && !estado.unidades[unidad.id] && unidad.niveles.every(n => (estado.niveles[n.id] || {}).estrellas >= 1)) {
      estado.unidades[unidad.id] = 'completada';
      unidadCompletada = true;
      laminasNuevas.push(darLamina(), darLamina());
    }
    registrarHistorial({ tipo: 'nivel', id: nivelId, estrellas });
    guardar();
    return { laminasNuevas, unidadCompletada };
  }

  // Marca la unidad y todas las anteriores (sin completar) como saltadas
  function saltarHasta(unidadId) {
    for (const uid of orden()) {
      if (!estado.unidades[uid]) estado.unidades[uid] = 'saltada';
      if (uid === unidadId) break;
    }
    guardar();
  }

  // Primer nivel sin estrellas de la primera unidad disponible
  function siguienteRecomendado() {
    for (const u of MM.CURRICULO) {
      const est = estadoUnidad(u.id);
      if (est === 'completada' || est === 'saltada') continue;
      if (est !== 'disponible') return null;
      const nivel = u.niveles.find(n => !(estado.niveles[n.id] && estado.niveles[n.id].estrellas));
      return nivel ? { unidad: u, nivel } : null;
    }
    return null;
  }

  function registrarProblema(tema, r) {
    estado.problemas.total += 1;
    estado.problemas.porTema[tema] = (estado.problemas.porTema[tema] || 0) + 1;
    registrarHistorial({ tipo: 'problema', tema, ok: !!(r && r.ok) });
    guardar();
    if (estado.problemas.total % 5 === 0) return darLamina();
    return null;
  }

  function marcarTarjetasVistas(unidadId) {
    estado.tarjetasVistas[unidadId] = true;
    guardar();
  }

  // Anota una actividad libre (p. ej. Mi cuaderno) en el historial
  function registrarActividad(registro) {
    registrarHistorial(registro);
    guardar();
  }

  function exportar() {
    return JSON.stringify(estado, null, 2);
  }

  // Devuelve true si el texto era un respaldo válido
  function importar(texto) {
    try {
      const datos = JSON.parse(texto);
      if (!datos || datos.version !== 1) return false;
      estado = Object.assign(vacio(), datos);
      guardar();
      return true;
    } catch (e) {
      return false;
    }
  }

  function borrarTodo() {
    estado = vacio();
    guardar();
  }

  estado = cargar();

  MM.estado = {
    get, crearPerfil, cambiarPerfil, ajuste, cambiarAjuste, estadoUnidad, estadoNivel, unidadDe,
    registrarEjercicio, registrarPaso, darLamina, completarNivel, saltarHasta,
    siguienteRecomendado, registrarProblema, registrarActividad, marcarTarjetasVistas, exportar, importar, borrarTodo,
    get sinGuardar() { return sinGuardar; }
  };
})(globalThis.MM = globalThis.MM || {});
