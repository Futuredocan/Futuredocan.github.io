// Membaca resep yang ditulis bebas, lalu menelaahnya seperti apoteker: administratif, farmasetik, dan klinis.
// Tidak menyentuh halaman, jadi bisa diuji sendiri: node uji/resep.mjs
// Dasar kelengkapan: Permenkes 73/2016 (pengkajian resep) dan Peraturan BPOM 5/2026 butir 2.65 sampai 2.80 serta 3.74 sampai 3.98.

/* ---------- Angka ---------- */
const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export const romawi = n => { let s = ''; for (const [v, h] of ROM) while (n >= v) { s += h; n -= v; } return s; };
export function dariRomawi(s) { // hanya bentuk baku, jadi IIII atau XIIX dianggap keliru
  const h = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 }, t = String(s).toLowerCase(); if (!/^[ivxlcdm]+$/.test(t)) return NaN;
  let n = 0; for (let i = 0; i < t.length; i++) { const a = h[t[i]]; n += a < (h[t[i + 1]] || 0) ? -a : a; } return romawi(n).toLowerCase() === t ? n : NaN;
}
const N = '(?:\\d+(?:\\.\\d+)?|[ivx]+)', ang = x => /^\d/.test(x) ? +x : dariRomawi(x);
export const koma = v => String(Math.round(v * 1000) / 1000).replace('.', ',');

/* ---------- Menyeragamkan tulisan ---------- */
export function baku(s) {
  return String(s ?? '').replace(/\r/g, '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[–—−]/g, '-').replace(/×/g, 'x').replace(/[∫ʃ]/g, 's').replace(/[µμ]g/g, 'mcg').replace(/℞/g, 'r/')
    .replace(/(\d)\s*½/g, '$1.5').replace(/½/g, '0.5').replace(/(\d)\s*¼/g, '$1.25').replace(/¼/g, '0.25').replace(/(\d)\s*¾/g, '$1.75').replace(/¾/g, '0.75')
    .replace(/\b([1-9]\d{0,2})((?:\.\d{3})+)(?!\d)/g, (_, a, b) => a + b.replace(/\./g, '')).replace(/(\d),(\d)/g, '$1.$2').replace(/(^|[^\d])[.,](\d)/g, (m, a, b) => /[a-z]/.test(a) ? m : `${a}0.${b}`)
    .replace(/(\d+)[ \t]+1\/2(?![\d/])/g, (_, a) => `${a}.5`).replace(/(^|[^\d./])1\/2(?![\d/])/g, '$10.5').replace(/(^|[^\d./])1\/4(?![\d/])/g, '$10.25').replace(/(^|[^\d./])3\/4(?![\d/])/g, '$10.75')
    .replace(/\b[a-z]\.(?:[a-z]\.)*[a-z]?(?![a-z])\.?/g, m => m.replace(/\./g, '')).replace(/([a-z)])\.(?=[\s),;:]|$)/gm, '$1') // p.c. menjadi pc, tab. menjadi tab
    .replace(/\bno[.:]?[ \t]*((?:[ivxlcdm]+|\d+)\b)/g, 'no $1').replace(/(\d)\s*dd(?=\b|\d)/g, '$1 dd ').replace(/\bdd\s*(?=\d)/g, 'dd ').replace(/(\d)\.(?=[a-z])/g, '$1 ').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
}
/* Ejaan Inggris dan Indonesia disamakan lewat bunyinya: amoxicillin = amoksisilin, chlorpheniramine = klorfeniramin */
export const bunyi = s => baku(s).replace(/ph/g, 'f').replace(/th/g, 't').replace(/rh/g, 'r').replace(/ch/g, 'k').replace(/x/g, 'ks').replace(/qu/g, 'ku').replace(/cc(?=[eiy])/g, 'ks').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/y/g, 'i').replace(/([a-z])\1/g, '$1').replace(/([a-z]{3,})e\b/g, '$1').replace(/[^a-z0-9%+]+/g, ' ').trim();
function jarak(a, b) { // selisih ejaan, huruf yang tertukar tempat dihitung satu
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
export const SINGKAT = { pct: 'parasetamol', ctm: 'klorfeniramin maleat', inh: 'isoniazid', hct: 'hidroklorotiazid', ptu: 'propiltiourasil', mtx: 'metotreksat', asa: 'asetosal', dmp: 'dekstrometorfan', gg: 'gliseril guaiakolat', isdn: 'isosorbid dinitrat', amox: 'amoksisilin', cipro: 'siprofloksasin', dexa: 'deksametason', metro: 'metronidazol', cotri: 'kotrimoksazol', thp: 'triheksifenidil', cpz: 'klorpromazin', dec: 'dietilkarbamazin', ssd: 'silver sulfadiazin', rl: 'ringer laktat', kcl: 'kalium klorida', ttd: 'tablet tambah darah', tld: 'tenofovir lamivudin dolutegravir' };
export const DAGANG = { sanmol: 'parasetamol', panadol: 'parasetamol', pamol: 'parasetamol', tempra: 'parasetamol', praxion: 'parasetamol', proris: 'ibuprofen', bactrim: 'kotrimoksazol', augmentin: 'amoksisilin klavulanat', ventolin: 'salbutamol', symbicort: 'budesonid formoterol', voltaren: 'natrium diklofenak', cataflam: 'kalium diklofenak', ponstan: 'asam mefenamat', claritin: 'loratadin', imodium: 'loperamid', buscopan: 'hiosin butilbromida', dulcolax: 'bisakodil', lasix: 'furosemid', norvask: 'amlodipin', glucophage: 'metformin', amaryl: 'glimepirid', flagyl: 'metronidazol', zithromax: 'azitromisin', cefspan: 'sefiksim', stesolid: 'diazepam', xanax: 'alprazolam', ativan: 'lorazepam', zoloft: 'sertralin', lantus: 'insulin glargin' };
const MIRIP = ['prednison', 'prednisolon', 'nifedipin', 'nimodipin', 'nikardipin', 'dopamin', 'dobutamin', 'klonidin', 'klonazepam', 'klobazam', 'hidralazin', 'hidroksizin', 'klorpromazin', 'klorpropamid', 'karbamazepin', 'okskarbazepin', 'sefaleksin', 'sefazolin', 'sulfadiazin', 'sulfasalazin', 'amlodipin', 'felodipin', 'asam folat', 'asam folinat', 'vinkristin', 'vinblastin', 'efedrin', 'epinefrin', 'mikonazol', 'flukonazol', 'lorazepam', 'klorazepat', 'sefiksim', 'sefuroksim', 'metronidazol', 'metformin']; // beda satu dua huruf, beda obat
/* Mencari nama obat di dalam tulisan: 2 tepat, 1 ejaan meleset, 0 tidak ada */
export function cocokNama(teks, daftar) {
  const t = ` ${bunyi(teks)} `, kata = t.trim().split(' '), dari = daftar.map(bunyi);
  for (const a of dari) if (t.includes(` ${a} `)) return { n: 2 };
  for (const [k, v] of Object.entries(SINGKAT)) if (t.includes(` ${bunyi(k)} `) && dari.includes(bunyi(v))) return { n: 1, singkat: k };
  for (const [k, v] of Object.entries(DAGANG)) if (t.includes(` ${bunyi(k)} `) && dari.includes(bunyi(v))) return { n: 1, dagang: k };
  let baik = null;
  for (const a of dari) { const p = a.split(' ').length, batas = a.length < 5 ? 0 : a.length < 9 ? 1 : 2; if (/\d/.test(a) || !batas) continue; for (let i = 0; i + p <= kata.length; i++) { const x = kata.slice(i, i + p).join(' '), d = Math.abs(x.length - a.length) > batas ? 9 : jarak(x, a); if (d <= batas && x[0] === a[0] && !MIRIP.includes(x) && (!baik || d < baik.d)) baik = { n: 1, d, ejaan: x }; } }
  return baik || { n: 0 };
}

/* ---------- Membaca satu R/ ---------- */
const BENTUK = [ // urutan penting: yang lebih khusus didahulukan
  ['tm', /tetes mata|eye drops?|gtt? (?:ophth?|oft)|gutt?(?:ae)? (?:ophth?|oft)|\bed\b|ophth?(?:almic)?|minidose|\btm\b/], ['salepmata', /salep mata|eye oint|zalf mata|\beo\b|oculent/], ['tt', /tetes telinga|ear drops?|gutt?(?:ae)? aur|gtt? aur|\botic\b|\btt\b/], ['hidung', /semprot hidung|nasal spray|spray hidung|tetes hidung|nasal drops?|\bnasal\b/],
  ['rektal', /rectal tube|rektal tube|tube rektal|tube rectal|rectiole|rektiol|enema|per rektal tube|\brektal\b|\brectal\b/], ['ovula', /\bovul(?:a|e)?\b|\bov\b|tab(?:let)? vag\w*|vag\w* tab(?:let)?|vaginal/], ['supp', /\bsup(?:p(?:os(?:itoria)?)?|os(?:itoria)?)?\b/], ['mdi', /\bmdi\b|inhaler|turbuhaler|\bdpi\b|diskus|accuhaler|inhalasi|\binh\b|aerosol|serbuk hirup/], ['neb', /\bneb\w*|respul\w*/],
  ['set', /infu\w* set|\bset\b|kateter|catheter|abb?ocath|spuit|syringe|jarum|needle/], ['inf', /\binf(?:us)?\b|flabot|kolf/], ['inj', /\binj\w*|\bamp(?:ul)?s?\b|\bvial\b|\bpen\b|flexpen|\bcartridge\b/], ['drop', /\bdrops?\b|tetes oral|oral drops?|tetes minum/], ['syr', /\bsyr\w*|\bsir(?:up)?\b|\bsirop\b|\bsusp\w*|\belix\w*|\bd ?syr\b/], ['sampo', /shampo\w*|sampo/], ['kumur', /kumur|garg\w*|mouth ?wash/], ['krim', /\bkrim\b|\bcream\b|\bcr\b|\bcrem\w*/], ['salep', /\bsalep\b|\boint\w*|\bungt?\b|unguent\w*|\bzalf\b/], ['gel', /\bgel\b|\bjelly\b/], ['lotio', /\blot\w*|\blosio\b|\bsol\b|solut\w*|larutan/],
  ['sach', /\bsach\w*|\bsaset\b|\bsaches?\b|bungkus/], ['pulv', /\bpulv\w*|\bpuyer\b|\bpdr\b/], ['caps', /\bcaps?\w*|\bkaps\w*/], ['tab', /\btab(?:l|let|lets|s)?\b|\bkaplet\b|\bcaplet\b|\bcompr\w*|\bfct\b/]
];
export const NAMA_BENTUK = { tm: 'tetes mata', salepmata: 'salep mata', tt: 'tetes telinga', hidung: 'semprot hidung', rektal: 'tube rektal', ovula: 'ovula', supp: 'supositoria', mdi: 'inhaler', neb: 'nebul', inf: 'infus', inj: 'injeksi', drop: 'tetes minum', syr: 'sirup', sampo: 'sampo', kumur: 'obat kumur', krim: 'krim', salep: 'salep', gel: 'gel', lotio: 'losio', sach: 'sachet', pulv: 'puyer', caps: 'kapsul', tab: 'tablet', set: 'alat' };
const LUAR = ['tm', 'salepmata', 'tt', 'hidung', 'rektal', 'ovula', 'supp', 'krim', 'salep', 'gel', 'lotio', 'sampo', 'inj', 'inf', 'kumur', 'set', 'mdi', 'neb'];
const MASSA = { mg: 1, g: 1000, gr: 1000, gram: 1000, mcg: .001, ug: .001, mikrogram: .001 };
function kekuatan(s) { // semua kekuatan yang disebut: {v, u, per (mL), t}
  const a = [], P = /((?:\d+(?:\.\d+)?\s*[/+-]\s*){0,3}\d+(?:\.\d+)?)\s*(juta (?:iu|ui|unit)|mg|gram|gr|g|mcg|ug|mikrogram|iu|ui|unit|%|meq)(?![a-z])(?:\s*\/\s*(?:(\d+(?:\.\d+)?)\s*)?(ml|cc|cth|dosis|puff|tab)\b)?/g; let m;
  while ((m = P.exec(s))) { const bag = m[1].split(/[/+-]/).map(x => +x), j = bag.reduce((x, y) => x + y, 0), u0 = m[2], k = MASSA[u0] || (u0.startsWith('juta') ? 1e6 : 1), u = MASSA[u0] ? 'mg' : u0 === '%' ? '%' : u0 === 'meq' ? 'meq' : 'iu', per = m[4] === 'ml' || m[4] === 'cc' ? +(m[3] || 1) : m[4] === 'cth' ? 5 : null; a.push({ v: j * k, u, per, bag: bag.map(x => x * k), t: m[0].trim() }); }
  return a;
}
const AWAL = /^(?:s(?:ig(?:na(?:tura?)?)?)?(?=[\s\d]|$)|s(?:ue|uc|imm|prn|iv|im|sc|ods?|os|ads?|as)\b)/, DALAM = /(^|\s)(s(?:ig(?:na)?)?\s+(?=\d|[ivx]+\s*(?:dd|x)|[sbtq]dd|b?id\b|tid|prn|imm|ue|uc|o[mnds]\b|ods|ad\b|as\b|ads|st\b|sekali|haust|tiap|setiap|bila|pv|pr\b|hs\b))/;
const UNIT = [['tab', 'tab(?:l|let|s)?|compr|kaplet'], ['caps', 'cap(?:s|sul)?|kap(?:s|sul)'], ['pulv', 'pulv(?:is|eres)?|puyer|bungkus'], ['sach', 'sach(?:et)?|saset'], ['cth', 'cth|sdt|sendok teh|sendok takar|takar'], ['C', 'c|sdm|sendok makan'], ['ml', 'ml|cc'], ['gtt', 'gtt|gutt?(?:ae)?|tetes|tts'], ['puff', 'puff|hirup(?:an)?|h?isap(?:an)?|semprot(?:an)?|spray|inhalasi|inh'], ['supp', 'sup(?:p(?:os(?:itoria)?)?|os(?:itoria)?)'], ['ovula', 'ovul(?:a|e)?|ov'], ['tube', 'tube|rectiole|tb'], ['unit', 'unit|iu|ui'], ['amp', 'amp(?:ul)?|vial|fl(?:es)?|botol'], ['mg', 'mg'], ['g', 'gram|gr|g'], ['mcg', 'mcg']];
const SEMUA_UNIT = UNIT.map(x => x[1]).join('|'), jadiUnit = x => UNIT.find(([, p]) => new RegExp(`^(?:${p})$`).test(x))?.[0];
export const WAKTU = {
  ac: [/\bac\b|ante c|sebelum makan|perut kosong|sblm (?:makan|mkn)/, 'sebelum makan'], dc: [/\bdc\b|durante|(?:saat|bersama|sambil|dengan|waktu|ketika) makan/, 'saat makan'], pc: [/\bpc\b|post c|(?:sesudah|setelah|sdh|stlh|habis) (?:makan|mkn)/, 'sesudah makan'],
  m: [/\bm\b|\bmane\b|\bpagi\b|\bom\b/, 'pagi'], v: [/\bv\b|\bvesp\w*|\bsore\b/, 'sore'], n: [/\bn\b|\bnoct\w*|\bmalam\b|\bon\b/, 'malam'], hs: [/\bhs\b|hora som|(?:sebelum|menjelang|mau|saat|akan) tidur/, 'sebelum tidur'],
  prn: [/\bprn\b|pro re nata|\bbila\b|\bjika\b|\bkalau\b|\bk\/p\b|\bsos\b|tiap (?:kali )?(?:bab|mencret|muntah|kejang|sesak)/, 'bila perlu'], sekali: [/\bhaust\w*|\bsemel\b|sekaligus|sekali minum|dosis tunggal|single dose|\bstat(?:im)?\b|\bst\b|sekali saja|segera/, 'sekaligus'],
  ue: [/\bs?ue\b|usus? ext|obat luar|di ?oles\w*|\boles\w*|seluruh (?:tubuh|badan)|tipis/, 'obat luar, dioleskan'], uc: [/\bs?uc\b|usus? cog/, 'pemakaian sudah diketahui'],
  od: [/\bod\b|oculus? dext|oculo dext|mata kanan(?! dan| kiri)/, 'mata kanan'], os: [/\bos\b|oculus? sin|oculo sin|mata kiri/, 'mata kiri'], ods: [/\bods\b|\bou\b|kedua mata|mata kanan(?: dan)? kiri|mata ka\W?ki/, 'kedua mata'], ad: [/\bad\b|aur\w* dext|telinga kanan(?! dan| kiri)/, 'telinga kanan'], as: [/\bas\b|aur\w* sin|telinga kiri/, 'telinga kiri'], ads: [/\bads\b|\bau\b|kedua telinga|telinga kanan(?: dan)? kiri/, 'kedua telinga'], hdg: [/hidung|nasal|narin|nostril|nares/, 'tiap lubang hidung'],
  imm: [/\bs?imm\b|in manum|diserahkan (?:ke|kepada) dokter|\bpi\b|pro inj/, 'diserahkan ke dokter'], iv: [/\biv\b|intravena/, 'lewat pembuluh darah'], im: [/\bim\b|intramusk/, 'suntik otot'], sc: [/\bsc\b|subkutan|subcut/, 'suntik bawah kulit'], pv: [/\bpv\b|per vag|vagina/, 'lewat vagina'], pr: [/\bpr\b|per re[ck]t|re[ck]tal|dubur|anus/, 'lewat dubur'], sl: [/\bsl\b|subling\w*|bawah lidah/, 'di bawah lidah'],
  habis: [/habis(?!\s*(?:makan|mkn))/, 'dihabiskan'], kunyah: [/kunyah|mand(?:uc)?\b/, 'dikunyah'], bab: [/\bbab\b|mencret|diare/, 'tiap buang air cair']
};
const HARI = /senin|selasa|rabu|kamis|jumat|sabtu|minggu(?= (?:pagi|malam))|ahad/;
export function bacaSigna(teks) {
  let s = ` ${teks.replace(/^s(?:ig(?:na(?:tura?)?)?)?(?=[\s\d]|$)/, ' ')} `.replace(/\n/g, ' '); const x = { ada: s.trim().length > 0, f: null, d: null, u: null, w: new Set(), minggu: false, teks: s.trim() }, R = p => new RegExp(p);
  for (const [k, [p]] of Object.entries(WAKTU)) if (p.test(s.replace(/^\s*s(?=(?:ue|uc|imm|prn|iv|im|sc|ods?|os|ads?|as)\b)/, ' '))) x.w.add(k);
  if (/per os\b|\bpo\b/.test(s)) x.w.delete('os'); if (x.w.has('ods')) { x.w.delete('od'); x.w.delete('os'); } if (x.w.has('ads')) { x.w.delete('ad'); x.w.delete('as'); } if (/m et v|mane et|pagi (?:dan|&) (?:sore|malam)/.test(s)) { x.w.add('m'); x.w.add('v'); }
  s = s.replace(/\bmaks?(?:imal)?\b[^,;()]*/g, ' ').replace(/\b(?:selama|paling lama|ulangi(?: setelah| tiap)?|diulang(?: setelah)?|setelah|diamkan|tunggu)\s+\d+(?:\.\d+)?(?:\s*-\s*\d+)?\s*(?:hari|minggu|mgg|menit|jam|bulan|malam)\b/g, ' '); // lama pemakaian dan batas maksimal bukan takaran
  const ambil = p => { const m = s.match(p); if (m) s = s.replace(m[0], ' '); return m; }; let m;
  if ((m = ambil(R(`(?:^|\\s)(?:(${N})|sekali|satu)?\\s*x?\\s*(?:(${N})\\s*(${SEMUA_UNIT})\\s*)?(?:se|per|tiap|\\/)\\s*minggu(?:nya)?(?:\\s*(?:sekali|1\\s*x))?`)))) { x.minggu = true; x.f = (m[1] ? ang(m[1]) : 1) / 7; if (m[2]) { x.d = [ang(m[2]), ang(m[2])]; x.u = jadiUnit(m[3]); } }
  else if ((m = ambil(R(`(?:^|\\s)(${N})(?:\\s*-\\s*(${N}))?\\s*dd(?=\\s|$)`)))) x.f = [ang(m[1]), ang(m[2] || m[1])];
  else if ((m = ambil(/\b([sbtq])dd\b/))) { const v = { s: 1, b: 2, t: 3, q: 4 }[m[1]]; x.f = [v, v]; }
  else if ((m = ambil(/\b(bid|tid|qid)\b/))) { const v = { bid: 2, tid: 3, qid: 4 }[m[1]]; x.f = [v, v]; }
  else if ((m = ambil(/(?:\btiap|\bsetiap|\bper|\bo|\bomni|\bq)\s*(\d+)(?:\s*-\s*(\d+))?\s*(?:jam|hora|hor|hr|h)\b/))) { const a = 24 / +m[1], b = 24 / +(m[2] || m[1]); x.f = [Math.min(a, b), Math.max(a, b)]; x.jam = true; }
  else if ((m = ambil(/\b(\d+)(?:\s*-\s*(\d+))?\s*(?:x|kali)\s*(?:sehari|sdh|hari|\/\s*hari|per hari|dd|1 hari|dalam sehari)?/))) x.f = [+m[1], +(m[2] || m[1])];
  else if ((m = ambil(/alternis|alt d\b|selang sehari|2 hari sekali/))) x.f = [.5, .5];
  else if ((m = ambil(/\b(?:sehari sekali|sekali sehari|satu kali sehari)\b/))) x.f = [1, 1];
  else if (x.w.has('m') && x.w.has('v')) x.f = [2, 2]; else if (['m', 'n', 'hs', 'sekali'].some(k => x.w.has(k))) x.f = [1, 1];
  s = s.replace(/\bm et v\b|\bmane et vesp\w*/, ' '); const utuh = s; for (const bagian of [utuh.replace(/\([^)]*\)?/g, ' '), utuh]) { // keterangan dalam kurung baru dibaca bila takarannya tidak ada di luar
    if (x.d) break; s = bagian; const rg = `(${N})(?:\\s*(?:-|s\\/d|sd|sampai)\\s*(${N}))?`, a = s.match(R(`(?:^|[\\s(])(${SEMUA_UNIT})\\s*${rg}(?=[\\s,;).]|$)`)), b = s.match(R(`(?:^|[\\s(,])${rg}\\s*(${SEMUA_UNIT})(?=[\\s,;).]|$)`));
    if (b && !isNaN(ang(b[1])) && !(a && b[1] === 'v')) { x.u = jadiUnit(b[3]); x.d = [ang(b[1]), ang(b[2] || b[1])]; } else if (a && !isNaN(ang(a[2]))) { x.u = jadiUnit(a[1]); x.d = [ang(a[2]), ang(a[3] || a[2])]; } // "1 tab 30 menit a.c." dibaca satu tablet
    else { const c = s.match(/(?:^|\s)(\d+(?:\.\d+)?|i{1,3})(?:\s*-\s*(\d+(?:\.\d+)?|i{1,3}))?(?=[\s,;).]|$)/); if (c) x.d = [ang(c[1]), ang(c[2] || c[1])]; }
  }
  if (x.u === 'cth') { x.u = 'ml'; x.d = x.d?.map(v => v * 5); } else if (x.u === 'C') { x.u = 'ml'; x.d = x.d?.map(v => v * 15); } else if (x.u === 'g') { x.u = 'mg'; x.d = x.d?.map(v => v * 1000); } else if (x.u === 'mcg') { x.u = 'mg'; x.d = x.d?.map(v => v / 1000); }
  if (HARI.test(teks)) x.hari = true; return x;
}
export function bacaR(teks) {
  const asli = String(teks ?? '').trim().replace(/^R\s*\/\s*/i, ''), b = baku(asli), baris = b.split('\n').filter(Boolean), asliBaris = asli.split('\n').filter(x => x.trim()); let i = baris.findIndex(x => AWAL.test(x)), obat = baris, sig = '', sigAsli = '';
  if (i >= 0) { obat = baris.slice(0, i); sig = baris.slice(i).join('\n'); sigAsli = asliBaris.slice(i).join(' '); }
  else for (i = 0; i < baris.length; i++) { const m = baris[i].match(DALAM); if (m) { const p = m.index + m[1].length; obat = [...baris.slice(0, i), baris[i].slice(0, p)]; sig = [baris[i].slice(p), ...baris.slice(i + 1)].join('\n'); sigAsli = asliBaris.slice(i).join(' ').replace(/^.*?\s(?=s(?:ig(?:na)?)?[\s.])/i, ''); break; } }
  const o = obat.join('\n').trim(), garis = obat.filter(x => x.trim()), PERINTAH = /(?:^|\s)(?:mf|misce|campur\w*|da in|dtd)\b/, mf = garis.findIndex(x => PERINTAH.test(x)), perintah = mf >= 0 ? garis[mf].slice(garis[mf].search(PERINTAH)) : '';
  const bahan = mf < 0 ? [] : [...garis.slice(0, mf), garis[mf].slice(0, garis[mf].search(PERINTAH))].flatMap(x => x.split(/[;+,](?=\s*[a-z])/)).map(x => x.trim()).filter(x => /[a-z]{3}/.test(x)), r = { asli, obat: o, bahan, racik: bahan.length > 0, dtd: /\bdtd\b|da tales/.test(o), mf: /\bmf\b|misce|campur/.test(o), kk: kekuatan(o), s: bacaSigna(sig), sAsli: sigAsli, ada: !!o, catatan: [] };
  const sasaran = r.racik ? perintah : o; r.bentuk = (BENTUK.find(([, p]) => p.test(sasaran)) || BENTUK.find(([, p]) => p.test(o)))?.[0] || null; if (/puyer|pulv/.test(sasaran)) r.bentuk = 'pulv';
  const jm = [...sasaran.matchAll(/\bno\s+([ivxlcdm]+|\d+)\b/g)][0] || [...o.matchAll(/\bno\s+([ivxlcdm]+|\d+)\b/g)][0] || o.match(/\b(?:lag|fl|flacon|botol|btl|tube|tb|vial|amp|sach|pot|bungkus|strip|blister|box|dos)\s+([ivxlcdm]+|\d+)\b(?!\s*(?:mg|ml|g|gr|gram|cc|mcg|%))/) || o.match(/\s([ivxlc]{1,7})\s*$/m);
  if (jm) { r.no = ang2(jm[1]); r.arab = /^\d/.test(jm[1]); r.noTeks = jm[1].toUpperCase(); r.tanpaNo = !/\bno\s/.test(jm[0]); }
  const v = [...o.matchAll(/(^|[^/\d.])\s*(\d+(?:\.\d+)?)\s*(ml|cc|l|liter)\b/g)].filter(m => !/\/\s*$/.test(o.slice(0, m.index + m[1].length))).pop(); if (v) r.vol = +v[2] * (v[3][0] === 'l' ? 1000 : 1);
  catatan(asli, r); return r;
}
const ang2 = x => /^\d/.test(x) ? +x : dariRomawi(x);
function catatan(t, r) { // kebiasaan menulis yang sering menimbulkan salah baca
  const c = r.catatan, m = t.match(/\d+[.,]0+\s*(?:mg|g|gram|mcg|ml|tab|unit)\b/i); if (m) c.push(`Tulisan "${m[0]}" memakai nol di belakang koma dan bisa terbaca sepuluh kali lipat. Tulis angka bulatnya saja.`);
  const n = t.match(/(?:^|[^\d])([.,]\d+)\s*(?:mg|g|mcg|ml|%|tab)/i); if (n) c.push(`Tulis nol di depan koma: 0${n[1].replace('.', ',')}, bukan ${n[1]}.`);
  if (/\d\s*u\b(?!\.?\s?e)/i.test(t)) c.push('Tulis "unit" lengkap. Huruf U mudah terbaca sebagai nol atau angka 4.'); if (/[µμ]g|\bug\b/i.test(t)) c.push('Tulis mcg. Lambang µg mudah terbaca mg.'); if (/\d\s*cc\b/i.test(t)) c.push('Tulis mL, bukan cc.');
  if (r.s.w.has('uc')) c.push('s.u.c. (sudah tahu pemakaiannya) tidak memberi petunjuk apa pun. Tulis aturan pakainya lengkap.'); if (r.noTeks && isNaN(r.no)) c.push(`Angka Romawi ${r.noTeks} tidak baku.`);
}

/* ---------- Etiket: aturan pakai dalam bahasa pasien ---------- */
const UNIT_ID = { tab: 'tablet', caps: 'kapsul', pulv: 'bungkus', sach: 'sachet', gtt: 'tetes', puff: 'semprot', supp: 'supositoria', ovula: 'ovula', tube: 'tube', unit: 'unit', amp: 'ampul', mg: 'mg' };
const pecahan = v => v === .5 ? '½' : v === .25 ? '¼' : v % 1 === .5 ? `${v - .5}½` : koma(v), rentang = a => a[0] === a[1] ? pecahan(a[0]) : `${pecahan(a[0])}–${pecahan(a[1])}`;
export function etiket(r) {
  const s = r.s, a = [], w = [...s.w]; if (!s.ada) return ''; if (s.w.has('imm')) return 'Diserahkan ke dokter, tidak dibawa pulang pasien'; const sering = s.minggu ? kali(s.f).replace('1 kali seminggu', 'seminggu sekali') : Array.isArray(s.f) ? s.f[0] === .5 ? 'Dua hari sekali' : s.jam ? `Tiap ${rentang([24 / s.f[1], 24 / s.f[0]])} jam` : `${rentang(s.f)} kali sehari` : '';
  let d = ''; if (s.d) d = s.u === 'ml' ? `${rentang(s.d)} mL${s.d[0] % 2.5 === 0 && s.d[0] === s.d[1] && s.d[0] <= 20 ? ` (${pecahan(s.d[0] / 5)} sendok takar 5 mL)` : ''}` : `${rentang(s.d)} ${s.u === 'puff' && r.bentuk === 'mdi' ? 'hirupan' : UNIT_ID[s.u || r.bentuk] || ''}`.trim();
  if (!s.u && LUAR.includes(r.bentuk)) d = ''; if (s.w.has('sekali') && d) a.push(`${d} ${s.w.has('prn') ? '' : 'sekaligus'}`.trim()); else a.push([sering, d].filter(Boolean).join(' ')); const urut = ['sl', 'kunyah', 'pv', 'pr', 'sc', 'od', 'os', 'ods', 'ad', 'as', 'ads', 'hdg', 'ue', 'm', 'v', 'n', 'hs', 'ac', 'dc', 'pc', 'bab', 'prn', 'habis'];
  urut.filter(k => w.includes(k) && !(k === 'prn' && w.includes('bab'))).forEach(k => a.push(WAKTU[k][1])); const hari = r.sAsli.match(/senin|selasa|rabu|kamis|jumat|sabtu/i)?.[0], sebab = r.sAsli.match(/\(([^)]{3,60})\)/)?.[1], perlu = a.indexOf(WAKTU.prn[1]);
  if (hari) a.push(`tiap ${hari[0].toUpperCase()}${hari.slice(1).toLowerCase()}`); if (sebab && !a.some(x => x.includes(sebab.toLowerCase()))) { if (perlu >= 0) a[perlu] += ` (${sebab})`; else a.push(sebab); } if (r.bentuk === 'salepmata') { const i = a.indexOf(WAKTU.ue[1]); if (i >= 0) a[i] = 'dioleskan'; } return a.filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase());
}
export const warnaEtiket = b => LUAR.includes(b) && b !== 'mdi' && b !== 'neb' ? 'biru' : 'putih';

/* ---------- Menelaah satu resep terhadap kuncinya ---------- */
const GOLONGAN = {
  oains: ['ibuprofen', 'natrium diklofenak', 'kalium diklofenak', 'diklofenak', 'asam mefenamat', 'meloksikam', 'piroksikam', 'ketorolak', 'ketoprofen', 'naproksen', 'selekoksib', 'asetosal', 'aspirin', 'asam asetilsalisilat'], ras: ['kaptopril', 'lisinopril', 'ramipril', 'enalapril', 'perindopril', 'kandesartan', 'losartan', 'valsartan', 'irbesartan', 'telmisartan'],
  antibiotik: ['amoksisilin', 'ampisilin', 'amoksisilin klavulanat', 'sefadroksil', 'sefaleksin', 'sefiksim', 'seftriakson', 'sefotaksim', 'eritromisin', 'azitromisin', 'klaritromisin', 'klindamisin', 'doksisiklin', 'tetrasiklin', 'kotrimoksazol', 'siprofloksasin', 'levofloksasin', 'metronidazol', 'kloramfenikol', 'tiamfenikol', 'dikloksasilin', 'kloksasilin'],
  steroid: ['prednison', 'prednisolon', 'metilprednisolon', 'deksametason', 'betametason', 'hidrokortison', 'triamsinolon', 'mometason', 'klobetasol', 'desoksimetason'], henti: ['loperamid', 'atapulgit', 'difenoksilat', 'kaolin'], kantuk: ['klorfeniramin maleat', 'difenhidramin', 'dimenhidrinat', 'prometazin', 'triprolidin', 'siproheptadin'], kuinolon: ['siprofloksasin', 'levofloksasin', 'ofloksasin', 'moksifloksasin'], azol: ['flukonazol', 'ketokonazol', 'itrakonazol'], beta: ['propranolol', 'bisoprolol', 'atenolol', 'karvedilol', 'timolol']
};
export const rapiKuat = t => t.replace(/(\d)\.(\d)/g, '$1,$2').replace(/\d{5,}/g, n => (+n).toLocaleString('id-ID')).replace(/\bml\b/g, 'mL').replace(/\biu\b/g, 'IU').replace(/\bmeq\b/g, 'mEq'); // kekuatan seperti yang tertulis di kemasan
export const anggota = (nama, g) => GOLONGAN[g].includes(String(nama).toLowerCase().replace(/-/g, ' '));
const isiGol = x => x.startsWith('@') ? GOLONGAN[x.slice(1)] : [x], dalam = (a, r) => a >= r[0] * .985 && a <= r[1] * 1.015, kena = (a, r) => a[0] <= r[1] * 1.015 && a[1] >= r[0] * .985;
export const namaKunci = k => [k.n, ...(k.a || [])];
function mgSekali(p) { // berapa mg sekali pakai, bila bisa dihitung dari kekuatan dan aturan pakainya
  const d = p.s.d, k = p.kk.find(x => x.u === 'mg') || p.kk.find(x => x.u === 'iu'); if (!d) return null; if (p.s.u === 'mg') return d; if (!k) return null;
  if (p.s.u === 'ml') return k.per ? d.map(x => x * k.v / k.per) : null; if (p.s.u === 'gtt') return p.bentuk === 'drop' && k.per ? d.map(x => x / 20 * k.v / k.per) : null; if (p.s.u === 'unit') return null; return k.per && !['mdi', 'neb'].includes(p.bentuk) ? null : d.map(x => x * k.v);
}
const kk = (a, b) => { const x = kekuatan(baku(b))[0]; return x && a.some(y => y.u === x.u && (y.per || 0) === (x.per || 0) && (dalam(y.v, [x.v, x.v]) || y.bag.length > 1 && x.bag.length > 1 && y.bag.every((v, i) => v === x.bag[i]))); };
const daftar = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} atau ${a[a.length - 1]}`;
function butir(p, k, c) { // semua pemeriksaan untuk satu R/ yang sudah dipasangkan dengan kuncinya
  const h = [], tambah = (g, ok, t, lk) => h.push({ g, ok, t, lk: !!lk }); // lk = kelengkapan yang diwajibkan aturan
  if (c.singkat) tambah('Nama', 2, `Nama obat jangan disingkat. ${c.singkat.toUpperCase()} ditulis ${k.n}.`); else if (c.dagang) tambah('Nama', 2, `Nama dagang terbaca, tetapi biasakan nama generik: ${k.n}.`); else if (c.n === 1) tambah('Nama', 2, `Ejaannya meleset. Tulis ${k.n}, karena beda satu huruf bisa jadi obat lain.`); else tambah('Nama', 1, k.n);
  const bt = k.b || ['tab']; if (k.b !== null) { const b = p.bentuk; !b ? tambah('Bentuk', 0, `Bentuk sediaannya belum ditulis, misalnya ${daftar(bt.map(x => NAMA_BENTUK[x]))}.`) : bt.includes(b) || b === 'tab' && bt.includes('caps') || b === 'caps' && bt.includes('tab') ? tambah('Bentuk', 1, NAMA_BENTUK[b]) : tambah('Bentuk', 0, `Bentuk ${NAMA_BENTUK[b]} kurang cocok di sini. Pilih ${daftar(bt.map(x => NAMA_BENTUK[x]))}.`); }
  if (k.rc) { // racikan: tiap bahan, perintah campur, dan arti dtd
    const no = p.no || 1; for (const z of k.rc) {
      const baris = p.bahan.find(x => cocokNama(x, namaKunci(z)).n) || (cocokNama(p.obat, namaKunci(z)).n ? p.bahan.find(x => cocokNama(x, namaKunci(z)).n) : null); if (!baris) { tambah('Bahan', 0, `${z.n} belum ada di racikan.`, 1); continue; }
      if (z.ad) { /\b(?:ad|qs|aqs)\b/.test(baris) && /\d+\s*(?:g|gr|gram|ml)\b/.test(baris) ? tambah('Bahan', 1, `${z.n} ad ${baris.match(/(\d+(?:\.\d+)?)\s*(?:g|gr|gram|ml)\b/)[1]} g`) : tambah('Bahan', 0, `${z.n} ditulis dengan "ad" supaya beratnya digenapkan, misalnya ${z.n} ad 30 g.`); continue; }
      const q = kekuatan(baris)[0]; if (!q) { tambah('Bahan', 0, `Jumlah ${z.n} belum ditulis.`, 1); continue; } if (z.pct) { q.u === '%' && dalam(q.v, z.pct) ? tambah('Bahan', 1, `${z.n} ${koma(q.v)}%`) : tambah('Bahan', 0, `Kadar ${z.n} yang tepat ${rentang(z.pct)}%.`); continue; }
      const per = p.dtd ? q.v : q.v / no; dalam(per, z.mg) ? tambah('Bahan', 1, `${z.n} ${koma(per)} mg tiap bungkus`) : tambah('Bahan', 0, !p.dtd && dalam(q.v, z.mg) ? `Tanpa d.t.d., ${koma(q.v)} mg ${z.n} dibagi untuk ${no} bungkus, jadi hanya ${koma(per)} mg per bungkus.` : p.dtd && dalam(q.v / no, z.mg) ? `Dengan d.t.d., tiap bungkus berisi ${koma(q.v)} mg ${z.n}. Itu dosis untuk ${no} bungkus.` : `Tiap bungkus berisi ${koma(per)} mg ${z.n}. Seharusnya ${rentang(z.mg)} mg.`);
    }
    p.mf ? tambah('Perintah', 1, 'm.f. (campur dan buatlah)') : tambah('Perintah', 0, 'Racikan butuh perintah m.f. (misce fac), misalnya m.f. pulv.');
  } else if (k.k) {
    const pas = p.kk.find(y => k.k.some(x => kk([y], x))), sat = kekuatan(baku(k.k[0]))[0]?.u, lain = p.kk.find(y => y.u === sat), cair = ['syr', 'drop'].includes(p.bentuk), tulis = y => rapiKuat(y.t);
    if (pas) tambah('Kekuatan', 1, tulis(pas)); else if (!p.kk.length) tambah('Kekuatan', 0, `Kekuatannya belum ditulis, misalnya ${k.k[0]}.`, 1); else if (cair && !p.kk.some(y => y.per)) tambah('Kekuatan', 0, `Kekuatan cairan ditulis per volume, misalnya ${k.k[0]}.`);
    else if (lain && (k.mg || k.mgh) && !k.kaku && !['krim', 'salep', 'gel'].includes(p.bentuk)) tambah('Kekuatan', 2, `${tulis(lain)} jarang tersedia. Yang umum ${daftar(k.k)}.`); else tambah('Kekuatan', 0, `Kekuatan yang cocok ${daftar(k.k)}.`);
  }
  const s = p.s, f = Array.isArray(s.f) ? s.f : s.f ? [s.f, s.f] : null, mg = k.rc ? null : mgSekali(p); // jumlah
  if (k.rc?.some(z => z.ad)) p.no == null || tambah('Jumlah', 1, `No. ${romawi(p.no)}`); else if (p.no == null) tambah('Jumlah', 0, 'Jumlahnya belum ditulis. Pakai No. lalu angka Romawi.', 1); else if (isNaN(p.no)) tambah('Jumlah', 0, `Angka Romawi ${p.noTeks} tidak baku, jumlahnya jadi tidak jelas.`, 1);
  else {
    const rm = romawi(p.no), sehari = f && s.d && !['ml', 'gtt', 'mg'].includes(s.u) ? [f[0] * s.d[0], f[1] * s.d[1]] : null; let ok = true, t = `No. ${rm}`;
    if (k.hari && sehari && !k.no) { const hr = p.no / sehari[1], hr2 = p.no / sehari[0]; ok = kena([hr, hr2], k.hari); t = ok ? `No. ${rm}, cukup ${koma(Math.round(hr * 10) / 10)} hari` : `No. ${rm} dengan aturan itu habis dalam ${koma(Math.round(hr * 10) / 10)} hari. Yang diminta ${rentang(k.hari)} hari.`; }
    else if (k.no) { ok = dalam(p.no, k.no); if (!ok) t = p.no > k.no[1] ? `No. ${rm} terlalu banyak. ${k.banyak || `Cukup ${k.no[0] === k.no[1] ? romawi(k.no[0]) : `${romawi(k.no[0])} sampai ${romawi(k.no[1])}`}.`}` : `No. ${rm} kurang. Yang tepat ${k.no[0] === k.no[1] ? romawi(k.no[0]) : `${romawi(k.no[0])} sampai ${romawi(k.no[1])}`}.`; }
    if (ok && k.hari && ['ml', 'gtt'].includes(s.u) && s.d && f && p.vol) { const butuh = f[0] * s.d[0] * k.hari[0] * (s.w.has('ods') || s.w.has('ads') ? 2 : 1) / (s.u === 'gtt' ? 20 : 1); if (p.vol * p.no < butuh * .97) { ok = false; t = `Butuh ${koma(butuh)} mL untuk ${k.hari[0]} hari, sedangkan ${rm} botol ${koma(p.vol)} mL belum cukup.`; } }
    tambah('Jumlah', ok ? p.arab || p.tanpaNo ? 2 : 1 : 0, ok && p.arab ? `Jumlah ${p.no} tepat. Angka Romawi (No. ${rm}) lebih sulit diubah orang.` : ok && p.tanpaNo ? `Jumlahnya terbaca. Tulis No. di depannya: No. ${rm}.` : t);
  }
  if (!s.ada) { tambah('Aturan pakai', 0, 'Aturan pakai belum ditulis. Mulai dengan S.', 1); return h; }
  const sekali = s.w.has('sekali'), jd = []; // aturan pakai
  if (k.f && !(k.prn && s.w.has('prn') && !f)) { if (!f && !sekali) jd.push(`frekuensinya belum ada, seharusnya ${daftar(k.f.map(kali))}`); else if (f && !k.f.some(x => kena(f, [x, x]))) jd.push(k.mgu ? 'obat ini diminum SEMINGGU sekali. Bila tertulis harian, akibatnya bisa fatal' : `tertulis ${s.minggu || f[0] < 1 ? kali(f[0]) : `${rentang(f)} kali sehari`}, seharusnya ${daftar(k.f.map(kali))}`); }
  if (k.mg && mg) { if (!kena(mg, k.mg)) jd.push(`sekali pakai jadi ${rentang(mg.map(x => Math.round(x * 100) / 100))} mg, seharusnya ${rentang(k.mg)} mg`); }
  else if (k.mgh && mg && f) { const t = [mg[0] * f[0], mg[1] * f[1]]; if (!kena(t, k.mgh)) jd.push(`sehari jadi ${rentang(t.map(Math.round))} mg, seharusnya ${rentang(k.mgh)} mg`); }
  else if (k.d) { if (!s.d) jd.push(`takaran sekali pakainya belum ada (${rentang(k.d)} ${UNIT_ID[k.u] || k.u || 'satuan'})`); else if (!kena(s.d, k.d)) jd.push(`sekali pakai ${rentang(s.d)}, seharusnya ${rentang(k.d)} ${UNIT_ID[k.u] || k.u || ''}`.trim()); }
  else if ((k.mg || k.mgh) && !s.d) jd.push('takaran sekali minumnya belum ada'); else if ((k.mg || k.mgh) && !mg && p.kk.length && ['syr', 'drop'].includes(p.bentuk)) jd.push('takaran cairan ditulis dalam mL atau cth supaya dosisnya bisa dihitung');
  if (k.w && !k.w.some(x => x === '-' || s.w.has(x))) jd.push(`waktunya belum pas, seharusnya ${daftar([...new Set(k.w.map(x => WAKTU[x][1]))])}`);
  if (k.prn && !s.w.has('prn') && !(k.prn === 2)) jd.push('ini obat bila perlu, tambahkan p.r.n. dan gejalanya'); for (const x of k.x || []) if (!x.split('|').some(y => s.w.has(y))) jd.push(`tambahkan ${daftar(x.split('|').map(y => ({ ue: 'u.e. (obat luar)', od: 'o.d. (mata kanan)', os: 'o.s. (mata kiri)', ods: 'o.d.s. (kedua mata)', ad: 'a.d. (telinga kanan)', as: 'a.s. (telinga kiri)', ads: 'a.d.s. (kedua telinga)', imm: 'i.m.m. (diserahkan ke dokter)', pv: 'p.v. (lewat vagina)', pr: 'p.r. (lewat dubur)', sl: 's.l. (di bawah lidah)', sc: 's.c. (suntik bawah kulit)', hdg: 'letaknya di hidung', bab: 'kapan diminumnya (tiap BAB cair)' })[y] || WAKTU[y]?.[1] || y))}`);
  if (k.mgu && !s.hari) jd.push('sebut nama harinya, misalnya tiap Senin'); if (jd.length) tambah('Aturan pakai', 0, jd.join('; ').replace(/^./, c => c.toUpperCase()) + '.'); else tambah('Aturan pakai', s.d && !s.u && !['krim', 'salep', 'gel', 'lotio', 'sampo'].includes(p.bentuk) ? 2 : 1, s.d && !s.u && !['krim', 'salep', 'gel', 'lotio', 'sampo'].includes(p.bentuk) ? `Terbaca, tetapi tulis satuannya: ${UNIT_ID[p.bentuk] ? `${p.bentuk} ${romawi(Math.round(s.d[0])) || 'I'}` : 'tab, caps, atau cth'}.` : etiket(p));
  return h;
}
const kali = x => x < 1 ? x === .5 ? 'dua hari sekali' : `${Math.round(x * 7)} kali seminggu` : `${x} kali sehari`;
const nilaiButir = h => h.reduce((n, x) => n + (x.ok === 1 ? 1 : x.ok === 2 ? .7 : 0), 0) / h.length;
export function telaah(kasus, isi) { // isi = { tgl, pro: {n,u,jk,bb,al}, atas, r: [{ t, p }], ttd }
  const kunci = kasus.r, tulis = isi.r.map((x, i) => ({ ...bacaR(x.t), i, paraf: !!x.p })).filter(x => x.asli), pakai = new Set(), pasangan = [];
  const calon = kunci.flatMap((k, j) => [k, ...(k.alt || []).map(a => ({ ...k, ...a, alt: null }))].map(v => ({ j, v }))), namaDi = p => p.racik && p.bahan.length ? p.bahan.join(' ') : p.obat;
  for (const min of [2, 1]) for (const p of tulis) { // pasangkan yang ejaannya tepat dulu, lalu yang mirip
    if (p.kunci) continue; let baik = null; for (const { j, v } of calon) { if (pakai.has(j)) continue; const c = v.rc ? { n: v.rc.filter(z => cocokNama(namaDi(p), namaKunci(z)).n).length >= Math.min(2, v.rc.length) ? 2 : v.rc.some(z => cocokNama(namaDi(p), namaKunci(z)).n) ? 1 : 0 } : cocokNama(namaDi(p), namaKunci(v)); if (c.n < min) continue; const h = butir(p, v, v.rc ? { n: 2 } : c), n = nilaiButir(h); if (!baik || n > baik.n) baik = { j, v, h, n }; }
    if (baik) { pakai.add(baik.j); p.kunci = baik.v; p.j = baik.j; p.h = baik.h; pasangan.push(p); }
  }
  const narkotik = kasus.r.some(k => k.h === 'N') || tulis.some(p => cocokNama(p.obat, ['morfin', 'kodein', 'fentanil', 'petidin', 'oksikodon']).n === 2), semuaTeks = baku([isi.atas, ...isi.r.map(x => x.t)].join('\n')), iter = semuaTeks.match(/\b(?:iter(?:atur|etur)?|diulang)\s*(\d+|[ivx]+)?\s*(?:x|kali)?/), nIter = iter ? iter[1] ? ang2(iter[1]) : 1 : 0;
  const pro = isi.pro || {}, admin = [[!!isi.tgl, 'Tanggal penulisan'], [!!pro.n, 'Nama pasien'], [!!pro.u, 'Umur'], [!!pro.jk, 'Jenis kelamin'], [!!pro.bb, 'Berat badan'], [!!pro.al, 'Alamat pasien'], [tulis.length > 0 && tulis.every(x => x.paraf), 'Paraf di tiap R/']].map(([ok, t]) => ({ ok: ok ? 1 : 0, t }));
  if (narkotik) { admin.push({ ok: isi.ttd ? 1 : 0, t: 'Tanda tangan lengkap (narkotika)' }); admin.push(nIter ? { ok: 0, utuh: 1, t: 'Tulisan iter harus dihapus. Resep narkotika dilarang diulang' } : { ok: 1, t: 'Tanpa iter (narkotika)' }); }
  else if (kasus.iter) admin.push(nIter === kasus.iter ? { ok: 1, t: `Iter ${kasus.iter}x` } : { ok: 0, lunak: 1, t: nIter ? `Iter seharusnya ${kasus.iter}x` : `Tulis iter ${kasus.iter}x bila resep boleh diulang` }); if (kasus.cito) admin.push(/\b(?:cito|statim|urgent|pim)\b/.test(semuaTeks) ? { ok: 1, t: 'Cito' } : { ok: 0, lunak: 1, t: 'Tulis Cito di kanan atas supaya didahulukan' });
  for (const p of tulis) { // obat di luar kunci: berbahaya untuk kasus ini, atau sekadar tidak diminta
    if (p.kunci) { for (const [n, y] of kasus.l || []) if (n.startsWith('!') && cocokNama(p.obat, n.slice(1).split('|')).n === 2) p.larang = y; continue; }
    const l = (kasus.l || []).find(([n]) => !n.startsWith('!') && n.split('|').flatMap(isiGol).some(x => cocokNama(namaDi(p), [x]).n === 2)); p.larang = l?.[1]; p.lepas = true;
    p.h = [...(p.no == null ? [{ g: 'Jumlah', ok: 0, lk: true, t: 'Jumlahnya belum ditulis.' }] : []), ...(!p.s.ada ? [{ g: 'Aturan pakai', ok: 0, lk: true, t: 'Aturan pakai belum ditulis.' }] : [])];
  }
  const kurang = kunci.filter((k, j) => !pakai.has(j)).map(k => ({ k, wajib: !k.o })), cat = [...new Set(tulis.flatMap(p => p.catatan))];
  let dapat = 0, total = 0; for (const a of admin) { total += a.lunak ? .5 : 1; if (a.ok) dapat += a.lunak ? .5 : 1; } for (const p of tulis) if (p.kunci) { total += 5; dapat += 5 * nilaiButir(p.h) - (p.larang ? 2 : 0); } else { total += p.larang ? 5 : 1.5; dapat += p.larang ? 0 : .5; } for (const k of kurang) if (k.wajib) total += 5;
  const cacat = admin.some(a => !a.ok && !a.lunak) || tulis.some(p => p.h.some(x => !x.ok && x.lk)), klinis = kurang.some(k => k.wajib) || tulis.some(p => p.larang || p.h.some(x => !x.ok)), persen = Math.max(0, Math.round(dapat / total * 100) - Math.min(6, cat.length * 2));
  return { admin, tulis, kurang, catatan: cat, narkotik, hasil: !tulis.length || cacat ? 'kembali' : klinis ? 'telepon' : 'sah', p: tulis.length ? persen : 0 };
}
