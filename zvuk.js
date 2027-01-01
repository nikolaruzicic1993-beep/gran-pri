// Zvuk: motor, gume, šljunak, udarci i publika su snimci (CC0, vidi IZVORI.txt), a signali i praznična muzika su
// sintetizovani.
const Zvuk = (() => {
  let c;
  let izlaz;
  let muzikaG;
  let motorG;
  let odjek;
  let sumB;
  let spreman = false;
  const motori = [];
  // Snimci pravih trkačkih V8 (CC0, vidi IZVORI.txt). u: učestalost petlje, r: obrtaji u minuti po hercu.
  const SNIMCI = [['motor-visoki-1.wav', 500, 30], ['motor-visoki-2.wav', 530, 30], ['motor-niski.wav', 62, 120]];
  const RUB = 0.01; // RUB: ponovljen zvuk na krajevima fajla, van petlje
  let petlje = null;
  let snimci = null;

  const ucitaj = () =>
    Promise.all(
      SNIMCI.map(async ([ime, u, r]) => {
        const o = await fetch(ime);
        if (!o.ok) throw ime;
        const a = await o.arrayBuffer();
        return { ref: u * r, b: await new Promise((da, ne) => c.decodeAudioData(a, da, ne)) };
      }),
    ).then(
      p => {
        petlje = p;
      },
      e => {
        snimci = null;
        console.warn('Snimak motora nije učitan', e);
      },
    );

  // Ostali snimci: ako neki ne stigne, umesto njega svira sintetizovan zvuk, a sledeća trka ga ponovo traži.
  const DODATNI = ['klizanje', 'kocenje', 'sljunak', 'publika', 'udar-lak', 'udar-jak', 'udar-lom', 'doskok', 'fijuk'];
  const zv = {};

  const ucitajDodatne = () =>
    Promise.all(
      DODATNI.filter(i => !zv[i]).map(async ime => {
        try {
          const o = await fetch(ime + '.wav');
          if (!o.ok) throw ime;
          const a = await o.arrayBuffer();
          zv[ime] = await new Promise((da, ne) => c.decodeAudioData(a, da, ne));
        } catch (e) {
          console.warn('Zvuk nije učitan', ime, e);
        }
      }),
    );

  // posle neuspeha sledeći poziv pokušava ponovo
  const cekajSnimke = async () => {
    if (!petlje) await (snimci = snimci || ucitaj());
    return !!petlje;
  };

  const TON = [
    // [učestalost, pojačanje u dB], bas u dB, visina, hrapavost, jačina
    { f: [], b: 2, v: 1, g: 0, j: 1 },
    {
      f: [[240, 5], [2600, -5]],
      b: 8,
      v: 0.86,
      g: 0,
      j: 0.72,
    },
    {
      f: [[2300, 5], [4200, 5]],
      b: -3,
      v: 1.08,
      g: 0,
      j: 0.75,
    },
    { f: [[900, 4]], b: 4, v: 1, g: 1, j: 0.9 },
  ];

  // Svaki bolid ima svoj motor: [visina, pomak prelaza na visoki snimak u obrtajima, bas u dB, učestalost i dB odjeka
  // izduva, hrapavost, njen red, svetlina, jačina]. Hrapavost je podrhtavanje u ritmu obrtaja, kao kod neujednačenog
  // paljenja; red 1 je dublje brujanje, 2 oštrije.
  const GLAS = {
    vrabac: [1.04, -500, 0, 1700, 4, 0.16, 2, 0.95, 0.84],
    lasta: [1.11, -1500, -3, 2300, 6, 0.05, 1, 1.15, 0.88],
    kobac: [0.93, 1800, 4, 850, 8, 0.32, 1, 0.85, 0.55],
    jastreb: [0.98, 1500, -4, 1000, 11, 0.24, 2, 1, 0.48],
    soko: [1.07, -1000, -4, 2900, 10, 0.08, 1, 1.4, 0.79],
    vihor: [0.97, -800, 3, 650, 10, 0.12, 2, 0.8, 0.45],
    orao: [0.89, 2000, 6, 300, 5, 0.36, 1, 0.8, 0.62],
    grom: [0.84, 2600, 7, 1500, 9, 0.42, 1, 1.1, 0.58],
    feniks: [1.13, -1800, 0, 1900, 8, 0.14, 1, 1.3, 0.72],
    kometa: [1.18, -2400, -4, 3600, 9, 0.04, 2, 1.5, 0.86],
  };

  const kriva = g => {
    const k = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) k[i] = (Math.tanh((i / 512 - 1) * g) / Math.tanh(g)) * 0.35;
    return k;
  };

  function motor(x, cilj) {
    const ulazni = x.createGain();
    // čist i hrapav put, jer kriva sme da se postavi samo jednom, a motor protivnika menja bolid
    const w = x.createWaveShaper();
    const cist = x.createGain();
    const sirov = x.createGain();
    w.curve = kriva(3);
    w.oversample = '2x';
    ulazni.connect(w);
    w.connect(sirov);
    ulazni.connect(cist);
    let k = x.createGain();
    cist.connect(k);
    sirov.connect(k);

    // dva za kupljeni zvuk i jedan za odjek izduva
    const vrhovi = [0, 1, 2].map(() => {
      const q = x.createBiquadFilter();
      q.type = 'peaking';
      q.Q.value = 0.9;
      k.connect(q);
      k = q;
      return q;
    });

    const drhti = x.createOscillator();
    const dubina = x.createGain();
    drhti.connect(dubina);
    dubina.connect(ulazni.gain);
    drhti.start();

    const ls = x.createBiquadFilter();
    ls.type = 'lowshelf';
    ls.frequency.value = 260;
    const lp = x.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.5;
    lp.frequency.value = 3000;
    const g = x.createGain();
    g.gain.value = 0;
    const p = x.createStereoPanner ? x.createStereoPanner() : x.createGain();
    k.connect(ls);
    ls.connect(lp);
    lp.connect(g);
    g.connect(p);
    p.connect(cilj);

    const gl = petlje.map(({ b, ref }) => {
      const s = x.createBufferSource();
      const j = x.createGain();
      s.buffer = b;
      s.loop = true;
      s.loopStart = RUB;
      s.loopEnd = b.duration - RUB;
      j.gain.value = 0;
      s.connect(j);
      j.connect(ulazni);
      s.start(0, RUB + Math.random() * (b.duration - 2 * RUB));
      return { s, j, ref };
    });

    let visina;
    let jacina;
    let G;

    return {
      auto: null,
      // čiji se motor čuje: kupljeni zvuk i glas bolida
      boja(ton, bolid, broj = 0) {
        const T = TON[ton] || TON[0];
        G = GLAS[bolid] || GLAS.vrabac;
        const svoj = 1 + (((broj * 7) % 11) - 5) * 0.008; // protivnici u istim bolidima ne zvuče isto
        visina = T.v * G[0] * svoj;
        jacina = T.j * G[8] * 3;
        cist.gain.value = T.g ? 0 : 1;
        sirov.gain.value = T.g ? 1 : 0;
        [T.f[0], T.f[1], [G[3] * svoj ** 3, G[4]]].forEach(([f, d] = [1000, 0], i) => {
          vrhovi[i].frequency.value = f;
          vrhovi[i].gain.value = d;
        });
        ls.gain.value = Math.min(10, T.b + G[2]);
        dubina.gain.value = G[5];
      },
      postavi(rpm, gas, jac, pan = 0, dop = 1) {
        const t = x.currentTime;
        // niski snimak prelazi u visoki od 7000 do 11000 obrtaja, kod svakog bolida malo drugačije
        const u = (stegni((rpm - 7000 - G[1]) / 4000, 0, 1) * Math.PI) / 2;
        gl.forEach((q, i) => {
          q.s.playbackRate.setTargetAtTime((rpm / q.ref) * dop * visina, t, 0.018);
          q.j.gain.setTargetAtTime(i < 2 ? Math.sin(u) * 0.75 : Math.cos(u), t, 0.03);
        });
        drhti.frequency.setTargetAtTime((rpm / 120) * G[6] * dop, t, 0.018);
        lp.frequency.setTargetAtTime((1300 + rpm * (0.12 + gas * 0.75)) * G[7], t, 0.035);
        g.gain.setTargetAtTime(jac * (0.3 + gas * 0.7) * (0.6 + (rpm / 18000) * 0.4) * jacina, t, 0.03);
        if (p.pan) p.pan.setTargetAtTime(pan, t, 0.05);
      },
      stani() {
        g.gain.setTargetAtTime(0, x.currentTime, 0.05);
        for (const s of [drhti, ...gl.map(q => q.s)]) s.stop(x.currentTime + 0.4);
      },
    };
  }

  function pokreni() {
    // mora iz dodira, zbog iOS-a
    if (c) {
      if (c.state !== 'running') c.resume();
      return;
    }
    const K = window.AudioContext || window.webkitAudioContext;
    if (!K) return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch {}
    c = new K();
    izlaz = c.createDynamicsCompressor();
    izlaz.threshold.value = -14;
    izlaz.ratio.value = 5;
    const m = c.createGain();
    m.gain.value = 0.7;
    izlaz.connect(m);
    m.connect(c.destination);
    motorG = c.createGain();
    motorG.connect(izlaz);

    // odjek u tunelu i pećini: šum koji se gasi za oko sekundu, kao odbijanje od zidova
    {
      const d = c.createConvolver();
      const n = Math.round(c.sampleRate * 1.1);
      const b = c.createBuffer(2, n, c.sampleRate);
      for (const k of [0, 1]) {
        const q = b.getChannelData(k);
        let v = 0;
        for (let i = 0; i < q.length; i++) {
          v += (Math.random() * 2 - 1 - v) * 0.35; // zid upija visoke tonove
          q[i] = v * Math.exp((-5 * i) / n);
        }
      }
      d.buffer = b;
      odjek = c.createGain();
      odjek.gain.value = 0;
      motorG.connect(odjek);
      odjek.connect(d);
      d.connect(izlaz);
    }

    muzikaG = c.createGain();
    muzikaG.connect(izlaz);
    sumB = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = sumB.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    c.resume();
    spreman = true;
    glasnoca();
    cekajSnimke();
    ucitajDodatne();
  }

  const glasnoca = () => {
    if (!spreman) return;
    motorG.gain.value = S.pod.zvuk;
    muzikaG.gain.value = S.pod.muzika * 0.5;
  };

  function ton(f0, f1, tr, vrsta = 'sine', j = 0.3, kad = 0, cilj) {
    if (!spreman || (!S.pod.zvuk && !cilj)) return;
    const t = c.currentTime + kad;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = vrsta;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + tr);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(j * (cilj ? 1 : S.pod.zvuk), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, t + tr);
    o.connect(g);
    g.connect(cilj || ka || izlaz);
    o.start(t);
    o.stop(t + tr + 0.02);
  }

  function sum(tr, f0, f1, j = 0.3, Q = 0.8, tip = 'bandpass', kad = 0) {
    if (!spreman || !S.pod.zvuk) return;
    const t = c.currentTime + kad;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = sumB;
    s.loop = true;
    f.type = tip;
    f.Q.value = Q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + tr);
    g.gain.setValueAtTime(j * S.pod.zvuk, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + tr);
    s.connect(f);
    f.connect(g);
    g.connect(ka || izlaz);
    s.start(t, Math.random());
    s.stop(t + tr);
  }

  function pusti(ime, j, brz = 1, pan = 0) {
    // snimak jednom, svaki put malo drugačije visine da se ne ponavlja isto
    if (!spreman || !S.pod.zvuk || !zv[ime]) return false;
    const s = c.createBufferSource();
    const g = c.createGain();
    const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    s.buffer = zv[ime];
    s.playbackRate.value = brz * (0.88 + Math.random() * 0.24);
    g.gain.value = j * S.pod.zvuk;
    if (p.pan) p.pan.value = pan;
    s.connect(g);
    g.connect(p);
    p.connect(ka || izlaz);
    s.start();
    return true;
  }

  let niz = 0; // novčići skupljeni jedan za drugim zvuče sve više
  let nizT = -9;

  const efekti = {
    svetlo: () => ton(440, 440, 0.18, 'square', 0.12),
    start: () => ton(880, 880, 0.6, 'square', 0.14),
    novcic: () => {
      niz = c.currentTime - nizT < 1.2 ? Math.min(niz + 1, 7) : 0;
      nizT = c.currentTime;
      const v = 2 ** (niz / 12);
      ton(1318 * v, 1318 * v, 0.07, 'triangle', 0.22);
      ton(1976 * v, 1976 * v, 0.22, 'triangle', 0.22, 0.06);
    },
    kutija: () => [523, 659, 784, 1046].forEach((f, i) => ton(f, f, 0.12, 'triangle', 0.18, i * 0.05)),
    pretekao: () => {
      ton(587, 587, 0.08, 'triangle', 0.2);
      ton(880, 880, 0.16, 'triangle', 0.2, 0.07);
    },
    turbo: () => {
      sum(0.8, 500, 5200, 0.35, 1.4);
      ton(120, 520, 0.5, 'sawtooth', 0.08);
    },
    raketa: () => sum(0.9, 2400, 300, 0.5, 0.9),
    grudva: () => sum(0.18, 1400, 500, 0.4),
    mrlja: () => ton(300, 90, 0.3, 'sine', 0.4),
    stit: () => {
      ton(392, 784, 0.4, 'triangle', 0.2);
      ton(588, 1176, 0.4, 'sine', 0.12);
    },
    grom: () => {
      // prasak, pa tutnjava koja se kotrlja
      sum(0.12, 7000, 1500, 0.6, 0.7);
      for (const k of [0.03, 0.3, 0.62])
        sum(0.9, 900 - k * 700, 60, 0.9 - k * 0.8, 0.5, 'lowpass', k + Math.random() * 0.1);
      ton(90, 30, 0.9, 'sawtooth', 0.25);
    },
    zvezda: () => [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => ton(f, f, 0.12, 'square', 0.07, i * 0.08)),
    lopta: () => {
      if (!pusti('udar-lak', 0.6, 0.7)) ton(180, 70, 0.25, 'sine', 0.5);
      ton(260, 520, 0.22, 'triangle', 0.2);
    },
    pogodak: () => {
      sum(0.4, 900, 120, 0.8, 0.6, 'lowpass');
      ton(700, 180, 0.6, 'sawtooth', 0.1);
    },
    odbijeno: () => ton(1200, 1800, 0.2, 'triangle', 0.25),
    sudar: j => {
      if (pusti(j > 9 ? 'udar-jak' : 'udar-lak', stegni(0.22 + j * 0.05, 0, 0.95), j > 9 ? 1 : 1.15)) return;
      sum(0.16, 1600, 260, Math.min(0.8, 0.15 + j * 0.04), 0.7, 'lowpass');
      ton(130, 60, 0.14, 'square', Math.min(0.2, j * 0.02));
    },
    zid: j => {
      sum(0.3, 3200, 900, Math.min(0.35, 0.08 + j * 0.02), 1.2);
      if (j < 12 || !pusti('udar-lom', Math.min(0.9, 0.3 + j * 0.025))) efekti.sudar(j);
    },
    skok: v => {
      sum(v ? 1.8 : 0.7, 300, v ? 2200 : 1500, 0.22, 0.7);
      if (v) pusti('publika', 0.35);
    },
    doskok: j => {
      if (!pusti('doskok', stegni(0.25 + j * 0.045, 0, 1), 0.85)) ton(110, 40, 0.25, 'sine', 0.6);
      pusti('kocenje', 0.1, 1.3);
    },
    krug: () => [659, 784, 1046].forEach((f, i) => ton(f, f, 0.16, 'triangle', 0.2, i * 0.09)),
    kraj: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => ton(f, f, 0.3, 'triangle', 0.22, i * 0.12)),
    pehar: () => {
      efekti.kraj();
      pusti('publika', 0.8);
    },
    kupi: () => {
      efekti.novcic();
      sum(0.12, 5000, 3000, 0.12);
    },
    klik: () => ton(620, 480, 0.05, 'triangle', 0.1),
    odskok: () => {
      ton(180, 620, 0.35, 'sine', 0.4);
      ton(360, 1240, 0.3, 'triangle', 0.14, 0.04);
    },
    rika: () => {
      ton(170, 46, 1.5, 'sawtooth', 0.3);
      ton(118, 38, 1.7, 'square', 0.16, 0.05);
      sum(1.6, 900, 130, 0.7, 0.9, 'lowpass');
    },
    letelica: pan => {
      pusti('fijuk', 0.75, 0.62, pan);
      sum(0.9, 420, 2600, 0.22, 1.1, 'bandpass');
      ton(920, 170, 1, 'sine', 0.09, 0.15);
    },
    korak: () => ton(70, 28, 0.22, 'sine', 0.55),
    pucanj: () => {
      // svaki put drugačiji broj i razmak pucnjeva
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0, k = 0; i < n; i++, k += 0.045 + Math.random() * 0.07) {
        const j = 0.5 + Math.random() * 0.5;
        sum(0.07, 1100 + Math.random() * 1300, 260, 1.5 * j, 0.7, 'bandpass', k);
        ton(170 + Math.random() * 70, 55, 0.08, 'sine', 0.4 * j, k);
      }
    },
    menja: gore => {
      sum(0.06, gore ? 2600 : 1500, 700, 0.6);
      ton(gore ? 190 : 140, 70, 0.07, 'sine', 0.22);
    },
  };

  // Vetar i škripa guma su stalni šum čija se jačina menja
  let vetar;
  let guma;
  let koci;
  let sljunak;
  let publika;
  let mlaz;
  let fijuk = -9;

  const stalni = (f, Q, b) => {
    const s = c.createBufferSource();
    const q = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = b || sumB;
    s.loop = true;
    if (b) {
      s.loopStart = RUB;
      s.loopEnd = b.duration - RUB;
    }
    q.type = b ? 'lowpass' : 'bandpass';
    q.frequency.value = b ? 9000 : f;
    q.Q.value = b ? 0.5 : Q;
    g.gain.value = 0;
    s.connect(q);
    q.connect(g);
    g.connect(motorG);
    s.start();
    return { q, g, s };
  };

  const strana = (m, k, w) => stegni(((m.x - k.x) * Math.cos(m.h) + (k.z - m.z) * Math.sin(m.h)) / w, -0.8, 0.8);

  // Tuđ udarac ili moć: tiše sa daljinom i sa strane na kojoj je bolid k.
  let ja = null;
  let ka = null;

  function izDaljine(k) {
    const g = c.createGain();
    const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    g.gain.value = 1 / (1 + ((k.x - ja.x) ** 2 + (k.z - ja.z) ** 2) / 350);
    if (p.pan) p.pan.value = strana(ja, k, 14);
    g.connect(p);
    p.connect(izlaz);
    return g;
  }

  let redni = 0; // ako trka počne pre nego što se snimci učitaju, motor se uključi čim stignu

  async function trka(T) {
    prekini();
    if (!spreman) return;
    const z = redni;
    ja = T.igrac;
    vetar = stalni(900, 0.5);
    mlaz = stalni(1400, 1.2);
    guma = stalni(1900, 6, zv.klizanje);
    sljunak = stalni(420, 0.7, zv.sljunak);
    koci = zv.kocenje && stalni(0, 0, zv.kocenje);
    publika = zv.publika && stalni(0, 0, zv.publika);
    ucitajDodatne();
    if (!(await cekajSnimke()) || z !== redni) return;
    motori.push(motor(c, motorG), motor(c, motorG), motor(c, motorG));
    motori[0].boja(ja.izgled.zvuk, ja.bolid.id);
  }

  let proba = null; // motor koji se sluša u garaži

  function prekiniProbu() {
    proba?.stani();
    proba = null;
  }

  function prekini() {
    redni++;
    prekiniProbu();
    ja = null;
    odjek?.gain.setTargetAtTime(0, c.currentTime, 0.05);
    motori.splice(0).forEach(m => m.stani());
    for (const v of [vetar, guma, koci, sljunak, publika, mlaz])
      if (v) {
        v.g.gain.setTargetAtTime(0, c.currentTime, 0.05);
        v.s.stop(c.currentTime + 0.4);
      }
    vetar = guma = koci = sljunak = publika = mlaz = null;
    fijuk = -9;
  }

  function osvezi(T) {
    if (!vetar) return;
    const m = T.igrac;
    const t = c.currentTime;
    if (c.state !== 'running') return;

    const nit = m.nitro > 0 || m.turboRadi;

    if (motori.length) {
      // blago treperenje obrtaja, da motor ne zvuči kao jedan ton
      motori[0].postavi(
        (m.zrak ? m.rpm * 1.06 : m.rpm) * (1 + 0.006 * Math.sin(t * 7) + 0.004 * Math.sin(t * 17)),
        m.menja > 0 ? 0.05 : m.zrak ? 0.8 : m.gas * (nit ? 1.25 : 1),
        nit ? 0.56 : 0.5,
      );
      const bl = T.kola
        .filter(k => k !== m)
        .map(k => [Math.hypot(k.x - m.x, k.z - m.z), k])
        .sort((a, b) => a[0] - b[0]);

      // mimoilaženje
      for (const [r, k] of bl) {
        if (r < 7 && !k.pored && Math.abs(m.f - k.f) > 3 && t - fijuk > 0.6) {
          fijuk = t;

          pusti('fijuk', 0.32, 1.1, strana(m, k, 5));
        }

        if (r < 7) k.pored = true;
        else if (r > 11) k.pored = false;
      }

      // dva najbliža; ko je već na redu, ostaje na svom motoru, da zvuk ne skače kad zamene mesta
      const dva = bl.slice(0, 2);
      for (const q of motori.slice(1)) {
        if (!dva.some(([, k]) => k === q.auto)) {
          const novi = dva.find(([, k]) => !motori.some(w => w.auto === k));
          if (!novi) continue;
          q.auto = novi[1];
          q.boja(q.auto.izgled.broj % 4, q.auto.bolid.id, q.auto.izgled.broj);
        }
        const [r, k] = dva.find(([, k]) => k === q.auto);
        const dx = k.x - m.x;
        const dz = k.z - m.z;
        const vr = ((k.vx - m.vx) * dx + (k.vz - m.vz) * dz) / (r + 0.1);

        q.postavi(
          k.rpm,
          k.gas,
          0.34 / (1 + (r * r) / 160),
          strana(m, k, 14),
          stegni(1 - vr / 340, 0.75, 1.3),
        );
      }
    }

    vetar.g.gain.setTargetAtTime(Math.min(0.16, (m.f * m.f) / 60000), t, 0.1);
    vetar.q.frequency.setTargetAtTime(500 + m.f * 14, t, 0.1);
    odjek.gain.setTargetAtTime(T.S.el?.[m.i]?.tunel ? 1.3 : T.staza.plafon ? 0.9 : 0, t, 0.08);
    mlaz.g.gain.setTargetAtTime(nit ? 0.5 : 0, t, nit ? 0.05 : 0.15);
    mlaz.q.frequency.setTargetAtTime(900 + m.f * 22, t, 0.1);
    const tlo = !m.zrak && !m.van;
    const j = (v, x, br = 1) => {
      if (!v) return;
      v.g.gain.setTargetAtTime(x, t, 0.05);
      v.s.playbackRate.setTargetAtTime(br, t, 0.08);
    };
    const ub = m.f / 70;
    const mk = T.staza.makadam ? 0.25 : 1; // na makadamu gume krckaju, a ne cvile
    const sn = (zv.klizanje ? 1.5 : 1) * mk;

    j(
      guma,
      !tlo
        ? 0
        : m.vrti > 0
          ? 0.3 * sn
          : stegni((Math.abs(m.l) - 2.6) * 0.07, 0, 0.22) * sn + (!koci && m.koc > 0.5 && m.f > 25 ? 0.05 : 0),
      zv.klizanje ? 0.8 + ub * 0.35 : 1,
    );

    j(koci, tlo && m.koc > 0.5 && m.f > 14 ? stegni((m.f - 10) / 60, 0.08, 0.34) * mk : 0, 0.75 + ub * 0.4);
    const makadam = T.staza.makadam ? stegni(m.f / 130, 0, 0.45) + Math.min(0.2, Math.abs(m.l) * 0.03) : 0;
    const kamen = m.van ? stegni(m.f / 38, 0, 0.8) : makadam;
    j(sljunak, m.zrak ? 0 : kamen, 0.7 + ub * 0.7);
    const kod = Math.abs(((((m.prog + T.S.N / 2) % T.S.N) + T.S.N) % T.S.N) - T.S.N / 2 + 4) * 4;
    j(publika, 0.5 / (1 + (kod / 55) ** 2) + (T.krece && T.t < 3 ? 0.12 : 0)); // tribine su oko starta
  }

  // Muzika u meniju: narodne praznične melodije bez autorskih prava, a van praznika kratka tema. [polutonovi od C4,
  // trajanje u osminama]
  const PESME = {
    zvoncici:
      '4 2,4 2,4 4,4 2,4 2,4 4,4 2,7 2,0 3,2 1,4 8,5 2,5 2,5 3,5 1,5 2,4 2,4 2,4 1,4 1,4 2,2 2,2 2,4 2,2 4,7 4,4 2,4 2,4 4,4 2,4 2,4 4,4 2,7 2,0 3,2 1,4 8,5 2,5 2,5 3,5 1,5 2,4 2,4 2,4 1,4 1,7 2,7 2,5 2,2 2,0 8',
    ukrasi:
      '7 3,5 1,4 2,2 2,0 2,2 2,4 2,0 2,2 1,4 1,5 1,2 1,4 3,2 1,0 2,-1 2,0 4,7 3,5 1,4 2,2 2,0 2,2 2,4 2,0 2,2 1,4 1,5 1,2 1,4 3,2 1,0 2,-1 2,0 4',
    tema: '0 2,7 2,5 1,4 1,5 2,0 2,7 2,9 4,7 2,5 2,4 1,2 1,4 2,0 2,-3 2,2 4',
  };

  let sat = 0;
  let red = [];
  let sled = 0;

  function muzika(da) {
    if (!da) {
      clearInterval(sat);
      sat = 0;
      return;
    }
    if (sat || !spreman) return;
    red = [];
    sled = c.currentTime + 0.15;
    const lista = PRAZNIK ? ['zvoncici', 'ukrasi'] : ['tema'];
    let br = 0;

    sat = setInterval(() => {
      if (!S.pod.muzika || c.state !== 'running') {
        sled = c.currentTime + 0.1;
        return;
      }

      while (sled < c.currentTime + 0.5) {
        if (!red.length) red = PESME[lista[br++ % lista.length]].split(',').map(n => n.split(' ').map(Number));
        const [n, d] = red.shift();
        const f = 523.25 * 2 ** (n / 12);
        const k = sled - c.currentTime;
        const tr = d * 0.15;
        ton(f, f, Math.max(0.5, tr * 1.6), 'sine', 0.3, k, muzikaG);
        ton(f * 3, f * 3, 0.25, 'sine', 0.07, k, muzikaG);
        ton(f / 2, f / 2, tr + 0.2, 'triangle', 0.14, k, muzikaG);
        if (d >= 2) ton(130.8 * 2 ** ((n > 4 ? 5 : n % 4 === 0 ? 0 : 7) / 12), 130, tr, 'triangle', 0.16, k, muzikaG);
        if (PRAZNIK) for (let i = 0; i < d; i += 2) ton(6400, 6100, 0.06, 'triangle', 0.03, k + i * 0.15, muzikaG);
        sled += tr;
      }
    }, 120);
  }

  return {
    pokreni,
    glasnoca,
    trka,
    prekini,
    osvezi,
    muzika,
    // k: čiji je zvuk, ako nije igračev
    efekat: (n, j, k) => {
      if (!spreman) return;
      ka = k && ja && k !== ja ? izDaljine(k) : null;
      efekti[n]?.(j);
      ka = null;
    },
    async probaMotora(t, bolid) {
      const z = redni;
      if (!spreman || !(await cekajSnimke()) || z !== redni) return;
      prekiniProbu();
      const m = (proba = motor(c, motorG));
      m.boja(t, bolid);
      for (const [k, r, g] of [
        [0, 4500, 0.1], [250, 9000, 1], [700, 15000, 1], [1150, 18200, 1], [1500, 11000, 0], [1900, 6000, 0],
      ])
        setTimeout(() => m === proba && m.postavi(r, g, 0.5), k);
      setTimeout(() => m === proba && prekiniProbu(), 2500);
    },
  };
})();
