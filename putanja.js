// Računanje staze: ravnomerni uzorci, krivina, trkačka linija. Bez crtanja.
const POLA = 10, ZID = 15.5, KORAK = 4, MIN_R = 30;
const mod = (a, n) => ((a % n) + n) % n;
const ugao = a => { a = mod(a + Math.PI, 2 * Math.PI); return a - Math.PI; };
const stegni = (x, a, b) => x < a ? a : x > b ? b : x;
const slucaj = seme => () => { seme = (seme + 0x6D2B79F5) | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function ravnomerno(p) {
  const n = p.length, d = [0];
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; d.push(d[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const duz = d[n], m = Math.round(duz / KORAK), r = [];
  for (let i = 0, j = 0; i < m; i++) {
    const s = duz * i / m; while (d[j + 1] < s) j++;
    const t = (s - d[j]) / (d[j + 1] - d[j] || 1), a = p[j], b = p[(j + 1) % n];
    r.push([0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t));
  }
  return r;
}
const krivina = (p, i, s = 2) => {
  const n = p.length, a = p[mod(i - s, n)], b = p[i], c = p[(i + s) % n];
  return -ugao(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])) / Math.hypot(c[0] - b[0], c[1] - b[1]);
};
const poravnaj = p => p.map((q, i) => { const a = p[mod(i - 1, p.length)], b = p[(i + 1) % p.length]; return q.map((v, k) => v / 2 + (a[k] + b[k]) / 4); });

function obris(def) {                                             // staza bez trkačke linije, dovoljna za sličicu
  const T = def.tacke.map(([x, z, y = 0]) => [x * 10, z * 10, y * 1.6]), n = T.length;
  let p = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < 20; j++) {
    const t = j / 20, [a, b, c, d] = [-1, 0, 1, 2].map(o => T[mod(i + o, n)]);
    p.push([0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
  }
  p = ravnomerno(p);
  for (let k = 0; k < 6; k++) p = poravnaj(p);
  for (let k = 0; k < 300 && p.some((_, i) => Math.abs(krivina(p, i)) > 1 / MIN_R); k++) p = poravnaj(p);   // ublaži preoštre krivine
  p = ravnomerno(p);
  const N = p.length, S = { N, duz: 0, x: [], y: [], z: [], h: [], k: [], linija: [], kl: [] };
  for (let i = 0; i < N; i++) {
    const a = p[mod(i - 1, N)], b = p[(i + 1) % N];
    S.x.push(p[i][0]); S.z.push(p[i][1]); S.y.push(p[i][2]);
    S.h.push(Math.atan2(b[0] - a[0], b[1] - a[1])); S.k.push(krivina(p, i));
  }
  S.duz = N * KORAK; return S;
}

function uzorkuj(def) {
  const S = obris(def), N = S.N;
  // Trkačka linija: elastična traka koja se savija što manje, u granicama puta.
  let L = new Array(N).fill(0); const gr = POLA - 1.7;
  const tac = i => { i = mod(i, N); return [S.x[i] - Math.cos(S.h[i]) * L[i], S.z[i] + Math.sin(S.h[i]) * L[i]]; };
  for (let k = 0; k < 500; k++) for (let i = 0; i < N; i++) {
    const s = k < 250 ? 4 : 1, a = tac(i - 2 * s), b = tac(i - s), c = tac(i + s), d = tac(i + 2 * s);
    const X = (4 * b[0] + 4 * c[0] - a[0] - d[0]) / 6 - S.x[i], Z = (4 * b[1] + 4 * c[1] - a[1] - d[1]) / 6 - S.z[i];
    L[i] = stegni(-X * Math.cos(S.h[i]) + Z * Math.sin(S.h[i]), -gr, gr);
  }
  S.linija = L;
  const lp = L.map((_, i) => [...tac(i), 0]);
  S.kl = L.map((_, i) => krivina(lp, i, 3));
  return S;
}
