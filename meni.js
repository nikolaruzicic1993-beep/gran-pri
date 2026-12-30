// Meniji: početak, izbor trke, garaža, salon, podešavanja, rezultati.
const GRUPE = [['Snaga', []], ['Boje i lak', ['boja1', 'boja2', 'boja3', 'lak', 'sara', 'broj', 'nalepnice']], ['Karoserija', ['nos', 'krilaP', 'krilaZ', 'krilaBoja', 'bokovi', 'poklopac', 'halo', 'pod', 'izduv', 'ogledala', 'visina', 'zvuk']],
  ['Točkovi', ['felne', 'felneBoja', 'gume', 'gumeBoja']], ['Vozač', ['kaciga', 'kacigaBoja', 'odelo']], ['Ukrasi i svetla', ['ukrasG', 'ukrasN', 'lampice', 'neon', 'trag']]];
const kat = id => DELOVI.find(d => d.id === id), M = { ekran: 'glavni', grupa: 0, salon: 0, proba: null };
const PUTANJE = {}, putanjaZa = d => PUTANJE[d.id] ||= uzorkuj(d);

// Šta igrač već ima: besplatno, kupljeno ili fabrički deo nekog svog bolida.
function cena(id, v) {
  const k = kat(id); if (k.tip === 'broj' || v === '') return 0;
  if (k.tip === 'boja') { if (k.cenaPrve && !S.ima[id]) return k.cenaPrve; const i = BOJE.indexOf(v); if (i >= 0 && i < BESPLATNIH_BOJA || S.ima['boja:' + v] || S.ima.slobodna || Object.keys(S.kola).some(b => bolidPo(b).boje.includes(v)) || v === kat(id).fabricka || v === pocetniIzgled(BOLIDI[0])[id]) return 0; return i < 0 ? CENA_SLOBODNE : CENA_BOJE; }
  return S.ima[id + ':' + v] || Object.keys(S.kola).some(b => bolidPo(b).delovi[id] === v) ? 0 : k.opcije[v][1];
}
function oznaciKupljeno(id, v) { const k = kat(id); if (k.tip === 'boja') { if (k.cenaPrve) S.ima[id] = 1; if (BOJE.includes(v)) S.ima['boja:' + v] = 1; else S.ima.slobodna = 1; } else S.ima[id + ':' + v] = 1; }
const imeOpcije = (id, v) => { const k = kat(id); return k.tip === 'boja' ? k.ime.toLowerCase() : k.opcije[v][0].toLowerCase(); };

const novacHtml = () => `<div class="novac"><i class="nov"></i><b>${novcem(S.novac)}</b></div>`;
const traka2 = (naslov) => `<header><button class="nazad" data-a="nazad" aria-label="Nazad"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${naslov}</h2>${novacHtml()}</header>`;
function slicica(d) {
  const P = putanjaZa(d), a = Math.min(...P.x), b = Math.max(...P.x), c = Math.min(...P.z), e = Math.max(...P.z), r = 84 / Math.max((b - a) / 1.7, e - c), t = P.x.map((x, i) => i % 4 ? '' : `${(100 - (x - (a + b) / 2) * r).toFixed(1)},${(78 - (P.z[i] - (c + e) / 2) * r).toFixed(1)}`).filter(Boolean).join(' ');
  return `<svg viewBox="0 0 200 156" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="n-${d.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.nebo[0]}"/><stop offset=".6" stop-color="${d.nebo[1]}"/><stop offset="1" stop-color="${d.nebo[2]}"/></linearGradient></defs><rect x="-60" width="320" height="156" fill="url(#n-${d.id})"/><polygon points="${t}" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="12" stroke-linejoin="round"/><polygon points="${t}" fill="none" stroke="${d.ivice || '#fff'}" stroke-width="6" stroke-linejoin="round"/></svg>`;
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
  glavni: () => `<div class="glavni"><h1>${PRAZNIK ? 'Praznični<br>gran pri' : 'Gran pri'}</h1><nav><button class="veliko" data-a="idi" data-v="trka">Vozi</button><button data-a="idi" data-v="garaza" class="${dostupna() ? 'novo' : ''}">Garaža</button><button data-a="idi" data-v="salon" class="${S.novac >= ciljBolid()?.cena ? 'novo' : ''}">Salon bolida</button><button data-a="idi" data-v="izazovi">Izazovi</button><button data-a="idi" data-v="podesavanja">Podešavanja</button></nav></div>${novacHtml()}`,
  trka: () => { const t = S.trka, z = TEZINE[t.tezina]; return `<div class="ceo">${traka2('Izaberi trku')}<div class="staze">${STAZE.map(d => `<button class="staza" data-a="staza" data-v="${d.id}" aria-pressed="${d.id === t.staza}">${slicica(d)}${pehari(d.id)}<span><b>${!PRAZNIK && d.imeInace || d.ime}</b><small>${S.rekordi[d.id] ? 'Najbolji krug ' + vreme(S.rekordi[d.id]) : d.opis}</small></span></button>`).join('')}</div>
    <footer>${biraj('Težina', TEZINE.map((q, i) => [i, q.ime]), t.tezina, 'tezina')}${biraj('Broj krugova', [[2, '2 kruga'], [3, '3 kruga'], [5, '5 krugova']], t.krugova, 'krugova')}<p>${z.opis}. Pobeda donosi <b>${novcem(nagrada(1, t.tezina, 0, t.krugova).plasman)}</b></p><button class="veliko" data-a="kreni">Kreni</button></footer></div>`; },
  garaza: () => { const k = { ...izgledSada(), ...(M.proba ? { [M.proba.id]: M.proba.v } : {}) }; return `<div class="ploca">${traka2(bolidPo(S.izabran).ime)}<div class="grupe">${GRUPE.map(([n], i) => `<button data-a="grupa" data-v="${i}" aria-pressed="${i === M.grupa}">${n}</button>`).join('')}</div><div class="delovi">${M.grupa ? GRUPE[M.grupa][1].map(id => deoHtml(kat(id), k)).join('') : NADOGRADNJE.map(nadogradnjaHtml).join('')}</div>${M.proba ? `<div class="kupi"><p>Isprobavaš: ${imeOpcije(M.proba.id, M.proba.v)}</p><button data-a="odustani">Vrati</button><button class="veliko" data-a="kupi" ${S.novac < M.proba.c ? 'disabled' : ''}>${S.novac < M.proba.c ? 'Fali ' + novcem(M.proba.c - S.novac) : 'Kupi za ' + novcem(M.proba.c)}</button></div>` : ''}</div>`; },
  salon: () => { const b = BOLIDI[M.salon], ima = S.kola[b.id], q = snaga(b, ima && S.nadogradnje[b.id] || {}), s = (n, v, a, z) => `<div class="mera"><span>${n}</span><i><i style="width:${Math.round(18 + 82 * (v - a) / (z - a))}%"></i></i></div>`; return `<div class="ploca salon">${traka2('Salon bolida')}<div class="bolid"><button data-a="salon" data-v="-1" aria-label="Prethodni bolid"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div><h3>${b.ime}</h3><p>Klasa ${b.klasa} od 5</p></div><button data-a="salon" data-v="1" aria-label="Sledeći bolid"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
    <div class="mere">${s(`Brzina ${Math.round(q.v * 3.6)} km/h`, q.v, 72, 100)}${s('Ubrzanje', q.a, 18.5, 31.5)}${s('Držanje', q.g, 40, 59.5)}${s('Kočnice', q.b, 38, 67.5)}</div>${ima ? `<button class="veliko" data-a="vozi" ${S.izabran === b.id ? 'disabled' : ''}>${S.izabran === b.id ? 'Tvoj izbor' : 'Izaberi'}</button>` : `<button class="veliko" data-a="kupiBolid" ${S.novac < b.cena ? 'disabled' : ''}>${S.novac < b.cena ? `Cena ${novcem(b.cena)}, fali ${novcem(b.cena - S.novac)}` : 'Kupi za ' + novcem(b.cena)}</button>${S.probano[b.id] ? '' : '<button data-a="probaj">Probna trka, jednom besplatno</button>'}`}</div>`; },
  podesavanja: () => { const p = S.pod, kl = (id, ime, v, a, b, k) => `<label class="red" for="${id}"><span>${ime}</span><input type="range" id="${id}" min="${a}" max="${b}" step="${k}" value="${v}"></label>`, pr = (id, ime, op, v) => `<label class="red" for="${id}"><span>${ime}<small>${op}</small></span><input type="checkbox" id="${id}" ${v ? 'checked' : ''}></label>`;
    return `<div class="ploca">${traka2('Podešavanja')}<div class="delovi"><h4>Skretanje</h4>${biraj('Skretanje', [['nagib', 'Naginjanje telefona'], ['dodir', 'Volan na ekranu']], p.upravljanje, 'upravljanje')}${kl('osetljivost', 'Osetljivost nagiba', p.osetljivost, .5, 2, .1)}${pr('obrni', 'Obrni smer nagiba', 'Ako bolid skreće na pogrešnu stranu', p.obrni)}${pr('pomoc', 'Pomoć pri vožnji', 'Bolid se sam ispravlja duž puta', p.pomoc)}${pr('autoGas', 'Automatski gas', 'Vozi sam, ti skrećeš i kočiš', p.autoGas)}${kl('zvuk', 'Zvuk', p.zvuk, 0, 1, .05)}${kl('muzika', 'Muzika', p.muzika, 0, 1, .05)}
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
  e.innerHTML = EKRANI[M.ekran](); e.hidden = false;
  if (isti && sk) e.querySelector('.delovi').scrollTop = sk; if (istiEkran && sg) e.querySelector('.grupe').scrollLeft = sg; const st = e.querySelector('.staze'); if (st) istiEkran ? st.scrollLeft = sx : st.scrollLeft = st.querySelector('[aria-pressed=true]').offsetLeft - st.offsetLeft - 16;
  const us = innerWidth < innerHeight, p = M.ekran === 'garaza' || M.ekran === 'salon' || M.ekran === 'izazovi' || M.ekran === 'podesavanja'; GAR.cx = us ? 0 : p ? .23 : M.ekran === 'glavni' ? -.16 : 0; GAR.cy = us ? (p ? .25 : M.ekran === 'glavni' ? -.04 : 0) : 0; GAR.cd = p ? 7.4 : 8.2;
}
function osveziBolid() { if (M.ekran === 'salon') { const b = BOLIDI[M.salon]; prikaziBolid({ ...pocetniIzgled(b), ...S.kola[b.id] }, b); } else prikaziBolid({ ...izgledSada(), ...(M.proba ? { [M.proba.id]: M.proba.v } : {}) }, bolidPo(S.izabran)); }
function probaj(id, v) {
  const c = cena(id, v); if (c) M.proba = { id, v, c }; else { M.proba = null; S.kola[S.izabran] = { ...izgledSada(), [id]: v }; sacuvaj(); }
  if (id === 'zvuk') Zvuk.probaMotora(v); else Zvuk.efekat('klik'); osveziBolid(); crtaj();
}
function idi(e) { const bio = M.ekran; M.ekran = e; M.proba = null; if (e === 'salon') M.salon = BOLIDI.findIndex(b => b.id === S.izabran); if (e === 'salon' || bio === 'salon' || bio === 'garaza' || !GAR.auto) osveziBolid(); crtaj(); }

const AKCIJE = {
  idi, nazad: () => idi('glavni'), staza: v => { S.trka.staza = v; sacuvaj(); crtaj(); }, tezina: v => { S.trka.tezina = +v; sacuvaj(); crtaj(); }, krugova: v => { S.trka.krugova = +v; sacuvaj(); crtaj(); },
  grupa: v => { M.grupa = +v; if (M.proba) { M.proba = null; osveziBolid(); } crtaj(); }, deo: (v, d) => probaj(d.id, kat(d.id).tip === 'boja' ? v : +v), odustani: () => { M.proba = null; osveziBolid(); crtaj(); },
  kupi: () => { const p = M.proba; if (!p || S.novac < p.c) return; S.novac -= p.c; oznaciKupljeno(p.id, p.v); Zvuk.efekat('kupi'); probaj(p.id, p.v); },
  salon: v => { M.salon = mod(M.salon + +v, BOLIDI.length); osveziBolid(); crtaj(); }, vozi: () => { S.izabran = BOLIDI[M.salon].id; sacuvaj(); crtaj(); },
  kupiBolid: () => { const b = BOLIDI[M.salon]; if (S.kola[b.id] || S.novac < b.cena) return; S.novac -= b.cena; S.kola[b.id] = pocetniIzgled(b); S.izabran = b.id; sacuvaj(); Zvuk.efekat('kraj'); crtaj(); },
  nadogradi: v => { const n = nivo(v), c = cenaNadogradnje(bolidPo(S.izabran), n); if (n >= NIVOA || S.novac < c) return; S.novac -= c; (S.nadogradnje[S.izabran] ||= {})[v] = n + 1; sacuvaj(); Zvuk.efekat('kupi'); crtaj(); },
  probaj: async () => { const b = BOLIDI[M.salon]; if (S.kola[b.id] || S.probano[b.id]) return; if (S.pod.upravljanje === 'nagib') await ukljuciNagib(); S.probano[b.id] = 1; sacuvaj(); kreniTrku(b); },
  upravljanje: async v => { S.pod.upravljanje = v; sacuvaj(); crtaj(); if (v === 'nagib') poruka(await ukljuciNagib() ? 'Nagib radi' : nagibRazlog, 6); },
  kreni: async () => { sacuvaj(); if (S.pod.upravljanje === 'nagib') await ukljuciNagib(); kreniTrku(); },
  opet: () => { $('rezultat').hidden = true; kreniTrku(); }, uMeni: () => { $('rezultat').hidden = $('pauza').hidden = true; if (IG) ocistiTrku(); pauza = false; nazadUMeni('trka'); }, uGarazu: () => { $('rezultat').hidden = true; if (IG) ocistiTrku(); nazadUMeni('garaza'); },
  nastavi: () => postaviPauzu(false), ispocetka: () => { $('pauza').hidden = true; kreniTrku(IG?.proba); }, pauza: () => postaviPauzu(true), kamera: promeniKameru,
};
function kreniTrku(proba) { $('meni').hidden = true; $('ucitava').hidden = false; setTimeout(() => { try { pokreniTrku(S.trka.staza, S.trka.tezina, S.trka.krugova, proba); } finally { $('ucitava').hidden = true; poslednji = performance.now(); } }, 60); }
function nazadUMeni(e) { document.body.className = PRAZNIK ? 'praznik' : ''; velicina(); $('semafor').hidden = true; osveziBolid(); idi(e); Zvuk.muzika(true); }
function rezultati(I) {
  const T = I.T, n = I.nagrada, red = [...T.kola].sort((a, b) => a.mesto - b.mesto), m = T.igrac;
  $('rezultat').innerHTML = `<div class="list"><h2>${m.mesto === 1 ? 'Pobeda!' : m.mesto + '. mesto'}<small>Najbolji krug ${vreme(m.najbolji)}${n.rekord ? ', novi rekord' : ''}</small></h2><ol>${red.map(k => `<li class="${k === m ? 'ti' : ''}"><b>${k.mesto}</b><span>${k.ime}</span><small>${k.kraj ? vreme(k.kraj) : 'još vozi'}</small></li>`).join('')}</ol><div class="zarada"><p><span>Plasman</span><b>${novcem(n.plasman)}</b></p><p><span>Novčići (${m.novcici})</span><b>${novcem(n.novcici)}</b></p>${n.prva ? `<p><span>Prva pobeda ovde</span><b>${novcem(n.prva)}</b></p>` : ''}${n.izazovi.map(q => `<p class="uspeh"><span>${q.opis}</span><b>${novcem(q.nagrada)}</b></p>`).join('')}<p class="zbir"><span>Stanje</span><b>${novcem(S.novac)}</b></p></div><div class="sledeci">${sledeciBolid(I.proba)}</div><div class="dugmad"><button class="veliko" data-a="opet">Još jednom</button><button data-a="uGarazu">Garaža</button><button data-a="uMeni">Druga staza</button></div></div>`;
  $('rezultat').hidden = false;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (!['deo', 'kupi', 'kupiBolid'].includes(b.dataset.a)) Zvuk.efekat('klik'); AKCIJE[b.dataset.a]?.(b.dataset.v, b.dataset); });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.boja) probaj(t.dataset.boja, t.value); else if (t.id === 'brojIn') probaj('broj', stegni(Math.round(+t.value) || 1, 1, 99)); else if (t.type === 'checkbox') { S.pod[t.id] = t.checked; sacuvaj(); } });
document.addEventListener('input', e => { const t = e.target; if (t.type === 'range') { S.pod[t.id] = +t.value; sacuvaj(); Zvuk.glasnoca(); } });
document.addEventListener('pointerup', () => { Zvuk.pokreni(); if (!IG) Zvuk.muzika(true); });
addEventListener('resize', () => { if (!IG) crtaj(); });

document.body.className = PRAZNIK ? 'praznik' : '';
velicina(); idi('glavni'); $('ucitava').hidden = true; requestAnimationFrame(petlja);
document.fonts?.load('italic 800 40px "Barlow Condensed"').then(() => { if (!IG) osveziBolid(); }, () => {});   // broj na laku traži pravi font
window.__igra = { S, get IG() { return IG; }, kadar, GAR, M, idi, ulaz, nagibIz, Zvuk, r3, crtaj, osveziBolid, kreniTrku };
