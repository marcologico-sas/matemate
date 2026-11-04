/* MateMate · ui/vueltas.js
   Actividad "Arma las vueltas" (plan/05 §3): el niño arma el monto con billetes y monedas
   colombianos. Tocar una pieza en la mano la devuelve. Listo → exacto, y si usó la menor
   cantidad de piezas, se felicita. MM.vueltas.crear(raiz, monto, { alTerminar({ exacto, menor }) }). */
(function (MM) {
  'use strict';
  const { h } = MM.dom;
  const D = MM.DATOS;
  const $ = MM.util.pesos;

  // Piezas que sirven para este monto (la de 50 solo si el monto no es múltiplo de 100)
  function piezasPara(monto) {
    const monedas = D.MONEDAS.filter(m => m <= monto && (m !== 50 || monto % 100 !== 0));
    const billetes = D.BILLETES.filter(b => b <= monto);
    return billetes.concat(monedas).sort((a, b) => a - b);
  }

  // Número mínimo de piezas: el método codicioso es óptimo con estas denominaciones
  function minimoPiezas(monto) {
    let resto = monto, n = 0;
    D.BILLETES.concat(D.MONEDAS).sort((a, b) => b - a).forEach(v => {
      while (resto >= v) { resto -= v; n += 1; }
    });
    return n;
  }

  function pieza(valor) {
    const billete = D.BILLETES.includes(valor);
    return h('span', { class: (billete ? 'billete' : 'moneda') + ' v' + valor, 'aria-label': $(valor) },
      billete ? $(valor) : MM.util.fmt(valor));
  }

  function crear(raiz, monto, opciones) {
    const op = opciones || {};
    const mano = [];
    const total = () => mano.reduce((s, v) => s + v, 0);
    const mensaje = h('p', { class: 'rep-burbuja', 'aria-live': 'polite' }, `Te deben dar ${$(monto)} de vueltas. Arma esa plata.`);
    const enLaMano = h('div', { class: 'vueltas-mano', 'aria-label': 'En la mano' });
    const contador = h('p', { class: 'numero-grande chico' });
    const pistaZona = h('p', { class: 'etiqueta' });
    const piezas = piezasPara(monto);
    let terminado = false;

    function pintarMano() {
      enLaMano.replaceChildren(...mano.map((v, k) => h('button', {
        class: 'pieza-btn', type: 'button', 'aria-label': 'Quitar ' + $(v),
        onclick: () => { if (!terminado) { mano.splice(k, 1); pintarMano(); } }
      }, pieza(v))));
      contador.textContent = `En la mano: ${$(total())}`;
    }

    function listo() {
      if (terminado) return;
      const suma = total();
      if (suma === monto) {
        terminado = true;
        const menor = mano.length === minimoPiezas(monto);
        mensaje.textContent = menor ? '¡Exacto! ¡Y con la menor cantidad de billetes y monedas!' : '¡Exacto!';
        if (op.alTerminar) op.alTerminar({ exacto: true, menor });
        return;
      }
      mensaje.textContent = suma > monto ? `Te pasaste por ${$(suma - monto)}. Quita algo.` : `Faltan ${$(monto - suma)}.`;
    }

    function pista() {
      const falta = monto - total();
      const ayuda = piezas.filter(v => v <= falta).pop();
      pistaZona.textContent = ayuda ? `Empieza con el billete o la moneda más grande que no se pase: ${$(ayuda)}.` : 'Ya casi. Revisa lo que tienes en la mano.';
    }

    raiz.append(h('section', { class: 'tarjeta columna vueltas' },
      mensaje,
      contador,
      enLaMano,
      h('div', { class: 'vueltas-caja', role: 'group', 'aria-label': 'Billetes y monedas' }, piezas.map(v => h('button', {
        class: 'pieza-btn', type: 'button', 'aria-label': 'Agregar ' + $(v),
        onclick: () => { if (!terminado) { mano.push(v); pintarMano(); } }
      }, pieza(v)))),
      pistaZona,
      h('div', { class: 'fila cuadricula-botones' },
        h('button', { class: 'boton secundario', type: 'button', onclick: pista }, '💡 Pista'),
        h('button', { class: 'boton primario', type: 'button', onclick: listo }, '✓ Listo'))));
    pintarMano();
  }

  MM.vueltas = { crear, piezasPara, minimoPiezas };
})(globalThis.MM = globalThis.MM || {});
