// Memeriksa semua kasus resep: contoh yang benar harus lulus telaah, begitu juga tiap obat penggantinya. Jalankan setelah materinya dibuka dengan alat/kunci.mjs: node uji/resep.mjs
import { readFileSync } from 'node:fs';
import { telaah, romawi, bacaR, etiket, namaKunci, cocokNama, NAMA_BENTUK } from '../js/telaah.js';
const baca = f => JSON.parse(readFileSync(new URL(`../materi/${f}.json`, import.meta.url))), kasus = baca('resep'), topik = new Set(baca('indeks').map(t => t.id)), stase = new Set(baca('stase').map(s => s.id)); let salah = 0, n = 0;
const gagal = (id, t) => { salah++; console.log(`✗ ${id}: ${t}`); };
const pro = k => ({ n: k.ps[0], jk: k.ps[1], u: k.ps[2], bb: k.ps[3], al: k.ps[4] }), isi = (k, r, ubah = {}) => ({ tgl: '1', pro: pro(k), atas: [k.iter && `Iter ${k.iter}x`, k.cito && 'Cito'].filter(Boolean).join(' '), r: r.map(t => ({ t, p: 1 })), ttd: 1, ...ubah });
const S = { ac: 'a.c.', dc: 'd.c.', pc: 'p.c.', m: 'mane', v: 'vespere', n: 'nocte', hs: 'h.s.', '-': '' }, X = { ue: 'u.e.', od: 'o.d.', os: 'o.s.', ods: 'o.d.s.', ad: 'a.d.', as: 'a.s.', ads: 'a.d.s.', imm: 'i.m.m.', pv: 'p.v.', pr: 'p.r.', sl: 's.l.', sc: 's.c.', hdg: 'tiap lubang hidung', bab: 'tiap BAB', prn: 'p.r.n.', im: 'i.m.', iv: 'i.v.' };
function susun(v) { // merangkai tulisan dari kunci pengganti
  const b = v.b?.[0] || 'tab', kk = v.k || [''], angka = s => parseFloat(s.replace(/\.(?=\d{3})/g, '').replace(',', '.')) * (/juta/.test(s) ? 1e6 : /mcg/.test(s) ? .001 : /\d\s*g\b/.test(s) ? 1000 : 1); let k = kk[0], d = v.d?.[0] ?? 1, u = v.u || b;
  if (v.mg && !['syr', 'drop'].includes(b)) for (const c of kk) { const a = c.includes('/') && !/\/\s*\d*\s*mL/i.test(c) ? c.match(/[\d.,]+/g).slice(0, 9).reduce((x, y) => x + parseFloat(y.replace(',', '.')), 0) : angka(c); for (const x of [1, 2, .5, 3, 4, 8]) if (a * x >= v.mg[0] * .985 && a * x <= v.mg[1] * 1.015) { k = c; d = x; break; } if (d && angka(c) * d >= v.mg[0] * .98) break; }
  if (['syr', 'drop'].includes(b) && v.mg) { const m = k.match(/([\d.,]+)\s*mg\/(?:([\d.,]+)\s*)?mL/); d = v.mg[0] * parseFloat(m?.[2] || 1) / parseFloat(m?.[1]); u = 'mL'; d = Math.ceil(d * 10) / 10; }
  const f = v.f?.[0] ?? null, no = v.no ? v.no[0] : v.hari ? Math.ceil(v.hari[0] * (f || 1) * d) : 1, U = { gtt: 'gtt', puff: 'puff', unit: 'unit', ml: 'mL', mL: 'mL', caps: 'caps', tab: 'tab', sach: 'sach', supp: 'supp', ovula: 'tab', rektal: 'tube', pulv: 'pulv' }[u], luar = ['krim', 'salep', 'gel', 'lotio', 'sampo', 'salepmata', 'inj', 'inf', 'set'].includes(b);
  const F = f == null ? '' : f < 1 ? `${Math.round(f * 7)} x seminggu` : `${f} dd`; return `${v.n} ${NAMA_BENTUK[b]} ${k} No. ${romawi(no)}\nS ${F} ${luar && !v.d ? '' : `${U || ''} ${String(d).replace('.', ',')}`} ${v.w?.[0] ? S[v.w[0]] : ''} ${(v.x || []).map(x => X[x.split('|')[0]]).join(' ')} ${v.prn ? 'p.r.n.' : ''}`.replace(/ +/g, ' ');
}
for (const k of kasus) {
  if (!stase.has(k.st)) gagal(k.id, `stase ${k.st} tidak dikenal`); for (const t of k.t) if (!topik.has(t)) gagal(k.id, `topik ${t} tidak ada`); for (const x of ['j', 'k', 'm', 'dx', 'ref', 'ps', 'y']) if (!k[x]?.length) gagal(k.id, `${x} kosong`);
  const t = k.r.map(r => r.c.join('\n')), h = telaah(k, isi(k, t)); n++;
  if (h.hasil !== 'sah' || h.p < 98 || h.catatan.length) gagal(k.id, `contoh: ${h.hasil} ${h.p}% ${h.admin.filter(a => !a.ok).map(a => a.t)} ${h.tulis.flatMap(p => (p.h || []).filter(x => x.ok !== 1).map(x => `${x.g}: ${x.t}`))} ${h.kurang.map(x => `kurang ${x.k.n}`)} ${h.catatan}`);
  h.tulis.forEach(p => { if (p.larang) gagal(k.id, `contoh dilarang sendiri: ${p.larang}`); const e = etiket(p); if (!e || /undefined|NaN/.test(e)) gagal(k.id, `etiket: ${e}`); if (process.argv[2] === 'etiket') console.log(k.id, '|', p.asli.replace(/\n/g, ' / '), '|', e); });
  k.r.forEach((r, i) => (r.alt || []).forEach(a => { const v = { ...r, ...a, alt: null }, tl = t.slice(); tl[i] = susun(v); const g = telaah(k, isi(k, tl)), p = g.tulis[i]; n++; if (g.hasil !== 'sah') gagal(k.id, `pengganti ${JSON.stringify(tl[i])}: ${g.hasil} ${(p.h || []).filter(x => x.ok !== 1).map(x => `${x.g}: ${x.t}`)} ${p.larang || ''} ${p.lepas ? 'tidak dikenali' : ''}`); }));
  // Resep tanpa tanggal, tanpa paraf, atau tanpa aturan pakai selalu dikembalikan
  if (telaah(k, isi(k, t, { tgl: '' })).hasil !== 'kembali') gagal(k.id, 'tanpa tanggal lolos'); if (telaah(k, { ...isi(k, t), r: t.map(x => ({ t: x, p: 0 })) }).hasil !== 'kembali') gagal(k.id, 'tanpa paraf lolos'); if (telaah(k, isi(k, t.map(x => x.split('\n').filter(b => !/^S /.test(b)).join('\n')))).hasil !== 'kembali') gagal(k.id, 'tanpa signa lolos');
  if (k.r.some(r => r.h === 'N') && telaah(k, isi(k, t, { atas: 'iter 1x' })).hasil !== 'kembali') gagal(k.id, 'narkotika dengan iter lolos');
}
// Ejaan Inggris tetap dikenali, obat yang mirip nama tidak tertukar
for (const [a, b, m] of [['Amoxicillin 500 mg tab', 'amoksisilin', 2], ['Prednisolon tab', 'prednison', 0], ['Vitamin B1', 'vitamin b6', 0], ['paracetmol', 'parasetamol', 1], ['CTM tab', 'klorfeniramin maleat', 1]]) { n++; if (cocokNama(a, [b]).n !== m) gagal(a, `dibanding ${b} seharusnya ${m}`); }
console.log(`${n} pemeriksaan, ${salah} salah`); process.exitCode = salah ? 1 : 0;
