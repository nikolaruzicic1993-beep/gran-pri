// Model bolida iz delova. Prednja strana je +z, širina po x, jedinica je metar.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const PI = Math.PI;

function deo(g, boja, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s } = {}) {
  g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
  return { g, boja };
}
const kutija = (w, h, d, b, o) => deo(new THREE.BoxGeometry(w, h, d), b, o);
const valjak = (r1, r2, h, b, o = {}) => deo(new THREE.CylinderGeometry(r1, r2, h, o.n || 10), b, o);
const kupa = (r, h, b, o = {}) => deo(new THREE.ConeGeometry(r, h, o.n || 8), b, o);
const kugla = (r, b, o = {}) => deo(new THREE.IcosahedronGeometry(r, o.n ?? 1), b, o);
const lopta = (r, b, o = {}) => deo(new THREE.SphereGeometry(r, 14, 10), b, o);
const obruc = (r, t, b, o = {}) => deo(new THREE.TorusGeometry(r, t, o.n || 6, o.m || 16, o.luk || PI * 2), b, o);

function spoji(lista) {                                          // sve delove u jednu geometriju, boja po temenu
  const gs = lista.map(d => { const g = d.g.index ? d.g.toNonIndexed() : d.g; return [g, d.boja]; });
  const n = gs.reduce((a, [g]) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2);
  let o = 0;
  for (const [g, b] of gs) {
    const a = g.attributes, k = a.position.count; P.set(a.position.array, o * 3); N.set(a.normal.array, o * 3); if (a.uv) U.set(a.uv.array, o * 2);
    _c.set(b || '#ffffff'); for (let i = 0; i < k; i++) { C[(o + i) * 3] = _c.r; C[(o + i) * 3 + 1] = _c.g; C[(o + i) * 3 + 2] = _c.b; }
    o += k;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  return g;
}

// Glatko telo kroz preseke [z, polaŠirine, polaVisine, sredinaY, zaobljenost, sredinaX]
function telo(P, x0 = 0) {
  const R = 20, D = 5, poz = [], uv = [], ind = [], K = P.map(p => [p[0], p[1], p[2], p[3], p[4] || 2.4, (p[5] || 0) + x0]), n = K.length;
  let red = 0;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (i === n - 2 ? D + 1 : D); j++) {
    const t = j / D, [a, b, c, d] = [K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(n - 1, i + 2)]];
    const v = b.map((_, k) => k === 0 ? b[0] + (c[0] - b[0]) * t : .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3));
    for (let r = 0; r < R; r++) {
      const u = r / R * PI * 2 - PI / 2, cu = Math.cos(u), su = Math.sin(u), e = 2 / v[4];
      const x = v[5] + Math.max(.004, v[1]) * Math.sign(cu) * Math.abs(cu) ** e, y = v[3] + Math.max(.004, v[2]) * Math.sign(su) * Math.abs(su) ** e;
      poz.push(x, y, v[0]); uv.push((v[0] + 2.7) / 5.6, .5 + Math.atan2(x, y - .3) / PI / 2);
    }
    if (red++) for (let r = 0; r < R; r++) { const a = (red - 2) * R + r, b = (red - 2) * R + (r + 1) % R; ind.push(a, a + R, b, b, a + R, b + R); }
  }
  const zat = (o, ob) => { for (let r = 1; r < R - 1; r++) ob ? ind.push(o, o + r + 1, o + r) : ind.push(o, o + r, o + r + 1); };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  zat(0, true); zat((red - 1) * R, false); g.setIndex(ind); g.computeVertexNormals();
  return { g };
}

// Krilce: daska koja se povija prema krajevima
function letva(sirina, tetiva, boja, { y, z, x = 0, nagib = 0, luk = 0, strela = 0, deb = .028 }) {
  const g = new THREE.BoxGeometry(sirina, deb, tetiva, 12, 1, 1); g.rotateX(nagib); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = Math.abs(p.getX(i)) / (sirina / 2); p.setY(i, p.getY(i) + luk * t * t); p.setZ(i, p.getZ(i) - strela * t * t); }
  g.computeVertexNormals(); return deo(g, boja, { x, y, z });
}
const plocaOblik = (tacke, deb, boja, o) => {                    // ravan oblik u ravni z-y, debljina po x
  const s = new THREE.Shape(tacke.map(([z, y]) => new THREE.Vector2(z, y))), g = new THREE.ExtrudeGeometry(s, { depth: deb, bevelEnabled: false });
  g.rotateY(-PI / 2); g.translate(deb / 2, 0, 0); return deo(g, boja, o);
};
const cev = (a, b, r, boja) => {                                 // šipka od tačke a do tačke b
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), g = new THREE.CylinderGeometry(r, r, A.distanceTo(B), 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return { g, boja };
};

const CRNO = '#15171b', KARBON = '#23262c', METAL = '#9aa3ad', ZLATO = '#e8b23a', ZELENO = '#1c7a43', CRVENO = '#d3202f';

const TRUPOVI = [ // preseci iza nosa: retro cigara, osamdesete, dvehiljadite, moderni, budućnost
  [[.95,.33,.25,.44,2.2],[.2,.4,.28,.46,2.2],[-.6,.4,.32,.5,2.2],[-1.5,.3,.27,.48,2],[-2.35,.07,.08,.46,2]],
  [[.95,.32,.2,.43,3.6],[.2,.4,.26,.46,3.6],[-.6,.42,.3,.5,3.2],[-1.5,.27,.24,.46,3],[-2.3,.13,.12,.42,3]],
  [[.95,.27,.2,.47,2.8],[.2,.37,.27,.5,2.6],[-.6,.36,.35,.56,2.4],[-1.5,.18,.25,.5,2.2],[-2.35,.07,.09,.42,2]],
  [[.95,.3,.21,.48,3.2],[.2,.39,.28,.51,3],[-.6,.35,.38,.59,2.4],[-1.5,.15,.26,.53,2.2],[-2.45,.05,.1,.44,2]],
  [[1.1,.26,.17,.45,2.6],[.25,.4,.27,.5,2.4],[-.6,.36,.4,.6,2],[-1.6,.15,.3,.58,2],[-2.6,.03,.06,.52,2]],
];
const NOSEVI = [ // vrh i sredina
  [[2.72,.05,.04,.33,2],[2.5,.11,.08,.35,2.2],[1.8,.2,.14,.41,2.4]],
  [[2.6,.2,.04,.3,3.5],[2.4,.25,.07,.31,3.5],[1.8,.29,.13,.38,3.2]],
  [[2.95,.015,.015,.34,2],[2.5,.07,.06,.36,2],[1.8,.16,.12,.42,2]],
  [[2.75,.09,.03,.2,3],[2.5,.13,.06,.23,3],[1.8,.19,.12,.38,2.8]],
  [[2.7,.1,.05,.27,4],[2.45,.13,.08,.31,4],[1.85,.17,.09,.48,4]],
  [[2.88,.13,.025,.22,3],[2.6,.16,.05,.26,3],[2.2,.1,.09,.36,2.4],[1.75,.19,.14,.43,2.4]],
];
const BOKOVI = [ // jedna strana, x se dodaje za levu i desnu
  [[.75,.16,.13,.42,3,.6],[.45,.26,.2,.42,3.2,.62],[-.6,.27,.2,.38,3,.6],[-1.4,.1,.1,.32,2.4,.34]],
  [[.5,.05,.12,.42,2.4,.46],[.2,.13,.18,.42,2.6,.48],[-.6,.13,.2,.4,2.6,.45],[-1.4,.06,.1,.36,2.2,.3]],
  [[.8,.2,.08,.52,3,.6],[.5,.28,.14,.5,3,.64],[-.5,.27,.17,.45,2.8,.6],[-1.5,.08,.12,.34,2.4,.3]],
  [[.8,.24,.13,.44,3,.64],[.4,.34,.2,.44,3,.68],[-.6,.35,.2,.4,3,.66],[-1.35,.18,.12,.32,2.6,.46]],
  [[.6,.3,.17,.36,6,.64],[.4,.32,.2,.37,6,.66],[-.7,.32,.2,.37,6,.64],[-1.2,.24,.15,.33,6,.54]],
  [[.95,.05,.03,.5,2,.78],[.4,.17,.08,.5,2.4,.74],[-.6,.2,.1,.46,2.4,.68],[-1.6,.05,.04,.42,2,.5]],
];

function felna(tip, boja) {                                       // spoljna strana je +x
  const d = [], krak = (n, w, r0, r1, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + (o.a || 0), r = (r0 + r1) / 2; d.push(kutija(o.d || .035, r1 - r0, w, o.b?.(i) || boja, { x: o.x || .13, y: Math.cos(a) * r, z: Math.sin(a) * r, rx: a + (o.kos || 0) })); } };
  d.push(deo(new THREE.CylinderGeometry(.25, .25, .3, 20, 1, true), boja, { rz: PI / 2 }), obruc(.245, .014, boja, { ry: PI / 2, x: .15 }), valjak(.225, .225, .02, '#2a2d33', { rz: PI / 2, x: .02, n: 18 }), valjak(.05, .06, .08, METAL, { rz: PI / 2, x: .14 }));
  if (tip === 0) krak(5, .07, .03, .24);
  if (tip === 1) krak(10, .028, .03, .24);
  if (tip === 2) { krak(6, .035, .03, .15); krak(6, .025, .13, .25, { kos: .35 }); krak(6, .025, .13, .25, { kos: -.35 }); }
  if (tip === 3) d.push(deo(new THREE.ConeGeometry(.24, .05, 24), boja, { rz: -PI / 2, x: .15 }), obruc(.15, .008, CRNO, { ry: PI / 2, x: .165 }));
  if (tip === 4) krak(12, .06, .05, .24, { kos: .6, d: .02 });
  if (tip === 5) { krak(14, .014, .04, .24, { kos: .5 }); krak(14, .014, .04, .24, { kos: -.5, x: .12 }); }
  if (tip === 6) { krak(5, .055, .02, .2, { kos: .3 }); krak(5, .055, .02, .2, { kos: -.3 }); krak(5, .03, .16, .24); }
  if (tip === 7) { krak(6, .026, .02, .24); for (const r of [.1, .165]) krak(12, .018, r, r + .055, { a: 0, kos: 0, x: .131 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const a = i / 6 * PI * 2; d.push(kutija(.03, .07, .018, boja, { x: .13, y: Math.cos(a) * .17 + Math.cos(a + s * .8) * .03, z: Math.sin(a) * .17 + Math.sin(a + s * .8) * .03, rx: a + s * .8 })); } }
  if (tip === 8) krak(12, .1, .03, .24, { kos: .45, d: .03, b: i => i % 2 ? '#ffffff' : boja });
  return d;
}
function tocak(k, sirina) {
  const h = .19 * sirina, prof = [[.24, -h * .92], [.3, -h], [.345, -h * .9], [.37, -h * .6], [.37, h * .6], [.345, h * .9], [.3, h], [.24, h * .92]].map(p => new THREE.Vector2(...p));
  const d = [deo(new THREE.LatheGeometry(prof, 28), '#1b1c1f', { rz: -PI / 2 })];
  for (const s of [-1, 1]) d.push(deo(new THREE.RingGeometry(k.gume === 2 ? .255 : .3, k.gume === 2 ? .33 : .325, 28), k.gume === 2 ? '#f4f4f0' : k.gumeBoja, { ry: s * PI / 2, x: s * (h + .003) }));
  if (k.gume === 1) for (let i = 0; i < 20; i++) for (const s of [-1, 1]) d.push(kutija(h * .8, .012, .02, '#0a0a0b', { x: s * h * .4, y: Math.cos(i / 20 * PI * 2) * .368, z: Math.sin(i / 20 * PI * 2) * .368, rx: i / 20 * PI * 2, ry: 0 }));
  if (k.gume === 3) for (let i = 0; i < 32; i++) d.push(kutija(.022, .03, .022, '#d8dde2', { x: ((i * 7) % 5 - 2) / 2 * h * .55, y: Math.cos(i / 32 * PI * 2) * .372, z: Math.sin(i / 32 * PI * 2) * .372, rx: i / 32 * PI * 2 }));
  return d.concat(felna(k.felne, k.felneBoja).map(f => { f.g.scale(sirina, 1, 1); return f; }));
}

// Šara na laku: u po dužini (zadnji kraj levo), v oko trupa (sredina slike je vrh).
function slikaLaka(k, W, ime) {
  const c = document.createElement('canvas'); c.width = W; c.height = W / 2; const x = c.getContext('2d'), H = W / 2, [a, b, t] = [k.boja1, k.boja2, k.boja3], R = slucaj(k.broj * 7 + 3), u = p => p * W, v = p => p * H;
  x.fillStyle = a; x.fillRect(0, 0, W, H);
  const pol = f => { f(); x.save(); x.translate(0, H); x.scale(1, -1); f(); x.restore(); };       // isto levo i desno
  const oblik = (boja, ...q) => { x.fillStyle = boja; x.beginPath(); q.forEach(([p, r], i) => x[i ? 'lineTo' : 'moveTo'](u(p), v(r))); x.fill(); };
  const s = k.sara;
  if (s === 1) { x.fillStyle = b; x.fillRect(0, v(.455), W, v(.09)); x.fillStyle = t; x.fillRect(0, v(.435), W, v(.012)); x.fillRect(0, v(.553), W, v(.012)); }
  if (s === 2) pol(() => { x.fillStyle = b; x.fillRect(0, v(.4), W, v(.05)); x.fillStyle = t; x.fillRect(0, v(.27), W, v(.02)); });
  if (s === 3) { oblik(b, [0, 0], [.42, 0], [.55, .5], [.42, 1], [0, 1]); pol(() => oblik(t, [.42, 0], [.45, 0], [.58, .5], [.55, .5])); }
  if (s === 4) for (let i = 0; i < 6; i++) pol(() => oblik(i % 2 ? t : b, [i * .17, 0], [i * .17 + .07, 0], [i * .17 + .17, .5], [i * .17 + .1, .5]));
  if (s === 5) for (let i = 0; i < 24; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2 && i < 13) { x.fillStyle = b; x.fillRect(u(i / 24), v(j / 12), u(1 / 24) + 1, v(1 / 12) + 1); }
  if (s === 6) pol(() => { for (const [boja, o] of [[b, .3], [t, .2], [a, .16]]) { x.fillStyle = boja; x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 40; i++) x.lineTo(u(i / 40), v(o + Math.sin(i / 40 * 9) * .07)); x.lineTo(W, 0); x.fill(); } });
  if (s === 7) pol(() => { for (const [boja, m] of [[t, 1], [b, .72]]) { x.fillStyle = boja; for (let i = 0; i < 6; i++) { const y = i * .1, l = (.35 + (i * 37 % 10) / 22) * m; x.beginPath(); x.moveTo(W, v(y - .02)); x.bezierCurveTo(u(1 - l * .5), v(y - .06), u(1 - l * .6), v(y + .09), u(1 - l), v(y + .05)); x.bezierCurveTo(u(1 - l * .5), v(y + .14), u(1 - l * .3), v(y + .08), W, v(y + .1)); x.fill(); } } });
  if (s === 8) for (let i = 0; i < 90; i++) { x.fillStyle = [b, t, a][i % 3]; x.beginPath(); x.ellipse(R() * W, R() * H, W * (.02 + R() * .05), H * (.03 + R() * .06), R() * 3, 0, 7); x.fill(); }
  if (s === 9) for (let i = -4; i < 16; i++) { x.fillStyle = i % 2 ? b : a; x.beginPath(); x.moveTo(u(i / 12), 0); x.lineTo(u((i + 1) / 12), 0); x.lineTo(u((i + 4) / 12), H); x.lineTo(u((i + 3) / 12), H); x.fill(); }
  if (s === 10) { x.strokeStyle = b; x.lineCap = 'round'; for (let i = 0; i < 46; i++) { const X = R() * W, Y = R() * H, r = W * (.008 + R() * .02); x.lineWidth = r * .22; for (let j = 0; j < 3; j++) { const q = j * PI / 3; x.beginPath(); x.moveTo(X - Math.cos(q) * r, Y - Math.sin(q) * r); x.lineTo(X + Math.cos(q) * r, Y + Math.sin(q) * r); x.stroke(); } } }
  if (s === 11) { x.fillStyle = b; for (const p of [.14, .42, .7]) x.fillRect(u(p), 0, u(.045), H); x.fillRect(0, v(.46), W, v(.08)); pol(() => { x.fillRect(0, v(.18), W, v(.05)); }); x.fillStyle = t; for (const p of [.158, .438, .718]) x.fillRect(u(p), 0, u(.009), H); }
  if (s === 12) pol(() => { for (const [boja, o] of [[t, .02], [b, 0]]) oblik(boja, [.02 + o, .2], [.36 + o, .33 - o], [.33 + o, .22], [.68 + o, .37 - o], [.64 + o, .25], [1, .42 - o], [.7, .18 + o], [.73, .29], [.42, .13 + o], [.44, .25], [.02, .12 + o]); });
  if (s === 13) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, a); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { x.fillStyle = i % 5 ? '#fff' : t; x.beginPath(); x.arc(R() * W, R() * H, W * (.0008 + R() ** 4 * .004), 0, 7); x.fill(); } }
  if (k.lak === 5) { x.globalAlpha = .55; for (let i = 0; i < W; i += 8) for (let j = 0; j < H; j += 8) { x.fillStyle = (i + j) / 8 % 2 ? '#0a0b0d' : '#3a3e45'; x.fillRect(i, j, 8, 8); } x.globalAlpha = 1; }
  if (k.lak === 6) for (let i = 0; i < W * 5; i++) { x.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.35)'; x.fillRect(R() * W, R() * H, 1.5, 1.5); }
  // Broj i nalepnica: vrh nosa i oba boka. Na bokovima je slika sabijena, zato se crta niže.
  const pisi = (tekst, p, r, vel, okret, sab, krug) => {
    x.save(); x.translate(u(p), v(r)); x.rotate(okret); x.scale(1, 1); x.scale(sab ? 1 : .8, sab || 1); x.font = `italic 800 ${W * vel}px "Barlow Condensed",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (krug) { x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, W * vel * .68, 0, 7); x.fill(); x.fillStyle = '#101318'; } else { x.lineWidth = W * vel * .16; x.strokeStyle = 'rgba(0,0,0,.55)'; x.strokeText(tekst, 0, 0); x.fillStyle = '#fff'; }
    x.fillText(tekst, 0, W * vel * .04); x.restore();
  };
  pisi(k.broj, .78, .5, .052, -PI / 2, 0, true);
  for (const [r, o] of [[.265, PI], [.735, 0]]) { pisi(k.broj, .51, r, .06, o, .6); if (k.nalepnice) pisi(DELOVI.find(d => d.id === 'nalepnice').opcije[k.nalepnice][0].toUpperCase(), .35, r, .032, o, .62); else if (ime) pisi(ime.toUpperCase(), .345, r, Math.min(.05, .27 / ime.length), o, .62); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}

const LAKOVI = [{ roughness: .28, metalness: .1 }, { roughness: .95, metalness: 0 }, { roughness: .5, metalness: .25 }, { roughness: .32, metalness: .75 }, { roughness: .22, metalness: .45 },
  { roughness: .3, metalness: .4 }, { roughness: .3, metalness: .7 }, { roughness: .04, metalness: 1 }, { roughness: .08, metalness: .1, transparent: true, opacity: .72 }];
function lakMaterijal(k, fino, o) {
  const p = { ...LAKOVI[k.lak], ...o };
  if (!fino) return new THREE.MeshStandardMaterial(p);
  if (k.lak === 0 || k.lak === 5 || k.lak === 6) Object.assign(p, { clearcoat: 1, clearcoatRoughness: .06 });
  if (k.lak === 4) Object.assign(p, { iridescence: 1, iridescenceIOR: 1.8, clearcoat: 1 });
  return new THREE.MeshPhysicalMaterial(p);
}
const matObican = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .25 });
const matSvetli = new THREE.MeshBasicMaterial({ vertexColors: true });
const matStaklo = new THREE.MeshStandardMaterial({ color: '#bfe6ff', roughness: .05, metalness: .2, transparent: true, opacity: .32, side: THREE.DoubleSide });

function kacigaDelovi(M, k, ky, z) {
  const c3 = k.boja3; M.push(lopta(.165, k.kacigaBoja, { y: ky, z, sy: 1.02, sz: 1.12 }), lopta(.15, '#0a0c12', { y: ky + .005, z: z + .04, sx: 1.03, sy: .42, sz: 1.08 }));
  if (k.kaciga === 1) M.push(obruc(.166, .014, c3, { y: ky, z, ry: PI / 2, sx: 1.1 }));
  if (k.kaciga === 2) M.push(lopta(.168, c3, { y: ky + .035, z: z - .015, sy: .86, sz: 1.08 }));
  if (k.kaciga === 3) for (let i = 0; i < 5; i++) M.push(kutija(.03, .012, .11, ZLATO, { y: ky + .165, z: z - .01 + Math.cos(i * 1.257) * .04, x: Math.sin(i * 1.257) * .04, ry: i * 1.257 }));
  if (k.kaciga === 4) M.push(kupa(.14, .26, CRVENO, { y: ky + .22, z: z - .06, rx: -.5, n: 12 }), obruc(.14, .035, '#ffffff', { y: ky + .11, z: z - .02, rx: PI / 2 - .3 }), kugla(.045, '#ffffff', { y: ky + .33, z: z - .13 }));
}
function napraviBolid(k, bolid, fino) {
  const A = [], V = [], M = [], S = [], G = [], kb = k.krilaBoja, c3 = k.boja3, obe = f => { f(-1); f(1); };
  // trup, nos, bokovi, poklopac
  const T = TRUPOVI[bolid.trup]; A.push(telo([...NOSEVI[k.nos], ...T]));
  for (const s of [-1, 1]) A.push(telo(BOKOVI[k.bokovi].map(p => [p[0], p[1], p[2], p[3], p[4], p[5] * s])));
  if (k.bokovi !== 5) obe(s => { const p = BOKOVI[k.bokovi][0]; M.push(lopta(1, '#08090b', { x: p[5] * s, y: p[3], z: p[0] + .005, sx: p[1] * .86, sy: p[2] * .8, sz: .03 })); });
  const vrh = T[2][3] + T[2][2], P = k.poklopac;
  if (P >= 1) { const h = [0, .12, .22, .14, .14, .06][P]; A.push(telo([[-.3, .13, .1, vrh + h - .06, 2.4], [-.6, .15, .16, vrh + h - .1, 2.2], [-1.3, .1, .16, vrh - .1, 2], [-2, .03, .08, vrh - .26, 2]])); M.push(lopta(1, '#08090b', { y: vrh + h - .05, z: -.3, sx: .11, sy: .085, sz: .03 })); }
  else A.push(telo([[-.28, .16, .06, vrh - .05, 2.2], [-.7, .16, .1, vrh - .07, 2.2], [-1.6, .06, .06, vrh - .18, 2]]));
  if (P === 3 || P === 4) V.push(plocaOblik([[-.75, vrh], [-1.0, vrh + .3], [-2.05, vrh + .26], [-2.15, vrh - .3], [-1.3, vrh - .2]], .025, c3));
  if (P === 4) V.push(letva(.7, .16, kb, { y: vrh + .31, z: -1.85, nagib: .15 }));
  if (P === 5) obe(s => V.push(plocaOblik([[-.4, vrh - .1], [-.9, vrh + .16], [-1.9, vrh + .08], [-2, vrh - .3]], .02, c3, { x: s * .14, rz: -s * .12 })));
  // vozač
  M.push(lopta(1, '#0b0c0f', { y: vrh - .13, z: .22, sx: .27, sy: .11, sz: .48 }));
  const ky = vrh + .13; if (!k.prazan) { M.push(lopta(.19, k.odelo, { y: vrh - .08, z: .06, sx: 1.35, sy: .8, sz: .9 })); kacigaDelovi(M, k, ky, .06); }      // prazan: vozač je na postolju
  M.push(obruc(.1, .014, CRNO, { y: vrh - .03, z: .47, rx: -.4 }));
  if (k.halo === 1) V.push(deo(new THREE.TorusGeometry(.3, .026, 8, 20, PI), kb, { rx: PI / 2, y: vrh + .19, z: .22, sz: 1.35 }), cev([0, vrh + .19, .62], [0, vrh - .1, .74], .022, kb), cev([.3, vrh + .19, .22], [.27, vrh - .02, -.2], .024, kb), cev([-.3, vrh + .19, .22], [-.27, vrh - .02, -.2], .024, kb));
  if (k.halo === 2) { G.push(deo(new THREE.CylinderGeometry(.27, .33, .34, 20, 1, true, -PI / 2, PI), '#fff', { y: vrh + .06, z: .25, sz: 1.5 })); V.push(deo(new THREE.TorusGeometry(.27, .018, 6, 20, PI), kb, { rx: PI / 2, y: vrh + .23, z: .25, sz: 1.5 })); }
  if (k.halo === 3) M.push(deo(new THREE.TorusGeometry(.2, .024, 8, 14, PI), METAL, { y: vrh - .02, z: -.24, sy: 1.75 }));
  if (k.halo === 4) { for (const z of [-.24, .5]) M.push(deo(new THREE.TorusGeometry(.24, .02, 6, 14, PI), METAL, { y: vrh - .04, z, sy: 1.6 })); obe(s => M.push(cev([s * .17, vrh + .23, -.24], [s * .17, vrh + .23, .5], .018, METAL))); }
  // prednje krilo
  const kp = k.krilaP, fz = 2.42, bp = (h, l, y, z, x) => obe(s => V.push(plocaOblik([[z + l / 2, y], [z + l / 2 - .1, y + h], [z - l / 2, y + h * 1.1], [z - l / 2, y]], .022, c3, { x: s * x })));
  if (kp === 0) { V.push(letva(1.6, .3, kb, { y: .2, z: fz, nagib: .12 })); bp(.16, .36, .13, fz, .8); }
  if (kp === 1) { V.push(letva(1.76, .26, kb, { y: .17, z: fz + .06, nagib: .08 }), letva(1.76, .18, c3, { y: .24, z: fz - .16, nagib: .3 })); bp(.2, .5, .11, fz - .03, .88); }
  if (kp === 2 || kp === 3 || kp === 5) {
    const L = kp === 5 ? .16 : .06, st = kp === 5 ? .34 : .16;
    [[.24, .15, .1, kb], [.17, .2, -.08, c3], [.14, .27, -.21, kb]].forEach(([t, y, z, b], i) => V.push(letva(1.9, t, b, { y, z: fz + z + .08, nagib: .08 + i * .16, luk: L, strela: st })));
    if (kp !== 5) bp(.22, .56, .14, fz - .16, .95); else obe(s => V.push(plocaOblik([[fz - .1, .28], [fz - .22, .5], [fz - .55, .54], [fz - .5, .28]], .02, c3, { x: s * .95 })));
    if (kp === 3) obe(s => V.push(letva(.36, .12, c3, { x: s * .72, y: .4, z: fz - .2, nagib: .35 }), letva(.3, .1, kb, { x: s * .75, y: .48, z: fz - .28, nagib: .5 })));
  }
  if (kp === 4) { V.push(letva(1.86, .36, kb, { y: .19, z: fz + .12, nagib: .06, strela: .5 }), letva(1.7, .16, c3, { y: .27, z: fz - .14, nagib: .3, strela: .45 })); obe(s => V.push(plocaOblik([[fz - .2, .16], [fz - .4, .42], [fz - .6, .42], [fz - .6, .16]], .022, c3, { x: s * .92 }))); }
  if (kp === 6) { V.push(letva(1.5, .22, kb, { y: .24, z: fz, nagib: .12 })); obe(s => { V.push(deo(new THREE.TorusGeometry(.2, .028, 8, 12, PI * 1.1), ZLATO, { ry: PI / 2, rx: 0, x: s * .76, y: .3, z: fz + .24, rz: PI / 2 }), cev([s * .76, .1, fz + .24], [s * .76, .1, fz - .6], .028, ZLATO), cev([s * .76, .1, fz], [s * .74, .24, fz], .02, ZLATO)); }); }
  obe(s => V.push(cev([s * .1, .2, fz], [s * .1, .34, fz - .02], .018, kb)));
  // zadnje krilo
  const kz = k.krilaZ, rz = -2.32, zp = (y0, y1, l, x, o = 0) => obe(s => V.push(plocaOblik([[rz + l / 2 + o, y0], [rz + l / 2, y1 - .06], [rz + l / 2 - .06, y1], [rz - l / 2, y1], [rz - l / 2, y0 + .1]], .025, c3, { x: s * x })));
  if (kz === 0) { V.push(letva(1.36, .3, kb, { y: .92, z: rz + .06, nagib: .16 }), letva(1.36, .2, c3, { y: 1.01, z: rz - .14, nagib: .5 })); zp(.48, 1.08, .56, .69); }
  if (kz === 1) { V.push(letva(1.4, .24, kb, { y: .76, z: rz, nagib: .1 })); zp(.46, .84, .42, .7); }
  if (kz === 2) { V.push(letva(1.72, .42, kb, { y: .84, z: rz, nagib: .16 }), letva(1.72, .18, c3, { y: .96, z: rz - .26, nagib: .55 })); zp(.5, 1.02, .74, .87); }
  if (kz === 3) { for (const [y, z] of [[.74, .1], [.9, .02], [1.06, -.06]]) V.push(letva(1.36, .24, kb, { y, z: rz + z, nagib: .22 })); zp(.46, 1.16, .56, .69); }
  if (kz === 4) { V.push(letva(1.5, .32, kb, { y: .98, z: rz + .04, nagib: .16, luk: -.1 }), letva(1.5, .2, c3, { y: 1.08, z: rz - .17, nagib: .5, luk: -.1 })); obe(s => V.push(telo([[rz + .3, .015, .1, .72, 3, s * .74], [rz + .1, .02, .2, .76, 3, s * .75], [rz - .28, .02, .22, .84, 3, s * .74]]))); V[V.length - 1].boja = V[V.length - 2].boja = c3; }
  if (kz === 5) { V.push(letva(1.6, .3, kb, { y: 1.06, z: rz, nagib: .14, strela: -.14 })); obe(s => V.push(deo(new THREE.TorusGeometry(.2, .024, 6, 10, PI), c3, { x: s * .22, y: 1.0, z: rz - .02, ry: PI / 2, sy: 1.2 }), cev([s * .22, 1.0, rz + .18], [s * .1, .5, rz + .45], .022, c3))); obe(s => V.push(plocaOblik([[rz + .3, .94], [rz + .24, 1.16], [rz - .26, 1.2], [rz - .22, .94]], .022, c3, { x: s * .8 }))); }
  if (kz === 6) { V.push(letva(1.5, .28, kb, { y: .78, z: rz + .05, nagib: .14, luk: .07 }), letva(1.66, .3, c3, { y: 1.12, z: rz - .02, nagib: .2, luk: -.07 })); obe(s => V.push(cev([s * .74, .84, rz + .03], [s * .8, 1.06, rz - .02], .02, kb), cev([s * .3, .78, rz + .05], [s * .3, 1.12, rz - .02], .016, kb))); }
  if (kz !== 7) obe(s => V.push(cev([s * .12, .5, -2.0], [s * .14, kz === 1 ? .74 : .9, rz], .024, KARBON)));
  // pod, difuzor
  const zl = k.pod === 3 ? ZLATO : KARBON; M.push(kutija(1.36, .04, 2.5, KARBON, { y: .13, z: -.45 }), kutija(.5, .04, 1.2, KARBON, { y: .15, z: 1.2 }));
  obe(s => M.push(kutija(.03, .06, 2.4, zl, { x: s * .69, y: .16, z: -.45 })));
  if (k.pod === 1 || k.pod === 3) obe(s => { for (let i = 0; i < 4; i++) M.push(kutija(.02, .16, .26, zl, { x: s * (.66 - i * .015), y: .22, z: .6 - i * .34, ry: s * .3 })); });
  const dl = k.pod === 2 ? .62 : .36; M.push(deo(new THREE.BoxGeometry(1.1, .03, dl), KARBON, { y: .13 + dl * .25, z: -1.75 - dl / 2, rx: .5 })); for (let i = -2; i <= 2; i++) M.push(kutija(.018, dl * .55, dl, zl, { x: i * .25, y: .16 + dl * .16, z: -1.75 - dl / 2, rx: .25 }));
  // izduv
  const iz = k.izduv, plamen = [], ci = (x, y, z, r, rx = 0) => { M.push(valjak(r, r * .85, .34, METAL, { x, y, z, rx: PI / 2 + rx }), valjak(r * .8, r * .8, .02, '#050505', { x, y: y + Math.sin(rx) * .17, z: z - .17, rx: PI / 2 + rx })); plamen.push([x, y, z - .2]); };
  if (iz === 0) ci(0, .56, -2.15, .075); if (iz === 1) obe(s => ci(s * .15, .5, -2.1, .06)); if (iz === 2) for (const [x, y] of [[-.13, .46], [.13, .46], [-.13, .62], [.13, .62]]) ci(x, y, -2.05, .05);
  if (iz === 3) obe(s => { for (let i = 0; i < 4; i++) M.push(cev([s * .34, .62, -.75 - i * .16], [s * .52, .74, -.85 - i * .16], .032, METAL)); ci(s * .53, .72, -1.6, .055); M.push(cev([s * .53, .73, -.8], [s * .53, .72, -1.5], .045, METAL)); });
  if (iz === 4) obe(s => { M.push(deo(new THREE.CylinderGeometry(.045, .11, .4, 12, 1, true), ZLATO, { x: s * .2, y: .66, z: -2.05, rx: PI / 2 + .5 }), valjak(.09, .09, .01, '#120a04', { x: s * .2, y: .74, z: -2.2, rx: PI / 2 + .5 })); plamen.push([s * .2, .76, -2.25]); });
  // ogledala, vešanje, zadnje svetlo
  if (k.ogledala < 3) obe(s => { const x = [.52, .66, .54][k.ogledala]; V.push(k.ogledala === 2 ? lopta(.09, k.boja1, { x: s * x, y: vrh + .04, z: .62, sz: .6, sx: 1.3 }) : kutija(.18, .09, .07, k.boja1, { x: s * x, y: vrh + .04, z: .62 }), cev([s * .28, vrh - .12, .6], [s * (x - .05), vrh + .02, .62], .012, KARBON)); M.push(kutija(.14, .06, .01, '#cfe3f0', { x: s * x, y: vrh + .04, z: k.ogledala === 2 ? .57 : .58 })); });
  const dy = [0, -.04, .09][k.visina];
  obe(s => { for (const [y, z] of [[.28, 1.95], [.28, 1.55], [.46, 1.88], [.46, 1.62]]) M.push(cev([s * .17, y + .05, z], [s * .72, y - dy, 1.75], .017, KARBON)); for (const [y, z] of [[.28, -1.4], [.28, -1.85], [.5, -1.5], [.5, -1.75]]) M.push(cev([s * .14, y + .04, z], [s * .7, y - dy, -1.62], .02, KARBON)); });
  // ukrasi
  const vn = NOSEVI[k.nos][1], ny = vn[3] + vn[2], nz = vn[0], un = k.ukrasN;
  if (un === 1) { S.push(lopta(.11, '#ff2a2a', { y: ny + .02, z: nz + .2 })); }
  if (un === 2) { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; M.push(kugla(.05, i % 2 ? ZELENO : '#2c9a57', { x: Math.cos(a) * .15, y: ny + .14 + Math.sin(a) * .15, z: nz + .12 })); if (i % 3 === 0) S.push(kugla(.02, '#ff3b3b', { x: Math.cos(a) * .15, y: ny + .14 + Math.sin(a) * .15, z: nz + .17 })); } M.push(kutija(.12, .05, .04, CRVENO, { y: ny - .01, z: nz + .15 })); }
  if (un === 3) M.push(kupa(.045, .16, ZLATO, { y: ny + .08, z: nz }), lopta(.04, ZLATO, { y: ny + .18, z: nz }), deo(new THREE.ConeGeometry(.05, .22, 4), ZLATO, { y: ny + .13, z: nz - .1, rx: -1.9, sx: 1.8 }));
  if (un === 4) obe(s => M.push(lopta(.09, '#ffffff', { x: s * .1, y: ny + .06, z: nz - .05 }), lopta(.045, '#0a0a0a', { x: s * .09, y: ny + .08, z: nz + .02 })));
  if (un === 5) obe(s => M.push(deo(new THREE.TorusGeometry(.12, .035, 6, 10, PI * .9), '#3a2415', { x: s * .12, y: ny + .03, z: nz + .1, rz: PI + s * .3 })));
  const uy = vrh + [0, .16, .27, .19, .19, .1][P], uz = -.6, ug = k.ukrasG;
  if (ug === 1) M.push(cev([0, uy - .1, -.7], [0, uy + .6, -.85], .01, METAL), kutija(.012, .17, .3, CRVENO, { y: uy + .5, z: -1 }), kutija(.014, .06, .3, '#ffffff', { y: uy + .5, z: -1 }));
  if (ug === 2) M.push(kupa(.2, .42, CRVENO, { y: uy + .16, z: uz - .04, rx: -.35, n: 14 }), obruc(.19, .05, '#ffffff', { y: uy, z: uz, rx: PI / 2 }), lopta(.065, '#ffffff', { y: uy + .37, z: uz - .13 }));
  if (ug === 3) obe(s => { const b = '#7a4a26', q = [s * .06, uy - .06, uz], w = [s * .26, uy + .24, uz - .05], e = [s * .3, uy + .5, uz]; M.push(cev(q, w, .026, b), cev(w, e, .022, b), cev(w, [s * .46, uy + .36, uz + .04], .018, b), cev([s * .16, uy + .1, uz], [s * .3, uy + .12, uz + .14], .016, b)); });
  if (ug === 4) { [[.24, .3, .1], [.19, .27, .28], [.13, .24, .44]].forEach(([r, h, y]) => M.push(kupa(r, h, ZELENO, { y: uy + y, z: uz, n: 10 }))); S.push(kugla(.05, '#ffd84a', { y: uy + .6, z: uz, n: 0 })); ['#ff4b4b', '#ffd84a', '#59e0ff', '#ff4b4b', '#ffd84a', '#59e0ff', '#fff'].forEach((b, i) => S.push(kugla(.022, b, { x: Math.cos(i * 2.4) * (.21 - i * .017), z: uz + Math.sin(i * 2.4) * (.21 - i * .017), y: uy + .02 + i * .065 }))); }
  if (ug === 5) [[0, .3, CRVENO, '#fff'], [.2, .2, ZELENO, ZLATO], [-.19, .18, '#1f5fd0', '#fff']].forEach(([x, v, b, m], i) => { const o = { x, y: uy + v / 2 - .06, z: uz - .15 - (i % 2) * .1 }; M.push(kutija(v, v, v, b, o), kutija(v * 1.03, v * 1.03, v * .2, m, o), kutija(v * .2, v * 1.03, v * 1.03, m, o)); });
  if (ug === 6) { M.push(lopta(.16, '#ffffff', { y: uy + .06, z: uz }), lopta(.115, '#ffffff', { y: uy + .29, z: uz }), kupa(.025, .12, '#ff7a00', { y: uy + .29, z: uz + .15, rx: PI / 2 }), valjak(.08, .08, .12, CRNO, { y: uy + .44, z: uz }), valjak(.13, .13, .02, CRNO, { y: uy + .38, z: uz }), obruc(.1, .025, CRVENO, { y: uy + .19, z: uz, rx: PI / 2 })); obe(s => M.push(kugla(.014, CRNO, { x: s * .04, y: uy + .33, z: uz + .1, n: 0 }))); }
  if (ug === 7) { M.push(deo(new THREE.CylinderGeometry(.19, .16, .13, 16, 1, true), ZLATO, { y: uy + .06, z: uz }), valjak(.15, .15, .02, '#7a0c18', { y: uy + .06, z: uz })); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; M.push(kupa(.05, .14, ZLATO, { x: Math.cos(a) * .18, z: uz + Math.sin(a) * .18, y: uy + .18, n: 4 })); S.push(kugla(.024, i % 2 ? '#ff3b3b' : '#59e0ff', { x: Math.cos(a) * .18, z: uz + Math.sin(a) * .18, y: uy + .26 })); } }
  if (ug === 8) M.push(cev([0, uy - .1, uz], [0, uy + .2, uz], .02, METAL), kutija(.8, .015, .07, CRVENO, { y: uy + .21, z: uz, ry: .5 }), kutija(.07, .015, .8, ZLATO, { y: uy + .21, z: uz, ry: .5 }), kugla(.04, METAL, { y: uy + .22, z: uz }));
  if (ug === 9) obe(s => M.push(deo(new THREE.ConeGeometry(.12, .24, 4), k.boja1, { x: s * .16, y: uy + .08, z: uz, sz: .5, rz: -s * .2 }), deo(new THREE.ConeGeometry(.07, .15, 4), '#ff9fc0', { x: s * .16, y: uy + .07, z: uz + .035, sz: .5, rz: -s * .2 })));
  if (ug === 10) obe(s => M.push(deo(new THREE.ConeGeometry(.055, .3, 10), CRVENO, { x: s * .15, y: uy + .1, z: uz, rz: -s * .45 })));
  if (k.lampice) { const b = k.lampice === 1 ? ['#ffd27a'] : ['#ff4b4b', '#ffd84a', '#4be07a', '#59b8ff', '#ff7ae0']; for (let i = 0; i < 13; i++) obe(s => { const t = i / 12, z = 2.0 - t * 3.6, x = z > .8 ? .2 + (2 - z) * .1 : BOKOVI[k.bokovi].reduce((m, p) => Math.max(m, p[5] + p[1]), 0) * (z < -.9 ? .75 : 1) + .015; S.push(kugla(.028, b[i % b.length], { x: s * x, y: .44 + Math.sin(t * 25) * .04, z, n: 0 })); }); }

  // sklapanje
  const g = new THREE.Group(), kos = new THREE.Group(); g.add(kos); kos.position.y = dy;
  const dodaj = (l, m) => { if (!l.length) return; const o = new THREE.Mesh(spoji(l), m); o.castShadow = m !== matStaklo && m !== matSvetli; kos.add(o); return o; };
  dodaj(A, lakMaterijal(k, fino, { map: slikaLaka(k, fino ? 1024 : 512, fino && imeVozaca()) })); dodaj(V, lakMaterijal(k, fino, { vertexColors: true, side: THREE.DoubleSide })); dodaj(M, matObican); dodaj(S, matSvetli); dodaj(G, matStaklo);
  const svetlo = new THREE.Mesh(new THREE.BoxGeometry(.14, .1, .04), new THREE.MeshBasicMaterial({ color: '#ff1a1a' })); svetlo.position.set(0, .34, -2.38); kos.add(svetlo);
  const tockovi = [], gp = spoji(tocak(k, 1)), gz = spoji(tocak(k, 1.2));
  for (const [x, z, prednji] of [[.86, 1.75, 1], [-.86, 1.75, 1], [.83, -1.62, 0], [-.83, -1.62, 0]]) {
    const nosac = new THREE.Group(), v = new THREE.Group(), m = new THREE.Mesh(prednji ? gp : gz, matObican); m.castShadow = true;
    if (x < 0) m.rotation.y = PI; v.add(m); nosac.add(v); nosac.position.set(x, .37, z); g.add(nosac); tockovi.push({ nosac, v, prednji });
  }
  if (fino && imeVozaca() && k.krilaZ < 7) {                       // ime na zadnjem krilu, da ga vozač vidi celu trku
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 96; x.fillStyle = k.boja1; x.fillRect(0, 0, 512, 96); x.font = 'italic 800 84px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeText(imeVozaca().toUpperCase(), 256, 53, 480); x.fillStyle = '#fff'; x.fillText(imeVozaca().toUpperCase(), 256, 53, 480);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const o = new THREE.Mesh(new THREE.PlaneGeometry(1.28, .24).rotateY(PI), new THREE.MeshBasicMaterial({ map: tx, color: '#e8e8e8' })); o.position.set(0, k.krilaZ === 1 ? .64 : .74, -2.6); kos.add(o);
  }
  // tamna mrlja ispod poda, da bolid ne lebdi kad nema oštrog sunca
  const dno = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 6.3).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: mekKrug(), color: '#000', transparent: true, opacity: .72, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3 })); dno.position.y = .03; g.add(dno);
  let neon = null;
  if (k.neon) { neon = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.4), new THREE.MeshBasicMaterial({ map: mekKrug(), color: k.neon, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .9 })); neon.rotation.x = -PI / 2; neon.position.y = .06; g.add(neon); }
  g.userData = { kos, dno, dy, tockovi, svetlo, plamen: plamen.map(p => [p[0], p[1] + dy, p[2]]) };
  return g;
}
let _krug; function mekKrug() {
  if (_krug) return _krug; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return _krug = new THREE.CanvasTexture(c);
}
const baciMaterijal = m => { if ([matObican, matSvetli, matStaklo].includes(m)) return; if (m.map !== _krug) m.map?.dispose(); m.dispose(); };
function baciBolid(g) { g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); baciMaterijal(o.material); } }); g.removeFromParent(); }
const matDuh = new THREE.MeshStandardMaterial({ color: '#bfeaff', emissive: '#2f9fe0', emissiveIntensity: .7, roughness: .4, transparent: true, opacity: .5 });
function napraviDuha(k, bolid) {                                 // isti bolid, ceo od providnog plavog stakla
  const g = napraviBolid({ ...k, neon: '' }, bolid), u = g.userData; g.traverse(o => { if (o.isMesh) { baciMaterijal(o.material); o.material = matDuh; o.castShadow = false; } }); u.dno.visible = u.svetlo.visible = false; return g;
}
