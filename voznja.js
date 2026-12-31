// Simulacija trke: fizika, botovi, moći. Bez crtanja. Smer h=0 gleda ka +z, desno je -x.

function noviAuto(ime, bolid, izgled, bot) {
  return { ime, bolid, izgled, s: bolid.s, bot, x: 0, z: 0, h: 0, vx: 0, vz: 0, f: 0, l: 0, i: 0, d: 0, prog: 0, st: 0, zeljeniSt: 0, gas: 0, koc: 0,
    brz: 1, rpm: 4500, menja: 0, nitro: 0, zvezda: 0, stit: 0, vrti: 0, mali: 0, klizi: 0, zavetrina: false, baterija: .5, turbo: false, turboRadi: false, moc: null, mocT: 0, novcici: 0,
    kraj: 0, mesto: 1, tempo: 1, pomak: 0, krug: 0, krugT: 0, najbolji: 0, nagib: 0, ht: 0, leti: 0, vv: 0, yp: null, poleteo: false, okr: 0, zrak: false, odskok: 0 };
}

function protivnici(R, tz, imenaIgraca = []) {                    // isti redosled slučajnih brojeva daje istu ekipu, pa šampionat pamti samo seme
  const imena = [...imenaIgraca, ...VOZACI.slice().sort(() => R() - .5)].slice(0, 7).sort(() => R() - .5), klase = BOLIDI.filter(b => b.klasa >= tz.klasa[0] && b.klasa <= tz.klasa[1]);
  return imena.map((ime, i) => { const b = klase[Math.floor(R() * klase.length)], k = noviAuto(ime, b, izgledBota(b, R), true); k.vestina = tz.vestina * (1 - i * .012); k.nav = R() * 6; return k; });
}

function novaTrka({ staza, putanja, krugova, tezina, igrac, seme = 1, slobodno = false }) {
  if (slobodno) { tezina = 0; krugova = Infinity; }                // bez protivnika i bez cilja, uz pomoć kao na najlakšem nivou
  const R = slucaj(seme), tz = TEZINE[tezina], S = putanja, ig = { ...igrac }, kola = slobodno ? [] : protivnici(R, tz, ig.protivnici);
  const m = noviAuto(ig.ime || 'Ti', ig.bolid, ig.izgled, false); if (ig.s) m.s = ig.s; m.vestina = .9; m.nav = 0; m.najMesto = slobodno ? 1 : 6;
  kola.splice(IGRAC, 0, m);                                      // u slobodnoj vožnji je sam, pa je prvi
  kola.forEach((k, i) => {
    const iza = 10 + i * 8; k.prog = -iza / KORAK; k.i = mod(Math.floor(k.prog), S.N);
    const d = i % 2 ? 3 : -3; k.x = S.x[k.i] - Math.cos(S.h[k.i]) * d; k.z = S.z[k.i] + Math.sin(S.h[k.i]) * d; k.h = S.h[k.i]; k.mesto = i + 1;
    lociraj(S, k); k.prog = -iza / KORAK;
  });
  const T = { staza, S, slobodno, krugova, tezina, tz, kola, igrac: m, t: 0, R, krece: false, kutije: [], novcici: [], turbo: [], hici: [], mrlje: [], prepreke: [], dog: [] };
  for (const [od, kraj] of staza.prepreke || []) for (let i = od; i <= kraj; i += 9) T.prepreke.push({ i, d: 0, A: S.pola[i] - 2, w: tezina ? .9 : .6, f: i * 1.9, van: 0 });
  // Raspored predmeta po stazi: na svakoj četvrtini kruga kutije, pa novčići i turbo ploče između.
  const nova = v => { const l = slobodno ? ['nitro', 'zvezda'] : VRSTE_MOCI[v]; return l[Math.floor(R() * l.length)]; }; T.nova = nova;      // ostale moći traže protivnika
  const pravo = i0 => { let b = i0, m = 9; for (let r = 14; m === 9 && r < 150; r += 20) for (let j = -r; j <= r; j++) { const e = mod(i0 + j, S.N); if (e < 25 || e > S.N - 30 || S.vuca[e] || S.pola[e] < 7.9) continue; const k = Math.abs(S.k[mod(i0 + j, S.N)]); if (k < m) { m = k; b = mod(i0 + j, S.N); } } return b; };
  for (let q = 0; q < 4; q++) {
    const i = pravo(Math.floor(S.N * (q + .45) / 4)); const red = [0, 1, 2, 3].sort(() => R() - .5); [-6.8, -2.3, 2.3, 6.8].forEach((d, j) => T.kutije.push({ i, d, van: 0, v: red[j], m: nova(red[j]) }));
    T.turbo.push({ i: pravo(Math.floor(S.N * (q + .85) / 4)), d: (R() - .5) * 10 });
  }
  for (const e of S.elementi) if (e.vrsta === 'petlja' || e.vrsta === 'skok') {      // zalet za petlju i skok, a u skoku novčići pokazuju luk
    for (const d of [-4.6, 0, 4.6]) T.turbo.push({ i: mod(e.od - 9, S.N), d });
    if (e.vrsta === 'skok') for (let i = e.od; i < e.do; i++) if (S.vazduh[i] && i % 4 === 0) T.novcici.push({ i, d: 0, van: 0 });
  }
  for (let q = 0; q < 9; q++) {
    const i = Math.floor(S.N * (q + .3) / 9), s = R() < .5 ? -1 : 1, uz = R() < .5;
    for (let j = 0; j < 6; j++) { const e = mod(i + j * 2, S.N); T.novcici.push({ i: e, d: stegni(uz ? S.linija[e] : s * 4.5, 2.5 - S.pola[e], S.pola[e] - 2.5), van: 0 }); }
  }
  return T;
}

// Duh: gde je bolid bio na svakih DUH sekundi kruga, kao niz [duž staze, u stranu, visina leta, ugao] u stotim delovima.
const DUH = .1;
function snimiDuha(D, t, ...q) {                                  // slika ne stiže tačno na desetinku, pa se položaj računa između dve slike
  while (D.p.length / 4 * DUH <= t) { const w = D.pre ? (D.p.length / 4 * DUH - D.t) / (t - D.t) : 1; D.p.push(...q.map((x, i) => Math.round((D.pre ? D.pre[i] + (x - D.pre[i]) * w : x) * 100))); }
  D.t = t; D.pre = q;
}
function mestoDuha(D, t) { const a = t / DUH, i = Math.floor(a) * 4, w = a - Math.floor(a); return t >= 0 && i + 7 < D.p.length ? [0, 1, 2, 3].map(k => (D.p[i + k] + (D.p[i + 4 + k] - D.p[i + k]) * w) / 100) : null; }

function izgledBota(b, R) {
  const c = () => BOJE[Math.floor(R() * BOJE.length)], o = n => Math.floor(R() * n), k = pocetniIzgled(b);
  Object.assign(k, { boja1: c(), boja2: c(), boja3: c(), lak: [0, 0, 1, 3, 4][o(5)], sara: o(14), broj: 2 + o(97), nalepnice: o(6), felne: o(9), gume: o(3), kaciga: o(4), kacigaBoja: c(), krilaBoja: c() });
  const ukrasi = { ukrasG: [0, 0, 2, 3, 4, 5, 6][o(7)], ukrasN: [0, 0, 1, 2][o(4)], lampice: o(3) }; if (PRAZNIK) Object.assign(k, ukrasi);      // brojevi se troše uvek, da kraj praznika ne promeni ekipu usred šampionata
  return k;
}

function lociraj(S, k) {
  const N = S.N, r = i => (k.x - S.x[i]) ** 2 + (k.z - S.z[i]) ** 2;
  let i = k.i, b = r(i);
  for (let n = 0; n < 30; n++) { const a = r((i + 1) % N), c = r(mod(i - 1, N)); if (a < b) { i = (i + 1) % N; b = a; } else if (c < b) { i = mod(i - 1, N); b = c; } else break; }
  let sn = Math.sin(S.h[i]), cs = Math.cos(S.h[i]), t = ((k.x - S.x[i]) * sn + (k.z - S.z[i]) * cs) / KORAK;
  if (t < 0) { i = mod(i - 1, N); t += 1; }
  t = stegni(t, 0, 1); const j = (i + 1) % N, h = S.h[i] + ugao(S.h[j] - S.h[i]) * t;
  sn = Math.sin(h); cs = Math.cos(h);
  k.d = -(k.x - S.x[i] - (S.x[j] - S.x[i]) * t) * cs + (k.z - S.z[i] - (S.z[j] - S.z[i]) * t) * sn;
  let dp = i + t - mod(k.prog, N); if (dp > N / 2) dp -= N; if (dp < -N / 2) dp += N;
  k.prog += dp; k.i = i; k.ht = h; k.nagib = S.el[i] ? S.st[S.prva[i] + Math.min(3, Math.floor(t * 4))].t[1] : (S.y[j] - S.y[i]) / KORAK;
}

const TOP = [.15, .25, .36, .48, .6, .73, .86, 1.02];        // najveća brzina po stepenu prenosa
const OKRET = 5.5;                                            // najmanji luk u mestu, u metrima
const drzanje = (g, f) => g * (1 + f * f * .00014);

function vozi(T, k, dt) {
  const S = T.S, leti = k.leti > .25 || !!S.vazduh[k.i], van = Math.abs(k.d) > S.pola[k.i] + 1.2 && !k.zvezda && !leti, vrti = k.vrti > 0;
  let vm = k.s.v * k.tempo, a = k.s.a * (k.bot ? Math.min(1, k.tempo) : 1), g = k.s.g * (van ? .7 : 1) * S.hvat[k.i];
  if (k.nitro > 0) { vm *= 1.22; a += 24; }
  if (k.zvezda > 0) { vm *= 1.1; a += 8; }
  if (k.mali > 0) vm *= .62;
  if (k.zavetrina) vm *= 1.06;
  k.turboRadi = k.turbo && k.baterija > 0 && !vrti && k.f > 3;       // turbo dugme troši bateriju; puni se vremenom, zavetrinom i novčićima
  k.baterija = stegni(k.baterija + dt * (k.turboRadi ? -.3 : k.zavetrina ? .16 : .035), 0, 1);
  if (k.turboRadi) { vm *= 1.1; a += 13; }
  if (van) vm *= k.nitro > 0 ? .75 : .45;
  k.st += stegni(k.zeljeniSt - k.st, -dt * 11, dt * 11);
  const gas = vrti || leti || k.menja > 0 ? 0 : k.gas, koc = leti ? 0 : vrti ? .35 : k.koc;      // u vazduhu točkovi ne hvataju put
  let f = k.f, l = k.l;
  if (leti) { if (k.nitro > 0 || k.turboRadi) f = Math.max(f, Math.min(vm, f + a * .7 * dt)); }      // u letu se brzina ne gubi, a turbo i nitro guraju
  else if (koc > 0) f = f > .5 ? Math.max(0, f - k.s.b * koc * dt) : vrti ? f : Math.max(-13, f - 10 * koc * dt);
  else if (f < 0 && gas) f = Math.min(0, f + 30 * dt);
  else if (f > vm) f -= Math.min(f - vm, (van ? 45 : 22) * dt);
  else if (gas) f = Math.min(vm, f + a * gas * (1.04 - (f / vm) ** 2) * dt);
  else f -= Math.sign(f) * Math.min(Math.abs(f), (3 + f * f * .0022) * dt);
  const niz = Math.cos(k.h - k.ht); if (!leti && Math.abs(f) > 1) f -= k.nagib * TEZA * dt * niz;
  if (f * niz < S.vuca[k.i]) { f += Math.sign(niz) * 45 * dt; k.h += ugao(k.ht - k.h) * Math.min(1, dt * 4); }      // iz petlje, spirale i skoka niko ne ispada, ni kad stane popreko
  const af = Math.abs(f), w = vrti ? 0 : k.st * Math.min(af / OKRET, drzanje(g, f) / Math.max(af, 1)) * (k.bot ? 1 : 1 + .3 * koc) * Math.sign(f) * (leti ? .35 : 1);   // kočnica igraču oštrije uvlači nos u krivinu
  const vx = Math.sin(k.h) * f - Math.cos(k.h) * l, vz = Math.cos(k.h) * f + Math.sin(k.h) * l;
  k.h += (k.okr - w) * dt; k.okr *= Math.exp(-dt * 5);
  const sn = Math.sin(k.h), cs = Math.cos(k.h);
  f = vx * sn + vz * cs; l = (-vx * cs + vz * sn) * Math.exp(-dt * (leti ? .5 : k.klizi > 0 ? 1.5 : van ? 6 : 13));
  k.vx = f * sn - l * cs; k.vz = f * cs + l * sn;
  const duze = (k.vx * Math.sin(k.ht) + k.vz * Math.cos(k.ht)) * (1 - 1 / S.rast[k.i]);      // u petlji je put duži nego na ravnoj stazi
  k.x += (k.vx - Math.sin(k.ht) * duze) * dt; k.z += (k.vz - Math.cos(k.ht) * duze) * dt;
  const pre = k.ht; lociraj(S, k); skoci(T, k, dt); prelet(T, k, pre, dt);
  const gr = S.zid[k.i] - 1.1, s = Math.sign(k.d);
  if (Math.abs(k.d) > gr && S.vazduh[k.i]) { const pr = Math.abs(k.d) - gr; k.x += Math.cos(k.ht) * s * pr; k.z -= Math.sin(k.ht) * s * pr; k.d = s * gr; }      // iznad provalije nema ograde, samo granica
  else if (Math.abs(k.d) > gr) {                                     // ograda: vrati na stazu, uspori po jačini udara
    const nx = -Math.cos(k.ht) * s, nz = Math.sin(k.ht) * s, vn = k.vx * nx + k.vz * nz, pr = Math.abs(k.d) - gr;
    k.x -= nx * pr; k.z -= nz * pr; k.d = s * gr;
    if (vn > 0) { k.vx -= nx * vn * 1.25; k.vz -= nz * vn * 1.25; const u = 1 - Math.min(.45, vn * .022); k.vx *= u; k.vz *= u; if (vn > 3) T.dog.push({ v: 'zid', k, j: vn }); }
    if (Math.abs(ugao(k.ht - k.h)) < 1.6) k.h += ugao(k.ht - k.h) * Math.min(1, dt * 5);
  }
  { const sn = Math.sin(k.h), cs = Math.cos(k.h); k.f = k.vx * sn + k.vz * cs; k.l = -k.vx * cs + k.vz * sn; k.van = van; }      // pravac se u međuvremenu mogao promeniti
  // menjač i obrtaji
  const u = Math.max(0, k.f) / k.s.v, tr = k.brz;
  if (k.menja > 0) k.menja -= dt;
  else if (u > TOP[k.brz - 1] * .97 && k.brz < 8) { k.brz++; k.menja = .05; }
  else if (k.brz > 1 && u < TOP[k.brz - 2] * .8) k.brz--;
  if (tr !== k.brz) T.dog.push({ v: 'brzina', k, gore: k.brz > tr });
  let cilj = 4500 + 13800 * Math.min(1.04, u / TOP[k.brz - 1]);
  if (!T.krece) cilj = 4500 + k.gas * 9500 + (k.gas ? Math.sin(T.t * 22) * 700 : 0);
  k.rpm += (cilj - k.rpm) * Math.min(1, dt * (k.brz === 1 ? 7 : 16));
  // krugovi
  const kr = Math.floor(k.prog / S.N);
  if (kr > k.krug && !k.kraj) {
    const t = T.t - k.krugT; if (!k.najbolji || t < k.najbolji) k.najbolji = t;
    k.krugT = T.t; k.krug = kr; T.dog.push({ v: 'krug', k, t });
    if (kr >= T.krugova) { k.kraj = T.t; T.dog.push({ v: 'kraj', k }); }
  }
  for (const t of ['nitro', 'zvezda', 'stit', 'vrti', 'mali', 'klizi']) if (k[t] > 0) k[t] = Math.max(0, k[t] - dt);
}

const TEZA = 9.8, PAD = 22;                                   // PAD je jači od pravog, da let bude kratak i da se vidi težina
function skoci(T, k, dt) {                                        // let preko skakaonice: bolid pada dok ga put ne dočeka
  if (!T.S.skok[k.i] && !(k.leti > 0)) { k.yp = null; k.vv = 0; return; }
  const yr = okvir(T.S, k.prog).y; if (k.yp === null) k.yp = yr;
  const put = (yr - k.yp) / dt, v = k.vv - PAD * dt, y = k.yp + k.leti + v * dt;
  if (y > yr + .01) { k.leti = y - yr; k.vv = v; if (!k.poleteo && k.leti >= .6) { k.poleteo = true; T.dog.push({ v: 'skok', k }); } }
  else { if (k.poleteo) { k.poleteo = false; const j = put - v; T.dog.push({ v: 'doskok', k, j }); } k.leti = 0; k.vv = Math.min(10, put); }
  k.yp = yr;
}

function prelet(T, k, pre, dt) {                                 // veliki skok: bolid prati luk, a nos se sam okreće duž staze da doskoči ravno
  const u = T.S.vazduh[k.i], a = ugao(k.ht - k.h); k.zrak = !!u || k.leti > .25;
  if (u && Math.abs(a) < Math.PI / 2) { const q = ugao(k.ht - pre) + a * Math.min(1, dt * 2.5), c = Math.cos(q), s = Math.sin(q); k.h += q; [k.vx, k.vz] = [k.vx * c + k.vz * s, k.vz * c - k.vx * s]; }
  if (u && !k.odskok) { k.odskok = k.prog || 1e-6; T.dog.push({ v: 'skok', k, veliki: true }); }
  else if (!u && k.odskok) { T.dog.push({ v: 'doskok', k, j: 13, m: Math.round(Math.abs(k.prog - k.odskok) * KORAK) }); k.odskok = 0; }
}

const gdeLopta = (p, t) => p.A * Math.sin(t * p.w + p.f);        // lopta ide s kraja na kraj puta
const razmak = (S, a, b) => { let r = mod(b - a, S.N); return (r > S.N / 2 ? r - S.N : r) * KORAK; };   // koliko je b ispred a, u metrima

function dozvoljenaBrzina(S, k) {                                // koliko dozvoljava svaka krivina ispred, uzimajući u obzir kočenje do nje
  let vd = 999; const kg = k.s.g * k.vestina * .93, koc = k.s.b * .7;
  for (let n = 1; n < 36; n++) {
    const j = (k.i + n) % S.N, q = Math.abs(S.kl[j]), kn = kg * S.hvat[j], im = q - kn * .00014; if (im <= 0) continue;
    vd = Math.min(vd, Math.sqrt(kn / im + 2 * koc * Math.max(0, n - 1) * KORAK));
  }
  return vd;
}

function pomozi(T, k, dt) {                                      // ispravlja bolid duž puta; na najlakšem nivou i koči pred krivinom i pomaže onome ko skreće da ostane na putu
  const a = ugao(k.ht - k.h); if (k.f < 12 || k.vrti > 0 || Math.abs(a) > Math.PI / 2) return;      // u suprotnom smeru bi gurala u ogradu
  if (!T.tezina) {
    const S = T.S, t = .6, i = mod(Math.round(k.prog + k.f * t / KORAK), S.N), h = S.h[i];
    const d = -(k.x + k.vx * t - S.x[i]) * Math.cos(h) + (k.z + k.vz * t - S.z[i]) * Math.sin(h), van = Math.abs(d) - S.pola[i] + 1.5;      // gde će biti za t sekundi
    if (van > 0 && Math.abs(k.zeljeniSt) > .05) k.zeljeniSt = stegni(k.zeljeniSt - Math.sign(d) * Math.min(.8, van / 3), -1, 1);      // bez skretanja nema pomoći, inače igra vozi sama
    k.koc = Math.max(k.koc, stegni((k.f - dozvoljenaBrzina(S, k) - 2) / 6, 0, 1));
  }
  if (Math.abs(a) < .7) k.h += a * dt * 1.5 * Math.max(0, 1 - Math.abs(k.zeljeniSt) * 8);
}

function vozac(T, k, dt) {                                       // bot; vozi i igrača posle cilja
  const S = T.S, v = Math.max(k.f, 6), L = 7 + v * .42, ci = mod(k.prog + L / KORAK, S.N), i = Math.floor(ci), j = (i + 1) % S.N;
  k.nav += dt;
  let zelja = 0, spor = 0;
  for (const o of T.kola) if (o !== k) {
    const r = razmak(S, k.prog, o.prog), dv = v - o.f;
    if (r > 0 && r < 9 + Math.max(0, dv) * 1.3 && Math.abs(o.d - k.d) < 2.5) {
      zelja = (o.d > 0 || (o.d === 0 && k.d < 0) ? -1 : 1) * 3.4; if (r < 6.5 && dv > 0) spor = 1;
    }
    else if (Math.abs(r) < 6 && Math.abs(o.d - k.d) < 3.2) zelja = o.d > k.d ? -2.6 : 2.6;      // bok uz bok: razmakni se
  }
  for (const m of T.mrlje) { const r = razmak(S, k.prog, m.p); if (r > 0 && r < 45 && Math.abs(m.d - k.d) < 2.4 && T.tz.mudrost > .5) zelja = m.d > 0 ? -3.5 : 3.5; }
  for (const p of T.prepreke) { const r = razmak(S, k.prog, p.i); if (p.van <= 0 && r > 0 && r < 60) { const d = gdeLopta(p, T.t + r / v); if (Math.abs(d - k.d) < 3.6) zelja = d > k.d ? -4 : 4; } }
  if (!k.moc) for (const c of T.kutije) { const r = razmak(S, k.prog, c.i); if (!c.van && r > 12 && r < 60 && Math.abs(c.d - k.d) < 2.2 && !zelja) zelja = stegni(c.d - S.linija[c.i], -2.5, 2.5); }
  k.pomak += stegni(zelja - k.pomak, -4.5 * dt, 4.5 * dt);
  const lin = (S.linija[i] + (S.linija[j] - S.linija[i]) * (ci - i)) * (.7 + .3 * k.vestina) + Math.sin(k.nav * .6) * (1 - k.vestina) * 3;
  const d = stegni(lin + k.pomak, 1 - S.pola[i], S.pola[i] - 1), h = S.h[i], tx = S.x[i] + (S.x[j] - S.x[i]) * (ci - i) - Math.cos(h) * d, tz = S.z[i] + (S.z[j] - S.z[i]) * (ci - i) + Math.sin(h) * d;
  const al = ugao(Math.atan2(tx - k.x, tz - k.z) - k.h), g = drzanje(k.s.g * S.hvat[k.i], v);
  k.zeljeniSt = stegni(-2 * Math.sin(al) / L / Math.min(1 / OKRET, g / (v * v)), -1, 1);
  let vd = dozvoljenaBrzina(S, k) * Math.min(1, k.tempo / .78);      // ko čeka igrača, sporiji je i u krivinama
  if (spor) vd = Math.min(vd, v - 2);
  k.gas = v < vd ? 1 : 0; k.koc = v > vd + 1.5 ? stegni((v - vd) / 6, .2, 1) : 0;
  const prav = k.gas && Math.abs(S.k[(k.i + 12) % S.N]) < .006; k.turbo = prav && (k.turbo ? k.baterija > .03 : k.baterija > .75 - .3 * k.vestina);
  if (Math.abs(al) > 1.9) { k.gas = 1; k.koc = 0; k.zeljeniSt = al > 0 ? -1 : 1; }
  if (k.moc && k.bot) {
    k.mocT -= dt; if (k.mocT > 0) return;
    const ispred = T.kola.some(o => o !== k && razmak(S, k.prog, o.prog) > 4 && razmak(S, k.prog, o.prog) < 90), iza = T.kola.some(o => o !== k && razmak(S, k.prog, o.prog) < -3 && razmak(S, k.prog, o.prog) > -30);
    const sme = { nitro: Math.abs(S.k[(k.i + 8) % S.N]) < .008, raketa: ispred, grudva: ispred, mrlja: iza, stit: iza, grom: k.mesto > 1, zvezda: true }[k.moc];
    if (sme || k.mocT < -9 && !['raketa', 'grudva', 'grom'].includes(k.moc)) aktiviraj(T, k);
  }
}

function dajMoc(T, k, c) { k.moc = c.m; k.mocT = 1 + T.R() * 4 * (1.4 - T.tz.mudrost); }      // nova moć zamenjuje staru
function mete(T, k, n) {                                         // najbliži ispred, a prvom u trci najbliži iza njega
  const o = T.kola.filter(o => o !== k && !o.kraj), isp = o.filter(o => o.prog > k.prog).sort((a, b) => a.prog - b.prog);
  return (isp.length ? isp : o.sort((a, b) => b.prog - a.prog)).slice(0, n);
}

function aktiviraj(T, k) {
  const m = k.moc; if (!m || k.vrti > 0 || m === 'mrlja' && k.zrak) return; k.moc = null;
  T.dog.push({ v: 'moc', k, m });
  if (m === 'nitro') k.nitro = 2.3;
  if (m === 'zvezda') { k.zvezda = MOCI.zvezda.traje; k.vrti = k.mali = 0; }
  if (m === 'stit') k.stit = MOCI.stit.traje;
  if (m === 'mrlja') for (const s of [-1, 0, 1]) { const p = k.prog - 1.6, g = T.S.pola[mod(Math.floor(p), T.S.N)] - 1.7; T.mrlje.push({ p, d: stegni(k.d + s * 3.6, -g, g), k, t: 26 }); }
  if (m === 'grom') for (const o of mete(T, k, 7)) { if (o.zvezda) continue; if (o.stit) { o.stit = 0; T.dog.push({ v: 'odbijeno', k: o }); } else { o.mali = 3; T.dog.push({ v: 'grom', k: o }); } }
  const n = m === 'raketa' ? 1 : m === 'grudva' ? 3 : 0, cilj = n ? mete(T, k, n) : [];
  for (let i = 0; i < n; i++) { const c = cilj[i % cilj.length] || null, s = c && c.prog < k.prog ? -1 : 1, r = m === 'raketa'; T.hici.push({ tip: m, p: k.prog + .8 * s, d: k.d + (n > 1 ? (i - 1) * 1.6 : 0), s, v: s < 0 ? -30 : Math.max(k.f, r ? 40 : 20) + (r ? 45 : 42), k, cilj: c, t: r ? 5 : 4.5 }); }
}

function pogodi(T, o, jako, ko) {
  if (o.zvezda > 0 || o.vrti > 0) return;
  if (o.stit > 0) { o.stit = 0; T.dog.push({ v: 'odbijeno', k: o }); return; }
  if (jako) o.vrti = 1.15; else { o.vx *= .55; o.vz *= .55; o.f *= .55; }
  o.nitro = 0; T.dog.push({ v: 'pogodak', k: o, jako, ko }); return true;
}

function korakTrke(T, dt) {
  T.t += dt; const S = T.S, kola = T.kola, ig = T.igrac;
  if (!T.krece) { for (const k of kola) { if (k.bot) k.gas = Math.sin(T.t * 3 + k.nav) > -.2 ? .8 : 0; k.rpm += ((4500 + k.gas * 9500) - k.rpm) * dt * 6; } return; }
  for (const k of kola) {
    if (k.bot) { const r = (k.prog - ig.prog) * KORAK; k.tempo = stegni(T.tz.tempo * (1 - r / (r > 0 ? T.tz.cekaj : T.tz.juri)), T.tz.najsporije, 1.07); }
    if (k.bot || k.kraj || k.autopilot) vozac(T, k, dt);
    if (k.kraj) k.gas *= .6;
    k.zavetrina = k.f > 40 && kola.some(o => { if (o === k || Math.abs(o.d - k.d) > 1.7) return false; const r = razmak(S, k.prog, o.prog); return r > 5 && r < 28; });
    vozi(T, k, dt);
  }
  // Sudari: svaki bolid je par krugova, napred i nazad.
  for (let a = 0; a < kola.length; a++) for (let b = a + 1; b < kola.length; b++) {
    const A = kola[a], B = kola[b]; if (Math.abs(A.x - B.x) > 7 || Math.abs(A.z - B.z) > 7 || Math.abs(A.leti - B.leti) > 1.3) continue;
    for (const p of [-1.4, 1.4]) for (const q of [-1.4, 1.4]) {
      const dx = B.x + Math.sin(B.h) * q - A.x - Math.sin(A.h) * p, dz = B.z + Math.cos(B.h) * q - A.z - Math.cos(A.h) * p, r = Math.hypot(dx, dz);
      if (r > 2.1 || r < .001) continue;
      const nx = dx / r, nz = dz / r, u = (2.1 - r) / 2, vr = (B.vx - A.vx) * nx + (B.vz - A.vz) * nz;
      A.x -= nx * u; A.z -= nz * u; B.x += nx * u; B.z += nz * u;
      if (vr < 0) {
        const j = -vr * .62; A.vx -= nx * j; A.vz -= nz * j; B.vx += nx * j; B.vz += nz * j;
        const zan = T.tezina ? .08 : .03; A.okr = stegni(A.okr + p * (nz * Math.sin(A.h) - nx * Math.cos(A.h)) * j * zan, -1.5, 1.5); B.okr = stegni(B.okr + q * (nx * Math.cos(B.h) - nz * Math.sin(B.h)) * j * zan, -1.5, 1.5);      // udar u nos ili rep zanosi bolid
        for (const k of [A, B]) { k.f = k.vx * Math.sin(k.h) + k.vz * Math.cos(k.h); k.l = -k.vx * Math.cos(k.h) + k.vz * Math.sin(k.h); }
        if (-vr > 2) T.dog.push({ v: 'sudar', k: A, o: B, j: -vr });
      }
      if (A.zvezda > 0) pogodi(T, B, true, A); if (B.zvezda > 0) pogodi(T, A, true, B);
    }
  }
  const blizu = (k, p, d, rp, rd) => k.leti < 1.5 && Math.abs(k.d - d) < rd && Math.abs(razmak(S, k.prog, p)) < rp;
  for (const c of T.kutije) { if (c.van > 0) { c.van -= dt; if (c.van <= 0) c.m = T.nova(c.v); } else for (const k of kola) if (!k.kraj && blizu(k, c.i, c.d, 2.6, 1.9)) { c.van = 4; dajMoc(T, k, c); T.dog.push({ v: 'kutija', k, m: c.m }); break; } }
  for (const c of T.novcici) { if (c.van > 0) c.van -= dt; else if (!ig.kraj && blizu(ig, c.i, c.d, 2.4, 1.9)) { c.van = 12; ig.novcici++; ig.baterija = Math.min(1, ig.baterija + .05); T.dog.push({ v: 'novcic', k: ig, c }); } }
  for (const c of T.turbo) for (const k of kola) if (k.nitro < .5 && blizu(k, c.i, c.d, 3, 2.2)) { k.nitro = 1.1; T.dog.push({ v: 'turbo', k }); }
  for (const p of T.prepreke) {                                 // lopta uspori i odskoči; zvezda je razbija, a štit čuva od nje
    p.d = gdeLopta(p, T.t); if (p.van > 0) { p.van -= dt; continue; }
    for (const k of kola) if (blizu(k, p.i, p.d, 3.2, 2.6)) { p.van = 5; if (k.stit > 0 && !k.zvezda) { k.stit = 0; T.dog.push({ v: 'odbijeno', k }); } else if (!k.zvezda) { k.vx *= .72; k.vz *= .72; k.f *= .72; k.l *= .72; } T.dog.push({ v: 'lopta', k, p }); break; }
  }
  for (const m of T.mrlje) { m.t -= dt; for (const k of kola) if (m.t > 0 && !(k === m.k && m.t > 25) && blizu(k, m.p, m.d, 2, 1.7)) { m.t = 0; if (pogodi(T, k, true, m.k)) k.klizi = 1.6; } }
  for (const h of T.hici) {
    h.t -= dt; h.p += h.v * dt / KORAK / S.rast[mod(Math.floor(h.p), S.N)];
    if (h.cilj) { const r = razmak(S, h.p, h.cilj.prog) * h.s; h.d += stegni(h.cilj.d - h.d, -14 * dt, 14 * dt); if (r < -6) h.cilj = null; }
    else h.d += stegni(S.linija[mod(Math.floor(h.p), S.N)] - h.d, -8 * dt, 8 * dt);
    if (Math.abs(h.d) > S.zid[mod(Math.floor(h.p), S.N)] - .5) h.t = 0;
    for (const k of kola) if (h.t > 0 && k !== h.k && (!h.cilj || h.cilj === k) && blizu(k, h.p, h.d, 3, 1.8)) { h.t = 0; pogodi(T, k, h.tip === 'raketa', h.k); }
  }
  T.hici = T.hici.filter(h => h.t > 0); T.mrlje = T.mrlje.filter(m => m.t > 0);
  kola.slice().sort((a, b) => (a.kraj || 1e9) - (b.kraj || 1e9) || b.prog - a.prog).forEach((k, i) => k.mesto = i + 1);
  if (ig.mesto < ig.najMesto && !ig.kraj) { T.dog.push({ v: 'pretekao', k: ig, n: ig.najMesto - ig.mesto }); ig.najMesto = ig.mesto; ig.baterija = Math.min(1, ig.baterija + .2); }   // svako mesto se nagrađuje jednom po trci
}
