/* MateMate · pantallas/cuaderno.js
   Mi cuaderno (#/cuaderno): escribe una operación de la tarea y la resolvemos paso a paso.
   Validaciones con mensajes amables (plan/05 §4). El motor se llama dentro de try/catch.
   Lo que se escribe pasa por validar() antes de tocar el motor. */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const SIMBOLO = { suma: '➕', resta: '➖', multiplicacion: '✖️', division: '➗' };
  const NUMERO = /^\d*(,\d*)?$/;

  // Partes de un número escrito: enteros y decimales (la coma es opcional)
  function partes(texto) {
    const [ent = '', dec = ''] = texto.split(',');
    return { ent: ent.replace(/^0+(?=\d)/, ''), dec, valor: Number(texto.replace(',', '.') || 0) };
  }

  // Devuelve { error, boton? } o null si está bien
  function validar(op, a, b) {
    const A = partes(a), B = partes(b);
    if (!a || !b || a === ',' || b === ',') return { error: 'Escribe los dos números.' };
    if (A.ent.length > 7 || B.ent.length > 7 || A.dec.length > 2 || B.dec.length > 2) {
      return { error: 'Usa números de hasta 7 cifras.' };
    }
    if (op === 'resta' && A.valor < B.valor) {
      return { error: 'En la resta, el número de arriba debe ser el mayor.', boton: { texto: 'Cambiarlos de lugar', accion: 'invertir' } };
    }
    if (op === 'multiplicacion') {
      if (A.valor === 0 || B.valor === 0) return { error: 'Multiplicar por 0 siempre da 0 😉' };
      if (A.ent.length > 5 || B.ent.length > 3 || A.dec.length + B.dec.length > 2) return { error: 'Prueba con números más pequeños.' };
    }
    if (op === 'division') {
      if (a.includes(',') || b.includes(',')) return { error: 'En la división usa números enteros.' };
      if (B.valor === 0) return { error: 'No se puede dividir entre 0.' };
      if (b.length > 2) return { error: 'El divisor puede tener 1 o 2 cifras.' };
      if (a.length > 6) return { error: 'Usa números de hasta 6 cifras.' };
      if (A.valor < B.valor) return { error: 'El número a repartir debe ser mayor que el divisor.' };
    }
    return null;
  }

  // Construye el ejercicio del motor; si el motor no sabe, devuelve null
  function construir(op, a, b) {
    try {
      if (op === 'suma') return MM.motor.suma([a, b]);
      return MM.motor[op](a, b);
    } catch (e) {
      console.error(e);
      return null;
    }
  }

  MM.pantallas = MM.pantallas || {};
  MM.pantallas.cuaderno = {
    mostrar(params, raiz) {
      let campo = 0, operacion = 'suma', reproductor = null;
      const valores = ['', ''];
      const cajas = [0, 1].map(k => h('button', {
        class: 'caja-numero', type: 'button', 'aria-label': 'Número ' + (k + 1),
        onclick: () => { campo = k; pintarCajas(); }
      }));
      const mensaje = h('p', { class: 'rep-burbuja', 'aria-live': 'polite' }, 'Escribe una operación de tu tarea y la hacemos paso a paso.');
      const zonaTrabajo = h('div', { class: 'columna' });
      const botonesOp = Object.keys(SIMBOLO).map(nombre => h('button', {
        class: 'boton secundario', type: 'button', 'aria-pressed': 'false', 'data-op': nombre,
        onclick: () => { operacion = nombre; pintarCajas(); }
      }, SIMBOLO[nombre]));

      function pintarCajas() {
        cajas.forEach((c, k) => {
          c.textContent = valores[k] || ' ';
          c.classList.toggle('activa', campo === k);
        });
        botonesOp.forEach(b => {
          const on = b.dataset.op === operacion;
          b.classList.toggle('primario', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }

      function tecla(t) {
        if (reproductor) return;
        const actual = valores[campo];
        if (t === 'borrar') valores[campo] = actual.slice(0, -1);
        else if (t === ',') { if (!actual.includes(',') && actual) valores[campo] = actual + ','; }
        else if (t === 'ok') { resolver(); return; }
        else if (/^\d$/.test(t) && actual.length < 12) valores[campo] = actual + t;
        if (!NUMERO.test(valores[campo])) valores[campo] = actual;
        teclado.permitirComa(operacion !== 'division');
        pintarCajas();
      }

      function resolver() {
        const [a, b] = valores;
        const v = validar(operacion, a, b);
        if (v) {
          mensaje.textContent = v.error;
          zonaTrabajo.replaceChildren(v.boton ? h('button', {
            class: 'boton secundario', type: 'button', onclick: () => {
              valores.reverse(); pintarCajas(); mensaje.textContent = 'Listo, ahora sí va bien. Toca Resolver.';
              zonaTrabajo.replaceChildren();
            }
          }, v.boton.texto) : null);
          return;
        }
        const ej = construir(operacion, a, b);
        if (!ej) { mensaje.textContent = 'Esa operación todavía no la sé hacer. Prueba con otros números.'; return; }
        zonaTrabajo.replaceChildren(h('button', { class: 'boton fantasma', type: 'button', onclick: reiniciar }, '↺ Otra operación'));
        teclado.elemento.classList.add('oculto');
        mensaje.textContent = 'Vamos paso a paso. 🐢 o 🐇 cambian la velocidad.';
        reproductor = MM.reproductor.crear(zonaTrabajo, ej, {
          modo: 'detallado', lugares: true, permitirCambioModo: true, titulo: `${a} ${SIMBOLO[operacion]} ${b}`,
          habilidad: operacion,
          alTerminar: res => {
            MM.estado.registrarActividad({ tipo: 'cuaderno', op: operacion, ok: res.errores === 0 });
            zonaTrabajo.append(h('div', { class: 'fila cuadricula-botones' },
              h('button', { class: 'boton primario', type: 'button', onclick: () => { reiniciar(); } }, '¿Otra operación?'),
              h('a', { class: 'boton secundario', href: '#/' }, '🏠 Inicio')));
          }
        });
      }

      function reiniciar() {
        if (reproductor) { reproductor.destruir(); reproductor = null; }
        valores[0] = ''; valores[1] = ''; campo = 0;
        zonaTrabajo.replaceChildren();
        teclado.elemento.classList.remove('oculto');
        mensaje.textContent = 'Escribe otra operación.';
        pintarCajas();
      }

      const teclado = MM.teclado.crear({ onTecla: tecla, permitirComa: true });
      MM.pantallas.cuaderno.limpiar = () => { if (reproductor) reproductor.destruir(); reproductor = null; teclado.destruir(); };

      raiz.append(h('section', { class: 'columna' },
        h('div', { class: 'barra-superior' },
          h('a', { class: 'boton fantasma', href: '#/' }, '← Volver'),
          h('div', { class: 'titulo' }, '🧮 Mi cuaderno'),
          h('a', { class: 'boton fantasma', href: '#/', 'aria-label': 'Inicio' }, '🏠')),
        mensaje,
        h('div', { class: 'tarjeta columna cuaderno-entrada' },
          h('div', { class: 'fila', style: 'justify-content:center' }, cajas[0], cajas[1]),
          h('div', { class: 'fila cuadricula-botones' }, botonesOp),
          h('button', { class: 'boton primario grande', type: 'button', onclick: resolver }, 'Resolver paso a paso ▶')),
        zonaTrabajo,
        teclado.elemento));
      pintarCajas();
    },
    salir() {
      const c = MM.pantallas.cuaderno;
      if (c.limpiar) c.limpiar();
    }
  };
})(globalThis.MM = globalThis.MM || {});
