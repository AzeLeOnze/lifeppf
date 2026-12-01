// LifePPF 0.4.3 : cache hors ligne. Fabrication 20261201-044957 (change à chaque fois, pour que les mises à jour arrivent).
const VERSION = 'lifeppf-20261201-044957';
const FONTS = 'lifeppf-fonts';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png?v=1',
  './icons/icon-512.png?v=1',
  './icons/icon-maskable-512.png?v=1',
  './icons/apple-touch-icon.png?v=1',
  './js/util.js?v=0.4.3',
  './js/data.js?v=0.4.3',
  './js/content.js?v=0.4.3',
  './js/game.js?v=0.4.3',
  './js/mots.js?v=0.4.3',
  './js/actions.js?v=0.4.3',
  './js/events.js?v=0.4.3',
  './js/qte.js?v=0.4.3',
  './art/perso/manifest.js?v=0.4.3',
  './js/portrait.js?v=0.4.3',
  './js/audio.js?v=0.4.3',
  './js/ui.js?v=0.4.3',
  './js/sync.js?v=0.4.3',
  './js/main.js?v=0.4.3'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Ne supprime que les caches de LifePPF : les autres jeux d'azeleonze.github.io partagent le même stockage.
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.indexOf('lifeppf-') === 0 && k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (req.mode === 'navigate') {          // la page : réseau d'abord (mises à jour), sinon la copie hors ligne
      e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html')));
      return;
    }
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {   // polices gardées après la 1re visite
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(r => r || fetch(req).then(res => { c.put(req, res.clone()); return res; }))));
  }
});