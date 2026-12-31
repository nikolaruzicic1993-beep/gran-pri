// Crtanje staze: put, teren, nebo, ukrasi. Zimom se na sve dodaju praznični ukrasi.
const SIJALICE = ['#ff4b4b', '#ffd84a', '#4be07a', '#59b8ff', '#ff7ae0'];

const jelkica = (d, h, r, b, sneg) => {
  d.push(valjak(0.22, 0.3, h * 0.25, '#6b4a35', { y: h * 0.1, n: 6 }));
  [[1, 0.2], [0.76, 0.46], [0.5, 0.7]].forEach(([k, y]) => {
    d.push(kupa(r * k, h * 0.42, b, { y: h * (y + 0.17), n: 7 }));
    if (sneg) d.push(kupa(r * k * 0.6, h * 0.26, '#f7fbff', { y: h * (y + 0.262), n: 7 }));
  });
};

const lampe = (s, n, r0, r1, y0, y1, v = 0.16) => {
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const a = i * 2.4;

    s.push(
      kugla(v, SIJALICE[i % 5], {
        x: Math.cos(a) * (r0 + (r1 - r0) * t),
        z: Math.sin(a) * (r0 + (r1 - r0) * t),
        y: y0 + (y1 - y0) * t,
        n: 0,
      }),
    );
  }
};

const kapa = (d, r, y, x = 0, z = 0) =>
  d.push(
    kupa(r, r * 2, CRVENO, { x, y: y + r * 0.9, z, n: 9 }),
    valjak(r * 1.15, r * 1.15, r * 0.45, '#fff', { x, y, z, n: 9 }),
    kugla(r * 0.3, '#fff', { x, y: y + r * 2, z, n: 0 }),
  );

const prozori = (s, w, h, dub, redova, kol, b, R) => {
  for (let i = 0; i < redova; i++)
    for (let j = 0; j < kol; j++)
      for (const l of [0, 1, 2, 3])
        if (R() < 0.62) {
          const p = ((j + 0.5) / kol - 0.5) * 0.84;
          const y = (h * (i + 0.7)) / (redova + 0.4);
          const W = l % 2 ? dub : w;
          const D = l % 2 ? w : dub;

          s.push(
            deo(new THREE.PlaneGeometry((W / kol) * 0.5, (h / redova) * 0.45), b[Math.floor(R() * b.length)], {
              x: l % 2 ? (l === 1 ? D / 2 + 0.04 : -D / 2 - 0.04) : p * W,
              z: l % 2 ? p * W : l === 0 ? D / 2 + 0.04 : -D / 2 - 0.04,
              y,
              ry: (l * PI) / 2,
            }),
          );
        }
};

// Svaki ukras puni d (osenčeni delovi) i s (svetleći); prednja strana gleda ka putu (+z). v je varijanta.
const UKRASI = {
  jelka: (d, s, v, o) => {
    const h = 7 + v * 2.5;
    jelkica(d, h, 2.3 + v * 0.5, o.boja || ['#1f6b45', '#17573a', '#2b7d52'][v], PRAZNIK || !o.boja);
    if (PRAZNIK && v !== 1) {
      lampe(s, 16, 2.1 + v * 0.4, 0.5, h * 0.2, h * 0.92);
      s.push(deo(new THREE.OctahedronGeometry(0.5), '#ffe27a', { y: h * 1.1 }));
    }
  },
  kuca: (d, s, v) => {
    const b = ['#c9503f', '#e0b25a', '#5f87a8', '#d98b6a'][v % 4];
    const h = 8 + (v % 3) * 3;
    const R = slucaj(v + 5);
    const kr = PRAZNIK ? '#f4f8ff' : '#7a3b30';

    d.push(
      kutija(12, h, 9, b, { y: h / 2 }),
      deo(new THREE.CylinderGeometry(0.01, 6.6, 5, 4), kr, { y: h + 2.4, ry: PI / 4, sx: 1.25, sz: 0.95 }),
      kutija(1.2, 3, 1.2, '#7a4a3a', { x: 3, y: h + 3, z: -1 }),
      kutija(2, 3.2, 0.3, '#4a2f25', { y: 1.6, z: 4.6 }),
    );

    prozori(s, 12, h, 9, Math.round(h / 3), 4, ['#ffd98a', '#ffefc0'], R);

    if (PRAZNIK) {
      d.push(kutija(12.6, 0.4, 9.6, '#fff', { y: h + 0.1 }));

      for (let i = 0; i < 14; i++)
        s.push(
          kugla(0.2, SIJALICE[i % 5], {
            x: -6 + i * 0.92,
            y: h - 0.3 - Math.abs(Math.sin(i * 0.9)) * 0.5,
            z: 4.8,
            n: 0,
          }),
        );

      d.push(obruc(0.8, 0.22, ZELENO, { y: 4.3, z: 4.7, m: 10 }));
    }
  },
  brvnara: (d, s, v) => {
    d.push(
      kutija(9, 4.5, 7, '#7a4c2e', { y: 2.2 }),
      deo(new THREE.CylinderGeometry(0.01, 6.2, 4.2, 4), '#f7fbff', { y: 6.4, ry: PI / 4, sx: 1.15 }),
      kutija(1.8, 3, 0.3, '#3d2518', { y: 1.5, z: 3.55 }),
    );
    prozori(s, 9, 4.5, 7, 1, 3, ['#ffd27a'], slucaj(v));
    if (PRAZNIK)
      for (let i = 0; i < 11; i++) s.push(kugla(0.2, SIJALICE[i % 5], { x: -4.5 + i * 0.9, y: 4.4, z: 3.8, n: 0 }));
  },
  fenjer: (d, s) => {
    d.push(valjak(0.12, 0.2, 6, '#23262c', { y: 3, n: 6 }), kutija(0.7, 0.12, 0.7, '#23262c', { y: 6.9 }));
    s.push(kutija(0.5, 0.75, 0.5, '#ffe0a0', { y: 6.4 }));
    if (PRAZNIK) {
      d.push(obruc(0.5, 0.15, ZELENO, { y: 4.7, z: 0.2, m: 9 }), kutija(0.5, 0.2, 0.15, CRVENO, { y: 4.2, z: 0.3 }));
    }
  },
  ledara: (d, s, v) => {
    UKRASI.sneško(d, s, v);
  },
  sneško: d => {
    d.push(
      kugla(1.1, '#fff', { y: 0.9, n: 2 }),
      kugla(0.8, '#fff', { y: 2.3, n: 2 }),
      kugla(0.55, '#fff', { y: 3.4, n: 2 }),
      kupa(0.12, 0.7, '#ff7a00', { y: 3.4, z: 0.8, rx: PI / 2, n: 6 }),
      valjak(0.4, 0.4, 0.6, CRNO, { y: 4.1 }),
      valjak(0.65, 0.65, 0.1, CRNO, { y: 3.85 }),
      obruc(0.55, 0.13, CRVENO, { y: 2.95, rx: PI / 2, m: 10 }),
      cev([0.7, 2.4, 0], [1.7, 3.1, 0], 0.06, '#5a3a22'),
      cev([-0.7, 2.4, 0], [-1.7, 3.1, 0], 0.06, '#5a3a22'),
    );

    for (const x of [-0.2, 0.2]) d.push(kugla(0.08, CRNO, { x, y: 3.55, z: 0.5, n: 0 }));
  },
  stena: (d, s, v, o) => {
    const b = o.boja || '#8a93a3';
    d.push(deo(new THREE.DodecahedronGeometry(1.8 + v * 0.8), b, { y: 0.7, sy: 0.8, ry: v, rx: v }));
    if (o.sneg) d.push(deo(new THREE.DodecahedronGeometry(1.2 + v * 0.5), '#fff', { y: 1.5 + v * 0.4, sy: 0.5 }));
  },
  kaktus: (d, s, v) => {
    const b = '#3f8a4f';
    const h = 4 + v;
    d.push(valjak(0.5, 0.55, h, b, { y: h / 2, n: 8 }), kugla(0.5, b, { y: h }));

    for (const [q, y] of [[1, 0.45], [-1, 0.6]])
      d.push(
        valjak(0.3, 0.3, 1.4, b, { x: q * 0.9, y: h * y, rz: PI / 2, n: 7 }),
        valjak(0.28, 0.3, 1.7, b, { x: q * 1.5, y: h * y + 0.8, n: 7 }),
        kugla(0.28, b, { x: q * 1.5, y: h * y + 1.65 }),
      );

    if (PRAZNIK) {
      if (v !== 1) kapa(d, 0.55, h + 0.3);
      lampe(s, 12, 0.62, 0.62, 0.6, h, 0.13);
    } else d.push(kugla(0.25, '#ff6fa3', { y: h + 0.5, n: 0 }));
  },
  palma: (d, s, v) => {
    const h = 7 + v * 1.5;
    const k = 1 + v * 0.5;
    let px = 0;

    for (let i = 0; i < 6; i++) {
      const x = k * (i / 5) ** 2;

      d.push(
        valjak(0.24, 0.32, h / 6 + 0.1, i % 2 ? '#9a6b42' : '#8a5d38', {
          x: (x + px) / 2,
          y: (h * (i + 0.5)) / 6,
          n: 6,
          rz: (-0.12 * i) / 3,
        }),
      );

      px = x;
    }

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;

      for (const [r, y, w, n] of [[1.1, 0.35, 1, -0.15], [2.6, -0.1, 0.8, 0.45], [3.7, -0.95, 0.5, 0.9]])
        d.push(
          deo(new THREE.BoxGeometry(1.6, 0.08, w), i % 2 ? '#2f9a57' : '#3fb268', {
            x: px + Math.cos(a) * r,
            z: Math.sin(a) * r,
            y: h + y,
            ry: -a,
            rz: -n * 0.8,
          }),
        );
    }

    d.push(
      kugla(0.3, '#6b4022', { x: px + 0.3, y: h - 0.2, z: 0.3 }),
      kugla(0.3, '#6b4022', { x: px - 0.3, y: h - 0.2 }),
    );

    if (PRAZNIK)
      for (let i = 0; i < 16; i++) {
        const t = i / 16;

        s.push(
          kugla(0.15, SIJALICE[i % 5], {
            x: k * t * t + Math.cos(i * 2.2) * 0.4,
            z: Math.sin(i * 2.2) * 0.4,
            y: t * h,
            n: 0,
          }),
        );
      }
  },
  mesa: (d, s, v) => {
    let y = 0;
    [[26, 14, '#b5633a'], [22, 10, '#cf7d4a'], [19, 7, '#b5633a'], [15, 5, '#e09a62']].forEach(([r, h, b]) => {
      d.push(valjak(r * (0.8 + v * 0.15) * 0.9, r * (0.8 + v * 0.15), h, b, { y: y + h / 2 - 2, n: 9 }));
      y += h;
    });
  },
  piramida: (d, s, v) => {
    const h = 34 + v * 12;
    d.push(
      deo(new THREE.ConeGeometry(h * 0.85, h, 4), '#e2b065', { y: h / 2 - 2, ry: PI / 4 }),
      deo(new THREE.ConeGeometry(h * 0.16, h * 0.19, 4), ZLATO, { y: h * 0.92 - 2, ry: PI / 4 }),
    );

    if (PRAZNIK) {
      s.push(deo(new THREE.OctahedronGeometry(2.4), '#ffe27a', { y: h + 1 }));

      for (let i = 0; i < 40; i++) {
        const t = i / 40;
        const k = ((i % 4) * PI) / 2 + PI / 4;

        s.push(
          kugla(0.7, SIJALICE[i % 5], {
            x: Math.cos(k + PI / 4) * h * 0.85 * (1 - t) * 1.0,
            z: Math.sin(k + PI / 4) * h * 0.85 * (1 - t),
            y: h * t - 1,
            n: 0,
          }),
        );
      }
    }
  },
  suncobran: (d, s, v) => {
    d.push(valjak(0.07, 0.07, 3, '#fff', { y: 1.5, n: 5 }));

    for (let i = 0; i < 8; i++)
      d.push(
        deo(
          new THREE.ConeGeometry(2, 0.9, 2, 1, true, (i * PI) / 4, PI / 4),
          i % 2 ? '#fff' : [CRVENO, '#1f7fd0', '#ffb400'][v],
          { y: 3 },
        ),
      );

    d.push(kutija(0.9, 0.25, 2.2, '#fff', { x: 1.8, y: 0.4 }));
    if (PRAZNIK && v === 0)
      d.push(
        kutija(0.9, 0.9, 0.9, ZELENO, { x: -1.6, y: 0.45 }),
        kutija(0.94, 0.94, 0.2, CRVENO, { x: -1.6, y: 0.45 }),
      );
  },
  koliba: (d, s, v) => {
    d.push(
      kutija(6, 3.4, 5, '#c79a5e', { y: 2.4 }),
      kupa(5.6, 3.2, '#b0803f', { y: 5.5, n: 8 }),
      kutija(6.6, 0.5, 5.6, '#7a5636', { y: 0.5 }),
    );
    s.push(kutija(2.4, 1.4, 0.1, '#ffd98a', { y: 2.7, z: 2.55 }));
    if (PRAZNIK) lampe(s, 18, 5.1, 5.1, 4.1, 4.1, 0.2);
  },
  asteroid: (d, s, v) => {
    const g = new THREE.IcosahedronGeometry(2.5 + v * 2, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const f = 0.8 + 0.35 * Math.abs(Math.sin(p.getX(i) * 2.1 + p.getY(i) * 1.7 + p.getZ(i) * 2.9));
      p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f);
    }
    g.computeVertexNormals();
    d.push(deo(g, ['#6d638f', '#857aa6', '#574e78'][v]));
    if (PRAZNIK && v === 0) {
      kapa(d, 1.2, 2.4);
    }
  },
  kristal: (d, s, v, o) => {
    const b = ['#59e0ff', '#b58cff', '#ff7ae0'][v];
    for (const [x, h, r] of [[0, 4, 0], [0.8, 2.6, 0.5], [-0.8, 2.2, -0.5]])
      s.push(deo(new THREE.OctahedronGeometry(0.7), b, { x, y: h / 2, sy: h / 1.4, rz: -r }));
    if (o.veci) for (const q of s) q.g.scale(o.veci, o.veci, o.veci);
  },
  satelit: (d, s) => {
    d.push(
      kutija(1.6, 1.6, 2.4, '#d8dde8', {}),
      kutija(7, 0.1, 1.8, '#2b4fb0', { x: 5 }),
      kutija(7, 0.1, 1.8, '#2b4fb0', { x: -5 }),
      kupa(1.1, 0.8, '#f0f3f8', { z: 1.8, rx: -PI / 2 }),
    );

    s.push(kugla(0.3, '#ff4b4b', { y: 1.1 }));
    if (PRAZNIK)
      for (let i = 0; i < 15; i++) s.push(kugla(0.18, SIJALICE[i % 5], { x: -8.4 + i * 1.2, y: 0.1, z: 0.95, n: 0 }));
  },
  usijana: (d, s, v) => {
    d.push(deo(new THREE.DodecahedronGeometry(1.9 + v * 0.5), '#2b2023', { y: 0.6 }));
    s.push(deo(new THREE.DodecahedronGeometry(1.75 + v * 0.5), '#ff6a22', { y: 0.75, ry: 0.5, rx: 0.4 }));
  },
  suvo: (d, s, v) => {
    const b = '#241a1c';

    d.push(
      cev([0, 0, 0], [0.3, 3.4, 0], 0.22, b),
      cev([0.3, 3.2, 0], [1.6, 5.2, 0.4], 0.13, b),
      cev([0.25, 2.8, 0], [-1.2, 4.9, -0.3], 0.13, b),
      cev([0.9, 4.1, 0.2], [0.7, 5.6, 0.6], 0.09, b),
    );

    if (PRAZNIK)
      [[1.6, 5.1], [-1.2, 4.8], [0.7, 5.5], [0.3, 3.3], [-0.5, 3.8]].forEach(([x, y], i) => s.push(kugla(0.24, SIJALICE[i], { x, y: y - 0.3, n: 0 })));
  },
  soliter: (d, s, v) => {
    const h = 26 + ((v * 17) % 45);
    const w = 13 + (v % 3) * 2;
    const R = slucaj(v + 40);
    const n = ['#59e0ff', '#ff4fc8', '#ffd84a', '#8f7bff'][v % 4];
    d.push(
      kutija(w, h, 13, ['#1d2142', '#241c44', '#17243f'][v % 3], { y: h / 2 }),
      kutija(w * 0.5, 5, 6, '#141733', { y: h + 2 }),
    );
    prozori(s, w, h, 13, Math.round(h / 5), 4, ['#ffe6a8', '#8fd3ff', '#ffb3e6'], R);
    for (const x of [-1, 1]) s.push(kutija(0.25, h, 0.25, n, { x: (x * w) / 2, y: h / 2, z: 6.5 }));
    if (PRAZNIK && v % 2 === 0) {
      for (let i = 0; i < 5; i++)
        s.push(kupa(4.4 - i * 0.8, 2.2, '#35d07a', { y: h * 0.45 + i * 1.7, z: 6.7, n: 3, sz: 0.05 }));
      s.push(deo(new THREE.OctahedronGeometry(1), '#ffe27a', { y: h * 0.45 + 9.4, z: 6.8 }));
    }
  },
  reklama: (d, s, v) => {
    d.push(
      valjak(0.3, 0.3, 8, '#3a3f66', { x: -4, y: 4, n: 6 }),
      valjak(0.3, 0.3, 8, '#3a3f66', { x: 4, y: 4, n: 6 }),
      kutija(11, 5, 0.5, '#14162e', { y: 9.5 }),
    );
    const b = ['#ff4fc8', '#59e0ff', '#ffd84a'][v];

    for (let i = 0; i < 5; i++)
      s.push(
        kutija(1.2, 1 + ((i * 7) % 4), 0.1, i % 2 ? b : '#fff', {
          x: -4 + i * 2,
          y: 8 + (1 + ((i * 7) % 4)) / 2,
          z: 0.32,
        }),
      );

    s.push(kutija(11, 0.2, 0.6, b, { y: 12.1 }), kutija(11, 0.2, 0.6, b, { y: 6.9 }));
  },
  lizalica: (d, s, v) => {
    const h = 4 + v;
    const b = [CRVENO, '#ff4fa3', '#3fbf7a'][v];
    d.push(
      valjak(0.14, 0.14, h, '#fff', { y: h / 2, n: 6 }),
      valjak(1.6, 1.6, 0.5, '#fff', { y: h + 1.2, rx: PI / 2, n: 18 }),
    );

    for (let i = 0; i < 6; i++)
      d.push(
        deo(new THREE.CylinderGeometry(1.62, 1.62, 0.54, 5, 1, false, (i * PI) / 3, PI / 6), b, {
          y: h + 1.2,
          rx: PI / 2,
        }),
      );
  },
  stapic: (d, s, v) => {
    const n = 9;
    const u = 0.62;
    const b = v === 1 ? ZELENO : CRVENO;
    for (let i = 0; i < n; i++) d.push(valjak(0.32, 0.32, u, i % 2 ? '#fff' : b, { y: (i + 0.5) * u, n: 8 }));

    for (let i = 0; i < 6; i++) {
      const a = (i / 5) * PI;

      d.push(
        deo(new THREE.CylinderGeometry(0.32, 0.32, 0.62, 8), i % 2 ? b : '#fff', {
          x: 1 - Math.cos(a),
          y: n * u + Math.sin(a),
          rz: -a,
        }),
      );
    }
  },
  medenjak: (d, s, v) => {
    d.push(
      kutija(9, 6, 7, '#a8622f', { y: 3 }),
      deo(new THREE.CylinderGeometry(0.01, 6.4, 5, 4), '#fff', { y: 8.3, ry: PI / 4, sx: 1.15 }),
      kutija(2, 3.4, 0.3, '#6b3a1c', { y: 1.7, z: 3.5 }),
    );
    for (const x of [-4.4, 4.4]) d.push(valjak(0.25, 0.25, 6, '#fff', { x, y: 3, z: 3.5, n: 6 }));
    prozori(s, 9, 6, 7, 1, 3, ['#ffe08a'], slucaj(v));
    for (let i = 0; i < 10; i++) d.push(kugla(0.4, SIJALICE[i % 5], { x: -4.5 + i, y: 6.1, z: 3.7 }));
  },
  bombona: (d, s, v) => {
    const b = ['#ff6fa3', '#7ac7ff', '#ffd84a'][v];
    d.push(
      kugla(1.1, b, { y: 1, n: 2, sy: 0.9 }),
      kupa(0.8, 1, b, { x: 1.5, y: 1, rz: PI / 2 }),
      kupa(0.8, 1, b, { x: -1.5, y: 1, rz: -PI / 2 }),
    );
  },
  iglo: (d, s) => {
    d.push(
      deo(new THREE.SphereGeometry(3.6, 12, 6, 0, PI * 2, 0, PI / 2), '#eef8ff', {}),
      valjak(1.4, 1.4, 2.4, '#d5ebfa', { y: 0.5, z: 3.7, rx: PI / 2, n: 10 }),
    );
    s.push(valjak(1.05, 1.05, 0.1, '#ffcf7a', { y: 0.55, z: 4.95, rx: PI / 2, n: 10 }));
    if (PRAZNIK) lampe(s, 14, 3.7, 3.7, 0.9, 0.9, 0.2);
  },
  ledenica: (d, s, v) => {
    for (const [x, h, r] of [
      [0, 5 + v, 0],
      [1.2, 3, 0.3],
      [-1.1, 3.6, -0.25],
    ])
      d.push(
        deo(new THREE.ConeGeometry(0.9, h, 5), ['#bfe6ff', '#9fd4f8', '#d8f1ff'][v], { x, y: h / 2 - 0.3, rz: -r }),
      );
  },
  radionica: (d, s, v) => {
    d.push(
      kutija(13, 6, 8, CRVENO, { y: 3 }),
      kutija(13.4, 0.8, 8.4, '#fff', { y: 6.2 }),
      deo(new THREE.CylinderGeometry(0.01, 7.6, 5, 4), ZELENO, { y: 9, ry: PI / 4, sx: 1.25, sz: 0.85 }),
      kutija(3, 4, 0.3, '#fff', { y: 2, z: 4 }),
      valjak(0.7, 0.7, 5, '#fff', { x: 4, y: 9, n: 8 }),
    );

    prozori(s, 13, 6, 8, 1, 5, ['#ffd98a'], slucaj(v));
    lampe(s, 1, 0, 0, 12, 12, 0.6);
  },
  koral: (d, s, v) => {
    const b = ['#ff6f7d', '#ff9f4a', '#b86bff'][v];

    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      const h = 1.6 + ((i * 13) % 5) * 0.4;
      d.push(
        cev([0, 0, 0], [Math.cos(a) * h * 0.6, h, Math.sin(a) * h * 0.6], 0.2, b),
        kugla(0.32, b, { x: Math.cos(a) * h * 0.6, y: h, z: Math.sin(a) * h * 0.6, n: 0 }),
      );
      if (PRAZNIK && i % 2)
        s.push(kugla(0.2, SIJALICE[i % 5], { x: Math.cos(a) * h * 0.6, y: h + 0.4, z: Math.sin(a) * h * 0.6, n: 0 }));
    }
  },
  alga: (d, s, v) => {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++)
        d.push(
          kutija(0.5 - i * 0.05, 1.05, 0.1, i % 2 ? '#2f9f6a' : '#27875a', {
            x: j - 1 + Math.sin(i * 1.1 + j) * 0.3,
            z: j * 0.4,
            y: 0.5 + i * 0.95,
            rz: Math.cos(i + j) * 0.25,
          }),
        );
  },
  ostrvo: (d, s, v) => {
    d.push(
      kugla(7.5, '#f2dca2', { sy: 0.28, n: 2 }),
      kugla(4.6, '#6fbf62', { y: 0.9, sy: 0.34, n: 2 }),
      kugla(1.1, '#8b8f94', { x: 4.6, y: 1, z: 2 }),
    );
    UKRASI.palma(d, s, v);
  },
  jedrilica: (d, s, v) => {
    const b = ['#ff5a4b', '#ffd23f', '#ffffff'][v];

    d.push(
      kutija(1.8, 1, 5.4, '#ffffff', { y: 0.6 }),
      kutija(1.4, 0.3, 4.6, '#b5793f', { y: 1.15 }),
      valjak(0.09, 0.09, 7.4, '#8a6244', { y: 4.6, n: 6 }),
      deo(new THREE.ConeGeometry(2.1, 5.6, 3), b, { y: 4.6, z: -1.2, sx: 0.12 }),
      deo(new THREE.ConeGeometry(1.4, 4.2, 3), '#ffffff', { y: 3.9, z: 1.5, sx: 0.12 }),
    );
  },
  brod: (d, s) => {
    d.push(
      deo(new THREE.CylinderGeometry(4, 2.4, 20, 7, 1, false, -PI / 2, PI), '#6b4a35', {
        rx: PI / 2,
        ry: 0,
        y: 4,
        rz: PI,
      }),
      kutija(7.6, 0.4, 19, '#8a6244', { y: 4 }),
      valjak(0.3, 0.4, 15, '#5a3d2a', { y: 11, rx: 0.15, n: 6 }),
      kutija(8, 4, 0.2, '#d8cfb8', { y: 13, z: 1 }),
    );

    if (PRAZNIK)
      for (let i = 0; i < 18; i++)
        s.push(kugla(0.3, SIJALICE[i % 5], { x: 3.9 * (i % 2 ? 1 : -1), y: 4.8, z: -9 + i, n: 0 }));
  },
  drvo: (d, s, v) => {
    // džunglovsko drvo: žile u korenu, visoko stablo, ravna krošnja i lijane
    const h = 14 + v * 4;
    d.push(valjak(0.7, 1.1, h, '#6a4a30', { y: h / 2, n: 7 }));
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + v;
      d.push(cev([0, 2.6, 0], [Math.cos(a) * 2.6, -0.6, Math.sin(a) * 2.6], 0.34, '#5b3f28'));
    }
    [[0, 0, 5.4], [3.4, 1.4, 3.6], [-3, 2, 3.8], [0.6, -3.4, 3.4]].forEach(([x, z, r], i) =>
      d.push(kugla(r, ['#2f7d38', '#3f9643', '#276b33'][(i + v) % 3], { x, z, y: h + (i % 2) * 1.6, sy: 0.5 })),
    );
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + v;
      const x = Math.cos(a) * 3.6;
      const z = Math.sin(a) * 3.6;
      const l = h * (0.7 - 0.1 * (i % 3));
      d.push(kutija(0.12, l, 0.12, '#5fa04a', { x, z, y: h - l / 2 }));
    }
    if (PRAZNIK && v === 1) lampe(s, 18, 1.2, 0.8, 1, h, 0.2);
  },
  hram: (d, s) => {
    // stepenasti hram u zelenilu
    for (let i = 0; i < 5; i++) {
      const w = 20 - i * 3.4;
      d.push(kutija(w, 3, w, i % 2 ? '#a39a7c' : '#8f8a6e', { y: i * 3 + 0.8 }));
      d.push(kutija(w + 0.3, 0.4, w + 0.3, '#5f8f45', { y: i * 3 + 2.3 }));
    }
    d.push(kutija(4, 0.6, 14, '#b9b091', { y: 7.6, z: 7.6, rx: 0.86 }), kutija(6, 4, 6, '#8f8a6e', { y: 17 }));
    d.push(kutija(7.4, 1, 7.4, '#a39a7c', { y: 19.4 }));
    s.push(kutija(2, 2.6, 0.2, '#ffd27a', { y: 16.8, z: 3.05 }));
  },
  paprat: (d, s, v) => {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2 + v;
      const b = i % 2 ? '#4fae4a' : '#378a3c';
      d.push(
        kutija(1.5, 0.06, 0.6, b, { x: Math.cos(a) * 0.8, z: Math.sin(a) * 0.8, y: 0.9, ry: -a, rz: 0.7 }),
        kutija(1.4, 0.06, 0.42, b, { x: Math.cos(a) * 1.9, z: Math.sin(a) * 1.9, y: 1.2, ry: -a, rz: -0.3 }),
      );
    }
  },
  cvet: (d, s, v) => {
    const b = ['#ff5f8f', '#ffb52e', '#b06bff'][v];
    const h = 2.4 + v * 0.7;
    d.push(cev([0, 0, 0], [0.2, h, 0.3], 0.12, '#3f9643'));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      d.push(kugla(0.75, b, { x: 0.2 + Math.cos(a) * 0.85, y: h + Math.sin(a) * 0.85, z: 0.4, sz: 0.3, n: 0 }));
    }
    s.push(kugla(0.45, '#fff0a0', { x: 0.2, y: h, z: 0.55, n: 0 }));
  },
  stub: (d, s, v) => {
    // stub od dna do svoda pećine
    const b = ['#4d485e', '#575268', '#423e54'][v];
    d.push(
      valjak(3, 3.6, 90, b, { y: 42, n: 9 }),
      valjak(3.4, 8, 14, b, { y: 5, n: 9 }),
      valjak(4, 5.4, 9, '#5f5a72', { y: 16, n: 9 }),
      valjak(9, 3, 22, b, { y: 50, n: 9 }),
    );
    for (let i = 0; i < 5; i++)
      s.push(
        deo(new THREE.OctahedronGeometry(1), ['#59e0ff', '#b58cff', '#6fffc8'][v], {
          x: Math.cos(i * 1.25) * 5.6,
          z: Math.sin(i * 1.25) * 5.6,
          y: 9 + i * 0.7,
          sy: 2.6,
          rz: -Math.cos(i * 1.25) * 0.7,
          rx: Math.sin(i * 1.25) * 0.7,
        }),
      );
  },
  stalagmit: (d, s, v) => {
    for (const [x, z, h] of [[0, 0, 6 + v * 2.5], [1.7, 0.6, 3.4], [-1.3, 1.1, 2.6]])
      d.push(kupa(0.5 + h * 0.16, h, ['#5b566e', '#4d485e', '#67617c'][v], { x, z, y: h / 2 - 0.3, n: 6 }));
  },
  pecurka: (d, s, v) => {
    const b = ['#4fe0ff', '#ff7ad8', '#8dff9a'][v];
    for (const [x, z, h] of [[0, 0, 4 + v], [1.8, 0.8, 2.2], [-1.4, 1.2, 1.5]]) {
      d.push(valjak(h * 0.07, h * 0.1, h, '#d8d4ea', { x, z, y: h / 2, n: 7 }));
      const klobuk = new THREE.SphereGeometry(h * 0.42, 10, 5, 0, PI * 2, 0, PI / 2);
      s.push(deo(klobuk, b, { x, z, y: h * 0.94, sy: 0.7 }));
      for (let i = 0; i < 4; i++)
        s.push(
          kugla(h * 0.06, '#ffffff', {
            x: x + Math.cos(i * 1.6) * h * 0.26,
            z: z + Math.sin(i * 1.6) * h * 0.26,
            y: h * 1.17,
            n: 0,
          }),
        );
    }
  },
  blok: (d, s, v) => {
    // zgrada od podataka: tamna kutija sa svetlim ivicama
    const h = [16, 34, 22, 52, 12, 40][v];
    const w = 11 + (v % 3) * 2;
    const b = v % 3 === 2 ? '#ff8a1f' : '#2fd8ff';
    d.push(kutija(w, h, w, '#081422', { y: h / 2 }));
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) s.push(kutija(0.22, h, 0.22, b, { x: (x * w) / 2, z: (z * w) / 2, y: h / 2 }));
      s.push(
        kutija(w, 0.22, 0.22, b, { z: (x * w) / 2, y: h }),
        kutija(0.22, 0.22, w, b, { x: (x * w) / 2, y: h }),
      );
    }
    for (let i = 1; i < h / 8; i++) s.push(kutija(w * (0.3 + ((i * 7 + v) % 5) * 0.12), 0.3, 0.1, b, { y: i * 7, z: w / 2 }));
  },
  stubic: (d, s, v) => {
    d.push(valjak(0.3, 0.5, 4, '#0b1c2c', { y: 2, n: 6 }));
    s.push(kutija(0.7, 1.6, 0.7, v % 2 ? '#ff8a1f' : '#2fe0ff', { y: 4.4 }));
  },
  kocka: (d, s, v) => {
    const a = 2 + v * 0.8;
    const b = ['#2fe0ff', '#ff8a1f', '#e8fbff'][v];
    d.push(kutija(a * 1.7, a * 1.7, a * 1.7, '#071626'));
    for (const x of [-a, a])
      for (const y of [-a, a])
        s.push(
          kutija(0.16, 0.16, a * 2, b, { x, y }),
          kutija(0.16, a * 2, 0.16, b, { x, z: y }),
          kutija(a * 2, 0.16, 0.16, b, { y: x, z: y }),
        );
  },
  pilon: (d, s, v) => {
    // kristal koji lebdi između zlatnih obruča
    d.push(
      valjak(1.4, 2.2, 1.4, '#c9923a', { y: 0.4, n: 8 }),
      obruc(2.1, 0.2, '#f0c04a', { y: 5.4, rx: PI / 2, m: 20 }),
      obruc(1.7, 0.14, '#ffe08a', { y: 7, rx: PI / 2 + 0.3, m: 20 }),
      obruc(1.7, 0.14, '#ffe08a', { y: 3.8, rx: PI / 2 - 0.3, m: 20 }),
    );
    s.push(
      deo(new THREE.OctahedronGeometry(1.2), ['#4fc8ff', '#6fe8ff', '#7fa8ff'][v], { y: 5.4, sy: 2.6 }),
      valjak(0.9, 0.9, 0.1, '#8ff0ff', { y: 1.15, n: 8 }),
    );
  },
  kandza: (d, s, v) => {
    const n = 6;
    const h = 9 + v * 3;
    const t = i => [Math.sin((i / n) * 1.7) * h * 0.5, ((i / n) * h) ** 1.02, 0];
    for (let i = 0; i < n; i++) d.push(cev(t(i), t(i + 1), 1.1 - i * 0.16, i % 2 ? '#e0a83e' : '#c48a30'));
    s.push(kugla(0.75, '#5fd8ff', { x: t(n)[0], y: t(n)[1], n: 1 }));
  },
  svetiliste: (d, s) => {
    // okrugli hram: stepenice, četiri povijena kraka i veliki kristal u sredini
    d.push(
      valjak(11, 13, 2.4, '#8a6a9a', { y: 0.4, n: 8 }),
      valjak(8.6, 10, 1.8, '#d8a040', { y: 2.4, n: 8 }),
      valjak(4, 6, 2.4, '#8a6a9a', { y: 4.4, n: 8 }),
    );
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + PI / 4;
      const t = j => {
        const r = 9.4 - Math.sin(j * 0.5) * 1.2 - (j > 3 ? (j - 3) * 2.2 : 0);
        return [Math.cos(a) * r, 2.4 + j * 3.6, Math.sin(a) * r];
      };
      for (let j = 0; j < 6; j++) d.push(cev(t(j), t(j + 1), 1.1 - j * 0.13, j % 2 ? '#ffd060' : '#d89a34'));
      s.push(kugla(0.7, '#8ff0ff', { x: t(6)[0], y: t(6)[1], z: t(6)[2] }));
    }
    s.push(
      deo(new THREE.OctahedronGeometry(2.8), '#4fc8ff', { y: 13, sy: 2 }),
      deo(new THREE.TorusGeometry(8.7, 0.18, 5, 32), '#6fe0ff', { y: 3.4, rx: PI / 2 }),
    );
    d.push(obruc(4.6, 0.34, '#ffd060', { y: 13, rx: PI / 2 + 0.25, m: 28 }));
  },
  bor: (d, s, v) => {
    const h = 13 + v * 3.5;
    const b = ['#2f5f3c', '#3a6e42', '#275236'][v];
    d.push(valjak(0.25, 0.55, h * 0.6, '#6b4a30', { y: h * 0.28, n: 6 }));
    [[3.3, 0.3], [2.7, 0.48], [2, 0.66], [1.2, 0.84]].forEach(([r, y], i) =>
      d.push(kupa(r, h * 0.27, i % 2 ? b : '#447a48', { y: h * y, n: 7 })),
    );
    if (PRAZNIK && v === 2) lampe(s, 16, 2.8, 0.5, h * 0.24, h * 0.94, 0.2);
  },
  breza: (d, s, v) => {
    const h = 9 + v * 2;
    d.push(valjak(0.2, 0.32, h, '#ece8dc', { y: h / 2, n: 6 }));
    for (let i = 1; i < 6; i++) d.push(kutija(0.5, 0.14, 0.62, '#3a3532', { y: (h * i) / 7, ry: i }));
    for (const [x, z, y, r] of [[0, 0, 0, 2.5], [1.5, 0.6, -1.7, 1.7], [-1.4, -0.5, -1.3, 1.8]])
      d.push(kugla(r, ['#e0a83a', '#a8b848', '#d8803a'][v], { x, z, y: h + y, sy: 1.15 }));
  },
  trupci: d => {
    for (const [x, y] of [[-1.3, 0.6], [0, 0.6], [1.3, 0.6], [-0.65, 1.7], [0.65, 1.7], [0, 2.8]])
      d.push(
        valjak(0.62, 0.62, 6, '#7a5434', { z: x, y, rz: PI / 2, n: 8 }),
        valjak(0.5, 0.5, 6.06, '#d9b27c', { z: x, y, rz: PI / 2, n: 8 }),
      );
  },
  bala: d => {
    for (const x of [-2.2, 0, 2.2]) {
      d.push(valjak(1, 1, 1.9, '#d9b04c', { x, y: 1.3, rz: PI / 2, n: 12 }));
      d.push(valjak(1.03, 1.03, 0.14, '#f2ead8', { x, y: 1.3, rz: PI / 2, n: 12 }));
    }
    d.push(valjak(1, 1, 1.9, '#c99c3c', { y: 3, rz: PI / 2, n: 12 }));
  },
  letece: (d, s, v) => {
    // leteće ostrvo: trava odozgo, stena odozdo, a sa ivice pada voda
    const r = 8 + v * 2;
    d.push(
      valjak(r, r * 0.86, 2, '#6fbf5a', { y: 0, n: 9 }),
      valjak(r * 0.88, r * 0.5, 5, '#9a7a5a', { y: -3.4, n: 9 }),
      valjak(r * 0.5, 0.4, 7, '#7f6248', { y: -9.2, n: 7 }),
      valjak(0.35, 0.5, 4, '#7a5434', { x: r * 0.3, y: 2.6, n: 6 }),
      kugla(2.6, '#ff9fc8', { x: r * 0.3, y: 6 }),
      kugla(1.8, '#ffc0dc', { x: r * 0.3 + 1.6, y: 5.2, z: 0.6 }),
    );
    if (v === 1)
      d.push(
        valjak(2, 2.2, 6, '#f4f0e6', { x: -3, y: 4, n: 10 }),
        kupa(2.8, 4, '#4f8fe0', { x: -3, y: 9, n: 10 }),
        kutija(1, 1.8, 0.2, '#6b4a35', { x: -3, y: 1.9, z: 2.1 }),
      );
    s.push(kutija(2.2, 14, 0.25, '#c8f0ff', { x: -r * 0.2, y: -6, z: r * 0.97 }));
  },
  balon: (d, s, v) => {
    const b = [['#ff5a4b', '#fff2d8'], ['#3f8fe8', '#ffd84a'], ['#8f5fd8', '#ff9fc8']][v];
    for (let i = 0; i < 8; i++)
      d.push(deo(new THREE.SphereGeometry(5, 2, 10, (i * PI) / 4, PI / 4), b[i % 2], { y: 7, sy: 1.12 }));
    d.push(kupa(2.7, 3.4, b[1], { y: 1.6, rx: PI, n: 8 }), kutija(1.7, 1.4, 1.7, '#9a6a3a', { y: -2.6 }));
    for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) d.push(cev([x, -2, z], [x, 1.4, z], 0.05, '#5a3d2a'));
    s.push(kugla(0.35, '#ffb03a', { y: -0.8 }));
  },
  oblak: (d, s, v) => {
    for (const [x, y, z, r] of [[0, 0, 0, 4.4], [4, -0.6, 0.8, 3.2], [-4, -0.5, -0.6, 3.4], [1.4, 0.4, -2.6, 3]])
      d.push(kugla(r + v * 0.5, '#ffffff', { x, y, z, sy: 0.55 }));
  },
  duga: (d, s) => {
    ['#ff6f6f', '#ffb04f', '#ffe66f', '#7fe08a', '#6fb8ff', '#b48cff'].forEach((b, i) =>
      s.push(deo(new THREE.TorusGeometry(46 - i * 1.7, 0.86, 5, 40, PI), b)),
    );
  },
};

const matUkras = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const matSija = new THREE.MeshBasicMaterial({ vertexColors: true });

function platno(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Traka duž staze, od stanice od do stanice kraj. ivice: niz funkcija stanica -> [d, visina, tlo]; uz tlo prati zemlju
// ispod petlje, a ne put. m je dužina ponavljanja slike u metrima; bezRacve preskače deo gde se put deli na dva
function traka(S, ivice, m, mat, od = 0, kraj = S.st.length, bezRacve = false) {
  const n = ivice.length;
  const poz = [];
  const uv = [];
  const ind = [];
  const pov = Math.max(1, Math.round(S.ukupno / m));
  const M = S.st.length;
  const tlo = ivice.every(f => f(S.st[od % M])[2]); // tlo prati zemlju, ostalo prati put

  for (let i = od; i <= kraj; i++) {
    const s = S.st[i % M];

    const w = s;
    ivice.forEach((f, q) => {
      let [d, v, tlo] = f(w);
      const s = strana(w, d);
      if (!tlo) [d, v] = savij(s.kor, d, v);
      if (tlo) {
        const [x, y, z, h] = s.o;
        poz.push(x - Math.cos(h) * d, y + v, z + Math.sin(h) * d);
      } else poz.push(s.x + s.d[0] * d + s.u[0] * v, s.y + s.d[1] * d + s.u[1] * v, s.z + s.d[2] * d + s.u[2] * v);
      uv.push(q / (n - 1), ((i < M ? s.duz : S.ukupno) / S.ukupno) * pov);
    });
  }

  for (let i = 0; i < kraj - od; i++)
    if (!S.st[(i + od) % M][tlo ? 'bezTla' : 'rupa'] && !(bezRacve && S.st[(i + od) % M].gr))
      for (let q = 0; q < n - 1; q++) {
        const a = i * n + q;
        const b = a + n;
        ind.push(a, a + 1, b, b, a + 1, b + 1);
      }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ind);
  g.computeVertexNormals();
  const o = new THREE.Mesh(g, mat);
  o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
}

const NEBO_V =
  'varying vec3 p; void main(){ p=normalize(position); ' +
  'vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }';

const NEBO_F =
  `varying vec3 p; uniform vec3 a,b,c,s,sb; uniform float t,pol,zv;
float h(vec3 q){ ` +
  `return fract(sin(dot(q,vec3(12.98,78.23,37.71)))*43758.5); }
void main(){ float y=max(p.y,0.); ` +
  `vec3 k=mix(c,b,smoothstep(0.,.28,y)); ` +
  `k=mix(k,a,smoothstep(.2,.85,y));
 float d=max(dot(p,s),0.); ` +
  `k+=sb*(pow(d,900.)*2.+pow(d,18.)*.22);
 if(zv>0.){ vec3 q=floor(p*140.); float r=h(q); ` +
  `vec3 f=fract(p*140.)-.5; ` +
  `k+=step(1.-.0035*zv,r)*smoothstep(.35,.0,length(f))*smoothstep(.02,.3,p.y+(zv>2.?1.:0.))*(.6+.4*sin(t*2.+r*90.)); ` +
  `}
 if(pol>0.) for(int i=0;i<3;i++){ float f=float(i), u=atan(p.x,p.z)*2.+f*1.7; ` +
  `float w=.32+f*.13+.07*sin(u*2.5+t*.25+f)+.03*sin(u*7.-t*.4); float z=y-w; ` +
  `k+=mix(vec3(.1,1.,.55),vec3(.55,.3,1.),clamp(z*5.,0.,1.))*smoothstep(0.,.015,z)*exp(-z*9.)*(.35+.25*sin(u*11.+t)); ` +
  `}
 gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
}`;

const boja = h => new THREE.Color(h);

function napraviNebo(n, sunce, o = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: NEBO_V,
    fragmentShader: NEBO_F,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      a: { value: boja(n[0]) },
      b: { value: boja(n[1]) },
      c: { value: boja(n[2]) },
      s: { value: new THREE.Vector3(...sunce[2]).normalize() },
      sb: { value: boja(sunce[0]) },
      t: { value: 0 },
      pol: { value: o.polarna || 0 },
      zv: { value: o.zvezde || 0 },
    },
  });

  const g = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), m);
  g.frustumCulled = false;
  g.renderOrder = -1;
  return g;
}

// Šta lebdi u vazduhu: [boja, brzina uvis, veličina]; tačke su u kocki koja prati kameru
const PADAVINE = {
  sneg: ['#ffffff', -0.05, 130],
  pepeo: ['#ff9a5a', 0.03, 90],
  svici: ['#e6ff7a', 0.006, 80],
  prah: ['#9fe8ff', 0.008, 60],
  bitovi: ['#4fe4ff', 0.05, 70],
  energija: ['#8fe4ff', 0.03, 80],
  lisce: ['#e8a83c', -0.03, 110],
  zlato: ['#fff2b0', 0.012, 70],
};

function napraviPadavine(vrsta, broj) {
  const p = new Float32Array(broj * 3);
  for (let i = 0; i < p.length; i++) p[i] = Math.random();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const [b, v, vel] = PADAVINE[vrsta];

  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { t: { value: 0 }, k: { value: new THREE.Vector3() }, b: { value: boja(b) }, r: { value: 1 } },
    vertexShader:
      `uniform float t,r; uniform vec3 k; varying float a; void main(){ ` +
      `vec3 q=position+vec3(sin(t*.7+position.y*20.)*.012, t*${v.toFixed(3)}*(.6+position.x), cos(t*.5+position.x*20.)*.012); ` +
      `vec3 w=(fract(q-k/60.)-.5)*60.+k; vec4 e=viewMatrix*vec4(w,1.); ` +
      `a=smoothstep(30.,18.,-e.z)*smoothstep(1.,4.,-e.z); gl_Position=projectionMatrix*e; ` +
      `gl_PointSize=min(${vel}.*r/-e.z*(.5+position.z),14.*r); }`,
    fragmentShader:
      `uniform vec3 b; varying float a; void main(){ float d=length(gl_PointCoord-.5); ` +
      `gl_FragColor=vec4(b,a*smoothstep(.5,.15,d)*.9); }`,
  });

  const o = new THREE.Points(g, m);
  o.frustumCulled = false;
  return o;
}

// Lak odražava nebo staze na kojoj se vozi; dve svetle ploče daju odsjaj kao u studiju.
function odrazNeba(def) {
  const s = new THREE.Scene();
  const n = napraviNebo(def.nebo, def.sunce);
  const t = new THREE.Mesh(
    new THREE.CircleGeometry(900, 24).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({ color: boja(def.rub).multiplyScalar(0.35) }),
  );
  t.position.y = -12;
  s.add(n, t);

  for (const [w, h, x, y, z, j] of [[26, 5, 0, 26, 0, 3.2], [6, 16, 27, 10, 6, 1.6], [6, 16, -27, 10, -4, 1.6]]) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: boja('#ffffff').lerp(boja(def.sunce[0]), 0.5).multiplyScalar(j),
        side: THREE.DoubleSide,
      }),
    );

    p.position.set(x, y, z);
    p.lookAt(0, 0, 0);
    s.add(p);
  }

  const g = new THREE.PMREMGenerator(r3);
  const c = g.fromScene(s, 0.02, 0.1, 2000);
  g.dispose();

  s.traverse(o => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });

  return c;
}

const DUBINA = 15; // koliko je dno provalije ispod puta
const SPONZORI = ['BUREK PETROL', 'KAFA TURBO', 'ŠLJIVA OKTAN', 'ĆEVAP RACING', 'AJVAR MOTORSPORT', 'KIFLA GUME'];

// Izgled tunela po stazi: crta unutrašnju stranu (w je preko luka, h duž puta, m metara), a spolja i ulaz su boje. Jake
// pruge su retke, da pri velikoj brzini ne trepere.
const TUNELI = {
  dzungla: {
    // šuplje deblo
    m: 24,
    ulaz: '#c99a5a',
    spolja: '#5f4630',
    crtaj(x, w, h) {
      x.fillStyle = '#7a5636';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        x.fillStyle = ['#6a482c', '#8a6440', '#5c3e26'][i % 3];
        x.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, h * (0.2 + Math.random() * 0.5));
      }
      x.fillStyle = '#5f9a45';
      for (let i = 0; i < 16; i++) x.fillRect(i % 2 ? Math.random() * w * 0.2 : w * (0.8 + Math.random() * 0.2), Math.random() * h, 16, 10);
      x.fillStyle = '#ffe9a0'; // rupe kroz koje ulazi svetlo
      for (const q of [0.34, 0.62]) x.fillRect(q * w, h * q, w * 0.05, h * 0.16);
    },
  },
  pecina: {
    m: 32,
    ulaz: '#59e0ff',
    spolja: '#3a374a',
    crtaj(x, w, h) {
      x.fillStyle = '#35324a';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        x.fillStyle = ['#2a283c', '#45415c', '#3c3852'][i % 3];
        x.fillRect(Math.random() * w, Math.random() * h, 18 + Math.random() * 30, 12 + Math.random() * 22);
      }
      for (let i = 0; i < 22; i++) {
        const a = Math.random() * w;
        const b = Math.random() * h;
        x.fillStyle = ['#59e0ff', '#b58cff', '#6fffc8'][i % 3];
        x.beginPath();
        for (const [p, q] of [[0, -11], [5, 0], [0, 11], [-5, 0]]) x.lineTo(a + p, b + q);
        x.fill();
      }
    },
  },
  tron: {
    m: 64,
    ulaz: '#ff8a1f',
    spolja: '#081626',
    crtaj(x, w, h) {
      x.fillStyle = '#04101e';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#136a90';
      for (let i = 1; i < 8; i++) x.fillRect((i / 8) * w - 1, 0, 2, h);
      for (const [y, b] of [[0, '#2fe0ff'], [0.5, '#ff8a1f']]) {
        x.fillStyle = b;
        x.fillRect(0, y * h, w, h * 0.02);
      }
    },
  },
  neon: {
    m: 64,
    ulaz: '#ff4fc8',
    spolja: '#1b1f3f',
    crtaj(x, w, h) {
      x.fillStyle = '#1a1c3c';
      x.fillRect(0, 0, w, h);
      for (const [y, b] of [[0, '#ff4fc8'], [0.5, '#59e0ff']]) {
        x.fillStyle = b;
        x.fillRect(0, y * h, w, h * 0.02);
      }
      x.fillStyle = '#ffe6a8';
      for (const q of [0.3, 0.68]) x.fillRect(q * w, 0, w * 0.02, h * 0.4);
    },
  },
  vulkan: {
    ulaz: '#ff6a1c',
    spolja: '#33262a',
    crtaj(x, w, h) {
      x.fillStyle = '#3a2a2d';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        x.fillStyle = i % 2 ? '#2b1e21' : '#4a363a';
        x.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 30, 14 + Math.random() * 20);
      }

      for (const [b, l] of [['#ff5a14', 8], ['#ffd060', 3]]) {
        x.strokeStyle = b;
        x.lineWidth = l;

        for (const q of [0.14, 0.38, 0.6, 0.85]) {
          x.beginPath();
          for (let i = 0; i <= 8; i++)
            x.lineTo((q + 0.05 * Math.sin(((i * Math.PI) / 4) * 3 + q * 9) * +(i % 8 > 0)) * w, (i / 8) * h);
          x.stroke();
        }
      }
    },
  },
  pol: {
    ulaz: '#e8f8ff',
    spolja: '#bfe2f7',
    crtaj(x, w, h) {
      x.fillStyle = '#7fc0ea';
      x.fillRect(0, 0, w, h);

      for (let i = 0; i < 46; i++) {
        const a = Math.random() * w;
        const b = Math.random() * h;
        const r = 14 + Math.random() * 30;
        x.fillStyle = ['#a9dcf8', '#5fa8da', '#d4f1ff'][i % 3];
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a + r, b + r * 0.3);
        x.lineTo(a + r * 0.4, b + r);
        x.fill();
      }
    },
  },
  okean: {
    m: 32,
    ulaz: '#7dffd8',
    crtaj(x, w, h) {
      x.clearRect(0, 0, w, h);
      x.fillStyle = 'rgba(150,235,255,.13)';
      x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,255,255,.1)';
      x.fillRect(w * 0.3, 0, w * 0.08, h);
      x.fillStyle = 'rgba(225,250,255,.9)';
      x.fillRect(0, 0, w, h * 0.03);
      for (const q of [0.25, 0.5, 0.75]) x.fillRect(q * w - 2, 0, 4, h);
    },
  },
  slatkisi: {
    m: 48,
    ulaz: '#ffffff',
    crtaj(x, w, h) {
      x.fillStyle = '#ffdcea';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#ff9cc6';

      for (let i = -2; i < 2; i++) {
        x.beginPath();

        for (const [a, b] of [
          [0, i],
          [w, i + 1],
          [w, i + 1.5],
          [0, i + 0.5],
        ])
          x.lineTo(a, b * h);

        x.fill();
      }
    },
  },
};

function napraviStazu(def, S) {
  const g = new THREE.Group();
  const R = slucaj(def.id.length * 97 + S.N);
  const obj = { g, vreme: [] };
  const zauzeto = [];
  const ostrva = []; // ukrasi između dva puta, crtaju se kad i ostali
  const zima = PRAZNIK && ['grad', 'planina', 'neon', 'slatkisi', 'pol'].includes(def.id);
  const tloB = PRAZNIK || !def.tloInace ? def.tlo : def.tloInace;
  // put, ivičnjaci, bankine, ograda
  const [pr, pg, pb] = boja(def.put)
    .toArray()
    .map(v => Math.round(Math.pow(v, 1 / 2.2) * 255));

  const put = platno(256, 512, (x, w, h) => {
    x.fillStyle = def.put;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const q = (Math.random() - 0.5) * 26;
      x.fillStyle = `rgb(${(pr + q) | 0},${(pg + q) | 0},${(pb + q) | 0})`;
      x.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    for (let i = 0; i < 7; i++) {
      x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.05)`;

      x.fillRect(
        Math.random() * w * 0.7,
        Math.random() * h,
        w * (0.15 + Math.random() * 0.3),
        h * (0.05 + Math.random() * 0.2),
      );
    }

    x.lineWidth = 1.5;
    x.strokeStyle = 'rgba(0,0,0,.28)';

    for (let i = 0; i < 6; i++) {
      let a = Math.random() * w;
      let b = Math.random() * h;
      x.beginPath();
      x.moveTo(a, b);
      for (let j = 0; j < 7; j++) x.lineTo((a += (Math.random() - 0.5) * 26), (b += Math.random() * 16));
      x.stroke();
    }

    if (def.makadam) {
      // kolotrazi i kamenčići umesto linija
      for (const q of [0.3, 0.42, 0.58, 0.7]) {
        x.fillStyle = 'rgba(50,34,20,.24)';
        x.fillRect(q * w - 9, 0, 18, h);
      }
      for (let i = 0; i < 500; i++) {
        x.fillStyle = ['#a88c68', '#6e5438', '#bfa684'][i % 3];
        x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3);
      }
      return;
    }

    if (def.mreza) {
      x.fillStyle = def.mreza + '38';
      for (let i = 1; i < 8; i++) x.fillRect((i / 8) * w - 1, 0, 2, h);
      for (let i = 0; i < 4; i++) x.fillRect(0, (i / 4) * h, w, 3);
    }

    x.fillStyle = 'rgba(0,0,0,.2)';
    x.fillRect(0, h * 0.5, w, 2);

    for (const [a, b] of [
      [0, 1],
      [w, -1],
    ]) {
      const q = x.createLinearGradient(a, 0, a + b * w * 0.16, 0);
      q.addColorStop(0, 'rgba(0,0,0,.3)');
      q.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = q;
      x.fillRect(0, 0, w, h);
    }

    x.fillStyle = def.ivice || '#f2f2ee';
    x.fillRect(5, 0, 5, h);
    x.fillRect(w - 10, 0, 5, h);
    x.fillStyle = 'rgba(255,255,255,.5)';
    for (const y of [0, 0.5]) x.fillRect(w / 2 - 2, h * y, 4, h * 0.22);
  });

  const sirina = S.elementi.some(e => e.vrsta === 'korito') ? 14 : 3;
  const preko = (f, v) => Array.from({ length: sirina + 1 }, (_, j) => s => [((j / sirina) * 2 - 1) * f(s), v]);
  const kopno = def.tlo && !def.more; // korito traži gušću podelu po širini

  const matPut = def.mokar
    ? new THREE.MeshStandardMaterial({ map: put, roughness: def.mokar, metalness: 0.12, side: THREE.DoubleSide })
    : new THREE.MeshLambertMaterial({ map: put, side: THREE.DoubleSide });
  g.add(traka(S, preko(s => s.pola, 0.02), 24, matPut, 0, S.st.length, true));

  const na = (a, s) => {
    const i = Math.floor(s.i);
    return a[i] + (a[(i + 1) % S.N] - a[i]) * (s.i - i);
  };

  // naopačke put ne hvata svetlo sa neba
  if (S.elementi.length) {
    const m = g.children[0].material;
    m.emissive.set('#ffffff');
    m.emissiveMap = put;
    m.emissiveIntensity = 0.28;
  }

  // guma utisnuta duž trkačke linije
  const guma = platno(64, 4, (x, w, h) => {
    const q = x.createLinearGradient(0, 0, w, 0);
    [[0, 0], [0.2, 0.34], [0.36, 0.3], [0.5, 0.14], [0.64, 0.3], [0.8, 0.34], [1, 0]].forEach(([a, b]) => q.addColorStop(a, `rgba(8,8,12,${b})`));
    x.fillStyle = q;
    x.fillRect(0, 0, w, h);
  });

  g.add(
    traka(
      S,
      [-1.7, 0, 1.7].map(d => s => [na(S.linija, s) + d, 0.05]),
      24,
      new THREE.MeshBasicMaterial({
        map: guma,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
      0,
      S.st.length,
      true,
    ),
  );

  const kr = S.k.map((_, i) => {
    if (def.makadam) return 0;
    let m = 0;
    for (let j = -5; j < 6; j++) m = Math.max(m, Math.abs(S.k[mod(i + j, S.N)]));
    return stegni((m - 0.006) * 160, 0, 1.3);
  });

  const ivicnjak = platno(8, 64, (x, w, h) => {
    x.fillStyle = '#f5f5f2';
    x.fillRect(0, 0, w, h);
    x.fillStyle = def.id === 'slatkisi' ? '#ff4fa3' : '#d3202f';
    x.fillRect(0, 0, w, h / 2);
  });

  const mi = new THREE.MeshLambertMaterial({ map: ivicnjak, side: THREE.DoubleSide });

  const mr = new THREE.MeshLambertMaterial({
    color: def.rub,
    side: THREE.DoubleSide,
    map: platno(64, 256, (x, w, h) => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        x.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`;
        x.fillRect(Math.random() * w, Math.random() * h, 2, 3);
      }
      const q = x.createLinearGradient(0, 0, w, 0);
      q.addColorStop(0, 'rgba(0,0,0,.22)');
      q.addColorStop(0.25, 'rgba(0,0,0,0)');
      q.addColorStop(0.68, 'rgba(0,0,0,0)');
      q.addColorStop(1, 'rgba(10,8,20,.36)');
      x.fillStyle = q;
      x.fillRect(0, 0, w, h);
    }),
  });

  const ime = imeVozaca().toUpperCase();
  const natpisi = [
    ...SPONZORI,
    ...(PRAZNIK ? ['SREĆNA NOVA GODINA', 'SREĆAN BOŽIĆ'] : []),
    ...(ime ? [ime + ' JE ŠAMPION!'] : []),
  ];

  const reklame = platno(2048, 64, (x, w, h) => {
    const W = w / natpisi.length;

    natpisi.forEach((s, i) => {
      x.fillStyle = [CRVENO, '#ffffff', ZELENO][i % 3];
      x.fillRect(i * W, 0, W + 1, h);
      x.fillStyle = i % 3 === 1 ? CRVENO : '#fff';
      x.font = 'italic 800 34px "Barlow Condensed",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(s, (i + 0.5) * W, h / 2 + 2, W * 0.92);
    });

    const q = x.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, 'rgba(255,255,255,.35)');
    q.addColorStop(0.09, 'rgba(255,255,255,0)');
    q.addColorStop(0.6, 'rgba(0,0,0,0)');
    q.addColorStop(1, 'rgba(0,0,0,.42)');
    x.fillStyle = q;
    x.fillRect(0, 0, w, h);
  });

  reklame.center.set(0.5, 0.5);

  for (const s of [-1, 1]) {
    g.add(
      traka(
        S,
        [
          q => [s * q.pola, 0.025],
          q => {
            const k = Math.min(na(kr, q), q.zid - q.pola);
            return [s * (q.pola + k), 0.025 + k * 0.05];
          },
        ],
        5,
        mi,
      ),
    );

    g.add(traka(S, [q => [s * q.pola, 0.01], q => [s * q.zid, 0.01]], 20, mr));

    const zid = traka(
      S,
      [q => [s * q.zid, 0], q => [s * q.zid, 1.15]],
      72,
      new THREE.MeshLambertMaterial({
        map: reklame,
        side: THREE.DoubleSide,
        emissive: '#ffffff',
        emissiveMap: reklame,
        emissiveIntensity: 0.18,
      }),
    );

    const u = zid.geometry.attributes.uv;
    for (let i = 0; i < u.count; i++) {
      const a = u.getX(i);
      const b = u.getY(i);
      u.setXY(i, s > 0 ? -b : b, a);
    }
    g.add(zid);

    if (def.ivice)
      g.add(
        traka(
          S,
          [q => [s * (q.zid - 0.15), 1.15], q => [s * (q.zid + 0.15), 1.3]],
          20,
          new THREE.MeshBasicMaterial({ color: (s < 0 && def.ivice2) || def.ivice, side: THREE.DoubleSide }),
        ),
      );

    if (kopno)
      g.add(
        traka(
          S,
          [() => [s * ZID, 0.02, 1], () => [s * (ZID + 6), -0.3, 1], () => [s * (ZID + 16), -3.4, 1]],
          20,
          new THREE.MeshLambertMaterial({ color: tloB[0], side: THREE.DoubleSide }),
        ),
      );
    else
      g.add(
        traka(
          S,
          [q => [s * q.zid, 0], q => [s * (q.zid - 3), -2.2], () => [s * 0.01, -2.8]],
          20,
          new THREE.MeshLambertMaterial({ color: def.dno || '#232650', side: THREE.DoubleSide }),
        ),
      );
  }

  // elementi staze: narandžaste ivice, plavo dno i stubovi, a tunel ima svoj luk
  const matEl = (color, j) =>
    new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: j, side: THREE.DoubleSide });
  const narandza = matEl('#ff7a00', 0.35);
  const plava = matEl('#ffffff', 0.22);

  plava.map = plava.emissiveMap = platno(64, 64, (x, w, h) => {
    x.fillStyle = '#1d5fd8';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#4d8dff';
    x.beginPath();
    for (const [a, b] of [[0, 40], [32, 12], [64, 40], [64, 60], [32, 32], [0, 60]])
      x.lineTo(a, b);
    x.fill();
  });

  for (const e of S.elementi) {
    const a = S.prva[e.od];
    const b = S.prva[e.do];
    const sira = q => Math.max(q.pola + 0.1, q.zid - 1.4);

    if (kopno) {
      const l = [Math.max(0, e.od - 6), Math.min(S.N - 1, e.do + 6)].map(i => S.prva[i]);

      g.add(
        traka(
          S,
          [() => [-ZID, -0.12, 1], () => [ZID, -0.12, 1]],
          20,
          new THREE.MeshLambertMaterial({
            color: tloB[0],
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: 2,
          }),
          ...l,
        ),
      );
    }

    if (e.tunel) {
      tunel(e, a, b);
      continue;
    }
    if (e.vrsta === 'racva') {
      racva(e, a, b);
      continue;
    }
    for (const s of [-1, 1])
      g.add(
        traka(S, [q => [s * sira(q), 0.05], q => [s * (q.zid - 0.02), 0.05]], 20, narandza, a, b),
        traka(S, [q => [s * (q.zid + 0.06), 0.85], q => [s * (q.zid + 0.06), 1.2]], 20, narandza, a, b),
      );

    if (!def.more && (e.vrsta === 'talasi' || e.vrsta === 'nagib')) {
      g.add(
        traka(S, [q => [-q.zid, 0], q => [-q.zid, -1.2, 1], q => [q.zid, -1.2, 1], q => [q.zid, 0]], 20, plava, a, b),
      );
      continue;
    }

    g.add(traka(S, [q => [-q.zid, 0], ...preko(q => q.zid, -0.8), q => [q.zid, 0]], 20, plava, a, b));
  }

  const drzaci = stubovi(S, q => (q.bezTla ? DUBINA + 2 : def.tlo ? 3 : 1)).map(({ a, p, r }, i) =>
    cev(a, p, r, i % 2 ? '#f4f4f0' : '#ff7a00'),
  );

  // put nad morem stoji na nogama
  if (def.more)
    for (let i = 0; i < S.N; i += 9)
      if (!S.vazduh[i] && !S.el[i]?.tunel)
        for (const s of [-1, 1]) {
          const o = okvir(S, i, s * 7, -2.2);
          drzaci.push(cev([o.x, -8, o.z], [o.x, o.y, o.z], 0.8, '#e9eef2'));
        }

  if (drzaci.length) g.add(new THREE.Mesh(spoji(drzaci), matUkras));

  // dva puta sa ostrvom između, a ispred njega table koje kažu šta je na kom putu
  function racva(e, a, b) {
    const ivica = q => Math.max(0.01, na(S.ostrvo, q) - 1.1);
    const gore = Math.sign(e.p);

    for (const s of [-1, 1]) {
      g.add(
        traka(S, [q => [s * ivica(q), 0.02], q => [s * q.pola, 0.02]], 24, matPut, a, b),
        traka(S, [q => [s * ivica(q), 0], q => [s * ivica(q), 1.1]], 20, narandza, a + 24, b - 24),
      );
      if (!def.tlo) g.add(traka(S, [q => [s * ivica(q), 0], () => [s * 0.01, -2.8]], 20, plava, a + 24, b - 24));
      else if (s === gore)
        g.add(
          traka(
            S,
            [q => [s * ivica(q), 0], q => [s * ivica(q), -0.9], q => [s * q.zid, -0.9], q => [s * q.zid, 0]],
            20,
            plava,
            a + 24,
            b - 24,
          ),
        );
    }

    const d = [];
    const n = [];

    for (let i = e.od + VRH; i < e.do - VRH; i += 7)
      for (const q of [2.6, 13.6]) {
        // stubovi podignutog puta
        const o = okvir(S, i, gore * q, -0.8);
        const dole = S.y[i] - (def.tlo ? 3 : 0);
        if (def.tlo && o.y - dole > 4) d.push(cev([o.x, dole, o.z], [o.x, o.y, o.z], 0.5, i % 2 ? '#f4f4f0' : '#ff7a00'));
      }

    const vrh = okvir(S, e.od + VRH - 1, 0.01, 0);
    for (let i = 0; i < 3; i++)
      for (const [y, r] of [[0.5, 1], [1.3, 0.92]])
        d.push(valjak(r, r, 0.8, (i + (y > 1)) % 2 ? '#ffffff' : '#e3172f', { x: vrh.x + vrh.t[0] * i * 1.8, y: vrh.y + y, z: vrh.z + vrh.t[2] * i * 1.8, n: 10 }));

    for (const s of [-1, 1]) {
      const novac = s === gore;
      const mt = new THREE.MeshBasicMaterial({
        map: platno(512, 192, (x, w, h) => {
          x.fillStyle = novac ? '#f2b632' : '#ff7a00';
          x.fillRect(0, 0, w, h);
          x.lineWidth = 12;
          x.strokeStyle = '#fff';
          x.strokeRect(6, 6, w - 12, h - 12);
          x.fillStyle = novac ? '#23160a' : '#fff';
          x.font = 'italic 800 92px "Barlow Condensed",sans-serif';
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(novac ? 'NOVČIĆI' : 'TURBO', w / 2 - s * 46, h / 2 + 6, w - 170);
          x.beginPath(); // strelica ka svom putu
          for (const [p, q] of [[0, -46], [54, 0], [0, 46]]) x.lineTo(w / 2 + s * (178 + p), h / 2 + q);
          x.fill();
        }),
      });
      const o = okvir(S, e.od + 3, s * 7.4, 8.8);
      const tb = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 5.1), mt);
      tb.position.set(o.x, o.y, o.z);
      tb.rotation.y = S.h[e.od + 3] + PI;
      g.add(tb);
      const p = okvir(S, e.od + 3.2, s * (ZID + 0.5), 0);
      const r = okvir(S, e.od + 3.2, s * (ZID + 0.5), 11.6);
      d.push(cev([p.x, p.y - 1, p.z], [r.x, r.y, r.z], 0.35, '#f4f4f0'));
    }
    const [l, r] = [-1, 1].map(s => okvir(S, e.od + 3.2, s * (ZID + 0.5), 11.6));
    d.push(cev([l.x, l.y, l.z], [r.x, r.y, r.z], 0.35, '#f4f4f0'));
    g.add(new THREE.Mesh(spoji(d), matUkras));

    for (let i = e.od, j = 0; i < e.do; i += 3, j++) {
      // ostrvo između puteva
      const sir = S.raz[i] - 4;
      if (sir < 2) continue;
      const x = S.x[i] + (R() - 0.5) * sir * 1.3;
      const z = S.z[i] + (R() - 0.5) * sir * 1.3;
      if (def.ostrvo === 'balon' && j % 5) continue;
      n.push([x, S.y[i] + (def.tlo ? -1.4 : def.ostrvo === 'balon' ? 5 : R() * 8 - 4), z, R() * 6, 0.7 + R() * 0.35]);
    }
    ostrva.push(n);
  }

  function tunel(e, a, b) {
    const T = TUNELI[def.id];
    const luk = k =>
      Array.from({ length: 15 }, (_, j) => q => {
        const u = (PI * j) / 14;
        return [-Math.cos(u) * (q.zid + 0.35) * k, Math.sin(u) ** 0.75 * 8.6 * k];
      });

    g.add(
      traka(
        S,
        luk(1),
        T.m || 16,
        new THREE.MeshBasicMaterial({
          map: platno(256, 256, T.crtaj),
          side: THREE.DoubleSide,
          transparent: !T.spolja && !!def.more,
          depthWrite: !def.more,
        }),
        a,
        b,
      ),
    );

    if (T.spolja)
      g.add(
        traka(
          S,
          luk(1.12),
          16,
          new THREE.MeshLambertMaterial({ color: T.spolja, side: THREE.DoubleSide, flatShading: true }),
          a,
          b,
        ),
      );

    for (const j of [a, b]) {
      // svetao okvir na ulazu i izlazu zatvara prostor između dva luka
      const q = S.st[j];
      const u = luk(0.99);
      const v = luk(1.18);
      const p = [];
      const ind = [];
      u.forEach((f, i) => {
        for (const [d, y] of [f(q), v[i](q)]) p.push(q.x + q.d[0] * d, q.y + y, q.z + q.d[2] * d);
        if (i) ind.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
      });
      const o = new THREE.BufferGeometry();
      o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      o.setIndex(ind);
      g.add(new THREE.Mesh(o, new THREE.MeshBasicMaterial({ color: T.ulaz, side: THREE.DoubleSide })));
    }

    const bok = (i, d, y) => {
      const o = okvir(S, i, d, y);
      return { x: o.x, y: o.y, z: o.z };
    };
    const d = [];

    if (def.id === 'neon')
      for (const [f, h, w] of [[0.2, 44, 40], [0.5, 78, 46], [0.8, 54, 38]]) {
        // soliteri stoje na tunelu
        const i = Math.floor(e.od + (e.do - e.od) * f);
        const k = [];
        const s = [];
        k.push(kutija(w, h, 26, '#1d2142', { y: 10 + h / 2 }));
        for (const x of [-1, 1]) {
          k.push(kutija(w / 2 - 12.6, 10.2, 26, '#17193a', { x: x * (w / 4 + 6.3), y: 5 }));
          for (const q of [-13, 13])
            s.push(kutija(0.4, h + 10, 0.4, x > 0 ? '#59e0ff' : '#ff4fc8', { x: (x * w) / 2, y: 5 + h / 2, z: q }));
        }
        const pr = [];
        prozori(pr, w, h, 26, Math.round(h / 5), 7, ['#ffe6a8', '#8fd3ff', '#ffb3e6'], R);

        for (const [l, m, y] of [
          [k, matUkras, 0],
          [s, matSija, 0],
          [pr, matSija, 10],
        ]) {
          const o = new THREE.Mesh(spoji(l), m);
          o.position.set(S.x[i], S.y[i] + y, S.z[i]);
          o.rotation.y = S.h[i];
          g.add(o);
        }

        zauzeto.push([S.x[i], S.z[i], 28]);
      }

    if (def.id === 'vulkan' || def.id === 'pol' || def.id === 'pecina') {
      const led = def.id === 'pol';
      const b = { pol: ['#cfeaf9', '#a9d5f0', '#ffffff'], pecina: ['#4a4658', '#575268', '#3a374a'] }[def.id] || [
        '#33262a',
        '#43302f',
        '#271c20',
      ];
      for (let i = e.od + 2, n = 0; i < e.do - 1; i += 3, n++) {
        const v = n % 3;
        for (const s of [-1, 1]) d.push(kugla(7 + v * 0.4, b[(n + (s > 0)) % 3], { ...bok(i, s * 19, 1.5), sy: 1.15 }));
        if (n % 2) d.push(kugla(5.4, b[led ? 2 : v], bok(i, (v - 1) * 3, 13.6)));
      }
      g.add(new THREE.Mesh(spoji(d), matUkras));
    }

    if (def.more) {
      // ribe plivaju uz staklo, samo pod vodom
      const n = 36;

      const r = Array.from({ length: n }, () => [
        R(),
        (R() < 0.5 ? -1 : 1) * (13.5 + R() * 9),
        2 + R() * 10,
        0.01 + R() * 0.02,
      ]);

      const im = new THREE.InstancedMesh(
        spoji([
          kugla(0.8, '#ffffff', { sx: 0.45, sy: 0.8, sz: 1.3 }),
          kupa(0.6, 0.9, '#ffffff', { z: -1.4, rx: PI / 2, n: 4 }),
        ]),
        new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
        n,
      );

      const c = new THREE.Color();
      r.forEach((_, i) => im.setColorAt(i, c.set(['#ff8a3a', '#ffd84a', '#ff5fa8', '#59e0ff'][i % 4])));
      im.frustumCulled = false;
      g.add(im);

      obj.vreme.push(t => {
        r.forEach(([f, d, y, v], i) => {
          const o = okvir(S, e.od + ((f + t * v) % 1) * (e.do - e.od), d, y + Math.sin(t * 1.3 + i) * 0.6);
          okretNaPutu(o, Math.sin(t * 7 + i) * 0.22, _q);
          im.setMatrixAt(i, _m.compose(_p.set(o.x, o.y, o.z), _q, _s.setScalar(o.y < -4 ? 1 + (i % 3) * 0.35 : 0)));
        });
        im.instanceMatrix.needsUpdate = true;
      });
    }
  }

  // teren
  const najblizi = (x, z) => {
    let b = 1e9;
    let j = 0;

    for (let i = 0; i < S.N; i += 2) {
      const q = (S.x[i] - x) ** 2 + (S.z[i] - z) ** 2;
      if (q < b) {
        b = q;
        j = i;
      }
    }

    return [Math.sqrt(b) - S.raz[j], j]; // razmaknuti putevi na račvi zauzimaju više mesta
  };

  // provalija ispod skoka i more ispod mosta
  const spust = (d, j) => (S.jama[j] ? DUBINA * S.jama[j] * (1 - THREE.MathUtils.smoothstep(d, 60, 110)) : 0);
  const A = Math.abs(def.neravnine || 0);

  const sum = (x, z) =>
    (Math.sin(x * 0.011 + 1.3) * Math.cos(z * 0.013) +
      0.5 * Math.sin(x * 0.027 + z * 0.021) +
      0.25 * Math.sin(z * 0.06 - x * 0.045)) *
      0.5 +
    0.35;

  const primorje = def.voda && !def.reka; // uz more i lavu teren tone čim se udalji od puta, a reka ima samo korito

  const visina = (x, z, nb = najblizi(x, z)) => {
    const y = S.y[nb[1]];
    const t = THREE.MathUtils.smoothstep(nb[0], 28, primorje ? 72 : 130);
    if (def.more) return -21 + t * (12 * sum(x, z) - 5);

    return (
      (y - 1.3) * (1 - t) +
      t *
        ((def.neravnine < 0 ? -A * 0.85 + A * 0.9 * sum(x, z) : A * sum(x, z) - (primorje ? 15 : 0)) +
          y * (primorje ? 0 : 0.4) -
          1.5) -
      spust(...nb)
    );
  };

  const mx = Math.min(...S.x);
  const Mx = Math.max(...S.x);
  const mz = Math.min(...S.z);
  const Mz = Math.max(...S.z);
  const cx = (mx + Mx) / 2;
  const cz = (mz + Mz) / 2;
  const sir = Math.max(Mx - mx, Mz - mz) + 640;

  if (def.tlo) {
    const n = 130;
    const t = new THREE.PlaneGeometry(sir, sir, n, n);
    t.rotateX(-PI / 2);
    t.translate(cx, 0, cz);
    const p = t.attributes.position;
    const C = new Float32Array(p.count * 3);
    const a = boja(tloB[0]);
    const b = boja(tloB[1]);
    const q = new THREE.Color();

    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      p.setY(i, visina(x, z));
      q.copy(a).lerp(b, stegni(sum(x * 2.3, z * 2.1) + (R() - 0.5) * 0.35, 0, 1));
      q.toArray(C, i * 3);
    }

    t.setAttribute('color', new THREE.BufferAttribute(C, 3));
    t.computeVertexNormals();
    let mt = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    if (def.mreza) {
      const l = platno(128, 128, (x, w, h) => {
        x.fillStyle = def.tlo[0];
        x.fillRect(0, 0, w, h);
        x.fillStyle = def.mreza;
        x.fillRect(0, 0, w, 3);
        x.fillRect(0, 0, 3, h);
      });
      l.repeat.setScalar(Math.round(sir / 18));
      mt = new THREE.MeshBasicMaterial({ map: l });
    }
    g.add(new THREE.Mesh(t, mt));
  }

  if (def.plafon) svod();
  if (def.podOblaka) oblacnoMore();

  // svod pećine sa stalaktitima; viši je od svega čime se vozi
  function svod() {
    const Y = Math.max(...S.st.map(s => s.y)) + 15;
    const t = new THREE.PlaneGeometry(sir, sir, 70, 70);
    t.rotateX(PI / 2);
    t.translate(cx, 0, cz);
    const p = t.attributes.position;
    const y = (x, z) => Y + 16 * sum(x * 1.7, z * 1.7);
    for (let i = 0; i < p.count; i++) p.setY(i, y(p.getX(i), p.getZ(i)));
    t.computeVertexNormals();
    g.add(new THREE.Mesh(t, new THREE.MeshLambertMaterial({ color: def.plafon[0], flatShading: true })));

    for (const [n, r, geo, mat] of [
      [260, 1, spoji([kupa(0.24, 1, def.plafon[1], { y: -0.45, rx: PI, n: 6 })]), matUkras],
      [70, 0.6, spoji([kupa(0.16, 0.8, '#6fe0ff', { y: -0.4, rx: PI, n: 5 })]), matSija],
    ]) {
      const im = new THREE.InstancedMesh(geo, mat, n);
      for (let i = 0; i < n; i++) {
        const j = Math.floor(R() * S.N);
        const a = R() * 6.3;
        const o = R() * 120;
        const x = S.x[j] + Math.cos(a) * o;
        const z = S.z[j] + Math.sin(a) * o;
        const h = (9 + R() * 13) * r;
        im.setMatrixAt(i, _m.compose(_p.set(x, y(x, z), z), _q.identity(), _s.set(h, h, h)));
      }
      im.frustumCulled = false;
      g.add(im);
    }
  }

  function oblacnoMore() {
    const dno = new THREE.Mesh(
      new THREE.PlaneGeometry(6000, 6000).rotateX(-PI / 2),
      new THREE.MeshBasicMaterial({ color: '#e6f0ff' }),
    );
    dno.position.set(cx, -48, cz);
    const n = 420;
    const im = new THREE.InstancedMesh(
      spoji([kugla(1, '#ffffff', { n: 2 })]),
      new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#cfe0ff', emissiveIntensity: 0.4 }),
      n,
    );
    for (let i = 0; i < n; i++) {
      const r = 26 + R() * 46;
      im.setMatrixAt(
        i,
        _m.compose(
          _p.set(cx + (R() - 0.5) * (sir + 700), -50 + R() * 8, cz + (R() - 0.5) * (sir + 700)),
          _q.setFromEuler(_e.set(0, R() * 6, 0)),
          _s.set(r, r * 0.34, r * 0.8),
        ),
      );
    }
    im.frustumCulled = false;
    g.add(dno, im);
  }

  if (def.voda) {
    const nivo = def.neravnine < 0 ? -4.2 : -3;
    const sh = new THREE.Shape(
      [[-2500, -2500], [2500, -2500], [2500, 2500], [-2500, 2500]].map(q => new THREE.Vector2(...q)),
    );

    for (const e of S.elementi)
      if (e.vrsta === 'zaron') {
        let l = [];
        let d = [];

        for (let j = S.prva[e.od]; j <= S.prva[e.do]; j++) {
          // rupa u površini tamo gde tunel prolazi kroz nju, da voda ne uđe u tunel
          const q = S.st[j];
          const v = (nivo - q.y) / 8.6;

          if (v > -0.35 && v < 1) {
            const w = Math.sqrt(1 - Math.max(0, v) ** (8 / 3)) * (q.zid + 0.35);
            for (const [n, s] of [
              [l, -1],
              [d, 1],
            ])
              n.push(new THREE.Vector2(q.x + q.d[0] * s * w - cx, cz - q.z - q.d[2] * s * w));
          } else if (l.length) {
            sh.holes.push(new THREE.Path([...l, ...d.reverse()]));
            l = [];
            d = [];
          }
        }
      }

    const v = new THREE.Mesh(
      new THREE.ShapeGeometry(sh),
      def.lava
        ? new THREE.MeshBasicMaterial({ color: def.voda })
        : new THREE.MeshStandardMaterial({ color: def.voda, roughness: 0.12, metalness: 0.3 }),
    );

    v.rotation.x = -PI / 2;
    v.position.set(cx, nivo, cz);
    g.add(v);

    // površina gledana odozdo
    if (def.more) {
      const d = new THREE.Mesh(v.geometry, new THREE.MeshBasicMaterial({ color: '#3fb4dc', side: THREE.BackSide }));
      d.rotation.copy(v.rotation);
      d.position.copy(v.position);
      g.add(d);
    }

    let ispod = false;

    // pod vodom je sve plavo i bliže
    if (def.more)
      obj.vreme.push((t, kam) => {
        const q = kam.position.y < nivo;
        if (q === ispod) return;
        ispod = q;
        const u = obj.nebo.material.uniforms;
        const b = q ? ['#0d4f7a', '#12618e', '#1a76a3'] : def.nebo;
        ['a', 'b', 'c'].forEach((k, i) => u[k].value.set(b[i]));
        const [mb, m0, m1] = q ? ['#1a76a3', 14, 190] : def.magla;
        obj.magla.color.set(mb);
        obj.magla.near = m0;
        obj.magla.far = m1;
      });
  }

  if (def.planine) {
    const d = [];

    for (let i = 0; i < 30; i++) {
      const u = (i / 30) * PI * 2;
      const r = sir * 0.62 + R() * 120;
      const h = 90 + R() * 130;
      const o = { x: Math.cos(u) * r, z: Math.sin(u) * r, ry: R() * 3, n: 6 };
      d.push(
        kupa(h * 0.95, h, def.planine[0], { ...o, y: h / 2 - 14 }),
        kupa(h * 0.34, h * 0.36, def.planine[1], { ...o, y: h * 0.82 - 13 }),
      );
    }

    const o = new THREE.Mesh(spoji(d), matUkras);
    g.add(o);
  }

  if (def.planete)
    for (const [x, y, z, r, b, pr] of def.planete) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(r, 40, 24),
        new THREE.MeshLambertMaterial({ color: b, fog: false }),
      );
      p.position.set(cx + x, y, cz + z);
      g.add(p);

      if (pr) {
        const q = new THREE.Mesh(
          new THREE.RingGeometry(r * 1.3, r * 2.1, 80),
          new THREE.MeshBasicMaterial({
            color: '#f0d9ac',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.55,
            fog: false,
          }),
        );

        q.rotation.set(-1.25, 0.3, 0);
        q.position.copy(p.position);
        g.add(q);
      }
    }

  // ukrasi pored puta, po grupama istih modela
  const grupa = (naziv, o, mesta) => {
    const nv = naziv === 'soliter' ? 8 : naziv === 'kuca' || naziv === 'blok' ? 6 : 3;
    const po = Array.from({ length: nv }, () => []);
    mesta.forEach((m, i) => po[i % nv].push(m));

    po.forEach((l, v) => {
      if (!l.length) return;
      const d = [];
      const s = [];
      UKRASI[naziv](d, s, v, { ...o, sneg: zima });

      for (const [q, mat] of [
        [d, matUkras],
        [s, matSija],
      ])
        if (q.length) {
          const im = new THREE.InstancedMesh(spoji(q), mat, l.length);
          l.forEach(([x, y, z, h, k], i) =>
            im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, h, 0)), _s.setScalar(k))),
          );
          im.frustumCulled = false;
          g.add(im);
        }
    });
  };

  for (const n of ostrva) grupa(def.ostrvo, {}, n);

  const slobodno = (x, z, r) =>
    najblizi(x, z)[0] > ZID + r && !zauzeto.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < (q[2] + r) ** 2);

  // prizor ispod velikog skoka
  for (const e of S.elementi)
    if (e.vrsta === 'skok') {
      const i = (e.od + e.do) >> 1;
      const X = S.x[i];
      const Y = S.y[i];
      const Z = S.z[i];

      if (def.lava) {
        // živi vulkan: kupa, jezero lave u krateru, potoci i erupcija
        const VR = 17;
        const d = [valjak(24, 74, VR + 6, '#3d2a2c', { x: X, y: Y + VR / 2 - 3, z: Z, n: 18 })];
        const s = [
          valjak(20, 20, 0.3, '#ff5a14', { x: X, y: Y + VR + 0.2, z: Z, n: 20 }),
          valjak(12, 12, 0.3, '#ffc83c', { x: X, y: Y + VR + 0.4, z: Z, n: 14 }),
        ];

        for (let j = 0; j < 22; j++) {
          const u = (j / 22) * PI * 2;

          d.push(
            kugla(3.2 + R() * 1.6, j % 2 ? '#2b1d20' : '#4a3234', {
              x: X + Math.cos(u) * 23,
              y: Y + VR + 0.3,
              z: Z + Math.sin(u) * 23,
            }),
          );

          if (j % 3 === 0) {
            let r = 22;
            let y = Y + VR + 1.2;
            let w = u;

            while (r < 70) {
              const r1 = r + 9;
              const w1 = w + (R() - 0.5) * 0.16;
              const y1 = Y + VR + 0.8 - ((r1 - 24) / 50) * (VR + 6);

              s.push(
                cev(
                  [X + Math.cos(w) * r, y, Z + Math.sin(w) * r],
                  [X + Math.cos(w1) * r1, y1, Z + Math.sin(w1) * r1],
                  1.5 - r * 0.008,
                  j % 2 ? '#ff7a1e' : '#ff5210',
                ),
              );

              r = r1;
              w = w1;
              y = y1;
            }
          }
        }

        g.add(new THREE.Mesh(spoji(d), matUkras), new THREE.Mesh(spoji(s), matSija));
        zauzeto.push([X, Z, 78]);
        let pre = 0;

        obj.vreme.push((t, kam) => {
          const dt = Math.min(0.1, t - pre);
          pre = t;
          const r = kam ? Math.hypot(kam.position.x - X, kam.position.z - Z) : 1e9;
          if (r > 520) return;
          const jako = 0.45 + 0.55 * Math.max(0, Math.sin(t * 0.9));
          const k = stegni(r / 60, 1, 4);

          if (Math.random() < dt * 55 * jako) {
            const u = Math.random() * 6.28;
            const b = 3 + Math.random() * 9;
            const m = Math.random() * 14;

            cest.dodaj(
              X + Math.cos(u) * m,
              Y + VR + 1,
              Z + Math.sin(u) * m,
              Math.cos(u) * b,
              16 + Math.random() * 18 * jako,
              Math.sin(u) * b,
              1.9,
              520 * k,
              ['#ff5a14', '#ffb03a', '#ffe27a'][(Math.random() * 3) | 0],
              { pad: 15, rast: -120 * k },
            );
          }

          if (Math.random() < dt * 5)
            cest.dodaj(
              X + Math.random() * 16 - 8,
              Y + VR + 10,
              Z + Math.random() * 16 - 8,
              2,
              9,
              1,
              4,
              2600 * k,
              '#3a2a2c',
              { rast: 1500 * k, a: 0.34 },
            );
        });
      }

      if (def.planete || def.podOblaka)
        for (const [f, r, b] of [[0.2, 12, '#ffd98a'], [0.5, 14, '#59e0ff'], [0.8, 12, '#ff9ae0']]) {
          const o = okvir(S, e.od + RAMPA / KORAK + f * (e.do - e.od - (2 * RAMPA) / KORAK), 0, 1.5);

          const m = new THREE.Mesh(
            spoji([
              deo(new THREE.TorusGeometry(r, 0.55, 8, 48), b),
              deo(new THREE.TorusGeometry(r + 2.2, 0.22, 6, 48), '#ffffff'),
            ]),
            matSija,
          );

          m.position.set(o.x, o.y, o.z);
          okretNaPutu(o, 0, m.quaternion);
          g.add(m);
        }

      if (def.id === 'dzungla') {
        // reka pada sa litica sa obe strane skoka
        const m = platno(64, 128, (x, w, h) => {
          x.fillStyle = '#8fdcea';
          x.fillRect(0, 0, w, h);
          for (let i = 0; i < 60; i++) {
            x.fillStyle = i % 2 ? '#ffffff' : '#5fc0d6';
            x.fillRect(Math.random() * w, Math.random() * h, 2, 10 + Math.random() * 40);
          }
        });
        const d = [];
        for (const s of [-1, 1]) {
          const a = S.h[i] + (s * PI) / 2;
          const x = X - Math.cos(S.h[i]) * s * 46;
          const z = Z + Math.sin(S.h[i]) * s * 46;
          const v = new THREE.Mesh(new THREE.PlaneGeometry(22, 44), new THREE.MeshBasicMaterial({ map: m }));
          v.position.set(x, Y + 5, z);
          v.rotation.y = a;
          g.add(v);
          for (let q = 0; q < 16; q++) {
            // stene iza i pored vode
            const b = (q % 8) * 7.4 - 26;
            const iza = Math.abs(b) < 12 ? 9 : 3;
            d.push(
              kugla(8, ['#6f7d63', '#5c6a52', '#7f8a6c'][q % 3], {
                x: x + Math.cos(a) * b - Math.sin(a) * iza,
                z: z - Math.sin(a) * b - Math.cos(a) * iza,
                y: Y - 6 + (q >> 3) * 17,
                sy: 1.5,
                ry: q,
              }),
            );
          }
          zauzeto.push([x, z, 34]);
        }
        g.add(new THREE.Mesh(spoji(d), matUkras));
        obj.vreme.push(t => (m.offset.y = (t * 0.8) % 1));
      }

      if (def.more) {
        grupa('brod', {}, [[X - Math.cos(S.h[i]) * 26, -4.6, Z + Math.sin(S.h[i]) * 26, S.h[i] + 0.5, 1.3]]);
        zauzeto.push([X, Z, 16]);
      }
    }

  if (def.letelice) letelice();

  // Tri letelice na svakih desetak sekundi prelete preko igrača i odu ispred njega, prateći put.
  function letelice() {
    const zlato = '#e8b23a';
    const telo = spoji([
      kugla(1.1, zlato, { sx: 1.1, sy: 0.55, sz: 3.6, n: 2 }),
      kugla(0.6, '#f7dc8a', { y: 0.45, z: 1, sz: 2 }),
      ...[-1, 1].flatMap(s => [
        cev([s * 0.8, 0, -1.6], [s * 4.4, 0.7, 0.4], 0.36, zlato),
        cev([s * 4.4, 0.7, 0.4], [s * 3.4, 0.2, 4], 0.26, '#c98f24'),
      ]),
    ]);
    const sjaj = spoji([
      kugla(0.5, '#8ff0ff', { y: 0.4, z: 2.4, sz: 1.4 }),
      ...[-1, 1].flatMap(s => [kugla(0.42, '#59d8ff', { x: s * 4.4, y: 0.7, z: 0.4 }), kupa(0.42, 7, '#59d8ff', { x: s * 0.9, z: -7, rx: -PI / 2, n: 6 })]),
    ]);
    // svetle i odozdo, da se vide na tamnom nebu
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#a8762a', emissiveIntensity: 0.7 });
    const jato = [[0, 0, 0], [-14, 3, -5], [14, 2, -7]].map(([d, y, zaost]) => {
      const o = new THREE.Group();
      o.add(new THREE.Mesh(telo, mat), new THREE.Mesh(sjaj, matSija));
      o.scale.setScalar(1.6);
      o.visible = false;
      g.add(o);
      return { o, d, y, zaost };
    });

    const TRAJE = 3;
    let kad = 0;
    let pocetak = -9;
    let prog = 0;
    let bok = 0;
    let zvuk = false;
    const mesto = (p, d, y) => {
      // po blagoj putanji iznad puta: prosek nekoliko mesta, da ne poskakuju na nagibima
      const q = [-16, -8, 0, 8, 16].map(i => okvir(S, p + i, 0, 0));
      const sr = k => q.reduce((a, w) => a + w[k], 0) / 5;
      const h = Math.atan2(q[4].x - q[0].x, q[4].z - q[0].z);
      return [sr('x') - Math.cos(h) * d, Math.max(...q.map(w => w.y)) + y, sr('z') + Math.sin(h) * d, h];
    };

    obj.vreme.push((t, _, m) => {
      if (m && m.f > 25 && t > kad) {
        if (kad) {
          pocetak = t;
          prog = m.prog;
          bok = (Math.random() - 0.5) * 12;
          zvuk = false;
        }
        kad = t + (kad ? 8 + Math.random() * 6 : 4);
      }
      const u = t - pocetak;
      const leti = m && u < TRAJE;
      if (leti && !zvuk && u > 0.3) {
        zvuk = true;
        Zvuk.efekat('letelica', stegni(-bok / 8, -0.7, 0.7));
        if (!MIRNO.matches) IG.trese = Math.max(IG.trese, 0.14);
      }
      for (const { o, d, y, zaost } of jato) {
        o.visible = !!leti;
        if (!leti) continue;
        // kreću 90 m iza i idu 200 m u sekundi, oko tri puta brže od bolida
        const p = prog + zaost - 22 + u * 50;
        const vija = Math.sin(u * 2.2 + d) * 3;
        const [x, v, z, h] = mesto(p, bok + d + vija, 12 + y + (u / TRAJE) ** 4 * 40);
        o.position.set(x, v, z);
        o.rotation.set(-0.5 * (u / TRAJE) ** 2, h, Math.cos(u * 2.2 + d) * 0.55, 'YXZ');
      }
    });
  }

  if (def.dino) dinosaurusi();

  // Dugovrati dinosaurusi mirno pasu i prebacuju glavu preko puta, a tiranosaurus trči pored bolida dok ne odustane.
  function dinosaurusi() {
    const uz = (i, d) => {
      const j = mod(Math.floor(i), S.N);
      const w = i - Math.floor(i);
      const l = [S.x, S.y, S.z].map(a => a[j] + (a[(j + 1) % S.N] - a[j]) * w);
      return [l[0] - Math.cos(S.h[j]) * d, l[1] - 1.2, l[2] + Math.sin(S.h[j]) * d];
    };
    const zelena = '#6f9a5a';
    const tamna = '#577d48';

    for (const [i, s] of [[86, 1], [208, 1], [386, -1]]) {
      const telo = [
        kugla(5, zelena, { y: 12, sz: 1.5, sy: 0.9, n: 2 }),
        ...[[-2.6, 4], [2.6, 4], [-2.6, -4], [2.6, -4]].map(([x, z]) => valjak(1.2, 1.5, 12, tamna, { x, z, y: 5.4, n: 8 })),
        ...[0, 1, 2, 3].map(q => kugla(3 - q * 0.65, zelena, { y: 11 - q * 1.7, z: -7.5 - q * 3, sz: 1.3 })),
      ];
      // vrat od ramena, u svom sistemu da može da se njiše
      const luk = q => [0, 13 * Math.sin(q * 0.27), 3.6 * q * (0.7 + q * 0.05)];
      const vrat = [0, 1, 2, 3, 4, 5].map(q => cev(luk(q), luk(q + 1), 2 - q * 0.22, q % 2 ? tamna : zelena));
      const [, gy, gz] = luk(6);
      vrat.push(kugla(1.6, zelena, { y: gy, z: gz + 1.4, sz: 1.6, n: 2 }), kugla(1, tamna, { y: gy - 0.4, z: gz + 3.4 }));
      for (const x of [-1.2, 1.2]) vrat.push(kugla(0.34, '#1b1416', { x, y: gy + 0.7, z: gz + 1.8 }));

      const o = new THREE.Group();
      const v = new THREE.Mesh(spoji(vrat), matUkras);
      v.position.set(0, 13.5, 5);
      o.add(new THREE.Mesh(spoji(telo), matUkras), v);
      o.scale.setScalar(1.25);
      o.position.set(...uz(i, s * 38));
      o.rotation.y = S.h[i] + (s * PI) / 2;
      g.add(o);
      zauzeto.push([o.position.x, o.position.z, 15]);
      // čisto i ispred njega, da ga drveće ne zakloni
      for (let q = 2; q < 22; q += 4) {
        const [x, , z] = uz(i - q, s * 24);
        zauzeto.push([x, z, 9]);
      }
      obj.vreme.push(t => {
        v.rotation.y = Math.sin(t * 0.5 + i) * 0.3;
        v.rotation.x = Math.sin(t * 0.8 + i) * 0.06;
      });
    }

    const [od, kraj] = def.dino;
    const strana = -22;
    for (let i = od - 6; i < kraj + 8; i += 3) {
      const [x, , z] = uz(i, strana);
      zauzeto.push([x, z, 8]);
    }
    const koza = '#a8643a';
    const krem = '#d9a56a';
    const r = new THREE.Group();
    const trup = new THREE.Mesh(
      spoji([
        kugla(2, koza, { y: 5.4, sz: 1.5, n: 2 }),
        kugla(1.7, krem, { y: 5, z: 0.7, sz: 1.3 }),
        ...[0, 1, 2, 3, 4].map(q => kugla(1.4 - q * 0.24, koza, { y: 5.4 + q * 0.12, z: -2.6 - q * 1.5, sz: 1.4 })),
        cev([0, 6, 2], [0, 8.4, 3.6], 1.15, koza),
        kutija(2, 1.3, 3.6, koza, { y: 9.3, z: 5 }),
        kutija(1.7, 0.6, 3, krem, { y: 7.9, z: 4.7, rx: 0.28 }),
        ...[-0.75, 0.75].flatMap(x => [
          kugla(0.3, '#ffe14a', { x: x * 1.35, y: 9.8, z: 4.2 }),
          ...[0, 1, 2, 3].map(q => kupa(0.16, 0.6, '#ffffff', { x, y: 8.5, z: 4.4 + q * 0.6, rx: PI, n: 4 })),
          cev([x * 1.7, 5.8, 2.2], [x * 1.7, 4.8, 3.4], 0.24, koza),
        ]),
      ]),
      matUkras,
    );
    const noge = [-1.3, 1.3].map(x => {
      const n = new THREE.Mesh(
        spoji([
          cev([0, 0, 0], [0, -2.4, 0.9], 0.85, koza),
          cev([0, -2.4, 0.9], [0, -4.4, -0.3], 0.5, koza),
          kutija(1.2, 0.5, 2, krem, { y: -4.6, z: 0.4 }),
        ]),
        matUkras,
      );
      n.position.set(x, 4.9, -0.2);
      return n;
    });
    r.add(trup, ...noge);
    r.scale.setScalar(1.7);
    g.add(r);

    let p = od + 4;
    let v = 0;
    let faza = 0;
    let pre = 0;
    let rikao = false;
    obj.vreme.push((t, _, m) => {
      const dt = stegni(t - pre, 0, 0.1);
      pre = t;
      const u = m ? mod(m.prog, S.N) : 0;
      const juri = u > od - 12 && u < kraj;
      if (juri) v += (stegni((u + 11 - p) * 8, 0, 95) - v) * Math.min(1, dt * 3);
      else v += (0 - v) * Math.min(1, dt * 3);
      p = Math.min(kraj, p + (v * dt) / KORAK);
      if (!juri && (u > kraj + 60 || u < od - 60)) {
        p = od + 4;
        rikao = false;
      }
      if (juri && !rikao) {
        rikao = true;
        Zvuk.efekat('rika');
      }
      const f = faza;
      faza += dt * v * 0.2;
      if (juri && v > 8 && Math.floor(f / PI) !== Math.floor(faza / PI)) {
        Zvuk.efekat('korak');
        if (!MIRNO.matches) IG.trese = Math.max(IG.trese, 0.12);
      }
      const j = mod(Math.floor(p), S.N);
      r.position.set(...uz(p, strana));
      const [x, , z] = r.position.toArray();
      r.position.y = visina(x, z) + 0.3 + Math.abs(Math.sin(faza)) * 0.05 * Math.min(12, v);
      r.rotation.y = S.h[j] - (v < 3 ? 1.2 : 0);
      noge.forEach((n, i) => (n.rotation.x = Math.sin(faza + i * PI) * Math.min(0.9, v * 0.05)));
      trup.rotation.x = Math.sin(t * 2) * 0.03 + Math.min(0.16, v * 0.004);
    });
  }

  const poluprecnik = {
    kuca: 7,
    soliter: 9,
    brvnara: 6,
    mesa: 22,
    piramida: 34,
    koliba: 5,
    medenjak: 6,
    radionica: 8,
    brod: 10,
    iglo: 5,
    ostrvo: 8,
    jedrilica: 3,
    hram: 13,
    stub: 8,
    blok: 9,
    svetiliste: 14,
    trupci: 4.1,
    bala: 1.2,
    letece: 12,
    balon: 6,
    oblak: 8,
    duga: 48,
  };

  const zaron = S.elementi.find(e => e.vrsta === 'zaron');
  const pravoSada = PRAZNIK ? def.rekviziti : def.rekviziti.filter(r => r[0] !== 'ledara');

  for (const [naziv, o] of pravoSada) {
    const mesta = [];
    const r = poluprecnik[naziv] || 1.2;

    if (o.niz)
      for (let i = 0; i < S.N; i += Math.max(1, Math.round(o.niz / KORAK)))
        for (const s of [-1, 1]) {
          const d = s * (ZID + S.raz[i] + o.od + (r > 4 ? R() * 2 : 0));
          const x = S.x[i] - Math.cos(S.h[i]) * d;
          const z = S.z[i] + Math.sin(S.h[i]) * d;
          if (r < 4 ? najblizi(x, z)[0] > ZID + 1 : slobodno(x, z, r)) {
            mesta.push([x, S.y[i] - 0.6, z, S.h[i] + (s * PI) / 2, 1]);
            if (r > 4) zauzeto.push([x, z, r]);
          }
        }
    else
      for (let n = 0, pok = 0; n < o.broj && pok < o.broj * 6; pok++) {
        const i = o.dno ? Math.floor(zaron.od + R() * (zaron.do - zaron.od)) : Math.floor(R() * S.N);
        const s = R() < 0.5 ? -1 : 1;
        const d = s * (ZID + S.raz[i] + r + o.od + R() * R() * (o.do - o.od));
        const x = S.x[i] - Math.cos(S.h[i]) * d;
        const z = S.z[i] + Math.sin(S.h[i]) * d;
        if (!slobodno(x, z, r)) continue;
        const y = o.plovi ? -3.2 : o.lebdi ? S.y[i] + (o.iznad ? 3 + R() * o.lebdi : (R() - 0.45) * o.lebdi * 2) : visina(x, z) - 0.2;
        if (def.voda && !def.more && !o.lebdi && y < -3) continue;
        if (r > 4) zauzeto.push([x, z, r]);
        mesta.push([x, y, z, r > 4 ? S.h[i] + (s * PI) / 2 : R() * 6, 0.75 + R() * 0.6]);
        n++;
      }

    grupa(naziv, o, mesta);

    // krug svetla na putu ispod fenjera i reklama
    if ((naziv === 'fenjer' || naziv === 'reklama') && mesta.length) {
      const im = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2),
        new THREE.MeshBasicMaterial({
          map: mekKrug(),
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
        mesta.length,
      );

      const c = new THREE.Color();

      mesta.forEach(([x, y, z, h], i) => {
        im.setMatrixAt(
          i,
          _m.compose(
            _p.set(x + Math.sin(h) * 6.5, y + 0.66, z + Math.cos(h) * 6.5),
            _q.setFromEuler(_e.set(0, h, 0)),
            _s.set(17, 1, 15),
          ),
        );

        im.setColorAt(i, c.set(naziv === 'fenjer' ? '#ffb45e' : ['#ff3fb0', '#3fd8ff', '#9a5cff'][i % 3]));
      });

      im.frustumCulled = false;
      g.add(im);
    }
  }

  if (def.oblaci) {
    const d = [];

    for (let i = 0; i < 16; i++) {
      const u = ((i + R() * 0.7) / 16) * PI * 2;
      const r = 620 + R() * 260;
      const y = 150 + R() * 130;
      const v = 24 + R() * 26;

      for (let j = 0; j < 5; j++)
        d.push(
          kugla(v * (1 - Math.abs(j - 2) * 0.24), def.oblaci, {
            x: Math.cos(u) * r - Math.sin(u) * (j - 2) * v * 0.95,
            z: Math.sin(u) * r + Math.cos(u) * (j - 2) * v * 0.95,
            y: y + R() * v * 0.3,
            sy: 0.5,
            ry: R() * 3,
          }),
        );
    }

    const o = new THREE.Mesh(
      spoji(d),
      new THREE.MeshLambertMaterial({
        vertexColors: true,
        flatShading: true,
        fog: false,
        emissive: def.oblaci,
        emissiveIntensity: 0.42,
      }),
    );

    o.position.set(cx, 0, cz);
    g.add(o);
    obj.vreme.push(t => {
      o.rotation.y = t * 0.003;
    });
  }

  // sijalice na ogradi i svetleći lukovi preko puta
  if (PRAZNIK) {
    const im = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.17), new THREE.MeshBasicMaterial(), S.N * 2);
    const c = new THREE.Color();

    for (let i = 0; i < S.N; i++)
      for (const s of [0, 1]) {
        const o = okvir(S, i, (s ? 1 : -1) * S.zid[i], S.vazduh[i] ? -999 : 1.32);
        im.setMatrixAt(i * 2 + s, _m.makeTranslation(o.x, o.y, o.z));
        im.setColorAt(i * 2 + s, c.set(SIJALICE[i % 5]));
      }

    im.frustumCulled = false;
    g.add(im);
    obj.vreme.push(t => {
      im.material.color.setScalar(0.78 + 0.22 * Math.sin(t * 4));
    });
    const d = [];
    const s = [];
    for (const q of [-1, 1]) {
      for (let j = 0; j < 9; j++)
        d.push(valjak(0.3, 0.3, 1, j % 2 ? '#fff' : CRVENO, { x: q * (ZID + 0.6), y: j + 0.5, n: 8 }));
      d.push(kugla(0.55, ZLATO, { x: q * (ZID + 0.6), y: 9.3 }));
    }

    for (let j = 0; j <= 30; j++) {
      const t = (j / 30) * 2 - 1;
      const y = 8.8 - (1 - t * t) * 1.6;
      d.push(kugla(0.42, j % 2 ? '#1f7a48' : '#2a955a', { x: t * (ZID + 0.4), y, n: 0 }));
      if (j % 2) s.push(kugla(0.26, SIJALICE[(j >> 1) % 5], { x: t * (ZID + 0.4), y: y - 0.45, z: 0.2, n: 0 }));
    }

    s.push(deo(new THREE.OctahedronGeometry(1.1), '#ffe27a', { y: 6.3, sz: 0.4 }));
    const br = Math.floor(S.N / 32) - 1;
    const gde = Array.from({ length: br }, (_, i) => Math.floor(((i + 1) * S.N) / (br + 1))).filter(
      j => !S.el[j] && S.zid[j] === ZID,
    );
    const n = gde.length;

    for (const [q, mat] of [
      [d, matUkras],
      [s, matSija],
    ]) {
      const l = new THREE.InstancedMesh(spoji(q), mat, n);

      for (let i = 0; i < n; i++) {
        const j = gde[i];
        l.setMatrixAt(
          i,
          _m.compose(_p.set(S.x[j], S.y[j], S.z[j]), _q.setFromEuler(_e.set(0, S.h[j], 0)), _s.setScalar(1)),
        );
      }

      l.frustumCulled = false;
      g.add(l);
    }

    // Deda Mrazove sanke kruže iznad staze
    const z = [];
    const zs = [];

    z.push(
      kutija(2, 1, 4, CRVENO, { y: 0.8 }),
      kutija(2.2, 0.3, 4.2, ZLATO, { y: 1.35 }),
      kugla(0.8, CRVENO, { y: 2.1, z: 0.4, n: 2 }),
      kugla(0.45, '#f2c9a8', { y: 3, z: 0.5 }),
      kugla(0.4, '#fff', { y: 2.75, z: 0.8 }),
      kugla(1.1, '#8a5a2f', { y: 2, z: -1.2 }),
    );

    kapa(z, 0.42, 3.35, 0, 0.45);
    for (const x of [-0.9, 0.9]) z.push(cev([x, 0.1, -2.2], [x, 0.1, 2.6], 0.08, ZLATO));

    for (let i = 0; i < 6; i++) {
      const x = i % 2 ? 0.8 : -0.8;
      const Z = 5 + (i >> 1) * 2.8;

      z.push(
        kutija(0.55, 0.8, 1.7, '#8a5a2f', { x, y: 1.4, z: Z }),
        kutija(0.35, 0.45, 0.6, '#9a6a3a', { x, y: 2.1, z: Z + 1 }),
        cev([x, 2.3, Z + 0.9], [x - 0.4, 3, Z + 0.7], 0.05, '#5a3a22'),
        cev([x, 2.3, Z + 0.9], [x + 0.4, 3, Z + 0.7], 0.05, '#5a3a22'),
      );

      if (i > 3) zs.push(kugla(0.15, '#ff2a2a', { x, y: 2.1, z: Z + 1.4 }));
    }

    for (let i = 0; i < 26; i++)
      zs.push(
        kugla(0.12 + 0.1 * (1 - i / 26), '#ffe9a8', {
          x: Math.sin(i * 2.1) * 0.9,
          y: 0.5 + Math.cos(i * 1.7) * 0.6,
          z: -3 - i * 0.8,
          n: 0,
        }),
      );

    const sa = new THREE.Group();
    sa.visible = !def.plafon;
    sa.add(new THREE.Mesh(spoji(z), matUkras), new THREE.Mesh(spoji(zs), matSija));
    sa.scale.setScalar(2.2);
    g.add(sa);

    obj.vreme.push(t => {
      const u = -t * 0.09;
      const r = sir * 0.22;
      sa.position.set(cx + Math.sin(u) * r, 62 + Math.sin(t * 0.5) * 5, cz + Math.cos(u) * r);
      sa.rotation.set(0, u - PI / 2, Math.sin(t * 0.8) * 0.06);
    });
  }

  // start: šahovnica, kapija sa pet svetala, tribine
  const sah = platno(128, 32, (x, w, h) => {
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 4; j++) {
        x.fillStyle = (i + j) % 2 ? '#111' : '#fff';
        x.fillRect(i * 8, j * 8, 8, 8);
      }
  });

  const poz = (o, i, d, v) => {
    const j = mod(i, S.N);
    o.position.set(S.x[j] - Math.cos(S.h[j]) * d, S.y[j] + v, S.z[j] + Math.sin(S.h[j]) * d);
    o.rotation.y = S.h[j];
    g.add(o);
    return o;
  };

  const ls = new THREE.PlaneGeometry(POLA * 2, 3);
  ls.rotateX(-PI / 2);
  poz(new THREE.Mesh(ls, new THREE.MeshLambertMaterial({ map: sah })), 0, 0, 0.05);
  const kap = [];
  for (const q of [-1, 1]) kap.push(kutija(1, 8.5, 1, PRAZNIK ? CRVENO : '#23262c', { x: q * (ZID + 0.8), y: 4.2 }));
  kap.push(kutija(ZID * 2 + 3, 2, 1.2, PRAZNIK ? CRVENO : '#23262c', { y: 9 }));
  if (zima) kap.push(kutija(ZID * 2 + 3.4, 0.4, 1.6, '#fff', { y: 10.1 }));
  kap.push(kutija(8, 1.5, 0.5, '#0c0d10', { y: 7.2, z: -0.6 }));
  poz(new THREE.Mesh(spoji(kap), matUkras), 0, 0, 0);

  const natpis = platno(1024, 96, (x, w, h) => {
    x.fillStyle = PRAZNIK ? CRVENO : '#23262c';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff';
    x.font = 'italic 800 78px "Barlow Condensed",sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText((PRAZNIK ? 'SREĆNI PRAZNICI  ·  ' : '') + imeStaze(def).toUpperCase(), w / 2, h / 2 + 4, w * 0.94);
  });

  const nt = new THREE.PlaneGeometry(20, 1.9);
  nt.rotateY(PI);
  nt.translate(0, 9, -0.62);
  poz(new THREE.Mesh(nt, new THREE.MeshBasicMaterial({ map: natpis })), 0, 0, 0);
  obj.svetla = [];
  for (let i = 0; i < 5; i++) {
    const q = new THREE.SphereGeometry(0.52, 14, 10);
    q.translate((2 - i) * 1.5, 7.2, -0.85);
    obj.svetla.push(poz(new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: '#2a0a0a' })), 0, 0, 0));
  }
  const tr = [];
  const pub = [];

  for (let r = 0; r < 6; r++) {
    tr.push(kutija(30, 1, 1.6, r % 2 ? '#c9d0da' : '#e4e8ee', { y: 1 + r * 0.9, z: -r * 1.6 }));

    for (let i = 0; i < 32; i++)
      if (R() < 0.85) {
        const b = BOJE[Math.floor(R() * 24)];
        const x = -14.5 + i * 0.93;
        pub.push(
          kutija(0.5, 0.8, 0.4, b, { x, y: 1.9 + r * 0.9, z: -r * 1.6 }),
          kugla(0.24, ['#f2c9a8', '#c98d62', '#8a5a3c'][i % 3], { x, y: 2.5 + r * 0.9, z: -r * 1.6, n: 0 }),
        );
        if (PRAZNIK && R() < 0.3) pub.push(kupa(0.26, 0.5, CRVENO, { x, y: 2.85 + r * 0.9, z: -r * 1.6, n: 6 }));
      }
  }

  tr.push(
    kutija(31, 0.4, 11, PRAZNIK ? CRVENO : '#1f5fd0', { y: 10.5, z: -4.5 }),
    kutija(0.5, 10, 0.5, '#8a93a0', { x: -15, y: 5, z: -9 }),
    kutija(0.5, 10, 0.5, '#8a93a0', { x: 15, y: 5, z: -9 }),
  );
  const gt = spoji(tr);
  const gp = spoji(pub);
  const publika = [];

  for (const [i, s] of [[-14, 1], [-5, 1], [-14, -1], [-5, -1], [6, 1], [6, -1]])
    for (const q of [gt, gp]) {
      const o = poz(new THREE.Mesh(q, matUkras), i, s * (ZID + 2.5), -0.4);
      o.rotation.y += (s * PI) / 2;
      if (q === gp) publika.push(o);
    }

  if (ime) {
    // transparent navijača na krovu svake tribine
    const tt = platno(1024, 96, (x, w, h) => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, w, h);
      x.fillStyle = CRVENO;
      x.fillRect(0, 0, w, 7);
      x.fillRect(0, h - 7, w, 7);
      x.font = 'italic 800 76px "Barlow Condensed",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(ime + ' JE ŠAMPION!', w / 2, h / 2 + 4, w * 0.94);
    });

    const mt = new THREE.MeshBasicMaterial({ map: tt });

    for (const [i, s] of [[-14, 1], [-5, 1], [-14, -1], [-5, -1], [6, 1], [6, -1]]) {
      const o = poz(
        new THREE.Mesh(new THREE.PlaneGeometry(26, 2.4).translate(0, 9.7, 1.1), mt),
        i,
        s * (ZID + 2.5),
        -0.4,
      );

      o.rotation.y += (s * PI) / 2;
    }
  }

  obj.vreme.push(t => publika.forEach((o, i) => (o.scale.y = 1 + Math.abs(Math.sin(t * 5 + i * 1.3)) * 0.035)));
  // svetlo
  const [sb, sj, sm] = def.sunce;
  const sun = new THREE.DirectionalLight(sb, sj * 1.22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -26;
  sc.right = sc.top = 26;
  sc.near = 1;
  sc.far = 160;
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.03;
  obj.sunce = sun;
  obj.smer = new THREE.Vector3(...sm).normalize();
  const nebeska = new THREE.HemisphereLight(def.ambijent[0], def.ambijent[1], def.ambijent[2] * 0.86);
  g.add(sun, sun.target, nebeska);

  if (def.mrak) {
    // u mračnom delu pećine svetlo se ugasi, a bolid upali farove; svetlo postoji od početka, da se senčenje ne pravi u vožnji
    const far = new THREE.SpotLight('#fff1cf', 0, 150, 0.5, 0.6, 1);
    g.add(far, far.target);
    let mrak = 0;
    let pre = 0;
    obj.vreme.push((t, _, m) => {
      const u = m && def.mrak.some(([a, b]) => m.i >= a && m.i <= b);
      mrak += (+!!u - mrak) * Math.min(1, Math.max(0, t - pre) * 2.5);
      pre = t;
      nebeska.intensity = def.ambijent[2] * 0.86 * (1 - 0.86 * mrak);
      sun.intensity = sj * 1.22 * (1 - 0.94 * mrak);
      far.intensity = 340 * mrak;
      if (!m) return;
      const a = okvir(S, m.prog, m.d, 1.6 + m.leti);
      const b = okvir(S, m.prog + 9, m.d * 0.7, 0);
      far.position.set(a.x, a.y, a.z);
      far.target.position.set(b.x, b.y, b.z);
    });
  }
  obj.nebo = napraviNebo(def.nebo, def.sunce, def);
  g.add(obj.nebo);
  obj.magla = new THREE.Fog(...def.magla);
  const pad =
    def.pad ||
    (def.id === 'planina' || def.id === 'pol' || (PRAZNIK && def.id !== 'svemir') ? 'sneg' : null);
  if (pad) {
    obj.pad = napraviPadavine(pad, (pad === 'sneg' && !zima) || (def.pad && !def.lava) ? 350 : 1100);
    g.add(obj.pad);
  }

  obj.osvezi = (t, kam, r, m) => {
    obj.nebo.position.copy(kam.position);
    obj.nebo.material.uniforms.t.value = t;

    if (obj.pad) {
      const u = obj.pad.material.uniforms;
      u.t.value = t;
      u.k.value.copy(kam.position);
      u.r.value = r;
    }

    obj.vreme.forEach(f => f(t, kam, m));
  };

  return obj;
}

function baciStazu(o) {
  o.g.traverse(q => {
    if (q.isMesh || q.isPoints) {
      q.geometry.dispose();
      if (q.material !== matUkras && q.material !== matSija) {
        if (q.material.map !== _krug) q.material.map?.dispose();
        q.material.dispose();
      }
      if (q.isInstancedMesh) q.dispose();
    }
  });

  o.sunce.shadow.map?.dispose();
  o.g.removeFromParent();
}
