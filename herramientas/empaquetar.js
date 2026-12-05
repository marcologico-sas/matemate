/* MateMate · herramientas/empaquetar.js
   Arma la versión sin conexión: un solo archivo (matemate-offline.html) con todo el CSS y
   el JS de index.html metido adentro, en el mismo orden. No cambia la app original.
   Quita la fuente de Google (sin internet se usa la fuente del sistema).
   Uso:  node herramientas/empaquetar.js        (volver a correrlo tras cada cambio) */
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const SALIDA = path.join(RAIZ, 'matemate-offline.html');
const leer = ruta => fs.readFileSync(path.join(RAIZ, ruta.split('?')[0]), 'utf8');

let html = leer('index.html');

// Fuentes de Google: fuera (necesitan internet)
html = html.replace(/\s*<link rel="preconnect"[^>]*>/g, '')
  .replace(/\s*<link rel="stylesheet" href="https:\/\/fonts[^>]*>/g, '');

// App instalable: manifiesto e ícono de iPhone no aplican a un archivo suelto
html = html.replace(/\s*<link rel="(manifest|apple-touch-icon)"[^>]*>/g, '')
  .replace(/\s*<meta name="apple-mobile-web-app-[^>]*>/g, '');

// Hojas de estilo locales → <style>
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, ruta) =>
  `<style>/* ${ruta.split('?')[0]} */\n${leer(ruta)}</style>`);

// Scripts locales → <script> en línea (se protege "</script" por si aparece en un texto)
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, ruta) =>
  `<script>/* ${ruta.split('?')[0]} */\n${leer(ruta).replace(/<\/script/gi, '<\\/script')}</script>`);

// Aviso de versión y fecha en la cabecera
const hoy = new Date().toISOString().slice(0, 10);
html = html.replace('<head>', `<head>\n  <!-- MateMate sin conexión · generado ${hoy} con herramientas/empaquetar.js. No editar a mano. -->`);

if (/<(script|link)[^>]+(src|href)="(?!data:)[^"]+"/.test(html)) {
  console.error('✗ Quedó un archivo externo sin meter en el HTML.');
  process.exit(1);
}
fs.writeFileSync(SALIDA, html);
console.log(`✓ ${path.basename(SALIDA)} · ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
