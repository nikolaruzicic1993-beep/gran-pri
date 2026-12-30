// Meniji: početak, izbor trke, garaža, salon, podešavanja, rezultati.
const GRUPE = [['Snaga', []], ['Boje i lak', ['boja1', 'boja2', 'boja3', 'lak', 'sara', 'broj', 'nalepnice']], ['Karoserija', ['nos', 'krilaP', 'krilaZ', 'krilaBoja', 'bokovi', 'poklopac', 'halo', 'pod', 'izduv', 'ogledala', 'visina', 'zvuk']],
  ['Točkovi', ['felne', 'felneBoja', 'gume', 'gumeBoja']], ['Vozač', ['kaciga', 'kacigaBoja', 'odelo']], ['Ukrasi i svetla', ['ukrasG', 'ukrasN', 'lampice', 'neon', 'trag']]];
const M = { ekran: 'glavni', grupa: 0, salon: 0, proba: null };
const PUTANJE = {}, putanjaZa = d => PUTANJE[d.id] ||= obris(d);

const imeOpcije = (id, v) => { const k = kat(id); return k.tip === 'boja' ? k.ime.toLowerCase() : k.opcije[v][0].toLowerCase(); };

const cist = s => String(s).replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[z]);
const SILUETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 3.600-6 8-6s8 2 8 6"/></svg>', likHtml = () => `<span class="lik">${S.vozac.slika ? `<img src="${cist(S.vozac.slika)}" alt="">` : SILUETA}</span>`;
function legitimacija() {
  const v = S.vozac, n = [0, 0, 0, 0]; for (const p of Object.values(S.pehari)) for (const m of Object.values(p)) if (m < 4) n[m]++;
  return `<button class="legitimacija" data-a="idi" data-v="vozac" aria-label="Moj vozač">${likHtml()}<span><b>${cist(v.ime) || 'Moj vozač'}</b>${v.ime || v.slika ? `<i class="pehari">${[1, 2, 3].map(i => `<i class="${MEDALJE[i]}">${n[i]}</i>`).join('')}</i>` : '<small>Dodaj ime i sliku</small>'}</span><em>${izgledSada().broj}</em></button>`;
}
const novacHtml = () => `<div class="novac"><i class="nov"></i><b>${novcem(S.novac)}</b></div>`;
const traka2 = (naslov) => `<header><button class="nazad" data-a="nazad" aria-label="Nazad"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${naslov}</h2>${novacHtml()}</header>`;
function slicica(d) {
  const P = putanjaZa(d), a = Math.min(...P.x), b = Math.max(...P.x), c = Math.min(...P.z), e = Math.max(...P.z), r = 84 / Math.max((b - a) / 1.7, e - c), t = P.x.map((x, i) => i % 4 ? '' : `${(100 - (x - (a + b) / 2) * r).toFixed(1)},${(78 - (P.z[i] - (c + e) / 2) * r).toFixed(1)}`).filter(Boolean).join(' ');
  return `<i class="predeo" style="background:linear-gradient(${d.nebo[0]},${d.nebo[1]} 60%,${d.nebo[2]})"><img src="slike/${d.id}${PRAZNIK ? '' : '-obicno'}.jpg" alt=""><svg viewBox="0 0 200 156" aria-hidden="true"><polygon points="${t}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="20" stroke-linejoin="round"/><polygon points="${t}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/></svg></i>`;
}
const biraj = (ime, vr, sad, a) => `<div class="biraj" role="group" aria-label="${ime}">${vr.map(([v, t]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${v === sad}">${t}</button>`).join('')}</div>`;

const MEDALJE = ['', 'zlato', 'srebro', 'bronza'], pehari = id => { const p = S.pehari[id] || {}; return `<i class="pehari" role="img" aria-label="${TEZINE.map((t, i) => t.ime + ': ' + (p[i] ? p[i] + '. mesto' : 'nije voženo')).join(', ')}">${TEZINE.map((t, i) => `<i class="${MEDALJE[p[i]] || ''}">${t.ime[0]}</i>`).join('')}</i>`; };
const ciljBolid = () => { const naj = Math.max(...Object.keys(S.kola).map(id => bolidPo(id).cena)); return BOLIDI.find(q => !S.kola[q.id] && q.cena > naj) || BOLIDI.find(q => !S.kola[q.id]); };
const nivo = id => S.nadogradnje[S.izabran]?.[id] || 0, dostupna = () => NADOGRADNJE.find(q => nivo(q.id) < NIVOA && S.novac >= cenaNadogradnje(bolidPo(S.izabran), nivo(q.id)));
function sledeciBolid(b = ciljBolid()) {                        // koliko je blizu sledeći bolid i šta može da se kupi odmah
  const n = dostupna(); return (b && !S.kola[b.id] ? `<div class="mera cilj"><span>${b.ime}</span><i><i style="width:${Math.min(100, S.novac / b.cena * 100)}%"></i></i><b>${S.novac >= b.cena ? 'Možeš da ga kupiš!' : 'fali ' + novcem(b.cena - S.novac)}</b></div>` : '') + (n ? `<p>Imaš za nadogradnju: <b>${n.ime.toLowerCase()}</b></p>` : '');
}
function nadogradnjaHtml(q) {
  const n = nivo(q.id), c = n < NIVOA ? cenaNadogradnje(bolidPo(S.izabran), n) : 0;
  return `<section class="nadogradnja"><div><h4>${q.ime}</h4><p>${q.opis}</p><div class="nivoi" role="img" aria-label="Nivo ${n} od ${NIVOA}">${Array.from({ length: NIVOA }, (_, i) => `<i class="${i < n ? 'pun' : ''}"></i>`).join('')}</div></div><button class="veliko" data-a="nadogradi" data-v="${q.id}" ${!c || S.novac < c ? 'disabled' : ''}>${c ? novcem(c) : 'Najviše'}</button></section>`;
}

const EKRANI = {
  izazovi: () => `<div class="ploca">${traka2('Izazovi')}<div class="delovi">${S.izazovi.map(a => { const q = izazovPo(a.id); return `<section class="izazov"><h4>${q.opis}</h4><b class="skup"><i class="nov"></i>${novcem(nagradaIzazova(q, S.izazova))}</b><div class="mera"><span>${a.n} od ${q.cilj}</span><i><i style="width:${a.n / q.cilj * 100}%"></i></i></div></section>`; }).join('')}<p>Ispunjeno: ${S.izazova}. Napredak se računa kad završiš trku, a nagrade rastu.</p>${sledeciBolid()}</div></div>`,
  glavni: () => `<div class="glavni"><h1>${PRAZNIK ? 'Praznični<br>gran pri' : 'Gran pri'}</h1><nav><button class="veliko" data-a="idi" data-v="trka">Vozi</button><button data-a="idi" data-v="garaza" class="${dostupna() ? 'novo' : ''}">Garaža</button><button data-a="idi" data-v="salon" class="${S.novac >= ciljBolid()?.cena ? 'novo' : ''}">Salon bolida</button><button data-a="idi" data-v="izazovi">Izazovi</button><button data-a="idi" data-v="podesavanja">Podešavanja</button></nav></div>${novacHtml()}${legitimacija()}`,
  vozac: () => { const v = S.vozac; return `<div class="ploca">${traka2('Moj vozač')}<div class="delovi"><p>Sve ostaje samo na ovom telefonu i nikad se ne šalje na internet.</p>
    ${M.kadar ? `<section class="kadar"><canvas id="kadar" width="360" height="360" aria-label="Prevuci sliku da je namestiš"></canvas><div><p>Prevuci sliku prstom da lice bude u sredini.</p><label for="uvecaj">Uvećaj<input type="range" id="uvecaj" min="1" max="4" step=".02" value="${M.kadar.z}"></label><button class="veliko" data-a="slikaDa">Sačuvaj sliku</button><button data-a="slikaNe">Odustani</button></div></section>`
    : `<section class="red slika">${likHtml()}<div><label class="dugme" for="slikaIn">${v.slika ? 'Promeni sliku' : 'Dodaj sliku'}<input type="file" id="slikaIn" accept="image/*"></label>${v.slika ? '<button data-a="slikaBrisi">Ukloni</button>' : ''}</div></section>`}
    <label class="polje" for="v-ime">Ime vozača<input id="v-ime" data-vozac="ime" maxlength="12" autocomplete="off" value="${cist(v.ime)}"></label>
    <label class="polje" for="v-broj">Omiljeni broj<input id="v-broj" data-vozac="broj" type="number" inputmode="numeric" min="1" max="99" value="${izgledSada().broj}"></label>
    <section><h4>Protiv koga se trka</h4><p>Upiši mamu, tatu, baku ili drugare. Prazna polja popunjavaju Mile Turbo i ekipa.</p><div class="porodica">${[0, 1, 2, 3, 4, 5].map(i => `<input data-vozac="porodica" data-i="${i}" maxlength="14" autocomplete="off" aria-label="Protivnik ${i + 1}" placeholder="${['Mama', 'Tata', 'Baka', 'Deka', 'Drug', 'Drugarica'][i]}" value="${cist(v.porodica[i] || '')}">`).join('')}</div></section>
    <section><h4>Poruka iznenađenja</h4>${v.poruka ? '<p>Sačuvana je i čeka sledeću pobedu. Ovde se ne vidi, da iznenađenje ostane tajna.</p><button data-a="porukaBrisi">Napiši novu</button>' : '<p>Pojaviće se jednom, posle sledeće pobede.</p><textarea id="v-poruka" maxlength="160" rows="3" aria-label="Poruka iznenađenja">' + cist(M.nacrt || '') + '</textarea><button data-a="porukaDa">Sačuvaj poruku</button>'}</section></div></div>`; },
  trka: () => { const t = S.trka, z = TEZINE[t.tezina]; return `<div class="ceo">${traka2('Izaberi trku')}<div class="staze">${STAZE.map(d => `<button class="staza" data-a="staza" data-v="${d.id}" aria-pressed="${d.id === t.staza}">${slicica(d)}${pehari(d.id)}<span><b>${imeStaze(d)}</b><small>${S.rekordi[d.id] ? 'Najbolji krug ' + vreme(S.rekordi[d.id]) : d.opis}</small></span></button>`).join('')}</div>
    <footer>${biraj('Težina', TEZINE.map((q, i) => [i, q.ime]), t.tezina, 'tezina')}${biraj('Broj krugova', [[2, '2 kruga'], [3, '3 kruga'], [5, '5 krugova']], t.krugova, 'krugova')}<p>${z.opis}. Pobeda donosi <b>${novcem(nagrada(1, t.tezina, 0, t.krugova).plasman)}</b></p><div class="voznje"><button data-a="slobodno">Slobodna vožnja</button><button class="veliko" data-a="kreni">Kreni</button></div></footer></div>`; },
  garaza: () => { const k = { ...izgledSada(), ...(M.proba ? { [M.proba.id]: M.proba.v } : {}) }; return `<div class="ploca">${traka2(bolidPo(S.izabran).ime)}<div class="grupe">${GRUPE.map(([n], i) => `<button data-a="grupa" data-v="${i}" aria-pressed="${i === M.grupa}">${n}</button>`).join('')}</div><div class="delovi">${M.grupa ? GRUPE[M.grupa][1].map(id => deoHtml(kat(id), k)).join('') : NADOGRADNJE.map(nadogradnjaHtml).join('')}</div>${M.proba ? `<div class="kupi"><p>Isprobavaš: ${imeOpcije(M.proba.id, M.proba.v)}</p><button data-a="odustani">Vrati</button><button class="veliko" data-a="kupi" ${S.novac < M.proba.c ? 'disabled' : ''}>${S.novac < M.proba.c ? 'Fali ' + novcem(M.proba.c - S.novac) : 'Kupi za ' + novcem(M.proba.c)}</button></div>` : ''}</div>`; },
  salon: () => { const b = BOLIDI[M.salon], ima = S.kola[b.id], q = snaga(b, ima && S.nadogradnje[b.id] || {}), s = (n, v, a, z) => `<div class="mera"><span>${n}</span><i><i style="width:${Math.round(18 + 82 * (v - a) / (z - a))}%"></i></i></div>`; return `<div class="ploca salon">${traka2('Salon bolida')}<div class="bolid"><button data-a="salon" data-v="-1" aria-label="Prethodni bolid"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div><h3>${b.ime}</h3><p>Klasa ${b.klasa} od 5</p></div><button data-a="salon" data-v="1" aria-label="Sledeći bolid"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
    <div class="mere">${s(`Brzina ${Math.round(q.v * 3.6)} km/h`, q.v, 72, 100)}${s('Ubrzanje', q.a, 18.5, 31.5)}${s('Držanje', q.g, 40, 59.5)}${s('Kočnice', q.b, 38, 67.5)}</div>${ima ? `<button class="veliko" data-a="vozi" ${S.izabran === b.id ? 'disabled' : ''}>${S.izabran === b.id ? 'Tvoj izbor' : 'Izaberi'}</button>` : `<button class="veliko" data-a="kupiBolid" ${S.novac < b.cena ? 'disabled' : ''}>${S.novac < b.cena ? `Cena ${novcem(b.cena)}, fali ${novcem(b.cena - S.novac)}` : 'Kupi za ' + novcem(b.cena)}</button>${S.probano[b.id] ? '' : '<button data-a="probaj">Probna trka, jednom besplatno</button>'}`}</div>`; },
  podesavanja: () => { const p = S.pod, kl = (id, ime, v, a, b, k) => `<label class="red" for="${id}"><span>${ime}</span><input type="range" id="${id}" min="${a}" max="${b}" step="${k}" value="${v}"></label>`, pr = (id, ime, op, v) => `<label class="red" for="${id}"><span>${ime}<small>${op}</small></span><input type="checkbox" id="${id}" ${v ? 'checked' : ''}></label>`;
    return `<div class="ploca">${traka2('Podešavanja')}<div class="delovi"><h4>Skretanje</h4>${biraj('Skretanje', [['nagib', 'Naginjanje telefona'], ['dodir', 'Volan na ekranu']], p.upravljanje, 'upravljanje')}${kl('osetljivost', 'Osetljivost nagiba', p.osetljivost, .5, 2, .1)}${pr('obrni', 'Obrni smer nagiba', 'Ako bolid skreće na pogrešnu stranu', p.obrni)}${pr('pomoc', 'Pomoć pri vožnji', 'Bolid se sam ispravlja duž puta, a na nivou Lako i sam koči i lakše ostaje na putu', p.pomoc)}${pr('autoGas', 'Automatski gas', 'Vozi sam, ti skrećeš i kočiš', p.autoGas)}${kl('zvuk', 'Zvuk', p.zvuk, 0, 1, .05)}${kl('muzika', 'Muzika', p.muzika, 0, 1, .05)}
    <h4>Tastatura na računaru</h4><p>Strelice ili WASD za vožnju, Shift za turbo, razmaknica za moć, C za kameru.</p></div></div>`; },
};
function deoHtml(d, k) {
  const v = k[d.id], tek = d.tip === 'broj' ? `<label class="broj" for="brojIn"><input id="brojIn" type="number" inputmode="numeric" min="1" max="99" value="${v}"></label>` : d.tip === 'boja'
    ? `<div class="boje">${d.bez ? `<button data-a="deo" data-id="${d.id}" data-v="" aria-pressed="${v === ''}" class="bez" aria-label="Bez"></button>` : ''}${BOJE.map((b, i) => `<button data-a="deo" data-id="${d.id}" data-v="${b}" aria-pressed="${v === b}" class="${cena(d.id, b) ? 'zaklj' : ''}" style="--b:${b}" aria-label="Boja ${i + 1}"></button>`).join('')}<label class="${cena(d.id, '#000001') ? 'zaklj ' : ''}svoja" aria-label="Svoja boja"><input type="color" data-boja="${d.id}" value="${v || '#ffffff'}"></label></div>`
    : `<div class="opcije">${d.opcije.map(([n], i) => { const c = cena(d.id, i); return `<button data-a="deo" data-id="${d.id}" data-v="${i}" aria-pressed="${v === i}">${n}${c ? `<small>${novcem(c)}</small>` : ''}</button>`; }).join('')}</div>`;
  return `<section><h4>${d.ime}</h4>${tek}</section>`;
}

let stariKljuc = '';
function crtaj() {
  const e = $('meni'), sk = e.querySelector('.delovi')?.scrollTop, sx = e.querySelector('.staze')?.scrollLeft, sg = e.querySelector('.grupe')?.scrollLeft, isti = stariKljuc === M.ekran + M.grupa, istiEkran = stariKljuc.startsWith(M.ekran); stariKljuc = M.ekran + M.grupa;
  e.innerHTML = EKRANI[M.ekran](); e.hidden = false; if (!istiEkran) e.querySelector('.ploca')?.classList.add('ulaz');
  if (isti && sk) e.querySelector('.delovi').scrollTop = sk; if (istiEkran && sg) e.querySelector('.grupe').scrollLeft = sg; const st = e.querySelector('.staze'); if (st) istiEkran ? st.scrollLeft = sx : st.scrollLeft = st.querySelector('[aria-pressed=true]').offsetLeft - st.offsetLeft - 16;
  const us = innerWidth < innerHeight, p = M.ekran === 'garaza' || M.ekran === 'salon' || M.ekran === 'izazovi' || M.ekran === 'podesavanja' || M.ekran === 'vozac'; GAR.cx = us ? 0 : p ? .23 : M.ekran === 'glavni' ? -.16 : 0; GAR.cy = us ? (p ? .25 : M.ekran === 'glavni' ? -.04 : 0) : 0; GAR.cd = p ? 7.4 : 8.2;
  if (M.kadar && M.ekran === 'vozac') crtajKadar();
}
function osveziBolid() { if (M.ekran === 'salon') { const b = BOLIDI[M.salon]; prikaziBolid({ ...svojIzgled(b), ...S.kola[b.id] }, b); } else prikaziBolid({ ...izgledSada(), ...(M.proba ? { [M.proba.id]: M.proba.v } : {}) }, bolidPo(S.izabran)); }
function probaj(id, v) {
  const c = cena(id, v); if (c) M.proba = { id, v, c }; else { M.proba = null; S.kola[S.izabran] = { ...izgledSada(), [id]: v }; sacuvaj(); }
  if (id === 'zvuk') Zvuk.probaMotora(v); else Zvuk.efekat('klik'); osveziBolid(); crtaj();
}
function idi(e) { const bio = M.ekran; M.ekran = e; M.proba = M.kadar = null; if (e === 'salon') M.salon = BOLIDI.findIndex(b => b.id === S.izabran); if (e === 'salon' || bio === 'salon' || bio === 'garaza' || !GAR.auto) osveziBolid(); crtaj(); }

// Slika se seče na kvadrat i smanjuje pre čuvanja; original se ne čuva.
function crtajKadar() {
  const c = $('kadar'), k = M.kadar, n = c.width, r = Math.max(n / k.img.width, n / k.img.height) * k.z, w = k.img.width * r, h = k.img.height * r;
  k.x = stegni(k.x, n - w, 0); k.y = stegni(k.y, n - h, 0); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(k.img, k.x, k.y, w, h);
}
function ucitajSliku(f) {
  if (!f) return; const u = URL.createObjectURL(f), img = new Image(); img.onload = () => { URL.revokeObjectURL(u); const n = 360, r = Math.max(n / img.width, n / img.height); M.kadar = { img, z: 1, x: (n - img.width * r) / 2, y: (n - img.height * r) * .3 }; crtaj(); };
  img.onerror = () => { URL.revokeObjectURL(u); poruka('Ova slika ne može da se otvori. Izaberi drugu.', 4); }; img.src = u;
}
function upisiVozaca(t) {
  const v = S.vozac, q = t.value.trim();
  if (t.dataset.vozac === 'broj') { v.broj = stegni(Math.round(+q) || 7, 1, 99); t.value = v.broj; for (const k of Object.values(S.kola)) k.broj = v.broj; } else if (t.dataset.vozac === 'porodica') v.porodica = Array.from({ length: 6 }, (_, i) => i === +t.dataset.i ? q : v.porodica[i] || ''); else v.ime = q;
  sacuvaj(); if (t.dataset.vozac !== 'porodica') osveziBolid();
}

const spremiNagib = async () => { $('ucitava').hidden = false; if (S.pod.upravljanje === 'nagib') await ukljuciNagib(); };      // ekran učitavanja prekriva dugmad, pa drugi dodir ne pravi trku ponovo
const AKCIJE = {
  slikaDa: () => { const pre = S.vozac.slika; S.vozac.slika = $('kadar').toDataURL('image/jpeg', .85); if (!sacuvaj()) { S.vozac.slika = pre; return poruka('Nema mesta u memoriji telefona. Slika nije sačuvana.', 4); } M.kadar = null; crtaj(); }, slikaNe: () => { M.kadar = null; crtaj(); }, slikaBrisi: () => { S.vozac.slika = ''; sacuvaj(); crtaj(); },
  porukaDa: () => { const q = $('v-poruka').value.trim(); if (!q) return; S.vozac.poruka = q; M.nacrt = ''; sacuvaj(); crtaj(); }, porukaBrisi: () => { S.vozac.poruka = ''; sacuvaj(); crtaj(); },
  procitano: () => { S.vozac.poruka = ''; sacuvaj(); rezultati(IG); },
  idi, nazad: () => idi('glavni'), staza: v => { S.trka.staza = v; sacuvaj(); crtaj(); }, tezina: v => { S.trka.tezina = +v; sacuvaj(); crtaj(); }, krugova: v => { S.trka.krugova = +v; sacuvaj(); crtaj(); },
  grupa: v => { M.grupa = +v; if (M.proba) { M.proba = null; osveziBolid(); } crtaj(); }, deo: (v, d) => probaj(d.id, kat(d.id).tip === 'boja' ? v : +v), odustani: () => { M.proba = null; osveziBolid(); crtaj(); },
  kupi: () => { const p = M.proba; if (!p || S.novac < p.c) return; S.novac -= p.c; oznaciKupljeno(p.id, p.v); Zvuk.efekat('kupi'); probaj(p.id, p.v); },
  salon: v => { M.salon = mod(M.salon + +v, BOLIDI.length); osveziBolid(); crtaj(); }, vozi: () => { S.izabran = BOLIDI[M.salon].id; sacuvaj(); crtaj(); },
  kupiBolid: () => { const b = BOLIDI[M.salon]; if (S.kola[b.id] || S.novac < b.cena) return; S.novac -= b.cena; S.kola[b.id] = svojIzgled(b); S.izabran = b.id; sacuvaj(); Zvuk.efekat('kraj'); crtaj(); },
  nadogradi: v => { const n = nivo(v), c = cenaNadogradnje(bolidPo(S.izabran), n); if (n >= NIVOA || S.novac < c) return; S.novac -= c; (S.nadogradnje[S.izabran] ||= {})[v] = n + 1; sacuvaj(); Zvuk.efekat('kupi'); crtaj(); },
  probaj: async () => { const b = BOLIDI[M.salon]; if (S.kola[b.id] || S.probano[b.id]) return; await spremiNagib(); S.probano[b.id] = 1; sacuvaj(); kreniTrku(b); },
  upravljanje: async v => { S.pod.upravljanje = v; sacuvaj(); crtaj(); if (v === 'nagib') poruka(await ukljuciNagib() ? 'Nagib radi' : nagibRazlog, 6); },
  kreni: async () => { sacuvaj(); await spremiNagib(); kreniTrku(); },
  slobodno: async () => { sacuvaj(); await spremiNagib(); kreniTrku(null, true); },
  opet: () => { $('rezultat').hidden = true; kreniTrku(); }, uMeni: () => { $('rezultat').hidden = $('pauza').hidden = true; if (IG) ocistiTrku(); pauza = false; nazadUMeni('trka'); }, uGarazu: () => { $('rezultat').hidden = true; if (IG) ocistiTrku(); nazadUMeni('garaza'); },
  nastavi: () => postaviPauzu(false), ispocetka: () => { $('pauza').hidden = true; kreniTrku(IG?.proba, IG?.T.slobodno); }, pauza: () => postaviPauzu(true), kamera: promeniKameru,
};
function kreniTrku(proba, slobodno) { $('meni').hidden = true; $('ucitava').hidden = false; setTimeout(() => { try { pokreniTrku(S.trka.staza, S.trka.tezina, S.trka.krugova, proba, slobodno); } finally { $('ucitava').hidden = true; poslednji = performance.now(); } }, 60); }
function nazadUMeni(e) { document.body.className = PRAZNIK ? 'praznik' : ''; velicina(); $('semafor').hidden = true; osveziBolid(); idi(e); Zvuk.muzika(true); }
function rezultati(I) {
  if (S.vozac.poruka && I.T.igrac.mesto === 1) {
    $('rezultat').innerHTML = `<div class="list mali pismo">${likHtml()}<h2>Poruka za tebe</h2><p>${cist(S.vozac.poruka)}</p><button class="veliko" data-a="procitano">Hvala!</button></div>`; $('rezultat').hidden = false; return;
  }
  const T = I.T, n = I.nagrada, red = [...T.kola].sort((a, b) => a.mesto - b.mesto), m = T.igrac;
  $('rezultat').innerHTML = `<div class="list"><h2>${S.vozac.slika && m.mesto < 4 ? `<span class="podijum ${MEDALJE[m.mesto]}">${likHtml()}<i>${m.mesto}</i></span>` : ''}<span class="ishod">${m.mesto === 1 ? S.vozac.ime ? cist(S.vozac.ime) + ' pobeđuje!' : 'Pobeda!' : m.mesto + '. mesto'}</span><small>Najbolji krug ${vreme(m.najbolji)}${n.rekord ? ', novi rekord' : ''}</small></h2><ol>${red.map(k => `<li class="${k === m ? 'ti' : ''}"><b>${k.mesto}</b><span>${cist(k.ime)}</span><small>${k.kraj ? vreme(k.kraj) : 'još vozi'}</small></li>`).join('')}</ol><div class="zarada"><p><span>Plasman</span><b>${novcem(n.plasman)}</b></p><p><span>Novčići (${m.novcici})</span><b>${novcem(n.novcici)}</b></p>${n.prva ? `<p><span>Prva pobeda ovde</span><b>${novcem(n.prva)}</b></p>` : ''}${n.izazovi.map(q => `<p class="uspeh"><span>${q.opis}</span><b>${novcem(q.nagrada)}</b></p>`).join('')}<p class="zbir"><span>Stanje</span><b>${novcem(S.novac)}</b></p></div><div class="sledeci">${sledeciBolid(I.proba)}</div><div class="dugmad"><button class="veliko" data-a="opet">Još jednom</button><button data-a="uGarazu">Garaža</button><button data-a="uMeni">Druga staza</button></div></div>`;
  $('rezultat').hidden = false;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (!['deo', 'kupi', 'kupiBolid'].includes(b.dataset.a)) Zvuk.efekat('klik'); AKCIJE[b.dataset.a]?.(b.dataset.v, b.dataset); });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.vozac) upisiVozaca(t); else if (t.id === 'slikaIn') ucitajSliku(t.files[0]); else if (t.dataset.boja) probaj(t.dataset.boja, t.value); else if (t.id === 'brojIn') probaj('broj', stegni(Math.round(+t.value) || 1, 1, 99)); else if (t.type === 'checkbox') { S.pod[t.id] = t.checked; sacuvaj(); } });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'v-poruka') M.nacrt = t.value; else if (t.id === 'uvecaj') { const k = M.kadar, r = +t.value / k.z, c = 180; k.x = c - (c - k.x) * r; k.y = c - (c - k.y) * r; k.z = +t.value; crtajKadar(); } else if (t.type === 'range') { S.pod[t.id] = +t.value; sacuvaj(); Zvuk.glasnoca(); } });
document.addEventListener('pointerup', () => { Zvuk.pokreni(); if (!IG) Zvuk.muzika(true); });
addEventListener('pointerdown', e => { if (e.target.id === 'kadar' && e.isPrimary) M.kadar.prst = [e.clientX, e.clientY]; });   // movementX ne postoji na iPhone-u pre iOS 17
addEventListener('pointermove', e => { const k = M.kadar; if (e.target.id !== 'kadar' || !k?.prst || !e.isPrimary || !e.buttons) return; const s = 360 / e.target.clientWidth; k.x += (e.clientX - k.prst[0]) * s; k.y += (e.clientY - k.prst[1]) * s; k.prst = [e.clientX, e.clientY]; crtajKadar(); });
const pise = () => document.activeElement?.matches('input,textarea');                    // tastatura menja veličinu, a novo crtanje bi obrisalo započeti unos
addEventListener('resize', () => { if (!IG && !pise()) crtaj(); }); document.addEventListener('focusout', () => setTimeout(() => { if (!pise()) scrollTo(0, 0); }, 80));

document.body.className = PRAZNIK ? 'praznik' : '';
velicina(); idi('glavni'); $('ucitava').hidden = true; requestAnimationFrame(petlja);
document.fonts?.load('italic 800 40px "Barlow Condensed"').then(() => { if (!IG) osveziBolid(); }, () => {});   // broj na laku traži pravi font
(async () => { try { if (location.hostname !== 'localhost') await navigator.serviceWorker.register('sw.js'); } catch {} })();                                  // bez njega igra radi, ali samo uz internet; na localhost-u bi krio izmene (za probu otvori 127.0.0.1)
window.__igra = { S, get IG() { return IG; }, kadar, GAR, M, idi, ulaz, nagibIz, Zvuk, r3, crtaj, osveziBolid, kreniTrku };
