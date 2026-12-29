// Mesin ujian dan rapor untuk semua tryout (soal UKNPDPD di ukn.js, bulanan, per stase), ditambah halaman tryout latihan.
import { $, esc, fmt, ikon, acak, AKSI, R, S, JENIS, simpan, soal, muatStase, muatSemua, muatTo, muatUkn, topikStase, lulus, terbuka, lantaiBuka, stase, catat, denyut, tambahSkp, lembar, kabar, tamatStase } from './inti.js';
import { laci } from './kunci.js';
import { ke } from './belajar.js';
import { nama } from './masuk.js';
import { videoTopik } from './video.js';
import { formSimulasi, pasangSimulasi } from './latihan.js';
import { foto, kapsi } from './gambar.js';
import { namaPaket } from './ukn.js';

const PER = 80, NBL = [['Februari 2026', 66.38], ['Agustus 2026', 60]]; // 150 soal dalam 200 menit, nilai batas lulus CBT terakhir
const BESAR = ['interna', 'kardiopulmo', 'obgyn', 'anak', 'bedah'], HURUF = 'ABCDE', SIMPAN = 'bangsal-uji';
export const tanggal = (d, th) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', ...(th ? { year: 'numeric' } : {}) });
const koma = v => String(v).replace('.', ',');
export const menit = n => Math.round(n * PER / 60);

/* ---------- Jadwal ---------- */
export const riwayat = () => Object.values(S.to).filter(e => e && e.t && e.n).sort((a, b) => a.t - b.t);
const terakhir = (j, st) => riwayat().filter(e => e.j === j && (!st || e.st === st)).pop();
export function bulanan() { // boleh lagi satu bulan setelah tryout bulanan terakhir
  const a = terakhir('bulan'); if (!a) return { siap: true }; const d = new Date(a.t); d.setHours(0, 0, 0, 0); const h = d.getDate(); d.setMonth(d.getMonth() + 1); if (d.getDate() !== h) d.setDate(0); return { siap: Date.now() >= d.getTime(), kapan: d, akhir: a };
}
export const toStaseSiap = st => tamatStase(st) && !terakhir('stase', st);
export const sesiUji = () => U, buangSesi = () => { U = null; titip(); };

/* ---------- Memilih soal ---------- */
export const uraikan = e => String(e.r || '').split(',').filter(Boolean).map(x => { const [id, p, f, d] = x.split('.'); return { id, t: id.split('-')[0], pil: p === 'x' ? null : +p, ok: p === '0', ragu: !!(f & 1), ganti: f >> 1, dtk: +d || 0 }; }); // opsi 0 selalu yang benar
function pemilih() { // soal khusus tryout dan soal bergambar dulu, lalu yang paling lama atau jarang keluar
  const lihat = {}; riwayat().forEach(e => uraikan(e).forEach(x => { (lihat[x.id] ||= { n: 0, t: 0 }).n++; lihat[x.id].t = e.t; })); const pakai = new Set();
  return t => { const id = ['t0', 't1', 'g0', 'g1', 'g2', 'g3', 's0', 's1', 's2'].map(n => `${t}-${n}`).filter(i => !pakai.has(i) && soal(i)).map(i => ({ i, k: [lihat[i]?.n || 0, /-[tg]\d/.test(i) ? 0 : 1, lihat[i]?.t || 0, Math.random()] })).sort((a, b) => a.k.map((v, j) => v - b.k[j]).find(Boolean) || 0)[0]?.i; if (id) pakai.add(id); return id; };
}
export const berbobot = (a, f = t => t.f?.[0] || 0) => a.map(t => [t, Math.random() ** (1 / (f(t) + 4))]).sort((x, y) => x[1] - y[1]).map(x => x[0]); // acak, tetapi yang sering keluar di ujian lebih sering berada di akhir
function rata(stases, n) { // satu topik bergiliran dari tiap stase sampai cukup, diambil dari akhir
  const a = acak(stases).map(st => berbobot(topikStase(st)).map(t => t.id)), h = []; while (h.length < n && a.some(x => x.length)) for (const x of a) if (x.length && h.length < n) h.push(x.pop()); return h;
}
function pilihBulan(n) {
  const kecil = R.stase.map(s => s.id).filter(s => !BESAR.includes(s)), semua = R.indeks.map(t => t.id), besar = R.indeks.filter(t => BESAR.includes(t.st)).map(t => t.id);
  const dariBesar = Math.min(besar.length, Math.round(n * .6)), t = n < semua.length ? [...rata(BESAR, dariBesar), ...rata(kecil, n - dariBesar)] : [...semua, ...acak(besar).slice(0, n - semua.length), ...rata(kecil, Math.max(0, n - semua.length - besar.length))], ambil = pemilih(); return acak(t.map(ambil).filter(Boolean)).slice(0, n);
}
function pilihStase(st) { const t = topikStase(st).map(x => x.id), ambil = pemilih(), a = []; for (let p = 0; a.length < 20 && p < 5; p++) for (const x of p < 2 ? t : acak(t)) { if (a.length >= 20) break; const i = ambil(x); if (i) a.push(i); } return acak(a); }

/* ---------- Sesi ujian ---------- */
let U = null, detak = 0; try { U = JSON.parse(localStorage.getItem(laci(SIMPAN)) || 'null'); if (!Array.isArray(U?.id) || !U.pr) U = null; } catch { U = null; }
const titip = () => { try { U ? localStorage.setItem(laci(SIMPAN), JSON.stringify(U)) : localStorage.removeItem(laci(SIMPAN)); } catch { /* cukup di ingatan halaman */ } };
const muatSoal = (j, st) => j === 'ukn' ? muatUkn(st) : Promise.all([muatTo(), j === 'stase' ? muatStase(st) : muatSemua()]);
export function acakTetap(n, benih) { // urutan pilihan yang selalu sama untuk soal dan sesi yang sama, supaya hurufnya tidak berubah di pembahasan
  let h = 2166136261; for (const c of benih) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; const j = (h >>> 0) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
function buka(j, st, id, bg) { // bg = bagian ke berapa, bila paketnya dikerjakan sebagian
  const mulai = Date.now(); U = { j, st: st || '', ...(bg ? { bg } : {}), id, pr: id.map(i => acakTetap(soal(i).o.length, i + mulai)), jw: id.map(() => null), aw: id.map(() => null), rg: id.map(() => 0), dt: id.map(() => 0), i: 0, sisa: id.length * PER, mulai }; titip(); denyut(); $('#lembar').open && $('#lembar').close(); ke('uji');
}
export async function mulaiUkn(p, bg, id) { try { await muatUkn(p); } catch { return kabar('Paket soalnya gagal dimuat. Periksa koneksi lalu coba lagi.'); } buka('ukn', p, id(R.ukn[p]), bg); }
async function mulaiTo(j, st, n) {
  try { await muatSoal(j, st); } catch { return kabar('Soal tryout gagal dimuat. Periksa koneksi lalu coba lagi.'); }
  buka(j, st, j === 'stase' ? pilihStase(st) : pilihBulan(n));
}
export const jam = s => { s = Math.max(0, Math.ceil(s)); const h = s / 3600 | 0, m = s % 3600 / 60 | 0, d = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${d}` : `${m}:${d}`; };
export const judulUji = e => e.j === 'ukn' ? `UKNPDPD ${namaPaket(e.st)}${e.bg ? `, bagian ${e.bg}` : ''}` : e.j === 'stase' ? `Tryout ${stase(e.st).n}` : 'Tryout bulanan';
const asalUji = e => e?.j === 'ukn' ? 'ukn' : 'ujian'; // halaman daftar tempat tryout itu dipilih
export async function halUji(main) {
  clearInterval(detak); if (!U) return ke('ujian');
  if (U.j !== 'ukn' && !R.to || !soal(U.id[U.i])) { main.innerHTML = '<div class="uji"><div class="proses"><span class="putar"></span>Membuka lembar soal</div></div>'; try { await muatSoal(U.j, U.st); } catch { main.innerHTML = '<div class="uji"><p class="info salah">Soal gagal dimuat. Periksa koneksi lalu buka lagi.</p></div>'; return; } if (location.hash !== '#uji') return; if (!soal(U.id[U.i])) { U = null; titip(); kabar('Lembar soal lama sudah tidak berlaku. Mulai tryout baru.'); return ke('ujian'); } }
  const i = U.i, q = soal(U.id[i]), n = U.id.length, akhir = i === n - 1, per = U.pr[i].map(k => q.o.find(o => o.n === k));
  main.innerHTML = `<div class="uji"><div class="uji-atas"><button class="bulat" data-a="jedaUji" aria-label="Jeda dan keluar">${ikon('kiri')}</button><p><b>${esc(judulUji(U))}</b><small>Nomor ${i + 1} dari ${n}</small></p><span class="waktu" id="waktu">${jam(U.sisa)}</span></div>
    <div class="maju" role="progressbar" aria-label="Terjawab" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${U.jw.filter(x => x != null).length}"><i style="width:${U.jw.filter(x => x != null).length / n * 100}%"></i></div>
    <article class="kertas"><b class="nomor">${i + 1}</b><p class="soal" id="stem" tabindex="-1">${fmt(q.q)}</p>${q.gb ? foto(q.gb, 'tanya') : ''}<div class="opsi" role="group" aria-labelledby="stem">${per.map((o, k) => `<button data-a="jawabUji" data-n="${o.n}" aria-pressed="${U.jw[i] === o.n}" class="${U.jw[i] === o.n ? 'pilih' : ''}"><i>${HURUF[k]}</i><span>${esc(o.s)}</span></button>`).join('')}</div></article>
    <div class="uji-bawah"><button class="tb" data-a="pindahUji" data-n="-1" aria-label="Soal sebelumnya" ${i ? '' : 'disabled'}>${ikon('kiri')}</button><button class="tb ragu" data-a="raguUji" aria-pressed="${!!U.rg[i]}">Ragu-ragu</button><button class="tb" data-a="daftarUji">Daftar soal</button><button class="tb ${akhir ? 'tinta' : 'utama'}" data-a="${akhir ? 'daftarUji' : 'pindahUji'}" data-n="1" aria-label="${akhir ? 'Periksa dan kumpulkan' : 'Soal berikutnya'}">${akhir ? 'Selesai' : ikon('kanan')}</button></div></div>`;
  let lalu = Date.now(), simpanKe = 0; const w = $('#waktu');
  detak = setInterval(() => { if (!w.isConnected || !U) return clearInterval(detak); const k = Date.now(), d = Math.min(k - lalu, 1500) / 1000; lalu = k; if (document.hidden) return; U.sisa -= d; U.dt[U.i] += d; w.textContent = jam(U.sisa); w.classList.toggle('habis', U.sisa < 300); if (++simpanKe % 10 === 0) titip(); if (U.sisa <= 0) { clearInterval(detak); kabar('Waktu habis. Jawabanmu dikumpulkan.'); kumpul(); } }, 500);
}
function daftarUji() {
  const n = U.id.length, isi = U.jw.filter(x => x != null).length, rg = U.rg.filter(Boolean).length;
  lembar('Daftar soal', `<p>${isi} terjawab, ${n - isi} kosong, ${rg} ditandai ragu.</p><div class="petak">${U.id.map((_, i) => `<button data-a="lompatUji" data-i="${i}" class="${U.rg[i] ? 'ragu' : U.jw[i] != null ? 'isi' : ''} ${i === U.i ? 'kini' : ''}" aria-label="Nomor ${i + 1}, ${U.rg[i] ? 'ragu' : U.jw[i] != null ? 'terjawab' : 'kosong'}">${i + 1}</button>`).join('')}</div><button class="tb tinta" data-a="yakinKumpul">Kumpulkan tryout</button>`);
}
function kumpul() { // catat hasil, susun rencana, lalu buka rapor
  const t = Date.now(), ganti = i => U.aw[i] == null || U.aw[i] === U.jw[i] ? 0 : U.jw[i] === 0 ? 1 : U.aw[i] === 0 ? 2 : 3; let b = 0;
  const r = U.id.map((id, i) => { const ok = U.jw[i] === 0, tp = id.split('-')[0], buka = terbuka(tp); if (ok) b++; catat({ t: buka ? tp : null, id: buka ? id : null }, ok); return `${id}.${U.jw[i] ?? 'x'}.${(U.rg[i] ? 1 : 0) + ganti(i) * 2}.${Math.round(U.dt[i])}`; }).join(',');
  const e = S.to[t] = { t, j: U.j, st: U.st, n: U.id.length, b, d: Math.round(U.id.length * PER - U.sisa), r, m: U.mulai, ...(U.bg ? { bg: U.bg } : {}) }; const lama = riwayat(); if (lama.length > 24) lama.slice(0, lama.length - 24).forEach(x => { delete x.r; }); // rincian 24 tryout terakhir saja
  S.profil.renc = { t, d: susunRencana(analisis(e)) }; tambahSkp(20); U = null; titip(); simpan('to', 'profil', 'hari'); if ($('#lembar').open) $('#lembar').close(); ke(`rapor-${t}`);
}

/* ---------- Analisis ---------- */
export function analisis(e) {
  const x = uraikan(e), kel = (a, f) => { const m = {}; a.forEach(q => { const k = f(q), v = m[k] ||= { k, n: 0, b: 0 }; v.n++; if (q.ok) v.b++; }); return Object.values(m); }, st = kel(x, q => R.peta[q.t]?.st).filter(v => v.k !== 'undefined'), pst = Object.fromEntries(st.map(v => [v.k, v.b / v.n]));
  const tp = kel(x, q => q.t).filter(v => R.peta[v.k]).map(v => { const t = R.peta[v.k], q = x.filter(y => y.t === v.k), salah = v.n - v.b, yakin = q.filter(y => !y.ok && !y.ragu && y.pil != null).length, lls = (S.topik[t.id]?.l || Infinity) < e.t; return { ...v, id: t.id, st: t.st, lt: t.lt, salah, yakin, lls, skor: salah / v.n * (BESAR.includes(t.st) ? 1.3 : 1) + yakin * .4 + (lls ? .35 : 0) + (3 - t.lt) * .3 + (1 - (pst[t.st] ?? 1)) * .6 }; });
  const rg = x.filter(q => q.ragu), ys = x.filter(q => !q.ragu && !q.ok && q.pil != null), jn = kel(x, q => soal(q.id)?.jn || 'tx').sort((a, b) => a.b / a.n - b.b / b.n);
  return { x, p: e.b / e.n * 100, st: st.sort((a, b) => a.b / a.n - b.b / b.n || b.n - a.n), jn, lemah: tp.filter(v => v.salah).sort((a, b) => b.skor - a.skor), kuat: tp.filter(v => !v.salah), ragu: [rg.length, rg.filter(q => q.ok).length], yakinSalah: ys.length, kosong: x.filter(q => q.pil == null).length, rerata: Math.round(x.reduce((s, q) => s + q.dtk, 0) / x.length), lambat: x.filter(q => q.dtk > 120).length, ganti: [1, 2, 3].map(g => x.filter(q => q.ganti === g).length) };
}
function arah(a) { // topik terlemah lebih dulu; bila lantainya belum terbuka, yang disarankan dasarnya
  const h = []; for (const v of a.lemah) { const id = terbuka(v.id) ? v.id : topikStase(v.st).find(t => !lulus(t.id) && lantaiBuka(v.st, t.lt))?.id; if (id && !h.some(x => x.id === id)) h.push({ id, v: a.lemah.find(x => x.id === id), untuk: v.id }); } return h;
}
const susunRencana = a => arah(a).slice(0, 12).map(x => x.id);
export function rencana() { // topik beres bila diluluskan lagi setelah tryout
  const r = S.profil.renc; if (!r?.d?.length) return null; const beres = id => Math.max(S.topik[id]?.u || 0, S.topik[id]?.l || 0) > r.t, d = r.d.filter(id => R.peta[id]); return { t: r.t, n: d.length, sisa: d.filter(id => !beres(id)) };
}

/* ---------- Halaman Ujian ---------- */
export const tabUjian = k => `<div class="belah tab-ujian" role="group" aria-label="Jenis ujian"><a href="#ukn" ${k === 'ukn' ? 'aria-current="true"' : ''}>${ikon('ujian')}UKNPDPD</a><a href="#ujian" ${k === 'to' ? 'aria-current="true"' : ''}>${ikon('pensil')}Latihan</a><a href="#osce" ${k === 'osce' ? 'aria-current="true"' : ''}>${ikon('steto')}OSCE</a><a href="#resep" ${k === 'resep' ? 'aria-current="true"' : ''}>${ikon('resep')}Resep</a></div>`;
export const vonis = p => p >= NBL[0][1] ? 'lulus' : p >= NBL[1][1] ? 'tipis' : 'kurang';
export function grafik(a) { // skor dari waktu ke waktu dengan garis batas lulus
  if (a.length < 2) return ''; const W = 320, H = 120, x = i => 16 + i * (W - 32) / (a.length - 1), y = p => 104 - p * .9, p = a.map(e => e.b / e.n * 100);
  return `<svg class="grafik-to" viewBox="0 0 ${W} ${H}" role="img" aria-label="Skor tryout: ${p.map(v => Math.round(v)).join(', ')}"><path d="M8 ${y(66.38)}H${W - 8}" stroke="var(--merah)" stroke-width="2" stroke-dasharray="5 5"/><polyline points="${p.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>${p.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5.500" fill="var(--kunyit)" stroke="var(--ink)" stroke-width="2.500"/>${i === a.length - 1 || a.length < 8 ? `<text x="${x(i)}" y="${v < 66.38 ? y(v) + 21 : y(v) - 11}" text-anchor="middle" class="nilai-t">${Math.round(v)}</text>` : ''}`).join('')}</svg><p class="garis-ket">Batas lulus CBT Februari 2026, 66,38</p>`;
}
export function halUjian(main) {
  const b = bulanan(), a = riwayat().filter(e => e.j !== 'ukn'), k = new Date(), jalan = U && `<div class="lanjutkan"><p><b>${esc(judulUji(U))}</b><br>Berhenti di nomor ${U.i + 1} dari ${U.id.length}, sisa ${jam(U.sisa)}</p><a class="tb kecilan tinta" href="#uji">Lanjutkan</a></div>`;
  const tglKal = b.siap ? k : b.kapan, bar = R.stase.map(s => { const t = topikStase(s.id), l = t.filter(x => lulus(x.id)).length, e = terakhir('stase', s.id); return { s, n: t.length, l, e, siap: tamatStase(s.id) }; }).sort((p, q) => (q.siap && !q.e) - (p.siap && !p.e) || q.l / q.n - p.l / p.n);
  main.innerHTML = `<section class="hero"><div class="isi hero-uji"><div class="ajak">${tabUjian('to')}<h1>${b.siap ? 'Tryout bulanan siap' : `Tryout berikutnya ${tanggal(b.kapan)}`}</h1><p>${b.siap ? 'Sekali sebulan, soal baru dari semua stase. Selesai mengerjakan, kamu dapat rapor berisi apa yang harus dipelajari dulu.' : `Skor terakhir ${koma((b.akhir.b / b.akhir.n * 100).toFixed(0))}. Sambil menunggu, bereskan rencana belajarmu atau ambil tryout stase.`}</p>
      <div class="baris">${U ? '' : b.siap ? '<button class="tb utama" data-a="siapBulan">Mulai tryout</button>' : `<button class="tb utama" data-a="rapor" data-t="${b.akhir.t}">Buka rapor terakhir</button>`}</div></div>
      <div class="kalender-sobek" aria-hidden="true"><i>${tglKal.toLocaleDateString('id-ID', { month: 'long' })}</i><b>${tglKal.getDate()}</b><span>${b.siap ? 'hari ini' : 'tryout'}</span></div></div></section>
    <section class="pita"><div class="isi">${jalan || ''}<div class="kepala2"><h2>Tryout tiap selesai stase</h2><p class="kecil">20 soal, 27 menit, terbuka setelah tiga lantai lulus</p></div><ul class="daftar-to">${bar.map(({ s, n, l, e, siap }) => `<li class="${siap ? '' : 'tutup'}"><button data-a="toStase" data-st="${s.id}"><span class="cincin" style="--p:${l / n * 100}">${siap ? ikon('cek') : `<small>${l}/${n}</small>`}</span><span><b>${esc(s.n)}</b><small>${e ? `Skor ${Math.round(e.b / e.n * 100)}, ${tanggal(e.t)}` : siap ? 'Siap dikerjakan' : `${n - l} topik lagi`}</small></span>${ikon(siap ? 'kanan' : 'kunci')}</button></li>`).join('')}</ul></div></section>
    <section class="pita lapis"><div class="isi dua-kolom"><div><h2>Rapor ${esc(nama())}</h2>${a.length ? `${grafik(a.slice(-12))}<ul class="nilai" style="margin-top:6px">${[...a].reverse().slice(0, 8).map(e => `<li><button class="baris-rapor" data-a="rapor" data-t="${e.t}"><span><b>${esc(judulUji(e))}</b><small>${tanggal(e.t, true)}, ${e.b} dari ${e.n} benar</small></span><b class="${vonis(e.b / e.n * 100)}">${Math.round(e.b / e.n * 100)}</b></button></li>`).join('')}</ul>` : '<p style="margin-top:8px">Belum ada. Rapor pertamamu muncul setelah satu tryout, lengkap dengan topik yang harus didahulukan.</p>'}</div>
      <div><h2>Simulasi bebas</h2><p style="margin-top:8px">Latihan kapan saja dari lantai yang sudah terbuka, tanpa rapor.</p>${formSimulasi()}</div></div></section>`;
  pasangSimulasi();
}

/* ---------- Rapor ---------- */
let saring = 'salah';
const alasan = v => [v.salah === v.n ? v.n > 1 ? `${v.n} dari ${v.n} salah` : 'salah' : `${v.salah} dari ${v.n} salah`, v.yakin ? 'padahal kamu yakin' : '', v.lls ? 'dulu pernah lulus' : terbuka(v.id) ? lulus(v.id) ? '' : 'belum kamu pelajari' : 'lantainya belum terbuka'].filter(Boolean).join(', ');
const batang = (a, nm) => `<ul class="batang nilai-to">${a.map(v => `<li class="${v.b / v.n >= .66 ? 'lulus' : v.b / v.n >= .5 ? 'tipis' : 'kurang'}"><b>${esc(nm(v.k))}</b><span>${v.b} dari ${v.n}</span><i style="--p:${Math.max(3, v.b / v.n * 100)}%"></i></li>`).join('')}</ul>`;
export const perluMuat = e => !!e.r && (e.j !== 'ukn' && !R.to || uraikan(e).some(q => !soal(q.id))), muatHasil = e => muatSoal(e.j, e.st);
export async function halRapor(main, t) {
  const e = S.to[t]; if (!e) return ke('ujian');
  if (perluMuat(e)) { main.innerHTML = '<div class="belajar"><div class="proses"><span class="putar"></span>Menyusun rapor</div></div>'; try { await muatHasil(e); } catch { main.innerHTML = '<div class="belajar"><p class="info salah">Rapor gagal dibuka. Periksa koneksi lalu coba lagi.</p></div>'; return; } if (location.hash !== `#rapor-${t}`) return; }
  const p = e.b / e.n * 100, lalu = riwayat().filter(x => x.j === e.j && x.st === e.st && x.bg === e.bg && x.t < e.t).pop(), beda = lalu ? Math.round(p - lalu.b / lalu.n * 100) : null, v = vonis(p);
  const kepala = `<section class="hero rapor ${v}"><div class="isi"><div class="bar"><a class="bulat" href="#${asalUji(e)}" aria-label="Kembali ke Ujian">${ikon('kiri')}</a><p><b>Rapor ${esc(nama())}</b><small>${esc(judulUji(e))}, ${tanggal(e.t, true)}</small></p></div><div class="skor-besar"><b>${Math.round(p)}</b><p>${e.b} dari ${e.n} benar.${beda == null ? '' : beda > 0 ? ` Naik ${beda} poin dari sebelumnya.` : beda < 0 ? ` Turun ${-beda} poin dari sebelumnya.` : ' Sama dengan sebelumnya.'}</p></div>
      <div class="garis-nbl" role="img" aria-label="Skor ${Math.round(p)}, batas lulus Agustus 60, Februari 66,38"><i style="--p:${p}%"></i>${NBL.map(([, n]) => `<u style="left:${n}%"></u>`).join('')}</div><p class="kecil">${v === 'lulus' ? 'Di atas dua batas lulus CBT terakhir: 60,00 (Agustus 2026) dan 66,38 (Februari 2026).' : v === 'tipis' ? `Lewat batas Agustus 2026 (60,00), tetapi masih kurang ${koma((NBL[0][1] - p).toFixed(1))} poin dari batas Februari 2026 (66,38).` : `Kurang ${koma((NBL[1][1] - p).toFixed(1))} poin dari batas lulus Agustus 2026 (60,00).`}</p>${e.r ? `<div class="baris"><a class="tb utama" href="#bahas-${t}">Buka pembahasan ${e.n} soal</a></div>` : ''}</div></section>`;
  if (!e.r) { main.innerHTML = kepala + '<section class="pita"><div class="isi"><p>Rincian tryout lama ini sudah dirapikan. Skornya tetap dihitung di grafik.</p></div></section>'; return; }
  const a = analisis(e), dulu = arah(a).slice(0, 5), lain = a.lemah.filter(v => !dulu.some(x => x.id === v.id)), jn = a.jn.filter(x => x.n >= 3), tepat = a.x.filter(q => saring === 'semua' || (saring === 'ragu' ? q.ragu : !q.ok));
  main.innerHTML = `${kepala}<section class="pita"><div class="isi"><h2>${dulu.length ? 'Pelajari ini dulu' : a.lemah.length ? 'Yang meleset' : 'Tidak ada yang meleset'}</h2>${dulu.length ? `<p style="margin-top:6px;max-width:62ch">Diurutkan dari yang paling perlu. Kalau lantainya belum terbuka, mulai dari dasarnya.</p><ol class="dahulu">${dulu.map(x => `<li><div><h3>${esc(R.peta[x.id].j)}</h3><p>${esc(stase(R.peta[x.id].st).n)}: ${x.v ? alasan(x.v) : `dasar untuk ${esc(R.peta[x.untuk].p)}, yang tadi meleset`}.</p><div class="baris"><button class="tb kecilan tinta" data-a="teori" data-id="${x.id}">Teori</button><button class="tb kecilan" data-a="dek" data-id="${x.id}">Kartu</button>${videoTopik(x.id).length ? `<button class="tb kecilan" data-a="videoTopik" data-id="${x.id}">Video</button>` : ''}</div></div></li>`).join('')}</ol>${lain.length ? `<details class="lagi"><summary>${lain.length} topik lain yang meleset</summary><ul>${lain.map(x => `<li><button class="teks-tb" data-a="teori" data-id="${x.id}">${esc(R.peta[x.id].p)}</button><small>${esc(stase(x.st).n)}, ${alasan(x)}</small></li>`).join('')}</ul></details>` : ''}
      <p class="info rencana-ok">${ikon('cek')}<span><b>Sudah masuk ke Hari ini.</b> ${S.profil.renc?.t === e.t ? `${S.profil.renc.d.length} topik dicicil dua per hari sampai semuanya kamu luluskan lagi.` : 'Rencana belajarmu sekarang memakai tryout yang lebih baru.'}</span></p>` : '<p style="margin-top:6px">Semua benar. Pertahankan dengan flashcard yang jatuh tempo.</p>'}</div></section>
    <section class="pita lapis"><div class="isi dua-kolom"><div><h2>${e.j === 'stase' ? 'Per topik' : 'Per stase'}</h2>${e.j === 'stase' ? batang([...a.lemah, ...a.kuat].map(x => ({ k: x.id, n: x.n, b: x.b })).sort((x, y) => x.b / x.n - y.b / y.n), k => R.peta[k].p) : batang(a.st, k => stase(k).n)}</div><div><h2>Per kemampuan</h2>${batang(a.jn, k => JENIS[k])}${jn.length > 1 ? `<p style="margin-top:12px">Paling kuat di <b>${JENIS[jn[jn.length - 1].k].toLowerCase()}</b>, paling perlu dilatih di <b>${JENIS[jn[0].k].toLowerCase()}</b>.</p>` : ''}
      <h2 style="margin-top:30px">Cara mengerjakan</h2><ul class="cara"><li><b>${a.rerata} dtk</b><span>rata-rata per soal, jatahnya 80 detik.${a.lambat ? ` ${a.lambat} soal lebih dari 2 menit.` : ''}</span></li><li><b>${a.yakinSalah}</b><span>salah padahal tidak kamu tandai ragu. Ini yang paling perlu dibongkar.</span></li>${a.ragu[0] ? `<li><b>${a.ragu[1]}/${a.ragu[0]}</b><span>soal yang kamu tandai ragu ternyata benar.</span></li>` : ''}${a.ganti[0] + a.ganti[1] + a.ganti[2] ? `<li><b>${a.ganti[0] + a.ganti[1] + a.ganti[2]}</b><span>kali ganti jawaban: ${a.ganti[0]} jadi benar, ${a.ganti[1]} malah jadi salah.</span></li>` : ''}${a.kosong ? `<li><b>${a.kosong}</b><span>soal kosong. Tidak ada pengurangan nilai, jadi selalu isi.</span></li>` : ''}</ul></div></div></section>
    <section class="pita"><div class="isi" id="ulasan"><h2>Pembahasan</h2><div class="deret-keping satu-baris">${[['salah', `Salah (${a.x.filter(q => !q.ok).length})`], ['ragu', `Ragu (${a.ragu[0]})`], ['semua', `Semua (${a.x.length})`]].map(([k, n]) => `<button class="keping ${saring === k ? 'aktif' : ''}" data-a="saringRapor" data-k="${k}" data-t="${e.t}" aria-pressed="${saring === k}">${n}</button>`).join('')}</div>
      ${tepat.length ? `<ul class="daftar ulasan">${tepat.map(q => { const s = soal(q.id), pil = q.pil == null ? null : s.o.find(o => o.n === q.pil), kunci = s.o.find(o => o.ok); return `<li><details><summary><i class="${q.ok ? 'ok' : 'no'}">${ikon(q.ok ? 'cek' : 'silang')}</i><span>${fmt(s.q)}<small>${esc(R.peta[q.t].p)}, ${JENIS[s.jn].toLowerCase()}, ${q.dtk} detik${q.ragu ? ', ragu' : ''}</small></span></summary>${s.gb ? foto(s.gb, 'daftar') : ''}${q.ok ? '' : `<p class="salahku">Jawabanmu: ${pil ? esc(pil.s) : 'kosong'}</p>`}<p class="kuncinya"><b>${esc(kunci.s)}</b></p><p>${fmt(s.e)}</p>${s.gb ? kapsi(s.gb, s.id) : ''}${s.ge ? foto(s.ge) : ''}<button class="teks-tb" data-a="teori" data-id="${q.t}">Teori ${esc(R.peta[q.t].p)}</button></details></li>`; }).join('')}</ul>` : '<p style="margin-top:12px">Tidak ada.</p>'}</div></section>`;
}
Object.assign(AKSI, {
  siapBulan: () => lembar('Tryout bulanan', `<p>Soalnya baru, tanpa pembahasan sampai dikumpulkan. Boleh dijeda: waktu berhenti saat app ditutup.</p><form id="to-form" class="pilihan-to">${[[150, 'Penuh seperti ujian asli, semua topik kena'], [100, 'Semua stase dan hampir semua topik kena'], [50, 'Gambaran cepat per stase']].map(([n, k], i) => `<label><input type="radio" name="n" value="${n}" ${i ? '' : 'checked'}><span><b>${n} soal, ${menit(n)} menit</b><small>${k}</small></span></label>`).join('')}<button class="tb utama">Mulai sekarang</button></form>`) && ($('#to-form').onsubmit = e => { e.preventDefault(); e.submitter.disabled = true; mulaiTo('bulan', '', +new FormData(e.target).get('n')); }),
  toStase: d => { const s = stase(d.st), e = terakhir('stase', s.id), k = topikStase(s.id).filter(t => !lulus(t.id)); if (U) return kabar('Selesaikan dulu tryout yang sedang berjalan.'); if (k.length && !tamatStase(s.id)) return kabar(`Luluskan dulu ${k.slice(0, 2).map(t => t.p).join(', ')}${k.length > 2 ? ` dan ${k.length - 2} topik lagi` : ''}.`); lembar(`Tryout ${s.n}`, `<p>20 soal dalam 27 menit, tanpa pembahasan sampai dikumpulkan.${e ? ` Skor terakhirmu ${Math.round(e.b / e.n * 100)}.` : ''}</p><button class="tb utama" data-a="mulaiToStase" data-st="${s.id}">${e ? 'Ulangi tryout' : 'Mulai tryout'}</button>${e ? `<button class="tb" data-a="rapor" data-t="${e.t}">Buka rapor</button>` : ''}`); },
  mulaiToStase: d => mulaiTo('stase', d.st), jawabUji: d => { const i = U.i, n = +d.n; if (U.aw[i] == null) U.aw[i] = n; U.jw[i] = n; denyut(); titip(); halUji($('#main')); }, raguUji: () => { U.rg[U.i] = U.rg[U.i] ? 0 : 1; titip(); halUji($('#main')); },
  pindahUji: d => { U.i = Math.max(0, Math.min(U.id.length - 1, U.i + +d.n)); denyut(); titip(); halUji($('#main')); scrollTo(0, 0); $('#stem')?.focus({ preventScroll: true }); }, lompatUji: d => { U.i = +d.i; titip(); $('#lembar').close(); halUji($('#main')); scrollTo(0, 0); },
  daftarUji: () => daftarUji(), jedaUji: () => { titip(); simpan('hari'); ke(asalUji(U)); kabar('Tryout dijeda. Waktunya ikut berhenti.'); },
  yakinKumpul: () => { const k = U.jw.filter(x => x == null).length, r = U.rg.filter(Boolean).length; lembar('Kumpulkan sekarang?', `<p>${k ? `Masih ada <b>${k} soal kosong</b>. ` : 'Semua soal sudah terjawab. '}${r ? `${r} soal ditandai ragu. ` : ''}Setelah dikumpulkan, jawaban tidak bisa diubah.</p><div class="baris"><button class="tb utama" data-a="kumpulUji">Ya, kumpulkan</button><button class="tb" data-a="daftarUji">Periksa lagi</button></div>`); },
  kumpulUji: () => { clearInterval(detak); kumpul(); }, rapor: d => { if ($('#lembar').open) $('#lembar').close(); saring = 'salah'; ke(`rapor-${d.t}`); },
  saringRapor: async d => { saring = d.k; const y = scrollY; await halRapor($('#main'), d.t); scrollTo(0, y); }
});
