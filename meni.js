// Meniji: početak, izbor trke, garaža, salon, podešavanja, rezultati.
const GRUPE = [
  ['Snaga', [], 'motor'],
  ['Boje', ['boja1', 'boja2', 'boja3', 'lak', 'sara', 'broj', 'nalepnice'], 'boje'],
  [
    'Karoserija',
    ['nos', 'krilaP', 'krilaZ', 'krilaBoja', 'bokovi', 'poklopac', 'halo', 'pod', 'izduv', 'ogledala', 'visina', 'zvuk'],
    'bolid',
  ],
  ['Točkovi', ['felne', 'felneBoja', 'gume', 'gumeBoja'], 'gume'],
  ['Vozač', ['kaciga', 'kacigaBoja', 'odelo'], 'vozac'],
  ['Ukrasi', ['ukrasG', 'ukrasN', 'lampice', 'neon', 'trag'], 'ukrasi'],
];

// Slike uz dugmad, da se snađe i dete koje još ne čita.
const TOCAK =
  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/>' +
  '<path d="M12 3v6.400M12 14.600V21M3 12h6.400M14.600 12H21"/>';

const SLIKE = {
  vozi: '<path d="M7 4.500l12 7.500-12 7.500z"/>',
  garaza:
    '<path d="M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940l-3.760 3.760z"/>',
  bolid:
    '<circle cx="6.500" cy="16" r="2.700"/><circle cx="17.500" cy="16" r="2.700"/>' +
    '<path d="M9.200 16.500h5.600M3.800 15L2 14.500l6-3 3-3h2.500l1.500 3 5 .5v2.500M21.500 6.500v5M19 7h2.500"/>',
  izazovi: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.600"/><path d="M12 12v.1"/>',
  sampionat:
    '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.500c0 3 1.500 4.500 4 4.500M17 5.500h3.500c0 3-1.500 4.500-4 4.500M12 14v4M8 20.500h8M9.500 18h5"/>',
  podesavanja:
    '<path d="M4 7.500h7M17 7.500h3M4 16.500h3M13 16.500h7"/><circle cx="14" cy="7.500" r="2.600"/>' +
    '<circle cx="10" cy="16.500" r="2.600"/>',
  motor: '<path d="M13 2.500L5 13.500h6l-1 8 8.500-11.500h-6z"/>',
  gume: TOCAK,
  kocnice: '<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5.500M12 16.300v.1"/>',
  boje: '<path d="M12 3c3.800 4.200 6.500 7.600 6.500 11.300a6.500 6.500 0 0 1-13 0C5.500 10.600 8.200 7.200 12 3z"/>',
  vozac:
    '<path d="M20.500 14.500a8.500 8.500 0 1 0-16.500 0v3a2 2 0 0 0 2 2h8l2-4.500z"/>' +
    '<path d="M20 9.800h-7a2.500 2.500 0 0 0 0 5h7.500"/>',
  ukrasi: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200-5.600-3-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',
};

const slika = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${SLIKE[n]}</svg>`;
// pehar po mestu; od četvrtog mesta nadalje ostaje prazan
const salica = m => `<i class="salica ${MEDALJE[m] || ''}">${slika('sampionat')}</i>`;

// Klizač menja S.pod[id]; isti je u podešavanjima i u pauzi.
const klizac = (id, ime, a, b, k) =>
  `<label class="red"><span>${ime}</span><input type="range" data-pod="${id}" min="${a}" max="${b}" step="${k}" ` +
  `value="${S.pod[id]}" style="--p:${((S.pod[id] - a) / (b - a)) * 100}%"></label>`;
const klizacNagiba = () =>
  S.pod.upravljanje === 'nagib' ? klizac('osetljivost', 'Osetljivost nagiba', 0.5, 2, 0.1) : '';
const klizaciZvuka = () => klizac('zvuk', 'Zvuk', 0, 1, 0.05) + klizac('muzika', 'Muzika', 0, 1, 0.05);

const cenaHtml = c => `<i class="nov"></i>${novcem(c)}`;
// gleda: zaključana staza ili kup; vozi: ekran na koji iz garaže vodi „Vozi“
const M = { ekran: 'glavni', grupa: 0, salon: 0, proba: null, gleda: null, vozi: null };

const KATANAC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const katanac = d => `<i class="katanac">${KATANAC}${d.uslov ? `${brojPehara()} od ${d.uslov}` : 'Zaključano'}</i>`;
const sledecaStaza = () => STAZE.find(d => !otkljucana(d));

const PEHARA = n => (n % 10 === 1 && n % 100 !== 11 ? 'pehar' : 'pehara');
const PUTANJE = {};
const putanjaZa = d => (PUTANJE[d.id] ||= obris(d));

const imeOpcije = (id, v) => {
  const k = kat(id);
  return k.tip === 'boja' ? k.ime.toLowerCase() : k.opcije[v][0].toLowerCase();
};

const cist = s => String(s).replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[z]);

const SILUETA =
  '<svg viewBox="0 0 24 24" aria-hidden="true">' +
  '<path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 3.600-6 8-6s8 2 8 6"/></svg>';

const likHtml = () =>
  `<span class="lik">${S.vozac.slika ? `<img src="${cist(S.vozac.slika)}" alt="">` : SILUETA}</span>`;

function legitimacija() {
  const v = S.vozac;
  const n = [0, 0, 0, 0];
  for (const p of Object.values(S.pehari)) for (const m of Object.values(p)) if (m < 4) n[m]++;

  return (
    `<button class="legitimacija" data-a="idi" data-v="vozac" aria-label="Moj vozač">${likHtml()}` +
    `<span><b>${cist(v.ime) || 'Moj vozač'}</b>` +
    (v.ime || v.slika
      ? `<i class="pehari">${[1, 2, 3].map(i => `<i class="${MEDALJE[i]}">${n[i]}</i>`).join('')}</i>`
      : '<small>Dodaj ime i sliku</small>') +
    `</span><em>${izgledSada().broj}</em></button>`
  );
}

const novacHtml = () => `<div class="novac"><i class="nov"></i><b>${novcem(S.novac)}</b></div>`;

const traka2 = (naslov, opis = '') =>
  `<header><button class="nazad" data-a="nazad" aria-label="Nazad"><svg viewBox="0 0 24 24">` +
  `<path d="M15 5l-7 7 7 7"/></svg></button><h2>${naslov}</h2>${opis}${novacHtml()}</header>`;

function slicica(d) {
  const P = putanjaZa(d);
  const a = Math.min(...P.x);
  const b = Math.max(...P.x);
  const c = Math.min(...P.z);
  const e = Math.max(...P.z);
  const r = 84 / Math.max((b - a) / 1.7, e - c);

  const t = P.x
    .map((x, i) =>
      i % 4 ? '' : `${(100 - (x - (a + b) / 2) * r).toFixed(1)},${(78 - (P.z[i] - (c + e) / 2) * r).toFixed(1)}`,
    )
    .filter(Boolean)
    .join(' ');

  return (
    `<i class="predeo${otkljucana(d) ? '' : ' zakljucan'}" style="background:linear-gradient(${d.nebo[0]},${d.nebo[1]} 60%,${d.nebo[2]})">` +
    `<img src="${slikaStaze(d.id)}" alt=""><svg viewBox="0 0 200 156" aria-hidden="true">` +
    `<polygon points="${t}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="20" stroke-linejoin="round"/>` +
    `<polygon points="${t}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/></svg></i>`
  );
}

const biraj = (ime, vr, sad, a, natpis = '') =>
  `<div class="biraj" role="group" aria-label="${ime}">${natpis}` +
  vr.map(([v, t]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${v === sad}">${t}</button>`).join('') +
  `</div>`;

const MEDALJE = ['', 'zlato', 'srebro', 'bronza'];

const pehari = (p = {}) => {
  return (
    `<i class="pehari salice" role="img" aria-label="` +
    TEZINE.map((t, i) => t.ime + ': ' + (p[i] ? p[i] + '. mesto' : 'nije voženo')).join(', ') +
    `">` +
    TEZINE.map((t, i) => salica(p[i])).join('') +
    `</i>`
  );
};

const ciljBolid = () => {
  const naj = Math.max(...Object.keys(S.kola).map(id => bolidPo(id).cena));
  return BOLIDI.find(q => !S.kola[q.id] && q.cena > naj) || BOLIDI.find(q => !S.kola[q.id]);
};

const nivo = id => S.nadogradnje[S.izabran]?.[id] || 0;

const dostupna = () =>
  NADOGRADNJE.find(q => nivo(q.id) < NIVOA && S.novac >= cenaNadogradnje(bolidPo(S.izabran), nivo(q.id)));

function sledeciBolid(b = ciljBolid(), dugme = true) {
  // koliko je blizu sledeći bolid i šta može da se kupi odmah
  const n = dostupna();
  const d = sledecaStaza();

  return (
    (dugme && b && !S.kola[b.id] && S.novac >= b.cena
      ? `<button class="novo bolidZa" data-a="uSalon" data-v="${b.id}">${slika('bolid')}Imaš za novi bolid: ${b.ime}</button>`
      : b && !S.kola[b.id]
      ? `<div class="mera cilj"><span>${b.ime}</span><i>` +
        `<i style="width:${Math.min(100, (S.novac / b.cena) * 100)}%"></i></i><b>` +
        (S.novac >= b.cena ? 'Možeš da ga kupiš!' : 'fali ' + novcem(b.cena - S.novac)) +
        `</b></div>`
      : '') + (n ? `<p>Imaš za nadogradnju: <b>${n.ime.toLowerCase()}</b></p>` : '') +
    (d ? `<p>${d.ime}: još ${d.uslov - brojPehara()} ${PEHARA(d.uslov - brojPehara())}</p>` : '')
  );
}

function nadogradnjaHtml(q) {
  const n = nivo(q.id);
  const c = n < NIVOA ? cenaNadogradnje(bolidPo(S.izabran), n) : 0;

  return (
    `<section class="nadogradnja">${slika(q.id)}<div><h4>${q.ime}</h4><p>${q.opis}</p>` +
    `<div class="nivoi" role="img" aria-label="Nivo ${n} od ${NIVOA}">` +
    Array.from({ length: NIVOA }, (_, i) => `<i class="${i < n ? 'pun' : ''}"></i>`).join('') +
    `</div></div>` +
    `<button class="veliko" data-a="nadogradi" data-v="${q.id}" ${!c || S.novac < c ? 'disabled' : ''}>${c ? cenaHtml(c) : 'Najviše'}</button></section>`
  );
}

const slikaStaze = id => `slike/${id}${PRAZNIK ? '' : '-obicno'}.jpg`;

// p: pehari na izabranoj stazi, da se uz svaku težinu vidi šta je tu već osvojeno
const podnozje = (dugmad, p = {}) =>
  `<footer>` +
  biraj(
    'Težina',
    TEZINE.map((q, i) => [i, q.ime + (p[i] < 4 ? salica(p[i]) : '')]),
    S.trka.tezina,
    'tezina',
  ) +
  biraj(
    'Broj krugova',
    [[2, 2], [3, 3], [5, 5]],
    S.trka.krugova,
    'krugova',
    '<span>Krugova</span>',
  ) +
  `<div class="voznje">${dugmad}</div></footer>`;

function ekipaKupa(K) {
  const l = protivnici(slucaj(K.seme), TEZINE[K.tezina], S.vozac.porodica.filter(Boolean));
  l.splice(IGRAC, 0, { ime: imeVozaca() || 'Ti', izgled: izgledSada() });
  return l;
}

const EKRANI = {
  izazovi: () =>
    `<div class="ploca">${traka2('Izazovi')}<div class="delovi">` +
    S.izazovi
      .map(a => {
        const q = izazovPo(a.id);

        return (
          `<section class="izazov"><h4>${q.opis}</h4><b class="skup">` +
          `<i class="nov"></i>${novcem(nagradaIzazova(q, S.izazova))}</b><div class="mera">` +
          `<span>${a.n} od ${q.cilj}</span><i>` +
          `<i style="width:${(a.n / q.cilj) * 100}%"></i></i></div></section>`
        );
      })
      .join('') +
    `${sledeciBolid()}<p>Ispunjeno: ${S.izazova}. Napredak se računa kad završiš trku, a nagrade rastu.</p></div></div>`,
  glavni: () =>
    `<div class="glavni"><h1>${PRAZNIK ? 'Praznični<br>gran pri' : 'Gran pri'}</h1><nav>` +
    `<button class="veliko" data-a="idi" data-v="trka">${slika('vozi')}Vozi</button>` +
    `<button data-a="idi" data-v="kup" class="${S.sampionat ? 'novo' : ''}">${slika('sampionat')}Šampionat</button>` +
    `<button data-a="idi" data-v="garaza" class="${dostupna() ? 'novo' : ''}">${slika('garaza')}Garaža</button>` +
    `<button data-a="idi" data-v="salon" class="${S.novac >= ciljBolid()?.cena ? 'novo' : ''}" aria-label="Salon bolida">${slika('bolid')}Salon</button>` +
    `<button data-a="idi" data-v="izazovi">${slika('izazovi')}Izazovi</button>` +
    `<button data-a="idi" data-v="podesavanja">${slika('podesavanja')}Podešavanja</button></nav></div>${novacHtml()}${legitimacija()}`,
  vozac: () => {
    const v = S.vozac;

    return (
      `<div class="ploca">${traka2('Moj vozač')}<div class="delovi">` +
      `<p>Sve ostaje samo na ovom telefonu i nikad se ne šalje na internet.</p>` +
      (M.kadar
        ? `<section class="kadar">` +
          `<canvas id="kadar" width="360" height="360" aria-label="Prevuci sliku da je namestiš"></canvas>` +
          `<div><p>Prevuci sliku prstom da lice bude u sredini.</p>` +
          `<label for="uvecaj">Uvećaj<input type="range" id="uvecaj" min="1" max="4" step=".02" value="${M.kadar.z}"></label>` +
          `<button class="veliko" data-a="slikaDa">Sačuvaj sliku</button>` +
          `<button data-a="slikaNe">Odustani</button></div></section>`
        : `<section class="red slika">${likHtml()}<div>` +
          `<label class="dugme" for="slikaIn">${v.slika ? 'Promeni sliku' : 'Dodaj sliku'}` +
          `<input type="file" id="slikaIn" accept="image/*"></label>${v.slika ? '<button data-a="slikaBrisi">Ukloni</button>' : ''}</div></section>`) +
      `<label class="polje" for="v-ime">Ime vozača<input id="v-ime" data-vozac="ime" maxlength="12" ` +
      `autocomplete="off" value="${cist(v.ime)}"></label><label class="polje" ` +
      `for="v-broj">Omiljeni broj<input id="v-broj" data-vozac="broj" type="number" ` +
      `inputmode="numeric" min="1" max="99" value="${izgledSada().broj}"></label><section>` +
      `<h4>Protiv koga se trka</h4>` +
      `<p>Upiši mamu, tatu, baku ili drugare. Prazna polja popunjavaju Mile Turbo i ekipa.</p>` +
      `<div class="porodica">` +
      [0, 1, 2, 3, 4, 5]
        .map(
          i =>
            `<input data-vozac="porodica" data-i="${i}" maxlength="14" autocomplete="off" aria-label="Protivnik ${i + 1}" placeholder="${['Mama', 'Tata', 'Baka', 'Deka', 'Drug', 'Drugarica'][i]}" value="${cist(v.porodica[i] || '')}">`,
        )
        .join('') +
      `</div></section><section><h4>Poruka iznenađenja</h4>` +
      (v.poruka
        ? '<p>Sačuvana je i čeka sledeću pobedu. Ovde se ne vidi, da iznenađenje ostane tajna.</p>' +
          '<button data-a="porukaBrisi">Napiši novu</button>'
        : '<p>Pojaviće se jednom, posle sledeće pobede.</p>' +
          '<textarea id="v-poruka" maxlength="160" rows="3" aria-label="Poruka iznenađenja">' +
          cist(M.nacrt || '') +
          '</textarea><button data-a="porukaDa">Sačuvaj poruku</button>') +
      `</section></div></div>`
    );
  },
  trka: () => {
    const t = S.trka;
    const z = TEZINE[t.tezina];
    const zak = M.gleda && stazaPo(M.gleda);

    return (
      `<div class="ceo">` +
      traka2(
        'Izaberi trku',
        zak
          ? `<p><b>${zak.ime}</b> se otključava sa ${zak.uslov} pehara. Pehar je svako mesto među prva tri, posebno za svaku stazu i težinu. Fali ti ${zak.uslov - brojPehara()}.</p>`
          : `<p>${z.opis}. Pobeda donosi <b>${novcem(nagrada(1, t.tezina, 0, t.krugova).plasman)}</b></p>`,
      ) +
      `<div class="staze">` +
      STAZE.map(
        d =>
          `<button class="staza" data-a="staza" data-v="${d.id}" aria-pressed="${d.id === (M.gleda || t.staza)}">${slicica(d)}${otkljucana(d) ? pehari(S.pehari[d.id]) : katanac(d)}` +
          `<span><b>${imeStaze(d)}</b>` +
          `<small>${S.rekordi[d.id] ? 'Najbolji krug ' + vreme(S.rekordi[d.id]) : d.opis}</small></span></button>`,
      ).join('') +
      `</div>` +
      podnozje(
        zak
          ? `<button class="veliko" data-a="otkljucaj" ${S.novac < zak.cena ? 'disabled' : ''}>` +
              (S.novac < zak.cena
                ? `Cena ${novcem(zak.cena)}, fali ${novcem(zak.cena - S.novac)}`
                : 'Otključaj za ' + novcem(zak.cena)) +
              '</button>'
          : '<button data-a="slobodno">Slobodna vožnja</button><button class="veliko" data-a="kreni">Kreni</button>',
        zak ? {} : S.pehari[t.staza],
      ) +
      `</div>`
    );
  },
  kup: () => {
    const K = S.sampionat;
    const t = S.trka;

    if (!K)
      return (
        `<div class="ceo">` +
        traka2('Šampionat', '<p>Sabiraj bodove kroz sve trke. Prva tri dižu pehar!</p>') +
        `<div class="staze">` +
        KUPOVI.map(
          q =>
            `<button class="staza kup" data-a="kup" data-v="${q.id}" aria-pressed="${q.id === (M.gleda || t.kup)}">` +
            `<i class="predeo${kupOtkljucan(q) ? '' : ' zakljucan'}">${q.staze.map(s => `<img src="${slikaStaze(s)}" alt="">`).join('')}</i>${kupOtkljucan(q) ? pehari(S.kupovi[q.id]) : katanac(q)}` +
            `<span><b>${q.ime}</b><small>${q.opis}</small></span></button>`,
        ).join('') +
        `</div>${podnozje(M.gleda ? '<button class="veliko" disabled>Prvo otključaj sve njegove staze</button>' : '<button class="veliko" data-a="kreniKup">Kreni</button>', M.gleda ? {} : S.kupovi[t.kup])}</div>`
      );

    const q = kupPo(K.id);
    const kraj = krajKupa(K);
    const red = poredakKupa(K);
    const kola = ekipaKupa(K);
    const m = red.indexOf(IGRAC) + 1;

    return (
      `<div class="ploca">${traka2(q.ime)}<div class="delovi"><div class="etape">` +
      q.staze
        .map(
          (s, i) =>
            `<i class="${i < K.trka ? 'bila' : i === K.trka ? 'sada' : ''}">` +
            `<img src="${slikaStaze(s)}" alt="">${imeStaze(STAZE.find(d => d.id === s))}</i>`,
        )
        .join('') +
      `</div><p>` +
      (kraj
        ? m === 1
          ? '<b>Šampionat je tvoj!</b>'
          : `<b>${m}. mesto u šampionatu</b>`
        : `Trka ${K.trka + 1} od ${q.staze.length}, ${TEZINE[K.tezina].ime.toLowerCase()}`) +
      `</p><ol class="tabela">` +
      red
        .map(
          (k, i) =>
            `<li class="${k === IGRAC ? 'ti' : ''}"><b>${i + 1}</b><span>${cist(kola[k].ime)}</span>` +
            `<small>${K.bodovi[k]}</small></li>`,
        )
        .join('') +
      `</ol></div><div class="kupi">` +
      (kraj
        ? `${m < 4 ? '<button data-a="dodela">Pogledaj dodelu</button>' : ''}` +
          `<button class="veliko" data-a="noviKup">Novi šampionat</button>`
        : `<button data-a="odustaniKup">${M.sigurno ? 'Sigurno?' : 'Odustani'}</button>` +
          `<button class="veliko" data-a="kreniKup">${K.trka ? 'Sledeća trka' : 'Prva trka'}</button>`) +
      `</div></div>`
    );
  },
  garaza: () => {
    const k = { ...izgledSada(), ...(M.proba ? { [M.proba.id]: M.proba.v } : {}) };

    return (
      `<div class="ploca">${traka2(bolidPo(S.izabran).ime)}<div class="grupe">` +
      GRUPE.map(
        ([n, , s], i) =>
          `<button data-a="grupa" data-v="${i}" aria-pressed="${i === M.grupa}">${slika(s)}${n}</button>`,
      ).join('') +
      `</div><div class="delovi">` +
      (M.grupa
        ? GRUPE[M.grupa][1].map(id => deoHtml(kat(id), k)).join('')
        : NADOGRADNJE.map(nadogradnjaHtml).join('')) +
      `</div>` +
      (M.proba
        ? `<div class="kupi"><p>Isprobavaš: ${imeOpcije(M.proba.id, M.proba.v)}</p>` +
          `<button data-a="odustani">Vrati</button>` +
          `<button class="veliko" data-a="kupi" ${S.novac < M.proba.c ? 'disabled' : ''}>` +
          (S.novac < M.proba.c ? 'Fali ' + novcem(M.proba.c - S.novac) : 'Kupi za ' + novcem(M.proba.c)) +
          `</button></div>`
        : '') +
      `</div><nav class="scena"><button data-a="idi" data-v="salon">${slika('bolid')}Salon</button>` +
      `<button class="veliko" data-a="naStazu">${slika('vozi')}Vozi</button></nav>`
    );
  },
  salon: () => {
    const b = BOLIDI[M.salon];
    const ima = S.kola[b.id];
    const q = snaga(b, (ima && S.nadogradnje[b.id]) || {});
    const izabran = S.izabran === b.id;
    const moj = snaga(bolidPo(S.izabran), S.nadogradnje[S.izabran]);
    const slabiji = ['v', 'a', 'g', 'b'].some(o => q[o] < moj[o]);

    // traka do manje vrednosti, pa razlika: zeleno je koliko je ovaj bolji od bolida koji se sada vozi
    const s = (n, o, a, z) => {
      const p = x => Math.round(18 + (82 * (x - a)) / (z - a));
      const d = p(q[o]) - p(moj[o]);
      return (
        `<div class="mera"><span>${n}</span><i><i style="width:${Math.min(p(q[o]), p(moj[o]))}%"></i>` +
        `<i class="${d > 0 ? 'vise' : 'manje'}" style="width:${Math.abs(d)}%"></i></i></div>`
      );
    };

    return (
      `<div class="ploca salon">${traka2('Salon bolida')}<div class="bolid">` +
      `<div><h3>${b.ime}</h3>` +
      `<div class="kolona" role="img" aria-label="Bolid ${M.salon + 1} od ${BOLIDI.length}, imaš ih ${Object.keys(S.kola).length}">` +
      BOLIDI.map((w, i) => `<i class="${S.kola[w.id] ? 'ima' : ''}${i === M.salon ? ' sada' : ''}"></i>`).join('') +
      `</div><p>Klasa ${b.klasa} od 5${izabran ? ', tvoj izbor' : ima ? '' : `, cena ${novcem(b.cena)}`}</p></div><button data-a="salon" data-v="-1" aria-label="Prethodni bolid">` +
      `<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>` +
      `<button data-a="salon" data-v="1" aria-label="Sledeći bolid">` +
      `<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>` +
      `<div class="mere">${s(`Brzina ${Math.round(q.v * 3.6)} km/h`, 'v', 72, 100)}${s('Ubrzanje', 'a', 18.5, 31.5)}${s('Držanje', 'g', 40, 59.5)}${s('Kočnice', 'b', 38, 67.5)}` +
      (izabran
        ? ''
        : `<p class="razlika"><span>Bolje od tvog bolida</span>${slabiji ? '<span class="manje">Slabije</span>' : ''}</p>`) +
      `</div>` +
      (izabran
        ? `<div class="kupi"><button data-a="idi" data-v="garaza">Garaža</button>` +
          `<button class="veliko" data-a="naStazu">${slika('vozi')}Vozi</button></div>`
        : ima
        ? `<button class="veliko" data-a="vozi">Izaberi</button>`
        : `<div class="kupi">` +
          (S.probano[b.id] ? '' : '<button data-a="probaj">Probaj besplatno</button>') +
          `<button class="veliko" data-a="kupiBolid" ${S.novac < b.cena ? 'disabled' : ''}>` +
          (S.novac < b.cena ? 'Fali ' + novcem(b.cena - S.novac) : 'Kupi za ' + novcem(b.cena)) +
          `</button></div>`) +
      `</div>`
    );
  },
  podesavanja: () => {
    const p = S.pod;
    const pr = (id, ime, op, v) =>
      `<label class="red" for="${id}"><span>${ime}<small>${op}</small></span>` +
      `<input type="checkbox" id="${id}" ${v ? 'checked' : ''}></label>`;

    return (
      `<div class="ploca">${traka2('Podešavanja')}<div class="delovi"><h4>Skretanje</h4>` +
      biraj(
        'Skretanje',
        [['nagib', 'Naginjanje telefona'], ['dodir', 'Volan na ekranu']],
        p.upravljanje,
        'upravljanje',
      ) +
      (p.upravljanje === 'nagib'
        ? klizacNagiba() + pr('obrni', 'Obrni smer nagiba', 'Ako bolid skreće na pogrešnu stranu', p.obrni)
        : '') +
      `<h4>Vožnja</h4>` +
      pr(
        'pomoc',
        'Pomoć pri vožnji',
        'Jače ispravlja bolid duž puta, a na nivou Lako i sam koči i lakše ostaje na putu',
        p.pomoc,
      ) +
      pr('autoGas', 'Automatski gas', 'Vozi sam, ti skrećeš i kočiš', p.autoGas) +
      `<h4>Zvuk i muzika</h4>${klizaciZvuka()}` +
      `<h4>Čuvanje napretka</h4>` +
      `<p>Safari može da obriše napredak kad se igra ne otvori sedam dana. Zato dodaj igru na početni ekran, a napredak prenesi: ovde ga kopiraj, pa ga u igri sa ikonice nalepi. U kopiji su i ime i slika, zato je ne šalji drugima.</p>` +
      `<button data-a="kopiraj">Kopiraj napredak</button>` +
      `<textarea id="v-kopija" rows="2" aria-label="Kopija napretka" placeholder="Ovde nalepi kopiju">${cist(M.kopija || '')}</textarea>` +
      `<button data-a="vrati">${M.sigurno ? 'Sigurno? Sadašnji napredak se briše' : 'Vrati napredak'}</button>` +
      `<h4>Tastatura na računaru</h4>` +
      `<p>Strelice ili WASD za vožnju, Shift za turbo, razmaknica za moć, C za kameru.</p>` +
      `<h4>Počni ispočetka</h4>` +
      `<p>Briše novac, bolide, nadogradnje, pehare, rekorde, duhove i otključane staze. Ime, slika i podešavanja ostaju. Ovo ne može da se poništi, zato prvo dodirni „Kopiraj napredak“.</p>` +
      `<label class="polje" for="v-obrisi">Za brisanje upiši OBRIŠI` +
      `<input id="v-obrisi" maxlength="10" autocomplete="off"></label>` +
      `<button data-a="obrisiNapredak">Obriši napredak</button></div></div>`
    );
  },
};

function deoHtml(d, k) {
  const v = k[d.id];

  const tek =
    d.tip === 'broj'
      ? `<label class="broj" for="brojIn">` +
        `<input id="brojIn" data-vozac="broj" type="number" inputmode="numeric" min="1" max="99" value="${v}"></label>`
      : d.tip === 'boja'
        ? `<div class="boje">` +
          (d.bez
            ? `<button data-a="deo" data-id="${d.id}" data-v="" aria-pressed="${v === ''}" class="bez" aria-label="Bez"></button>`
            : '') +
          BOJE.map(
            (b, i) =>
              `<button data-a="deo" data-id="${d.id}" data-v="${b}" aria-pressed="${v === b}" class="${cena(d.id, b) ? 'zaklj' : ''}" style="--b:${b}" aria-label="Boja ${i + 1}"></button>`,
          ).join('') +
          `<label class="${cena(d.id, '#000001') ? 'zaklj ' : ''}svoja" aria-label="Svoja boja">` +
          `<input type="color" data-boja="${d.id}" value="${v || '#ffffff'}"></label></div>`
        : `<div class="opcije">` +
          d.opcije
            .map(([n], i) => {
              const c = cena(d.id, i);
              return `<button data-a="deo" data-id="${d.id}" data-v="${i}" aria-pressed="${v === i}">${n}${c ? `<small class="${S.novac < c ? 'skupo' : ''}">${novcem(c)}</small>` : ''}</button>`;
            })
            .join('') +
          `</div>`;

  return `<section><h4>${d.ime}</h4>${tek}</section>`;
}

let stariKljuc = '';
let stariNovac = S.novac;

function crtaj() {
  const e = $('meni');
  const sk = e.querySelector('.delovi')?.scrollTop;
  const sx = e.querySelector('.staze')?.scrollLeft;
  const isti = stariKljuc === M.ekran + M.grupa;
  const istiEkran = stariKljuc.startsWith(M.ekran);
  stariKljuc = M.ekran + M.grupa;
  e.innerHTML = EKRANI[M.ekran]();
  e.hidden = false;
  if (!istiEkran) e.querySelector('.ploca')?.classList.add('ulaz');
  if (stariNovac !== S.novac) e.querySelector('.novac')?.classList.add('promena');
  stariNovac = S.novac;
  if (isti && sk) e.querySelector('.delovi').scrollTop = sk;
  const st = e.querySelector('.staze');
  if (st)
    istiEkran
      ? (st.scrollLeft = sx)
      : (st.scrollLeft = st.querySelector('[aria-pressed=true]').offsetLeft - st.offsetLeft - 16);
  const us = innerWidth < innerHeight;
  const p = !!e.querySelector('.ploca');
  GAR.cx = us ? 0 : p ? 0.23 : M.ekran === 'glavni' ? -0.16 : 0;
  GAR.cy = us ? (p ? 0.25 : M.ekran === 'glavni' ? -0.04 : 0) : 0;
  GAR.cd = p ? 7.4 : 8.2;
  if (M.kadar && M.ekran === 'vozac') crtajKadar();
}

function osveziBolid() {
  if (M.ekran === 'salon') {
    const b = BOLIDI[M.salon];
    prikaziBolid({ ...svojIzgled(b), ...S.kola[b.id] }, b);
  } else prikaziBolid({ ...izgledSada(), ...(M.proba ? { [M.proba.id]: M.proba.v } : {}) }, bolidPo(S.izabran));
}

function probaj(id, v) {
  const c = cena(id, v);

  if (c) M.proba = { id, v, c };
  else {
    M.proba = null;
    S.kola[S.izabran] = { ...izgledSada(), [id]: v };
    sacuvaj();
  }

  if (id === 'zvuk') Zvuk.probaMotora(v, S.izabran);
  else Zvuk.efekat('klik');
  osveziBolid();
  crtaj();
}

function idi(e) {
  const bio = M.ekran;
  M.ekran = e;
  M.proba = M.kadar = M.sigurno = M.gleda = null;
  if (e === 'glavni') M.vozi = null;
  if (e === 'salon') {
    // žuta tačka na dugmetu obećava bolid koji može da se kupi, pa se salon otvara na njemu
    const c = ciljBolid();
    M.salon = BOLIDI.indexOf(c && S.novac >= c.cena ? c : bolidPo(S.izabran));
  }
  if (e === 'salon' || bio === 'salon' || bio === 'garaza' || !GAR.auto) osveziBolid();
  crtaj();
}

// Slika se seče na kvadrat i smanjuje pre čuvanja; original se ne čuva.
function crtajKadar() {
  const c = $('kadar');
  const k = M.kadar;
  const n = c.width;
  const r = Math.max(n / k.img.width, n / k.img.height) * k.z;
  const w = k.img.width * r;
  const h = k.img.height * r;
  k.x = stegni(k.x, n - w, 0);
  k.y = stegni(k.y, n - h, 0);
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, n, n);
  x.drawImage(k.img, k.x, k.y, w, h);
}

function ucitajSliku(f) {
  if (!f) return;
  const u = URL.createObjectURL(f);
  const img = new Image();

  img.onload = () => {
    URL.revokeObjectURL(u);
    const n = 360;
    const r = Math.max(n / img.width, n / img.height);
    M.kadar = { img, z: 1, x: (n - img.width * r) / 2, y: (n - img.height * r) * 0.3 };
    crtaj();
  };

  img.onerror = () => {
    URL.revokeObjectURL(u);
    poruka('Ova slika ne može da se otvori. Izaberi drugu.', 4);
  };
  img.src = u;
}

function upisiVozaca(t) {
  const v = S.vozac;
  const q = t.value.trim();

  if (t.dataset.vozac === 'broj') {
    v.broj = stegni(Math.round(+q) || 7, 1, 99);
    t.value = v.broj;
    for (const k of Object.values(S.kola)) k.broj = v.broj;
  } else if (t.dataset.vozac === 'porodica')
    v.porodica = Array.from({ length: 6 }, (_, i) => (i === +t.dataset.i ? q : v.porodica[i] || ''));
  else v.ime = q;

  sacuvaj();
  if (t.dataset.vozac !== 'porodica') osveziBolid();
}

// ekran učitavanja prekriva dugmad, pa drugi dodir ne pravi trku ponovo
const spremiNagib = async () => {
  $('ucitava').hidden = false;
  if (S.pod.upravljanje === 'nagib') await ukljuciNagib();
};

const AKCIJE = {
  slikaDa: () => {
    const pre = S.vozac.slika;
    S.vozac.slika = $('kadar').toDataURL('image/jpeg', 0.85);
    if (!sacuvaj()) {
      S.vozac.slika = pre;
      return poruka('Nema mesta u memoriji telefona. Slika nije sačuvana.', 4);
    }
    M.kadar = null;
    crtaj();
  },
  slikaNe: () => {
    M.kadar = null;
    crtaj();
  },
  slikaBrisi: () => {
    S.vozac.slika = '';
    sacuvaj();
    crtaj();
  },
  porukaDa: () => {
    const q = $('v-poruka').value.trim();
    if (!q) return;
    S.vozac.poruka = q;
    M.nacrt = '';
    sacuvaj();
    crtaj();
  },
  porukaBrisi: () => {
    S.vozac.poruka = '';
    sacuvaj();
    crtaj();
  },
  kopiraj: async () => {
    const t = JSON.stringify(S);
    try {
      await navigator.clipboard.writeText(t);
      poruka('Napredak je kopiran', 4);
    } catch {
      M.kopija = t;
      crtaj();
      poruka('Označi ceo tekst u polju i kopiraj ga', 5);
    }
  },
  vrati: () => {
    const s = citajKopiju($('v-kopija').value);
    if (!s) return poruka('Ovo nije cela kopija napretka. Kopiraj je ponovo.', 4);
    if (!M.sigurno) {
      M.sigurno = true;
      return crtaj();
    }
    try {
      localStorage.setItem(KLJUC, JSON.stringify(s));
    } catch {
      return poruka('Nema mesta u memoriji. Napredak nije vraćen.', 4);
    }
    location.reload(); // učitavanje dopuni polja kojih u staroj kopiji nema
  },
  obrisiNapredak: () => {
    // Š nije na svakoj tastaturi
    if ($('v-obrisi').value.trim().toUpperCase().replace('Š', 'S') !== 'OBRISI')
      return poruka('Prvo upiši OBRIŠI u polje iznad', 4);
    if (!obrisiNapredak()) return poruka('Brisanje nije uspelo. Probaj ponovo.', 4);
    location.reload();
  },
  procitano: () => {
    S.vozac.poruka = '';
    sacuvaj();
    rezultati(IG);
  },
  idi,
  nazad: () => idi('glavni'),
  staza: v => {
    // zaključana staza se samo gleda, da nijedna trka ne može da krene na njoj
    M.gleda = otkljucana(stazaPo(v)) ? null : v;
    if (!M.gleda) S.trka.staza = v;
    sacuvaj();
    crtaj();
  },
  otkljucaj: () => {
    const d = stazaPo(M.gleda);
    if (!d || otkljucana(d) || !plati(d.cena)) return;
    S.ima['staza:' + d.id] = 1;
    Zvuk.efekat('kraj');
    AKCIJE.staza(d.id);
  },
  tezina: v => {
    S.trka.tezina = +v;
    sacuvaj();
    crtaj();
  },
  krugova: v => {
    S.trka.krugova = +v;
    sacuvaj();
    crtaj();
  },
  grupa: v => {
    M.grupa = +v;
    if (M.proba) {
      M.proba = null;
      osveziBolid();
    }
    crtaj();
  },
  deo: (v, d) => probaj(d.id, kat(d.id).tip === 'boja' ? v : +v),
  odustani: () => {
    M.proba = null;
    osveziBolid();
    crtaj();
  },
  kupi: () => {
    const p = M.proba;
    if (!p || !plati(p.c)) return;
    oznaciKupljeno(p.id, p.v);
    Zvuk.efekat('kupi');
    probaj(p.id, p.v);
  },
  salon: v => {
    M.salon = mod(M.salon + +v, BOLIDI.length);
    osveziBolid();
    crtaj();
  },
  vozi: () => {
    S.izabran = BOLIDI[M.salon].id;
    sacuvaj();
    crtaj();
  },
  kupiBolid: () => {
    const b = BOLIDI[M.salon];
    if (S.kola[b.id] || !plati(b.cena)) return;
    S.kola[b.id] = svojIzgled(b);
    S.izabran = b.id;
    sacuvaj();
    Zvuk.efekat('kraj');
    crtaj();
  },
  nadogradi: v => {
    const n = nivo(v);
    const c = cenaNadogradnje(bolidPo(S.izabran), n);
    if (n >= NIVOA || !plati(c)) return;
    (S.nadogradnje[S.izabran] ||= {})[v] = n + 1;
    sacuvaj();
    Zvuk.efekat('kupi');
    crtaj();
  },
  probaj: async () => {
    const b = BOLIDI[M.salon];
    if (S.kola[b.id] || S.probano[b.id]) return;
    await spremiNagib();
    S.probano[b.id] = 1;
    sacuvaj();
    kreniTrku(b);
  },
  upravljanje: async v => {
    S.pod.upravljanje = v;
    sacuvaj();
    crtaj();
    if (v === 'nagib') poruka((await ukljuciNagib()) ? 'Nagib radi' : nagibRazlog, 6);
  },
  kreni: async () => {
    sacuvaj();
    await spremiNagib();
    kreniTrku();
  },
  slobodno: async () => {
    sacuvaj();
    await spremiNagib();
    kreniTrku(null, true);
  },
  kup: v => {
    M.gleda = kupOtkljucan(kupPo(v)) ? null : v;
    if (!M.gleda) S.trka.kup = v;
    sacuvaj();
    crtaj();
  },
  noviKup: () => {
    S.sampionat = null;
    sacuvaj();
    crtaj();
  },
  odustaniKup: () => {
    if (M.sigurno) S.sampionat = null;
    M.sigurno = !M.sigurno;
    sacuvaj();
    crtaj();
  },
  kreniKup: async () => {
    if (S.sampionat && krajKupa(S.sampionat)) return;
    S.sampionat ||= noviKup(S.trka.kup, S.trka.tezina, S.trka.krugova, Date.now() % 1e6);
    sacuvaj();
    await spremiNagib();
    kreniTrku(null, false, S.sampionat);
  },
  dalje: () => {
    $('rezultat').hidden = true;
    if (IG) ocistiTrku();
    nazadUMeni('kup');
    if (krajKupa(S.sampionat)) AKCIJE.dodela();
  },
  dodela: () => {
    const K = S.sampionat;
    const r = poredakKupa(K);
    if (r.indexOf(IGRAC) > 2) return;
    $('meni').hidden = true;
    pokreniDodelu(ekipaKupa(K), r, kupPo(K.id).ime, () => {
      crtaj();
      Zvuk.muzika(true);
    });
  },
  opet: () => {
    $('rezultat').hidden = true;
    kreniTrku();
  },
  uMeni: () => {
    $('rezultat').hidden = $('pauza').hidden = true;
    const e = IG?.kup ? 'kup' : 'trka';
    if (IG) ocistiTrku();
    pauza = false;
    nazadUMeni(e);
  },
  uGarazu: v => {
    $('rezultat').hidden = true;
    M.vozi = IG?.kup ? 'kup' : null;
    if (IG) ocistiTrku();
    nazadUMeni(v || 'garaza');
  },
  uSalon: id => {
    AKCIJE.uGarazu('salon');
    M.salon = BOLIDI.indexOf(bolidPo(id));
    osveziBolid();
    crtaj();
  },
  naStazu: () => idi(M.vozi || 'trka'),
  nastavi: () => postaviPauzu(false),
  ispocetka: () => {
    $('pauza').hidden = true;
    kreniTrku(IG?.proba, IG?.T.slobodno, IG?.kup);
  },
  pauza: () => postaviPauzu(true),
  kamera: promeniKameru,
};

function kreniTrku(proba, slobodno, kup) {
  $('meni').hidden = true;
  $('ucitava').hidden = false;
  $('klizaci').innerHTML = klizacNagiba() + klizaciZvuka();

  setTimeout(() => {
    try {
      const t = kup || S.trka;
      pokreniTrku(kup ? kupPo(kup.id).staze[kup.trka] : t.staza, t.tezina, t.krugova, proba, slobodno, kup);
    } finally {
      $('ucitava').hidden = true;
      poslednji = performance.now();
    }
  }, 60);
}

function nazadUMeni(e) {
  document.body.className = PRAZNIK ? 'praznik' : '';
  velicina();
  $('semafor').hidden = true;
  osveziBolid();
  idi(e);
  Zvuk.muzika(true);
}

function rezultati(I) {
  if (S.vozac.poruka && I.T.igrac.mesto === 1) {
    $('rezultat').innerHTML =
      `<div class="list mali pismo">${likHtml()}<h2>Poruka za tebe</h2><p>${cist(S.vozac.poruka)}</p>` +
      `<button class="veliko" data-a="procitano">Hvala!</button></div>`;
    $('rezultat').hidden = false;
    return;
  }

  const T = I.T;
  const n = I.nagrada;
  const red = I.red || [...T.kola].sort((a, b) => a.mesto - b.mesto);
  const m = T.igrac; // u šampionatu red ostaje kakav je bio kad su bodovi podeljeni
  const lik = S.vozac.slika && m.mesto < 4;

  $('rezultat').innerHTML =
    `<div class="poster"><h2>` +
    (lik ? `<span class="podijum ${MEDALJE[m.mesto]}">${likHtml()}<i>${m.mesto}</i></span>` : `<em>${m.mesto}.</em>`) +
    `<span>` +
    (m.mesto === 1
      ? S.vozac.ime
        ? cist(S.vozac.ime) + ' pobeđuje!'
        : 'Pobeda!'
      : (lik ? m.mesto + '. ' : '') + 'mesto') +
    `</span>` +
    `<small>${n.rekord ? 'Novi rekord kruga' : 'Najbolji krug'} ${vreme(m.najbolji)}</small></h2>` +
    `<ol>` +
    red
      .map(
        (k, i) =>
          `<li class="${k === m ? 'ti' : ''}"><b>${i + 1}</b><span>${cist(k.ime)}</span>` +
          `<small>${I.kup ? '+' + BODOVI[i] : k.kraj ? vreme(k.kraj) : 'još vozi'}</small></li>`,
      )
      .join('') +
    `</ol><div class="zarada"><p><span>Plasman</span><b>${novcem(n.plasman)}</b></p><p>` +
    `<span>Novčići (${m.novcici})</span><b>${novcem(n.novcici)}</b></p>` +
    (n.prva ? `<p><span>Prva pobeda ovde</span><b>${novcem(n.prva)}</b></p>` : '') +
    (n.kup ? `<p class="uspeh"><span>Nagrada šampionata</span><b>${novcem(n.kup)}</b></p>` : '') +
    n.izazovi.map(q => `<p class="uspeh"><span>${q.opis}</span><b>${novcem(q.nagrada)}</b></p>`).join('') +
    n.nove.map(d => `<p class="uspeh"><span>Otključana staza</span><b>${imeStaze(d)}</b></p>`).join('') +
    `<p class="zbir"><span>Stanje</span><b>${novcem(S.novac)}</b></p></div>` +
    `<div class="sledeci">${sledeciBolid(I.proba, !(I.kup && krajKupa(I.kup)))}</div><div class="dugmad">` +
    (I.kup
      ? `<button class="veliko" data-a="dalje">${krajKupa(I.kup) ? 'Kraj šampionata' : 'Dalje'}</button>`
      : '<button class="veliko" data-a="opet">Još jednom</button>') +
    (I.kup && krajKupa(I.kup) ? '' : `<button data-a="uGarazu" class="${dostupna() ? 'novo' : ''}">Garaža</button>`) +
    `${I.kup ? '' : '<button data-a="uMeni">Druga staza</button>'}</div></div>`;

  $('rezultat').hidden = false;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  if (!['deo', 'kupi', 'kupiBolid'].includes(b.dataset.a)) Zvuk.efekat('klik');
  AKCIJE[b.dataset.a]?.(b.dataset.v, b.dataset);
});

document.addEventListener('change', e => {
  const t = e.target;

  if (t.dataset.vozac) upisiVozaca(t);
  else if (t.id === 'slikaIn') ucitajSliku(t.files[0]);
  else if (t.dataset.boja) probaj(t.dataset.boja, t.value);
  else if (t.type === 'checkbox') {
    S.pod[t.id] = t.checked;
    sacuvaj();
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.type === 'range') t.style.setProperty('--p', ((t.value - t.min) / (t.max - t.min)) * 100 + '%');

  if (t.id === 'v-poruka') M.nacrt = t.value;
  else if (t.id === 'v-kopija') M.kopija = t.value;
  else if (t.id === 'uvecaj') {
    const k = M.kadar;
    const r = +t.value / k.z;
    const c = 180;
    k.x = c - (c - k.x) * r;
    k.y = c - (c - k.y) * r;
    k.z = +t.value;
    crtajKadar();
  } else if (t.dataset.pod) {
    S.pod[t.dataset.pod] = +t.value;
    sacuvaj();
    Zvuk.glasnoca();
  }
});

document.addEventListener('pointerup', () => {
  Zvuk.pokreni();
  if (!IG && !DOD) Zvuk.muzika(true);
});

// movementX ne postoji na iPhone-u pre iOS 17
addEventListener('pointerdown', e => {
  if (e.target.id === 'kadar' && e.isPrimary) M.kadar.prst = [e.clientX, e.clientY];
});

addEventListener('pointermove', e => {
  const k = M.kadar;
  if (e.target.id !== 'kadar' || !k?.prst || !e.isPrimary || !e.buttons) return;
  const s = 360 / e.target.clientWidth;
  k.x += (e.clientX - k.prst[0]) * s;
  k.y += (e.clientY - k.prst[1]) * s;
  k.prst = [e.clientX, e.clientY];
  crtajKadar();
});

// tastatura menja veličinu, a novo crtanje bi obrisalo započeti unos
const pise = () => document.activeElement?.matches('input,textarea');

addEventListener('resize', () => {
  if (!IG && !DOD && !pise()) crtaj();
});

document.addEventListener('focusout', () =>
  setTimeout(() => {
    if (!pise()) scrollTo(0, 0);
  }, 80),
);

document.body.className = PRAZNIK ? 'praznik' : '';
velicina();
idi('glavni');
$('ucitava').hidden = true;
requestAnimationFrame(petlja);

// broj na laku traži pravi font
document.fonts?.load('italic 800 40px "Barlow Condensed"').then(
  () => {
    if (!IG) osveziBolid();
  },
  () => {},
);

// bez njega igra radi, ali samo uz internet; na localhost-u bi krio izmene (za probu otvori 127.0.0.1)
(async () => {
  try {
    if (location.hostname !== 'localhost') await navigator.serviceWorker.register('sw.js');
  } catch {}
})();

window.__igra = {
  S,
  get IG() {
    return IG;
  },
  kadar,
  GAR,
  M,
  idi,
  ulaz,
  nagibIz,
  Zvuk,
  r3,
  crtaj,
  osveziBolid,
  kreniTrku,
  pokreniDodelu,
  get DOD() {
    return DOD;
  },
};
