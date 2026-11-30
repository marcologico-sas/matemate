/* MateMate · contenido/problemas-dino.js
   Problemas del mundo de los dinosaurios para Entrenar. Mismo formato que problemas.js
   (texto, visual, operaciones, respuesta, vueltas). Se carga después de problemas.js:
   agrega plantillas a MM.PROBLEMAS y ordena MM.TEMAS.
   Temas: Visita al museo (plata real), Expedición de fósiles, Gigantes y récords,
   Viaje en el tiempo y Cuidar la manada. Medidas y edades vienen de MM.DATOS (dinos.js). */
(function (MM) {
  'use strict';
  const U = MM.util, D = MM.DATOS;
  const $ = U.pesos;
  const P = (id, tema, desde, crear) => ({ id, tema, desde, crear });
  const op = (tipo, numeros, porque, extra) => Object.assign({ op: tipo, numeros, porque }, extra || {});
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const vProd = p => ({ tipo: 'producto', emoji: p.emoji, nombre: p.uno, precio: p.precio });
  const tam = d => ({ emoji: d.emoji, nombre: d.nombre, largo: d.largo });
  // Plural de un nombre de dinosaurio: Velociraptor → Velociraptores, Triceratops → Triceratops
  const plural = d => (d.nombre === 'Tiranosaurio rex' ? 'Tiranosaurios rex'
    : /s$/.test(d.nombre) ? d.nombre : /[aeiouáéíóú]$/.test(d.nombre) ? d.nombre + 's' : d.nombre + 'es');
  const dosDinos = () => U.barajar(D.DINOS_MEDIBLES.slice()).slice(0, 2).sort((a, b) => b.largo - a.largo);
  const POR_QUE = {
    juntar: 'Te preguntan cuánto es TODO junto: hay que juntar, es decir, sumar.',
    sobra: 'Te preguntan cuánto SOBRA o QUEDA: al total le quitas lo que se va. Es una resta.',
    diferencia: '"¿Cuánto más?" es la diferencia entre dos cantidades: al mayor le quitas el menor.',
    falta: '"¿Cuánto falta?" es la diferencia entre lo que necesitas y lo que tienes: se resta.',
    repetir: 'Es la misma cantidad repetida varias veces: eso es multiplicar.',
    repartir: 'Se reparte en partes iguales: eso es dividir.',
    agrupar: 'Hay que ver cuántos grupos iguales caben: eso es dividir.',
    tiempo: 'Para saber cuánto tiempo pasó, al número más grande le quitas el más pequeño.'
  };

  const NUEVOS_TEMAS = {
    museo: { id: 'museo', titulo: 'Visita al museo', icono: '🏛️' },
    expedicion: { id: 'expedicion', titulo: 'Expedición de fósiles', icono: '🦴' },
    gigantes: { id: 'gigantes', titulo: 'Gigantes y récords', icono: '📏' },
    eras: { id: 'eras', titulo: 'Viaje en el tiempo', icono: '☄️' },
    manada: { id: 'manada', titulo: 'Cuidar la manada', icono: '🌿' }
  };
  const ORDEN = ['tienda', 'plata', 'museo', 'album', 'compartir', 'expedicion', 'gigantes', 'eras', 'manada', 'futbol', 'mundial'];
  const todos = MM.TEMAS.concat(Object.values(NUEVOS_TEMAS));
  MM.TEMAS = ORDEN.map(id => todos.find(t => t.id === id)).filter(Boolean)
    .concat(todos.filter(t => ORDEN.indexOf(t.id) < 0));

  const M = D.MUSEO;
  MM.PROBLEMAS.push(
    // ---------------- Visita al museo (plata de verdad) ----------------
    P('museo-dos', 'museo', 'u04', () => {
      const [a, b] = U.barajar(M.PRODUCTOS.slice()).slice(0, 2);
      return {
        texto: `En la tienda del museo te gustaron ${a.uno} y ${b.uno}. ${cap(a.uno)} cuesta ${$(a.precio)} y ${b.uno} cuesta ${$(b.precio)}. ¿Cuánto cuestan los dos?`,
        visual: [vProd(a), vProd(b)],
        operaciones: [op('suma', [a.precio, b.precio], POR_QUE.juntar)],
        respuesta: r => `Los dos cuestan ${$(r)}.`
      };
    }),
    P('museo-vueltas', 'museo', 'u05', () => {
      const p = U.elegir(M.PRODUCTOS), billete = [5000, 10000, 20000, 50000].find(b => b > p.precio);
      return {
        texto: `Compraste ${p.uno} de ${$(p.precio)} y pagaste con un billete de ${$(billete)}. ¿Cuánto te devuelven?`,
        visual: [vProd(p), { tipo: 'dinero', valores: [billete] }],
        operaciones: [op('resta', [billete, p.precio], POR_QUE.sobra)],
        respuesta: r => `Te devuelven ${$(r)}.`,
        vueltas: billete - p.precio
      };
    }),
    P('museo-entradas', 'museo', 'u12', () => {
      const n = U.azar(12, 38);
      return {
        texto: `Tu curso va al museo de dinosaurios. La entrada para estudiantes cuesta ${$(M.ENTRADA_NINOS)}. Van ${n} estudiantes. ¿Cuánto cuestan todas las entradas?`,
        visual: [{ tipo: 'producto', emoji: '🎫', nombre: 'una entrada', precio: M.ENTRADA_NINOS }, { tipo: 'personas', cantidad: n }],
        operaciones: [op('multiplicacion', [M.ENTRADA_NINOS, n], POR_QUE.repetir)],
        respuesta: r => `Todas las entradas cuestan ${$(r)}.`
      };
    }),
    P('museo-familia', 'museo', 'u07', () => {
      const n = U.azar(2, 5);
      return {
        texto: `Vas al museo con tu familia: ${n} niños y niñas y una persona adulta. La entrada infantil cuesta ${$(M.ENTRADA_NINOS)} y la de adulto ${$(M.ENTRADA_ADULTOS)}. ¿Cuánto pagan en total?`,
        visual: [{ tipo: 'tablaDatos', filas: [['Entrada infantil', $(M.ENTRADA_NINOS)], ['Entrada de adulto', $(M.ENTRADA_ADULTOS)]] }, { tipo: 'personas', cantidad: n + 1 }],
        operaciones: [
          op('multiplicacion', [M.ENTRADA_NINOS, n], POR_QUE.repetir, { pregunta: `Primero: ¿cuánto cuestan las ${n} entradas infantiles?` }),
          op('suma', ['$0', M.ENTRADA_ADULTOS], POR_QUE.juntar, { pregunta: 'Ahora súmale la entrada de adulto.' })
        ],
        respuesta: r => `En total pagan ${$(r)}.`
      };
    }),
    P('museo-ahorro', 'museo', 'u13', () => {
      const p = U.elegir(M.PRODUCTOS.filter(x => x.precio >= 12000)), semanas = U.elegir([2, 3, 4, 6]);
      if (p.precio % (semanas * 100) !== 0) return null;
      return {
        texto: `Quieres ${p.uno}, que cuesta ${$(p.precio)}. Vas a ahorrar lo mismo cada semana durante ${semanas} semanas. ¿Cuánto ahorras cada semana?`,
        visual: [vProd(p), { tipo: 'objetos', emoji: '📅', cantidad: semanas }],
        operaciones: [op('division', [p.precio, semanas], POR_QUE.repartir)],
        respuesta: r => `Ahorras ${$(r)} cada semana.`
      };
    }),

    // ---------------- Expedición de fósiles ----------------
    P('exp-huesos', 'expedicion', 'u04', () => {
      const a = U.azar(14, 80), b = U.azar(14, 80);
      return {
        texto: `En la expedición, el lunes encontraron ${a} fósiles y el martes ${b}. ¿Cuántos fósiles encontraron en los dos días?`,
        visual: [{ tipo: 'objetos', emoji: '🦴', cantidad: a, etiqueta: 'lunes' }, { tipo: 'objetos', emoji: '🦴', cantidad: b, etiqueta: 'martes' }],
        operaciones: [op('suma', [a, b], POR_QUE.juntar)],
        respuesta: r => `Encontraron ${r} fósiles.`
      };
    }),
    P('exp-esqueleto', 'expedicion', 'u05', () => {
      const d = U.elegir(D.DINOS_MEDIBLES), total = U.azar(180, 320), armados = U.azar(60, total - 20);
      return {
        texto: `En el taller del museo arman un esqueleto de ${d.nombre} con ${total} huesos. Ya pegaron ${armados}. ¿Cuántos huesos faltan por pegar?`,
        visual: [{ tipo: 'tablaDatos', filas: [['Huesos del esqueleto', total], ['Ya pegados', armados]] }, { tipo: 'objetos', emoji: d.emoji, cantidad: 1, etiqueta: d.nombre }],
        operaciones: [op('resta', [total, armados], POR_QUE.falta)],
        respuesta: r => `Faltan ${r} huesos para terminar el ${d.nombre}.`
      };
    }),
    P('exp-capas', 'expedicion', 'u07', () => {
      const k = U.azar(12, 45), n = U.azar(3, 9);
      return {
        texto: `Cada día excavas ${k} centímetros de tierra con mucho cuidado. ¿Cuántos centímetros bajas en ${n} días?`,
        visual: [{ tipo: 'grupos', emoji: '⛏️', grupos: n, porGrupo: k, ocultarGrupos: true }],
        operaciones: [op('multiplicacion', [k, n], POR_QUE.repetir)],
        respuesta: r => `En ${n} días bajas ${r} centímetros.`
      };
    }),
    P('exp-cajas', 'expedicion', 'u08', () => {
      const k = U.elegir([4, 5, 6, 8]), n = U.azar(k * 3, 70);
      return {
        texto: `Encontraron ${n} dientes fósiles y los guardan en cajitas de ${k}. ¿Cuántas cajitas se llenan?`,
        visual: [{ tipo: 'objetos', emoji: '🦷', cantidad: n }],
        operaciones: [op('division', [n, k], POR_QUE.agrupar)],
        respuesta: (r, x) => `Se llenan ${r} cajitas` + (x && x.residuo ? ` y quedan ${x.residuo} dientes por fuera.` : '.')
      };
    }),
    P('exp-cuadricula', 'expedicion', 'u12', () => {
      const f = U.azar(11, 30), c = U.azar(12, 40);
      return {
        texto: `Para no perder ningún hueso, el equipo marca el terreno con una cuadrícula de ${f} filas y ${c} columnas. ¿Cuántos cuadros hay para revisar?`,
        visual: [{ tipo: 'arreglo', filas: Math.min(f, 6), columnas: Math.min(c, 10), emoji: '🟫', etiqueta: `${f} filas de ${c} cuadros` }],
        operaciones: [op('multiplicacion', [c, f], POR_QUE.repetir)],
        respuesta: r => `Hay ${U.fmt(r)} cuadros para revisar.`
      };
    }),
    P('exp-dientes', 'expedicion', 'u15', () => {
      const d = U.elegir([2, 3, 4, 5]), n = U.azar(1, d - 1), total = d * U.azar(4, 15);
      if (U.mcd(n, d) !== 1) return null;
      return {
        texto: `De ${total} fósiles encontrados, [${n}/${d}] son dientes de carnívoro. ¿Cuántos dientes de carnívoro son?`,
        visual: [{ tipo: 'fraccion', n, d, forma: 'barra' }],
        operaciones: [op('cadena:fraccionDeCantidad', [n, d, total, '🦷'], `[${n}/${d}] de ${total}: se divide entre ${d} y se toman ${n} partes.`)],
        respuesta: r => `Son ${r} dientes de carnívoro.`
      };
    }),
    P('exp-medir', 'expedicion', 'u16', () => {
      const a = U.elegir(['1,25', '1,4', '0,85', '1,1', '0,96']), b = U.elegir(['0,9', '1,05', '0,75', '1,3', '0,62']);
      return {
        texto: `Medimos dos huesos de una pata: el fémur mide ${a} m y la tibia mide ${b} m. Si los pones uno detrás del otro, ¿cuánto miden juntos?`,
        visual: [{ tipo: 'tablaDatos', filas: [['Fémur', `${a} m`], ['Tibia', `${b} m`]] }],
        operaciones: [op('suma', [a, b], POR_QUE.juntar)],
        respuesta: r => `Juntos miden ${U.fmt(r)} m.`
      };
    }),

    // ---------------- Gigantes y récords ----------------
    P('gig-diferencia', 'gigantes', 'u05', () => {
      const [a, b] = dosDinos();
      if (a.largo === b.largo || a.largo < 12) return null;
      return {
        texto: `El ${a.nombre} medía unos ${a.largo} metros de largo y el ${b.nombre}, unos ${b.largo}. ¿Cuántos metros más largo era el ${a.nombre}?`,
        visual: [{ tipo: 'tamanos', items: [tam(a), tam(b)] }],
        operaciones: [op('resta', [a.largo, b.largo], POR_QUE.diferencia, { emoji: a.emoji })],
        respuesta: r => `El ${a.nombre} era unos ${r} metros más largo.`
      };
    }),
    P('gig-fila', 'gigantes', 'u07', () => {
      const d = U.elegir(D.DINOS_MEDIBLES.filter(x => x.largo >= 6)), n = U.azar(3, 9);
      return {
        texto: `Imagina ${n} ${plural(d)} en fila, uno detrás de otro. Cada uno medía unos ${d.largo} metros. ¿Cuánto mediría la fila?`,
        visual: [{ tipo: 'tamanos', items: [tam(d)] }, { tipo: 'objetos', emoji: d.emoji, cantidad: n }],
        operaciones: [op('multiplicacion', [d.largo, n], POR_QUE.repetir, { emoji: d.emoji })],
        respuesta: r => `La fila mediría unos ${r} metros.`
      };
    }),
    P('gig-manada', 'gigantes', 'u13', () => {
      const d = U.elegir(D.DINOS_MEDIBLES.filter(x => x.largo >= 8)), k = U.azar(3, 9);
      return {
        texto: `Una fila de ${k} ${plural(d)} del mismo tamaño medía ${k * d.largo} metros. ¿Cuánto medía cada uno?`,
        visual: [{ tipo: 'objetos', emoji: d.emoji, cantidad: k }, { tipo: 'recta', min: 0, max: k * d.largo }],
        operaciones: [op('division', [k * d.largo, k], POR_QUE.repartir)],
        respuesta: r => `Cada ${d.nombre} medía ${r} metros.`
      };
    }),
    P('gig-alas', 'gigantes', 'u05', () => {
      const [nombre, alas] = U.elegir(Object.entries(D.ALAS)), avion = 11;
      return {
        texto: `El ${nombre} era un reptil volador: medía unos ${alas} metros de ala a ala. Una avioneta pequeña mide unos ${avion} metros de ala a ala. ¿Cuántos metros más tiene la avioneta?`,
        visual: [{ tipo: 'tamanos', items: [{ emoji: '🛩️', nombre: 'Avioneta', largo: avion }, { emoji: '🦇', nombre, largo: alas }] }],
        operaciones: [op('resta', [avion, alas], POR_QUE.diferencia)],
        respuesta: r => `La avioneta tiene ${r} ${r === 1 ? 'metro' : 'metros'} más.` + (r <= 2 ? ` ¡El ${nombre} era casi tan grande!` : '')
      };
    }),
    P('gig-promedio', 'gigantes', 'u24', () => {
      const ds = U.barajar(D.DINOS_MEDIBLES.slice()).slice(0, U.azar(3, 4));
      const largos = ds.map(d => d.largo), total = largos.reduce((s, x) => s + x, 0);
      if (total % ds.length !== 0) return null;
      return {
        texto: `Estos dinosaurios medían: ${ds.map(d => `${d.nombre} ${d.largo} m`).join(', ')}. ¿Cuál es el largo promedio?`,
        visual: [{ tipo: 'tamanos', items: ds.map(tam) }],
        operaciones: [op('cadena:promedio', [largos, 'metros'], 'El promedio se halla sumando todo y repartiendo en partes iguales.')],
        respuesta: r => `El largo promedio es ${r} metros.`
      };
    }),

    // ---------------- Viaje en el tiempo ----------------
    P('eras-duracion', 'eras', 'u05', () => {
      const e = U.elegir(D.ERAS.slice(0, 3));
      return {
        texto: `El ${e.nombre} empezó hace ${e.desde} millones de años y terminó hace ${e.hasta} millones de años. ¿Cuántos millones de años duró?`,
        visual: [{ tipo: 'tablaDatos', filas: [['Empezó hace', `${e.desde} millones de años`], ['Terminó hace', `${e.hasta} millones de años`]] }],
        operaciones: [op('resta', [e.desde, e.hasta], POR_QUE.tiempo)],
        respuesta: r => `El ${e.nombre} duró unos ${r} millones de años.`
      };
    }),
    P('eras-separados', 'eras', 'u05', () => {
      const [a, b] = U.barajar(D.DINOS.filter(d => d.era !== 'despues')).slice(0, 2).sort((x, y) => y.hace - x.hace);
      if (a.hace - b.hace < 15) return null;
      const extra = a.hace - b.hace > b.hace ? ` ¡El ${b.nombre} vivió más cerca de nuestra época que del ${a.nombre}!` : '';
      return {
        texto: `El ${a.nombre} vivió hace unos ${a.hace} millones de años y el ${b.nombre}, hace unos ${b.hace} millones. ¿Cuántos millones de años los separan?`,
        visual: [{ tipo: 'tablaDatos', filas: [[`${a.emoji} ${a.nombre}`, `hace ${a.hace} millones`], [`${b.emoji} ${b.nombre}`, `hace ${b.hace} millones`]] }],
        operaciones: [op('resta', [a.hace, b.hace], POR_QUE.tiempo)],
        respuesta: r => `Los separan unos ${r} millones de años.${extra}`
      };
    }),
    P('eras-saltos', 'eras', 'u07', () => {
      const k = U.elegir([5, 15, 20, 25, 35]), n = U.azar(2, 9);
      if (k * n > 250) return null;
      const era = D.eraDe(k * n);
      return {
        texto: `Tu máquina del tiempo viaja ${k} millones de años hacia atrás en cada salto. Das ${n} saltos. ¿Cuántos millones de años viajaste?`,
        visual: [{ tipo: 'serie', valores: [0, k, 2 * k, 3 * k, '…'] }],
        operaciones: [op('multiplicacion', [k, n], POR_QUE.repetir, { emoji: '☄️' })],
        respuesta: r => `Viajaste ${r} millones de años: llegaste al ${era.nombre} ${era.icono}.`
      };
    }),
    P('eras-cuantos-saltos', 'eras', 'u08', () => {
      const d = U.elegir(D.DINOS.filter(x => x.hace % 5 === 0 && x.hace >= 60)), k = U.elegir([5, 10, 15, 25].filter(s => d.hace % s === 0));
      if (!k) return null;
      return {
        texto: `Quieres visitar al ${d.nombre}, que vivió hace unos ${d.hace} millones de años. Tu máquina del tiempo salta ${k} millones de años cada vez. ¿Cuántos saltos debes dar?`,
        visual: [{ tipo: 'recta', min: 0, max: d.hace, marca: k }],
        operaciones: [op('division', [d.hace, k], POR_QUE.agrupar)],
        respuesta: r => `Debes dar ${r} saltos para ver al ${d.nombre} ${d.emoji}.`
      };
    }),
    P('eras-asteroide', 'eras', 'u18', () => {
      const e = U.elegir(D.ERAS.slice(0, 3)), mil = 1000000;
      return {
        texto: `El ${e.nombre} empezó hace ${U.fmt(e.desde * mil)} años y terminó hace ${U.fmt(e.hasta * mil)} años. ¿Cuántos años duró? Escríbelo con todas sus cifras.`,
        visual: [{ tipo: 'tablaPosicional', numero: e.desde * mil }],
        operaciones: [op('resta', [e.desde * mil, e.hasta * mil], POR_QUE.tiempo)],
        respuesta: r => `Duró ${U.fmt(r)} años: ¡${U.numeroALetras(r)}!`
      };
    }),

    // ---------------- Cuidar la manada ----------------
    P('manada-nido', 'manada', 'u01', () => {
      const n = U.azar(8, 20), m = U.azar(2, n - 1);
      return {
        texto: `Una Maiasaura cuida su nido con ${n} huevos. Ya nacieron ${m} crías. ¿Cuántos huevos faltan por abrir?`,
        visual: [{ tipo: 'quitar', total: n, quitar: m, emoji: '🥚' }],
        operaciones: [op('resta', [n, m], POR_QUE.sobra, { emoji: '🥚' })],
        respuesta: r => `Faltan ${r} huevos por abrir.`
      };
    }),
    P('manada-helechos', 'manada', 'u07', () => {
      const d = U.elegir(D.DINOS_MEDIBLES.filter(x => x.dieta === 'herbívoro')), k = U.azar(12, 48), n = U.azar(3, 9);
      return {
        texto: `En la reserva, cada ${d.nombre} come ${k} canastas de helechos al día. Hay ${n}. ¿Cuántas canastas necesitan cada día?`,
        visual: [{ tipo: 'grupos', emoji: '🌿', grupos: n, porGrupo: k, ocultarGrupos: true }, { tipo: 'objetos', emoji: d.emoji, cantidad: n }],
        operaciones: [op('multiplicacion', [k, n], POR_QUE.repetir)],
        respuesta: r => `Necesitan ${r} canastas de helechos cada día.`
      };
    }),
    P('manada-reparto', 'manada', 'u08', () => {
      const k = U.azar(3, 6), n = U.azar(k * 4, 75);
      return {
        texto: `Tienes ${n} hojas de helecho para repartir por partes iguales entre ${k} crías de Triceratops. ¿Cuántas le tocan a cada cría?`,
        visual: [{ tipo: 'reparto', total: n, entre: k, emoji: '🌿' }],
        operaciones: [op('division', [n, k], POR_QUE.repartir)],
        respuesta: (r, x) => `A cada cría le tocan ${r} hojas` + (x && x.residuo ? ` y sobran ${x.residuo}.` : '.')
      };
    }),
    P('manada-crias', 'manada', 'u15', () => {
      const d = U.elegir([2, 3, 4, 5]), n = U.azar(1, d - 1), total = d * U.azar(3, 12);
      if (U.mcd(n, d) !== 1) return null;
      return {
        texto: `Una manada de Parasaurolofos tiene ${total} animales y [${n}/${d}] de la manada son crías. ¿Cuántas crías hay?`,
        visual: [{ tipo: 'fraccion', n, d, forma: 'barra' }, { tipo: 'objetos', emoji: '🦕', cantidad: total }],
        operaciones: [op('cadena:fraccionDeCantidad', [n, d, total, '🦕'], `[${n}/${d}] de ${total}: se divide entre ${d} y se toman ${n} partes.`)],
        respuesta: r => `Hay ${r} crías en la manada.`
      };
    }),
    P('manada-promedio', 'manada', 'u24', () => {
      const k = U.azar(3, 5), datos = Array.from({ length: k }, () => U.azar(10, 30));
      const total = datos.reduce((a, b) => a + b, 0);
      if (total % k !== 0) return null;
      return {
        texto: `En la colonia de Maiasauras contaron los huevos de ${k} nidos: ${datos.join(', ')}. ¿Cuántos huevos hay en promedio por nido?`,
        visual: [{ tipo: 'barras', valores: datos, etiqueta: 'huevos' }],
        operaciones: [op('cadena:promedio', [datos, 'huevos'], 'El promedio se halla sumando todo y repartiendo en partes iguales.')],
        respuesta: r => `En promedio hay ${r} huevos por nido.`
      };
    })
  );
})(globalThis.MM = globalThis.MM || {});
