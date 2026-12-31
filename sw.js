// Igra radi i bez interneta: cela verzija se preuzme odjednom, a koristi se od sledećeg otvaranja, pa se stari i novi
// fajlovi nikad ne mešaju.
const VERZIJA = '4f1a2520a2';
const KES = 'granpri-' + VERZIJA; // VERZIJA se menja sa svakom izmenom igre; tačnu ispisuje alati/sw-test.js
importScripts('podaci.js?v=' + VERZIJA);

const FAJLOVI = [
  './',
  'stil.css',
  'slova-500.woff2',
  'slova-500-ext.woff2',
  'slova-700.woff2',
  'slova-700-ext.woff2',
  'slova-800.woff2',
  'slova-800-ext.woff2',
  'three.min.js',
  'podaci.js',
  'putanja.js',
  'voznja.js',
  'bolid.js',
  'staza.js',
  'zvuk.js',
  'igra.js',
  'dodela.js',
  'meni.js',
  'motor-visoki-1.wav',
  'motor-visoki-2.wav',
  'motor-niski.wav',
  'klizanje.wav',
  'kocenje.wav',
  'sljunak.wav',
  'publika.wav',
  'udar-lak.wav',
  'udar-jak.wav',
  'udar-lom.wav',
  'doskok.wav',
  'fijuk.wav',
  ...STAZE.flatMap(s => [`slike/${s.id}.jpg`, `slike/${s.id}-obicno.jpg`]),
];

addEventListener('install', e =>
  e.waitUntil(
    caches.open(KES).then(k =>
      Promise.all(
        FAJLOVI.map(async f => {
          const o = await fetch(f + '?v=' + VERZIJA, { cache: 'reload' });
          if (!o.ok) throw Error(f + ' ' + o.status);
          await k.put(f, o);
        }),
      ),
    ),
  ),
);

addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(l => Promise.all(l.filter(n => n.startsWith('granpri') && n !== KES).map(n => caches.delete(n))))
      .then(() => clients.claim()),
  ),
);

addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;

  e.respondWith(
    caches
      .open(KES)
      .then(k => k.match(e.request, { ignoreSearch: true }))
      .then(o => o || fetch(e.request)),
  );
});
