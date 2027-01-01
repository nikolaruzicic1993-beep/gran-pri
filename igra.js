// Glavna petlja: čuvanje, kamera, komande, trka na ekranu.
const $ = i => document.getElementById(i);
// ?proba=1: sve staze otključane i mnogo novca, a čuva se odvojeno, pa pravi napredak ostaje netaknut
const PROBA = new URLSearchParams(location.search).get('proba') === '1';
const KLJUC = PROBA ? 'granpri1-proba' : 'granpri1';
const TELEFON = matchMedia('(pointer: coarse)').matches;

const S = (() => {
  const p = {
    novac: PROBA ? 1e6 : 500,
    kola: {},
    izabran: 'vrabac',
    ima: PROBA ? Object.fromEntries(STAZE.map(d => ['staza:' + d.id, 1])) : {},
    rekordi: {},
    pehari: {},
    izazovi: [],
    izazova: 0,
    nadogradnje: {},
    probano: {},
    kupovi: {},
    sampionat: null,
    vozac: { ime: '', broj: 0, slika: '', porodica: [], poruka: '' },
    trka: { staza: 'grad', kup: 'mali', tezina: 0, krugova: 3 },
    pod: {
      upravljanje: TELEFON ? 'nagib' : 'dodir',
      osetljivost: 1,
      obrni: false,
      autoGas: false,
      pomoc: true,
      zvuk: 0.9,
      muzika: 0.7,
      kamera: 0,
    },
  };

  try {
    const s = JSON.parse(localStorage.getItem(KLJUC));
    if (s) return { ...p, ...s, trka: { ...p.trka, ...s.trka }, pod: { ...p.pod, ...s.pod } };
  } catch {}
  return p;
})();

if (!S.kola.vrabac) S.kola.vrabac = { ...pocetniIzgled(BOLIDI[0]), broj: S.vozac.broj || 7 };
dopuniIzazove(S);

// staze sa elementima su dobile nov oblik, pa stari rekordi krugova ne važe
if (S.staze !== 4) {
  for (const d of STAZE) {
    const isto = S.staze === 3 ? !d.elementi?.some(e => e[0] === 'racva') : S.staze === 2 && ['vulkan', 'neon'].includes(d.id);
    if (!d.elementi || isto) continue;
    delete S.rekordi[d.id];
    try {
      localStorage.removeItem(KLJUC + '-duh-' + d.id);
    } catch {}
  }
  S.staze = 4;
}

function sacuvaj() {
  try {
    localStorage.setItem(KLJUC, JSON.stringify(S));
    return true;
  } catch {
    poruka('Nema mesta u memoriji. Napredak nije sačuvan.', 4);
    return false;
  }
}

// Ime i slika deteta ostaju samo ovde, u memoriji telefona. Nikad ih ne upisivati u fajlove igre: repozitorijum je
// javan.
const imeVozaca = () => S.vozac.ime;
const svojIzgled = b => ({ ...pocetniIzgled(b), broj: S.vozac.broj || izgledSada().broj });
const izgledSada = () => ({ ...pocetniIzgled(bolidPo(S.izabran)), ...S.kola[S.izabran] });
const novcem = n => n.toLocaleString('sr-Latn-RS');

const vreme = t => {
  const s = Math.round(t * 100);
  return `${Math.floor(s / 6000)}:${((s % 6000) / 100).toFixed(2).padStart(5, '0')}`;
};

const r3 = new THREE.WebGLRenderer({ canvas: $('platno'), antialias: true, powerPreference: 'high-performance' });
r3.shadowMap.enabled = true;
r3.shadowMap.type = THREE.PCFSoftShadowMap;
let odnos = Math.min(devicePixelRatio || 1, 2);
const kam = new THREE.PerspectiveCamera(60, 1, 0.3, 2600);

const odrazStudija = () => {
  // mali studio koji se ogleda u laku
  const s = new THREE.Scene();

  const p = (w, h, x, y, z, b, j) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(b).multiplyScalar(j), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };

  s.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(50, 16, 12),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader:
          'varying float y; void main(){ y=normalize(position).y; ' +
          'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:
          'varying float y; void main(){ ' +
          'gl_FragColor=vec4(mix(mix(vec3(.16,.16,.19),vec3(.36,.39,.46),smoothstep(-.1,.06,y)),vec3(.1,.17,.32),smoothstep(.05,.9,y)),1.); ' +
          '}',
      }),
    ),
  );

  p(24, 5, 0, 26, 0, '#fff', 4);
  p(6, 14, 26, 9, 6, '#fff3dd', 2.2);
  p(6, 14, -26, 9, -4, '#dbe8ff', 2.2);
  p(20, 3, 0, 8, 30, '#fff', 1.6);
  const g = new THREE.PMREMGenerator(r3);
  const t = g.fromScene(s, 0.03).texture;
  g.dispose();
  return t;
};

let IG = null;
let scena;
let pauza = false; // IG je trka u toku ili null u meniju

// ---------- čestice ----------
const CEST = 420;

const cest = (() => {
  const g = new THREE.BufferGeometry();
  const l = Array.from({ length: CEST }, () => ({ t: 0 }));
  const P = new Float32Array(CEST * 3);
  const C = new Float32Array(CEST * 4);
  const V = new Float32Array(CEST);
  let n = 0;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('b', new THREE.BufferAttribute(C, 4));
  g.setAttribute('v', new THREE.BufferAttribute(V, 1));

  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { r: { value: 1 } },
    vertexShader:
      'attribute vec4 b; attribute float v; uniform float r; varying vec4 q; void main(){ q=b; ' +
      'vec4 e=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*e; ' +
      'gl_PointSize=min(v*r/max(.5,-e.z),220.*r); }',
    fragmentShader:
      'varying vec4 q; void main(){ float d=length(gl_PointCoord-.5); ' +
      'gl_FragColor=vec4(q.rgb,q.a*smoothstep(.5,.1,d)); }',
  });

  const o = new THREE.Points(g, m);
  const c = new THREE.Color();
  o.frustumCulled = false;

  return {
    o,
    m,
    dodaj(x, y, z, vx, vy, vz, tr, vel, boja, { rast = 0, pad = 0, a = 1 } = {}) {
      const q = l[n++ % CEST];
      c.set(boja);

      Object.assign(q, {
        x,
        y,
        z,
        vx,
        vy,
        vz,
        t: tr,
        T: tr,
        vel,
        rast,
        pad,
        a,
        r: c.r ** 0.4545,
        g: c.g ** 0.4545,
        b: c.b ** 0.4545,
      });
    },
    korak(dt) {
      l.forEach((q, i) => {
        if (q.t > 0) {
          q.t -= dt;
          q.vy -= q.pad * dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.z += q.vz * dt;
          q.vel += q.rast * dt;
        }

        const z = q.t > 0;
        P[i * 3] = z ? q.x : 0;
        P[i * 3 + 1] = z ? q.y : -999;
        P[i * 3 + 2] = z ? q.z : 0;

        if (z) {
          C[i * 4] = q.r;
          C[i * 4 + 1] = q.g;
          C[i * 4 + 2] = q.b;
          C[i * 4 + 3] = (q.a * q.t) / q.T;
        }

        V[i] = z ? q.vel : 0;
      });

      for (const k of ['position', 'b', 'v']) g.attributes[k].needsUpdate = true;
    },
    prsni(x, y, z, broj, brz, boje, o = {}) {
      for (let i = 0; i < broj; i++) {
        const a = Math.random() * 6.28;
        const e = Math.random() * 1.6 - 0.3;

        this.dodaj(
          x,
          y,
          z,
          Math.cos(a) * brz * Math.random(),
          Math.sin(e) * brz * 0.8,
          Math.sin(a) * brz * Math.random(),
          0.4 + Math.random() * 0.7,
          160 + Math.random() * 160,
          boje[i % boje.length],
          { pad: 12, ...o },
        );
      }
    },
  };
})();

// ---------- crte brzine: u prostoru kamere, pa ne zavise od staze ----------
const linije = (() => {
  const n = 46;
  const p = [];
  const q = [];
  const ind = [];
  const g = new THREE.BufferGeometry();

  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28;
    const r = 3.2 + Math.random() * 4;
    const f = Math.random();
    for (const [z, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
      p.push(a, r, f);
      q.push(z, s);
    }
    ind.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  }

  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2));
  g.setIndex(ind);

  const o = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      uniforms: { t: { value: 0 }, j: { value: 0 } },
      vertexShader:
        'attribute vec2 q; uniform float t; varying float a; void main(){ float z=fract(position.z-t); ' +
        'vec2 u=vec2(cos(position.x),sin(position.x)); a=smoothstep(0.,.35,z)*(1.-q.x); ' +
        'vec2 w=u*position.y+vec2(-u.y,u.x)*q.y*.014; ' +
        'gl_Position=projectionMatrix*vec4(w,-3.-z*34.+(q.x-.5)*7.,1.); }',
      fragmentShader: 'uniform float j; varying float a; void main(){ gl_FragColor=vec4(1.,1.,1.,a*j); }',
    }),
  );

  o.frustumCulled = false;
  o.renderOrder = 5;
  return o;
})();

const MIRNO = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- komande ----------
const ulaz = { gas: 0, koc: 0, turbo: 0, pad: 0, nagib: 0, nula: 0, nagibKad: 0, taster: {} };
// Prst može da klizi sa dugmeta na dugme. Ako je krenuo sa gasa, gas ostaje pritisnut i na turbu i na moći.
const prsti = new Map();
const DUGMAD = ['gas', 'koc', 'turbo', 'moc'];
const KRATKO = 250; // ms: kraći dodir ostavlja turbo uključen dok se ne isprazni, ne zakoči ili ne dodirne opet
const DRZI = 18; // px: koliko prst sme da sklizne sa dugmeta, a da ono i dalje važi

function osveziDugmad() {
  const p = [...prsti.values()];
  const na = d => p.some(q => q.na === d);
  ulaz.gas = +p.some(q => q.na === 'gas' || (q.odGasa && q.na !== 'koc'));
  ulaz.koc = +na('koc');
  if (ulaz.koc) ulaz.turboOstaje = false;
  ulaz.turbo = +(na('turbo') || ulaz.turboOstaje);
  for (const d of DUGMAD) $(d).classList.toggle('dole', d === 'gas' || d === 'turbo' ? !!ulaz[d] : na(d));
}

function ostaviTurbo(da) {
  ulaz.turboOstaje = da;
  osveziDugmad();
}

function naDugme(q, d) {
  if (q.na === d) return;
  q.na = d;
  if (d === 'gas') q.odGasa = true;
  if (d === 'turbo') {
    q.kad = performance.now();
    q.gasi = ulaz.turboOstaje;
    ulaz.turboOstaje = false;
  }
  osveziDugmad();
  if (d === 'moc' && IG?.T.krece && !IG.T.igrac.kraj) aktiviraj(IG.T, IG.T.igrac);
}

function pustiPrst(id, dignut) {
  const q = prsti.get(id);
  if (!q) return;
  prsti.delete(id);
  const kratko = dignut && q.na === 'turbo' && !q.gasi && performance.now() - q.kad < KRATKO;
  if (kratko && IG?.T.krece && !ulaz.koc) ulaz.turboOstaje = true;
  osveziDugmad();
}

for (const d of DUGMAD)
  $(d).addEventListener('pointerdown', v => {
    v.preventDefault();
    try {
      $(d).setPointerCapture(v.pointerId);
    } catch {}
    const q = { na: '', odGasa: false };
    prsti.set(v.pointerId, q);
    naDugme(q, d);
  });

// između dugmadi važi poslednje
addEventListener('pointermove', v => {
  const q = prsti.get(v.pointerId);
  if (!q) return;
  const r = $(q.na).getBoundingClientRect();
  const u = (x, a, b) => x > a - DRZI && x < b + DRZI;
  if (u(v.clientX, r.left, r.right) && u(v.clientY, r.top, r.bottom)) return;
  const d = document.elementFromPoint(v.clientX, v.clientY)?.closest('#hud>button')?.id;
  if (d) naDugme(q, d);
});

for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
  addEventListener(n, v => {
    pustiPrst(v.pointerId, n === 'pointerup');
  });

{
  const e = $('volan');
  const pom = v => {
    const r = e.getBoundingClientRect();
    ulaz.pad = stegni((v.clientX - r.left - r.width / 2) / (r.width * 0.28), -1, 1);
    $('rucica').style.transform = `translateX(${ulaz.pad * r.width * 0.3}px)`;
  };
  const pusti = () => {
    ulaz.pad = 0;
    $('rucica').style.transform = '';
  };

  e.addEventListener('pointerdown', v => {
    v.preventDefault();
    try {
      e.setPointerCapture(v.pointerId);
    } catch {}
    pom(v);
  });

  e.addEventListener('pointermove', v => {
    if (v.buttons || v.pointerType === 'touch') pom(v);
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, pusti);
}

addEventListener('keydown', e => {
  if (e.target.matches?.('input,textarea')) return;
  ulaz.taster[e.code] = 1;
  const vozi = IG && !pauza && !IG.T.igrac.kraj;
  if (vozi && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!IG || e.repeat) return;
  if (e.code === 'Space' && vozi && IG.T.krece) aktiviraj(IG.T, IG.T.igrac);
  if (e.code === 'KeyC') promeniKameru();
  if (e.code === 'Escape') postaviPauzu(!pauza);
});

addEventListener('keyup', e => {
  ulaz.taster[e.code] = 0;
});

addEventListener('blur', () => {
  ulaz.taster = {};
});

// iPhone na dug pritisak bira tekst i kad je user-select isključen; zaustavlja ga samo touchstart. Dugmad za pauzu i
// kameru traže klik.
document.addEventListener(
  'touchstart',
  e => {
    if (IG && e.target.closest('#hud,#platno') && !e.target.closest('[data-a]')) e.preventDefault();
  },
  { passive: false },
);

document.addEventListener('selectstart', e => {
  if (!e.target.closest?.('input,textarea')) e.preventDefault();
});

for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());

// Nagib: koliko je desna ivica ekrana niža od leve. Radi u oba položaja telefona i bez obzira na to koliko je zavaljen.
function nagibIz(beta, gama, ugaoEkrana) {
  const b = (beta * PI) / 180;
  const g = (gama * PI) / 180;
  const u = (ugaoEkrana * PI) / 180;
  return (-Math.asin(stegni(-Math.cos(b) * Math.sin(g) * Math.cos(u) - Math.sin(b) * Math.sin(u), -1, 1)) * 180) / PI;
}

function citajNagib(e) {
  if (e.beta == null || e.gamma == null) return;
  const a = nagibIz(e.beta, e.gamma, window.orientation ?? screen.orientation?.angle ?? 0);
  ulaz.nagib += ((S.pod.obrni ? -a : a) - ulaz.nagib) * 0.6;
  ulaz.nagibKad = performance.now();
}

const nagibRadi = () => performance.now() - ulaz.nagibKad < 1500;
// Dozvole idu redom: prvo stranica (samo u artifaktu, posle nje se učita ponovo), pa iPhone. Stanje se čita unapred,
// jer iPhone pita samo neposredno posle dodira.
let dozvole = null;
let stanjeDozvole = null;
let nagibRazlog = '';

const cekaDozvole = Promise.resolve(window.claude?.use?.('permissions'))
  .then(async p => {
    dozvole = p;
    stanjeDozvole = await p?.state('motion');
  })
  .catch(() => {});

async function ukljuciNagib() {
  // zove se iz dodira; vraća da li senzor stvarno šalje podatke
  if (nagibRadi()) return true;
  const ne = r => {
    nagibRazlog = r;
    return false;
  };
  const D = window.DeviceOrientationEvent;
  nagibRazlog = '';
  if (!D) return ne('Ovaj pregledač nema senzor nagiba');
  if (window.claude && !stanjeDozvole) await Promise.race([cekaDozvole, new Promise(r => setTimeout(r, 1500))]);
  if (stanjeDozvole === 'unavailable') return ne('Senzori ovde nisu dostupni, otvori link u Safariju');

  if (dozvole && stanjeDozvole !== 'granted') {
    try {
      await dozvole.request(['motion']);
      stanjeDozvole = await dozvole.state('motion');
    } catch {}
    if (stanjeDozvole !== 'granted')
      return ne('Stranica nema dozvolu za pokret. Uključi je u meniju Permissions na artifaktu');
  }

  if (D.requestPermission)
    try {
      if ((await D.requestPermission()) !== 'granted')
        return ne('iPhone je odbio senzor. Zatvori karticu, otvori link ponovo i izaberi Dozvoli');
    } catch (e) {
      return ne(
        e?.name === 'NotAllowedError' && dozvole
          ? 'Dodirni još jednom da iPhone pita za senzor'
          : 'iPhone nije pustio senzor nagiba',
      );
    }

  addEventListener('deviceorientation', citajNagib);
  for (let i = 0; i < 12 && !nagibRadi(); i++) await new Promise(r => setTimeout(r, 100));
  return nagibRadi() || ne('Senzor nagiba ne šalje podatke');
}

const naNagib = () => S.pod.upravljanje === 'nagib' && !(IG && IG.bezNagiba);

function smerVolana() {
  const t = ulaz.taster;
  const k = (t.ArrowRight || t.KeyD ? 1 : 0) - (t.ArrowLeft || t.KeyA ? 1 : 0);
  if (k) return k;
  if (!naNagib()) return ulaz.pad;
  const n = ulaz.nagib - ulaz.nula;
  const v = stegni((Math.abs(n) - 1.5) / (17 / S.pod.osetljivost), 0, 1);
  return Math.sign(n) * v;
}

// ---------- trka ----------
// Sličica moći je ista na kutiji i na dugmetu: beli lik iz MOCI na njenoj boji.
function crtajMoc(x, q, w) {
  x.fillStyle = q.boja;
  x.fillRect(0, 0, w, w);
  x.strokeStyle = '#fff';
  x.lineWidth = w * 0.09;
  x.strokeRect(0, 0, w, w);
  x.fillStyle = '#fff';
  x.translate(w * 0.2, w * 0.2);
  x.scale((w * 0.6) / 24, (w * 0.6) / 24);
  for (const [, d, a, b, r] of q.crtez.matchAll(/ d="([^"]+)"|cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)) {
    const p = new Path2D(d);
    if (!d) p.arc(+a, +b, +r, 0, 7);
    x.fill(p);
  }
}

const kutijaGeo = new THREE.BoxGeometry(2.1, 2.1, 2.1);

const kutijaMat = Object.fromEntries(
  Object.entries(MOCI).map(([m, q]) => {
    const map = platno(128, 128, (x, w) => crtajMoc(x, q, w));
    return [m, new THREE.MeshBasicMaterial({ map })];
  }),
);

const nisanMat = new THREE.SpriteMaterial({
  map: platno(128, 128, (x, w) => {
    for (const [b, l] of [['rgba(0,0,0,.45)', 17], ['#ff2a44', 10]]) {
      x.strokeStyle = b;
      x.lineWidth = l;
      x.beginPath();
      x.arc(64, 64, 42, 0, 7);
      for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        x.moveTo(64 + a * 28, 64 + c * 28);
        x.lineTo(64 + a * 58, 64 + c * 58);
      }
      x.stroke();
    }
  }),
  depthTest: false,
  transparent: true,
  fog: false,
});

const novcicGeo = spoji([
  valjak(0.62, 0.62, 0.14, '#ffc928', { rx: PI / 2, n: 18 }),
  valjak(0.44, 0.44, 0.17, '#ffe07a', { rx: PI / 2, n: 5 }),
]);

const raketaGeo = spoji([
  valjak(0.22, 0.22, 1.3, '#f4f4f0', { rx: PI / 2 }),
  kupa(0.22, 0.5, CRVENO, { z: 0.9, rx: PI / 2 }),
  kutija(0.9, 0.05, 0.4, CRVENO, { z: -0.5 }),
  kutija(0.05, 0.9, 0.4, CRVENO, { z: -0.5 }),
]);

// boje lopti koje se kotrljaju preko puta
const LOPTE = {
  plaza: ['#ff4b3a', '#ffffff', '#ffd23f', '#ffffff', '#2f8fe0', '#ffffff'],
  svemir: ['#8d83b0', '#a99fca', '#6d638f'],
  slatkisi: ['#ff4fa3', '#ffffff'],
  pol: ['#ffffff', '#cfe9ff'],
  okean: ['#ff7a00', '#ffffff'],
  dzungla: ['#7a5a3a', '#8f6c48', '#64482e'],
  pecina: ['#6a6580', '#59e0ff', '#524d68'],
  tron: ['#2fe0ff', '#0b2238', '#ff8a1f', '#0b2238'],
  zlatna: ['#ffc94a', '#4fc8ff'],
  suma: ['#d9b04c', '#c0923a'],
  nebo: ['#ff6f9f', '#ffffff', '#ffd84a', '#ffffff', '#6fb8ff', '#ffffff'],
};

const loptaGeo = b =>
  spoji(
    Array.from({ length: 6 }, (_, i) =>
      deo(new THREE.SphereGeometry(1.8, 3, 9, (i * PI) / 3, PI / 3), b[i % b.length]),
    ),
  );

const grudvaGeo = spoji([kugla(0.5, '#ffffff', { n: 2 })]);

// zlatna kapija sa plavim sjajem; odskočni oblak sa ružičastom metom
const kapijaGeo = spoji([
  obruc(3.3, 0.34, '#ffc94a', { y: 3, n: 8, m: 28 }),
  obruc(2.8, 0.14, '#7fe8ff', { y: 3, n: 6, m: 28 }),
  ...[0, 1, 2].map(i => deo(new THREE.OctahedronGeometry(0.6), '#4fc8ff', { x: (i - 1) * 3.3, y: i === 1 ? 6.3 : 3, sy: 1.8 })),
]);

const odskokGeo = spoji([
  ...[[0, 0, 2.2], [1.8, 0.7, 1.5], [-1.8, 0.6, 1.5], [1.1, -1.5, 1.4], [-1.2, -1.4, 1.5]].map(([x, z, r]) =>
    kugla(r, '#ffffff', { x, z, sy: 0.16, n: 2 }),
  ),
  valjak(1.5, 1.5, 0.1, '#ff6fae', { y: 0.36, n: 20 }),
  valjak(0.8, 0.8, 0.1, '#ffe14a', { y: 0.42, n: 16 }),
]);

// Svetlosni trag: traka od poslednjih mesta bolida, bleđa prema kraju. Vraća funkciju koja je produži.
function svetlosniTrag(sc, boja) {
  const n = 46;
  const l = [];
  const p = new Float32Array(n * 6);
  const c = new Float32Array(n * 8);
  const ind = [];
  const b = new THREE.Color(boja);
  for (let i = 0; i < n; i++) {
    for (const j of [0, 4]) c.set([b.r, b.g, b.b, 0.42 * (1 - i / (n - 1)) ** 1.5], i * 8 + j);
    if (i) ind.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.BufferAttribute(c, 4));
  g.setIndex(ind);
  const m = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const o = new THREE.Mesh(g, m);
  o.frustumCulled = false;
  sc.add(o);

  let pre = 0;
  return (k, t) => {
    const q = [-0.55, 0.55].flatMap(d => [k.x, k.y, k.z].map((v, i) => v + k.d[i] * d + k.u[i] * 0.09));
    if (!l.length || t - pre > 0.045) {
      l.unshift(q);
      l.length = Math.min(l.length, n);
      pre = t;
    } else l[0] = q;
    for (let i = 0; i < n; i++) p.set(l[Math.min(i, l.length - 1)], i * 6);
    g.attributes.position.needsUpdate = true;
  };
}

const matPredmet = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.35,
  metalness: 0.15,
  flatShading: true,
});

const matZlato = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.25,
  metalness: 0.7,
  emissive: '#7a4a00',
  emissiveIntensity: 0.6,
});

const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _q2 = new THREE.Quaternion();
const GORE = new THREE.Vector3(0, 1, 0);

// Okret tela koje stoji na putu: o je okvir puta, h ugao u odnosu na pravac puta.
const okretNaPutu = (o, h, q) => {
  _x.set(-o.d[0], -o.d[1], -o.d[2]);
  _y.set(...o.u);
  _z.set(...o.t);
  q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  return h ? q.multiply(_q2.setFromAxisAngle(GORE, h)) : q;
};

const okvirBolida = (P, k) => {
  // ostatak posle projekcije ide duž puta, da bolid ne trza na prelazu između uzoraka
  const o = okvir(P, k.prog, k.d, k.leti);
  const i = mod(Math.floor(k.prog), P.N);
  const j = (i + 1) % P.N;
  const t = k.prog - Math.floor(k.prog);
  const h = P.h[i] + ugao(P.h[j] - P.h[i]) * t;
  const sn = Math.sin(h);
  const cs = Math.cos(h);
  const r =
    ((k.x - P.x[i] - (P.x[j] - P.x[i]) * t + cs * k.d) * sn + (k.z - P.z[i] - (P.z[j] - P.z[i]) * t - sn * k.d) * cs) *
    P.rast[i];
  o.x += o.t[0] * r;
  o.y += o.t[1] * r;
  o.z += o.t[2] * r;
  return o;
};

const gde = k => IG.vis[IG.T.kola.indexOf(k)].g.position;

const strelice = platno(64, 128, (x, w, h) => {
  x.fillStyle = '#ff7a00';
  x.fillRect(0, 0, w, h);
  x.strokeStyle = '#fff3c4';
  x.lineWidth = 12;

  for (let i = -1; i < 3; i++) {
    x.beginPath();
    x.moveTo(6, h - i * 64 - 10);
    x.lineTo(w / 2, h - i * 64 - 42);
    x.lineTo(w - 6, h - i * 64 - 10);
    x.stroke();
  }
});

// Duh je u posebnom ključu, da puna memorija nikad ne spreči čuvanje novca i bolida. n: ako staza promeni oblik, stari
// duh ne važi.
const kljucDuha = id => KLJUC + '-duh-' + id;

function ucitajDuha(id, n) {
  try {
    const D = JSON.parse(localStorage.getItem(kljucDuha(id)));
    return D?.n === n && Array.isArray(D.p) ? D : null;
  } catch {
    return null;
  }
}

// Briše napredak i duhove, a vozač i podešavanja ostaju; ostala polja dopuni učitavanje, pa posle ovoga ide reload.
function obrisiNapredak() {
  try {
    localStorage.setItem(KLJUC, JSON.stringify({ vozac: S.vozac, pod: S.pod }));
    for (const d of STAZE) localStorage.removeItem(kljucDuha(d.id));
    return true;
  } catch {
    return false;
  }
}

function pokreniTrku(stazaId, tezina, krugova, proba, slobodno, kup) {
  // proba: bolid iz salona, za jednu trku; kup: šampionat u toku
  if (IG) ocistiTrku();
  const def = STAZE.find(s => s.id === stazaId);
  const P = uzorkuj(def);

  const T = novaTrka({
    staza: def,
    putanja: P,
    krugova,
    tezina,
    slobodno,
    igrac: {
      ime: imeVozaca(),
      protivnici: S.vozac.porodica.filter(Boolean),
      ...(proba
        ? { bolid: proba, izgled: svojIzgled(proba) }
        : { bolid: bolidPo(S.izabran), izgled: izgledSada(), s: snaga(bolidPo(S.izabran), S.nadogradnje[S.izabran]) }),
    },
    seme: kup ? kup.seme : Date.now() % 1e6,
  });

  const sc = new THREE.Scene();
  const st = napraviStazu(def, P);
  sc.add(st.g, cest.o, linije);
  sc.fog = st.magla;
  if (merac.bezSenki) st.sunce.castShadow = false;
  const nebo = odrazNeba(def);
  sc.environment = nebo.texture;

  const vis = T.kola.map(k => {
    const g = napraviBolid(k.izgled, k.bolid, k === T.igrac);
    const o = new THREE.Mesh(
      new THREE.SphereGeometry(3, 20, 14),
      new THREE.MeshBasicMaterial({ color: '#7dffb0', transparent: true, opacity: 0.25, depthWrite: false }),
    );
    o.scale.set(0.6, 0.5, 1);
    o.position.y = 0.5;
    o.visible = false;
    g.add(o);
    sc.add(g);

    return {
      g,
      o,
      q: new THREE.Quaternion(),
      okret: 0,
      vel: 1,
      tocak: 0,
      telo: [0, 0, 0],
      brzT: [0, 0, 0],
      fp: 0,
      hp: k.h,
      ax: 0,
      aw: 0,
      mir: 0,
    };
  });

  const inst = (geo, mat, n) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.frustumCulled = false;
    sc.add(m);
    return m;
  };

  const duhG = slobodno ? napraviDuha(T.igrac.izgled, T.igrac.bolid) : null;
  if (duhG) {
    duhG.visible = false;
    sc.add(duhG);
  }

  IG = {
    duhG,
    duh: ucitajDuha(def.id, P.N),
    snim: { p: [] },
    naj: null,
    kup,
    nebo,
    proba,
    def,
    P,
    T,
    sc,
    st,
    vis,
    kutije: Object.fromEntries(Object.keys(MOCI).map(m => [m, inst(kutijaGeo, kutijaMat[m], T.kutije.length)])),
    nisan: [0, 1, 2].map(() => {
      const s = new THREE.Sprite(nisanMat);
      s.renderOrder = 6;
      s.visible = false;
      sc.add(s);
      return s;
    }),
    dug: 0,
    novcici: inst(novcicGeo, matZlato, T.novcici.length),
    rakete: inst(raketaGeo, matPredmet, 8),
    lopte: inst(loptaGeo(LOPTE[def.id] || LOPTE.plaza), matPredmet, T.prepreke.length),
    grudve: inst(grudvaGeo, matPredmet, 24),
    tragovi: inst(
      new THREE.PlaneGeometry(0.34, 1).rotateX(-PI / 2),
      new THREE.MeshBasicMaterial({
        color: '#08080c',
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
      700,
    ),
    tragN: 0,
    mrlje: inst(
      new THREE.CircleGeometry(1.7, 20).rotateX(-PI / 2),
      new THREE.MeshStandardMaterial({
        color: PRAZNIK ? '#a8e6ff' : '#0c0d10',
        roughness: 0.05,
        metalness: 0.4,
        transparent: true,
        opacity: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
      60,
    ),
    t: 0,
    faza: 'uvod',
    svetala: 0,
    pali: 3.1,
    kh: T.igrac.h,
    nag: 0,
    uz: 0,
    trese: 0,
    guraj: [0, 0], // koliko gas i kočnica pomeraju kameru, i brzina tog pomeranja
    kapije: [],
    svetlaT: def.trag ? T.kola.map(k => svetlosniTrag(st.g, k === T.igrac ? '#2fe0ff' : '#ff8a1f')) : [],
    beleske: def.suvozac ? beleske(P, def) : [],
    beleska: null,
    gasBio: 0,
    pukao: -9,
    kraj: 0,
    smer: 0,
    hudT: 0,
    sp: [0, 0],
    bezNagiba: false,
    br: { zid: 0, start: 0 },
    gasT: -9,
    gasPre: false,
    start: false,
  };

  const pm = new THREE.MeshBasicMaterial({ map: strelice });
  IG.pm = pm;

  for (const c of T.turbo) {
    if (c.A) {
      const m = new THREE.Mesh(kapijaGeo, matSija);
      sc.add(m);
      IG.kapije.push([c, m]);
      continue;
    }
    const o = okvir(P, c.i, c.d, 0.06);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.5).rotateX(-PI / 2).rotateY(PI), pm);
    m.position.set(o.x, o.y, o.z);
    okretNaPutu(o, 0, m.quaternion);
    sc.add(m);
  }

  if (T.odskoci.length) {
    const im = inst(odskokGeo, matUkras, T.odskoci.length);
    st.g.add(im); // briše se sa stazom
    T.odskoci.forEach((c, i) => {
      const o = okvir(P, c.i, c.d, 0.1);
      okretNaPutu(o, 0, _q);
      im.setMatrixAt(i, _m.compose(_p.set(o.x, o.y, o.z), _q, _s.setScalar(1)));
    });
  }

  for (let i = 0; i < 700; i++) IG.tragovi.setMatrixAt(i, _m.makeScale(0, 0, 0));
  $('suvozac').hidden = true;
  scena = sc;
  pauza = false;
  document.body.className = 'uTrci' + (PRAZNIK ? ' praznik' : '') + (slobodno ? ' slobodno' : '');
  $('napusti').textContent = slobodno ? 'Završi vožnju' : 'Napusti trku';
  primeniKomande();
  mapica(P);
  hud(true);

  if (naNagib() && !nagibRadi()) {
    IG.bezNagiba = true;
    primeniKomande();
    poruka(TELEFON ? nagibRazlog || 'Nagib nije uključen, vozi volanom' : '', 6);
  } else if (slobodno)
    poruka(IG.duh ? 'Plavi duh vozi tvoj krug ' + vreme(IG.duh.t) : 'Odvezi krug, pa se trkaj sa svojim duhom', 4);
  else if (!Object.keys(S.rekordi).length)
    poruka(
      naNagib()
        ? 'Naginji telefon da skrećeš, gas je desno'
        : TELEFON
          ? 'Vuci beli krug da skrećeš, gas je desno'
          : 'Skreći strelicama, gas je strelica gore',
      4,
    );
  else if (!S.savrsen) poruka('Pritisni gas tačno na zeleno', 3);

  budi();
  ulaz.nula = 0;
  ostaviTurbo(false);
  Zvuk.muzika(false);
  Zvuk.trka(T);
  kam.clearViewOffset();
  r3.compile(sc, kam);
}

// Uz nagib i automatski gas niko ne dodiruje ekran, pa bi ga telefon ugasio. Sistem budnost ukida kad se igra skloni.
let budan = null;

async function budi() {
  try {
    const b = await navigator.wakeLock?.request('screen');
    if (!b) return;
    if (!(IG || DOD) || pauza) return b.release();
    budan?.release();
    budan = b;
  } catch {}
}

function uspavaj() {
  budan?.release();
  budan = null;
}

function ocistiTrku() {
  uspavaj();
  Zvuk.prekini();

  IG.vis.forEach(v => {
    v.g.remove(v.o);
    v.o.geometry.dispose();
    v.o.material.dispose();
    baciBolid(v.g);
  });

  if (IG.duhG) baciBolid(IG.duhG);
  IG.sc.remove(cest.o, linije);
  baciStazu(IG.st);
  IG.nebo.dispose();
  for (const k of ['novcici', 'rakete', 'grudve', 'mrlje', 'tragovi', 'lopte']) IG[k].dispose();
  for (const o of Object.values(IG.kutije)) o.dispose();
  for (const k of ['mrlje', 'tragovi']) {
    IG[k].geometry.dispose();
    IG[k].material.dispose();
  }
  IG.lopte.geometry.dispose();
  IG.sc.traverse(o => {
    if (o.material === IG.pm) o.geometry.dispose();
  });
  IG.pm.dispose();
  IG = null;
}

function primeniKomande() {
  const b = document.body.classList;
  b.toggle('nagib', naNagib());
  b.toggle('autogas', !!S.pod.autoGas);
}

function promeniKameru() {
  S.pod.kamera = (S.pod.kamera + 1) % 3;
  sacuvaj();
}

function postaviPauzu(p) {
  if (!IG || IG.kraj) return;
  pauza = p;
  $('pauza').hidden = !p;

  if (p) {
    porukaT = 0;
    $('poruka').className = '';
    Zvuk.prekini();
    uspavaj();
  } else {
    ulaz.nula = stegni(ulaz.nagib, -10, 10); // u pauzi se telefon uzme drugačije, pa je ravno ono kako se sada drži
    budi();
    Zvuk.trka(IG.T);
    poslednji = performance.now();
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (IG && !pauza) postaviPauzu(true);
    Zvuk.prekini();
    Zvuk.muzika(false);
  } else if (!IG && !DOD) Zvuk.muzika(true);
});

function obradi(T) {
  const m = T.igrac;
  const blizu = k => Math.hypot(k.x - m.x, k.z - m.z) < 60;

  for (const e of T.dog) {
    const k = e.k;
    const X = gde(k);
    const moj = k === m;
    const br = IG.br;
    const dodaj = (id, n = 1) => (br[id] = (br[id] || 0) + n);
    if (moj && e.v === 'zid') dodaj('zid');
    if (moj && e.v === 'turbo') dodaj('ploca');
    if (e.v === 'pogodak' && !moj && e.ko === m) dodaj('pogodak');

    if (e.v === 'pretekao') {
      dodaj('pretekao', e.n);
      Zvuk.efekat('pretekao');
      $('mesto').className = '';
      void $('mesto').offsetWidth;
      $('mesto').className = 'bolje';
    }

    // munja se vidi i izdaleka
    if (e.v === 'grom')
      for (let j = 0; j < 16; j++)
        cest.dodaj(
          X.x + Math.random() * 1.6 - 0.8,
          X.y + j * 1.5,
          X.z + Math.random() * 1.6 - 0.8,
          0,
          0,
          0,
          0.45,
          620,
          j % 2 ? '#ffffff' : '#c79bff',
        );

    // svoj pogodak se vidi i čuje i kad je daleko
    if (!moj && !blizu(k) && e.v !== 'kraj' && e.ko !== m) continue;
    if (e.v === 'brzina' && moj) {
      Zvuk.efekat('menja', e.gore);
      if (!e.gore && k.gas < 0.5 && k.rpm > 9000) Zvuk.efekat('pucanj');
    }
    if (e.v === 'novcic') {
      Zvuk.efekat('novcic');
      cest.prsni(X.x, X.y + 1, X.z, 5, 4, ['#ffd84a']);
    }

    if (e.v === 'kutija') {
      cest.prsni(X.x, X.y + 1, X.z, 16, 8, SIJALICE);
      if (moj) {
        Zvuk.efekat('kutija');
        poruka(MOCI[e.m].ime + ': ' + MOCI[e.m].opis, 2.6);
      }
    }

    if (e.v === 'moc') {
      Zvuk.efekat({ nitro: 'turbo' }[e.m] || e.m, 0, k);
      if (!moj && e.m === 'grom' && k.prog < m.prog) poruka(k.ime + ' baca grom!');
    }
    if (e.v === 'turbo' && moj) {
      Zvuk.efekat(e.kapija ? 'stit' : 'turbo');
      if (e.kapija) poruka('Kapija ti je napunila turbo!');
    }
    if (e.v === 'odskok') {
      cest.prsni(X.x, X.y, X.z, 12, 6, ['#ffffff', '#ffe9f4']);
      if (moj) Zvuk.efekat('odskok');
    }

    if (e.v === 'pogodak') {
      Zvuk.efekat('pogodak', 0, e.ko === m ? m : k);
      cest.prsni(X.x, X.y + 0.6, X.z, 22, 10, e.jako ? ['#ff9a3a', '#ffd84a', '#777'] : ['#ffffff', '#d8efff']);

      if (moj) {
        IG.trese = 0.6;
        if (!e.jako) {
          $('sneg').className = '';
          void $('sneg').offsetWidth;
          $('sneg').className = 'pada';
        }
        poruka(e.ko && e.ko !== m ? 'Pogađa te ' + e.ko.ime + '!' : 'Proklizavanje!');
      } else if (e.ko === m) poruka('Pogodak: ' + k.ime);
    }

    if (e.v === 'lopta') {
      cest.prsni(X.x, X.y + 1, X.z, 18, 9, LOPTE[T.staza.id]);
      Zvuk.efekat('lopta', 0, k);
      if (moj) IG.trese = 0.35;
    }
    if (e.v === 'grom' && moj) {
      Zvuk.efekat('grom');
      IG.trese = 0.4;
      poruka('Udario te je grom!');
    }
    if (e.v === 'odbijeno') Zvuk.efekat('odbijeno', 0, k);

    if ((e.v === 'zid' || e.v === 'sudar') && (moj || e.o === m)) {
      Zvuk.efekat(e.v, e.j);
      IG.trese = Math.max(IG.trese, Math.min(0.5, e.j * 0.03));
      const s = Math.sign(k.d);

      cest.prsni(
        X.x - Math.cos(k.ht) * s,
        X.y + 0.5,
        X.z + Math.sin(k.ht) * s,
        Math.min(14, 3 + e.j),
        7,
        ['#ffd27a', '#fff1c0', '#ff9a3a'],
        { a: 0.9 },
      );
    }

    if (e.v === 'skok' && moj) Zvuk.efekat('skok', e.veliki);

    if (e.v === 'doskok') {
      cest.prsni(X.x, X.y + 0.2, X.z, 12, 6, ['#ffd27a', '#cfcfcf', '#ff9a3a']);
      if (moj) {
        Zvuk.efekat('doskok', e.j);
        IG.trese = Math.max(IG.trese, Math.min(0.45, e.j * 0.025));
        if (e.m) poruka('Skok od ' + e.m + ' metara!', 2.2);
      }
    }

    if (e.v === 'krug' && moj) {
      if (!IG.naj || e.t < IG.naj.t) IG.naj = { n: T.S.N, t: e.t, p: IG.snim.p };
      IG.snim = { p: [] };
      if (T.slobodno) cuvajDuha(T);
    }

    if (e.v === 'krug' && moj && !k.kraj) {
      Zvuk.efekat('krug');
      const r = S.rekordi[T.staza.id];
      const q = r ? e.t - r : 0;
      if (T.slobodno && !(q >= 0 && r)) {
        S.rekordi[T.staza.id] = e.t;
        sacuvaj();
      }

      poruka(
        (k.krug === T.krugova - 1
          ? 'Poslednji krug! '
          : 'Krug ' + (k.krug + 1) + (T.slobodno ? '. ' : ' od ' + T.krugova + '. ')) +
          vreme(e.t) +
          (r ? ` (${q < 0 ? '-' : '+'}${Math.abs(q).toFixed(2)})` : ''),
        2.6,
      );
    }

    if (e.v === 'kraj' && moj) zavrsi(T);
  }

  T.dog.length = 0;
}

function cuvajDuha(T) {
  // najbolji krug vožnje postaje duh ako je brži od sačuvanog
  if (IG.proba || !IG.naj || (IG.duh && IG.duh.t <= IG.naj.t)) return;
  IG.duh = IG.naj;
  try {
    localStorage.setItem(kljucDuha(T.staza.id), JSON.stringify(IG.duh));
  } catch {}
}

function zavrsi(T) {
  const m = T.igrac;
  const n = nagrada(m.mesto, T.tezina, m.novcici, T.krugova);
  const st = S.rekordi[T.staza.id];
  // bolid iz probne trke dete nema, pa ta trka ne daje rekord, pehar ni bonus za prvu pobedu
  n.rekord = !IG.proba && (!st || m.najbolji < st);
  if (n.rekord) S.rekordi[T.staza.id] = m.najbolji;
  const ph = (S.pehari[T.staza.id] ||= {});
  const br = IG.br;
  const zakljucane = STAZE.filter(d => !otkljucana(d));
  n.prva = !IG.proba && m.mesto === 1 && ph[T.tezina] !== 1 ? n.plasman : 0;
  if (!IG.proba) ph[T.tezina] = Math.min(ph[T.tezina] || 9, m.mesto);

  Object.assign(br, {
    novcici: m.novcici,
    pobeda: +(m.mesto === 1),
    postolje: +(m.mesto <= 3),
    cisto: +!br.zid,
    rekord: +n.rekord,
  });

  n.nove = zakljucane.filter(otkljucana);
  S.novac += n.plasman + n.novcici + n.prva;
  n.izazovi = obradiIzazove(S, br);

  if (IG.kup) {
    IG.red = [...T.kola].sort((a, b) => a.mesto - b.mesto);
    n.kup = upisiKup(
      S,
      T.kola.map(k => k.mesto),
    );
  }

  cuvajDuha(T);
  sacuvaj();
  IG.nagrada = n;
  IG.kraj = 3.2;
  Zvuk.efekat('kraj');
  poruka(m.mesto === 1 ? (imeVozaca() ? imeVozaca() + ' pobeđuje!' : 'Pobeda!') : m.mesto + '. mesto', 3);
}

let porukaT = 0;

function poruka(t, tr = 1.8) {
  if (!t) return;
  $('poruka').textContent = t;
  $('poruka').className = 'vidi';
  porukaT = tr;
}

$('mociPomoc').innerHTML = Object.values(MOCI)
  .map(
    q =>
      `<li><svg viewBox="0 0 24 24" style="background:${q.boja}">${q.crtez}</svg><span>` +
      `<b>${q.ime}</b> ${q.opis}</span></li>`,
  )
  .join('');

function crtajTrku(dt) {
  const { T, vis, P, st } = IG;
  const m = T.igrac;
  IG.t += dt;

  // početak: pet crvenih svetala se pale jedno po jedno, pa se gase
  if (IG.faza === 'uvod') {
    if (IG.t > IG.pali) {
      if (IG.svetala < 5) {
        st.svetla[IG.svetala++].material.color.set('#ff1f1f');
        IG.pali = IG.t + (IG.svetala < 5 ? 0.65 : 0.7 + Math.random() * 0.8);
        Zvuk.efekat('svetlo');
      } else {
        st.svetla.forEach(s => s.material.color.set('#17b85a'));
        T.krece = true;
        T.t = 0;
        IG.zeleno = IG.t;
        T.kola.forEach(k => (k.krugT = 0));
        IG.faza = 'trka';
        Zvuk.efekat('start');
        poruka('Kreni!');
      }
    }

    // dok se pale svetla, kako igrač drži telefon postaje ravno
    ulaz.nula += (stegni(ulaz.nagib, -10, 10) - ulaz.nula) * Math.min(1, dt * 4);
    semafor(IG.svetala, IG.faza === 'trka');
  }

  const tas = ulaz.taster;
  const koc = ulaz.koc || tas.ArrowDown || tas.KeyS ? 1 : 0;

  if (!m.autopilot && !m.kraj) {
    m.zeljeniSt = smerVolana();
    m.koc = koc;
    m.gas = koc ? 0 : ulaz.gas || tas.ArrowUp || tas.KeyW || S.pod.autoGas ? 1 : 0;
    if (ulaz.turboOstaje && m.baterija <= 0.01) ostaviTurbo(false);
    m.turbo = !!(ulaz.turbo || tas.ShiftLeft || tas.ShiftRight);
    if (m.turbo && !koc) m.gas = 1;
    if (T.krece && S.pod.pomoc) pomozi(T, m, dt);
  }

  // pušten gas na visokim obrtajima: izduv pukne i sevne
  if (IG.gasBio && !m.gas && m.rpm > 12000 && T.krece && !m.zrak && IG.t - IG.pukao > 0.5) {
    IG.pukao = IG.t;
    Zvuk.efekat('pucanj');
  }
  IG.gasBio = m.gas;

  // savršen start: gas pritisnut u trenutku kad se upali zeleno
  const pg = !!(ulaz.gas || tas.ArrowUp || tas.KeyW);
  if (pg && !IG.gasPre) IG.gasT = IG.t;
  IG.gasPre = pg;

  if (T.krece && !IG.start && T.t < 0.5 && pg) {
    IG.start = true;
    const q = IG.gasT - IG.zeleno;

    if (q > -0.15 && q < 0.35) {
      m.nitro = 0.7;
      IG.br.start++;
      S.savrsen = 1;
      Zvuk.efekat('turbo');
      poruka('Savršen start!');
    }
  }

  // jednom: da turbo ostaje uključen na kratak dodir ne vidi se ni po čemu drugom
  if (TELEFON && !S.znaTurbo && T.t > 6 && porukaT <= 0 && !m.kraj) {
    S.znaTurbo = 1;
    poruka('Turbo: dodirni ga kratko i ostaje uključen', 4);
  }

  const n = stegni(Math.ceil(dt * 60 - 0.05), 1, 5);
  for (let i = 0; i < n; i++) korakTrke(T, dt / n);
  T.udari = T.dog.filter(e => e.v === 'doskok');
  obradi(T);
  if (!IG) return;
  if (T.krece && !m.kraj) snimiDuha(IG.snim, T.t - m.krugT, m.prog - m.krug * P.N, m.d, m.leti, ugao(m.h - m.ht));

  // providan uz kameru i kad se poklopi sa igračem, da ništa ne zakloni
  if (IG.duhG) {
    const q = IG.duh && T.krece && mestoDuha(IG.duh, T.t - m.krugT);
    const g = IG.duhG;
    g.visible = !!q;

    if (q) {
      const o = okvir(P, ...q);
      g.position.set(o.x, o.y + 0.02, o.z);
      okretNaPutu(o, q[3], g.quaternion);
      matDuh.opacity = stegni(
        Math.min(g.position.distanceTo(kam.position) - 2, g.position.distanceTo(gde(m)) - 1) / 12,
        0,
        0.6,
      );
    }
  }

  T.kola.forEach((k, i) => {
    const v = vis[i];
    const u = v.g.userData;
    const o = okvirBolida(P, k);
    v.g.position.set(o.x, o.y + 0.02, o.z);
    v.okret = k.vrti > 0 ? v.okret + dt * 13 : 0;

    // u vazduhu nos prati let, a ne put ispod
    if (k.leti > 0.05) {
      const c = Math.atan2(k.vv, Math.max(k.f, 15));
      const sn = Math.sin(k.ht);
      const cs = Math.cos(k.ht);
      const a = Math.cos(c);
      const b = Math.sin(c);
      o.t = [sn * a, b, cs * a];
      o.d = [-cs, 0, sn];
      o.u = [-sn * b, a, -cs * b];
      v.mir = 0.3;
    } else v.mir -= dt;

    okretNaPutu(o, k.h - k.ht, _q);
    if (v.mir > 0) v.q.slerp(_q, Math.min(1, dt * 9));
    else v.q.copy(_q);
    v.g.quaternion.copy(v.q);
    if (v.okret) v.g.quaternion.multiply(_q2.setFromAxisAngle(GORE, v.okret));
    // telo na oprugama: pri kočenju nos tone, u krivini se naginje ka spolja, posle skoka propadne
    v.ax += ((k.f - v.fp) / dt - v.ax) * Math.min(1, dt * 12);
    v.aw += ((ugao(k.h - v.hp) / dt) * k.f - v.aw) * Math.min(1, dt * 12);
    v.fp = k.f;
    v.hp = k.h;
    for (const e of T.udari) if (e.k === k) v.brzT[2] -= Math.min(2.2, e.j * 0.13);

    [
      stegni(-v.ax * 0.0022, -0.045, 0.055),
      stegni(v.aw * 0.0018 + k.l * 0.01, -0.09, 0.09),
      (k.van && k.f > 8 ? (Math.random() - 0.5) * 0.16 : 0) + (k.zrak ? 0.07 : 0),
    ].forEach((c, j) => {
      v.brzT[j] += ((c - v.telo[j]) * 150 - v.brzT[j] * 13) * dt;
      v.telo[j] += v.brzT[j] * dt;
    });

    u.kos.rotation.x = v.telo[0];
    u.kos.rotation.z = v.telo[1];
    u.kos.position.y = u.dy + stegni(v.telo[2], -0.12, 0.12);
    u.dno.position.y = 0.03 - k.leti;
    u.dno.visible = !P.vazduh[k.i];
    v.vel += ((k.mali > 0 ? 0.55 : 1) - v.vel) * dt * 8;
    v.g.scale.setScalar(v.vel);
    v.tocak += (k.f * dt) / 0.37;
    u.tockovi.forEach(t => {
      t.v.rotation.x = v.tocak;
      if (t.prednji) t.nosac.rotation.y = -k.st * 0.32;
    });
    u.svetlo.material.color.set(k.koc || (IG.faza === 'uvod' && Math.sin(IG.t * 9) > 0) ? '#ff2020' : '#4a0a0a');
    v.o.visible = k.stit > 0 || k.zvezda > 0;
    if (v.o.visible) v.o.material.color.setHSL(k.zvezda > 0 ? (IG.t * 1.5) % 1 : 0.4, 1, 0.65);
    const X = v.g.position;
    const d = X.distanceToSquared(kam.position);
    if (d > 9000) return;
    const mesto = (x, y, z) => _p.set(x, y, z).applyQuaternion(v.q).add(X);
    const [bx, by, bz] = _z.set(0, 0, k.f).applyQuaternion(v.q).toArray();
    const nit = k.nitro > 0 || k.turboRadi || (k === m && IG.t - IG.pukao < 0.12);
    const polazak = k.gas && k.f > 1 && k.f < 13;

    if (nit && Math.random() < dt * 90)
      for (const p of u.plamen) {
        const { x, y, z } = mesto(...p);
        cest.dodaj(x, y, z, bx * 0.75, by * 0.75 + 0.4, bz * 0.75, 0.22, 330, k.izgled.trag, { rast: -900 });
        cest.dodaj(x, y, z, bx * 0.8, by * 0.8 + 0.2, bz * 0.8, 0.12, 170, '#ffffff');
      }

    if (k.zvezda > 0 && Math.random() < dt * 40) cest.prsni(X.x, X.y + 0.8, X.z, 1, 3, SIJALICE);

    const prasina = (k.van && k.f > 12) || (IG.def.makadam && k.f > 14);

    if ((prasina || k.vrti > 0 || polazak || Math.abs(k.l) > 4.6) && !k.zrak && Math.random() < dt * (prasina && !k.van ? 30 : 60))
      for (const q of [-0.8, 0.8]) {
        const { x, y, z } = mesto(q, 0.2, -1.7);

        cest.dodaj(
          x,
          y,
          z,
          bx * 0.3 + Math.random() * 2 - 1,
          by * 0.3 + 1.6 + Math.random() * 2,
          bz * 0.3 + Math.random() * 2 - 1,
          0.6,
          380,
          k.van || IG.def.makadam ? IG.def.rub : '#d8d8d8',
          { rast: 900, a: 0.26 },
        );
      }

    // tragovi guma pri klizanju, jakom kočenju i polasku
    const guma =
      !k.van && !k.zrak && (k.vrti > 0 || Math.abs(k.l) > 5 || (k.koc && k.f > 34) || polazak);

    if (!guma) v.trag = null;
    else {
      const a = mesto(0, 0.045, -1.6).clone();
      const b = v.trag;
      const r = b ? a.distanceTo(b) : 0;

      if (b && r > 1.8 && r < 7) {
        _z.subVectors(a, b).normalize();
        _x.set(0, 1, 0).applyQuaternion(v.q).cross(_z).normalize();
        _y.crossVectors(_z, _x);
        _q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
        for (const q of [-0.8, 0.8])
          IG.tragovi.setMatrixAt(
            IG.tragN++ % 700,
            _m.compose(_p.addVectors(a, b).multiplyScalar(0.5).addScaledVector(_x, q), _q, _s.set(1, 1, r)),
          );
        IG.tragovi.instanceMatrix.needsUpdate = true;
      }

      if (!b || r > 1.8) v.trag = a;
    }
  });

  const nema = _m.clone().makeScale(0, 0, 0);
  const stavi = (o, i, f, ry, s) => {
    okretNaPutu(f, ry, _q);
    o.setMatrixAt(i, _m.compose(_p.set(f.x, f.y, f.z), _q, _s.setScalar(s)));
  };

  T.kutije.forEach((c, i) => {
    const f = okvir(P, c.i, c.d, 1.45 + Math.sin(IG.t * 2.5 + i) * 0.15);
    for (const m in IG.kutije)
      if (m === c.m && c.van <= 0) stavi(IG.kutije[m], i, f, IG.t * 1.1 + i, 1);
      else IG.kutije[m].setMatrixAt(i, nema);
  });

  // nišan pokazuje koga će moć pogoditi
  {
    const n = m.kraj ? 0 : MOCI[m.moc]?.meta || 0;
    const c = n ? mete(T, m, n) : [];

    IG.nisan.forEach((s, i) => {
      if (!(s.visible = !!c[i])) return;
      const p = gde(c[i]);
      s.position.set(p.x, p.y + 0.7, p.z);
      s.scale.setScalar(Math.max(3.4, p.distanceTo(kam.position) * 0.07) * (1 + 0.1 * Math.sin(IG.t * 9)));
    });
  }

  T.prepreke.forEach((p, i) => {
    const f = okvir(P, p.i, p.d, 1.8);
    okretNaPutu(f, 0, _q);

    IG.lopte.setMatrixAt(
      i,
      _m.compose(
        _p.set(f.x, f.y, f.z),
        _q.multiply(_q2.setFromAxisAngle(_z.set(0, 0, 1), p.d / 1.8)),
        _s.setScalar(p.van > 0 ? 0 : 1),
      ),
    );
  });

  for (const [c, q] of IG.kapije) {
    const f = okvir(P, c.i, c.d, 0);
    q.position.set(f.x, f.y, f.z);
    okretNaPutu(f, 0, q.quaternion);
  }

  IG.svetlaT.forEach((q, i) => q(okvirBolida(P, T.kola[i]), IG.t));

  T.novcici.forEach((c, i) => {
    stavi(IG.novcici, i, okvir(P, c.i, c.d, 0.95), IG.t * 3 + i * 0.4, c.van > 0 ? 0 : 1);
  });

  for (const [o, l] of [
    [IG.rakete, T.hici.filter(h => h.tip === 'raketa')],
    [IG.grudve, T.hici.filter(h => h.tip === 'grudva')],
  ])
    for (let i = 0; i < o.count; i++) {
      const q = l[i];
      if (!q) {
        o.setMatrixAt(i, nema);
        continue;
      }
      const f = okvir(P, q.p, q.d, 0.9);
      stavi(o, i, f, q.s < 0 ? PI : 0, 1.8);

      if (Math.random() < dt * 60)
        cest.dodaj(
          f.x - f.t[0],
          f.y - f.t[1],
          f.z - f.t[2],
          0,
          0.5,
          0,
          0.45,
          260,
          q.tip === 'raketa' ? '#ff9a3a' : '#ffffff',
          { rast: 300, a: 0.7 },
        );
    }

  for (let i = 0; i < 60; i++) {
    const q = T.mrlje[i];
    if (!q) {
      IG.mrlje.setMatrixAt(i, nema);
      continue;
    }
    stavi(IG.mrlje, i, okvir(P, q.p, q.d, 0.07), 0, 1);
  }

  for (const o of [...Object.values(IG.kutije), IG.novcici, IG.rakete, IG.grudve, IG.mrlje, IG.lopte])
    o.instanceMatrix.needsUpdate = true;
  strelice.offset.y = (IG.t * -1.5) % 1;
  // kamera
  const uspravno = kam.aspect < 1;
  const rez = m.kraj ? 3 : S.pod.kamera;
  IG.kh += ugao(m.h - IG.kh) * Math.min(1, dt * (rez === 2 ? 22 : 9));
  IG.trese = Math.max(0, IG.trese - dt);
  const vi = vis[T.kola.indexOf(m)];
  const X = vi.g.position;
  IG.nag += (m.nagib - IG.nag) * Math.min(1, dt * 7);
  const nit = m.nitro > 0 || m.turboRadi;
  // gas gurne kameru unazad, a kočnica je povuče napred; slika podrhtava sa brzinom, pri polasku i na turbu
  const mirna = MIRNO.matches || m.kraj;
  const gur = mirna ? 0 : stegni(vi.ax * 0.055, -1.5, 1.4);
  IG.guraj[1] += ((gur - IG.guraj[0]) * 200 - IG.guraj[1] * 20) * dt;
  IG.guraj[0] += IG.guraj[1] * dt;
  const gu = IG.guraj[0];
  const drhti = mirna || m.zrak ? 0 : (m.f / 70) ** 2 * 0.03 + (nit ? 0.04 : 0) + (m.gas && m.f < 20 ? 0.03 : 0);
  const tr = IG.trese * 0.5 + drhti;
  const sl = () => (Math.random() - 0.5) * tr;
  IG.dug += ((P.vazduh[m.i] ? 1 : 0) - IG.dug) * Math.min(1, dt * 2.5);
  if (st.pad) st.pad.visible = !P.el[m.i]?.tunel; // u velikom skoku kamera se odmakne, a u tunelu ne pada sneg
  let dal = [6.6, 9.5, -0.1, 0][rez] + (uspravno ? 1.6 : 0) + m.f * 0.012 + gu + (rez < 2 ? IG.dug * 4.5 : 0);
  let vis2 = [2.5, 3.9, 0, 0][rez] + (uspravno ? 0.7 : 0) + (rez < 2 ? IG.dug * 1.6 : 0);

  if (IG.faza === 'uvod' && IG.t < 2.8) {
    const q = 1 - (1 - Math.min(1, IG.t / 2.8)) ** 3;
    const a = m.h + 2.4 * (1 - q);
    const r = dal + 3 * (1 - q);
    kam.position.set(X.x - Math.sin(a) * r, X.y + vis2 - 1.3 * (1 - q), X.z - Math.cos(a) * r);
    kam.lookAt(X.x + Math.sin(m.h) * 4 * q, X.y + 0.9, X.z + Math.cos(m.h) * 4 * q);
  } else if (rez === 3) {
    const a = m.h + 2.7 + IG.t * 0.25;
    kam.position.set(X.x - Math.sin(a) * 7.5, X.y + 1.9, X.z - Math.cos(a) * 7.5);
    kam.lookAt(X.x, X.y + 0.7, X.z);
  } else if (rez === 2) {
    kam.up.set(0, 1, 0).applyQuaternion(vi.q);
    kam.position
      .set(sl(), 1.62 + sl(), -0.75 - gu * 0.1)
      .applyQuaternion(vi.q)
      .add(X);
    kam.lookAt(_p.set(0, 0.55, 14).applyQuaternion(vi.q).add(X));
    kam.up.copy(GORE);
  } else {
    const s = Math.sin(IG.kh);
    const c = Math.cos(IG.kh);
    const g = IG.nag * dal;
    const el = P.el[m.i];
    const ky = X.y - m.leti * 0.4;
    kam.position.set(X.x - s * dal, ky + vis2 - g, X.z - c * dal);
    _z.set(X.x + s * 5, ky + 0.95 + IG.nag * 5, X.z + c * 5);
    IG.uz = stegni(IG.uz + (el && ['petlja', 'spirala', 'nagib', 'korito', 'racva'].includes(el.vrsta) ? dt : -dt) * 2.5, 0, 1);

    // u petlji kamera vozi po putu iza bolida
    if (IG.uz) {
      const w = IG.uz * IG.uz * (3 - 2 * IG.uz);
      const o = okvir(P, m.prog - dal / KORAK / P.rast[m.i], m.d * 0.85, vis2);
      const q = okvirBolida(P, m);
      kam.position.lerp(_p.set(o.x, o.y, o.z), w);
      _z.lerp(
        _p.set(q.x + q.t[0] * 5 + q.u[0] * 0.95, q.y + q.t[1] * 5 + q.u[1] * 0.95, q.z + q.t[2] * 5 + q.u[2] * 0.95),
        w,
      );
      kam.up.lerp(_p.set(o.u[0] + q.u[0] * 2, o.u[1] + q.u[1] * 2, o.u[2] + q.u[2] * 2).normalize(), w).normalize();
    }

    kam.position.x += sl();
    kam.position.y += sl();
    kam.position.z += sl();
    kam.lookAt(_z);
    kam.up.copy(GORE);
    kam.rotateZ(-m.st * 0.04);
  }
  if (rez < 3) kam.rotateX(gu * 0.012);

  const cf = 58 + m.f * 0.16 + gu * 3 + (nit ? 9 : 0);
  IG.fov = (IG.fov || cf) + (cf - (IG.fov || cf)) * Math.min(1, dt * 8);
  const vf = uspravno
    ? stegni((2 * Math.atan(Math.tan((IG.fov * 0.42 * PI) / 180) / kam.aspect) * 180) / PI, 60, 88)
    : IG.fov;
  if (Math.abs(kam.fov - vf) > 0.05) {
    kam.fov = vf;
    kam.updateProjectionMatrix();
  }
  st.sunce.target.position.copy(X);
  st.sunce.position.copy(st.sunce.target.position).addScaledVector(st.smer, 80);
  st.osvezi(IG.t, kam, visinaTacke(), m);

  {
    const u = linije.material.uniforms;
    const c = MIRNO.matches || m.kraj ? 0 : stegni((m.f - 58) / 34, 0, 0.55) + (nit ? 0.3 : 0);
    u.j.value += (c * 0.8 - u.j.value) * Math.min(1, dt * 5);
    u.t.value = (u.t.value + (m.f * dt) / 34) % 1;
    linije.visible = u.j.value > 0.01;
  }

  Zvuk.osvezi(T);
  hud();
  const na = Math.abs(ugao(m.ht - m.h)) > 2 && m.f > 3 && !m.kraj && !m.vrti;
  IG.smer = na ? IG.smer + dt : 0;
  if (IG.smer > 1.2) {
    poruka('Pogrešan smer');
    IG.smer = 0;
  }

  if (IG.kraj > 0) {
    if (PRAZNIK && m.mesto <= 3 && Math.random() < dt * 3)
      cest.prsni(
        X.x + (Math.random() - 0.5) * 40,
        X.y + 10 + Math.random() * 10,
        X.z + (Math.random() - 0.5) * 40,
        40,
        14,
        SIJALICE,
        { pad: 6 },
      );

    const pre = IG.kraj;
    IG.kraj -= dt;
    if (IG.kraj <= 0 && pre > 0) {
      IG.kraj = -1;
      rezultati(IG);
      uspavaj(); // ostavljen telefon sme da se ugasi
    }
  }
}

const visinaTacke = () => (innerHeight * odnos) / 700;

// ---------- prikaz tokom trke ----------
let mapaCrtez;

function mapica(P) {
  const c = $('mapa');
  const n = 220;
  const a = Math.min(...P.x);
  const b = Math.max(...P.x);
  const d = Math.min(...P.z);
  const e = Math.max(...P.z);
  const r = (n - 24) / Math.max(b - a, e - d);
  c.width = c.height = n;
  const f = (x, z) => [n / 2 - (x - (a + b) / 2) * r, n / 2 - (z - (d + e) / 2) * r];
  const put = new Path2D();
  P.x.forEach((x, i) => put[i ? 'lineTo' : 'moveTo'](...f(x, P.z[i])));
  put.closePath();
  for (const e of P.elementi)
    if (e.vrsta === 'racva')
      for (const s of [0, 1])
        for (let j = P.prva[e.od]; j < P.prva[e.do]; j += 8)
          put[j === P.prva[e.od] ? 'moveTo' : 'lineTo'](...f(P.st[j].gr[s].x, P.st[j].gr[s].z));
  mapaCrtez = { x: c.getContext('2d'), f, put, n };
}

// Suvozač na šumskom reliju: najavi šta dolazi oko dve sekunde ranije.
function suvozac(T) {
  const m = T.igrac;
  const b = m.kraj ? null : najava(T.S, IG.beleske, m);
  if (b === IG.beleska) return;
  IG.beleska = b;
  const e = $('suvozac');
  e.hidden = !b;
  if (!b) return;
  e.className = 'j' + b.jako;
  e.ariaLabel = b.t;
  const strela = ['M9 21V12L15 4M15 4l-6 1M15 4l1 6', 'M7 21V12h11M18 12l-5-5M18 12l-5 5', 'M7 21V7h9v11M16 18l-5-5M16 18l5-5'];
  const d = { krivina: strela[b.jako], skok: 'M3 18h5l7-9M15 9H9M15 9v6M18 18h4', pazi: 'M12 4l9 16H3zM12 10v5M12 17.500v.1', racva: 'M12 21v-6L6 5M12 15l6-10M5 10l1-5 5 1M19 10l-1-5-5 1' };
  e.innerHTML =
    `<svg viewBox="0 0 24 24" aria-hidden="true"${b.smer < 0 ? ' style="transform:scaleX(-1)"' : ''}>` +
    `<path d="${d[b.znak]}"/></svg>`;
}

function hud(sve) {
  const { T } = IG;
  const m = T.igrac;
  $('kmh').textContent = Math.round(Math.abs(m.f) * 3.6);
  const brz = m.f < -0.5 ? 'R' : T.krece ? m.brz : 'N';
  if ($('stepen').textContent !== '' + brz) $('stepen').textContent = brz;
  $('obrtaji').style.clipPath = `inset(0 ${(100 - stegni((m.rpm - 4000) / 14500, 0, 1) * 100).toFixed(1)}% 0 0)`;
  $('mera').style.transform = `translateX(${(stegni(m.zeljeniSt, -1, 1) * 50).toFixed(1)}%)`;
  $('baterija').style.transform = `translateX(${((m.baterija - 1) * 100).toFixed(1)}%) skewX(-12deg)`;
  if (!sve && IG.t - IG.hudT < 0.1) return;
  IG.hudT = IG.t;
  $('mesto').textContent = m.mesto;
  $('krug').textContent = `Krug ${Math.min(T.krugova, Math.max(1, m.krug + 1))}` + (T.slobodno ? '' : '/' + T.krugova);
  $('vreme').textContent = T.krece ? vreme(m.kraj || T.t - (T.slobodno ? m.krugT : 0)) : '0:00.00';
  $('najbolji').textContent = T.slobodno && S.rekordi[T.staza.id] ? 'Najbolji ' + vreme(S.rekordi[T.staza.id]) : '';
  $('skupljeno').textContent = m.novcici;
  $('turbo').classList.toggle('prazan', m.baterija < 0.05);
  $('koc').classList.toggle(
    'savet',
    T.krece && S.pod.pomoc && !m.kraj && !m.koc && m.f > dozvoljenaBrzina(IG.P, m) + 3,
  );
  if (IG.beleske.length) suvozac(T);
  const raketa = T.hici.some(h => h.cilj === m && h.tip === 'raketa');
  const z = m.kraj ? '' : raketa ? 'Raketa te gađa!' : m.zavetrina && m.baterija < 0.95
        ? (T.staza.trag ? 'Svetlosni trag' : 'Zavetrina') + ' puni turbo'
        : '';
  if ($('znak').textContent !== z) {
    $('znak').textContent = z;
    $('znak').className = raketa ? 'opasno' : '';
  }
  const radi = m.moc ? '' : ['zvezda', 'stit'].find(t => m[t] > 0.1) || '';
  const mp = m.moc || radi;
  const q = MOCI[mp]; // kad nema nove moći, dugme pokazuje koliko još traje stara

  if (IG.moc !== mp + radi) {
    IG.moc = mp + radi;
    $('moc').classList.toggle('ima', !!m.moc);
    $('moc').classList.toggle('radi', !!radi);
    $('mocSlika').innerHTML = q ? q.crtez : '';
    $('mocIme').textContent = q ? q.ime : 'Moć';
    $('moc').style.setProperty('--b', q ? q.boja : '');
    $('moc').setAttribute(
      'aria-label',
      m.moc ? 'Iskoristi: ' + q.ime + ', ' + q.opis : radi ? q.ime + ' radi' : 'Nemaš moć',
    );
  }

  $('mocTraje').style.transform = `scaleX(${radi ? (m[radi] / q.traje).toFixed(3) : 0})`;
  const { x, f, put, n } = mapaCrtez;
  x.clearRect(0, 0, n, n);
  x.lineJoin = 'round';
  x.lineWidth = 13;
  x.strokeStyle = 'rgba(0,0,0,.45)';
  x.stroke(put);
  x.lineWidth = 7;
  x.strokeStyle = '#fff';
  x.stroke(put);

  for (const k of [...T.kola].sort((a, b) => (a === m) - (b === m))) {
    const o = T.S.raz[k.i] ? okvir(T.S, k.prog, k.d) : k;
    const [a, b] = f(o.x, o.z);
    x.beginPath();
    x.arc(a, b, k === m ? 11 : 7, 0, 7);
    x.fillStyle = k === m ? '#e3172f' : '#1d2430';
    x.fill();
    x.lineWidth = 2.5;
    x.strokeStyle = '#fff';
    x.stroke();
  }
}

function semafor(n, kreni) {
  const e = $('semafor');
  e.hidden = false;
  [...e.children].forEach((q, i) => (q.className = kreni ? 'zeleno' : i < n ? 'gori' : ''));
  if (kreni) setTimeout(() => (e.hidden = true), 900);
}

// ---------- garaža u pozadini menija ----------
const GAR = (() => {
  const s = new THREE.Scene();
  const R = slucaj(4);
  s.environment = odrazStudija();
  const sunce = ['#fff0dc', 2.4, [0.5, 0.8, 0.5]];
  const neb = napraviNebo(PRAZNIK ? ['#5e0813', '#a11226', '#e0554a'] : ['#1c2b4a', '#3f6ea8', '#f2b27a'], sunce, {
    zvezde: PRAZNIK ? 1 : 0,
  });
  s.add(neb);
  s.fog = new THREE.Fog(PRAZNIK ? '#c23a3a' : '#e0a878', 26, 80);
  const d = [];
  const q = [];
  const pod = PRAZNIK ? '#ffffff' : '#4a4d58';
  d.push(
    valjak(90, 90, 0.4, PRAZNIK ? '#f3f6fb' : '#5a5e68', { y: -0.42, n: 40 }),
    valjak(4.1, 4.3, 0.24, PRAZNIK ? '#ffffff' : '#e6e8ec', { y: -0.12, n: 48 }),
  );

  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * PI * 2;

    q.push(
      kugla(0.07, PRAZNIK ? SIJALICE[i % 5] : '#ffffff', {
        x: Math.cos(a) * 4.22,
        z: Math.sin(a) * 4.22,
        y: -0.06,
        n: 0,
      }),
    );
  }

  const dodaj = (n, l, o = {}) => {
    const a = [];
    const b = [];
    UKRASI[n](a, b, o.v || 0, { sneg: PRAZNIK });

    for (const [e, m] of [
      [a, matUkras],
      [b, matSija],
    ])
      if (e.length) {
        const im = new THREE.InstancedMesh(spoji(e), m, l.length);
        l.forEach(([x, z, k, h = 0], i) =>
          im.setMatrixAt(i, _m.compose(_p.set(x, -0.25, z), _q.setFromEuler(_e.set(0, h, 0)), _s.setScalar(k))),
        );
        im.frustumCulled = false;
        im.castShadow = false;
        s.add(im);
      }
  };

  const krug = (n, r0, r1, k) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + R() * 0.5) / n) * PI * 2;
      const r = r0 + R() * (r1 - r0);
      return [Math.cos(a) * r, Math.sin(a) * r, k * (0.7 + R() * 0.6), R() * 6];
    });

  for (const v of [0, 1, 2]) dodaj('jelka', krug(17, 14, 48, 0.85), { v });

  if (PRAZNIK) {
    dodaj('sneško', [[-9.6, -7.6, 0.95, 0.9], [10.4, 7.2, 0.9, -2.2]]);
    dodaj('stapic', krug(12, 12, 13.4, 0.5));

    [[8.6, -8.2, 1.7], [10.2, -7, 1.2], [-8.8, 8.6, 1.6], [8, -9.9, 1.1], [-10.4, 7, 1.2], [-7.6, 10.2, 1]].forEach(([x, z, v], i) => {
      const b = [CRVENO, ZELENO, '#1f5fd0', '#ffb400', CRVENO, ZELENO][i];
      const o = { x, y: v / 2 - 0.22, z, ry: i };
      d.push(
        kutija(v, v, v, b, o),
        kutija(v * 1.02, v * 1.02, v * 0.18, '#fff', o),
        kutija(v * 0.18, v * 1.02, v * 1.02, '#fff', o),
      );
    });
  }

  const pm = new THREE.Mesh(spoji(d), new THREE.MeshLambertMaterial({ vertexColors: true }));
  pm.receiveShadow = true;
  s.add(pm, new THREE.Mesh(spoji(q), matSija));
  const su = new THREE.DirectionalLight(sunce[0], 2.3);
  su.position.set(6, 10, 7);
  su.castShadow = true;
  su.shadow.mapSize.set(1024, 1024);
  const c = su.shadow.camera;
  c.left = c.bottom = -5;
  c.right = c.top = 5;
  c.far = 30;
  su.shadow.normalBias = 0.02;
  s.add(su, new THREE.HemisphereLight('#fff4f0', PRAZNIK ? '#d88a8a' : '#8a93a8', 1.5));
  const pad = PRAZNIK ? napraviPadavine('sneg', 700) : null;
  if (pad) s.add(pad);
  return { s, neb, pad, auto: null, ugao: 0.75, vis: 0.2, brz: 0, x: 0, y: 0, cx: 0, cy: 0, dal: 8.2, cd: 8.2, t: 0 };
})();

function prikaziBolid(k, b) {
  if (GAR.auto) baciBolid(GAR.auto);
  GAR.auto = napraviBolid(k, b, true);
  GAR.s.add(GAR.auto);
}

{
  const e = $('platno');
  let p = null;
  e.addEventListener('pointerdown', v => {
    p = [v.clientX, v.clientY];
  });

  addEventListener('pointermove', v => {
    if (!p || IG) return;
    GAR.brz = 0;
    GAR.ugao -= (v.clientX - p[0]) * 0.009;
    GAR.vis = stegni(GAR.vis + (v.clientY - p[1]) * 0.005, 0.02, 1.1);
    GAR.dodir = GAR.t;
    p = [v.clientX, v.clientY];
  });

  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (p = null));
}

function crtajGarazu(dt) {
  GAR.t += dt;
  if (!(GAR.t - (GAR.dodir ?? -9) < 4)) GAR.ugao += dt * 0.22;
  for (const [a, c] of [['x', 'cx'], ['y', 'cy'], ['dal', 'cd']])
    GAR[a] += (GAR[c] - GAR[a]) * Math.min(1, dt * 6);
  const r = GAR.dal;
  kam.position.set(
    Math.sin(GAR.ugao) * Math.cos(GAR.vis) * r,
    0.55 + Math.sin(GAR.vis) * r,
    Math.cos(GAR.ugao) * Math.cos(GAR.vis) * r,
  );
  kam.lookAt(0, 0.5, 0);
  kam.fov = kam.aspect < 1 ? stegni((2 * Math.atan(0.36 / kam.aspect) * 180) / PI, 40, 84) : 40;
  kam.setViewOffset(innerWidth, innerHeight, GAR.x * innerWidth, GAR.y * innerHeight, innerWidth, innerHeight);
  if (GAR.auto) GAR.auto.userData.svetlo.material.color.set(Math.sin(GAR.t * 6) > 0 ? '#ff2020' : '#5a0a0a');
  GAR.neb.position.copy(kam.position);
  GAR.neb.material.uniforms.t.value = GAR.t;

  if (GAR.pad) {
    const u = GAR.pad.material.uniforms;
    u.t.value = GAR.t;
    u.k.value.copy(kam.position);
    u.r.value = visinaTacke();
  }
}

// Kad telefon u pozadini isprazni grafičku memoriju, three.js sam vrati sve osim odraza. Tada je obično pauza, pa treba
// i nacrtati sliku.
$('platno').addEventListener('webglcontextrestored', () => {
  GAR.s.environment = odrazStudija();
  if (IG) {
    IG.nebo = odrazNeba(IG.def);
    IG.sc.environment = IG.nebo.texture;
  }
  r3.render(IG ? IG.sc : GAR.s, kam);
});

function velicina() {
  r3.setPixelRatio(odnos);
  r3.setSize(innerWidth, innerHeight, false);
  kam.aspect = innerWidth / innerHeight;
  kam.updateProjectionMatrix();
}

// promena veličine briše platno, a u pauzi petlja ne crta
addEventListener('resize', () => {
  velicina();
  if (IG && pauza) r3.render(IG.sc, kam);
});

let poslednji = performance.now();
const merac = { n: 0, zbir: 0, pre: 0, odnos: 0, kraj: false };

function petlja(sad) {
  requestAnimationFrame(petlja);
  const pravi = (sad - poslednji) / 1000;
  const dt = Math.min(0.066, Math.max(0.001, pravi));
  poslednji = sad;
  if (IG && pauza) return;
  try {
    kadar(dt);
  } catch (e) {
    console.error(e);
  }

  // Ako telefon ne stiže: manja oštrina, pa bez senki. Ako to ne pomogne, ograničenje je sistemsko (npr. štednja
  // baterije), pa se oštrina vraća.
  if (IG?.T.krece && !merac.kraj && pravi < 0.25) {
    merac.n++;
    merac.zbir += pravi;
    if (merac.n < 90) return;
    const p = merac.zbir / merac.n;
    merac.n = merac.zbir = 0;

    if (merac.pre && p > merac.pre * 0.92) {
      odnos = merac.odnos;
      velicina();
      merac.kraj = true;
    } else if (p > 0.0215) {
      Object.assign(merac, { pre: p, odnos });

      if (odnos > 1) {
        odnos = Math.max(1, odnos - 0.4);
        velicina();
      } else {
        IG.st.sunce.castShadow = false;
        merac.bezSenki = merac.kraj = true;
      }
    } else merac.pre = 0;
  }
}

function kadar(dt) {
  if (porukaT > 0 && (porukaT -= dt) <= 0) $('poruka').className = '';

  if (IG || DOD) {
    IG ? crtajTrku(dt) : crtajDodelu(dt);
    if (!IG && !DOD) return;
    cest.m.uniforms.r.value = visinaTacke();
    cest.korak(dt);
    r3.render(IG ? IG.sc : GAR.s, kam);
  } else {
    crtajGarazu(dt);
    r3.render(GAR.s, kam);
  }
}
