/* Deuxième touche : cache hors ligne (version installée seulement). */
const V = 'dt-2026-12-26-b';
const CORE = ['./', 'index.html', 'css/app.css', 'css/fonts.css', 'vendor/three.min.js', 'js/config.js', 'js/engine.js', 'js/techniques.js', 'js/content.js', 'js/store.js', 'js/ui.js', 'js/v-home.js', 'js/v-tech.js', 'js/v-jeu.js', 'js/v-seances.js', 'js/v-moi.js', 'js/v-video.js', 'js/v-strategie.js', 'js/app.js',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2', 'fonts/caveat-latin-700-normal.woff2', 'icons/icon-192.png', 'manifest.webmanifest'];
/* 'reload' : prendre les fichiers sur le serveur, pas une copie encore fraîche dans le navigateur. */
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
/* Le domaine est partagé avec d'autres applis : n'effacer que les anciens caches de celle-ci. */
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dt-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === self.location.origin) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); } return r; })));
});
