// Podaci igre: staze, bolidi, delovi, moći, težine i nagrade. Bez crtanja, da bi mogli i u probu.
const PRAZNIK = (() => {
  // od 1. decembra do Srpske nove godine
  const d = new Date();
  const m = d.getMonth();
  const rucno = globalThis.location && new URLSearchParams(location.search).get('praznik');
  return rucno ? rucno === '1' : m === 11 || (m === 0 && d.getDate() <= 14);
})();

// prepreke: [od, do] u uzorcima, delovi puta na kojima se lopte kotrljaju s kraja na kraj
// uslov: koliko pehara otključava stazu, a cena je za one koji neće da čekaju
// hvat: koliko podloga drži (makadam manje); pad: šta lebdi u vazduhu (PADAVINE u staza.js)
// Posebna stvar svake zaključane staze, uglavnom u uzorcima: dino (deo puta na kome tiranosaurus trči pored bolida), mrak
// (delovi gde se gasi svetlo i pale farovi), trag (svetlosni trag iza bolida, koji puni turbo), kapije (pokretne, daju
// turbo i punu bateriju), suvozac (najavljuje krivine), odskoci (oblaci koji odbace bolid uvis)
// tacke: [x, z, visina] u desetinama metra; prva tačka je na startnom pravcu
const STAZE = [
  {
    id: 'grad',
    ime: 'Praznični grad',
    opis: 'Uske ulice i stari trg',
    imeInace: 'Stari grad',
    tacke: [
      [0, 0], [16, 0], [30, 1], [37, 8], [35, 19], [25, 23], [24, 32], [33, 39], [30, 49], [18, 51], [8, 45], [6, 34],
      [-4, 30], [-14, 36], [-25, 31], [-27, 18], [-24, 6], [-14, 0],
    ],
    mokar: 0.42,
    oblaci: '#a98bb0',
    nebo: ['#0b1440', '#5b4a8a', '#f0a07a'],
    magla: ['#5a4f86', 140, 720],
    sunce: ['#ffd9b8', 1.5, [-0.5, 0.7, 0.4]],
    ambijent: ['#a9b4ff', '#6b5a6e', 1.7],
    tlo: ['#e9f0fa', '#cfdcf0'],
    tloInace: ['#6f7a5e', '#7d866a'],
    rub: '#c9cfda',
    put: '#4a4d58',
    neravnine: 0,
    zvezde: 1,
    rekviziti: [
      ['kuca', { niz: 15, od: 9 }],
      ['fenjer', { niz: 30, od: 2.5 }],
      ['jelka', { broj: 90, od: 20, do: 80 }],
      ['ledara', { broj: 8, od: 3, do: 5 }],
    ],
  },
  {
    id: 'planina',
    ime: 'Snežna planina',
    opis: 'Strmi usponi kroz četinare',
    tacke: [
      [0, 0, 0], [14, 1, 1], [25, -7, 3], [37, -4, 6], [42, 8, 9], [34, 19, 12], [22, 17, 14], [13, 25, 15],
      [19, 37, 17], [11, 47, 16], [-3, 45, 13], [-8, 33, 10], [-19, 29, 8], [-29, 35, 6], [-39, 26, 5], [-36, 12, 3],
      [-26, 3, 1], [-14, 0, 0],
    ],
    oblaci: '#ffffff',
    nebo: ['#3f86d8', '#9fd0f5', '#f4f8ff'],
    magla: ['#d3e6f8', 160, 900],
    sunce: ['#fff2d8', 2.3, [0.5, 0.8, -0.3]],
    ambijent: ['#d6e8ff', '#9fb0c8', 1.5],
    tlo: ['#ffffff', '#dbe8f6'],
    rub: '#e8eef6',
    put: '#565b66',
    neravnine: 34,
    planine: ['#8fa6c4', '#ffffff'],
    rekviziti: [
      ['jelka', { broj: 420, od: 3, do: 130 }],
      ['stena', { broj: 40, od: 4, do: 70 }],
      ['brvnara', { broj: 16, od: 10, do: 50 }],
    ],
  },
  {
    id: 'pustinja',
    ime: 'Zlatne dine',
    opis: 'Duge brze krivine i peščane stene',
    tacke: [
      [0, 0, 0], [20, -2, 0], [38, 4, 1], [47, 18, 3], [39, 33, 4], [24, 31, 2], [14, 22, 0], [3, 27, 1], [0, 41, 3],
      [-14, 49, 5], [-30, 43, 4], [-35, 28, 2], [-25, 17, 1], [-31, 5, 0], [-18, 0, 0],
    ],
    oblaci: '#ffe6c4',
    nebo: ['#2f6fc0', '#f6b46a', '#ffe2ad'],
    magla: ['#f3c98d', 180, 1000],
    sunce: ['#ffe0a8', 2.6, [-0.6, 0.55, 0.3]],
    ambijent: ['#ffe9c8', '#c98d54', 1.3],
    tlo: ['#eebf77', '#dca45c'],
    rub: '#e6b46c',
    put: '#5e564f',
    neravnine: 20,
    planine: ['#b5633a', '#d98b55'],
    rekviziti: [
      ['kaktus', { broj: 150, od: 3, do: 100 }],
      ['mesa', { broj: 26, od: 45, do: 190 }],
      ['piramida', { broj: 5, od: 60, do: 200 }],
      ['stena', { broj: 60, od: 3, do: 80, boja: '#c07a48' }],
      ['palma', { broj: 40, od: 3, do: 30 }],
    ],
  },
  {
    id: 'plaza',
    ime: 'Tropska obala',
    opis: 'Talasi, skok preko zaliva i petlja uz more',
    elementi: [
      ['talasi', 24, 68, 2.4], ['most', 92, 200, 9], ['skok', 222, 286, 9], ['petlja', 296, 342, 1],
      ['nagib', 434, 500, -50], ['talasi', 506, 537, 2],
    ],
    prepreke: [[72, 90], [352, 426]],
    tacke: [
      [0, 0, 0], [18, 0, 0], [32, -2, 1], [42, -9, 2], [46, -20, 3], [42, -32, 3], [31, -40, 3], [16, -42, 3],
      [0, -42, 3], [-16, -42, 2], [-30, -40, 2], [-38, -32, 2], [-33, -22, 1], [-40, -12, 1], [-32, -2, 0],
      [-16, 0, 0],
    ],
    oblaci: '#ffc0ac',
    nebo: ['#3b2f86', '#ff7f6e', '#ffd08a'],
    magla: ['#ff9f84', 200, 1100],
    sunce: ['#ffc58f', 2.3, [0.7, 0.4, 0.5]],
    ambijent: ['#ffd8c8', '#8a7bb0', 1.6],
    tlo: ['#f5dfae', '#8fbf62'],
    rub: '#f0d8a4',
    put: '#535564',
    neravnine: -16,
    voda: '#1f9fb8',
    rekviziti: [
      ['palma', { broj: 300, od: 3, do: 60 }],
      ['suncobran', { broj: 60, od: 3, do: 30 }],
      ['koliba', { broj: 16, od: 8, do: 40 }],
      ['stena', { broj: 40, od: 5, do: 70 }],
    ],
  },
  {
    id: 'svemir',
    ime: 'Saturnov prsten',
    opis: 'Let kroz prstenove, dva puta i asteroidi',
    elementi: [
      ['korito', 24, 80], ['nagib', 112, 188, 48], ['spirala', 194, 254, 1], ['skok', 266, 328, 8],
      ['nagib', 332, 398, 50], ['racva', 414, 520, 9], ['nagib', 538, 606, 55],
    ],
    prepreke: [[84, 110]],
    ostrvo: 'asteroid',
    tacke: [
      [0, 0, 0], [20, 0, 1], [42, 0, 3], [54, 4, 5], [58, 15, 8], [52, 27, 11], [43, 40, 13], [34, 53, 14],
      [24, 66, 14], [14, 73, 14], [3, 71, 13], [-5, 60, 12], [-13, 48, 10], [-22, 36, 7], [-31, 24, 4], [-37, 13, 2],
      [-32, 3, 0], [-18, 0, 0],
    ],
    mokar: 0.3,
    nebo: ['#05030f', '#1a0f3d', '#3a1a5e'],
    magla: ['#160d33', 300, 1600],
    sunce: ['#e6dcff', 2.2, [0.4, 0.8, -0.4]],
    ambijent: ['#8f86ff', '#4d2a70', 1.6],
    tlo: null,
    rub: '#3a3f78',
    put: '#2a2b4d',
    ivice: '#59e0ff',
    zvezde: 3,
    planete: [
      [-420, 260, 700, 170, '#d9b27a', 1], [600, 190, -300, 70, '#e0654a', 0], [120, 420, -700, 46, '#7fc4ff', 0],
    ],
    rekviziti: [
      ['asteroid', { broj: 170, od: 10, do: 140, lebdi: 50 }],
      ['kristal', { broj: 80, od: 4, do: 26, lebdi: 8 }],
      ['satelit', { broj: 14, od: 14, do: 60, lebdi: 22 }],
    ],
  },
  {
    id: 'vulkan',
    ime: 'Vatreno grotlo',
    opis: 'Skok preko živog vulkana i tunel od lave',
    elementi: [
      ['nagib', 66, 158, 46], ['skok', 168, 244, 14], ['nagib', 270, 334, -48], ['nagib', 338, 436, 55],
      ['tunel', 444, 504],
    ],
    tacke: [
      [0, 0, 0], [18, 0, 0], [32, 3, 2], [39, 13, 4], [33, 23, 6], [18, 26, 7], [2, 26, 7], [-12, 26, 7], [-25, 29, 8],
      [-31, 39, 9], [-26, 50, 10], [-34, 60, 9], [-46, 55, 8], [-49, 42, 6], [-48, 28, 4], [-44, 13, 2], [-33, 3, 0],
      [-16, 0, 0],
    ],
    oblaci: '#4a2220',
    nebo: ['#1a0508', '#6e1710', '#ff7a2e'],
    magla: ['#5c1a12', 130, 760],
    sunce: ['#ffb27a', 1.9, [-0.3, 0.7, -0.6]],
    ambijent: ['#ff9d78', '#5a2320', 1.6],
    tlo: ['#3a2c2e', '#2a1f22'],
    rub: '#4c3a3a',
    put: '#3c3a40',
    neravnine: 26,
    voda: '#ff5a14',
    lava: 1,
    planine: ['#2b1a1c', '#ff6a22'],
    pad: 'pepeo',
    rekviziti: [
      ['stena', { broj: 170, od: 3, do: 110, boja: '#3b2f33' }],
      ['usijana', { broj: 80, od: 3, do: 60 }],
      ['suvo', { broj: 90, od: 3, do: 70 }],
    ],
  },
  {
    id: 'neon',
    ime: 'Neonski megagrad',
    opis: 'Strme krivine i tunel ispod solitera',
    elementi: [
      ['nagib', 88, 156, 56], ['nagib', 184, 246, 62], ['nagib', 260, 312, -46], ['nagib', 314, 372, 48],
      ['nagib', 396, 461, 74], ['tunel', 464, 506], ['most', 510, 548, 6], ['nagib', 550, 612, 60],
    ],
    tacke: [
      [0, 0, 0], [22, 0, 0], [42, 0, 1], [51, 8, 2], [51, 22, 3], [50, 34, 4], [42, 41, 4], [28, 41, 3], [17, 46, 2],
      [13, 58, 1], [4, 66, 1], [-12, 66, 2], [-24, 60, 3], [-28, 48, 4], [-28, 33, 3], [-29, 18, 1], [-30, 7, 0],
      [-22, 0, 0], [-10, 0, 0],
    ],
    mokar: 0.26,
    nebo: ['#07051c', '#1c1250', '#b0308a'],
    magla: ['#2a1450', 150, 800],
    sunce: ['#b8b0ff', 1.3, [0.3, 0.9, 0.3]],
    ambijent: ['#a08cff', '#8a2f78', 1.7],
    tlo: ['#262a44', '#1e2138'],
    rub: '#383d60',
    put: '#30324a',
    ivice: '#ff4fc8',
    neravnine: 0,
    zvezde: 1,
    rekviziti: [
      ['soliter', { niz: 24, od: 12 }],
      ['reklama', { niz: 75, od: 3 }],
      ['soliter', { broj: 80, od: 50, do: 200 }],
    ],
  },
  {
    id: 'slatkisi',
    ime: 'Zemlja slatkiša',
    opis: 'Dupla petlja, čokoladno korito i tunel',
    elementi: [
      ['petlja', 18, 72, 2], ['talasi', 100, 166, 2.4], ['korito', 198, 282], ['tunel', 298, 376],
      ['nagib', 472, 560, 50], ['talasi', 636, 680, 2.4],
    ],
    prepreke: [[172, 192], [384, 462], [572, 628]],
    tacke: [
      [0, 0, 0], [20, 0, 0], [38, 0, 1], [48, 5, 3], [50, 16, 5], [42, 24, 6], [31, 23, 5], [21, 28, 3], [21, 39, 2],
      [30, 47, 3], [28, 58, 5], [15, 62, 5], [3, 57, 3], [0, 45, 2], [-10, 38, 1], [-22, 42, 2], [-34, 38, 3],
      [-37, 27, 3], [-29, 18, 2], [-36, 8, 1], [-28, 0, 0], [-13, 0, 0],
    ],
    oblaci: '#fff2f8',
    nebo: ['#6fc3f2', '#ffb3d6', '#fff0f6'],
    magla: ['#ffd0e4', 160, 820],
    sunce: ['#fff0dc', 2.1, [0.4, 0.8, 0.4]],
    ambijent: ['#fff0fa', '#e79ac0', 1.6],
    tlo: ['#fff4f8', '#ffc4dc'],
    rub: '#ffe3ee',
    put: '#7a4a35',
    neravnine: 22,
    rekviziti: [
      ['lizalica', { broj: 150, od: 3, do: 80 }],
      ['stapic', { broj: 130, od: 3, do: 60 }],
      ['medenjak', { broj: 34, od: 9, do: 60 }],
      ['bombona', { broj: 120, od: 3, do: 60 }],
      ['jelka', { broj: 80, od: 10, do: 110, boja: '#7fd6b0' }],
    ],
  },
  {
    id: 'pol',
    ime: 'Severni pol',
    opis: 'Skijaški skok, bob korito i ledeni tunel',
    elementi: [
      ['skok', 16, 76, 10], ['nagib', 80, 174, 48], ['nagib', 182, 242, -52], ['korito', 248, 348],
      ['tunel', 352, 410], ['nagib', 422, 530, 60], ['talasi', 610, 642, 2.2],
    ],
    prepreke: [[538, 604]],
    tacke: [
      [0, 0, 0], [18, 0, 0], [35, 3, 1], [45, 13, 2], [39, 25, 3], [25, 25, 4], [18, 35, 4], [25, 47, 3], [16, 57, 2],
      [2, 54, 1], [-6, 43, 1], [-18, 45, 2], [-31, 53, 2], [-43, 44, 2], [-39, 30, 1], [-27, 23, 0], [-30, 9, 0],
      [-17, 0, 0],
    ],
    mokar: 0.5,
    nebo: ['#041028', '#0b3a5c', '#3f8f9c'],
    magla: ['#1c4a66', 170, 900],
    sunce: ['#c8e8ff', 1.6, [-0.4, 0.8, 0.2]],
    ambijent: ['#a8e0ff', '#5a7da8', 1.7],
    tlo: ['#dff1ff', '#a9cfee'],
    rub: '#cfe6f8',
    put: '#4b6076',
    neravnine: 16,
    zvezde: 2,
    polarna: 1,
    voda: '#0f4a70',
    rekviziti: [
      ['iglo', { broj: 36, od: 7, do: 60 }],
      ['ledenica', { broj: 170, od: 3, do: 90 }],
      ['sneško', { broj: 60, od: 3, do: 20 }],
      ['radionica', { broj: 12, od: 12, do: 50 }],
      ['jelka', { broj: 90, od: 8, do: 100 }],
    ],
  },
  {
    id: 'okean',
    ime: 'Plavi okean',
    opis: 'Put na talasima i tunel pod morem',
    elementi: [
      ['talasi', 20, 64, 2.6], ['zaron', 98, 212, 17], ['skok', 238, 298, 9], ['korito', 350, 426],
      ['nagib', 454, 518, 46],
    ],
    prepreke: [[304, 342], [428, 450], [522, 548]],
    tacke: [
      [0, 0, 2], [17, 0, 2], [31, 3, 2], [37, 14, 2], [47, 23, 2], [47, 36, 2], [37, 46, 2], [20, 48, 2], [4, 48, 2],
      [-12, 48, 2], [-26, 44, 2], [-33, 33, 2], [-28, 21, 2], [-36, 11, 2], [-28, 2, 2], [-13, 0, 2],
    ],
    more: 1,
    oblaci: '#ffffff',
    nebo: ['#1a6fd0', '#74c8f4', '#eafaff'],
    magla: ['#c4e9f8', 240, 1300],
    sunce: ['#fff4d6', 2.4, [0.5, 0.8, 0.3]],
    ambijent: ['#dff4ff', '#5fa8c8', 1.6],
    tlo: ['#4fb3cf', '#2f8bb3'],
    rub: '#dfe9ee',
    put: '#46566a',
    ivice: '#7dffd8',
    neravnine: 24,
    voda: '#1487c4',
    rekviziti: [
      ['ostrvo', { broj: 44, od: 16, do: 170, plovi: 1 }],
      ['jedrilica', { broj: 34, od: 10, do: 120, plovi: 1 }],
      ['koral', { broj: 150, od: 1, do: 50, dno: 1 }],
      ['alga', { broj: 150, od: 1, do: 50, dno: 1 }],
      ['stena', { broj: 40, od: 2, do: 60, boja: '#55707a', dno: 1 }],
    ],
  },
  {
    id: 'dzungla',
    ime: 'Divlja džungla',
    opis: 'Viseći mostovi, skok preko reke i šuplje deblo',
    uslov: 3,
    cena: 4000,
    elementi: [
      ['talasi', 18, 58, 2.4], ['most', 98, 190, 10], ['tunel', 226, 290], ['talasi', 318, 362, 2.2],
      ['most', 406, 470, 7], ['skok', 476, 546, 13], ['talasi', 620, 664, 2.4], ['racva', 694, 804, -9],
    ],
    prepreke: [[64, 90], [196, 220], [370, 400], [560, 602]],
    ostrvo: 'drvo',
    tacke: [
      [0, 0, 0], [16, 0, 0], [30, -3, 1], [40, -12, 2], [52, -16, 3], [62, -8, 4], [60, 6, 5], [48, 13, 5], [34, 14, 4],
      [22, 20, 4], [24, 32, 5], [38, 36, 6], [50, 42, 6], [46, 54, 5], [32, 56, 3], [16, 56, 2], [0, 55, 2],
      [-12, 48, 2], [-18, 36, 1], [-32, 31, 1], [-42, 22, 1], [-40, 8, 0], [-28, 1, 0], [-14, 0, 0],
    ],
    mokar: 0.5,
    oblaci: '#e9f6d8',
    nebo: ['#2f8a7a', '#8fd0a0', '#eaf6c0'],
    magla: ['#a9d6a4', 90, 620],
    sunce: ['#fff0b8', 2, [0.4, 0.8, 0.35]],
    ambijent: ['#e2f8d4', '#7a8f58', 2],
    tlo: ['#4f8f3c', '#37702f'],
    rub: '#7a6a42',
    put: '#54564e',
    neravnine: 22,
    voda: '#2c8f86',
    reka: 1,
    pad: 'svici',
    dino: [560, 690],
    rekviziti: [
      ['drvo', { broj: 260, od: 3, do: 85 }],
      ['hram', { broj: 7, od: 26, do: 90 }],
      ['paprat', { broj: 180, od: 1, do: 30 }],
      ['cvet', { broj: 110, od: 1, do: 26 }],
      ['palma', { broj: 50, od: 3, do: 40 }],
      ['stena', { broj: 40, od: 3, do: 50, boja: '#6f7d63' }],
    ],
  },
  {
    id: 'pecina',
    ime: 'Kristalna pećina',
    opis: 'Duboko pod zemljom, pored kristala i svetlećih pečuraka',
    uslov: 6,
    cena: 7000,
    elementi: [
      ['korito', 22, 88], ['nagib', 98, 174, 52], ['tunel', 184, 230], ['nagib', 236, 306, -50],
      ['strmina', 316, 386, 20], ['nagib', 420, 500, 50], ['korito', 518, 586], ['nagib', 594, 668, 48],
    ],
    prepreke: [[392, 414], [676, 706]],
    tacke: [
      [0, 0, 6], [20, 0, 6], [34, 4, 5], [40, 16, 4], [32, 27, 3], [18, 27, 2], [4, 27, 1], [-4, 36, 1], [2, 48, 1],
      [14, 55, 1], [12, 68, 2], [-2, 73, 3], [-18, 71, 4], [-26, 60, 4], [-26, 46, 4], [-26, 32, 5], [-36, 22, 6],
      [-42, 10, 6], [-32, 1, 6], [-16, 0, 6],
    ],
    mokar: 0.34,
    nebo: ['#141c34', '#1c2c4e', '#2a4a74'],
    magla: ['#24406a', 70, 460],
    sunce: ['#b8d8ff', 1.1, [0.25, 0.9, 0.2]],
    ambijent: ['#a8c4f0', '#8f86d0', 3.1],
    tlo: ['#4a4658', '#343245'],
    rub: '#57536a',
    put: '#3b3e4e',
    ivice: '#59e0ff',
    neravnine: 24,
    voda: '#12a5a8',
    reka: 1,
    plafon: ['#6a6488', '#565074'],
    pad: 'prah',
    mrak: [[178, 312], [508, 604]],
    rekviziti: [
      ['stub', { broj: 46, od: 10, do: 130 }],
      ['kristal', { broj: 170, od: 2, do: 50, veci: 1.9 }],
      ['pecurka', { broj: 150, od: 2, do: 46 }],
      ['stalagmit', { broj: 200, od: 2, do: 90 }],
      ['stena', { broj: 50, od: 3, do: 60, boja: '#5b566e' }],
    ],
  },
  {
    id: 'tron',
    ime: 'Digitalna mreža',
    opis: 'Svet unutar računara, sa petljom i spiralom od svetla',
    uslov: 10,
    cena: 10000,
    elementi: [
      ['petlja', 30, 86, 2], ['nagib', 104, 158, 52], ['nagib', 176, 226, 50], ['nagib', 244, 293, -48],
      ['nagib', 308, 372, 56], ['tunel', 376, 426], ['nagib', 431, 481, -46], ['nagib', 493, 543, 54],
      ['nagib', 566, 622, 58],
    ],
    prepreke: [[546, 560]],
    tacke: [
      [0, 0, 0], [24, 0, 0], [46, 0, 0], [54, 6, 1], [54, 24, 2], [48, 31, 2], [30, 31, 3], [24, 37, 3], [24, 54, 3],
      [18, 61, 3], [4, 61, 2], [-3, 55, 2], [-3, 40, 1], [-9, 33, 1], [-24, 33, 1], [-31, 27, 1], [-31, 8, 0],
      [-24, 0, 0], [-11, 0, 0],
    ],
    mokar: 0.16,
    nebo: ['#01030a', '#03101f', '#0a3a58'],
    magla: ['#052034', 160, 900],
    sunce: ['#bfeaff', 1.2, [0.3, 0.9, -0.3]],
    ambijent: ['#6fc8ff', '#1a3a66', 1.6],
    tlo: ['#04101c', '#061726'],
    mreza: '#1fc8ff',
    rub: '#0c2236',
    put: '#0a1422',
    ivice: '#2fe0ff',
    ivice2: '#ff8a1f',
    neravnine: 0,
    pad: 'bitovi',
    trag: 1,
    rekviziti: [
      ['blok', { niz: 44, od: 14 }],
      ['blok', { broj: 90, od: 50, do: 230 }],
      ['stubic', { niz: 24, od: 2.5 }],
      ['kocka', { broj: 70, od: 8, do: 90, lebdi: 14, iznad: 1 }],
    ],
  },
  {
    id: 'zlatna',
    ime: 'Zlatna planeta',
    opis: 'Hramovi drevnih vanzemaljaca i plavi kristali',
    uslov: 14,
    cena: 14000,
    elementi: [
      ['korito', 20, 88], ['nagib', 118, 206, 52], ['nagib', 254, 324, -50], ['nagib', 330, 416, 46],
      ['spirala', 424, 492, 1], ['most', 504, 564, 9], ['nagib', 604, 700, 58],
    ],
    prepreke: [[212, 246], [570, 596], [708, 726]],
    tacke: [
      [0, 0, 2], [18, 0, 2], [32, -5, 3], [42, -16, 4], [56, -18, 5], [66, -8, 6], [62, 6, 7], [50, 16, 8],
      [46, 30, 9], [54, 42, 9], [52, 54, 8], [42, 60, 7], [26, 60, 6], [10, 60, 5], [-4, 59, 4], [-12, 51, 4],
      [-14, 38, 3], [-26, 30, 3], [-32, 18, 2], [-26, 5, 2], [-14, 0, 2],
    ],
    mokar: 0.28,
    oblaci: '#5a4a9a',
    nebo: ['#120a34', '#3a2a80', '#e08a5a'],
    magla: ['#6a4a86', 170, 900],
    sunce: ['#ffdfa0', 2.1, [-0.4, 0.7, 0.5]],
    ambijent: ['#b8b0ff', '#6a4a70', 1.6],
    tlo: ['#5a4a7a', '#3f5a80'],
    rub: '#8a7a92',
    put: '#454a6a',
    ivice: '#ffc94a',
    neravnine: 26,
    voda: '#28b8e8',
    zvezde: 1,
    polarna: 0.6,
    planete: [[420, 230, 720, 120, '#e8a070', 0], [-620, 240, 260, 80, '#7fd8ff', 1]],
    pad: 'energija',
    kapije: [104, 248, 498, 584, 710],
    letelice: 1,
    rekviziti: [
      ['svetiliste', { broj: 14, od: 14, do: 90 }],
      ['pilon', { niz: 110, od: 5 }],
      ['pilon', { broj: 70, od: 8, do: 90 }],
      ['kandza', { broj: 60, od: 4, do: 60 }],
      ['kristal', { broj: 120, od: 2, do: 50, veci: 1.6 }],
      ['stena', { broj: 50, od: 3, do: 70, boja: '#6a5a86' }],
    ],
  },
  {
    id: 'suma',
    ime: 'Šumski reli',
    opis: 'Makadam kroz šumu, bregovi i skok preko klisure',
    uslov: 18,
    cena: 18000,
    elementi: [
      ['talasi', 18, 58, 2.6], ['nagib', 98, 176, 38], ['skok', 230, 298, 11], ['nagib', 304, 364, -36],
      ['strmina', 374, 446, 20], ['racva', 458, 540, 8], ['nagib', 552, 628, 40],
    ],
    prepreke: [[66, 90], [184, 214], [640, 672]],
    ostrvo: 'bor',
    tacke: [
      [0, 0, 0], [15, 1, 1], [27, 8, 3], [39, 6, 5], [50, 12, 7], [53, 25, 8], [46, 36, 9], [34, 40, 8], [18, 40, 7],
      [2, 40, 6], [-9, 47, 5], [-4, 60, 4], [-14, 68, 4], [-28, 63, 4], [-34, 50, 5], [-40, 36, 5], [-46, 22, 3],
      [-42, 9, 1], [-28, 1, 0], [-14, 0, 0],
    ],
    makadam: 1,
    hvat: 0.86,
    oblaci: '#f4f1e6',
    nebo: ['#4f8fc0', '#b4d4de', '#fbeccb'],
    magla: ['#d8dcc4', 110, 680],
    sunce: ['#ffe6b0', 2.3, [-0.5, 0.6, 0.4]],
    ambijent: ['#e6f0dc', '#6f6a48', 1.5],
    tlo: ['#6f8a45', '#8a7f45'],
    rub: '#7d6a48',
    put: '#8a6f4e',
    neravnine: 24,
    planine: ['#5f7a5a', '#86987a'],
    pad: 'lisce',
    suvozac: 1,
    rekviziti: [
      ['bor', { broj: 640, od: 2, do: 90 }],
      ['breza', { broj: 230, od: 2, do: 60 }],
      ['trupci', { broj: 34, od: 3, do: 24 }],
      ['bala', { niz: 90, od: 1.6 }],
      ['paprat', { broj: 120, od: 1, do: 30 }],
      ['brvnara', { broj: 9, od: 12, do: 50 }],
      ['stena', { broj: 40, od: 3, do: 60, boja: '#7f8378' }],
    ],
  },
  {
    id: 'nebo',
    ime: 'Staza na nebu',
    opis: 'Iznad oblaka: skokovi, dupla petlja i leteća ostrva',
    uslov: 22,
    cena: 24000,
    elementi: [
      ['skok', 18, 84, 12], ['strmina', 126, 198, 22], ['petlja', 270, 326, 2], ['spirala', 342, 406, 1],
      ['racva', 420, 516, -10], ['skok', 696, 746, 6],
    ],
    prepreke: [[90, 118], [204, 262], [524, 600], [608, 690]],
    tacke: [
      [0, 0, 4], [20, 0, 4], [40, 0, 5], [52, -8, 7], [66, -6, 9], [70, 8, 11], [60, 20, 12], [46, 28, 13],
      [32, 36, 14], [18, 44, 13], [4, 52, 12], [-10, 60, 11], [-24, 56, 10], [-28, 42, 9], [-20, 30, 8], [-26, 18, 6],
      [-40, 14, 5], [-44, 4, 4], [-32, 0, 4], [-16, 0, 4],
    ],
    oblaci: '#ffffff',
    nebo: ['#2c7fe0', '#8fd0ff', '#ffe9d2'],
    magla: ['#dceeff', 320, 1500],
    sunce: ['#fff0cc', 2.5, [0.5, 0.75, 0.35]],
    ambijent: ['#eef8ff', '#a8c4e8', 1.7],
    tlo: null,
    dno: '#f2f6ff',
    podOblaka: 1,
    rub: '#e6ecf8',
    put: '#5a6a92',
    ivice: '#ffd84a',
    pad: 'zlato',
    ostrvo: 'balon',
    odskoci: [94, 208, 238, 536, 572, 618, 660],
    rekviziti: [
      ['letece', { broj: 34, od: 18, do: 130, lebdi: 22 }],
      ['balon', { broj: 34, od: 14, do: 130, lebdi: 26 }],
      ['oblak', { broj: 90, od: 6, do: 90, lebdi: 16 }],
      ['duga', { broj: 6, od: 60, do: 150, lebdi: 4 }],
    ],
  },
];

const TEZINE = [
  {
    ime: 'Lako',
    opis: 'Protivnici čekaju, a igra pomaže pri kočenju i skretanju',
    mnozi: 1,
    vestina: 0.74,
    tempo: 0.84,
    najsporije: 0.6,
    cekaj: 120,
    juri: 500,
    klasa: [1, 1],
    mudrost: 0.35,
  },
  {
    ime: 'Srednje',
    opis: 'Poštena trka',
    mnozi: 1.6,
    vestina: 0.84,
    tempo: 0.93,
    najsporije: 0.7,
    cekaj: 700,
    juri: 4000,
    klasa: [1, 2],
    mudrost: 0.6,
  },
  {
    ime: 'Teško',
    opis: 'Brzi bolidi, malo grešaka',
    mnozi: 2.5,
    vestina: 0.92,
    tempo: 1,
    najsporije: 0.78,
    cekaj: 4500,
    juri: 3200,
    klasa: [2, 4],
    mudrost: 0.85,
  },
  {
    ime: 'Legenda',
    opis: 'Bez milosti',
    mnozi: 4,
    vestina: 1,
    tempo: 1.01,
    najsporije: 0.78,
    cekaj: 9000,
    juri: 2600,
    klasa: [4, 5],
    mudrost: 1,
  },
];

const PLASMAN = [500, 350, 250, 170, 120, 90, 70, 50];
const VREDNOST_NOVCICA = 10;

const nagrada = (mesto, tezina, novcici, krugova) => ({
  plasman: Math.round((PLASMAN[mesto - 1] * TEZINE[tezina].mnozi * krugova) / 3),
  novcici: novcici * VREDNOST_NOVCICA,
});

// Šampionat: pet kupova, u svakom nekoliko trka sa istim protivnicima. K je šampionat u toku (S.sampionat); bodovi idu po
// mestu učesnika na startu, pa ih ne kvari promena imena.
const KUPOVI = [
  { id: 'mali', ime: 'Mali kup', opis: 'Tri staze za zagrevanje', staze: ['grad', 'planina', 'pustinja'] },
  { id: 'vatreni', ime: 'Vatreni kup', opis: 'Petlja, vulkan i slatkiši', staze: ['plaza', 'vulkan', 'slatkisi'] },
  { id: 'zvezdani', ime: 'Zvezdani kup', opis: 'Četiri najluđe staze', staze: ['svemir', 'neon', 'pol', 'okean'] },
  { id: 'divlji', ime: 'Divlji kup', opis: 'Džungla, pećina i reli', staze: ['dzungla', 'pecina', 'suma'] },
  { id: 'nebeski', ime: 'Nebeski kup', opis: 'Mreža, zlato i nebo', staze: ['tron', 'zlatna', 'nebo'] },
];

const BODOVI = [10, 8, 6, 5, 4, 3, 2, 1];
const IGRAC = 5;
const kupPo = id => KUPOVI.find(q => q.id === id); // IGRAC: igrač kreće šesti
const noviKup = (id, tezina, krugova, seme) => ({ id, tezina, krugova, seme, trka: 0, bodovi: Array(8).fill(0) });
const krajKupa = K => K.trka >= kupPo(K.id).staze.length;

const poredakKupa = K =>
  // sa istim brojem bodova igrač je ispred
  K.bodovi.map((b, i) => i).sort((a, b) => K.bodovi[b] - K.bodovi[a] || (b === IGRAC) - (a === IGRAC) || a - b);

function upisiKup(S, mesta) {
  // mesta: mesto svakog učesnika u završenoj trci; posle poslednje trke vraća nagradu
  const K = S.sampionat;
  mesta.forEach((m, i) => (K.bodovi[i] += BODOVI[m - 1]));
  K.trka++;
  if (!krajKupa(K)) return 0;
  const m = poredakKupa(K).indexOf(IGRAC) + 1;
  const n = 2 * nagrada(m, K.tezina, 0, K.krugova).plasman;
  const p = (S.kupovi[K.id] ||= {});
  p[K.tezina] = Math.min(p[K.tezina] || 9, m);
  S.novac += n;
  return n;
}

// Izazovi: tri su uvek aktivna, napredak se sabira kroz završene trke, a ispunjen se menja novim. id je i ključ brojača
// u trci.
const IZAZOVI = [
  { id: 'novcici', opis: 'Skupi 60 novčića', cilj: 60, nagrada: 400 },
  { id: 'pogodak', opis: 'Pogodi 4 protivnika', cilj: 4, nagrada: 500 },
  { id: 'ploca', opis: 'Pređi preko 8 turbo ploča', cilj: 8, nagrada: 400 },
  { id: 'pretekao', opis: 'Osvoji 12 mesta preticanjem', cilj: 12, nagrada: 500 },
  { id: 'pobeda', opis: 'Pobedi u 2 trke', cilj: 2, nagrada: 700 },
  { id: 'postolje', opis: 'Budi među prva tri u 3 trke', cilj: 3, nagrada: 600 },
  { id: 'cisto', opis: 'Završi trku bez udara u ogradu', cilj: 1, nagrada: 500 },
  { id: 'start', opis: 'Izvedi 2 savršena starta', cilj: 2, nagrada: 400 },
  { id: 'rekord', opis: 'Postavi novi rekord kruga', cilj: 1, nagrada: 400 },
];

const izazovPo = id => IZAZOVI.find(q => q.id === id);
// raste sa brojem ispunjenih, do pet puta
const nagradaIzazova = (q, uradjeno) => Math.round((q.nagrada * (1 + Math.min(4, uradjeno * 0.1))) / 10) * 10;

function dopuniIzazove(S, bez = []) {
  while (S.izazovi.length < 3) {
    const l = IZAZOVI.filter(q => !bez.includes(q.id) && !S.izazovi.some(a => a.id === q.id));
    S.izazovi.push({ id: l[Math.floor(Math.random() * l.length)].id, n: 0 });
  }
}

function obradiIzazove(S, br) {
  // vraća ispunjene i dodaje novac
  const gotovi = [];

  for (const a of S.izazovi) {
    const q = izazovPo(a.id);
    a.n = Math.min(q.cilj, a.n + (br[a.id] || 0));
    if (a.n >= q.cilj) {
      const n = nagradaIzazova(q, S.izazova++);
      S.novac += n;
      gotovi.push({ id: a.id, opis: q.opis, nagrada: n });
    }
  }

  S.izazovi = S.izazovi.filter(a => a.n < izazovPo(a.id).cilj);
  dopuniIzazove(
    S,
    gotovi.map(g => g.id),
  );
  return gotovi;
}

// v: najveća brzina m/s, a: ubrzanje, g: držanje, b: kočenje
const BOLIDI = [
  {
    id: 'vrabac',
    ime: 'Vrabac',
    klasa: 1,
    cena: 0,
    s: { v: 72, a: 18.5, g: 40, b: 38 },
    trup: 0,
    delovi: { nos: 0, krilaP: 0, krilaZ: 0, bokovi: 0, poklopac: 0, halo: 0, izduv: 0, felne: 0 },
    boje: ['#d3202f', '#ffffff', '#1c7a43'],
  },
  {
    id: 'lasta',
    ime: 'Lasta',
    klasa: 1,
    cena: 2500,
    s: { v: 74, a: 19.2, g: 41.5, b: 40 },
    trup: 0,
    delovi: { nos: 2, krilaP: 0, krilaZ: 1, bokovi: 1, poklopac: 0, halo: 0, izduv: 3, felne: 1 },
    boje: ['#1f5fd0', '#ffd23c', '#ffffff'],
  },
  {
    id: 'kobac',
    ime: 'Kobac',
    klasa: 2,
    cena: 6000,
    s: { v: 76.5, a: 20, g: 42.5, b: 43 },
    trup: 1,
    delovi: { nos: 1, krilaP: 1, krilaZ: 2, bokovi: 4, poklopac: 1, halo: 0, izduv: 1, felne: 0 },
    boje: ['#101318', '#d8a83a', '#ffffff'],
  },
  {
    id: 'jastreb',
    ime: 'Jastreb',
    klasa: 2,
    cena: 10000,
    s: { v: 79, a: 21, g: 44, b: 45 },
    trup: 1,
    delovi: { nos: 4, krilaP: 1, krilaZ: 3, bokovi: 0, poklopac: 2, halo: 0, izduv: 1, felne: 2 },
    boje: ['#ffffff', '#e4572e', '#1b2a49'],
  },
  {
    id: 'soko',
    ime: 'Soko',
    klasa: 3,
    cena: 16000,
    s: { v: 82, a: 22.5, g: 45.5, b: 48 },
    trup: 2,
    delovi: { nos: 3, krilaP: 2, krilaZ: 0, bokovi: 2, poklopac: 1, halo: 0, izduv: 2, felne: 3 },
    boje: ['#e02828', '#101010', '#ffffff'],
  },
  {
    id: 'vihor',
    ime: 'Vihor',
    klasa: 3,
    cena: 24000,
    s: { v: 84, a: 23.5, g: 46.5, b: 49 },
    trup: 2,
    delovi: { nos: 2, krilaP: 3, krilaZ: 3, bokovi: 3, poklopac: 3, halo: 0, izduv: 2, felne: 4 },
    boje: ['#13a08a', '#e8edf0', '#0b3d3a'],
  },
  {
    id: 'orao',
    ime: 'Orao',
    klasa: 4,
    cena: 36000,
    s: { v: 87, a: 24.5, g: 48, b: 52 },
    trup: 3,
    delovi: { nos: 3, krilaP: 2, krilaZ: 4, bokovi: 2, poklopac: 3, halo: 1, izduv: 0, felne: 3 },
    boje: ['#ff7a00', '#1a6fd0', '#0e1116'],
  },
  {
    id: 'grom',
    ime: 'Grom',
    klasa: 4,
    cena: 50000,
    s: { v: 89, a: 25.3, g: 49.5, b: 53 },
    trup: 3,
    delovi: { nos: 0, krilaP: 4, krilaZ: 5, bokovi: 1, poklopac: 4, halo: 1, izduv: 4, felne: 5 },
    boje: ['#b9c4cc', '#00b8a9', '#111417'],
  },
  {
    id: 'feniks',
    ime: 'Feniks',
    klasa: 5,
    cena: 70000,
    s: { v: 92, a: 27, g: 51, b: 56 },
    trup: 4,
    delovi: { nos: 4, krilaP: 5, krilaZ: 6, bokovi: 5, poklopac: 4, halo: 2, izduv: 4, felne: 6 },
    boje: ['#c2121f', '#f2b632', '#17090b'],
  },
  {
    id: 'kometa',
    ime: 'Kometa',
    klasa: 5,
    cena: 100000,
    s: { v: 95, a: 28, g: 53, b: 58 },
    trup: 4,
    delovi: { nos: 2, krilaP: 5, krilaZ: 4, bokovi: 5, poklopac: 5, halo: 2, izduv: 4, felne: 7 },
    boje: ['#eef6ff', '#2b2f77', '#59e0ff'],
  },
];

// Nadogradnje se kupuju posebno za svaki bolid, po četiri nivoa; pun bolid vozi otprilike kao onaj dva mesta dalje u
// salonu, a uvek je jeftiniji od njega.
const NADOGRADNJE = [
  { id: 'gume', ime: 'Gume', opis: 'Bolje držanje u krivini' },
  { id: 'motor', ime: 'Motor', opis: 'Veća brzina i ubrzanje' },
  { id: 'kocnice', ime: 'Kočnice', opis: 'Kasnije kočenje' },
];

const NIVOA = 4;

const snaga = (b, n = {}) => ({
  v: b.s.v * (1 + 0.012 * (n.motor || 0)),
  a: b.s.a * (1 + 0.03 * (n.motor || 0)),
  g: b.s.g * (1 + 0.03 * (n.gume || 0)),
  b: b.s.b * (1 + 0.04 * (n.kocnice || 0)),
});

const cenaNadogradnje = (b, nivo) => Math.round(([150, 300, 500, 850][nivo] * (1 + (b.klasa - 1) * 0.8)) / 50) * 50;

const BOJE = [
  '#d3202f',
  '#ffffff',
  '#101318',
  '#1c7a43',
  '#1f5fd0',
  '#ffd23c',
  '#ff7a00',
  '#8a93a0',
  '#7a1fa2',
  '#e75aa0', // besplatne
  '#7a0c18',
  '#ff4b4b',
  '#ff9f8a',
  '#f2b632',
  '#d8a83a',
  '#b8f03c',
  '#2fd06a',
  '#0b3d2a',
  '#13a08a',
  '#59e0ff',
  '#8fd3ff',
  '#0a2a6b',
  '#2b2f77',
  '#b58cff',
  '#ff3fb4',
  '#ffd0e4',
  '#6b4a35',
  '#d9c7a3',
  '#c7d0d8',
  '#3b424c',
];

const BESPLATNIH_BOJA = 10;
const CENA_BOJE = 200;
const CENA_SLOBODNE = 2500;

// Delovi: [naziv, cena]. Redosled opcija je i njihov broj u bolid.js, zato nove dodavati na kraj.
const DELOVI = [
  { id: 'boja1', ime: 'Glavna boja', tip: 'boja' },
  { id: 'boja2', ime: 'Druga boja', tip: 'boja' },
  { id: 'boja3', ime: 'Treća boja', tip: 'boja' },
  {
    id: 'lak',
    ime: 'Lak',
    opcije: [
      ['Sjajni', 0], ['Mat', 300], ['Saten', 400], ['Metalik', 700], ['Sedef', 1500], ['Karbon', 2200],
      ['Šljokice', 2600], ['Hrom', 4000], ['Led', 5000],
    ],
  },
  {
    id: 'sara',
    ime: 'Šara',
    opcije: [
      ['Jednobojno', 0], ['Traka', 0], ['Dve trake', 200], ['Pola-pola', 300], ['Strelice', 400], ['Kockice', 500],
      ['Talas', 600], ['Plamen', 900], ['Maskirna', 900], ['Lizalica', 1000], ['Pahulje', 1200], ['Poklon', 1200],
      ['Munja', 1400], ['Zvezdano nebo', 1800],
    ],
  },
  { id: 'broj', ime: 'Broj', tip: 'broj' },
  {
    id: 'nalepnice',
    ime: 'Nalepnice',
    opcije: [
      ['Bez', 0], ['Burek petrol', 150], ['Kafa turbo', 150], ['Ćevap racing', 150], ['Šljiva oktan', 150],
      ['Ajvar motorsport', 150], ['Deda Mraz ekspres', 300],
    ],
  },
  {
    id: 'nos',
    ime: 'Nos',
    opcije: [['Klasičan', 0], ['Široki', 400], ['Igla', 600], ['Spušteni', 900], ['Stepenasti', 900], ['Kljun', 1300]],
  },
  {
    id: 'krilaP',
    ime: 'Prednje krilo',
    opcije: [
      ['Jednostavno', 0], ['Dvostruko', 500], ['Trostruko', 1000], ['Sa krilcima', 1500], ['Delta', 1900],
      ['Povijeno', 2400], ['Sanke', 2800],
    ],
  },
  {
    id: 'krilaZ',
    ime: 'Zadnje krilo',
    opcije: [
      ['Klasično', 0], ['Nisko', 400], ['Široko retro', 800], ['Trospratno', 1300], ['Zaobljeno', 1900],
      ['Labudov vrat', 2300], ['Dvokrilac', 2800], ['Bez krila', 0],
    ],
  },
  { id: 'krilaBoja', ime: 'Boja krila', tip: 'boja' },
  {
    id: 'bokovi',
    ime: 'Bočne stranice',
    opcije: [
      ['Klasične', 0], ['Uzane', 600], ['Podsečene', 1100], ['Široke', 1100], ['Kutijaste', 900], ['Lebdeće', 2600],
    ],
  },
  {
    id: 'poklopac',
    ime: 'Poklopac motora',
    opcije: [
      ['Niski', 0], ['Usisnik', 500], ['Visoki usisnik', 900], ['Ajkulino peraje', 1300], ['Peraje i T-krilo', 2000],
      ['Dva grebena', 2500],
    ],
  },
  {
    id: 'halo',
    ime: 'Zaštita vozača',
    opcije: [['Bez', 0], ['Halo', 800], ['Vetrobran', 1500], ['Luk', 500], ['Kavez', 900]],
  },
  {
    id: 'pod',
    ime: 'Pod i difuzor',
    opcije: [['Ravan', 0], ['Sa krilcima', 700], ['Veliki difuzor', 1200], ['Zlatne ivice', 1800]],
  },
  {
    id: 'izduv',
    ime: 'Izduv',
    opcije: [['Jedna cev', 0], ['Dve cevi', 400], ['Četiri cevi', 900], ['Bočne cevi', 900], ['Trube', 1500]],
  },
  {
    id: 'zvuk',
    ime: 'Zvuk V8',
    opcije: [['Fabrički', 0], ['Duboki', 900], ['Vrištavi', 1500], ['Sirovi', 2200]],
  },
  {
    id: 'ogledala',
    ime: 'Ogledala',
    opcije: [['Obična', 0], ['Na dugom nosaču', 300], ['Zaobljena', 500], ['Bez', 0]],
  },
  {
    id: 'felne',
    ime: 'Felne',
    opcije: [
      ['Pet krakova', 0], ['Deset krakova', 400], ['Y kraci', 700], ['Pun disk', 900], ['Turbina', 1200],
      ['Mrežaste', 1500], ['Zvezda', 1800], ['Pahulja', 2200], ['Lizalica', 2200],
    ],
  },
  { id: 'felneBoja', ime: 'Boja felni', tip: 'boja' },
  {
    id: 'gume',
    ime: 'Gume',
    opcije: [['Slik', 0], ['Kišne', 400], ['Bela traka', 600], ['Zimske sa ekserima', 900]],
  },
  { id: 'gumeBoja', ime: 'Oznaka na gumi', tip: 'boja' },
  {
    id: 'visina',
    ime: 'Visina',
    opcije: [['Trkačka', 0], ['Spuštena', 600], ['Podignuta', 600]],
  },
  {
    id: 'kaciga',
    ime: 'Kaciga',
    opcije: [['Jednobojna', 0], ['Traka', 200], ['Dvobojna', 300], ['Zvezda', 500], ['Deda Mraz', 1200]],
  },
  { id: 'kacigaBoja', ime: 'Boja kacige', tip: 'boja' },
  { id: 'odelo', ime: 'Boja odela', tip: 'boja' },
  { id: 'neon', ime: 'Svetlo ispod', tip: 'boja', bez: 1, cenaPrve: 1500 },
  { id: 'trag', ime: 'Boja nitra', tip: 'boja' },
  {
    id: 'ukrasN',
    ime: 'Ukras na nosu',
    opcije: [['Bez', 0], ['Crveni nos', 500], ['Venac', 900], ['Zlatna figura', 1600], ['Oči', 700], ['Brkovi', 700]],
  },
  {
    id: 'ukrasG',
    ime: 'Ukras na vrhu',
    opcije: [
      ['Bez', 0], ['Zastavica', 200], ['Kapa Deda Mraza', 900], ['Jelenski rogovi', 1200], ['Jelka', 1500],
      ['Pokloni', 1500], ['Sneško', 1800], ['Kruna', 3500], ['Propeler', 1000], ['Mačje uši', 800], ['Rogovi', 1000],
    ],
  },
  {
    id: 'lampice',
    ime: 'Lampice',
    opcije: [['Bez', 0], ['Tople', 900], ['Šarene', 1300]],
  },
];

const pocetniIzgled = b => ({
  boja1: b.boje[0],
  boja2: b.boje[1],
  boja3: b.boje[2],
  lak: 0,
  sara: 1,
  broj: 7,
  nalepnice: 0,
  krilaBoja: b.boje[1],
  pod: 0,
  zvuk: 0,
  ogledala: 0,
  felneBoja: '#c7d0d8',
  gume: 0,
  gumeBoja: '#d3202f',
  visina: 0,
  kaciga: 1,
  kacigaBoja: b.boje[1],
  odelo: b.boje[0],
  neon: '',
  trag: '#59e0ff',
  ukrasN: 0,
  ukrasG: 0,
  lampice: 0,
  ...b.delovi,
});

const VOZACI = [
  'Mile Turbo', 'Rada Kvačilo', 'Žika Šikana', 'Goca Gas', 'Boki Boks', 'Laza Auspuh', 'Nada Nitro', 'Dule Difuzor',
  'Vera Volan', 'Pera Pit-stop', 'Stana Slik',
];

// Kutija na stazi pokazuje šta je u njoj. meta: koliko najbližih protivnika gađa; traje: sekunde dejstva koje se vidi
// na dugmetu.
const MOCI = {
  nitro: {
    ime: 'Nitro',
    opis: 'jako ubrzanje, i u vazduhu',
    boja: '#ff7a00',
    crtez: '<path d="M3 4l8 8-8 8v-5l3-3-3-3zM11 4l10 8-10 8v-5l3.500-3-3.500-3z"/>',
  },
  raketa: {
    ime: 'Raketa',
    opis: 'sama gađa najbližeg protivnika',
    boja: '#d3202f',
    meta: 1,
    crtez: '<path d="M12 1c4 3 5 7 5 11l3 4v4l-5-2H9l-5 2v-4l3-4c0-4 1-8 5-11zM10 19h4l-2 4z"/>',
  },
  grudva: {
    ime: 'Grudve',
    opis: 'tri grudve na tri protivnika',
    boja: '#2f8fd0',
    meta: 3,
    crtez:
      '<circle cx="7" cy="16" r="5.500"/><circle cx="17.500" cy="15" r="5"/>' + '<circle cx="12" cy="6.500" r="5"/>',
  },
  mrlja: {
    ime: PRAZNIK ? 'Led' : 'Ulje',
    opis: 'klizava prepreka iza tebe',
    boja: '#0e7f86',
    crtez: '<path d="M12 1c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z"/><path d="M2 20h20v3H2z"/>',
  },
  stit: {
    ime: 'Štit',
    opis: 'čuva od jednog udarca',
    boja: '#1c7a43',
    traje: 12,
    crtez: '<path d="M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4z"/>',
  },
  grom: {
    ime: 'Grom',
    opis: 'usporava sve ispred tebe',
    boja: '#7a1fa2',
    crtez: '<path d="M14 1L4 14h6l-2 9 12-14h-7z"/>',
  },
  zvezda: {
    ime: 'Zvezda',
    opis: 'brz si i niko ti ništa ne može',
    boja: '#d99a00',
    traje: 6,
    crtez: '<path d="M12 1l3.300 7.300 8 .8-6 5.300 1.800 7.900L12 18.200l-7.100 4.100 1.800-7.900-6-5.300 8-.8z"/>',
  },
};

// U svakom redu su četiri kutije, po jedna od svake vrste: brzina, napad, odbrana i iznenađenje.
const VRSTE_MOCI = [['nitro'], ['raketa', 'grudva'], ['stit', 'mrlja'], ['zvezda', 'grom']];

const bolidPo = id => BOLIDI.find(b => b.id === id);
const kat = id => DELOVI.find(d => d.id === id);
const stazaPo = id => STAZE.find(s => s.id === id);

// Zaključane staze: pehar je jedno od prva tri mesta na jednoj stazi i težini. Broj pehara nikad ne opada, pa se staza ne
// može ponovo zaključati.
const brojPehara = () =>
  Object.values(S.pehari)
    .flatMap(p => Object.values(p))
    .filter(m => m < 4).length;

const otkljucana = d => !d.uslov || brojPehara() >= d.uslov || !!S.ima['staza:' + d.id];
const kupOtkljucan = q => q.staze.every(id => otkljucana(stazaPo(id)));
const imeStaze = d => (!PRAZNIK && d.imeInace) || d.ime;

// Šta igrač već ima: besplatno, kupljeno ili fabrički deo nekog svog bolida.
function cena(id, v) {
  const k = kat(id);
  if (k.tip === 'broj' || v === '') return 0;

  if (k.tip === 'boja') {
    const i = BOJE.indexOf(v);
    const prva = k.cenaPrve && !S.ima[id] ? k.cenaPrve : 0;

    if (
      (i >= 0 && i < BESPLATNIH_BOJA) ||
      S.ima['boja:' + v] ||
      S.ima.slobodna ||
      Object.keys(S.kola).some(b => bolidPo(b).boje.includes(v)) ||
      v === pocetniIzgled(BOLIDI[0])[id]
    )
      return prva;

    return prva + (i < 0 ? CENA_SLOBODNE : CENA_BOJE);
  }

  return S.ima[id + ':' + v] || Object.keys(S.kola).some(b => bolidPo(b).delovi[id] === v) ? 0 : k.opcije[v][1];
}

// Kopija napretka je ceo S kao tekst. Nalepljen tekst može biti odsečen ili tuđ, a menije crta kao HTML, pa se
// prihvata samo ako igra posle njega može da se otvori. vozac se u menijima i sam čisti, osim broja.
function citajKopiju(t) {
  try {
    const s = JSON.parse(t);
    const { vozac, ...ostalo } = s;
    const ok =
      Number.isFinite(s.novac) &&
      s.kola[s.izabran] &&
      Object.keys(s.kola).every(bolidPo) &&
      s.izazovi.every(a => izazovPo(a.id)) &&
      stazaPo(s.trka.staza) &&
      TEZINE[s.trka.tezina] &&
      (!s.sampionat || kupPo(s.sampionat.id)) &&
      Array.isArray(vozac.porodica) &&
      !/[<>]|\\"/.test(JSON.stringify([ostalo, vozac.broj]));
    return ok ? s : null;
  } catch {
    return null;
  }
}

function plati(c) {
  if (S.novac < c) return false;
  S.novac -= c;
  return true;
}

function oznaciKupljeno(id, v) {
  const k = kat(id);
  if (k.tip === 'boja') {
    if (k.cenaPrve) S.ima[id] = 1;
    if (BOJE.includes(v)) S.ima['boja:' + v] = 1;
    else S.ima.slobodna = 1;
  } else S.ima[id + ':' + v] = 1;
}
