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
    // [učestalost, pojačanje u dB], bas u dB, visina, hrapavost
    { f: [], b: 2, v: 1, g: 0 },
    {
      f: [[240, 5], [2600, -5]],
      b: 8,
      v: 0.86,
      g: 0,
    },
    {
      f: [[2300, 5], [4200, 5]],
      b: -3,
      v: 1.08,
      g: 0,
    },
    { f: [[900, 4]], b: 4, v: 1, g: 3 },
  ];

  const kriva = g => {
    const k = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) k[i] = (Math.tanh((i / 512 - 1) * g) / Math.tanh(g)) * 0.35;
    return k;
  };

  function motor(x, cilj, ton) {
    const T = TON[ton] || TON[0];
    const ulazni = x.createGain();
    let k = ulazni;

    if (T.g) {
      const w = x.createWaveShaper();
      w.curve = kriva(T.g);
      w.oversample = '2x';
      k.connect(w);
      k = w;
    }

    for (const [f, g] of T.f) {
      const q = x.createBiquadFilter();
      q.type = 'peaking';
      q.frequency.value = f;
      q.gain.value = g;
      q.Q.value = 0.9;
      k.connect(q);
      k = q;
    }

    const ls = x.createBiquadFilter();
    ls.type = 'lowshelf';
    ls.frequency.value = 260;
    ls.gain.value = T.b;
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

    return {
      postavi(rpm, gas, jac, pan = 0, dop = 1) {
        const t = x.currentTime;
        const u = (stegni((rpm - 7000) / 4000, 0, 1) * Math.PI) / 2; // ispod 7000 niski snimak, iznad 11000 visoki
        gl.forEach((q, i) => {
          q.s.playbackRate.setTargetAtTime((rpm / q.ref) * dop * T.v, t, 0.018);
          q.j.gain.setTargetAtTime(i < 2 ? Math.sin(u) * 0.75 : Math.cos(u), t, 0.03);
        });
        lp.frequency.setTargetAtTime(1300 + rpm * (0.12 + gas * 0.75), t, 0.035);
        g.gain.setTargetAtTime(jac * (0.3 + gas * 0.7) * (0.6 + (rpm / 18000) * 0.4) * 3, t, 0.03);
        if (p.pan) p.pan.setTargetAtTime(pan, t, 0.05);
      },
      stani() {
        g.gain.setTargetAtTime(0, x.currentTime, 0.05);
        gl.forEach(q => q.s.stop(x.currentTime + 0.4));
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
    m.gain.value = 0.8;
    izlaz.connect(m);
    m.connect(c.destination);
    motorG = c.createGain();
    motorG.connect(izlaz);

    // odjek u tunelu
    {
      const d = c.createDelay(0.5);
      const v = c.createGain();
      d.delayTime.value = 0.085;
      v.gain.value = 0.42;
      odjek = c.createGain();
      odjek.gain.value = 0;
      motorG.connect(odjek);
      odjek.connect(d);
      d.connect(v);
      v.connect(d);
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
    g.connect(cilj || izlaz);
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
    f.type = tip;
    f.Q.value = Q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + tr);
    g.gain.setValueAtTime(j * S.pod.zvuk, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + tr);
    s.connect(f);
    f.connect(g);
    g.connect(izlaz);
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
    p.connect(izlaz);
    s.start();
    return true;
  }

  const efekti = {
    svetlo: () => ton(440, 440, 0.18, 'square', 0.12),
    start: () => ton(880, 880, 0.6, 'square', 0.14),
    novcic: () => {
      ton(1318, 1318, 0.07, 'triangle', 0.22);
      ton(1976, 1976, 0.22, 'triangle', 0.22, 0.06);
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
      sum(1.4, 1800, 60, 0.8, 0.5, 'lowpass');
      ton(90, 30, 0.9, 'sawtooth', 0.3);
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
      for (let i = 0; i < 3; i++)
        sum(
          0.05,
          900 + Math.random() * 900,
          220,
          0.35 * Math.random() + 0.12,
          0.8,
          'bandpass',
          i * 0.055 + Math.random() * 0.04,
        );
    },
    menja: () => sum(0.05, 2600, 900, 0.1),
  };

  // Vetar i škripa guma su stalni šum čija se jačina menja
  let vetar;
  let guma;
  let koci;
  let sljunak;
  let publika;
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

  let redni = 0; // ako trka počne pre nego što se snimci učitaju, motor se uključi čim stignu

  async function trka(T) {
    prekini();
    if (!spreman) return;
    const z = redni;
    vetar = stalni(900, 0.5);
    guma = stalni(1900, 6, zv.klizanje);
    sljunak = stalni(420, 0.7, zv.sljunak);
    koci = zv.kocenje && stalni(0, 0, zv.kocenje);
    publika = zv.publika && stalni(0, 0, zv.publika);
    ucitajDodatne();
    if ((await cekajSnimke()) && z === redni)
      motori.push(motor(c, motorG, T.igrac.izgled.zvuk), motor(c, motorG, 0), motor(c, motorG, 3));
  }

  let proba = null; // motor koji se sluša u garaži

  function prekiniProbu() {
    proba?.stani();
    proba = null;
  }

  function prekini() {
    redni++;
    prekiniProbu();
    odjek?.gain.setTargetAtTime(0, c.currentTime, 0.05);
    motori.splice(0).forEach(m => m.stani());
    for (const v of [vetar, guma, koci, sljunak, publika])
      if (v) {
        v.g.gain.setTargetAtTime(0, c.currentTime, 0.05);
        v.s.stop(c.currentTime + 0.4);
      }
    vetar = guma = koci = sljunak = publika = null;
    fijuk = -9;
  }

  function osvezi(T) {
    if (!vetar) return;
    const m = T.igrac;
    const t = c.currentTime;
    if (c.state !== 'running') return;

    if (motori.length) {
      const nit = m.nitro > 0 || m.turboRadi;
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

          pusti(
            'fijuk',
            0.32,
            1.1,
            stegni((-(k.x - m.x) * Math.cos(m.h) + (k.z - m.z) * Math.sin(m.h)) / 5, -0.7, 0.7),
          );
        }

        if (r < 7) k.pored = true;
        else if (r > 11) k.pored = false;
      }

      for (const i of [1, 2]) {
        if (!bl[i - 1]) break;
        const [r, k] = bl[i - 1];
        const dx = k.x - m.x;
        const dz = k.z - m.z;
        const vr = ((k.vx - m.vx) * dx + (k.vz - m.vz) * dz) / (r + 0.1);

        motori[i].postavi(
          k.rpm,
          k.gas,
          0.34 / (1 + (r * r) / 160),
          stegni((-dx * Math.cos(m.h) + dz * Math.sin(m.h)) / 14, -0.8, 0.8),
          stegni(1 - vr / 340, 0.75, 1.3),
        );
      }
    }

    vetar.g.gain.setTargetAtTime(Math.min(0.16, (m.f * m.f) / 60000), t, 0.1);
    vetar.q.frequency.setTargetAtTime(500 + m.f * 14, t, 0.1);
    odjek.gain.setTargetAtTime(T.S.el?.[m.i]?.tunel ? 0.7 : 0, t, 0.08);
    const tlo = !m.zrak && !m.van;
    const j = (v, x, br = 1) => {
      if (!v) return;
      v.g.gain.setTargetAtTime(x, t, 0.05);
      v.s.playbackRate.setTargetAtTime(br, t, 0.08);
    };
    const ub = m.f / 70;
    const sn = zv.klizanje ? 1.5 : 1;

    j(
      guma,
      !tlo
        ? 0
        : m.vrti > 0
          ? 0.3 * sn
          : stegni((Math.abs(m.l) - 2.6) * 0.07, 0, 0.22) * sn + (!koci && m.koc > 0.5 && m.f > 25 ? 0.05 : 0),
      zv.klizanje ? 0.8 + ub * 0.35 : 1,
    );

    j(koci, tlo && m.koc > 0.5 && m.f > 14 ? stegni((m.f - 10) / 60, 0.08, 0.34) : 0, 0.75 + ub * 0.4);
    j(sljunak, m.van && !m.zrak ? stegni(m.f / 38, 0, 0.8) : 0, 0.7 + ub * 0.7);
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
    efekat: (n, j) => {
      if (spreman) efekti[n]?.(j);
    },
    async probaMotora(t) {
      const z = redni;
      if (!spreman || !(await cekajSnimke()) || z !== redni) return;
      prekiniProbu();
      const m = (proba = motor(c, motorG, t));
      for (const [k, r, g] of [
        [0, 4500, 0.1], [250, 9000, 1], [700, 15000, 1], [1150, 18200, 1], [1500, 11000, 0], [1900, 6000, 0],
      ])
        setTimeout(() => m === proba && m.postavi(r, g, 0.5), k);
      setTimeout(() => m === proba && prekiniProbu(), 2500);
    },
  };
})();
