// Računanje staze: ravnomerni uzorci, krivina, trkačka linija. Bez crtanja.
const POLA = 10;
const ZID = 15.5;
const KORAK = 4;
const MIN_R = 30;
const mod = (a, n) => ((a % n) + n) % n;

const ugao = a => {
  a = mod(a + Math.PI, 2 * Math.PI);
  return a - Math.PI;
};

const stegni = (x, a, b) => (x < a ? a : x > b ? b : x);

const slucaj = seme => () => {
  seme = (seme + 0x6d2b79f5) | 0;
  let t = Math.imul(seme ^ (seme >>> 15), 1 | seme);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function ravnomerno(p) {
  const n = p.length;
  const d = [0];
  for (let i = 0; i < n; i++) {
    const a = p[i];
    const b = p[(i + 1) % n];
    d.push(d[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const duz = d[n];
  const m = Math.round(duz / KORAK);
  const r = [];

  for (let i = 0, j = 0; i < m; i++) {
    const s = (duz * i) / m;
    while (d[j + 1] < s) j++;
    const t = (s - d[j]) / (d[j + 1] - d[j] || 1);
    const a = p[j];
    const b = p[(j + 1) % n];
    r.push([0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t));
  }

  return r;
}

const krivina = (p, i, s = 2) => {
  const n = p.length;
  const a = p[mod(i - s, n)];
  const b = p[i];
  const c = p[(i + s) % n];
  return (
    -ugao(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])) /
    Math.hypot(c[0] - b[0], c[1] - b[1])
  );
};

const poravnaj = p =>
  p.map((q, i) => {
    const a = p[mod(i - 1, p.length)];
    const b = p[(i + 1) % p.length];
    return q.map((v, k) => v / 2 + (a[k] + b[k]) / 4);
  });

function obris(def) {
  // staza bez trkačke linije, dovoljna za sličicu
  const T = def.tacke.map(([x, z, y = 0]) => [x * 10, z * 10, y * 1.6]);
  const n = T.length;
  let p = [];

  for (let i = 0; i < n; i++)
    for (let j = 0; j < 20; j++) {
      const t = j / 20;
      const [a, b, c, d] = [-1, 0, 1, 2].map(o => T[mod(i + o, n)]);

      p.push(
        [0, 1, 2].map(
          k =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
        ),
      );
    }

  p = ravnomerno(p);
  for (let k = 0; k < 6; k++) p = poravnaj(p);
  // ublaži preoštre krivine
  for (let k = 0; k < 300 && p.some((_, i) => Math.abs(krivina(p, i)) > 1 / MIN_R); k++) p = poravnaj(p);
  p = ravnomerno(p);
  const N = p.length;
  const S = { N, x: [], y: [], z: [], h: [], k: [], linija: [], kl: [] };

  for (let i = 0; i < N; i++) {
    const a = p[mod(i - 1, N)];
    const b = p[(i + 1) % N];
    S.x.push(p[i][0]);
    S.z.push(p[i][1]);
    S.y.push(p[i][2]);
    S.h.push(Math.atan2(b[0] - a[0], b[1] - a[1]));
    S.k.push(krivina(p, i));
  }

  return S;
}

function uzorkuj(def) {
  const S = obris(def);
  const N = S.N;
  elementi(S, def);
  // Trkačka linija: elastična traka koja se savija što manje, u granicama puta.
  let L = new Array(N).fill(0);
  const tac = i => {
    i = mod(i, N);
    return [S.x[i] - Math.cos(S.h[i]) * L[i], S.z[i] + Math.sin(S.h[i]) * L[i]];
  };

  for (let k = 0; k < 500; k++)
    for (let i = 0; i < N; i++) {
      const s = k < 250 ? 4 : 1;
      const a = tac(i - 2 * s);
      const b = tac(i - s);
      const c = tac(i + s);
      const d = tac(i + 2 * s);
      const X = (4 * b[0] + 4 * c[0] - a[0] - d[0]) / 6 - S.x[i];
      const Z = (4 * b[1] + 4 * c[1] - a[1] - d[1]) / 6 - S.z[i];
      const gr = S.pola[i] - 1.7;
      L[i] = stegni(-X * Math.cos(S.h[i]) + Z * Math.sin(S.h[i]), -gr, gr);
    }

  S.linija = L;
  const lp = L.map((_, i) => [...tac(i), 0]);
  S.kl = L.map((_, i) => krivina(lp, i, 3));
  return S;
}

// ---------- petlje, spirale, skokovi, talasi, mostovi, tuneli i nagnute krivine ----------
// Vožnja se računa na ravnoj stazi (napred i u stranu), a element je način na koji se taj deo puta savija u prostoru.
const meko = t => {
  t = stegni(t, 0, 1);
  return t * t * (3 - 2 * t);
};

const mekse = t => {
  t = stegni(t, 0, 1);
  return t * t * t * (t * (6 * t - 15) + 10);
};

const PETLJA_R = 15;
const RAMPA = 60;

// postepen ulaz i izlaz, najviše m metara
const prelaz = (t, duz, m) => {
  m = Math.min(m, duz * 0.46);
  return mekse((t * duz) / m) * mekse(((1 - t) * duz) / m);
};

// Za deo elementa t od 0 do 1: X je mesto na ravnoj stazi (m), b u stranu, c uvis, a um i ur su delovi pravca nagore
// (duž puta i u stranu). e.p je mera iz spiska: ugao, visina ili broj krugova.
// vuca: najmanja brzina (m/s) na elementu, da niko ne ostane na vrhu petlje ili usred skoka.
const ELEMENTI = {
  petlja: {
    pola: 5.8,
    zid: 6.9,
    vuca: 24,
    putanja(t, duz, { p: n }) {
      // ulaz i izlaz su razmaknuti u stranu, da se put ne seče
      const A = duz / 2;
      const o = 2 * Math.PI * PETLJA_R * n;
      const s = t * (duz + o);
      const D = 17 * n;
      if (s < A) return { X: s, b: (-D / 2) * meko(s / A), c: 0, um: 0, ur: 0, uy: 1 };
      if (s > A + o) return { X: s - o, b: (D / 2) * (1 - meko((s - o - A) / A)), c: 0, um: 0, ur: 0, uy: 1 };
      const q = (s - A) / PETLJA_R;

      return {
        X: A + PETLJA_R * Math.sin(q),
        b: D * (q / 2 / Math.PI / n - 0.5),
        c: PETLJA_R * (1 - Math.cos(q)),
        um: -Math.sin(q),
        ur: 0,
        uy: Math.cos(q),
      };
    },
  },
  spirala: {
    pola: 5.8,
    zid: 6.9,
    vuca: 24,
    putanja(t, duz, { p }) {
      // p krugova oko ose koja ide pravo, negativno na drugu stranu; podignuta je da ivica ne uđe u zemlju
      const n = Math.abs(p);
      const q = Math.sign(p) * (2 * Math.PI * n * t - Math.sin(2 * Math.PI * t));
      const r = 8;

      return {
        X: t * duz,
        b: r * Math.sin(q),
        c: r * (1 - Math.cos(q)) + 3.4 * meko((t * n) / 0.22) * meko(((1 - t) * n) / 0.22),
        um: 0,
        ur: -Math.sin(q),
        uy: Math.cos(q),
      };
    },
  },
  // Let ide po luku koji je isti za svaku brzinu, pa niko ne može da padne u provaliju. Između rampi put nije nacrtan.
  skok: {
    pola: 8,
    zid: 9.2,
    vuca: 42,
    putanja(t, duz, { p: H }) {
      const X = t * duz;
      const L = duz - 2 * RAMPA;
      const s = (2 * H) / RAMPA;
      const x = Math.min(X, duz - X);

      return {
        X,
        b: 0,
        c: x < RAMPA ? H * (x / RAMPA) ** 2 : H + s * (X - RAMPA) * (1 - (X - RAMPA) / L),
        um: 0,
        ur: 0,
        uy: 1,
      };
    },
  },
  nagib: {
    pola: 9,
    zid: 11,
    putanja(t, duz, { p }) {
      const q = ((p * Math.PI) / 180) * prelaz(t, duz, 150);
      return { X: t * duz, b: 0, c: Math.sin(Math.abs(q)) * 11, um: 0, ur: Math.sin(q), uy: Math.cos(q) };
    },
  },
  talasi: {
    pola: 9,
    zid: 11,
    putanja(t, duz, { p: H }) {
      const n = Math.round(duz / 66);
      return { X: t * duz, b: 0, c: (H * (1 - Math.cos(2 * Math.PI * n * t))) / 2, um: 0, ur: 0, uy: 1 };
    },
  },
  most: {
    pola: 8,
    zid: 9.2,
    putanja(t, duz, { p: H }) {
      return { X: t * duz, b: 0, c: H * prelaz(t, duz, 100), um: 0, ur: 0, uy: 1 };
    },
  },
  tunel: {
    pola: 8.4,
    zid: 9.8,
    tunel: 1,
    putanja(t, duz) {
      return { X: t * duz, b: 0, c: 0, um: 0, ur: 0, uy: 1 };
    },
  },
  zaron: {
    pola: 8.4,
    zid: 9.8,
    tunel: 1,
    putanja(t, duz, { p: H }) {
      return { X: t * duz, b: 0, c: -H * prelaz(t, duz, 130), um: 0, ur: 0, uy: 1 };
    },
  }, // tunel koji silazi pod vodu
  strmina: {
    pola: 9,
    zid: 11,
    putanja(t, duz, { p: H }) {
      return { X: t * duz, b: 0, c: H * mekse(t / 0.6) * (1 - mekse((t - 0.64) / 0.36)), um: 0, ur: 0, uy: 1 };
    },
  }, // dug uspon pa nagli pad
  korito: {
    pola: 13,
    zid: ZID,
    putanja(t, duz) {
      return { X: t * duz, b: 0, c: 0, um: 0, ur: 0, uy: 1, kor: prelaz(t, duz, 60) / 13 };
    },
  }, // put savijen kao polucev, pa se vozi i uz zidove
  racva: {
    pola: 14.2,
    zid: ZID,
    putanja(t, duz) {
      return { X: t * duz, b: 0, c: 0, um: 0, ur: 0, uy: 1 };
    },
  }, // dva puta sa ostrvom između; p je visina podignutog puta, desnog ako je pozitivna, a levog ako je negativna
};

// Račva: vožnja je i dalje na jednoj ravnoj stazi, sa ostrvom oko d = 0. Kad ostrvo dobije punu širinu, polovine se u
// prostoru razmaknu za još RAZMAK metara na svaku stranu, pa okvir bira polovinu po znaku d.
const RAZMAK = 15;
const VRH = 12; // na koliko uzoraka se ostrvo širi od vrha
const OSTRVO = 2.4; // koliko blizu sredine sme bolid
const TRAKA = 8.4; // sredina jednog puta

const razdvoji = (e, i) => {
  const r = Math.min(30, (e.do - e.od - 2 * VRH) * 0.45);
  return mekse((i - e.od - VRH) / r) * mekse((e.do - VRH - i) / r);
};

// najbliže mesto na putu, m metara od ivice, bez prelaska na drugu stranu ostrva
const uTraku = (S, i, d, m) => {
  const s = d < 0 ? -1 : 1;
  const u = S.ostrvo[i];
  return s * stegni(Math.abs(d), u ? u + m : 0, S.pola[i] - m);
};

const norma = v => {
  const d = Math.hypot(...v) || 1;
  return v.map(q => q / d);
};

const puta = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function elementi(S, def) {
  const N = S.N;
  const sam = v => new Array(N).fill(v);
  const DEO = 4;

  Object.assign(S, {
    pola: sam(POLA),
    zid: sam(ZID),
    rast: sam(1),
    podloga: def.hvat || 1,
    hvat: sam(def.hvat || 1),
    vuca: sam(0),
    skok: sam(0),
    vazduh: sam(0),
    kor: sam(0),
    jama: sam(0),
    ostrvo: sam(0),
    raz: sam(0),
    grana: sam(0),
    el: sam(null),
    st: [],
    prva: [],
    elementi: [],
  });

  for (const [vrsta, od, kraj, p = 1] of def.elementi || []) {
    const e = { ...ELEMENTI[vrsta], vrsta, od, do: kraj, p };
    const n = kraj - od;
    const L = 14;
    S.elementi.push(e);

    for (let i = od; i < kraj; i++) {
      S.el[i] = e;
      S.vuca[i] = e.vuca || 0;
      if (vrsta === 'talasi' || vrsta === 'strmina') S.skok[i] = 1;
      if (vrsta === 'racva') {
        S.ostrvo[i] = OSTRVO * meko(Math.min(i - od, kraj - i) / VRH);
        S.raz[i] = RAZMAK * razdvoji(e, i);
      }
      if (vrsta === 'korito') S.hvat[i] *= 1 + 6.5 * e.putanja((i - od) / n, n * KORAK, e).kor;
      if (vrsta === 'nagib') S.hvat[i] *= 1 + 0.8 * Math.abs(e.putanja((i - od) / n, n * KORAK, e).ur);
      if (vrsta === 'skok') {
        S.vazduh[i] = +(i >= od + RAMPA / KORAK && i < kraj - RAMPA / KORAK);
        if (S.vazduh[i] && !def.lava) S.jama[i] = 1;
      }
      if (vrsta === 'most' && def.voda) S.jama[i] = meko((i - od - 8) / 10) * meko((kraj - 8 - i) / 10);
    }

    // koliko protivnik cilja sredinu svog puta; počinje 110 m ranije
    if (vrsta === 'racva')
      for (let i = od - 28; i < kraj + 12; i++) S.grana[i] = meko(Math.min(i - od + 28, kraj + 12 - i) / 24);

    for (let i = od - L; i < kraj + L; i++) {
      const q = mekse(Math.min(i - od + L, kraj + L - i) / (L + 4));
      const j = mod(i, N);
      S.pola[j] = Math[e.pola > POLA ? 'max' : 'min'](S.pola[j], POLA + (e.pola - POLA) * q);
      S.zid[j] = Math.min(S.zid[j], ZID + (e.zid - ZID) * q);
    }
  }

  // Stanice: tačke puta u prostoru sa pravcem napred (t) i nagore (u); na elementima su četiri puta gušće.
  const ravno = p => {
    const i = mod(Math.floor(p), N);
    const j = (i + 1) % N;
    const q = p - Math.floor(p);
    const h = S.h[i] + ugao(S.h[j] - S.h[i]) * q;
    return [S.x[i] + (S.x[j] - S.x[i]) * q, S.y[i] + (S.y[j] - S.y[i]) * q, S.z[i] + (S.z[j] - S.z[i]) * q, h];
  };

  for (let i = 0; i < N; i++) {
    const e = S.el[i];
    S.prva.push(S.st.length);

    for (let q = 0; q < (e ? DEO : 1); q++) {
      if (!e) {
        S.st.push({ i, x: S.x[i], y: S.y[i], z: S.z[i], u: [0, 1, 0], kor: 0 });
        continue;
      }
      const n = e.do - e.od;
      const o = e.putanja((i - e.od + q / DEO) / n, n * KORAK, e);
      const [x, y, z, h] = ravno(e.od + o.X / KORAK);
      const sn = Math.sin(h);
      const cs = Math.cos(h);

      S.st.push({
        i: i + q / DEO,
        x: x - cs * o.b,
        y: y + o.c,
        z: z + sn * o.b,
        u: [sn * o.um - cs * o.ur, o.uy, cs * o.um + sn * o.ur],
        kor: o.kor || 0,
      });
    }
  }

  const M = S.st.length;
  const izmedju = (a, i) => {
    const j = Math.floor(i);
    return a[j % N] + (a[(j + 1) % N] - a[j % N]) * (i - j);
  };

  S.st.forEach((s, j) => {
    const a = S.st[mod(j - 1, M)];
    const b = S.st[(j + 1) % M];
    s.t = norma([b.x - a.x, b.y - a.y, b.z - a.z]);
    s.d = norma(puta(s.t, s.u));
    s.u = puta(s.d, s.t);
  });

  let duz = 0;

  S.st.forEach((s, j) => {
    const b = S.st[(j + 1) % M];

    Object.assign(s, {
      duz,
      o: ravno(s.i),
      rupa: S.vazduh[Math.floor(s.i)],
      bezTla: S.jama[Math.floor(s.i)] > 0,
      pola: izmedju(S.pola, s.i),
      zid: izmedju(S.zid, s.i),
    });

    duz += Math.hypot(b.x - s.x, b.y - s.y, b.z - s.z);
  });

  S.ukupno = duz;

  for (const e of S.elementi)
    if (e.vrsta === 'racva') {
      const a = S.prva[e.od];
      const b = S.prva[e.do];

      for (const s of [-1, 1]) {
        const mesta = S.st.slice(a, b).map(q => {
          const w = razdvoji(e, q.i);
          const D = s * RAZMAK * w;
          const c = e.p * s > 0 ? Math.abs(e.p) * w : 0;
          const [x, y, z, h] = q.o;
          const o = [x + q.d[0] * D, y, z + q.d[2] * D, h];
          return { ...q, x: q.x + q.d[0] * D, y: q.y + c, z: q.z + q.d[2] * D, o };
        });

        mesta.forEach((q, j) => {
          const l = mesta[j - 1] || S.st[a - 1];
          const n = mesta[j + 1] || S.st[b];
          q.t = norma([n.x - l.x, n.y - l.y, n.z - l.z]);
          q.d = norma(puta(q.t, [0, 1, 0]));
          q.u = puta(q.d, q.t);
          (S.st[a + j].gr ||= []).push(q);
        });
      }
    }

  for (let i = 0; i < N; i++)
    if (S.vuca[i]) {
      let d = 0;
      for (let j = S.prva[i]; j < S.prva[i] + DEO; j++) {
        const a = S.st[j];
        const b = S.st[(j + 1) % M];
        d += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      }
      S.rast[i] = d / KORAK;
    }
}

// U koritu je put luk poluprečnika 1/kor: vraća [u stranu, uvis, ugao] za mesto d po putu i visinu v iznad njega.
const savij = (kor, d, v) => {
  if (!kor) return [d, v, 0];
  const a = d * kor;
  return [Math.sin(a) * (1 / kor - v), 1 / kor - Math.cos(a) * (1 / kor - v), a];
};

// Stubovi od ivice puta do zemlje, sa spoljne strane. Stub koji bi prošao kroz bilo koji deo puta ili tik iznad njega
// se ne postavlja.
function stubovi(S, dno) {
  const l = [];

  for (const e of S.elementi)
    if (e.vuca || e.vrsta === 'most' || e.vrsta === 'strmina')
      for (let j = S.prva[e.od]; j < S.prva[e.do]; j += e.vuca === 24 ? 6 : 14) {
        const q = S.st[j];
        const [x, y, z, h] = q.o;
        if (q.rupa) continue;

        for (const s of [-1, 1]) {
          const p = [0, 1, 2].map(k => [q.x, q.y - 0.3, q.z][k] + q.d[k] * s * q.zid);
          const bok = -(p[0] - x) * Math.cos(h) + (p[2] - z) * Math.sin(h);
          const duz = (p[0] - x) * Math.sin(h) + (p[2] - z) * Math.cos(h);
          if (p[1] - y < 5 || Math.abs(bok) < 4) continue;
          const d = Math.sign(bok) * 17;
          const a = [x - Math.cos(h) * d + Math.sin(h) * duz, y - dno(q), z + Math.sin(h) * d + Math.cos(h) * duz];
          if (!kodPuta(S, a, p)) l.push({ a, p, r: e.vuca === 24 ? 0.32 : 0.5 });
        }
      }

  return l;
}

function kodPuta(S, a, p) {
  // da li duž od a do p (bez samog vrha, koji drži put) ulazi u prostor kojim se vozi
  const n = Math.ceil(Math.hypot(...a.map((v, k) => p[k] - v)));

  return S.st.some(w => {
    if (w.rupa || Math.hypot(w.x - p[0], w.z - p[2]) > 45) return false;
    for (let i = 0; i < n - 1; i++) {
      const v = a.map((q, k) => q + ((p[k] - q) * i) / n - [w.x, w.y, w.z][k]);
      const c = o => v[0] * o[0] + v[1] * o[1] + v[2] * o[2];
      if (Math.abs(c(w.t)) < 2.4 && Math.abs(c(w.d)) < w.zid + 0.5 && c(w.u) > -1 && c(w.u) < 6) return true;
    }
    return false;
  });
}

// stanica puta na strani na kojoj je d
const strana = (q, d) => (q.gr ? q.gr[+(d > 0)] : q);

// Mesto u prostoru za položaj p duž staze, d u stranu i v iznad puta, sa pravcima: t napred, d desno, u nagore.
function okvir(S, p, d = 0, v = 0) {
  const i = mod(Math.floor(p), S.N);
  const n = S.el[i] ? 4 : 1;
  const q = (p - Math.floor(p)) * n;
  const a = strana(S.st[S.prva[i] + Math.min(n - 1, Math.floor(q))], d);
  const b = strana(S.st[(S.prva[i] + Math.min(n - 1, Math.floor(q)) + 1) % S.st.length], d);
  const w = q - Math.min(n - 1, Math.floor(q));
  const m = (x, y) => [x[0] + (y[0] - x[0]) * w, x[1] + (y[1] - x[1]) * w, x[2] + (y[2] - x[2]) * w];
  const t = norma(m(a.t, b.t));
  const r0 = norma(puta(t, m(a.u, b.u)));
  const u0 = puta(r0, t);
  const [D, V, al] = savij(a.kor + (b.kor - a.kor) * w, d, v);
  const sn = Math.sin(al);
  const cs = Math.cos(al);
  const r = r0.map((q, k) => q * cs + u0[k] * sn);
  const u = u0.map((q, k) => q * cs - r0[k] * sn);

  return {
    x: a.x + (b.x - a.x) * w + r0[0] * D + u0[0] * V,
    y: a.y + (b.y - a.y) * w + r0[1] * D + u0[1] * V,
    z: a.z + (b.z - a.z) * w + r0[2] * D + u0[2] * V,
    t,
    d: r,
    u,
  };
}

// Beleške suvozača: [{ i, znak, smer, jako, t }], važnije prve, jer se vidi samo jedna. smer je 1 za desno, -1 za levo, 0 za pravo.
function beleske(S, def) {
  const l = [];
  const k = i => S.k[mod(i, S.N)];

  for (let i = 0; i < S.N; ) {
    const s = Math.sign(k(i));
    let j = i;
    let naj = 0;
    while (j < S.N && Math.abs(k(j)) > 0.004 && Math.sign(k(j)) === s) naj = Math.max(naj, Math.abs(k(j++)));

    if (j - i >= 5) {
      const jako = naj > 0.02 ? 2 : naj > 0.011 ? 1 : 0;
      const t = ['Blago ', '', 'Oštro '][jako] + (s > 0 ? 'desno' : 'levo');
      l.push({ i, znak: 'krivina', smer: s, jako, t: t[0].toUpperCase() + t.slice(1) });
    }
    i = Math.max(j, i + 1);
  }

  for (const e of S.elementi) {
    if (e.vrsta === 'racva') l.push({ i: e.od, znak: 'racva', smer: 0, jako: 0, t: 'Dva puta' });
    const t = { skok: 'Skok!', talasi: 'Grbine', strmina: 'Uzbrdo, pa strmo dole' }[e.vrsta];
    if (t) l.push({ i: e.od, znak: 'skok', smer: 0, jako: e.vrsta === 'skok' ? 2 : 1, t });
  }

  for (const [od] of def.prepreke || []) l.push({ i: od, znak: 'pazi', smer: 0, jako: 1, t: 'Pazi, bale na putu' });
  const krivina = q => +(q.znak === 'krivina');
  return l.sort((a, b) => b.jako - a.jako || krivina(a) - krivina(b) || a.i - b.i);
}

// najvažnija beleška u naredne dve sekunde vožnje
const najava = (S, l, k) =>
  l.find(q => {
    const r = razmak(S, k.prog, q.i);
    return r > 0 && r < 25 + k.f * 1.9;
  });
