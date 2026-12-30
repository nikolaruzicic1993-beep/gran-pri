// Podaci igre: staze, bolidi, delovi, moći, težine i nagrade. Bez crtanja, da bi mogli i u probu.
const PRAZNIK = (() => {           // od 1. decembra do Srpske nove godine
  const d = new Date(), m = d.getMonth(), rucno = globalThis.location && new URLSearchParams(location.search).get('praznik');
  return rucno ? rucno === '1' : m === 11 || (m === 0 && d.getDate() <= 14);
})();

// tacke: [x, z, visina] u desetinama metra; prva tačka je na startnom pravcu
const STAZE = [
  { id: 'grad', ime: 'Praznični grad', opis: 'Uske ulice i stari trg', imeInace: 'Stari grad',
    tacke: [[0,0],[16,0],[30,1],[37,8],[35,19],[25,23],[24,32],[33,39],[30,49],[18,51],[8,45],[6,34],[-4,30],[-14,36],[-25,31],[-27,18],[-24,6],[-14,0]],
    mokar: .42, oblaci: '#a98bb0', nebo: ['#0b1440','#5b4a8a','#f0a07a'], magla: ['#5a4f86',140,720], sunce: ['#ffd9b8',1.5,[-.5,.7,.4]], ambijent: ['#a9b4ff','#6b5a6e',1.7],
    tlo: ['#e9f0fa','#cfdcf0'], tloInace: ['#6f7a5e','#7d866a'], rub: '#c9cfda', put: '#4a4d58', neravnine: 0, zvezde: 1, sneg: 1,
    rekviziti: [['kuca',{niz:15,od:9}],['fenjer',{niz:30,od:2.5}],['jelka',{broj:90,od:20,do:80}],['ledara',{broj:8,od:3,do:5}]] },
  { id: 'planina', ime: 'Snežna planina', opis: 'Strmi usponi kroz četinare',
    tacke: [[0,0,0],[14,1,1],[25,-7,3],[37,-4,6],[42,8,9],[34,19,12],[22,17,14],[13,25,15],[19,37,17],[11,47,16],[-3,45,13],[-8,33,10],[-19,29,8],[-29,35,6],[-39,26,5],[-36,12,3],[-26,3,1],[-14,0,0]],
    oblaci: '#ffffff', nebo: ['#3f86d8','#9fd0f5','#f4f8ff'], magla: ['#d3e6f8',160,900], sunce: ['#fff2d8',2.3,[.5,.8,-.3]], ambijent: ['#d6e8ff','#9fb0c8',1.5],
    tlo: ['#ffffff','#dbe8f6'], rub: '#e8eef6', put: '#565b66', neravnine: 34, planine: ['#8fa6c4','#ffffff'], sneg: 1,
    rekviziti: [['jelka',{broj:420,od:3,do:130}],['stena',{broj:40,od:4,do:70}],['brvnara',{broj:16,od:10,do:50}]] },
  { id: 'pustinja', ime: 'Zlatne dine', opis: 'Duge brze krivine i peščane stene',
    tacke: [[0,0,0],[20,-2,0],[38,4,1],[47,18,3],[39,33,4],[24,31,2],[14,22,0],[3,27,1],[0,41,3],[-14,49,5],[-30,43,4],[-35,28,2],[-25,17,1],[-31,5,0],[-18,0,0]],
    oblaci: '#ffe6c4', nebo: ['#2f6fc0','#f6b46a','#ffe2ad'], magla: ['#f3c98d',180,1000], sunce: ['#ffe0a8',2.6,[-.6,.55,.3]], ambijent: ['#ffe9c8','#c98d54',1.3],
    tlo: ['#eebf77','#dca45c'], rub: '#e6b46c', put: '#5e564f', neravnine: 20, planine: ['#b5633a','#d98b55'],
    rekviziti: [['kaktus',{broj:150,od:3,do:100}],['mesa',{broj:26,od:45,do:190}],['piramida',{broj:5,od:60,do:200}],['stena',{broj:60,od:3,do:80,boja:'#c07a48'}],['palma',{broj:40,od:3,do:30}]] },
  { id: 'plaza', ime: 'Tropska obala', opis: 'Petlja pored mora i spirala među palmama',
    elementi: [['petlja',16,62],['nagib',178,229,-48],['nagib',237,300,52],['spirala',456,494],['skok',560,594]],
    tacke: [[0,0,0],[18,0,0],[32,-4,1],[45,4,2],[42,18,2],[31,24,3],[28,34,4],[36,45,3],[26,54,2],[10,47,1],[-3,52,1],[-17,45,0],[-15,31,0],[-25,23,0],[-37,15,0],[-30,2,0],[-14,0,0]],
    oblaci: '#ffc0ac', nebo: ['#3b2f86','#ff7f6e','#ffd08a'], magla: ['#ff9f84',200,1100], sunce: ['#ffc58f',2.3,[.7,.4,.5]], ambijent: ['#ffd8c8','#8a7bb0',1.6],
    tlo: ['#f5dfae','#8fbf62'], rub: '#f0d8a4', put: '#535564', neravnine: -16, voda: '#1f9fb8',
    rekviziti: [['palma',{broj:300,od:3,do:60}],['suncobran',{broj:60,od:3,do:30}],['koliba',{broj:16,od:8,do:40}],['stena',{broj:40,od:5,do:70}]] },
  { id: 'svemir', ime: 'Saturnov prsten', opis: 'Spirala naopačke i petlja među asteroidima',
    elementi: [['spirala',18,56],['nagib',221,260,-55],['skok',327,361],['nagib',428,459,-50],['petlja',606,650]],
    tacke: [[0,0,0],[20,0,2],[37,5,6],[41,20,12],[30,31,16],[16,27,16],[6,35,12],[12,49,8],[2,60,8],[-14,56,12],[-19,41,16],[-13,28,12],[-24,19,6],[-37,22,4],[-46,10,2],[-36,-2,0],[-16,0,0]],
    mokar: .3, nebo: ['#05030f','#1a0f3d','#3a1a5e'], magla: ['#160d33',300,1600], sunce: ['#e6dcff',2.2,[.4,.8,-.4]], ambijent: ['#8f86ff','#4d2a70',1.6],
    tlo: null, rub: '#3a3f78', put: '#2a2b4d', ivice: '#59e0ff', zvezde: 3, planete: 1,
    rekviziti: [['asteroid',{broj:170,od:10,do:140,lebdi:50}],['kristal',{broj:80,od:4,do:26,lebdi:8}],['satelit',{broj:14,od:14,do:60,lebdi:22}]] },
  { id: 'vulkan', ime: 'Vatreno grotlo', opis: 'Skok i petlja iznad lave',
    elementi: [['spirala',17,54],['nagib',400,432,-50],['nagib',467,527,54],['skok',530,560],['petlja',565,610]],
    tacke: [[0,0,0],[15,0,0],[28,5,2],[31,17,5],[43,22,8],[46,35,10],[35,43,9],[22,37,7],[11,43,5],[8,55,4],[-6,58,3],[-14,47,4],[-10,34,5],[-20,26,5],[-33,30,3],[-41,20,1],[-34,6,0],[-15,0,0]],
    oblaci: '#4a2220', nebo: ['#1a0508','#6e1710','#ff7a2e'], magla: ['#5c1a12',130,760], sunce: ['#ffb27a',1.9,[-.3,.7,-.6]], ambijent: ['#ff9d78','#5a2320',1.6],
    tlo: ['#3a2c2e','#2a1f22'], rub: '#4c3a3a', put: '#3c3a40', neravnine: 26, voda: '#ff5a14', lava: 1, planine: ['#2b1a1c','#ff6a22'], pepeo: 1,
    rekviziti: [['stena',{broj:170,od:3,do:110,boja:'#3b2f33'}],['usijana',{broj:80,od:3,do:60}],['suvo',{broj:90,od:3,do:70}]] },
  { id: 'neon', ime: 'Neonski megagrad', opis: 'Petlja i spirala među soliterima',
    elementi: [['spirala',18,56],['nagib',73,135,58],['petlja',263,309],['nagib',439,500,50],['skok',596,630]],
    tacke: [[0,0,0],[22,0,0],[35,3,2],[37,15,4],[26,20,5],[27,30,5],[40,33,3],[42,45,1],[30,51,0],[12,50,0],[8,38,0],[-4,34,2],[-8,46,4],[-22,48,5],[-30,38,4],[-24,26,2],[-32,16,0],[-30,3,0],[-14,0,0]],
    mokar: .26, nebo: ['#07051c','#1c1250','#b0308a'], magla: ['#2a1450',150,800], sunce: ['#b8b0ff',1.3,[.3,.9,.3]], ambijent: ['#a08cff','#8a2f78',1.7],
    tlo: ['#262a44','#1e2138'], rub: '#383d60', put: '#30324a', ivice: '#ff4fc8', neravnine: 0, zvezde: 1,
    rekviziti: [['soliter',{niz:24,od:12}],['reklama',{niz:75,od:3}],['soliter',{broj:80,od:50,do:200}]] },
  { id: 'slatkisi', ime: 'Zemlja slatkiša', opis: 'Petlja, spirala i skok u šećerni sneg',
    elementi: [['spirala',18,54],['nagib',197,255,-52],['petlja',351,396],['skok',399,431],['nagib',442,472,-48]],
    tacke: [[0,0,0],[16,0,1],[28,-6,3],[40,0,5],[41,14,6],[29,19,5],[17,16,3],[9,24,2],[16,35,3],[29,38,5],[29,51,6],[14,56,4],[0,49,2],[-9,38,1],[-23,42,2],[-35,33,3],[-31,20,2],[-37,8,1],[-26,-2,0],[-12,0,0]],
    oblaci: '#fff2f8', nebo: ['#6fc3f2','#ffb3d6','#fff0f6'], magla: ['#ffd0e4',160,820], sunce: ['#fff0dc',2.1,[.4,.8,.4]], ambijent: ['#fff0fa','#e79ac0',1.6],
    tlo: ['#fff4f8','#ffc4dc'], rub: '#ffe3ee', put: '#7a4a35', neravnine: 22, sneg: 1,
    rekviziti: [['lizalica',{broj:150,od:3,do:80}],['stapic',{broj:130,od:3,do:60}],['medenjak',{broj:34,od:9,do:60}],['bombona',{broj:120,od:3,do:60}],['jelka',{broj:80,od:10,do:110,boja:'#7fd6b0'}]] },
  { id: 'pol', ime: 'Severni pol', opis: 'Petlja, spirala i skok pod polarnom svetlošću',
    elementi: [['petlja',17,62],['skok',65,97],['nagib',179,238,-52],['spirala',383,420],['nagib',538,566,-50]],
    tacke: [[0,0,0],[18,0,0],[33,4,1],[44,14,2],[38,26,3],[24,25,4],[17,35,4],[25,47,3],[16,57,2],[2,52,1],[-6,41,1],[-19,45,2],[-31,53,2],[-43,44,2],[-39,30,1],[-26,24,0],[-29,10,0],[-16,0,0]],
    mokar: .5, nebo: ['#041028','#0b3a5c','#3f8f9c'], magla: ['#1c4a66',170,900], sunce: ['#c8e8ff',1.6,[-.4,.8,.2]], ambijent: ['#a8e0ff','#5a7da8',1.7],
    tlo: ['#dff1ff','#a9cfee'], rub: '#cfe6f8', put: '#4b6076', neravnine: 16, zvezde: 2, polarna: 1, sneg: 1, voda: '#0f4a70',
    rekviziti: [['iglo',{broj:36,od:7,do:60}],['ledenica',{broj:170,od:3,do:90}],['sneško',{broj:60,od:3,do:20}],['radionica',{broj:12,od:12,do:50}],['jelka',{broj:90,od:8,do:100}]] },
  { id: 'okean', ime: 'Dno okeana', opis: 'Petlja i spirala među koralima',
    elementi: [['petlja',16,62],['nagib',268,302,-50],['skok',326,358],['nagib',385,414,50],['spirala',528,566]],
    tacke: [[0,0,0],[17,0,-1],[31,3,-3],[36,15,-5],[47,24,-6],[45,38,-5],[31,41,-3],[20,33,-2],[8,36,-3],[5,49,-5],[-8,56,-6],[-22,50,-5],[-23,36,-3],[-34,28,-2],[-37,14,-1],[-27,5,0],[-13,0,0]],
    nebo: ['#4fd0e0','#0f6f9c','#063a66'], magla: ['#0d5f8c',70,520], sunce: ['#c8fff4',1.8,[.1,1,.1]], ambijent: ['#8feaff','#1f5f80',1.8],
    tlo: ['#d8c993','#8fa88a'], rub: '#c8bc8c', put: '#3a5566', ivice: '#7dffd8', neravnine: 24, mehurici: 1,
    rekviziti: [['koral',{broj:260,od:3,do:80}],['alga',{broj:260,od:3,do:70}],['brod',{broj:7,od:24,do:70}],['stena',{broj:90,od:3,do:80,boja:'#55707a'}]] },
];

const TEZINE = [
  { ime: 'Lako', opis: 'Protivnici čekaju, a igra pomaže pri kočenju i skretanju', mnozi: 1, vestina: .74, tempo: .8, najsporije: .45, cekaj: 120, juri: 500, klasa: [1,1], mudrost: .35 },
  { ime: 'Srednje', opis: 'Poštena trka', mnozi: 1.6, vestina: .84, tempo: .98, najsporije: .78, cekaj: 2200, juri: 4000, klasa: [1,2], mudrost: .6 },
  { ime: 'Teško', opis: 'Brzi bolidi, malo grešaka', mnozi: 2.5, vestina: .92, tempo: 1, najsporije: .78, cekaj: 4500, juri: 3200, klasa: [2,4], mudrost: .85 },
  { ime: 'Legenda', opis: 'Bez milosti', mnozi: 4, vestina: 1, tempo: 1.01, najsporije: .78, cekaj: 9000, juri: 2600, klasa: [4,5], mudrost: 1 },
];
const PLASMAN = [500, 350, 250, 170, 120, 90, 70, 50];
const VREDNOST_NOVCICA = 10;
const nagrada = (mesto, tezina, novcici, krugova) =>
  ({ plasman: Math.round(PLASMAN[mesto - 1] * TEZINE[tezina].mnozi * krugova / 3), novcici: novcici * VREDNOST_NOVCICA });

// Izazovi: tri su uvek aktivna, napredak se sabira kroz završene trke, a ispunjen se menja novim. id je i ključ brojača u trci.
const IZAZOVI = [
  { id: 'novcici', opis: 'Skupi 60 novčića', cilj: 60, nagrada: 400 }, { id: 'pogodak', opis: 'Pogodi 4 protivnika', cilj: 4, nagrada: 500 },
  { id: 'ploca', opis: 'Pređi preko 8 turbo ploča', cilj: 8, nagrada: 400 }, { id: 'pretekao', opis: 'Osvoji 12 mesta preticanjem', cilj: 12, nagrada: 500 },
  { id: 'pobeda', opis: 'Pobedi u 2 trke', cilj: 2, nagrada: 700 }, { id: 'postolje', opis: 'Budi među prva tri u 3 trke', cilj: 3, nagrada: 600 },
  { id: 'cisto', opis: 'Završi trku bez udara u ogradu', cilj: 1, nagrada: 500 }, { id: 'start', opis: 'Izvedi 2 savršena starta', cilj: 2, nagrada: 400 },
  { id: 'rekord', opis: 'Postavi novi rekord kruga', cilj: 1, nagrada: 400 }];
const izazovPo = id => IZAZOVI.find(q => q.id === id), nagradaIzazova = (q, uradjeno) => Math.round(q.nagrada * (1 + Math.min(4, uradjeno * .1)) / 10) * 10;   // raste sa brojem ispunjenih, do pet puta
function dopuniIzazove(S, bez = []) { while (S.izazovi.length < 3) { const l = IZAZOVI.filter(q => !bez.includes(q.id) && !S.izazovi.some(a => a.id === q.id)); S.izazovi.push({ id: l[Math.floor(Math.random() * l.length)].id, n: 0 }); } }
function obradiIzazove(S, br) {                                  // vraća ispunjene i dodaje novac
  const gotovi = [];
  for (const a of S.izazovi) { const q = izazovPo(a.id); a.n = Math.min(q.cilj, a.n + (br[a.id] || 0)); if (a.n >= q.cilj) { const n = nagradaIzazova(q, S.izazova++); S.novac += n; gotovi.push({ id: a.id, opis: q.opis, nagrada: n }); } }
  S.izazovi = S.izazovi.filter(a => a.n < izazovPo(a.id).cilj); dopuniIzazove(S, gotovi.map(g => g.id)); return gotovi;
}

// v: najveća brzina m/s, a: ubrzanje, g: držanje, b: kočenje
const BOLIDI = [
  { id: 'vrabac', ime: 'Vrabac', klasa: 1, cena: 0, s: {v:72,a:18.5,g:40,b:38}, trup: 0, delovi: {nos:0,krilaP:0,krilaZ:0,bokovi:0,poklopac:0,halo:0,izduv:0,felne:0}, boje: ['#d3202f','#ffffff','#1c7a43'] },
  { id: 'lasta', ime: 'Lasta', klasa: 1, cena: 3000, s: {v:74,a:19.2,g:41.5,b:40}, trup: 0, delovi: {nos:2,krilaP:0,krilaZ:1,bokovi:1,poklopac:0,halo:0,izduv:3,felne:1}, boje: ['#1f5fd0','#ffd23c','#ffffff'] },
  { id: 'kobac', ime: 'Kobac', klasa: 2, cena: 8000, s: {v:76.5,a:20,g:42.5,b:43}, trup: 1, delovi: {nos:1,krilaP:1,krilaZ:2,bokovi:4,poklopac:1,halo:0,izduv:1,felne:0}, boje: ['#101318','#d8a83a','#ffffff'] },
  { id: 'jastreb', ime: 'Jastreb', klasa: 2, cena: 13000, s: {v:79,a:21,g:44,b:45}, trup: 1, delovi: {nos:4,krilaP:1,krilaZ:3,bokovi:0,poklopac:2,halo:0,izduv:1,felne:2}, boje: ['#ffffff','#e4572e','#1b2a49'] },
  { id: 'soko', ime: 'Soko', klasa: 3, cena: 24000, s: {v:82,a:22.5,g:45.5,b:48}, trup: 2, delovi: {nos:3,krilaP:2,krilaZ:0,bokovi:2,poklopac:1,halo:0,izduv:2,felne:3}, boje: ['#e02828','#101010','#ffffff'] },
  { id: 'vihor', ime: 'Vihor', klasa: 3, cena: 34000, s: {v:84,a:23.5,g:46.5,b:49}, trup: 2, delovi: {nos:2,krilaP:3,krilaZ:3,bokovi:3,poklopac:3,halo:0,izduv:2,felne:4}, boje: ['#13a08a','#e8edf0','#0b3d3a'] },
  { id: 'orao', ime: 'Orao', klasa: 4, cena: 55000, s: {v:87,a:24.5,g:48,b:52}, trup: 3, delovi: {nos:3,krilaP:2,krilaZ:4,bokovi:2,poklopac:3,halo:1,izduv:0,felne:3}, boje: ['#ff7a00','#1a6fd0','#0e1116'] },
  { id: 'grom', ime: 'Grom', klasa: 4, cena: 75000, s: {v:89,a:25.3,g:49.5,b:53}, trup: 3, delovi: {nos:0,krilaP:4,krilaZ:5,bokovi:1,poklopac:4,halo:1,izduv:4,felne:5}, boje: ['#b9c4cc','#00b8a9','#111417'] },
  { id: 'feniks', ime: 'Feniks', klasa: 5, cena: 120000, s: {v:92,a:27,g:51,b:56}, trup: 4, delovi: {nos:4,krilaP:5,krilaZ:6,bokovi:5,poklopac:4,halo:2,izduv:4,felne:6}, boje: ['#c2121f','#f2b632','#17090b'] },
  { id: 'kometa', ime: 'Kometa', klasa: 5, cena: 180000, s: {v:95,a:28,g:53,b:58}, trup: 4, delovi: {nos:2,krilaP:5,krilaZ:4,bokovi:5,poklopac:5,halo:2,izduv:4,felne:7}, boje: ['#eef6ff','#2b2f77','#59e0ff'] },
];

// Nadogradnje se kupuju posebno za svaki bolid, po četiri nivoa; pun bolid je otprilike kao sledeći u salonu.
const NADOGRADNJE = [{ id: 'gume', ime: 'Gume', opis: 'Bolje držanje u krivini' }, { id: 'motor', ime: 'Motor', opis: 'Veća brzina i ubrzanje' }, { id: 'kocnice', ime: 'Kočnice', opis: 'Kasnije kočenje' }], NIVOA = 4;
const snaga = (b, n = {}) => ({ v: b.s.v * (1 + .012 * (n.motor || 0)), a: b.s.a * (1 + .03 * (n.motor || 0)), g: b.s.g * (1 + .03 * (n.gume || 0)), b: b.s.b * (1 + .04 * (n.kocnice || 0)) });
const cenaNadogradnje = (b, nivo) => Math.round([300, 600, 1100, 1800][nivo] * (1 + (b.klasa - 1) * 1.2) / 50) * 50;

const BOJE = ['#d3202f','#ffffff','#101318','#1c7a43','#1f5fd0','#ffd23c','#ff7a00','#8a93a0','#7a1fa2','#e75aa0', // besplatne
  '#7a0c18','#ff4b4b','#ff9f8a','#f2b632','#d8a83a','#b8f03c','#2fd06a','#0b3d2a','#13a08a','#59e0ff','#8fd3ff','#0a2a6b','#2b2f77','#b58cff','#ff3fb4','#ffd0e4','#6b4a35','#d9c7a3','#c7d0d8','#3b424c'];
const BESPLATNIH_BOJA = 10, CENA_BOJE = 200, CENA_SLOBODNE = 2500;

// Delovi: [naziv, cena]. Redosled opcija je i njihov broj u bolid.js, zato nove dodavati na kraj.
const DELOVI = [
  { id: 'boja1', ime: 'Glavna boja', tip: 'boja' },
  { id: 'boja2', ime: 'Druga boja', tip: 'boja' },
  { id: 'boja3', ime: 'Treća boja', tip: 'boja' },
  { id: 'lak', ime: 'Lak', opcije: [['Sjajni',0],['Mat',300],['Saten',400],['Metalik',700],['Sedef',1500],['Karbon',2200],['Šljokice',2600],['Hrom',4000],['Led',5000]] },
  { id: 'sara', ime: 'Šara', opcije: [['Jednobojno',0],['Traka',0],['Dve trake',200],['Pola-pola',300],['Strelice',400],['Kockice',500],['Talas',600],['Plamen',900],['Maskirna',900],['Lizalica',1000],['Pahulje',1200],['Poklon',1200],['Munja',1400],['Zvezdano nebo',1800]] },
  { id: 'broj', ime: 'Broj', tip: 'broj' },
  { id: 'nalepnice', ime: 'Nalepnice', opcije: [['Bez',0],['Burek petrol',150],['Kafa turbo',150],['Ćevap racing',150],['Šljiva oktan',150],['Ajvar motorsport',150],['Deda Mraz ekspres',300]] },
  { id: 'nos', ime: 'Nos', opcije: [['Klasičan',0],['Široki',400],['Igla',600],['Spušteni',900],['Stepenasti',900],['Kljun',1300]] },
  { id: 'krilaP', ime: 'Prednje krilo', opcije: [['Jednostavno',0],['Dvostruko',500],['Trostruko',1000],['Sa krilcima',1500],['Delta',1900],['Povijeno',2400],['Sanke',2800]] },
  { id: 'krilaZ', ime: 'Zadnje krilo', opcije: [['Klasično',0],['Nisko',400],['Široko retro',800],['Trospratno',1300],['Zaobljeno',1900],['Labudov vrat',2300],['Dvokrilac',2800],['Bez krila',0]] },
  { id: 'krilaBoja', ime: 'Boja krila', tip: 'boja' },
  { id: 'bokovi', ime: 'Bočne stranice', opcije: [['Klasične',0],['Uzane',600],['Podsečene',1100],['Široke',1100],['Kutijaste',900],['Lebdeće',2600]] },
  { id: 'poklopac', ime: 'Poklopac motora', opcije: [['Niski',0],['Usisnik',500],['Visoki usisnik',900],['Ajkulino peraje',1300],['Peraje i T-krilo',2000],['Dva grebena',2500]] },
  { id: 'halo', ime: 'Zaštita vozača', opcije: [['Bez',0],['Halo',800],['Vetrobran',1500],['Luk',500],['Kavez',900]] },
  { id: 'pod', ime: 'Pod i difuzor', opcije: [['Ravan',0],['Sa krilcima',700],['Veliki difuzor',1200],['Zlatne ivice',1800]] },
  { id: 'izduv', ime: 'Izduv', opcije: [['Jedna cev',0],['Dve cevi',400],['Četiri cevi',900],['Bočne cevi',900],['Trube',1500]] },
  { id: 'zvuk', ime: 'Zvuk V8', opcije: [['Fabrički',0],['Duboki',900],['Vrištavi',1500],['Sirovi',2200]] },
  { id: 'ogledala', ime: 'Ogledala', opcije: [['Obična',0],['Na dugom nosaču',300],['Zaobljena',500],['Bez',0]] },
  { id: 'felne', ime: 'Felne', opcije: [['Pet krakova',0],['Deset krakova',400],['Y kraci',700],['Pun disk',900],['Turbina',1200],['Mrežaste',1500],['Zvezda',1800],['Pahulja',2200],['Lizalica',2200]] },
  { id: 'felneBoja', ime: 'Boja felni', tip: 'boja' },
  { id: 'gume', ime: 'Gume', opcije: [['Slik',0],['Kišne',400],['Bela traka',600],['Zimske sa ekserima',900]] },
  { id: 'gumeBoja', ime: 'Oznaka na gumi', tip: 'boja' },
  { id: 'visina', ime: 'Visina', opcije: [['Trkačka',0],['Spuštena',600],['Podignuta',600]] },
  { id: 'kaciga', ime: 'Kaciga', opcije: [['Jednobojna',0],['Traka',200],['Dvobojna',300],['Zvezda',500],['Deda Mraz',1200]] },
  { id: 'kacigaBoja', ime: 'Boja kacige', tip: 'boja' },
  { id: 'odelo', ime: 'Boja odela', tip: 'boja' },
  { id: 'neon', ime: 'Svetlo ispod', tip: 'boja', bez: 1, cenaPrve: 1500 },
  { id: 'trag', ime: 'Boja nitra', tip: 'boja' },
  { id: 'ukrasN', ime: 'Ukras na nosu', opcije: [['Bez',0],['Crveni nos',500],['Venac',900],['Zlatna figura',1600],['Oči',700],['Brkovi',700]] },
  { id: 'ukrasG', ime: 'Ukras na vrhu', opcije: [['Bez',0],['Zastavica',200],['Kapa Deda Mraza',900],['Jelenski rogovi',1200],['Jelka',1500],['Pokloni',1500],['Sneško',1800],['Kruna',3500],['Propeler',1000],['Mačje uši',800],['Rogovi',1000]] },
  { id: 'lampice', ime: 'Lampice', opcije: [['Bez',0],['Tople',900],['Šarene',1300]] },
];

const pocetniIzgled = b => ({
  boja1: b.boje[0], boja2: b.boje[1], boja3: b.boje[2], lak: 0, sara: 1, broj: 7, nalepnice: 0, krilaBoja: b.boje[1], pod: 0, zvuk: 0, ogledala: 0,
  felneBoja: '#c7d0d8', gume: 0, gumeBoja: '#d3202f', visina: 0, kaciga: 1, kacigaBoja: b.boje[1], odelo: b.boje[0], neon: '', trag: '#59e0ff',
  ukrasN: 0, ukrasG: 0, lampice: 0, ...b.delovi });

const VOZACI = ['Mile Turbo','Rada Kvačilo','Žika Šikana','Goca Gas','Boki Boks','Laza Auspuh','Nada Nitro','Dule Difuzor','Vera Volan','Pera Pit-stop','Stana Slik'];

const MOCI = {
  nitro:  { ime: 'Nitro', boja: '#ff7a00', crtez: '<path d="M4 12h9M2 8h8M5 16h7M12 5l8 7-8 7z"/>' },
  raketa: { ime: 'Raketa', boja: '#d3202f', crtez: '<path d="M4 20l4-1-3-3zM7 14c2-6 6-10 13-11-1 7-5 11-11 13zM9 9l-4 1-2 4 5-1M15 15l-1 4-4 2 1-5"/>' },
  grudva: { ime: 'Grudve', boja: '#4aa3e0', crtez: '<circle cx="8" cy="15" r="5"/><circle cx="17" cy="13" r="3.5"/><circle cx="13" cy="6" r="3"/>' },
  mrlja:  { ime: PRAZNIK ? 'Led' : 'Ulje', boja: '#2b7f9e', crtez: '<path d="M12 3c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z"/><path d="M3 21h18"/>' },
  stit:   { ime: 'Štit', boja: '#1c7a43', crtez: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>' },
  grom:   { ime: 'Grom', boja: '#7a1fa2', crtez: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>' },
  zvezda: { ime: 'Zvezda', boja: '#d99a00', crtez: '<path d="M12 2l3 7 7 .5-5.500 4.700 1.800 7.300L12 17.500 5.700 21.500l1.800-7.300L2 9.500 9 9z"/>' },
};
// Šanse po mestu: vodeći dobija odbranu, poslednji napad i brzinu.
const SANSE = { nitro: [2,5], raketa: [0,4], grudva: [3,3], mrlja: [5,1], stit: [5,2], grom: [0,2], zvezda: [0,2.5] };

const bolidPo = id => BOLIDI.find(b => b.id === id), kat = id => DELOVI.find(d => d.id === id), imeStaze = d => !PRAZNIK && d.imeInace || d.ime;
// Šta igrač već ima: besplatno, kupljeno ili fabrički deo nekog svog bolida.
function cena(id, v) {
  const k = kat(id); if (k.tip === 'broj' || v === '') return 0;
  if (k.tip === 'boja') { const i = BOJE.indexOf(v), prva = k.cenaPrve && !S.ima[id] ? k.cenaPrve : 0; if (i >= 0 && i < BESPLATNIH_BOJA || S.ima['boja:' + v] || S.ima.slobodna || Object.keys(S.kola).some(b => bolidPo(b).boje.includes(v)) || v === pocetniIzgled(BOLIDI[0])[id]) return prva; return prva + (i < 0 ? CENA_SLOBODNE : CENA_BOJE); }
  return S.ima[id + ':' + v] || Object.keys(S.kola).some(b => bolidPo(b).delovi[id] === v) ? 0 : k.opcije[v][1];
}
function oznaciKupljeno(id, v) { const k = kat(id); if (k.tip === 'boja') { if (k.cenaPrve) S.ima[id] = 1; if (BOJE.includes(v)) S.ima['boja:' + v] = 1; else S.ima.slobodna = 1; } else S.ima[id + ':' + v] = 1; }
