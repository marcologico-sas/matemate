/* MateMate · pantallas/ajustes.js
   Ajustes: voz, lectura automática, voz lenta, paso a paso, letra grande, colores de los lugares,
   modo tutor (con confirmación), nombre y avatar, y tus datos (exportar, importar, borrar).
   Todo se guarda con MM.estado; los diálogos son propios (nunca alert/confirm). */
(function (MM) {
  'use strict';
  const { h, dialogo } = MM.dom;
  const AVATARES = ['🦖', '🦕', '🐊', '🦎', '🐢', '🐉', '🥚', '🦴'];

  // Interruptor que guarda un ajuste booleano y vuelve a pintar la pantalla
  function interruptor(texto, on, alCambiar) {
    return h('div', { class: 'fila ajuste-fila' },
      h('span', null, texto),
      h('button', {
        class: 'boton ' + (on ? 'primario' : 'secundario'), type: 'button', 'aria-pressed': on ? 'true' : 'false',
        onclick: alCambiar
      }, on ? 'Sí' : 'No'));
  }

  function seccion(titulo, hijos) {
    return h('section', { class: 'tarjeta columna' }, h('h2', null, titulo), hijos);
  }

  function exportar() {
    const { perfil } = MM.estado.get();
    const nombre = (perfil && perfil.nombre ? perfil.nombre : 'niño').replace(/\s+/g, '-');
    const fecha = new Date().toISOString().slice(0, 10);
    const url = URL.createObjectURL(new Blob([MM.estado.exportar()], { type: 'application/json' }));
    const enlace = h('a', { href: url, download: `matemate-${nombre}-${fecha}.json`, class: 'oculto' });
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.ajustes = {
    mostrar(params, raiz) {
      const e = MM.estado.get();
      const perfil = e.perfil || { nombre: '', avatar: AVATARES[0] };
      let avatar = perfil.avatar;
      const nombre = h('input', { type: 'text', maxlength: '20', value: perfil.nombre, 'aria-label': 'Tu nombre' });

      function pintar() {
        const ajustes = MM.estado.get().ajustes;
        raiz.replaceChildren(h('section', { class: 'columna' },
          h('div', { class: 'barra-superior' },
            h('a', { class: 'boton fantasma', href: '#/' }, '← Volver'),
            h('div', { class: 'titulo' }, '⚙️ Ajustes'),
            h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
          seccion('🔊 Voz', [
            interruptor('Voz', ajustes.voz, () => { MM.estado.cambiarAjuste('voz', !ajustes.voz); pintar(); }),
            interruptor('Leer cada paso en voz alta', ajustes.vozAuto, () => { MM.estado.cambiarAjuste('vozAuto', !ajustes.vozAuto); pintar(); }),
            interruptor('Voz lenta', ajustes.vozLenta, () => { MM.estado.cambiarAjuste('vozLenta', !ajustes.vozLenta); pintar(); }),
            h('button', { class: 'boton secundario grande', type: 'button', onclick: () => MM.voz.decir(`¡Hola, ${MM.estado.get().perfil.nombre}! Vamos a aprender juntos.`) }, '🔊 Probar la voz')]),
          seccion('🧮 Aprender', [
            interruptor('Siempre paso a paso', ajustes.modo === 'detallado', () => {
              MM.estado.cambiarAjuste('modo', ajustes.modo === 'detallado' ? 'auto' : 'detallado'); pintar();
            }),
            interruptor('Colores de los lugares (U, D, C…)', ajustes.lugares, () => { MM.estado.cambiarAjuste('lugares', !ajustes.lugares); pintar(); })]),
          seccion('🔠 Pantalla', [
            interruptor('Letra grande', ajustes.letraGrande, () => {
              MM.estado.cambiarAjuste('letraGrande', !ajustes.letraGrande);
              document.documentElement.classList.toggle('letra-grande', !ajustes.letraGrande);
              pintar();
            })]),
          seccion('🔓 Tutor', [
            interruptor('Abrir todas las unidades', ajustes.abrirTodo, () => {
              if (ajustes.abrirTodo) { MM.estado.cambiarAjuste('abrirTodo', false); pintar(); return; }
              dialogo({
                titulo: '¿Abrir todas las unidades?',
                texto: 'Es para el tutor o para probar. No marca nada como hecho.',
                botones: [
                  { texto: 'Cancelar' },
                  { texto: 'Sí, abrir', principal: true, accion: () => { MM.estado.cambiarAjuste('abrirTodo', true); pintar(); } }
                ]
              });
            }),
            h('a', { href: '#/progreso' }, '📈 Ver el progreso')]),
          seccion('🧒 Tu perfil', [
            h('label', null, 'Nombre', nombre),
            h('div', { class: 'fila', role: 'group', 'aria-label': 'Avatares' }, AVATARES.map(a => h('button', {
              class: 'boton ' + (a === avatar ? 'primario' : 'secundario') + ' avatar', type: 'button',
              'aria-pressed': a === avatar ? 'true' : 'false', 'aria-label': 'Avatar ' + a,
              onclick: () => { avatar = a; pintar(); }
            }, a))),
            h('button', { class: 'boton primario', type: 'button', onclick: () => {
              const limpio = nombre.value.trim();
              if (!limpio) { nombre.focus(); return; }
              MM.estado.cambiarPerfil({ nombre: limpio, avatar });
              MM.router.ir('#/');
            } }, 'Guardar')]),
          seccion('📲 Usar sin internet', sinInternet()),
          seccion('💾 Tus datos', [
            h('button', { class: 'boton secundario', type: 'button', onclick: exportar }, '⬇️ Exportar progreso'),
            h('label', { class: 'boton secundario', style: 'cursor:pointer' }, '⬆️ Importar progreso',
              h('input', { type: 'file', accept: '.json,application/json', class: 'oculto', onchange: importar })),
            h('button', { class: 'boton secundario', type: 'button', onclick: borrar, style: 'color:var(--error)' }, '🗑️ Borrar todo'),
            MM.estado.sinGuardar ? h('p', { class: 'aviso' }, 'Este navegador no está guardando el progreso.') : null])));
      }

      // Instalar como app (sin internet después de abrirla una vez) o descargar el archivo único
      function sinInternet() {
        const I = MM.instalar;
        if (!I || !I.enLinea) return [h('p', null, '✅ Esta es la versión sin conexión: funciona sin internet.')];
        const partes = [];
        if (I.instalada()) {
          partes.push(h('p', null, '✅ Ya estás usando MateMate instalada. Funciona sin internet.'));
        } else if (I.puedePedir()) {
          partes.push(h('button', { class: 'boton primario', type: 'button', onclick: () => I.pedir().then(pintar) }, '📲 Instalar MateMate en este equipo'));
        } else {
          partes.push(h('p', { class: 'etiqueta' }, 'Para instalarla: en Android, menú ⋮ de Chrome → «Instalar aplicación» o «Agregar a la pantalla principal». En iPhone, Safari → Compartir → «Agregar a inicio». Después abre sin internet.'));
        }
        partes.push(h('a', { class: 'boton secundario', href: 'matemate-offline.html', download: 'matemate-offline.html' }, '📥 Descargar archivo sin conexión'),
          h('p', { class: 'etiqueta' }, 'Es un solo archivo. Ábrelo con el navegador del celular desde la carpeta Descargas.'));
        return partes;
      }

      function importar(ev) {
        const archivo = ev.target.files && ev.target.files[0];
        if (!archivo) return;
        const lector = new FileReader();
        lector.onload = () => {
          const ok = MM.estado.importar(String(lector.result));
          dialogo({
            titulo: ok ? '¡Progreso recuperado!' : 'Ese archivo no sirve',
            texto: ok ? 'Tus estrellas y láminas volvieron.' : 'Busca un archivo que empiece con matemate- y termine en .json.',
          });
          if (ok) MM.router.ir('#/ajustes');
        };
        lector.readAsText(archivo);
      }

      function borrar() {
        dialogo({
          titulo: '¿Borrar todo el progreso?',
          texto: 'Se pierden las estrellas, las láminas y el perfil.',
          botones: [
            { texto: 'Cancelar' },
            { texto: 'Sí, seguir', accion: () => dialogo({
              titulo: '¿Seguro?',
              texto: 'No se puede deshacer. Exporta antes si quieres guardarlo.',
              botones: [
                { texto: 'Cancelar' },
                { texto: 'Borrar todo', principal: true, accion: () => { MM.estado.borrarTodo(); MM.router.ir('#/bienvenida'); } }
              ]
            }) }
          ]
        });
      }

      if (MM.instalar) MM.instalar.alCambiar(pintar);   // aparece el botón cuando Chrome lo permite
      pintar();
    },
    salir() { MM.voz.callar(); if (MM.instalar) MM.instalar.alCambiar(null); }
  };
})(globalThis.MM = globalThis.MM || {});
