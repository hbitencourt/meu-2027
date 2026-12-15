// Service worker do Meu 2027: funciona sem internet.
const VERSAO = 'meu2027-v6';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'core.js', 'hoje.js', 'financeiro.js', 'metas.js', 'habitos.js', 'calendario.js', 'faculdade.js', 'saude.js', 'invest.js', 'atividades.js', 'ajustes.js', 'app.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // Arquivos do app: tenta a rede primeiro (para receber atualizações) e usa a cópia guardada sem internet.
    e.respondWith(fetch(req).then(r => {
      if (r && r.ok) { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req.mode === 'navigate' ? 'index.html' : url.pathname.split('/').pop() || 'index.html', c)); }
      return r;
    }).catch(() => caches.match(req.mode === 'navigate' ? 'index.html' : req, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
    return;
  }
  // Fontes: cópia guardada primeiro, atualizando em segundo plano.
  e.respondWith(caches.match(req).then(cached => {
    const rede = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req, c)); } return r; }).catch(() => cached);
    return cached || rede;
  }));
});
