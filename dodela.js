// Dodela pehara: posle šampionata vozač na postolju diže pehar, a bolid stoji ispred. Koristi scenu garaže.
const PEHAR_BOJE = ['', '#ffc02e', '#dfe6ec', '#cf7a3a'];
const KRAJ_DODELE = 8.5;
const DIZE = 2.9; // DIZE: sekunda u kojoj pehar krene uvis
let DOD = null;

function vozacNaPostolju(k) {
  // figura sa istom kacigom i odelom kao u bolidu; ruke se okreću u ramenu
  const g = new THREE.Group();
  const t = [];
  const c = k.boja3;
  const mreza = l => {
    const m = new THREE.Mesh(spoji(l), matObican);
    m.castShadow = true;
    return m;
  };
  for (const s of [-1, 1])
    t.push(
      valjak(0.105, 0.085, 0.78, k.odelo, { x: s * 0.12, y: 0.43, n: 12 }),
      kutija(0.15, 0.1, 0.28, '#101114', { x: s * 0.12, y: 0.05, z: 0.04 }),
    );

  t.push(
    lopta(0.2, k.odelo, { y: 0.84, sx: 1.05, sz: 0.75, sy: 0.8 }),
    valjak(0.235, 0.19, 0.5, k.odelo, { y: 1.1, sz: 0.7, n: 16 }),
    lopta(0.235, k.odelo, { y: 1.34, sy: 0.45, sz: 0.72 }),
    kutija(0.39, 0.05, 0.29, c, { y: 0.88 }),
    kutija(0.07, 0.4, 0.02, c, { y: 1.12, z: 0.162 }),
    valjak(0.08, 0.09, 0.12, '#101114', { y: 1.45 }),
  );

  kacigaDelovi(t, k, 1.6, 0);
  g.add(mreza(t));

  g.userData.ruke = [-1, 1].map(s => {
    const r = mreza([
      lopta(0.095, k.odelo),
      valjak(0.08, 0.062, 0.52, k.odelo, { y: -0.27, n: 12 }),
      lopta(0.075, '#101114', { y: -0.56 }),
    ]);
    r.position.set(s * 0.27, 1.33, 0);
    r.rotation.z = -s * 0.28;
    g.add(r);
    return r;
  });

  return g;
}

function napraviPehar(mesto) {
  const b = PEHAR_BOJE[mesto];
  const p = [
    [0.001, 0.1], [0.05, 0.1], [0.035, 0.16], [0.03, 0.22], [0.09, 0.27], [0.16, 0.36], [0.19, 0.5], [0.2, 0.58],
    [0.18, 0.58], [0.165, 0.5], [0.001, 0.34],
  ].map(q => new THREE.Vector2(...q));
  const d = [deo(new THREE.LatheGeometry(p, 32), b), valjak(0.12, 0.13, 0.1, '#17181c', { y: 0.05, n: 24 })];

  for (const s of [-1, 1])
    d.push(
      deo(new THREE.TorusGeometry(0.1, 0.017, 8, 18, PI * 1.25), b, {
        x: s * 0.19,
        y: 0.43,
        rz: s > 0 ? -PI * 0.62 : PI * 0.37,
      }),
    );

  const m = new THREE.Mesh(
    spoji(d),
    new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.85, roughness: 0.16, side: THREE.DoubleSide }),
  );
  m.castShadow = true;
  return m;
}

function ekranDodele(ime, mesto, kup) {
  // slika deteta stiže tek kad se učita, pa se ekran tada crta ponovo
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 440;
  const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;

  const crtaj = img => {
    x.fillStyle = PRAZNIK ? '#7a0c18' : '#1b2a49';
    x.fillRect(0, 0, 1024, 440);
    x.fillStyle = PRAZNIK ? '#b3142a' : '#24457f';
    x.beginPath();
    for (const [a, b] of [[0, 0], [620, 0], [500, 440], [0, 440]])
      x.lineTo(a, b);
    x.fill();
    const sr = img ? 660 : 512;
    const w = img ? 640 : 940;
    x.textAlign = 'center';
    x.textBaseline = 'middle';

    if (img) {
      x.save();
      x.beginPath();
      x.arc(180, 220, 145, 0, 7);
      x.clip();
      x.drawImage(img, 35, 75, 290, 290);
      x.restore();
      x.lineWidth = 14;
      x.strokeStyle = PEHAR_BOJE[mesto];
      x.beginPath();
      x.arc(180, 220, 145, 0, 7);
      x.stroke();
    }

    const pisi = (tekst, y, v, b) => {
      x.fillStyle = b;
      x.font = `italic 800 ${v}px "Barlow Condensed",sans-serif`;
      x.fillText(tekst, sr, y, w);
    };
    pisi(kup, 84, 64, '#ffffff');
    pisi(ime.toUpperCase(), 218, 150, '#ffffff');
    pisi(mesto === 1 ? 'ŠAMPION' : mesto + '. MESTO', 352, 92, PEHAR_BOJE[mesto]);
    t.needsUpdate = true;
  };

  crtaj();
  if (S.vozac.slika) {
    const i = new Image();
    i.onload = () => crtaj(i);
    i.src = S.vozac.slika;
  }
  return new THREE.MeshBasicMaterial({ map: t });
}

function pokreniDodelu(kola, poredak, kup, posle) {
  // kola: učesnici sa imenom i izgledom, poredak: njihovi redni brojevi od prvog do poslednjeg
  zatvoriDodelu();
  const g = new THREE.Group();
  const mesto = poredak.indexOf(IGRAC) + 1;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const d = [];
  const X = [0, -1.5, 1.5];
  const V = [1.15, 0.85, 0.6];

  const mesta = poredak.slice(0, 3).map((i, n) => {
    d.push(
      kutija(1.46, V[n], 1.3, PRAZNIK ? '#f7f8fb' : '#e6e8ec', { x: X[n], y: V[n] / 2 }),
      kutija(1.5, 0.07, 1.34, PEHAR_BOJE[n + 1], { x: X[n], y: V[n] }),
    );
    const f = vozacNaPostolju(kola[i].izgled);
    f.position.set(X[n], V[n] + 0.035, 0);
    g.add(f);

    const br = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshBasicMaterial({
        transparent: true,
        map: platno(128, 128, (x, w) => {
          x.fillStyle = '#1b1416';
          x.font = 'italic 800 120px "Barlow Condensed",sans-serif';
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(n + 1, w / 2, w * 0.54);
        }),
      }),
    );

    br.position.set(X[n], V[n] - 0.33, 0.66);
    g.add(br);
    return f;
  });

  d.push(
    kutija(6.3, 2.8, 0.12, '#17181c', { y: 4.75, z: -1.5 }),
    valjak(0.07, 0.07, 3.8, '#17181c', { x: -2.6, y: 1.7, z: -1.5 }),
    valjak(0.07, 0.07, 3.8, '#17181c', { x: 2.6, y: 1.7, z: -1.5 }),
  );
  const postolje = new THREE.Mesh(spoji(d), mat);
  postolje.receiveShadow = postolje.castShadow = true;
  g.add(postolje);
  const ekran = new THREE.Mesh(new THREE.PlaneGeometry(6.05, 2.6), ekranDodele(kola[IGRAC].ime, mesto, kup));
  ekran.position.set(0, 4.75, -1.43);
  g.add(ekran);
  const pehar = napraviPehar(mesto);
  pehar.scale.setScalar(1.15);
  mesta[mesto - 1].add(pehar);
  g.position.z = -1.9;
  GAR.s.add(g, cest.o);
  prikaziBolid({ ...kola[IGRAC].izgled, prazan: 1 }, bolidPo(S.izabran));
  GAR.auto.position.set(0, 0, 1.6);
  GAR.auto.rotation.y = PI / 2;
  DOD = { g, mesta, mesto, pehar, posle, t: 0, dignut: false };
  document.body.classList.add('dodela');
  kam.clearViewOffset();
  Zvuk.muzika(false);
  budi();
}

function zatvoriDodelu() {
  if (!DOD) return;
  const { g } = DOD;
  DOD = null;
  GAR.s.remove(cest.o);
  baciBolid(g);
  uspavaj();
  osveziBolid();
  document.body.classList.remove('dodela');
  velicina();
}

function crtajDodelu(dt) {
  const D = DOD;
  D.t += dt;
  const t = D.t;
  const m = q => {
    q = stegni(q, 0, 1);
    return q * q * (3 - 2 * q);
  };
  const dize = m((t - DIZE) / 0.75);
  const ja = D.mesta[D.mesto - 1];
  const jx = ja.position.x;
  const jy = ja.position.y;
  // pehar je u šakama, pa prati ruke: od grudi do iznad glave, a na kraju se njiše
  const a = 1.05 + dize * 1.95 + (dize === 1 ? Math.sin(t * 5) * 0.06 : 0);
  for (const r of ja.userData.ruke) r.rotation.x = -a;
  D.pehar.position.set(0, 1.33 - 0.55 * Math.cos(a) + 0.02, 0.55 * Math.sin(a));
  ja.rotation.z = dize * Math.sin(t * 2.5) * 0.035;

  // ostali tapšu
  D.mesta.forEach((f, n) => {
    if (f === ja) return;
    const [l, d] = f.userData.ruke;
    const p = Math.abs(Math.sin(t * 9 + n));
    for (const r of [l, d]) r.rotation.x = -1.35;
    l.rotation.z = 0.2 + p * 0.28;
    d.rotation.z = -0.2 - p * 0.28;
  });

  if (!D.dignut && t > DIZE + 0.35) {
    D.dignut = true;
    Zvuk.efekat('pehar');
    poruka(['', 'Šampionski pehar je tvoj!', 'Srebrni pehar je tvoj!', 'Bronzani pehar je tvoj!'][D.mesto], 2.6);
    D.konfete = 0;
  }

  if (D.dignut && !MIRNO.matches && (D.konfete -= dt) <= 0) {
    D.konfete = 0.32;
    const x = (Math.random() - 0.5) * 7;
    cest.prsni(x, 4.6 + Math.random() * 1.6, -2.6 + Math.random() * 2, 34, 5, [...SIJALICE, PEHAR_BOJE[D.mesto]], {
      pad: 3.2,
    });
  }

  // kamera: nisko pored bolida, pa uz postolje do pehara, a na kraju se odmakne da se vidi i ekran
  const uz = m((t - 0.3) / 2.3);
  const od = m((t - 4.6) / 2.6);
  const s = MIRNO.matches ? 1 : od;
  const u = MIRNO.matches ? 1 : uz;
  const usp = kam.aspect < 1 ? 1.75 : 1;
  const P = [
    [-5.2, 0.7, 5.6],
    [jx + 0.5, jy + 1.35, 1.75],
    [0.9, 2.2, 7 * usp],
  ];
  const G = [
    [0, 0.7, 0.6],
    [jx, jy + 1.5, -1.9],
    [0, 3.05, -1.9],
  ];
  const izm = Q =>
    Q[0].map((q, i) => {
      const v = q + (Q[1][i] - q) * u;
      return v + (Q[2][i] - v) * s;
    });
  kam.position.set(...izm(P));
  kam.up.copy(GORE);
  kam.lookAt(...izm(G));
  if (kam.fov !== 46) {
    kam.fov = 46;
    kam.updateProjectionMatrix();
  }
  GAR.t += dt;
  GAR.neb.position.copy(kam.position);

  if (GAR.pad) {
    const q = GAR.pad.material.uniforms;
    q.t.value = GAR.t;
    q.k.value.copy(kam.position);
    q.r.value = visinaTacke();
  }

  if (t > KRAJ_DODELE) krajDodele();
}

function krajDodele() {
  const f = DOD?.posle;
  zatvoriDodelu();
  f?.();
}

// ko ne želi da gleda, dodirne ekran
document.addEventListener('pointerdown', () => {
  if (DOD?.t > 1) krajDodele();
});
