/* MateMate · contenido/problemas.js
   Banco de problemas de la vida cotidiana para el módulo Entrenar. Tienda, plata, fútbol y
   Mundial son reales; el álbum y la fiesta van con dinosaurios (más temas en problemas-dino.js).
   Cada plantilla: { id, tema, desde (unidad que lo habilita), crear() → instancia }
   Instancia:
     texto        enunciado (cantidades de plata con U.pesos; fracciones como [n/d])
     visual       lista de visuales (siempre al menos uno: el niño VE lo que se cuenta)
     operaciones  1 o 2 pasos { op, numeros, porque, pregunta? } — '$0' = resultado de la operación 0
                  op: 'suma' | 'resta' | 'multiplicacion' | 'division' | 'cadena:<nombre>'
     respuesta    (valor, {residuo}) → frase completa con la respuesta
     vueltas      (opcional) monto que luego se "arma" con billetes y monedas
   MM.problemas.ejercicioDe(operacion, resultadosPrevios) convierte una operación en un
   ejercicio del motor (cálculo mental si los números son pequeños; vertical si no). */
(function (MM) {
  'use strict';
  const U = MM.util, D = MM.DATOS;
  const $ = U.pesos;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const P = (id, tema, desde, crear) => ({ id, tema, desde, crear });
  const op = (tipo, numeros, porque, extra) => Object.assign({ op: tipo, numeros, porque }, extra || {});
  const productos = (max, cuantos) => U.barajar(D.PRODUCTOS.filter(p => p.precio <= max)).slice(0, cuantos);
  const vProd = p => ({ tipo: 'producto', emoji: p.emoji, nombre: p.uno, precio: p.precio });
  const cada = p => (p.uno.indexOf('una ') === 0 ? 'cada una' : 'cada uno');
  const billeteMayor = (monto, opciones) => opciones.find(b => b > monto);
  const cien = (min, max) => U.azar(min / 100, max / 100) * 100;      // múltiplo de 100 entre min y max
  const POR_QUE = {
    juntar: 'Te preguntan cuánto es TODO junto: hay que juntar, es decir, sumar.',
    sobra: 'Te preguntan cuánto SOBRA o QUEDA: al total le quitas lo que se va. Es una resta.',
    diferencia: '"¿Cuánto más?" es la diferencia entre dos cantidades: al mayor le quitas el menor.',
    falta: '"¿Cuánto falta?" es la diferencia entre lo que necesitas y lo que tienes: se resta.',
    repetir: 'Es la misma cantidad repetida varias veces: eso es multiplicar.',
    repartir: 'Se reparte en partes iguales: eso es dividir.',
    agrupar: 'Hay que ver cuántos grupos iguales caben: eso es dividir.'
  };

  MM.TEMAS = [
    { id: 'tienda', titulo: 'Mandados a la tienda', icono: '🛒' },
    { id: 'plata', titulo: 'Pagar y dar vueltas', icono: '💵' },
    { id: 'album', titulo: 'El dinoálbum', icono: '🦕' },
    { id: 'compartir', titulo: 'Fiesta de dinosaurios', icono: '🦖' },
    { id: 'futbol', titulo: 'Fútbol', icono: '⚽' },
    { id: 'mundial', titulo: 'Copas del Mundo', icono: '🏆' }
  ];

  MM.PROBLEMAS = [
    // ---------------- Mandados a la tienda ----------------
    P('tienda-dos', 'tienda', 'u04', () => {
      const [a, b] = productos(5000, 2);
      return {
        texto: `Te mandaron a la tienda por ${a.uno} y ${b.uno}. ${cap(a.uno)} cuesta ${$(a.precio)} y ${b.uno} cuesta ${$(b.precio)}. ¿Cuánto cuesta todo?`,
        visual: [vProd(a), vProd(b)],
        operaciones: [op('suma', [a.precio, b.precio], POR_QUE.juntar)],
        respuesta: r => `Todo cuesta ${$(r)}.`
      };
    }),
    P('tienda-tres', 'tienda', 'u04', () => {
      const ps = productos(4500, 3);
      return {
        texto: `Te mandaron a la tienda por ${ps[0].uno}, ${ps[1].uno} y ${ps[2].uno}. Mira los precios. ¿Cuánto pagas en total?`,
        visual: ps.map(vProd),
        operaciones: [op('suma', ps.map(p => p.precio), POR_QUE.juntar)],
        respuesta: r => `En total pagas ${$(r)}.`
      };
    }),
    P('tienda-varios', 'tienda', 'u07', () => {
      const p = U.elegir(D.PRODUCTOS.filter(x => x.precio <= 4500)), n = U.azar(3, 9);
      return {
        texto: `Necesitas ${n} ${p.varios}. ${cap(cada(p))} cuesta ${$(p.precio)}. ¿Cuánto pagas en total?`,
        visual: [vProd(p), { tipo: 'objetos', emoji: p.emoji, cantidad: n }],
        operaciones: [op('multiplicacion', [p.precio, n], POR_QUE.repetir)],
        respuesta: r => `Por ${n} ${p.varios} pagas ${$(r)}.`
      };
    }),
    P('tienda-diferencia', 'tienda', 'u05', () => {
      const [a, b] = productos(9000, 2).sort((x, y) => y.precio - x.precio);
      if (a.precio === b.precio) return null;
      return {
        texto: `${cap(a.uno)} cuesta ${$(a.precio)} y ${b.uno} cuesta ${$(b.precio)}. ¿Cuánto más cuesta ${a.uno}?`,
        visual: [vProd(a), vProd(b)],
        operaciones: [op('resta', [a.precio, b.precio], POR_QUE.diferencia)],
        respuesta: r => `${cap(a.uno)} cuesta ${$(r)} más.`
      };
    }),
    P('tienda-falta', 'tienda', 'u05', () => {
      const p = U.elegir(D.PRODUCTOS.filter(x => x.precio >= 2500)), tengo = cien(500, p.precio - 300);
      return {
        texto: `Quieres comprar ${p.uno}, que cuesta ${$(p.precio)}, pero solo tienes ${$(tengo)}. ¿Cuánta plata te falta?`,
        visual: [vProd(p), { tipo: 'dinero', monto: tengo }],
        operaciones: [op('resta', [p.precio, tengo], POR_QUE.falta)],
        respuesta: r => `Te faltan ${$(r)}.`
      };
    }),
    P('tienda-dividir-cuenta', 'tienda', 'u13', () => {
      const k = U.azar(2, 6), parte = cien(1500, 9000), cosa = U.elegir([['una pizza', '🍕'], ['una torta', '🎂'], ['un balón', '⚽']]);
      return {
        texto: `${k} amigos compraron ${cosa[0]} que costó ${$(k * parte)}. Si cada uno pone lo mismo, ¿cuánto pone cada uno?`,
        visual: [{ tipo: 'producto', emoji: cosa[1], nombre: cosa[0], precio: k * parte }, { tipo: 'personas', cantidad: k }],
        operaciones: [op('division', [k * parte, k], POR_QUE.repartir)],
        respuesta: r => `Cada uno pone ${$(r)}.`
      };
    }),
    P('tienda-queso', 'tienda', 'u15', () => {
      const d = U.elegir([2, 4]), n = d === 2 ? 1 : U.elegir([1, 3]), precio = U.elegir([12000, 14000, 16000, 18000, 20000]);
      return {
        texto: `Una libra de queso cuesta ${$(precio)}. Te pidieron [${n}/${d}] de libra. ¿Cuánto cuesta?`,
        visual: [{ tipo: 'producto', emoji: '🧀', nombre: 'una libra de queso', precio }, { tipo: 'fraccion', n, d, forma: 'barra' }],
        operaciones: [op('cadena:fraccionDeCantidad', [n, d, precio, '🧀'], `[${n}/${d}] de algo: se divide entre ${d} y se toman ${n} partes.`)],
        respuesta: r => `[${n}/${d}] de libra cuesta ${$(r)}.`
      };
    }),

    // ---------------- Pagar y dar vueltas ----------------
    P('plata-vueltas', 'plata', 'u05', () => {
      const p = U.elegir(D.PRODUCTOS), billete = billeteMayor(p.precio, [2000, 5000, 10000]);
      return {
        texto: `Compraste ${p.uno} de ${$(p.precio)} y pagaste con un billete de ${$(billete)}. ¿Cuánto te deben dar de vueltas?`,
        visual: [vProd(p), { tipo: 'dinero', valores: [billete] }],
        operaciones: [op('resta', [billete, p.precio], POR_QUE.sobra)],
        respuesta: r => `Te deben dar ${$(r)} de vueltas.`,
        vueltas: billete - p.precio
      };
    }),
    P('plata-dos-y-vueltas', 'plata', 'u05', () => {
      const [a, b] = productos(5000, 2), total = a.precio + b.precio, billete = billeteMayor(total, [5000, 10000, 20000]);
      return {
        texto: `Compras ${a.uno} de ${$(a.precio)} y ${b.uno} de ${$(b.precio)}. Pagas con un billete de ${$(billete)}. ¿Cuánto te devuelven?`,
        visual: [vProd(a), vProd(b), { tipo: 'dinero', valores: [billete] }],
        operaciones: [
          op('suma', [a.precio, b.precio], POR_QUE.juntar, { pregunta: 'Primero: ¿cuánto cuesta todo?' }),
          op('resta', [billete, '$0'], POR_QUE.sobra, { pregunta: 'Ahora: ¿cuánto te devuelven?' })
        ],
        respuesta: r => `Te devuelven ${$(r)}.`,
        vueltas: billete - total
      };
    }),
    P('plata-varios-y-vueltas', 'plata', 'u07', () => {
      const p = U.elegir(D.PRODUCTOS.filter(x => x.precio <= 3200)), n = U.azar(2, 6), total = p.precio * n;
      const billete = billeteMayor(total, [5000, 10000, 20000, 50000]);
      return {
        texto: `Compras ${n} ${p.varios} a ${$(p.precio)} ${cada(p)} y pagas con un billete de ${$(billete)}. ¿Cuánto te devuelven?`,
        visual: [vProd(p), { tipo: 'objetos', emoji: p.emoji, cantidad: n }, { tipo: 'dinero', valores: [billete] }],
        operaciones: [
          op('multiplicacion', [p.precio, n], POR_QUE.repetir, { pregunta: `Primero: ¿cuánto cuestan los ${n}?` }),
          op('resta', [billete, '$0'], POR_QUE.sobra, { pregunta: 'Ahora: ¿cuánto te devuelven?' })
        ],
        respuesta: r => `Te devuelven ${$(r)}.`,
        vueltas: billete - total
      };
    }),
    P('plata-alcancia', 'plata', 'u07', () => {
      const billete = U.elegir([2000, 5000, 10000]), k = U.azar(2, 9), moneda = U.elegir([200, 500, 1000]);
      return {
        texto: `En tu alcancía hay ${k} billetes de ${$(billete)} y una moneda de ${$(moneda)}. ¿Cuánta plata tienes?`,
        visual: [{ tipo: 'dinero', valores: Array(k).fill(billete).concat([moneda]) }],
        operaciones: [
          op('multiplicacion', [billete, k], POR_QUE.repetir, { pregunta: `Primero: ¿cuánto suman los ${k} billetes?` }),
          op('suma', ['$0', moneda], POR_QUE.juntar, { pregunta: 'Ahora súmale la moneda.' })
        ],
        respuesta: r => `Tienes ${$(r)}.`
      };
    }),
    P('plata-ahorro', 'plata', 'u07', () => {
      const x = U.elegir([500, 1000, 1500, 2000, 2500]), n = U.azar(3, 9);
      return {
        texto: `Cada semana ahorras ${$(x)}. ¿Cuánta plata tendrás después de ${n} semanas?`,
        visual: [{ tipo: 'dinero', monto: x }, { tipo: 'objetos', emoji: '📅', cantidad: n }],
        operaciones: [op('multiplicacion', [x, n], POR_QUE.repetir)],
        respuesta: r => `En ${n} semanas tendrás ${$(r)}.`
      };
    }),
    P('plata-cuotas', 'plata', 'u13', () => {
      const k = U.azar(2, 9), cuota = cien(20000, 90000);
      return {
        texto: `Una bicicleta cuesta ${$(k * cuota)} y la van a pagar en ${k} cuotas iguales. ¿De cuánto es cada cuota?`,
        visual: [{ tipo: 'producto', emoji: '🚲', nombre: 'una bicicleta', precio: k * cuota }, { tipo: 'objetos', emoji: '📅', cantidad: k }],
        operaciones: [op('division', [k * cuota, k], POR_QUE.repartir)],
        respuesta: r => `Cada cuota es de ${$(r)}.`
      };
    }),

    // ---------------- El dinoálbum (álbum de láminas de dinosaurios) ----------------
    P('album-faltan', 'album', 'u05', () => {
      const total = U.elegir([300, 400, 500, 640, 670, 980]), pegadas = U.azar(Math.floor(total / 3), total - 15);
      return {
        texto: `Tu álbum de dinosaurios tiene ${total} láminas y ya pegaste ${pegadas}. ¿Cuántas te faltan para llenarlo?`,
        visual: [{ tipo: 'album', total, pegadas }],
        operaciones: [op('resta', [total, pegadas], POR_QUE.falta)],
        respuesta: r => `Te faltan ${r} láminas.`
      };
    }),
    P('album-sobres', 'album', 'u07', () => {
      const n = U.azar(3, 25);
      return {
        texto: `Cada sobre del dinoálbum trae 5 láminas. Compraste ${n} sobres. ¿Cuántas láminas de dinosaurios te salieron?`,
        visual: [{ tipo: 'grupos', emoji: '🃏', grupos: n, porGrupo: 5 }],
        operaciones: [op('multiplicacion', [n, 5], POR_QUE.repetir)],
        respuesta: r => `Te salieron ${r} láminas.`
      };
    }),
    P('album-sobres-plata', 'album', 'u12', () => {
      const n = U.azar(4, 30);
      return {
        texto: `Cada sobre de láminas de dinosaurios cuesta ${$(D.SOBRE_LAMINAS.precio)}. ¿Cuánto cuestan ${n} sobres?`,
        visual: [{ tipo: 'producto', emoji: '🃏', nombre: 'un sobre de láminas', precio: D.SOBRE_LAMINAS.precio }, { tipo: 'objetos', emoji: '🃏', cantidad: n }],
        operaciones: [op('multiplicacion', [D.SOBRE_LAMINAS.precio, n], POR_QUE.repetir)],
        respuesta: r => `${n} sobres cuestan ${$(r)}.`
      };
    }),
    P('album-repetidas', 'album', 'u08', () => {
      const k = U.azar(2, 5), n = U.azar(k * 3, 60);
      return {
        texto: `Tienes ${n} láminas de dinosaurios repetidas y las vas a repartir por partes iguales entre ${k} amigos. ¿Cuántas le tocan a cada uno?`,
        visual: [{ tipo: 'reparto', total: n, entre: k, emoji: '🃏' }],
        operaciones: [op('division', [n, k], POR_QUE.repartir)],
        respuesta: (r, x) => `A cada uno le tocan ${r} láminas` + (x && x.residuo ? ` y te sobran ${x.residuo}.` : '.')
      };
    }),
    P('album-paginas', 'album', 'u08', () => {
      const k = U.elegir([6, 8, 9, 12]), q = U.azar(3, 15);
      return {
        texto: `Cada página del dinoálbum tiene espacio para ${k} láminas, una por cada dinosaurio de una era. Tienes ${k * q} láminas. ¿Cuántas páginas puedes llenar?`,
        visual: [{ tipo: 'grupos', emoji: '🃏', grupos: q, porGrupo: k, ocultarGrupos: true }],
        operaciones: [op('division', [k * q, k], POR_QUE.agrupar)],
        respuesta: r => `Puedes llenar ${r} páginas.`
      };
    }),
    P('album-fraccion', 'album', 'u15', () => {
      const d = U.elegir([2, 3, 4, 5, 10]), n = U.azar(1, d - 1), total = d * U.azar(30, 90);
      if (U.mcd(n, d) !== 1) return null;
      return {
        texto: `El dinoálbum tiene ${total} láminas y ya llenaste [${n}/${d}] del álbum. ¿Cuántas láminas tienes pegadas?`,
        visual: [{ tipo: 'album', total, pegadas: total * n / d }, { tipo: 'fraccion', n, d, forma: 'barra' }],
        operaciones: [op('cadena:fraccionDeCantidad', [n, d, total, '🃏'], `[${n}/${d}] de ${total}: se divide entre ${d} y se toman ${n} partes.`)],
        respuesta: r => `Tienes ${r} láminas pegadas.`
      };
    }),
    P('album-cambios', 'album', 'u05', () => {
      const x = U.azar(40, 300), y = U.azar(10, 60), z = U.azar(10, x);
      return {
        texto: `Tenías ${x} láminas de dinosaurios. En el recreo ganaste ${y} jugando y después le regalaste ${z} a tu primo. ¿Cuántas tienes ahora?`,
        visual: [{ tipo: 'objetos', emoji: '🃏', cantidad: x, etiqueta: 'tenías' }, { tipo: 'objetos', emoji: '🃏', cantidad: y, etiqueta: 'ganaste' }],
        operaciones: [
          op('suma', [x, y], POR_QUE.juntar, { pregunta: 'Primero: ¿cuántas tenías después de ganar?' }),
          op('resta', ['$0', z], POR_QUE.sobra, { pregunta: '¿Y después de regalar?' })
        ],
        respuesta: r => `Ahora tienes ${r} láminas.`
      };
    }),

    // ---------------- Fiesta de dinosaurios (compartir y repartir) ----------------
    P('compartir-colores', 'compartir', 'u08', () => {
      const k = U.azar(2, 6), q = U.azar(2, 8);
      return {
        texto: `En tu fiesta de dinosaurios hay ${k * q} dinosaurios de juguete para regalar por partes iguales a ${k} invitados. ¿Cuántos le tocan a cada invitado?`,
        visual: [{ tipo: 'reparto', total: k * q, entre: k, emoji: '🦖' }],
        operaciones: [op('division', [k * q, k], POR_QUE.repartir, { emoji: '🦖' })],
        respuesta: r => `A cada invitado le tocan ${r} dinosaurios.`
      };
    }),
    P('compartir-pizza', 'compartir', 'u09', () => {
      const d = U.elegir([4, 6, 8]), n = U.azar(1, d - 1);
      return {
        texto: `Partieron la torta de cumpleaños con forma de huevo de dinosaurio en ${d} pedazos iguales y tú te comiste ${n}. ¿Qué fracción de la torta te comiste?`,
        visual: [{ tipo: 'fraccion', n, d, forma: 'circulo', emoji: '🥚' }],
        operaciones: [op('cadena:fraccionDeFigura', [n, d, 'circulo'], 'Abajo va en cuántos pedazos se partió; arriba, cuántos te comiste.')],
        respuesta: r => `Te comiste ${r} de la torta.`
      };
    }),
    P('compartir-equipos', 'compartir', 'u08', () => {
      const k = U.elegir([4, 5, 6]), n = U.azar(k * 3, 38);
      return {
        texto: `En el recreo hay ${n} estudiantes y quieren jugar a la expedición de dinosaurios en equipos de ${k}. ¿Cuántos equipos completos se forman?`,
        visual: [{ tipo: 'personas', cantidad: n }],
        operaciones: [op('division', [n, k], POR_QUE.agrupar)],
        respuesta: (r, x) => `Se forman ${r} equipos` + (x && x.residuo ? ` y quedan ${x.residuo} estudiantes esperando turno.` : '.')
      };
    }),
    P('compartir-mitad', 'compartir', 'u09', () => {
      const n = 2 * U.azar(4, 20), quien = U.elegir(['tu hermano', 'tu hermana', 'tu primo', 'tu prima']);
      return {
        texto: `Tienes ${n} fósiles en tu colección y le regalas la mitad ([1/2]) a ${quien}. ¿Cuántos le das?`,
        visual: [{ tipo: 'objetos', emoji: '🦴', cantidad: n }],
        operaciones: [op('cadena:fraccionDeCantidad', [1, 2, n, '🦴'], 'La mitad es repartir en 2 grupos iguales y tomar uno.')],
        respuesta: r => `Le das ${r} fósiles.`
      };
    }),
    P('compartir-tortas', 'compartir', 'u15', () => {
      const b = U.azar(3, 8), a = U.azar(1, b - 1), cosa = U.elegir(['🎂', '🍕']);
      if (U.mcd(a, b) !== 1) return null;
      return {
        texto: `En la fiesta de dinosaurios van a repartir ${a} ${cosa === '🍕' ? (a === 1 ? 'pizza' : 'pizzas') : (a === 1 ? 'torta' : 'tortas')} entre ${b} personas, por partes iguales. ¿Qué fracción le toca a cada persona?`,
        visual: [{ tipo: 'objetos', emoji: cosa, cantidad: a }, { tipo: 'personas', cantidad: b }],
        operaciones: [op('cadena:fraccionComoReparto', [a, b, cosa], 'Repartir en partes iguales es dividir, y una división se puede escribir como fracción.')],
        respuesta: r => `A cada persona le toca ${r}.`
      };
    }),

    // ---------------- Fútbol ----------------
    P('futbol-goles', 'futbol', 'u04', () => {
      const a = U.azar(12, 60), b = U.azar(12, 60);
      return {
        texto: `En la primera mitad del torneo tu equipo hizo ${a} goles y en la segunda mitad hizo ${b}. ¿Cuántos goles hizo en todo el torneo?`,
        visual: [{ tipo: 'objetos', emoji: '⚽', cantidad: a, etiqueta: 'primera mitad' }, { tipo: 'objetos', emoji: '⚽', cantidad: b, etiqueta: 'segunda mitad' }],
        operaciones: [op('suma', [a, b], POR_QUE.juntar)],
        respuesta: r => `En todo el torneo hizo ${r} goles.`
      };
    }),
    P('futbol-diferencia', 'futbol', 'u05', () => {
      const gf = U.azar(25, 90), gc = U.azar(10, gf - 5);
      return {
        texto: `En la liga, tu equipo hizo ${gf} goles y le hicieron ${gc}. ¿Cuál es su diferencia de gol?`,
        visual: [{ tipo: 'tablaDatos', filas: [['Goles a favor', gf], ['Goles en contra', gc]] }],
        operaciones: [op('resta', [gf, gc], POR_QUE.diferencia)],
        respuesta: r => `La diferencia de gol es ${r}.`
      };
    }),
    P('futbol-puntos', 'futbol', 'u07', () => {
      const g = U.azar(4, 15), e = U.azar(1, 8);
      return {
        texto: `En la tabla, cada partido ganado da 3 puntos y cada empate da 1. Tu equipo ganó ${g} partidos y empató ${e}. ¿Cuántos puntos tiene?`,
        visual: [{ tipo: 'tablaDatos', filas: [['Ganados (3 puntos)', g], ['Empatados (1 punto)', e]] }],
        operaciones: [
          op('multiplicacion', [g, 3], POR_QUE.repetir, { pregunta: '¿Cuántos puntos dan los partidos ganados?' }),
          op('suma', ['$0', e], POR_QUE.juntar, { pregunta: 'Ahora súmale los puntos de los empates.' })
        ],
        respuesta: r => `Tiene ${r} puntos.`
      };
    }),
    P('futbol-estadio', 'futbol', 'u12', () => {
      const f = U.azar(12, 40), s = U.azar(15, 60);
      return {
        texto: `Una tribuna del estadio tiene ${f} filas y en cada fila hay ${s} sillas. ¿Cuántas personas caben sentadas?`,
        visual: [{ tipo: 'arreglo', filas: Math.min(f, 6), columnas: Math.min(s, 10), emoji: '💺', etiqueta: `${f} filas de ${s} sillas` }],
        operaciones: [op('multiplicacion', [s, f], POR_QUE.repetir)],
        respuesta: r => `Caben ${U.fmt(r)} personas sentadas.`
      };
    }),
    P('futbol-boletas', 'futbol', 'u12', () => {
      const n = U.azar(11, 60), precio = U.elegir([18000, 25000, 32000]);
      return {
        texto: `Cada boleta para el partido cuesta ${$(precio)}. Van ${n} personas del barrio. ¿Cuánto cuestan todas las boletas?`,
        visual: [{ tipo: 'producto', emoji: '🎟️', nombre: 'una boleta', precio }, { tipo: 'personas', cantidad: n }],
        operaciones: [op('multiplicacion', [precio, n], POR_QUE.repetir)],
        respuesta: r => `Todas las boletas cuestan ${$(r)}.`
      };
    }),
    P('futbol-promedio', 'futbol', 'u24', () => {
      const k = U.azar(3, 5), datos = Array.from({ length: k }, () => U.azar(0, 6));
      const total = datos.reduce((a, b) => a + b, 0);
      if (total === 0 || total % k !== 0) return null;
      return {
        texto: `En los últimos ${k} partidos tu equipo hizo estos goles: ${datos.join(', ')}. ¿Cuál es el promedio de goles por partido?`,
        visual: [{ tipo: 'barras', valores: datos, etiqueta: 'goles' }],
        operaciones: [op('cadena:promedio', [datos, 'goles'], 'El promedio se halla sumando todo y repartiendo en partes iguales.')],
        respuesta: r => `El promedio es ${r} goles por partido.`
      };
    }),
    P('futbol-tiempo', 'futbol', 'u15', () => {
      const d = U.elegir([2, 3, 5, 6, 9, 10]), n = U.azar(1, d - 1);
      if (U.mcd(n, d) !== 1) return null;
      return {
        texto: `Un partido de fútbol dura 90 minutos. ¿Cuántos minutos son [${n}/${d}] del partido?`,
        visual: [{ tipo: 'fraccion', n, d, forma: 'barra' }],
        operaciones: [op('cadena:fraccionDeCantidad', [n, d, 90, '⏱️'], `[${n}/${d}] de 90: se divide entre ${d} y se toman ${n} partes.`)],
        respuesta: r => `Son ${r} minutos.`
      };
    }),
    P('futbol-camisetas', 'futbol', 'u13', () => {
      const k = U.azar(3, 8), q = U.azar(11, 40);
      return {
        texto: `La escuela de fútbol compró ${k * q} camisetas para repartir por igual entre ${k} equipos. ¿Cuántas camisetas recibe cada equipo?`,
        visual: [{ tipo: 'reparto', total: k * q, entre: k, emoji: '👕' }],
        operaciones: [op('division', [k * q, k], POR_QUE.repartir)],
        respuesta: r => `Cada equipo recibe ${r} camisetas.`
      };
    }),

    // ---------------- Copas del Mundo (datos reales en MM.DATOS.MUNDIAL) ----------------
    P('mundial-anios', 'mundial', 'u05', () => {
      const M = D.MUNDIAL, anio = U.elegir(M.anios.filter(a => a > 1930));
      return {
        texto: `El primer Mundial se jugó en ${M.primero.anio}, en ${M.primero.sede}. ¿Cuántos años pasaron hasta el Mundial de ${anio}?`,
        visual: [{ tipo: 'recta', min: 1930, max: anio, marca: anio, etiquetas: true }],
        operaciones: [op('resta', [anio, 1930], 'Para saber cuánto tiempo pasó entre dos años, al año más reciente le quitas el más antiguo.')],
        respuesta: r => `Pasaron ${r} años.`
      };
    }),
    P('mundial-copas', 'mundial', 'u01', () => {
      const [a, b] = U.barajar(D.MUNDIAL.titulosHasta2022).slice(0, 2).sort((x, y) => y[1] - x[1]);
      if (a[1] === b[1]) return null;
      return {
        texto: `Hasta el Mundial de 2022, ${a[0]} había ganado ${a[1]} Copas del Mundo y ${b[0]} había ganado ${b[1]}. ¿Cuántas más tenía ${a[0]}?`,
        visual: [{ tipo: 'objetos', emoji: '🏆', cantidad: a[1], etiqueta: a[0] }, { tipo: 'objetos', emoji: '🏆', cantidad: b[1], etiqueta: b[0] }],
        operaciones: [op('resta', [a[1], b[1]], POR_QUE.diferencia, { emoji: '🏆' })],
        respuesta: r => `${a[0]} tenía ${r} ${r === 1 ? 'copa' : 'copas'} más.`
      };
    }),
    P('mundial-cada4', 'mundial', 'u07', () => {
      const k = U.azar(2, 9);
      return {
        texto: `El Mundial se juega cada 4 años y hubo uno en 2026. Si se sigue jugando igual, ¿en qué año será el Mundial que viene ${k} Mundiales después?`,
        visual: [{ tipo: 'serie', valores: [2026, 2030, 2034, '…'] }],
        operaciones: [
          op('multiplicacion', [4, k], POR_QUE.repetir, { pregunta: `Primero: ¿cuántos años son ${k} saltos de 4?` }),
          op('suma', [2026, '$0'], 'Después se cuentan esos años desde 2026: se suma.', { pregunta: 'Ahora súmalos a 2026.' })
        ],
        respuesta: r => `Será en el año ${r}.`
      };
    }),
    P('mundial-2026', 'mundial', 'u05', () => {
      const M = D.MUNDIAL, partidos = Math.random() < 0.5;
      const [x, y, que] = partidos ? [M.m2026.partidos, M.m2022.partidos, 'partidos'] : [M.m2026.equipos, M.m2022.equipos, 'selecciones'];
      return {
        texto: `En el Mundial de 2022 hubo ${y} ${que}. En el de 2026, en ${M.m2026.sedes}, hubo ${x}. ¿Cuántos ${que} más hubo en 2026?`,
        visual: [{ tipo: 'tablaDatos', filas: [['Mundial 2022', y], ['Mundial 2026', x]] }],
        operaciones: [op('resta', [x, y], POR_QUE.diferencia)],
        respuesta: r => `En 2026 hubo ${r} ${que} más.`
      };
    }),
    P('mundial-grupos', 'mundial', 'u08', () => {
      const M = D.MUNDIAL.m2026;
      return {
        texto: `En el Mundial de 2026 jugaron ${M.equipos} selecciones, repartidas en grupos de ${M.porGrupo}. ¿Cuántos grupos hubo?`,
        visual: [{ tipo: 'grupos', emoji: '🛡️', grupos: M.grupos, porGrupo: M.porGrupo, ocultarGrupos: true }],
        operaciones: [op('division', [M.equipos, M.porGrupo], POR_QUE.agrupar)],
        respuesta: r => `Hubo ${r} grupos.`
      };
    }),
    P('mundial-goleadores', 'mundial', 'u01', () => {
      const M = D.MUNDIAL;
      return {
        texto: `${M.golesRecord.jugador} tiene el récord de goles en Mundiales: ${M.golesRecord.goles}. James Rodríguez hizo ${M.jamesBotaDeOro2014} goles en el Mundial de 2014 y ganó la Bota de Oro. ¿Cuántos goles de diferencia hay entre el récord y los goles de James en 2014?`,
        visual: [{ tipo: 'objetos', emoji: '⚽', cantidad: M.golesRecord.goles, etiqueta: 'récord' }, { tipo: 'objetos', emoji: '⚽', cantidad: M.jamesBotaDeOro2014, etiqueta: 'James 2014' }],
        operaciones: [op('resta', [M.golesRecord.goles, M.jamesBotaDeOro2014], POR_QUE.diferencia, { emoji: '⚽' })],
        respuesta: r => `Hay ${r} goles de diferencia.`
      };
    })
  ];

  // ---------- De operación a ejercicio ----------
  const SIMBOLO = { suma: '+', resta: '−', multiplicacion: '×', division: '÷' };
  function numerosDe(o, previos) {
    return o.numeros.map(x => (typeof x === 'string' && x[0] === '$' ? previos[Number(x.slice(1))] : x));
  }
  function ejercicioDe(o, previos) {
    const ns = numerosDe(o, previos || []);
    if (o.op.indexOf('cadena:') === 0) {
      const ej = MM.motor.cadenas[o.op.slice(7)].apply(null, ns);
      return { ejercicio: ej, valor: /^\d+$/.test(ej.resultado) ? Number(ej.resultado) : ej.resultado };
    }
    const [a, b] = ns.map(Number);
    const mental = ns.length === 2 && (
      (o.op === 'suma' && a + b <= 20) || (o.op === 'resta' && a <= 20) ||
      (o.op === 'multiplicacion' && a <= 10 && b <= 10) || (o.op === 'division' && b <= 10 && a % b === 0 && a / b <= 10));
    if (mental) {
      const ej = MM.motor.cadenas.directa(a, SIMBOLO[o.op], b, o.emoji);
      return { ejercicio: ej, valor: Number(ej.resultado) };
    }
    if (o.op === 'division') {
      const ej = MM.motor.division(String(a), String(b));
      return { ejercicio: ej, valor: Number(ej.resultado.cociente), residuo: Number(ej.resultado.residuo) };
    }
    const ej = o.op === 'suma' ? MM.motor.suma(ns.map(String)) : MM.motor[o.op](String(a), String(b));
    return { ejercicio: ej, valor: Number(String(ej.resultado).replace(',', '.')) };
  }

  // Crea una instancia lista para usar (reintenta si la plantilla devolvió null)
  function crear(plantilla) {
    for (let i = 0; i < 200; i++) {
      const x = plantilla.crear();
      if (x) return Object.assign({ id: plantilla.id, tema: plantilla.tema }, x);
    }
    throw new Error('problema sin instancia válida: ' + plantilla.id);
  }

  MM.problemas = { ejercicioDe, numerosDe, crear, SIMBOLO };
})(globalThis.MM = globalThis.MM || {});
