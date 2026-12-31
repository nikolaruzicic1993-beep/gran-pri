// Model bolida iz delova. Prednja strana je +z, širina po x, jedinica je metar.
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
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

function spoji(lista) {
  // sve delove u jednu geometriju, boja po temenu
  const gs = lista.map(d => {
    const g = d.g.index ? d.g.toNonIndexed() : d.g;
    return [g, d.boja];
  });
  const n = gs.reduce((a, [g]) => a + g.attributes.position.count, 0);
  const P = new Float32Array(n * 3);
  const N = new Float32Array(n * 3);
  const C = new Float32Array(n * 3);
  const U = new Float32Array(n * 2);
  let o = 0;

  for (const [g, b] of gs) {
    const a = g.attributes;
    const k = a.position.count;
    P.set(a.position.array, o * 3);
    N.set(a.normal.array, o * 3);
    if (a.uv) U.set(a.uv.array, o * 2);
    _c.set(b || '#ffffff');
    for (let i = 0; i < k; i++) {
      C[(o + i) * 3] = _c.r;
      C[(o + i) * 3 + 1] = _c.g;
      C[(o + i) * 3 + 2] = _c.b;
    }
    o += k;
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  return g;
}

// Glatko telo kroz preseke [z, polaŠirine, polaVisine, sredinaY, zaobljenost, sredinaX]
function telo(P, x0 = 0) {
  const R = 20;
  const D = 5;
  const poz = [];
  const uv = [];
  const ind = [];
  const K = P.map(p => [p[0], p[1], p[2], p[3], p[4] || 2.4, (p[5] || 0) + x0]);
  const n = K.length;
  let red = 0;

  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < (i === n - 2 ? D + 1 : D); j++) {
      const t = j / D;
      const [a, b, c, d] = [K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(n - 1, i + 2)]];

      const v = b.map((_, k) =>
        k === 0
          ? b[0] + (c[0] - b[0]) * t
          : 0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3),
      );

      for (let r = 0; r < R; r++) {
        const u = (r / R) * PI * 2 - PI / 2;
        const cu = Math.cos(u);
        const su = Math.sin(u);
        const e = 2 / v[4];
        const x = v[5] + Math.max(0.004, v[1]) * Math.sign(cu) * Math.abs(cu) ** e;
        const y = v[3] + Math.max(0.004, v[2]) * Math.sign(su) * Math.abs(su) ** e;
        poz.push(x, y, v[0]);
        uv.push((v[0] + 2.7) / 5.6, 0.5 + Math.atan2(x, y - 0.3) / PI / 2);
      }

      if (red++)
        for (let r = 0; r < R; r++) {
          const a = (red - 2) * R + r;
          const b = (red - 2) * R + ((r + 1) % R);
          ind.push(a, a + R, b, b, a + R, b + R);
        }
    }

  const zat = (o, ob) => {
    for (let r = 1; r < R - 1; r++) ob ? ind.push(o, o + r + 1, o + r) : ind.push(o, o + r, o + r + 1);
  };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  zat(0, true);
  zat((red - 1) * R, false);
  g.setIndex(ind);
  g.computeVertexNormals();
  return { g };
}

// Krilce: daska koja se povija prema krajevima
function letva(sirina, tetiva, boja, { y, z, x = 0, nagib = 0, luk = 0, strela = 0, deb = 0.028 }) {
  const g = new THREE.BoxGeometry(sirina, deb, tetiva, 12, 1, 1);
  g.rotateX(nagib);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = Math.abs(p.getX(i)) / (sirina / 2);
    p.setY(i, p.getY(i) + luk * t * t);
    p.setZ(i, p.getZ(i) - strela * t * t);
  }
  g.computeVertexNormals();
  return deo(g, boja, { x, y, z });
}

const plocaOblik = (tacke, deb, boja, o) => {
  // ravan oblik u ravni z-y, debljina po x
  const s = new THREE.Shape(tacke.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: deb, bevelEnabled: false });
  g.rotateY(-PI / 2);
  g.translate(deb / 2, 0, 0);
  return deo(g, boja, o);
};

const cev = (a, b, r, boja) => {
  // šipka od tačke a do tačke b
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const g = new THREE.CylinderGeometry(r, r, A.distanceTo(B), 6);
  g.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()),
  );
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return { g, boja };
};

const CRNO = '#15171b';
const KARBON = '#23262c';
const METAL = '#9aa3ad';
const ZLATO = '#e8b23a';
const ZELENO = '#1c7a43';
const CRVENO = '#d3202f';

const TRUPOVI = [
  // preseci iza nosa: retro cigara, osamdesete, dvehiljadite, moderni, budućnost
  [
    [0.95, 0.33, 0.25, 0.44, 2.2],
    [0.2, 0.4, 0.28, 0.46, 2.2],
    [-0.6, 0.4, 0.32, 0.5, 2.2],
    [-1.5, 0.3, 0.27, 0.48, 2],
    [-2.35, 0.07, 0.08, 0.46, 2],
  ],
  [
    [0.95, 0.32, 0.2, 0.43, 3.6],
    [0.2, 0.4, 0.26, 0.46, 3.6],
    [-0.6, 0.42, 0.3, 0.5, 3.2],
    [-1.5, 0.27, 0.24, 0.46, 3],
    [-2.3, 0.13, 0.12, 0.42, 3],
  ],
  [
    [0.95, 0.27, 0.2, 0.47, 2.8],
    [0.2, 0.37, 0.27, 0.5, 2.6],
    [-0.6, 0.36, 0.35, 0.56, 2.4],
    [-1.5, 0.18, 0.25, 0.5, 2.2],
    [-2.35, 0.07, 0.09, 0.42, 2],
  ],
  [
    [0.95, 0.3, 0.21, 0.48, 3.2],
    [0.2, 0.39, 0.28, 0.51, 3],
    [-0.6, 0.35, 0.38, 0.59, 2.4],
    [-1.5, 0.15, 0.26, 0.53, 2.2],
    [-2.45, 0.05, 0.1, 0.44, 2],
  ],
  [
    [1.1, 0.26, 0.17, 0.45, 2.6],
    [0.25, 0.4, 0.27, 0.5, 2.4],
    [-0.6, 0.36, 0.4, 0.6, 2],
    [-1.6, 0.15, 0.3, 0.58, 2],
    [-2.6, 0.03, 0.06, 0.52, 2],
  ],
];

const NOSEVI = [
  // vrh i sredina
  [
    [2.72, 0.05, 0.04, 0.33, 2],
    [2.5, 0.11, 0.08, 0.35, 2.2],
    [1.8, 0.2, 0.14, 0.41, 2.4],
  ],
  [
    [2.6, 0.2, 0.04, 0.3, 3.5],
    [2.4, 0.25, 0.07, 0.31, 3.5],
    [1.8, 0.29, 0.13, 0.38, 3.2],
  ],
  [
    [2.95, 0.015, 0.015, 0.34, 2],
    [2.5, 0.07, 0.06, 0.36, 2],
    [1.8, 0.16, 0.12, 0.42, 2],
  ],
  [
    [2.75, 0.09, 0.03, 0.2, 3],
    [2.5, 0.13, 0.06, 0.23, 3],
    [1.8, 0.19, 0.12, 0.38, 2.8],
  ],
  [
    [2.7, 0.1, 0.05, 0.27, 4],
    [2.45, 0.13, 0.08, 0.31, 4],
    [1.85, 0.17, 0.09, 0.48, 4],
  ],
  [
    [2.88, 0.13, 0.025, 0.22, 3],
    [2.6, 0.16, 0.05, 0.26, 3],
    [2.2, 0.1, 0.09, 0.36, 2.4],
    [1.75, 0.19, 0.14, 0.43, 2.4],
  ],
];

const BOKOVI = [
  // jedna strana, x se dodaje za levu i desnu
  [
    [0.75, 0.16, 0.13, 0.42, 3, 0.6],
    [0.45, 0.26, 0.2, 0.42, 3.2, 0.62],
    [-0.6, 0.27, 0.2, 0.38, 3, 0.6],
    [-1.4, 0.1, 0.1, 0.32, 2.4, 0.34],
  ],
  [
    [0.5, 0.05, 0.12, 0.42, 2.4, 0.46],
    [0.2, 0.13, 0.18, 0.42, 2.6, 0.48],
    [-0.6, 0.13, 0.2, 0.4, 2.6, 0.45],
    [-1.4, 0.06, 0.1, 0.36, 2.2, 0.3],
  ],
  [
    [0.8, 0.2, 0.08, 0.52, 3, 0.6],
    [0.5, 0.28, 0.14, 0.5, 3, 0.64],
    [-0.5, 0.27, 0.17, 0.45, 2.8, 0.6],
    [-1.5, 0.08, 0.12, 0.34, 2.4, 0.3],
  ],
  [
    [0.8, 0.24, 0.13, 0.44, 3, 0.64],
    [0.4, 0.34, 0.2, 0.44, 3, 0.68],
    [-0.6, 0.35, 0.2, 0.4, 3, 0.66],
    [-1.35, 0.18, 0.12, 0.32, 2.6, 0.46],
  ],
  [
    [0.6, 0.3, 0.17, 0.36, 6, 0.64],
    [0.4, 0.32, 0.2, 0.37, 6, 0.66],
    [-0.7, 0.32, 0.2, 0.37, 6, 0.64],
    [-1.2, 0.24, 0.15, 0.33, 6, 0.54],
  ],
  [
    [0.95, 0.05, 0.03, 0.5, 2, 0.78],
    [0.4, 0.17, 0.08, 0.5, 2.4, 0.74],
    [-0.6, 0.2, 0.1, 0.46, 2.4, 0.68],
    [-1.6, 0.05, 0.04, 0.42, 2, 0.5],
  ],
];

function felna(tip, boja) {
  // spoljna strana je +x
  const d = [];

  const krak = (n, w, r0, r1, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + (o.a || 0);
      const r = (r0 + r1) / 2;

      d.push(
        kutija(o.d || 0.035, r1 - r0, w, o.b?.(i) || boja, {
          x: o.x || 0.13,
          y: Math.cos(a) * r,
          z: Math.sin(a) * r,
          rx: a + (o.kos || 0),
        }),
      );
    }
  };

  d.push(
    deo(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 20, 1, true), boja, { rz: PI / 2 }),
    obruc(0.245, 0.014, boja, { ry: PI / 2, x: 0.15 }),
    valjak(0.225, 0.225, 0.02, '#2a2d33', { rz: PI / 2, x: 0.02, n: 18 }),
    valjak(0.05, 0.06, 0.08, METAL, { rz: PI / 2, x: 0.14 }),
  );

  if (tip === 0) krak(5, 0.07, 0.03, 0.24);
  if (tip === 1) krak(10, 0.028, 0.03, 0.24);
  if (tip === 2) {
    krak(6, 0.035, 0.03, 0.15);
    krak(6, 0.025, 0.13, 0.25, { kos: 0.35 });
    krak(6, 0.025, 0.13, 0.25, { kos: -0.35 });
  }
  if (tip === 3)
    d.push(
      deo(new THREE.ConeGeometry(0.24, 0.05, 24), boja, { rz: -PI / 2, x: 0.15 }),
      obruc(0.15, 0.008, CRNO, { ry: PI / 2, x: 0.165 }),
    );
  if (tip === 4) krak(12, 0.06, 0.05, 0.24, { kos: 0.6, d: 0.02 });
  if (tip === 5) {
    krak(14, 0.014, 0.04, 0.24, { kos: 0.5 });
    krak(14, 0.014, 0.04, 0.24, { kos: -0.5, x: 0.12 });
  }
  if (tip === 6) {
    krak(5, 0.055, 0.02, 0.2, { kos: 0.3 });
    krak(5, 0.055, 0.02, 0.2, { kos: -0.3 });
    krak(5, 0.03, 0.16, 0.24);
  }

  if (tip === 7) {
    krak(6, 0.026, 0.02, 0.24);
    for (const r of [0.1, 0.165]) krak(12, 0.018, r, r + 0.055, { a: 0, kos: 0, x: 0.131 });

    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1]) {
        const a = (i / 6) * PI * 2;

        d.push(
          kutija(0.03, 0.07, 0.018, boja, {
            x: 0.13,
            y: Math.cos(a) * 0.17 + Math.cos(a + s * 0.8) * 0.03,
            z: Math.sin(a) * 0.17 + Math.sin(a + s * 0.8) * 0.03,
            rx: a + s * 0.8,
          }),
        );
      }
  }

  if (tip === 8) krak(12, 0.1, 0.03, 0.24, { kos: 0.45, d: 0.03, b: i => (i % 2 ? '#ffffff' : boja) });
  return d;
}

function tocak(k, sirina) {
  const h = 0.19 * sirina;

  const prof = [
    [0.24, -h * 0.92],
    [0.3, -h],
    [0.345, -h * 0.9],
    [0.37, -h * 0.6],
    [0.37, h * 0.6],
    [0.345, h * 0.9],
    [0.3, h],
    [0.24, h * 0.92],
  ].map(p => new THREE.Vector2(...p));

  const d = [deo(new THREE.LatheGeometry(prof, 28), '#1b1c1f', { rz: -PI / 2 })];

  for (const s of [-1, 1])
    d.push(
      deo(
        new THREE.RingGeometry(k.gume === 2 ? 0.255 : 0.3, k.gume === 2 ? 0.33 : 0.325, 28),
        k.gume === 2 ? '#f4f4f0' : k.gumeBoja,
        { ry: (s * PI) / 2, x: s * (h + 0.003) },
      ),
    );

  if (k.gume === 1)
    for (let i = 0; i < 20; i++)
      for (const s of [-1, 1])
        d.push(
          kutija(h * 0.8, 0.012, 0.02, '#0a0a0b', {
            x: s * h * 0.4,
            y: Math.cos((i / 20) * PI * 2) * 0.368,
            z: Math.sin((i / 20) * PI * 2) * 0.368,
            rx: (i / 20) * PI * 2,
            ry: 0,
          }),
        );

  if (k.gume === 3)
    for (let i = 0; i < 32; i++)
      d.push(
        kutija(0.022, 0.03, 0.022, '#d8dde2', {
          x: ((((i * 7) % 5) - 2) / 2) * h * 0.55,
          y: Math.cos((i / 32) * PI * 2) * 0.372,
          z: Math.sin((i / 32) * PI * 2) * 0.372,
          rx: (i / 32) * PI * 2,
        }),
      );

  return d.concat(
    felna(k.felne, k.felneBoja).map(f => {
      f.g.scale(sirina, 1, 1);
      return f;
    }),
  );
}

// Šara na laku: u po dužini (zadnji kraj levo), v oko trupa (sredina slike je vrh).
function slikaLaka(k, W, ime) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = W / 2;
  const x = c.getContext('2d');
  const H = W / 2;
  const [a, b, t] = [k.boja1, k.boja2, k.boja3];
  const R = slucaj(k.broj * 7 + 3);
  const u = p => p * W;
  const v = p => p * H;
  x.fillStyle = a;
  x.fillRect(0, 0, W, H);

  // isto levo i desno
  const pol = f => {
    f();
    x.save();
    x.translate(0, H);
    x.scale(1, -1);
    f();
    x.restore();
  };

  const oblik = (boja, ...q) => {
    x.fillStyle = boja;
    x.beginPath();
    q.forEach(([p, r], i) => x[i ? 'lineTo' : 'moveTo'](u(p), v(r)));
    x.fill();
  };

  const s = k.sara;

  if (s === 1) {
    x.fillStyle = b;
    x.fillRect(0, v(0.455), W, v(0.09));
    x.fillStyle = t;
    x.fillRect(0, v(0.435), W, v(0.012));
    x.fillRect(0, v(0.553), W, v(0.012));
  }

  if (s === 2)
    pol(() => {
      x.fillStyle = b;
      x.fillRect(0, v(0.4), W, v(0.05));
      x.fillStyle = t;
      x.fillRect(0, v(0.27), W, v(0.02));
    });

  if (s === 3) {
    oblik(b, [0, 0], [0.42, 0], [0.55, 0.5], [0.42, 1], [0, 1]);
    pol(() => oblik(t, [0.42, 0], [0.45, 0], [0.58, 0.5], [0.55, 0.5]));
  }
  if (s === 4)
    for (let i = 0; i < 6; i++)
      pol(() =>
        oblik(i % 2 ? t : b, [i * 0.17, 0], [i * 0.17 + 0.07, 0], [i * 0.17 + 0.17, 0.5], [i * 0.17 + 0.1, 0.5]),
      );

  if (s === 5)
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 12; j++)
        if ((i + j) % 2 && i < 13) {
          x.fillStyle = b;
          x.fillRect(u(i / 24), v(j / 12), u(1 / 24) + 1, v(1 / 12) + 1);
        }

  if (s === 6)
    pol(() => {
      for (const [boja, o] of [
        [b, 0.3],
        [t, 0.2],
        [a, 0.16],
      ]) {
        x.fillStyle = boja;
        x.beginPath();
        x.moveTo(0, 0);
        for (let i = 0; i <= 40; i++) x.lineTo(u(i / 40), v(o + Math.sin((i / 40) * 9) * 0.07));
        x.lineTo(W, 0);
        x.fill();
      }
    });

  if (s === 7)
    pol(() => {
      for (const [boja, m] of [
        [t, 1],
        [b, 0.72],
      ]) {
        x.fillStyle = boja;

        for (let i = 0; i < 6; i++) {
          const y = i * 0.1;
          const l = (0.35 + ((i * 37) % 10) / 22) * m;
          x.beginPath();
          x.moveTo(W, v(y - 0.02));
          x.bezierCurveTo(u(1 - l * 0.5), v(y - 0.06), u(1 - l * 0.6), v(y + 0.09), u(1 - l), v(y + 0.05));
          x.bezierCurveTo(u(1 - l * 0.5), v(y + 0.14), u(1 - l * 0.3), v(y + 0.08), W, v(y + 0.1));
          x.fill();
        }
      }
    });

  if (s === 8)
    for (let i = 0; i < 90; i++) {
      x.fillStyle = [b, t, a][i % 3];
      x.beginPath();
      x.ellipse(R() * W, R() * H, W * (0.02 + R() * 0.05), H * (0.03 + R() * 0.06), R() * 3, 0, 7);
      x.fill();
    }

  if (s === 9)
    for (let i = -4; i < 16; i++) {
      x.fillStyle = i % 2 ? b : a;
      x.beginPath();
      x.moveTo(u(i / 12), 0);
      x.lineTo(u((i + 1) / 12), 0);
      x.lineTo(u((i + 4) / 12), H);
      x.lineTo(u((i + 3) / 12), H);
      x.fill();
    }

  if (s === 10) {
    x.strokeStyle = b;
    x.lineCap = 'round';

    for (let i = 0; i < 46; i++) {
      const X = R() * W;
      const Y = R() * H;
      const r = W * (0.008 + R() * 0.02);
      x.lineWidth = r * 0.22;

      for (let j = 0; j < 3; j++) {
        const q = (j * PI) / 3;
        x.beginPath();
        x.moveTo(X - Math.cos(q) * r, Y - Math.sin(q) * r);
        x.lineTo(X + Math.cos(q) * r, Y + Math.sin(q) * r);
        x.stroke();
      }
    }
  }

  if (s === 11) {
    x.fillStyle = b;
    for (const p of [0.14, 0.42, 0.7]) x.fillRect(u(p), 0, u(0.045), H);
    x.fillRect(0, v(0.46), W, v(0.08));
    pol(() => {
      x.fillRect(0, v(0.18), W, v(0.05));
    });
    x.fillStyle = t;
    for (const p of [0.158, 0.438, 0.718]) x.fillRect(u(p), 0, u(0.009), H);
  }

  if (s === 12)
    pol(() => {
      for (const [boja, o] of [
        [t, 0.02],
        [b, 0],
      ])
        oblik(
          boja,
          [0.02 + o, 0.2],
          [0.36 + o, 0.33 - o],
          [0.33 + o, 0.22],
          [0.68 + o, 0.37 - o],
          [0.64 + o, 0.25],
          [1, 0.42 - o],
          [0.7, 0.18 + o],
          [0.73, 0.29],
          [0.42, 0.13 + o],
          [0.44, 0.25],
          [0.02, 0.12 + o],
        );
    });

  if (s === 13) {
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, a);
    g.addColorStop(0.5, b);
    g.addColorStop(1, a);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    for (let i = 0; i < 260; i++) {
      x.fillStyle = i % 5 ? '#fff' : t;
      x.beginPath();
      x.arc(R() * W, R() * H, W * (0.0008 + R() ** 4 * 0.004), 0, 7);
      x.fill();
    }
  }

  if (k.lak === 5) {
    x.globalAlpha = 0.55;
    for (let i = 0; i < W; i += 8)
      for (let j = 0; j < H; j += 8) {
        x.fillStyle = ((i + j) / 8) % 2 ? '#0a0b0d' : '#3a3e45';
        x.fillRect(i, j, 8, 8);
      }
    x.globalAlpha = 1;
  }

  if (k.lak === 6)
    for (let i = 0; i < W * 5; i++) {
      x.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.35)';
      x.fillRect(R() * W, R() * H, 1.5, 1.5);
    }

  // Broj i nalepnica: vrh nosa i oba boka. Na bokovima je slika sabijena, zato se crta niže.
  const pisi = (tekst, p, r, vel, okret, sab, krug) => {
    x.save();
    x.translate(u(p), v(r));
    x.rotate(okret);
    x.scale(1, 1);
    x.scale(sab ? 1 : 0.8, sab || 1);
    x.font = `italic 800 ${W * vel}px "Barlow Condensed",sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';

    if (krug) {
      x.fillStyle = '#fff';
      x.beginPath();
      x.arc(0, 0, W * vel * 0.68, 0, 7);
      x.fill();
      x.fillStyle = '#101318';
    } else {
      x.lineWidth = W * vel * 0.16;
      x.strokeStyle = 'rgba(0,0,0,.55)';
      x.strokeText(tekst, 0, 0);
      x.fillStyle = '#fff';
    }

    x.fillText(tekst, 0, W * vel * 0.04);
    x.restore();
  };

  pisi(k.broj, 0.78, 0.5, 0.052, -PI / 2, 0, true);

  for (const [r, o] of [
    [0.265, PI],
    [0.735, 0],
  ]) {
    pisi(k.broj, 0.51, r, 0.06, o, 0.6);
    if (k.nalepnice)
      pisi(DELOVI.find(d => d.id === 'nalepnice').opcije[k.nalepnice][0].toUpperCase(), 0.35, r, 0.032, o, 0.62);
    else if (ime) pisi(ime.toUpperCase(), 0.345, r, Math.min(0.05, 0.27 / ime.length), o, 0.62);
  }

  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 4;
  return tx;
}

const LAKOVI = [
  { roughness: 0.28, metalness: 0.1 },
  { roughness: 0.95, metalness: 0 },
  { roughness: 0.5, metalness: 0.25 },
  { roughness: 0.32, metalness: 0.75 },
  { roughness: 0.22, metalness: 0.45 },
  { roughness: 0.3, metalness: 0.4 },
  { roughness: 0.3, metalness: 0.7 },
  { roughness: 0.04, metalness: 1 },
  { roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.72 },
];

function lakMaterijal(k, fino, o) {
  const p = { ...LAKOVI[k.lak], ...o };
  if (!fino) return new THREE.MeshStandardMaterial(p);
  if (k.lak === 0 || k.lak === 5 || k.lak === 6) Object.assign(p, { clearcoat: 1, clearcoatRoughness: 0.06 });
  if (k.lak === 4) Object.assign(p, { iridescence: 1, iridescenceIOR: 1.8, clearcoat: 1 });
  return new THREE.MeshPhysicalMaterial(p);
}

const matObican = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25 });
const matSvetli = new THREE.MeshBasicMaterial({ vertexColors: true });

const matStaklo = new THREE.MeshStandardMaterial({
  color: '#bfe6ff',
  roughness: 0.05,
  metalness: 0.2,
  transparent: true,
  opacity: 0.32,
  side: THREE.DoubleSide,
});

function kacigaDelovi(M, k, ky, z) {
  const c3 = k.boja3;
  M.push(
    lopta(0.165, k.kacigaBoja, { y: ky, z, sy: 1.02, sz: 1.12 }),
    lopta(0.15, '#0a0c12', { y: ky + 0.005, z: z + 0.04, sx: 1.03, sy: 0.42, sz: 1.08 }),
  );
  if (k.kaciga === 1) M.push(obruc(0.166, 0.014, c3, { y: ky, z, ry: PI / 2, sx: 1.1 }));
  if (k.kaciga === 2) M.push(lopta(0.168, c3, { y: ky + 0.035, z: z - 0.015, sy: 0.86, sz: 1.08 }));

  if (k.kaciga === 3)
    for (let i = 0; i < 5; i++)
      M.push(
        kutija(0.03, 0.012, 0.11, ZLATO, {
          y: ky + 0.165,
          z: z - 0.01 + Math.cos(i * 1.257) * 0.04,
          x: Math.sin(i * 1.257) * 0.04,
          ry: i * 1.257,
        }),
      );

  if (k.kaciga === 4)
    M.push(
      kupa(0.14, 0.26, CRVENO, { y: ky + 0.22, z: z - 0.06, rx: -0.5, n: 12 }),
      obruc(0.14, 0.035, '#ffffff', { y: ky + 0.11, z: z - 0.02, rx: PI / 2 - 0.3 }),
      kugla(0.045, '#ffffff', { y: ky + 0.33, z: z - 0.13 }),
    );
}

function napraviBolid(k, bolid, fino) {
  const A = [];
  const V = [];
  const M = [];
  const S = [];
  const G = [];
  const kb = k.krilaBoja;
  const c3 = k.boja3;
  const obe = f => {
    f(-1);
    f(1);
  };
  // trup, nos, bokovi, poklopac
  const T = TRUPOVI[bolid.trup];
  A.push(telo([...NOSEVI[k.nos], ...T]));
  for (const s of [-1, 1]) A.push(telo(BOKOVI[k.bokovi].map(p => [p[0], p[1], p[2], p[3], p[4], p[5] * s])));
  if (k.bokovi !== 5)
    obe(s => {
      const p = BOKOVI[k.bokovi][0];
      M.push(lopta(1, '#08090b', { x: p[5] * s, y: p[3], z: p[0] + 0.005, sx: p[1] * 0.86, sy: p[2] * 0.8, sz: 0.03 }));
    });
  const vrh = T[2][3] + T[2][2];
  const P = k.poklopac;

  if (P >= 1) {
    const h = [0, 0.12, 0.22, 0.14, 0.14, 0.06][P];

    A.push(
      telo([
        [-0.3, 0.13, 0.1, vrh + h - 0.06, 2.4],
        [-0.6, 0.15, 0.16, vrh + h - 0.1, 2.2],
        [-1.3, 0.1, 0.16, vrh - 0.1, 2],
        [-2, 0.03, 0.08, vrh - 0.26, 2],
      ]),
    );

    M.push(lopta(1, '#08090b', { y: vrh + h - 0.05, z: -0.3, sx: 0.11, sy: 0.085, sz: 0.03 }));
  } else
    A.push(
      telo([
        [-0.28, 0.16, 0.06, vrh - 0.05, 2.2],
        [-0.7, 0.16, 0.1, vrh - 0.07, 2.2],
        [-1.6, 0.06, 0.06, vrh - 0.18, 2],
      ]),
    );

  if (P === 3 || P === 4)
    V.push(
      plocaOblik(
        [
          [-0.75, vrh],
          [-1.0, vrh + 0.3],
          [-2.05, vrh + 0.26],
          [-2.15, vrh - 0.3],
          [-1.3, vrh - 0.2],
        ],
        0.025,
        c3,
      ),
    );

  if (P === 4) V.push(letva(0.7, 0.16, kb, { y: vrh + 0.31, z: -1.85, nagib: 0.15 }));

  if (P === 5)
    obe(s =>
      V.push(
        plocaOblik(
          [
            [-0.4, vrh - 0.1],
            [-0.9, vrh + 0.16],
            [-1.9, vrh + 0.08],
            [-2, vrh - 0.3],
          ],
          0.02,
          c3,
          { x: s * 0.14, rz: -s * 0.12 },
        ),
      ),
    );

  // vozač
  M.push(lopta(1, '#0b0c0f', { y: vrh - 0.13, z: 0.22, sx: 0.27, sy: 0.11, sz: 0.48 }));
  const ky = vrh + 0.13;
  // prazan: vozač je na postolju
  if (!k.prazan) {
    M.push(lopta(0.19, k.odelo, { y: vrh - 0.08, z: 0.06, sx: 1.35, sy: 0.8, sz: 0.9 }));
    kacigaDelovi(M, k, ky, 0.06);
  }
  M.push(obruc(0.1, 0.014, CRNO, { y: vrh - 0.03, z: 0.47, rx: -0.4 }));

  if (k.halo === 1)
    V.push(
      deo(new THREE.TorusGeometry(0.3, 0.026, 8, 20, PI), kb, { rx: PI / 2, y: vrh + 0.19, z: 0.22, sz: 1.35 }),
      cev([0, vrh + 0.19, 0.62], [0, vrh - 0.1, 0.74], 0.022, kb),
      cev([0.3, vrh + 0.19, 0.22], [0.27, vrh - 0.02, -0.2], 0.024, kb),
      cev([-0.3, vrh + 0.19, 0.22], [-0.27, vrh - 0.02, -0.2], 0.024, kb),
    );

  if (k.halo === 2) {
    G.push(
      deo(new THREE.CylinderGeometry(0.27, 0.33, 0.34, 20, 1, true, -PI / 2, PI), '#fff', {
        y: vrh + 0.06,
        z: 0.25,
        sz: 1.5,
      }),
    );

    V.push(deo(new THREE.TorusGeometry(0.27, 0.018, 6, 20, PI), kb, { rx: PI / 2, y: vrh + 0.23, z: 0.25, sz: 1.5 }));
  }

  if (k.halo === 3)
    M.push(deo(new THREE.TorusGeometry(0.2, 0.024, 8, 14, PI), METAL, { y: vrh - 0.02, z: -0.24, sy: 1.75 }));
  if (k.halo === 4) {
    for (const z of [-0.24, 0.5])
      M.push(deo(new THREE.TorusGeometry(0.24, 0.02, 6, 14, PI), METAL, { y: vrh - 0.04, z, sy: 1.6 }));
    obe(s => M.push(cev([s * 0.17, vrh + 0.23, -0.24], [s * 0.17, vrh + 0.23, 0.5], 0.018, METAL)));
  }
  // prednje krilo
  const kp = k.krilaP;
  const fz = 2.42;

  const bp = (h, l, y, z, x) =>
    obe(s =>
      V.push(
        plocaOblik(
          [
            [z + l / 2, y],
            [z + l / 2 - 0.1, y + h],
            [z - l / 2, y + h * 1.1],
            [z - l / 2, y],
          ],
          0.022,
          c3,
          { x: s * x },
        ),
      ),
    );

  if (kp === 0) {
    V.push(letva(1.6, 0.3, kb, { y: 0.2, z: fz, nagib: 0.12 }));
    bp(0.16, 0.36, 0.13, fz, 0.8);
  }

  if (kp === 1) {
    V.push(
      letva(1.76, 0.26, kb, { y: 0.17, z: fz + 0.06, nagib: 0.08 }),
      letva(1.76, 0.18, c3, { y: 0.24, z: fz - 0.16, nagib: 0.3 }),
    );
    bp(0.2, 0.5, 0.11, fz - 0.03, 0.88);
  }

  if (kp === 2 || kp === 3 || kp === 5) {
    const L = kp === 5 ? 0.16 : 0.06;
    const st = kp === 5 ? 0.34 : 0.16;

    [
      [0.24, 0.15, 0.1, kb],
      [0.17, 0.2, -0.08, c3],
      [0.14, 0.27, -0.21, kb],
    ].forEach(([t, y, z, b], i) =>
      V.push(letva(1.9, t, b, { y, z: fz + z + 0.08, nagib: 0.08 + i * 0.16, luk: L, strela: st })),
    );

    if (kp !== 5) bp(0.22, 0.56, 0.14, fz - 0.16, 0.95);
    else
      obe(s =>
        V.push(
          plocaOblik(
            [
              [fz - 0.1, 0.28],
              [fz - 0.22, 0.5],
              [fz - 0.55, 0.54],
              [fz - 0.5, 0.28],
            ],
            0.02,
            c3,
            { x: s * 0.95 },
          ),
        ),
      );

    if (kp === 3)
      obe(s =>
        V.push(
          letva(0.36, 0.12, c3, { x: s * 0.72, y: 0.4, z: fz - 0.2, nagib: 0.35 }),
          letva(0.3, 0.1, kb, { x: s * 0.75, y: 0.48, z: fz - 0.28, nagib: 0.5 }),
        ),
      );
  }

  if (kp === 4) {
    V.push(
      letva(1.86, 0.36, kb, { y: 0.19, z: fz + 0.12, nagib: 0.06, strela: 0.5 }),
      letva(1.7, 0.16, c3, { y: 0.27, z: fz - 0.14, nagib: 0.3, strela: 0.45 }),
    );

    obe(s =>
      V.push(
        plocaOblik(
          [
            [fz - 0.2, 0.16],
            [fz - 0.4, 0.42],
            [fz - 0.6, 0.42],
            [fz - 0.6, 0.16],
          ],
          0.022,
          c3,
          { x: s * 0.92 },
        ),
      ),
    );
  }

  if (kp === 6) {
    V.push(letva(1.5, 0.22, kb, { y: 0.24, z: fz, nagib: 0.12 }));

    obe(s => {
      V.push(
        deo(new THREE.TorusGeometry(0.2, 0.028, 8, 12, PI * 1.1), ZLATO, {
          ry: PI / 2,
          rx: 0,
          x: s * 0.76,
          y: 0.3,
          z: fz + 0.24,
          rz: PI / 2,
        }),
        cev([s * 0.76, 0.1, fz + 0.24], [s * 0.76, 0.1, fz - 0.6], 0.028, ZLATO),
        cev([s * 0.76, 0.1, fz], [s * 0.74, 0.24, fz], 0.02, ZLATO),
      );
    });
  }

  obe(s => V.push(cev([s * 0.1, 0.2, fz], [s * 0.1, 0.34, fz - 0.02], 0.018, kb)));
  // zadnje krilo
  const kz = k.krilaZ;
  const rz = -2.32;

  const zp = (y0, y1, l, x, o = 0) =>
    obe(s =>
      V.push(
        plocaOblik(
          [
            [rz + l / 2 + o, y0],
            [rz + l / 2, y1 - 0.06],
            [rz + l / 2 - 0.06, y1],
            [rz - l / 2, y1],
            [rz - l / 2, y0 + 0.1],
          ],
          0.025,
          c3,
          { x: s * x },
        ),
      ),
    );

  if (kz === 0) {
    V.push(
      letva(1.36, 0.3, kb, { y: 0.92, z: rz + 0.06, nagib: 0.16 }),
      letva(1.36, 0.2, c3, { y: 1.01, z: rz - 0.14, nagib: 0.5 }),
    );
    zp(0.48, 1.08, 0.56, 0.69);
  }

  if (kz === 1) {
    V.push(letva(1.4, 0.24, kb, { y: 0.76, z: rz, nagib: 0.1 }));
    zp(0.46, 0.84, 0.42, 0.7);
  }

  if (kz === 2) {
    V.push(
      letva(1.72, 0.42, kb, { y: 0.84, z: rz, nagib: 0.16 }),
      letva(1.72, 0.18, c3, { y: 0.96, z: rz - 0.26, nagib: 0.55 }),
    );
    zp(0.5, 1.02, 0.74, 0.87);
  }

  if (kz === 3) {
    for (const [y, z] of [[0.74, 0.1], [0.9, 0.02], [1.06, -0.06]])
      V.push(letva(1.36, 0.24, kb, { y, z: rz + z, nagib: 0.22 }));
    zp(0.46, 1.16, 0.56, 0.69);
  }

  if (kz === 4) {
    V.push(
      letva(1.5, 0.32, kb, { y: 0.98, z: rz + 0.04, nagib: 0.16, luk: -0.1 }),
      letva(1.5, 0.2, c3, { y: 1.08, z: rz - 0.17, nagib: 0.5, luk: -0.1 }),
    );

    obe(s =>
      V.push(
        telo([
          [rz + 0.3, 0.015, 0.1, 0.72, 3, s * 0.74],
          [rz + 0.1, 0.02, 0.2, 0.76, 3, s * 0.75],
          [rz - 0.28, 0.02, 0.22, 0.84, 3, s * 0.74],
        ]),
      ),
    );

    V[V.length - 1].boja = V[V.length - 2].boja = c3;
  }

  if (kz === 5) {
    V.push(letva(1.6, 0.3, kb, { y: 1.06, z: rz, nagib: 0.14, strela: -0.14 }));

    obe(s =>
      V.push(
        deo(new THREE.TorusGeometry(0.2, 0.024, 6, 10, PI), c3, {
          x: s * 0.22,
          y: 1.0,
          z: rz - 0.02,
          ry: PI / 2,
          sy: 1.2,
        }),
        cev([s * 0.22, 1.0, rz + 0.18], [s * 0.1, 0.5, rz + 0.45], 0.022, c3),
      ),
    );

    obe(s =>
      V.push(
        plocaOblik(
          [
            [rz + 0.3, 0.94],
            [rz + 0.24, 1.16],
            [rz - 0.26, 1.2],
            [rz - 0.22, 0.94],
          ],
          0.022,
          c3,
          { x: s * 0.8 },
        ),
      ),
    );
  }

  if (kz === 6) {
    V.push(
      letva(1.5, 0.28, kb, { y: 0.78, z: rz + 0.05, nagib: 0.14, luk: 0.07 }),
      letva(1.66, 0.3, c3, { y: 1.12, z: rz - 0.02, nagib: 0.2, luk: -0.07 }),
    );

    obe(s =>
      V.push(
        cev([s * 0.74, 0.84, rz + 0.03], [s * 0.8, 1.06, rz - 0.02], 0.02, kb),
        cev([s * 0.3, 0.78, rz + 0.05], [s * 0.3, 1.12, rz - 0.02], 0.016, kb),
      ),
    );
  }

  if (kz !== 7) obe(s => V.push(cev([s * 0.12, 0.5, -2.0], [s * 0.14, kz === 1 ? 0.74 : 0.9, rz], 0.024, KARBON)));
  // pod, difuzor
  const zl = k.pod === 3 ? ZLATO : KARBON;
  M.push(kutija(1.36, 0.04, 2.5, KARBON, { y: 0.13, z: -0.45 }), kutija(0.5, 0.04, 1.2, KARBON, { y: 0.15, z: 1.2 }));
  obe(s => M.push(kutija(0.03, 0.06, 2.4, zl, { x: s * 0.69, y: 0.16, z: -0.45 })));
  if (k.pod === 1 || k.pod === 3)
    obe(s => {
      for (let i = 0; i < 4; i++)
        M.push(kutija(0.02, 0.16, 0.26, zl, { x: s * (0.66 - i * 0.015), y: 0.22, z: 0.6 - i * 0.34, ry: s * 0.3 }));
    });
  const dl = k.pod === 2 ? 0.62 : 0.36;
  M.push(deo(new THREE.BoxGeometry(1.1, 0.03, dl), KARBON, { y: 0.13 + dl * 0.25, z: -1.75 - dl / 2, rx: 0.5 }));
  for (let i = -2; i <= 2; i++)
    M.push(kutija(0.018, dl * 0.55, dl, zl, { x: i * 0.25, y: 0.16 + dl * 0.16, z: -1.75 - dl / 2, rx: 0.25 }));
  // izduv
  const iz = k.izduv;
  const plamen = [];

  const ci = (x, y, z, r, rx = 0) => {
    M.push(
      valjak(r, r * 0.85, 0.34, METAL, { x, y, z, rx: PI / 2 + rx }),
      valjak(r * 0.8, r * 0.8, 0.02, '#050505', { x, y: y + Math.sin(rx) * 0.17, z: z - 0.17, rx: PI / 2 + rx }),
    );
    plamen.push([x, y, z - 0.2]);
  };

  if (iz === 0) ci(0, 0.56, -2.15, 0.075);
  if (iz === 1) obe(s => ci(s * 0.15, 0.5, -2.1, 0.06));
  if (iz === 2)
    for (const [x, y] of [[-0.13, 0.46], [0.13, 0.46], [-0.13, 0.62], [0.13, 0.62]])
      ci(x, y, -2.05, 0.05);

  if (iz === 3)
    obe(s => {
      for (let i = 0; i < 4; i++)
        M.push(cev([s * 0.34, 0.62, -0.75 - i * 0.16], [s * 0.52, 0.74, -0.85 - i * 0.16], 0.032, METAL));
      ci(s * 0.53, 0.72, -1.6, 0.055);
      M.push(cev([s * 0.53, 0.73, -0.8], [s * 0.53, 0.72, -1.5], 0.045, METAL));
    });

  if (iz === 4)
    obe(s => {
      M.push(
        deo(new THREE.CylinderGeometry(0.045, 0.11, 0.4, 12, 1, true), ZLATO, {
          x: s * 0.2,
          y: 0.66,
          z: -2.05,
          rx: PI / 2 + 0.5,
        }),
        valjak(0.09, 0.09, 0.01, '#120a04', { x: s * 0.2, y: 0.74, z: -2.2, rx: PI / 2 + 0.5 }),
      );

      plamen.push([s * 0.2, 0.76, -2.25]);
    });

  // ogledala, vešanje, zadnje svetlo
  if (k.ogledala < 3)
    obe(s => {
      const x = [0.52, 0.66, 0.54][k.ogledala];

      V.push(
        k.ogledala === 2
          ? lopta(0.09, k.boja1, { x: s * x, y: vrh + 0.04, z: 0.62, sz: 0.6, sx: 1.3 })
          : kutija(0.18, 0.09, 0.07, k.boja1, { x: s * x, y: vrh + 0.04, z: 0.62 }),
        cev([s * 0.28, vrh - 0.12, 0.6], [s * (x - 0.05), vrh + 0.02, 0.62], 0.012, KARBON),
      );

      M.push(kutija(0.14, 0.06, 0.01, '#cfe3f0', { x: s * x, y: vrh + 0.04, z: k.ogledala === 2 ? 0.57 : 0.58 }));
    });

  const dy = [0, -0.04, 0.09][k.visina];

  obe(s => {
    for (const [y, z] of [[0.28, 1.95], [0.28, 1.55], [0.46, 1.88], [0.46, 1.62]])
      M.push(cev([s * 0.17, y + 0.05, z], [s * 0.72, y - dy, 1.75], 0.017, KARBON));
    for (const [y, z] of [[0.28, -1.4], [0.28, -1.85], [0.5, -1.5], [0.5, -1.75]])
      M.push(cev([s * 0.14, y + 0.04, z], [s * 0.7, y - dy, -1.62], 0.02, KARBON));
  });

  // ukrasi
  const vn = NOSEVI[k.nos][1];
  const ny = vn[3] + vn[2];
  const nz = vn[0];
  const un = k.ukrasN;
  if (un === 1) {
    S.push(lopta(0.11, '#ff2a2a', { y: ny + 0.02, z: nz + 0.2 }));
  }

  if (un === 2) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;

      M.push(
        kugla(0.05, i % 2 ? ZELENO : '#2c9a57', {
          x: Math.cos(a) * 0.15,
          y: ny + 0.14 + Math.sin(a) * 0.15,
          z: nz + 0.12,
        }),
      );

      if (i % 3 === 0)
        S.push(kugla(0.02, '#ff3b3b', { x: Math.cos(a) * 0.15, y: ny + 0.14 + Math.sin(a) * 0.15, z: nz + 0.17 }));
    }

    M.push(kutija(0.12, 0.05, 0.04, CRVENO, { y: ny - 0.01, z: nz + 0.15 }));
  }

  if (un === 3)
    M.push(
      kupa(0.045, 0.16, ZLATO, { y: ny + 0.08, z: nz }),
      lopta(0.04, ZLATO, { y: ny + 0.18, z: nz }),
      deo(new THREE.ConeGeometry(0.05, 0.22, 4), ZLATO, { y: ny + 0.13, z: nz - 0.1, rx: -1.9, sx: 1.8 }),
    );

  if (un === 4)
    obe(s =>
      M.push(
        lopta(0.09, '#ffffff', { x: s * 0.1, y: ny + 0.06, z: nz - 0.05 }),
        lopta(0.045, '#0a0a0a', { x: s * 0.09, y: ny + 0.08, z: nz + 0.02 }),
      ),
    );

  if (un === 5)
    obe(s =>
      M.push(
        deo(new THREE.TorusGeometry(0.12, 0.035, 6, 10, PI * 0.9), '#3a2415', {
          x: s * 0.12,
          y: ny + 0.03,
          z: nz + 0.1,
          rz: PI + s * 0.3,
        }),
      ),
    );

  const uy = vrh + [0, 0.16, 0.27, 0.19, 0.19, 0.1][P];
  const uz = -0.6;
  const ug = k.ukrasG;

  if (ug === 1)
    M.push(
      cev([0, uy - 0.1, -0.7], [0, uy + 0.6, -0.85], 0.01, METAL),
      kutija(0.012, 0.17, 0.3, CRVENO, { y: uy + 0.5, z: -1 }),
      kutija(0.014, 0.06, 0.3, '#ffffff', { y: uy + 0.5, z: -1 }),
    );

  if (ug === 2)
    M.push(
      kupa(0.2, 0.42, CRVENO, { y: uy + 0.16, z: uz - 0.04, rx: -0.35, n: 14 }),
      obruc(0.19, 0.05, '#ffffff', { y: uy, z: uz, rx: PI / 2 }),
      lopta(0.065, '#ffffff', { y: uy + 0.37, z: uz - 0.13 }),
    );

  if (ug === 3)
    obe(s => {
      const b = '#7a4a26';
      const q = [s * 0.06, uy - 0.06, uz];
      const w = [s * 0.26, uy + 0.24, uz - 0.05];
      const e = [s * 0.3, uy + 0.5, uz];

      M.push(
        cev(q, w, 0.026, b),
        cev(w, e, 0.022, b),
        cev(w, [s * 0.46, uy + 0.36, uz + 0.04], 0.018, b),
        cev([s * 0.16, uy + 0.1, uz], [s * 0.3, uy + 0.12, uz + 0.14], 0.016, b),
      );
    });

  if (ug === 4) {
    [[0.24, 0.3, 0.1], [0.19, 0.27, 0.28], [0.13, 0.24, 0.44]].forEach(([r, h, y]) => M.push(kupa(r, h, ZELENO, { y: uy + y, z: uz, n: 10 })));
    S.push(kugla(0.05, '#ffd84a', { y: uy + 0.6, z: uz, n: 0 }));

    ['#ff4b4b', '#ffd84a', '#59e0ff', '#ff4b4b', '#ffd84a', '#59e0ff', '#fff'].forEach((b, i) =>
      S.push(
        kugla(0.022, b, {
          x: Math.cos(i * 2.4) * (0.21 - i * 0.017),
          z: uz + Math.sin(i * 2.4) * (0.21 - i * 0.017),
          y: uy + 0.02 + i * 0.065,
        }),
      ),
    );
  }

  if (ug === 5)
    [
      [0, 0.3, CRVENO, '#fff'],
      [0.2, 0.2, ZELENO, ZLATO],
      [-0.19, 0.18, '#1f5fd0', '#fff'],
    ].forEach(([x, v, b, m], i) => {
      const o = { x, y: uy + v / 2 - 0.06, z: uz - 0.15 - (i % 2) * 0.1 };
      M.push(
        kutija(v, v, v, b, o),
        kutija(v * 1.03, v * 1.03, v * 0.2, m, o),
        kutija(v * 0.2, v * 1.03, v * 1.03, m, o),
      );
    });

  if (ug === 6) {
    M.push(
      lopta(0.16, '#ffffff', { y: uy + 0.06, z: uz }),
      lopta(0.115, '#ffffff', { y: uy + 0.29, z: uz }),
      kupa(0.025, 0.12, '#ff7a00', { y: uy + 0.29, z: uz + 0.15, rx: PI / 2 }),
      valjak(0.08, 0.08, 0.12, CRNO, { y: uy + 0.44, z: uz }),
      valjak(0.13, 0.13, 0.02, CRNO, { y: uy + 0.38, z: uz }),
      obruc(0.1, 0.025, CRVENO, { y: uy + 0.19, z: uz, rx: PI / 2 }),
    );

    obe(s => M.push(kugla(0.014, CRNO, { x: s * 0.04, y: uy + 0.33, z: uz + 0.1, n: 0 })));
  }

  if (ug === 7) {
    M.push(
      deo(new THREE.CylinderGeometry(0.19, 0.16, 0.13, 16, 1, true), ZLATO, { y: uy + 0.06, z: uz }),
      valjak(0.15, 0.15, 0.02, '#7a0c18', { y: uy + 0.06, z: uz }),
    );

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      M.push(kupa(0.05, 0.14, ZLATO, { x: Math.cos(a) * 0.18, z: uz + Math.sin(a) * 0.18, y: uy + 0.18, n: 4 }));

      S.push(
        kugla(0.024, i % 2 ? '#ff3b3b' : '#59e0ff', {
          x: Math.cos(a) * 0.18,
          z: uz + Math.sin(a) * 0.18,
          y: uy + 0.26,
        }),
      );
    }
  }

  if (ug === 8)
    M.push(
      cev([0, uy - 0.1, uz], [0, uy + 0.2, uz], 0.02, METAL),
      kutija(0.8, 0.015, 0.07, CRVENO, { y: uy + 0.21, z: uz, ry: 0.5 }),
      kutija(0.07, 0.015, 0.8, ZLATO, { y: uy + 0.21, z: uz, ry: 0.5 }),
      kugla(0.04, METAL, { y: uy + 0.22, z: uz }),
    );

  if (ug === 9)
    obe(s =>
      M.push(
        deo(new THREE.ConeGeometry(0.12, 0.24, 4), k.boja1, {
          x: s * 0.16,
          y: uy + 0.08,
          z: uz,
          sz: 0.5,
          rz: -s * 0.2,
        }),
        deo(new THREE.ConeGeometry(0.07, 0.15, 4), '#ff9fc0', {
          x: s * 0.16,
          y: uy + 0.07,
          z: uz + 0.035,
          sz: 0.5,
          rz: -s * 0.2,
        }),
      ),
    );

  if (ug === 10)
    obe(s =>
      M.push(deo(new THREE.ConeGeometry(0.055, 0.3, 10), CRVENO, { x: s * 0.15, y: uy + 0.1, z: uz, rz: -s * 0.45 })),
    );

  if (k.lampice) {
    const b = k.lampice === 1 ? ['#ffd27a'] : ['#ff4b4b', '#ffd84a', '#4be07a', '#59b8ff', '#ff7ae0'];

    for (let i = 0; i < 13; i++)
      obe(s => {
        const t = i / 12;
        const z = 2.0 - t * 3.6;
        const x =
          z > 0.8
            ? 0.2 + (2 - z) * 0.1
            : BOKOVI[k.bokovi].reduce((m, p) => Math.max(m, p[5] + p[1]), 0) * (z < -0.9 ? 0.75 : 1) + 0.015;
        S.push(kugla(0.028, b[i % b.length], { x: s * x, y: 0.44 + Math.sin(t * 25) * 0.04, z, n: 0 }));
      });
  }

  // sklapanje
  const g = new THREE.Group();
  const kos = new THREE.Group();
  g.add(kos);
  kos.position.y = dy;

  const dodaj = (l, m) => {
    if (!l.length) return;
    const o = new THREE.Mesh(spoji(l), m);
    o.castShadow = m !== matStaklo && m !== matSvetli;
    kos.add(o);
    return o;
  };

  dodaj(A, lakMaterijal(k, fino, { map: slikaLaka(k, fino ? 1024 : 512, fino && imeVozaca()) }));
  dodaj(V, lakMaterijal(k, fino, { vertexColors: true, side: THREE.DoubleSide }));
  dodaj(M, matObican);
  dodaj(S, matSvetli);
  dodaj(G, matStaklo);
  const svetlo = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.1, 0.04),
    new THREE.MeshBasicMaterial({ color: '#ff1a1a' }),
  );
  svetlo.position.set(0, 0.34, -2.38);
  kos.add(svetlo);
  const tockovi = [];
  const gp = spoji(tocak(k, 1));
  const gz = spoji(tocak(k, 1.2));

  for (const [x, z, prednji] of [[0.86, 1.75, 1], [-0.86, 1.75, 1], [0.83, -1.62, 0], [-0.83, -1.62, 0]]) {
    const nosac = new THREE.Group();
    const v = new THREE.Group();
    const m = new THREE.Mesh(prednji ? gp : gz, matObican);
    m.castShadow = true;
    if (x < 0) m.rotation.y = PI;
    v.add(m);
    nosac.add(v);
    nosac.position.set(x, 0.37, z);
    g.add(nosac);
    tockovi.push({ nosac, v, prednji });
  }

  if (fino && imeVozaca() && k.krilaZ < 7) {
    // ime na zadnjem krilu, da ga vozač vidi celu trku
    const c = document.createElement('canvas');
    const x = c.getContext('2d');
    c.width = 512;
    c.height = 96;
    x.fillStyle = k.boja1;
    x.fillRect(0, 0, 512, 96);
    x.font = 'italic 800 84px "Barlow Condensed",sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineWidth = 12;
    x.strokeStyle = 'rgba(0,0,0,.6)';
    x.strokeText(imeVozaca().toUpperCase(), 256, 53, 480);
    x.fillStyle = '#fff';
    x.fillText(imeVozaca().toUpperCase(), 256, 53, 480);
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 4;
    const o = new THREE.Mesh(
      new THREE.PlaneGeometry(1.28, 0.24).rotateY(PI),
      new THREE.MeshBasicMaterial({ map: tx, color: '#e8e8e8' }),
    );
    o.position.set(0, k.krilaZ === 1 ? 0.64 : 0.74, -2.6);
    kos.add(o);
  }

  // tamna mrlja ispod poda, da bolid ne lebdi kad nema oštrog sunca
  const dno = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 6.3).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({
      map: mekKrug(),
      color: '#000',
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      fog: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  );

  dno.position.y = 0.03;
  g.add(dno);
  let neon = null;

  if (k.neon) {
    neon = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 6.4),
      new THREE.MeshBasicMaterial({
        map: mekKrug(),
        color: k.neon,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.9,
      }),
    );

    neon.rotation.x = -PI / 2;
    neon.position.y = 0.06;
    g.add(neon);
  }

  g.userData = { kos, dno, dy, tockovi, svetlo, plamen: plamen.map(p => [p[0], p[1] + dy, p[2]]) };
  return g;
}

let _krug;

function mekKrug() {
  if (_krug) return _krug;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.5, 'rgba(255,255,255,.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return (_krug = new THREE.CanvasTexture(c));
}

const baciMaterijal = m => {
  if ([matObican, matSvetli, matStaklo].includes(m)) return;
  if (m.map !== _krug) m.map?.dispose();
  m.dispose();
};

function baciBolid(g) {
  g.traverse(o => {
    if (o.isMesh) {
      o.geometry.dispose();
      baciMaterijal(o.material);
    }
  });

  g.removeFromParent();
}

const matDuh = new THREE.MeshStandardMaterial({
  color: '#bfeaff',
  emissive: '#2f9fe0',
  emissiveIntensity: 0.7,
  roughness: 0.4,
  transparent: true,
  opacity: 0.5,
});

function napraviDuha(k, bolid) {
  // isti bolid, ceo od providnog plavog stakla
  const g = napraviBolid({ ...k, neon: '' }, bolid);
  const u = g.userData;

  g.traverse(o => {
    if (o.isMesh) {
      baciMaterijal(o.material);
      o.material = matDuh;
      o.castShadow = false;
    }
  });

  u.dno.visible = u.svetlo.visible = false;
  return g;
}
