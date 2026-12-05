/* MateMate · sw.js
   Service worker de la app instalable: guarda la app en el celular para usarla sin internet.
   - Al instalarse lee index.html y guarda todo lo que carga (CSS, JS, íconos) con su ?v=N.
   - Páginas y .html (index.html, matemate-offline.html): primero la red, si no hay, la copia
     guardada (así llegan las novedades).
   - Lo demás: primero la copia guardada, si no está, la red (y se guarda para la próxima).
   Al cambiar la app basta con subir ?v=N en index.html; no hace falta tocar este archivo. */
'use strict';
const CACHE = 'matemate';
const BASE = ['./', 'index.html', 'matemate-offline.html', 'manifest.webmanifest', 'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/apple-touch-icon.png'];

// Rutas locales que pide index.html (src="…" y href="…" sin http ni data:)
function recursosDe(html) {
  const rutas = [];
  html.replace(/(?:src|href)="([^"#]+)"/g, (_, r) => {
    if (!/^(https?:|data:|\/\/)/.test(r)) rutas.push(r);
  });
  return rutas;
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const html = await (await fetch('index.html', { cache: 'no-cache' })).text();
    await cache.addAll([...new Set(BASE.concat(recursosDe(html)))]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // las fuentes de Google van por su lado
  // Páginas y archivos .html (mismo nombre siempre): primero la red para que lleguen las novedades
  const archivoHtml = /\.html$/.test(url.pathname);
  if (req.mode === 'navigate' || archivoHtml) {
    const clave = archivoHtml ? url.pathname.split('/').pop() : 'index.html';
    e.respondWith((async () => {
      try {
        const resp = await fetch(req);
        if (resp.ok) (await caches.open(CACHE)).put(clave, resp.clone());
        return resp;
      } catch (err) {
        return (await caches.match(clave)) || (await caches.match('index.html')) || (await caches.match('./'));
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const guardada = await caches.match(req);
    if (guardada) return guardada;
    const resp = await fetch(req);
    if (resp.ok) (await caches.open(CACHE)).put(req, resp.clone());
    return resp;
  })());
});
