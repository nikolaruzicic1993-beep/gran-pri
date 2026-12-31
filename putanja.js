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
  const S = obris(def), N = S.N; elementi(S, def);
  // Trkačka linija: elastična traka koja se savija što manje, u granicama puta.
  let L = new Array(N).fill(0);
  const tac = i => { i = mod(i, N); return [S.x[i] - Math.cos(S.h[i]) * L[i], S.z[i] + Math.sin(S.h[i]) * L[i]]; };
  for (let k = 0; k < 500; k++) for (let i = 0; i < N; i++) {
    const s = k < 250 ? 4 : 1, a = tac(i - 2 * s), b = tac(i - s), c = tac(i + s), d = tac(i + 2 * s);
    const X = (4 * b[0] + 4 * c[0] - a[0] - d[0]) / 6 - S.x[i], Z = (4 * b[1] + 4 * c[1] - a[1] - d[1]) / 6 - S.z[i];
    const gr = S.pola[i] - 1.7; L[i] = stegni(-X * Math.cos(S.h[i]) + Z * Math.sin(S.h[i]), -gr, gr);
  }
  S.linija = L;
  const lp = L.map((_, i) => [...tac(i), 0]);
  S.kl = L.map((_, i) => krivina(lp, i, 3));
  return S;
}

// ---------- petlje, spirale, skokovi, talasi, mostovi, tuneli i nagnute krivine ----------
// Vožnja se računa na ravnoj stazi (napred i u stranu), a element je način na koji se taj deo puta savija u prostoru.
const meko = t => { t = stegni(t, 0, 1); return t * t * (3 - 2 * t); }, mekse = t => { t = stegni(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); }, PETLJA_R = 15, RAMPA = 60;
const prelaz = (t, duz, m) => { m = Math.min(m, duz * .46); return mekse(t * duz / m) * mekse((1 - t) * duz / m); };      // postepen ulaz i izlaz, najviše m metara
// Za deo elementa t od 0 do 1: X je mesto na ravnoj stazi (m), b u stranu, c uvis, a um i ur su delovi pravca nagore (duž puta i u stranu). e.p je mera iz spiska: ugao, visina ili broj krugova.
// vuca: najmanja brzina (m/s) na elementu, da niko ne ostane na vrhu petlje ili usred skoka.
const ELEMENTI = {
  petlja: { pola: 5.8, zid: 6.9, vuca: 24, putanja(t, duz, { p: n }) {      // ulaz i izlaz su razmaknuti u stranu, da se put ne seče
    const A = duz / 2, o = 2 * Math.PI * PETLJA_R * n, s = t * (duz + o), D = 17 * n; if (s < A) return { X: s, b: -D / 2 * meko(s / A), c: 0, um: 0, ur: 0, uy: 1 };
    if (s > A + o) return { X: s - o, b: D / 2 * (1 - meko((s - o - A) / A)), c: 0, um: 0, ur: 0, uy: 1 };
    const q = (s - A) / PETLJA_R; return { X: A + PETLJA_R * Math.sin(q), b: D * (q / 2 / Math.PI / n - .5), c: PETLJA_R * (1 - Math.cos(q)), um: -Math.sin(q), ur: 0, uy: Math.cos(q) }; } },
  spirala: { pola: 5.8, zid: 6.9, vuca: 24, putanja(t, duz, { p }) {        // p krugova oko ose koja ide pravo, negativno na drugu stranu; podignuta je da ivica ne uđe u zemlju
    const n = Math.abs(p), q = Math.sign(p) * (2 * Math.PI * n * t - Math.sin(2 * Math.PI * t)), r = 8; return { X: t * duz, b: r * Math.sin(q), c: r * (1 - Math.cos(q)) + 3.4 * meko(t * n / .22) * meko((1 - t) * n / .22), um: 0, ur: -Math.sin(q), uy: Math.cos(q) }; } },
  // Let ide po luku koji je isti za svaku brzinu, pa niko ne može da padne u provaliju. Između rampi put nije nacrtan.
  skok: { pola: 8, zid: 9.2, vuca: 42, putanja(t, duz, { p: H }) {
    const X = t * duz, L = duz - 2 * RAMPA, s = 2 * H / RAMPA, x = Math.min(X, duz - X); return { X, b: 0, c: x < RAMPA ? H * (x / RAMPA) ** 2 : H + s * (X - RAMPA) * (1 - (X - RAMPA) / L), um: 0, ur: 0, uy: 1 }; } },
  nagib: { pola: 9, zid: 11, putanja(t, duz, { p }) { const q = p * Math.PI / 180 * prelaz(t, duz, 150); return { X: t * duz, b: 0, c: Math.sin(Math.abs(q)) * 11, um: 0, ur: Math.sin(q), uy: Math.cos(q) }; } },
  talasi: { pola: 9, zid: 11, putanja(t, duz, { p: H }) { const n = Math.round(duz / 66); return { X: t * duz, b: 0, c: H * (1 - Math.cos(2 * Math.PI * n * t)) / 2, um: 0, ur: 0, uy: 1 }; } },
  most: { pola: 8, zid: 9.2, putanja(t, duz, { p: H }) { return { X: t * duz, b: 0, c: H * prelaz(t, duz, 100), um: 0, ur: 0, uy: 1 }; } },
  tunel: { pola: 8.4, zid: 9.8, putanja(t, duz) { return { X: t * duz, b: 0, c: 0, um: 0, ur: 0, uy: 1 }; } },
};
const norma = v => { const d = Math.hypot(...v) || 1; return v.map(q => q / d); }, puta = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function elementi(S, def) {
  const N = S.N, sam = v => new Array(N).fill(v), DEO = 4;
  Object.assign(S, { pola: sam(POLA), zid: sam(ZID), rast: sam(1), hvat: sam(1), vuca: sam(0), skok: sam(0), vazduh: sam(0), jama: sam(0), el: sam(null), st: [], prva: [], elementi: [] });
  for (const [vrsta, od, kraj, p = 1] of def.elementi || []) {
    const e = { ...ELEMENTI[vrsta], vrsta, od, do: kraj, p }, n = kraj - od, L = 14; S.elementi.push(e);
    for (let i = od; i < kraj; i++) {
      S.el[i] = e; S.vuca[i] = e.vuca || 0; if (vrsta === 'talasi') S.skok[i] = 1; if (vrsta === 'nagib') S.hvat[i] = 1 + .8 * Math.abs(e.putanja((i - od) / n, n * KORAK, e).ur);
      if (vrsta === 'skok') { S.vazduh[i] = +(i >= od + RAMPA / KORAK && i < kraj - RAMPA / KORAK); if (S.vazduh[i] && !def.lava) S.jama[i] = 1; } if (vrsta === 'most' && def.voda) S.jama[i] = meko((i - od - 8) / 10) * meko((kraj - 8 - i) / 10);
    }
    for (let i = od - L; i < kraj + L; i++) { const q = mekse(Math.min(i - od + L, kraj + L - i) / (L + 4)), j = mod(i, N); S.pola[j] = Math.min(S.pola[j], POLA + (e.pola - POLA) * q); S.zid[j] = Math.min(S.zid[j], ZID + (e.zid - ZID) * q); }
  }
  // Stanice: tačke puta u prostoru sa pravcem napred (t) i nagore (u); na elementima su četiri puta gušće.
  const ravno = p => { const i = mod(Math.floor(p), N), j = (i + 1) % N, q = p - Math.floor(p), h = S.h[i] + ugao(S.h[j] - S.h[i]) * q; return [S.x[i] + (S.x[j] - S.x[i]) * q, S.y[i] + (S.y[j] - S.y[i]) * q, S.z[i] + (S.z[j] - S.z[i]) * q, h]; };
  for (let i = 0; i < N; i++) {
    const e = S.el[i]; S.prva.push(S.st.length);
    for (let q = 0; q < (e ? DEO : 1); q++) {
      if (!e) { S.st.push({ i, x: S.x[i], y: S.y[i], z: S.z[i], u: [0, 1, 0] }); continue; }
      const n = e.do - e.od, o = e.putanja((i - e.od + q / DEO) / n, n * KORAK, e), [x, y, z, h] = ravno(e.od + o.X / KORAK), sn = Math.sin(h), cs = Math.cos(h);
      S.st.push({ i: i + q / DEO, x: x - cs * o.b, y: y + o.c, z: z + sn * o.b, u: [sn * o.um - cs * o.ur, o.uy, cs * o.um + sn * o.ur] });
    }
  }
  const M = S.st.length, izmedju = (a, i) => { const j = Math.floor(i); return a[j % N] + (a[(j + 1) % N] - a[j % N]) * (i - j); };
  S.st.forEach((s, j) => { const a = S.st[mod(j - 1, M)], b = S.st[(j + 1) % M]; s.t = norma([b.x - a.x, b.y - a.y, b.z - a.z]); s.d = norma(puta(s.t, s.u)); s.u = puta(s.d, s.t); });
  let duz = 0; S.st.forEach((s, j) => { const b = S.st[(j + 1) % M]; Object.assign(s, { duz, o: ravno(s.i), rupa: S.vazduh[Math.floor(s.i)], bezTla: S.jama[Math.floor(s.i)] > 0, pola: izmedju(S.pola, s.i), zid: izmedju(S.zid, s.i) }); duz += Math.hypot(b.x - s.x, b.y - s.y, b.z - s.z); }); S.ukupno = duz;
  for (let i = 0; i < N; i++) if (S.vuca[i]) { let d = 0; for (let j = S.prva[i]; j < S.prva[i] + DEO; j++) { const a = S.st[j], b = S.st[(j + 1) % M]; d += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); } S.rast[i] = d / KORAK; }
}

// Mesto u prostoru za položaj p duž staze, d u stranu i v iznad puta, sa pravcima: t napred, d desno, u nagore.
function okvir(S, p, d = 0, v = 0) {
  const i = mod(Math.floor(p), S.N), n = S.el[i] ? 4 : 1, q = (p - Math.floor(p)) * n, a = S.st[S.prva[i] + Math.min(n - 1, Math.floor(q))], b = S.st[(S.prva[i] + Math.min(n - 1, Math.floor(q)) + 1) % S.st.length], w = q - Math.min(n - 1, Math.floor(q));
  const m = (x, y) => [x[0] + (y[0] - x[0]) * w, x[1] + (y[1] - x[1]) * w, x[2] + (y[2] - x[2]) * w], t = norma(m(a.t, b.t)), r = norma(puta(t, m(a.u, b.u))), u = puta(r, t);
  return { x: a.x + (b.x - a.x) * w + r[0] * d + u[0] * v, y: a.y + (b.y - a.y) * w + r[1] * d + u[1] * v, z: a.z + (b.z - a.z) * w + r[2] * d + u[2] * v, t, d: r, u };
}
