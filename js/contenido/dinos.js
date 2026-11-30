/* MateMate · contenido/dinos.js
   Mundo de los dinosaurios: las 40 láminas del dinoálbum (en orden del tiempo), las eras,
   datos curiosos, rangos por estrellas y la tienda del museo.
   Medidas y edades son APROXIMADAS (valores de divulgación muy citados, redondeados) y se
   dicen siempre con "unos". Los precios del museo son inventados y múltiplos de 100.
   Se carga después de datos.js: reemplaza MM.DATOS.LAMINAS. */
(function (MM) {
  'use strict';
  const D = MM.DATOS;

  // Eras en millones de años atrás (Escala de tiempo geológico, ICS)
  D.ERAS = [
    { id: 'triasico', nombre: 'Triásico', desde: 252, hasta: 201, icono: '🦎' },
    { id: 'jurasico', nombre: 'Jurásico', desde: 201, hasta: 145, icono: '🦕' },
    { id: 'cretacico', nombre: 'Cretácico', desde: 145, hasta: 66, icono: '🦖' },
    { id: 'despues', nombre: 'Después de los dinosaurios', desde: 66, hasta: 0, icono: '🐍' }
  ];
  D.eraDe = hace => D.ERAS.find(e => hace <= e.desde && hace > e.hasta) || D.ERAS[D.ERAS.length - 1];

  // [emoji, nombre, era, dieta, largo en metros (null = sin dato seguro), hace (millones de años, aprox.), nota]
  // Emojis: 🦖 dinosaurios de dos patas, 🦕 de cuatro patas, 🪶 con plumas, 🦇 reptiles voladores,
  // 🐬 🐢 reptiles marinos, 🐊 parientes de los cocodrilos, 🐍 serpiente.
  const FICHAS = [
    ['🦖', 'Eoraptor', 'triasico', 'omnívoro', 1, 231],
    ['🦖', 'Celofisis', 'triasico', 'carnívoro', 3, 210],
    ['🦕', 'Plateosaurio', 'triasico', 'herbívoro', 8, 210],
    ['🐊', 'Postosuchus', 'triasico', 'carnívoro', 4, 215, 'Pariente de los cocodrilos'],
    ['🦖', 'Dilofosaurio', 'jurasico', 'carnívoro', 7, 190],
    ['🐬', 'Ictiosaurio', 'jurasico', 'carnívoro', 2, 195, 'Reptil marino'],
    ['🐢', 'Plesiosaurio', 'jurasico', 'carnívoro', 3, 190, 'Reptil marino'],
    ['🦖', 'Alosaurio', 'jurasico', 'carnívoro', 9, 150],
    ['🦖', 'Ceratosaurio', 'jurasico', 'carnívoro', 6, 150],
    ['🦖', 'Compsognato', 'jurasico', 'carnívoro', 1, 150],
    ['🦕', 'Estegosaurio', 'jurasico', 'herbívoro', 9, 150],
    ['🦕', 'Braquiosaurio', 'jurasico', 'herbívoro', 22, 150],
    ['🦕', 'Diplodoco', 'jurasico', 'herbívoro', 26, 150],
    ['🦕', 'Apatosaurio', 'jurasico', 'herbívoro', 22, 150],
    ['🪶', 'Arqueoptérix', 'jurasico', 'carnívoro', null, 150, 'Dinosaurio con plumas'],
    ['🦇', 'Pterodáctilo', 'jurasico', 'carnívoro', null, 150, 'Reptil volador'],
    ['🦕', 'Iguanodonte', 'cretacico', 'herbívoro', 10, 125],
    ['🦕', 'Padillasaurio', 'cretacico', 'herbívoro', null, 125, 'Hallado en Villa de Leyva, Colombia'],
    ['🦖', 'Deinonico', 'cretacico', 'carnívoro', 3, 115],
    ['🦖', 'Espinosaurio', 'cretacico', 'carnívoro', 15, 97],
    ['🦕', 'Argentinosaurio', 'cretacico', 'herbívoro', 35, 95],
    ['🦖', 'Giganotosaurio', 'cretacico', 'carnívoro', 12, 98],
    ['🦕', 'Patagotitán', 'cretacico', 'herbívoro', 37, 101],
    ['🐬', 'Mosasaurio', 'cretacico', 'carnívoro', 15, 70, 'Reptil marino'],
    ['🦇', 'Pteranodonte', 'cretacico', 'carnívoro', null, 85, 'Reptil volador'],
    ['🦕', 'Maiasaura', 'cretacico', 'herbívoro', 9, 76],
    ['🦖', 'Velociraptor', 'cretacico', 'carnívoro', 2, 75],
    ['🦕', 'Protoceratops', 'cretacico', 'herbívoro', 2, 75],
    ['🦖', 'Oviraptor', 'cretacico', 'omnívoro', 2, 75],
    ['🦖', 'Gallimimo', 'cretacico', 'omnívoro', 6, 70],
    ['🦖', 'Therizinosaurio', 'cretacico', 'herbívoro', 10, 70],
    ['🦕', 'Parasaurolofo', 'cretacico', 'herbívoro', 10, 75],
    ['🐊', 'Deinosuchus', 'cretacico', 'carnívoro', 10, 80, 'Pariente de los cocodrilos'],
    ['🦖', 'Carnotaurio', 'cretacico', 'carnívoro', 8, 71],
    ['🦕', 'Anquilosaurio', 'cretacico', 'herbívoro', 8, 67],
    ['🦕', 'Paquicefalosaurio', 'cretacico', 'herbívoro', 5, 67],
    ['🦇', 'Quetzalcoatlus', 'cretacico', 'carnívoro', null, 68, 'Reptil volador'],
    ['🦕', 'Triceratops', 'cretacico', 'herbívoro', 9, 67],
    ['🦖', 'Tiranosaurio rex', 'cretacico', 'carnívoro', 12, 67],
    ['🐍', 'Titanoboa', 'despues', 'carnívoro', 13, 60, 'Hallada en La Guajira, Colombia']
  ];
  const DIETA = { carnívoro: '🥩', herbívoro: '🌿', omnívoro: '🍽️' };

  D.DINOS = FICHAS.map(([emoji, nombre, era, dieta, largo, hace, nota], i) => ({
    n: i + 1, emoji, nombre, era, dieta, largo, hace, nota: nota || '',
    eraNombre: D.ERAS.find(e => e.id === era).nombre,
    dietaIcono: DIETA[dieta],
    // texto corto que se ve en la lámina (reemplaza la "posición" del álbum de fútbol)
    posicion: `${D.ERAS.find(e => e.id === era).nombre} · ${DIETA[dieta]} ${dieta}`
  }));
  D.LAMINAS = D.DINOS;

  // Nombres para los problemas: los que tienen largo seguro y son dinosaurios (no marinos ni voladores)
  D.DINOS_MEDIBLES = D.DINOS.filter(d => d.largo && !d.nota);
  // Envergadura (de ala a ala), aproximada
  D.ALAS = { Quetzalcoatlus: 10, Pteranodonte: 7 };
  // Tu tamaño de referencia en los dibujos de tamaño (un niño o niña de 10 años mide cerca de 1,4 m)
  D.TU_ALTURA = 1.4;

  D.DATOS_DINO = [
    'El T. rex vivió más cerca de nuestra época que del Estegosaurio.',
    'Los dinosaurios que no volaban desaparecieron hace unos 66 millones de años, cuando cayó un asteroide gigante.',
    'Las aves son dinosaurios: las gallinas y las palomas son parientes del T. rex.',
    'Los pterosaurios, como el Quetzalcoatlus, volaban, pero no eran dinosaurios.',
    'El Quetzalcoatlus medía unos 10 metros de ala a ala, casi como una avioneta.',
    'En Villa de Leyva (Boyacá) se encontró el Padillasaurio, un dinosaurio de cuello largo.',
    'La Titanoboa vivió en La Guajira, Colombia, después de los dinosaurios. Medía unos 13 metros.',
    'El Velociraptor era del tamaño de un pavo y tenía plumas.',
    'La palabra dinosaurio quiere decir «lagarto terrible».',
    'Los dinosaurios ponían huevos, como las aves y los cocodrilos de hoy.',
    'El Espinosaurio pasaba mucho tiempo en el agua y comía peces.',
    'La era de los dinosaurios tiene tres períodos: Triásico, Jurásico y Cretácico.',
    'El Argentinosaurio es uno de los animales más grandes que han caminado sobre la Tierra.',
    'Maiasaura quiere decir «lagarto buena madre»: se encontraron sus nidos con crías.',
    'El Triceratops tenía tres cuernos: uno sobre la nariz y dos sobre los ojos.',
    'Un fósil se forma cuando unos restos quedan enterrados y, en millones de años, se vuelven piedra.',
    'Quien estudia los fósiles trabaja en la paleontología.',
    'El Anquilosaurio tenía una cola con un mazo de hueso para defenderse.'
  ];

  // Rangos de la expedición según las estrellas ganadas
  D.RANGOS = [
    { desde: 0, nombre: 'Huevo', icono: '🥚' },
    { desde: 10, nombre: 'Cría', icono: '🐣' },
    { desde: 30, nombre: 'Rastreo de huellas', icono: '🐾' },
    { desde: 60, nombre: 'Excavación', icono: '🦴' },
    { desde: 100, nombre: 'Paleontología', icono: '⛏️' },
    { desde: 160, nombre: 'Leyenda T. rex', icono: '🦖' }
  ];
  D.rangoDe = estrellas => {
    const i = D.RANGOS.filter(r => estrellas >= r.desde).length - 1;
    return { actual: D.RANGOS[i], siguiente: D.RANGOS[i + 1] || null };
  };

  const prod = (id, emoji, uno, varios, precio) => ({ id, emoji, uno, varios, precio });
  D.MUSEO = {
    ENTRADA_NINOS: 8000,
    ENTRADA_ADULTOS: 15000,
    PRODUCTOS: [
      prod('juguete', '🦖', 'un T. rex de juguete', 'T. rex de juguete', 15000),
      prod('peluche', '🦕', 'un peluche de diplodoco', 'peluches de diplodoco', 24000),
      prod('kit', '⛏️', 'un kit de excavación', 'kits de excavación', 18000),
      prod('libro', '📘', 'un libro de dinosaurios', 'libros de dinosaurios', 22000),
      prod('afiche', '🖼️', 'un afiche del museo', 'afiches del museo', 6000),
      prod('huevo', '🥚', 'un huevo sorpresa', 'huevos sorpresa', 4000),
      prod('gorra', '🧢', 'una gorra de dinosaurio', 'gorras de dinosaurio', 12000),
      prod('stickers', '🦴', 'un paquete de stickers de fósiles', 'paquetes de stickers', 3500)
    ]
  };
})(globalThis.MM = globalThis.MM || {});
