// Igra radi i bez interneta: cela verzija se preuzme odjednom, a koristi se od sledećeg otvaranja, pa se stari i novi fajlovi nikad ne mešaju.
const VERZIJA = '3f31865734', KES = 'granpri-' + VERZIJA, PISMA = 'granpri-pisma';      // VERZIJA se menja sa svakom izmenom igre; tačnu ispisuje alati/sw-test.js
importScripts('podaci.js?v=' + VERZIJA);
const FAJLOVI = ['./', 'stil.css', 'three.min.js', 'podaci.js', 'putanja.js', 'voznja.js', 'bolid.js', 'staza.js', 'zvuk.js', 'igra.js', 'meni.js', 'motor-visoki-1.wav', 'motor-visoki-2.wav', 'motor-niski.wav', 'klizanje.wav', 'kocenje.wav', 'sljunak.wav', 'publika.wav', 'udar-lak.wav', 'udar-jak.wav', 'udar-lom.wav', 'doskok.wav', 'fijuk.wav',
  ...STAZE.flatMap(s => [`slike/${s.id}.jpg`, `slike/${s.id}-obicno.jpg`])];
addEventListener('install', e => e.waitUntil(caches.open(KES).then(k => Promise.all(FAJLOVI.map(async f => { const o = await fetch(f + '?v=' + VERZIJA, { cache: 'reload' }); if (!o.ok) throw Error(f + ' ' + o.status); await k.put(f, o); })))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('granpri') && n !== KES && n !== PISMA).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const svoj = new URL(e.request.url).origin === location.origin, k = await caches.open(svoj ? KES : PISMA), imam = await k.match(e.request, { ignoreSearch: svoj }); if (imam) return imam;
    const o = await fetch(e.request); if (!svoj && o.ok) await k.put(e.request, o.clone()); return o;
  })());
});
