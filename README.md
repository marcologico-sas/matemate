# MateMate

Aplicación web para aprender y repasar las operaciones de Matemáticas de 3.°, 4.° y 5.° **paso a paso, como en el cuaderno**: sumas con llevada, restas prestando, multiplicación con productos parciales y división en galera. Cada paso se aprueba antes de pasar al siguiente, y si hay un error, un asistente paciente explica qué pasó.

Está pensada para un niño de 10 años que se está reincorporando al colegio, y funciona en el celular y en el computador. Todo está en español de Colombia.

## Qué tiene

- **📚 Aprender**: una ruta gradual (repaso → 3.° → 4.° → 5.°) con 25 unidades y 86 niveles. Cada nivel tiene 4 ejercicios, y el último es un reto sin ayuda.
- **🦖 Entrenar**: problemas de la vida diaria (tienda, vueltas, fútbol, Mundiales) y misiones del mundo dinosaurio (visita al museo, dinoálbum, fiesta, expedición de fósiles, gigantes y récords, viaje en el tiempo, cuidar la manada), resueltos en cinco momentos, con dibujos y voz.
- **🧮 Mi cuaderno**: escribe una operación de la tarea y la resolvemos paso a paso.
- **🦕 Mi dinoálbum**: 40 láminas de dinosaurios y reptiles prehistóricos ordenadas por era, con ficha (dieta, cuándo vivió y su tamaño comparado contigo). Se ganan practicando, sin castigos.
- **Mundo dinosaurio**: Rex 🦖 es el guía; la ruta va del nido al Triásico, Jurásico y Cretácico; rango de la expedición por estrellas (🥚 → 🦖) y un dato curioso cada día. Medidas y edades son aproximadas (`js/contenido/dinos.js`).
- **📈 Progreso (tutor)**: para el acudiente o el docente.

## Cómo abrirla

- **En el computador**: doble clic en `index.html`. No necesita internet después de cargar.
- **En el celular**: abre el enlace de GitHub Pages y agrégala a la pantalla de inicio.

No hay cuentas ni servidor. El progreso se guarda en el navegador del equipo; en **Ajustes → Tus datos** se puede exportar e importar para cambiar de equipo.

## Tecnología

HTML, CSS y JavaScript puro. Sin frameworks, sin npm, sin compilación. Los archivos de `js/` son scripts clásicos que cuelgan de `globalThis.MM`.

## Pruebas

```bash
node pruebas/correr.js
```

Prueba el motor paso a paso, el currículo, cada plantilla de problema y el reto. Debe terminar en `✓ … todas bien.`

Para revisar la interfaz, sirve la carpeta con un servidor local:

```bash
python3 -m http.server 8080
```

Rutas útiles para probar el reproductor: `#/demo/suma/347/285`, `#/demo/division/7452/23?modo=reto`, `#/demo/cadena/sumaFracciones/1/2/1/3`, `#/demo/visuales`.

## Publicar en GitHub Pages

1. Crear el repositorio y subir el código (`git push`).
2. En GitHub: **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. La app queda en `https://<usuario>.github.io/<repositorio>/`. El archivo `.nojekyll` evita que GitHub procese la carpeta.

Al publicar una versión nueva, sube `?v=1` a `?v=2` en las etiquetas de `index.html` para que los celulares no usen archivos en caché.

## Estructura

```
index.html          la página (carga los scripts en orden)
css/                tokens de color (base.css) y estilos por parte
js/nucleo/          estado (único que toca localStorage), voz, rutas
js/motor/           motor verificado: suma, resta, multiplicación, división, cadenas, asistente
js/contenido/       currículo, generadores, problemas y datos
js/ui/              cuadrícula, teclado, reproductor, visuales, problemas, recompensas
js/pantallas/       una pantalla por archivo
pruebas/correr.js   pruebas del motor y del contenido
plan/               plan de desarrollo, guion por fases y el kit de referencia
```

## Pendientes

- Confirmar contra el PDF oficial del MEN la redacción de los DBA de 3.° 1-3, 4.° 8 y 5.° 11 (ver `plan/01`).
- Probar con el niño y anotar dónde se traba.
- Elegir la licencia del proyecto (por ahora, ninguna).

## Usar sin internet

Hay dos formas, y las dos piden internet **una sola vez**:

1. **App instalable (recomendada).** Abrir https://marcologico-sas.github.io/matemate/ en el celular. En Android, menú ⋮ de Chrome → «Instalar aplicación» (o el botón «📲 Instalar» de ⚙️ Ajustes cuando Chrome lo ofrece). En iPhone, Safari → Compartir → «Agregar a inicio». Queda un ícono 🦖 que abre sin internet y guarda el progreso. La guarda `sw.js` al abrir la página; cuando hay internet trae las novedades sola.
2. **Archivo único.** ⚙️ Ajustes → «📥 Descargar archivo sin conexión» baja `matemate-offline.html` (ver abajo).

## Versión sin conexión (un solo archivo)

`matemate-offline.html` es la misma app en un solo archivo, sin internet: todo el CSS y el JS van adentro (solo cambia la fuente, que usa la del sistema). La versión original (`index.html` y sus carpetas) no cambia.

- **Generarla de nuevo** después de cada cambio: `node herramientas/empaquetar.js`.
- **Usarla en un celular (recomendado):** pasar el archivo al teléfono (cable, correo, Drive o WhatsApp como documento) y abrirlo con el navegador. En Android, desde la app Archivos → abrir con Chrome. Así guarda el progreso.
- **Pegarla como texto:** también funciona si se abre como `data:` (por ejemplo, pegando el contenido en una herramienta que lo convierta). Pero en ese caso el navegador no deja guardar: la app lo avisa y el progreso se pierde al cerrar.
- En iPhone, Archivos solo muestra una vista previa sin JavaScript; hay que abrirla desde una app que ejecute HTML, o usar la página de GitHub Pages.

