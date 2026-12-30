// Igra radi i bez interneta: sve se čuva pri prvom otvaranju. Dok ima mreže, prednost ima nova verzija; posle 4 s čekanja uzima se sačuvana.
importScripts('podaci.js');
const KES = 'granpri', FAJLOVI = ['./', 'stil.css', 'three.min.js', 'podaci.js', 'putanja.js', 'voznja.js', 'bolid.js', 'staza.js', 'zvuk.js', 'igra.js', 'meni.js', 'motor-visoki-1.wav', 'motor-visoki-2.wav', 'motor-niski.wav',
  ...STAZE.flatMap(s => [`slike/${s.id}.jpg`, `slike/${s.id}-obicno.jpg`])];
addEventListener('install', e => e.waitUntil(caches.open(KES).then(k => k.addAll(FAJLOVI)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const mreza = fetch(e.request).then(async o => { if (o.ok || o.type === 'opaque') await (await caches.open(KES)).put(e.request, o.clone()); return o; });
  const staro = () => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
  e.respondWith(Promise.race([mreza.catch(() => null), new Promise(r => setTimeout(r, 4000))]).then(async o => o || await staro() || mreza));
  e.waitUntil(mreza.catch(() => {}));
});
