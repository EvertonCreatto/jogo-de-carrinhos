// Funciona sem internet: tenta a rede e, se falhar, usa a cópia guardada.
const NOME = 'carrinhos-20261226114535', ARQ = ['./', 'manifest.json', 'icone.png', 'js/arte.js', 'js/som.js', 'js/carro.js', 'js/jogo.js', ...['fazenda', 'colmeia', 'praia', 'doces', 'neve', 'mar', 'espaco'].map(m => `js/mundos/${m}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('carrinhos-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(NOME).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
