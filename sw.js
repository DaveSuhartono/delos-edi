/*
 * Service worker of the EDI launcher. Keeps the launcher's own files so the installed app opens even
 * without a signal; EDI itself (script.google.com) is never cached and always loads live. The site
 * (davesuhartono.github.io) also hosts EDI Beta, so only this launcher's own caches (edi-launcher-…) are removed.
 * Change CACHE when the launcher's files change, so phones drop the old copy.
 */
const CACHE = 'edi-launcher-v6'; // v6: removes only its own caches (EDI Beta keeps its copy); fresh files at install
const FILES = ['./', 'index.html', 'launcher.css', 'launcher.js', 'manifest.webmanifest',
  'edi-app-icon.png', 'edi-app-icon-512.png'];

// From the network, not the browser's HTTP cache (GitHub Pages lets it keep files 10 minutes after an upload).
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('edi-launcher-') && key !== CACHE)
    .map(key => caches.delete(key)))));
});

// Network first (so an update shows at once), the cached copy when offline. Other sites are left alone.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
