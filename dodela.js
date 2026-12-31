// Dodela pehara: posle šampionata vozač na postolju diže pehar, a bolid stoji ispred. Koristi scenu garaže.
const PEHAR_BOJE = ['', '#ffc02e', '#dfe6ec', '#cf7a3a'], KRAJ_DODELE = 8.5, DIZE = 2.9;      // DIZE: sekunda u kojoj pehar krene uvis
let DOD = null;

function vozacNaPostolju(k) {                                     // figura sa istom kacigom i odelom kao u bolidu; ruke se okreću u ramenu
  const g = new THREE.Group(), t = [], c = k.boja3, mreza = l => { const m = new THREE.Mesh(spoji(l), matObican); m.castShadow = true; return m; };
  for (const s of [-1, 1]) t.push(valjak(.105, .085, .78, k.odelo, { x: s * .12, y: .43, n: 12 }), kutija(.15, .1, .28, '#101114', { x: s * .12, y: .05, z: .04 }));
  t.push(lopta(.2, k.odelo, { y: .84, sx: 1.05, sz: .75, sy: .8 }), valjak(.235, .19, .5, k.odelo, { y: 1.1, sz: .7, n: 16 }), lopta(.235, k.odelo, { y: 1.34, sy: .45, sz: .72 }), kutija(.39, .05, .29, c, { y: .88 }), kutija(.07, .4, .02, c, { y: 1.12, z: .162 }), valjak(.08, .09, .12, '#101114', { y: 1.45 }));
  kacigaDelovi(t, k, 1.6, 0); g.add(mreza(t));
  g.userData.ruke = [-1, 1].map(s => { const r = mreza([lopta(.095, k.odelo), valjak(.08, .062, .52, k.odelo, { y: -.27, n: 12 }), lopta(.075, '#101114', { y: -.56 })]); r.position.set(s * .27, 1.33, 0); r.rotation.z = -s * .28; g.add(r); return r; });
  return g;
}
function napraviPehar(mesto) {
  const b = PEHAR_BOJE[mesto], p = [[.001, .1], [.05, .1], [.035, .16], [.03, .22], [.09, .27], [.16, .36], [.19, .5], [.2, .58], [.18, .58], [.165, .5], [.001, .34]].map(q => new THREE.Vector2(...q)), d = [deo(new THREE.LatheGeometry(p, 32), b), valjak(.12, .13, .1, '#17181c', { y: .05, n: 24 })];
  for (const s of [-1, 1]) d.push(deo(new THREE.TorusGeometry(.1, .017, 8, 18, PI * 1.25), b, { x: s * .19, y: .43, rz: s > 0 ? -PI * .62 : PI * .37 }));
  const m = new THREE.Mesh(spoji(d), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .16, side: THREE.DoubleSide })); m.castShadow = true; return m;
}
function ekranDodele(ime, mesto, kup) {                           // slika deteta stiže tek kad se učita, pa se ekran tada crta ponovo
  const c = document.createElement('canvas'); c.width = 1024; c.height = 440; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const crtaj = img => {
    x.fillStyle = PRAZNIK ? '#7a0c18' : '#1b2a49'; x.fillRect(0, 0, 1024, 440); x.fillStyle = PRAZNIK ? '#b3142a' : '#24457f'; x.beginPath(); for (const [a, b] of [[0, 0], [620, 0], [500, 440], [0, 440]]) x.lineTo(a, b); x.fill();
    const sr = img ? 660 : 512, w = img ? 640 : 940; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (img) { x.save(); x.beginPath(); x.arc(180, 220, 145, 0, 7); x.clip(); x.drawImage(img, 35, 75, 290, 290); x.restore(); x.lineWidth = 14; x.strokeStyle = PEHAR_BOJE[mesto]; x.beginPath(); x.arc(180, 220, 145, 0, 7); x.stroke(); }
    const pisi = (tekst, y, v, b) => { x.fillStyle = b; x.font = `italic 800 ${v}px "Barlow Condensed",sans-serif`; x.fillText(tekst, sr, y, w); }; pisi(kup, 84, 64, '#ffffff'); pisi(ime.toUpperCase(), 218, 150, '#ffffff'); pisi(mesto === 1 ? 'ŠAMPION' : mesto + '. MESTO', 352, 92, PEHAR_BOJE[mesto]); t.needsUpdate = true;
  };
  crtaj(); if (S.vozac.slika) { const i = new Image(); i.onload = () => crtaj(i); i.src = S.vozac.slika; }
  return new THREE.MeshBasicMaterial({ map: t });
}

function pokreniDodelu(kola, poredak, kup, posle) {               // kola: učesnici sa imenom i izgledom, poredak: njihovi redni brojevi od prvog do poslednjeg
  zatvoriDodelu(); const g = new THREE.Group(), mesto = poredak.indexOf(IGRAC) + 1, mat = new THREE.MeshLambertMaterial({ vertexColors: true }), d = [], X = [0, -1.5, 1.5], V = [1.15, .85, .6];
  const mesta = poredak.slice(0, 3).map((i, n) => {
    d.push(kutija(1.46, V[n], 1.3, PRAZNIK ? '#f7f8fb' : '#e6e8ec', { x: X[n], y: V[n] / 2 }), kutija(1.5, .07, 1.34, PEHAR_BOJE[n + 1], { x: X[n], y: V[n] }));
    const f = vozacNaPostolju(kola[i].izgled); f.position.set(X[n], V[n] + .035, 0); g.add(f);
    const br = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshBasicMaterial({ transparent: true, map: platno(128, 128, (x, w) => { x.fillStyle = '#1b1416'; x.font = 'italic 800 120px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n + 1, w / 2, w * .54); }) })); br.position.set(X[n], V[n] - .33, .66); g.add(br); return f;
  });
  d.push(kutija(6.3, 2.8, .12, '#17181c', { y: 4.75, z: -1.5 }), valjak(.07, .07, 3.8, '#17181c', { x: -2.6, y: 1.7, z: -1.5 }), valjak(.07, .07, 3.8, '#17181c', { x: 2.6, y: 1.7, z: -1.5 }));
  const postolje = new THREE.Mesh(spoji(d), mat); postolje.receiveShadow = postolje.castShadow = true; g.add(postolje);
  const ekran = new THREE.Mesh(new THREE.PlaneGeometry(6.05, 2.6), ekranDodele(kola[IGRAC].ime, mesto, kup)); ekran.position.set(0, 4.75, -1.43); g.add(ekran);
  const pehar = napraviPehar(mesto); pehar.scale.setScalar(1.15); mesta[mesto - 1].add(pehar); g.position.z = -1.9; GAR.s.add(g, cest.o);
  prikaziBolid({ ...kola[IGRAC].izgled, prazan: 1 }, bolidPo(S.izabran)); GAR.auto.position.set(0, 0, 1.6); GAR.auto.rotation.y = PI / 2;
  DOD = { g, mesta, mesto, pehar, posle, t: 0, dignut: false }; document.body.classList.add('dodela'); kam.clearViewOffset(); Zvuk.muzika(false); budi();
}
function zatvoriDodelu() {
  if (!DOD) return; const { g } = DOD; DOD = null; GAR.s.remove(cest.o); baciBolid(g); uspavaj();
  osveziBolid(); document.body.classList.remove('dodela'); velicina();
}
function crtajDodelu(dt) {
  const D = DOD; D.t += dt; const t = D.t, m = q => { q = stegni(q, 0, 1); return q * q * (3 - 2 * q); }, dize = m((t - DIZE) / .75), ja = D.mesta[D.mesto - 1], jx = ja.position.x, jy = ja.position.y;
  // pehar je u šakama, pa prati ruke: od grudi do iznad glave, a na kraju se njiše
  const a = 1.05 + dize * 1.95 + (dize === 1 ? Math.sin(t * 5) * .06 : 0); for (const r of ja.userData.ruke) r.rotation.x = -a; D.pehar.position.set(0, 1.33 - .55 * Math.cos(a) + .02, .55 * Math.sin(a)); ja.rotation.z = dize * Math.sin(t * 2.5) * .035;
  D.mesta.forEach((f, n) => { if (f === ja) return; const [l, d] = f.userData.ruke, p = Math.abs(Math.sin(t * 9 + n)); for (const r of [l, d]) r.rotation.x = -1.35; l.rotation.z = .2 + p * .28; d.rotation.z = -.2 - p * .28; });      // ostali tapšu
  if (!D.dignut && t > DIZE + .35) { D.dignut = true; Zvuk.efekat('pehar'); poruka(['', 'Šampionski pehar je tvoj!', 'Srebrni pehar je tvoj!', 'Bronzani pehar je tvoj!'][D.mesto], 2.6); D.konfete = 0; }
  if (D.dignut && !MIRNO.matches && (D.konfete -= dt) <= 0) { D.konfete = .32; const x = (Math.random() - .5) * 7; cest.prsni(x, 4.6 + Math.random() * 1.6, -2.6 + Math.random() * 2, 34, 5, [...SIJALICE, PEHAR_BOJE[D.mesto]], { pad: 3.2 }); }
  // kamera: nisko pored bolida, pa uz postolje do pehara, a na kraju se odmakne da se vidi i ekran
  const uz = m((t - .3) / 2.3), od = m((t - 4.6) / 2.6), s = MIRNO.matches ? 1 : od, u = MIRNO.matches ? 1 : uz, usp = kam.aspect < 1 ? 1.75 : 1, P = [[-5.2, .7, 5.6], [jx + .5, jy + 1.35, 1.75], [.9, 2.2, 7 * usp]], G = [[0, .7, .6], [jx, jy + 1.5, -1.9], [0, 3.05, -1.9]];
  const izm = Q => Q[0].map((q, i) => { const v = q + (Q[1][i] - q) * u; return v + (Q[2][i] - v) * s; }); kam.position.set(...izm(P)); kam.up.copy(GORE); kam.lookAt(...izm(G)); if (kam.fov !== 46) { kam.fov = 46; kam.updateProjectionMatrix(); }
  GAR.t += dt; GAR.neb.position.copy(kam.position); if (GAR.pad) { const q = GAR.pad.material.uniforms; q.t.value = GAR.t; q.k.value.copy(kam.position); q.r.value = visinaTacke(); }
  if (t > KRAJ_DODELE) krajDodele();
}
function krajDodele() { const f = DOD?.posle; zatvoriDodelu(); f?.(); }
document.addEventListener('pointerdown', () => { if (DOD?.t > 1) krajDodele(); });      // ko ne želi da gleda, dodirne ekran
