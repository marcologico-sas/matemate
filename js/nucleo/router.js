/* MateMate · nucleo/router.js
   Rutas con hash (#/unidad/u04). Al cambiar de ruta: sale de la pantalla anterior, calla la
   voz, vacía #app, sube el scroll y muestra la nueva. Sin perfil → #/bienvenida.
   Un patrón puede terminar en ':resto*' para capturar varios segmentos (la demo).
   Modo memoria: si la página se abrió pegada como data: (versión sin conexión), el navegador
   no deja cambiar el hash; entonces la ruta se guarda en una variable y los enlaces "#/…"
   se atrapan al hacer clic. */
(function (MM) {
  'use strict';
  const rutas = [];
  let actual = null;
  const enMemoria = /^(data|blob|about):$/.test(location.protocol);
  let rutaMemoria = '#/';
  const hashActual = () => (enMemoria ? rutaMemoria : location.hash) || '#/';

  function registrar(patron, pantalla) {
    const partes = patron.replace(/^#\/?/, '').split('/').filter(Boolean);
    rutas.push({ patron, partes, pantalla });
  }

  // Devuelve { ruta, params } con params.query (URLSearchParams de lo que va tras '?')
  function casar(hash) {
    const [ruta, consulta] = hash.split('?');
    const query = new URLSearchParams(consulta || '');
    const segs = ruta.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    for (const r of rutas) {
      const params = {};
      let ok = true;
      for (let i = 0; i < r.partes.length; i++) {
        const p = r.partes[i];
        if (p.startsWith(':') && p.endsWith('*')) {
          params[p.slice(1, -1)] = segs.slice(i);
          params.query = query;
          return { ruta: r, params };
        }
        if (p.startsWith(':')) {
          if (segs[i] === undefined) { ok = false; break; }
          params[p.slice(1)] = segs[i];
        } else if (segs[i] !== p) { ok = false; break; }
      }
      if (ok && segs.length === r.partes.length) { params.query = query; return { ruta: r, params }; }
    }
    return null;
  }

  function ir(ruta) {
    if (enMemoria) { rutaMemoria = ruta || '#/'; mostrar(); return; }
    if (location.hash === ruta) { mostrar(); return; }
    location.hash = ruta;
  }

  function mostrar() {
    const app = document.getElementById('app');
    const hash = hashActual();
    if (!MM.estado.get().perfil && hash !== '#/bienvenida') {
      if (enMemoria) { ir('#/bienvenida'); return; }
      location.replace('#/bienvenida');
      return;
    }
    const encontrado = casar(hash);
    if (actual && actual.pantalla && actual.pantalla.salir) {
      try { actual.pantalla.salir(); } catch (e) { console.error(e); }
    }
    MM.voz.callar();
    app.textContent = '';
    window.scrollTo(0, 0);
    if (!encontrado) {
      actual = { pantalla: MM.pantallas.inicio };
      MM.pantallas.inicio.mostrar({}, app);
      return;
    }
    actual = { pantalla: encontrado.ruta.pantalla };
    try {
      encontrado.ruta.pantalla.mostrar(encontrado.params, app);
    } catch (e) {
      console.error(e);
      app.textContent = 'Algo no salió bien. Vuelve al inicio con el botón 🏠.';
    }
  }

  function iniciar() {
    if (enMemoria) {
      // Los enlaces "#/…" no navegan: se atrapan y se muestran con la ruta en memoria
      document.addEventListener('click', e => {
        const a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a) return;
        e.preventDefault();
        ir(a.getAttribute('href'));
      });
    } else {
      window.addEventListener('hashchange', mostrar);
    }
    mostrar();
  }

  MM.router = { registrar, ir, iniciar, casar, actual: hashActual };
})(globalThis.MM = globalThis.MM || {});
