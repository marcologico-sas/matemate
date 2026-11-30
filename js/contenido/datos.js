/* MateMate · contenido/datos.js
   Datos fijos: productos de la tienda, billetes y monedas de Colombia, láminas del álbum
   y datos de fútbol verificados. Precios aproximados (pesos colombianos, 2026), siempre
   múltiplos de 100 para que las cuentas sean limpias. Sin marcas comerciales. */
(function (MM) {
  'use strict';
  const prod = (id, emoji, uno, varios, precio) => ({ id, emoji, uno, varios, precio });

  MM.DATOS = {
    PRODUCTOS: [
      prod('pan', '🥖', 'un pan', 'panes', 700),
      prod('leche', '🥛', 'una bolsa de leche', 'bolsas de leche', 4200),
      prod('huevo', '🥚', 'un huevo', 'huevos', 600),
      prod('arroz', '🍚', 'una libra de arroz', 'libras de arroz', 2800),
      prod('jugo', '🧃', 'un jugo', 'jugos', 1800),
      prod('gaseosa', '🥤', 'una gaseosa', 'gaseosas', 3200),
      prod('chocolatina', '🍫', 'una chocolatina', 'chocolatinas', 2000),
      prod('papas', '🥔', 'un paquete de papas', 'paquetes de papas', 2500),
      prod('galletas', '🍪', 'un paquete de galletas', 'paquetes de galletas', 1900),
      prod('banano', '🍌', 'un banano', 'bananos', 400),
      prod('manzana', '🍎', 'una manzana', 'manzanas', 1500),
      prod('arepa', '🌽', 'una arepa', 'arepas', 1000),
      prod('helado', '🍦', 'un helado', 'helados', 2500),
      prod('lapiz', '✏️', 'un lápiz', 'lápices', 1200),
      prod('cuaderno', '📓', 'un cuaderno', 'cuadernos', 4500),
      prod('colores', '🖍️', 'una caja de colores', 'cajas de colores', 8500)
    ],
    // Dinero colombiano en circulación (se dibuja con CSS: monedas redondas, billetes rectangulares)
    MONEDAS: [50, 100, 200, 500, 1000],
    BILLETES: [2000, 5000, 10000, 20000, 50000, 100000],
    SOBRE_LAMINAS: { emoji: '🃏', precio: 3000, laminas: 5 },
    BOLETA_FUTBOL: { emoji: '🎟️', precio: 25000 },
    BALON: { emoji: '⚽', precio: 45000 },

    // Datos reales usados en problemas del Mundial. Solo hechos verificados hasta 2022 y el formato de 2026.
    MUNDIAL: {
      primero: { anio: 1930, sede: 'Uruguay', campeon: 'Uruguay' },
      anios: [1930, 1950, 1970, 1986, 1994, 2002, 2010, 2014, 2018, 2022, 2026],
      titulosHasta2022: [['Brasil', 5], ['Alemania', 4], ['Italia', 4], ['Argentina', 3], ['Francia', 2], ['Uruguay', 2], ['Inglaterra', 1], ['España', 1]],
      m2022: { sede: 'Catar', equipos: 32, partidos: 64, campeon: 'Argentina' },
      m2026: { sedes: 'Canadá, Estados Unidos y México', equipos: 48, grupos: 12, porGrupo: 4, partidos: 104 },
      golesRecord: { jugador: 'Miroslav Klose', goles: 16 },
      jamesBotaDeOro2014: 6,
      colombiaParticipacionesHasta2018: [1962, 1990, 1994, 1998, 2014, 2018]
    }
  };

  // Álbum anterior (jugadores animales). dinos.js lo reemplaza por el dinoálbum.
  // Álbum: 40 láminas de jugadores animales (emojis de Unicode 11 o anterior, se ven en casi todos los equipos).
  const ANIMALES = [['🐯', 'Tigre'], ['🦁', 'León'], ['🐻', 'Oso'], ['🐼', 'Panda'], ['🐨', 'Koala'], ['🐸', 'Rana'], ['🐵', 'Mico'], ['🦊', 'Zorro'],
    ['🐺', 'Lobo'], ['🐗', 'Jabalí'], ['🐴', 'Caballo'], ['🦄', 'Unicornio'], ['🐝', 'Abeja'], ['🐞', 'Mariquita'], ['🐢', 'Tortuga'], ['🐙', 'Pulpo'],
    ['🦀', 'Cangrejo'], ['🐬', 'Delfín'], ['🐳', 'Ballena'], ['🦈', 'Tiburón'], ['🐊', 'Caimán'], ['🦒', 'Jirafa'], ['🦓', 'Cebra'], ['🦘', 'Canguro'],
    ['🐘', 'Elefante'], ['🦏', 'Rinoceronte'], ['🦛', 'Hipopótamo'], ['🐪', 'Camello'], ['🦙', 'Llama'], ['🦉', 'Búho'], ['🦅', 'Cóndor'], ['🦜', 'Guacamaya'],
    ['🦚', 'Pavo real'], ['🐧', 'Pingüino'], ['🐿️', 'Ardilla'], ['🦔', 'Erizo'], ['🐇', 'Conejo'], ['🐓', 'Gallo'], ['🦌', 'Venado'], ['🐆', 'Jaguar']];
  const POSICIONES = ['Arquero', 'Defensa', 'Volante', 'Delantero', 'Capitán'];
  MM.DATOS.LAMINAS = ANIMALES.map(([emoji, nombre], i) => ({ n: i + 1, emoji, nombre, posicion: POSICIONES[i % POSICIONES.length] }));
})(globalThis.MM = globalThis.MM || {});
