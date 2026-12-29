// Fondasi: alat bantu, simpanan progres, data materi, aturan naik lantai, dan panggilan ke tutor AI serta Google Drive.
import { pakai, MANDIRI } from './rumah.js';
import { muat, bisaVideo, laci } from './kunci.js';
export { MANDIRI };
export const adaVideo = () => !MANDIRI || bisaVideo(); // di web mandiri, daftar video hanya terbuka untuk akun yang diberi hak
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const fmt = s => esc(s).replace(/\*([^*\n]+)\*/g, '<b>$1</b>'); // *kata* di data materi = kata kunci
export const ikon = n => `<svg class="ik" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const acak = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const salin = o => JSON.parse(JSON.stringify(o));
export const tgl = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const geserHari = (n, d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() + n); return tgl(x); };
export const AKSI = {}; // tombol dengan data-a="nama" memanggil AKSI.nama(dataset, tombol)

export function kabar(t) {
  const k = $('#kabar'), di = $('dialog[open]') || document.body; if (k.parentNode !== di) di.append(k); k.textContent = t; k.classList.add('ada'); // lembar yang terbuka menutupi seluruh halaman, jadi pesannya ikut masuk ke sana
  clearTimeout(kabar.t); kabar.t = setTimeout(() => k.classList.remove('ada'), 3200);
}
export function lembar(judul, html) {
  $('#lembar-judul').textContent = judul; $('#lembar-isi').innerHTML = html;
  const d = $('#lembar'); if (!d.open) d.showModal(); return $('#lembar-isi');
}
AKSI.tutupLembar = () => $('#lembar').close();

/* ---------- Simpanan progres ---------- */
const KUNCI = 'bangsal-v1', BAGIAN = ['profil', 'topik', 'soal', 'hari', 'osce', 'kartu', 'video', 'to', 'laga', 'nota', 'resep', 'wajib'];
export const CATATAN = BAGIAN.slice(1); // semua selain pengaturan, dipakai saat mulai dari nol dan pindah perangkat
export const S = { profil: { nama: '', stase: 'obgyn', menit: 30, cbt: '', osce: '', folder: '', sim: [], file: {}, hps: {}, r: 0, t: 0 }, topik: {}, soal: {}, hari: {}, osce: {}, buatan: {}, kartu: {}, video: {}, to: {}, laga: {}, nota: {}, resep: {}, wajib: {}, kartuku: {} };
const tulisS = () => { const k = laci(KUNCI); if (k) try { localStorage.setItem(k, JSON.stringify(S)); } catch { /* penuh atau diblokir */ } }; // tiap akun punya catatannya sendiri
let perangkatBaru = true; // belum pernah dipakai di sini: pengaturan dari akun yang menang
try { const l = JSON.parse(localStorage.getItem(laci(KUNCI)) || '{}'); perangkatBaru = !l.profil; for (const k in l) if (S[k]) Object.assign(S[k], l[k]); } catch { /* tanpa simpanan lokal, app tetap jalan */ }
delete S.profil.akar; // sisa versi pertama

function gabung(n, r) { // satukan catatan perangkat lain; catatan terbaru menang, kelulusan tidak pernah hilang
  let ubah = false; const s = S[n], batas = S.profil.r || 0;
  if (n === 'profil') {
    const dulu = JSON.stringify(s), st = s.t > (r.t || 0) ? s.stase : r.stase, nol = Math.max(batas, r.r || 0), sim = new Map([...(r.sim || []), ...s.sim].map(x => [x.t, x])), hps = Object.fromEntries(Object.entries({ ...r.hps, ...s.hps }).sort((a, b) => b[1] - a[1]).slice(0, 300));
    if (perangkatBaru || (r.t || 0) > (s.t || 0)) { Object.assign(s, salin(r), { stase: st || s.stase }); delete s.akar; }
    s.r = nol; s.hps = hps; s.sim = [...sim.values()].filter(x => x.t > nol).sort((a, b) => a.t - b.t).slice(-30);
    if (nol > batas) { // direset dari perangkat lain: buang catatan lama di sini juga
      for (const k of CATATAN) if (k !== 'hari') for (const x in S[k]) if ((S[k][x].t || 0) < nol) delete S[k][x];
      for (const d in S.hari) if (d < tgl(new Date(nol))) delete S.hari[d];
      simpan(...CATATAN);
    }
    return JSON.stringify(s) !== dulu;
  }
  for (const k in r) {
    const a = s[k], b = r[k];
    if (n === 'hari') {
      if (batas && k < tgl(new Date(batas))) continue;
      const m = a || { s: 0, b: 0, m: 0, x: 0 };
      for (const f of ['s', 'b', 'm', 'x', 'k']) if ((b[f] || 0) > (m[f] || 0)) { m[f] = b[f]; ubah = true; }
      s[k] = m;
    } else if ((b.t || 0) >= batas && (!a || (b.t || 0) > (a.t || 0))) { s[k] = { ...b, ...(a?.l && !b.l ? { l: a.l } : {}) }; ubah = true; }
  }
  return ubah;
}
let db = null, uid = null; const siap = {}, antre = {}, jalan = {};
export const awan = { ada: false, tanya: true, titip: null, putus: false, kapan: 0 };
export function simpan(...nama) {
  if (nama.includes('profil')) S.profil.t = Date.now();
  tulisS();
  nama.forEach(n => { clearTimeout(antre[n]); antre[n] = setTimeout(() => kirim(n), 900); }); awan.titip?.();
}
/* Progres dari akun Google (web mandiri): satu berkas berisi semua bagian, digabung per catatan */
export const isiSimpanan = () => ({ v: 1, ...S });
export function satukan(x, baru) { // baru = akun ini pertama kali disambungkan di sini, jadi pengaturan dari akun yang menang
  let ubah = false; if (baru) perangkatBaru = true; for (const n of BAGIAN) if (x[n] && gabung(n, x[n])) ubah = true; perangkatBaru = false;
  for (const id in x.kartuku || {}) if (!S.kartuku[id] && !S.profil.hps[id]) { S.kartuku[id] = x.kartuku[id]; ubah = true; }
  for (const id in S.profil.hps) if (S.kartuku[id]) { delete S.kartuku[id]; delete S.kartu[id]; ubah = true; }
  for (const id in x.buatan || {}) if (!S.buatan[id]) { S.buatan[id] = x.buatan[id]; ubah = true; }
  if (ubah) { daftarBuatan(); tulisS(); } return ubah;
}
async function kirim(n) {
  if (!db || !siap[n]) return;
  if (jalan[n]) { jalan[n] = 2; return; }
  jalan[n] = 1;
  try { await db.doc(`data/users/${uid}/${n}`).set({ d: salin(S[n]) }); awan.ada = true; } catch { awan.ada = false; }
  const lagi = jalan[n] === 2; jalan[n] = 0; if (lagi) kirim(n);
}
export async function sambungAwan(segarkan) {
  try {
    if (MANDIRI) return; const [d, u] = await Promise.all([pakai('db'), pakai('user')]);
    uid = u && await u.id(); if (!d || !uid) return; db = d;
    for (const n of BAGIAN) d.doc(`data/users/${uid}/${n}`).onSnapshot(s => {
      const isi = s.data()?.d, ubah = isi ? gabung(n, isi) : false;
      if (!s.metadata.fromCache && !siap[n]) { siap[n] = true; awan.ada = true; if (n === 'profil') perangkatBaru = false; if (JSON.stringify(isi || {}) !== JSON.stringify(S[n])) kirim(n); }
      if (ubah) { tulisS(); segarkan(); }
    }, () => { siap[n] = false; awan.ada = false; });
    d.doc(`data/users/${uid}/drive`).get().then(r => { if ((r.exists || !r.metadata?.fromCache) && pasangRak(r.data())) segarkan(true); }).catch(() => { /* pakai salinan di perangkat */ });
    const b = await d.collection(`data/users/${uid}/lists/buatan`).get();
    b.docs.forEach(x => { if (!S.buatan[x.id]) S.buatan[x.id] = salin(x.data()); }); daftarBuatan();
    const k = await d.collection(`data/users/${uid}/lists/kartu`).get(), ada = new Set(k.docs.map(x => x.id));
    k.docs.forEach(x => { S.kartuku[x.id] = { ...salin(x.data()), u: 1 }; });
    if (!k.metadata?.fromCache) for (const id in S.kartuku) if (!ada.has(id)) { if (S.kartuku[id].u) delete S.kartuku[id]; else simpanKartuku(id, S.kartuku[id]); } // dihapus di perangkat lain, atau belum sempat terkirim
    segarkan();
  } catch { awan.ada = false; } finally { awan.tanya = false; }
}
export async function simpanBuatan(t) {
  S.buatan[t.id] = t; daftarBuatan(); simpan('topik');
  if (db && uid) try { await db.doc(`data/users/${uid}/lists/buatan/${t.id}`).set(salin(t)); } catch { kabar('Materi tersimpan di perangkat ini saja.'); }
}

export async function simpanKartuku(id, k) {
  S.kartuku[id] = k; simpan(); if (!db || !uid) return;
  try { const { u, ...isi } = k; await db.doc(`data/users/${uid}/lists/kartu/${id}`).set(salin(isi)); S.kartuku[id] = { ...isi, u: 1 }; simpan(); } catch { /* dikirim lagi saat app dibuka berikutnya */ }
}
export async function hapusKartuku(id) {
  delete S.kartuku[id]; delete S.kartu[id]; S.profil.hps[id] = Date.now(); simpan('kartu', 'profil');
  if (db && uid) try { await db.doc(`data/users/${uid}/lists/kartu/${id}`).delete(); } catch { /* tersisa di akun, bisa dihapus lagi nanti */ }
}

/* ---------- Materi ---------- */
export const R = { stase: [], indeks: [], peta: {}, topik: {}, to: null, osce: [], resep: [], obat: null, wajib: null, ukn: {}, uknDaftar: null, video: [], akar: '', isi: {}, gambar: { g: {}, t: {}, q: {}, e: {}, s: {} } };
/* Daftar video dan folder Drive: di web mandiri ikut terkunci bersama materi (data/rak.bin), di app lama ada di ruang pribadi akun (data/users/<id>/drive) */
const RAK = 'bangsal-rak';
export function pasangRak(x) { // mengembalikan true bila isinya berubah
  const isi = { akar: String(x?.akar || ''), video: Array.isArray(x?.video) ? salin(x.video) : [] }, baru = JSON.stringify(isi);
  if (baru === JSON.stringify({ akar: R.akar, video: R.video })) return false; Object.assign(R, isi); if (MANDIRI) return true;
  try { isi.akar || isi.video.length ? localStorage.setItem(RAK, baru) : localStorage.removeItem(RAK); } catch { /* penuh atau diblokir */ } return true;
}
try { MANDIRI ? localStorage.removeItem(RAK) : pasangRak(JSON.parse(localStorage.getItem(RAK) || 'null')); } catch { /* menunggu akun tersambung */ }
export const akar = () => S.profil.folder || R.akar; // kosong = cari di seluruh Drive
const ambil = f => MANDIRI ? muat(f) : fetch(`data/${f}.json`).then(r => { if (!r.ok) throw Error(f); return r.json(); });
function daftarBuatan() { for (const t of Object.values(S.buatan)) { R.topik[t.id] = t; R.peta[t.id] = t; } }
export async function muatDasar() {
  let gb, rk; [R.stase, R.indeks, R.osce, R.resep, gb, rk] = await Promise.all([ambil('stase'), ambil('indeks'), ambil('osce'), ambil('resep').catch(() => []), ambil('gambar').catch(() => null), MANDIRI ? ambil('rak').catch(() => null) : null]); // tanpa kasus resep, gambar, atau daftar video, app tetap jalan
  if (gb) R.gambar = gb; if (rk) pasangRak(rk);
  R.indeks.forEach(t => R.peta[t.id] = t); daftarBuatan();
}
let janjiObat = null; // isi lemari obat, ikut termuat bersama stase farmakologi
export const muatObat = () => janjiObat ||= ambil('obat').then(a => R.obat = a).catch(e => { janjiObat = null; throw e; });
export const muatStase = st => R.isi[st] ||= Promise.all([ambil(st), st === 'farmakologi' ? muatObat() : null]).then(([a, o]) => { a.forEach(t => { t.st = st; if (o) t.o = o.filter(x => x.t === t.id); R.topik[t.id] = t; }); return a; }).catch(e => { delete R.isi[st]; throw e; });
export const muatSemua = () => Promise.all(R.stase.map(s => muatStase(s.id)));
export async function topik(id) { if (!R.topik[id] && R.peta[id]) await muatStase(R.peta[id].st); return R.topik[id]; }
let janjiTo = null; // soal khusus tryout, dimuat hanya saat dibutuhkan
export const muatTo = () => janjiTo ||= ambil('to').then(x => R.to = x).catch(e => { janjiTo = null; throw e; });
let janjiWajib = null; // daftar penyakit wajib tahu dan berapa kali keluar di ujian
export const muatWajib = () => janjiWajib ||= ambil('wajib').then(x => R.wajib = { ...x, e: x.e.map(([id, n, s, k, l, t, a, b, c, f, o, q, w]) => ({ id, n, s, k, l, t: t ? t.split(' ') : [], a, b, c, f: [...f].map(Number), j: [...f].reduce((y, z) => y + +z, 0), o, q, w: w ? w.split(' ') : [] })) }).catch(e => { janjiWajib = null; throw e; });
const janjiUkn = {}; // paket tryout soal UKNPDPD, satu berkas per periode ujian
export const muatDaftarUkn = () => janjiUkn.daftar ||= ambil('ukn').then(a => R.uknDaftar = a).catch(e => { delete janjiUkn.daftar; throw e; });
export const muatUkn = p => janjiUkn[p] ||= ambil(p).then(x => R.ukn[p] = { ...x, k: Object.fromEntries(x.q.map(q => [q[8], q])) }).catch(e => { delete janjiUkn[p]; throw e; });
export const paketUkn = id => [...new Set(id.map(x => x.match(/-(u\d+)x/)?.[1]).filter(Boolean))]; // paket yang dibutuhkan sekumpulan nomor soal
export const stase = id => R.stase.find(s => s.id === id) || R.stase[0];

/* Soal: jawaban benar selalu ditulis pertama di data, lalu diacak saat tampil */
export function soal(id) {
  const [t, n] = id.split('-'), x = R.topik[t], m = R.gambar;
  if (n[0] === 'u') { const [p, no] = n.split('x'), q = R.ukn[p]?.k[no]; return q ? { id, t, q: q[0], o: acak(q[1].map((s, i) => ({ s, ok: !i, n: i }))), e: q[2], k: null, jn: q[3], ai: false, gb: q[4], ge: q[5], w: q[6] } : null; } // u soal UKNPDPD, bernomor asli di rekapnya
  if (!x) return null;
  const d = n[0] === 'd', g = n[0] === 'g', q = (d ? x.d : g ? m.s[t] : n[0] === 't' ? R.to?.[t] : x.s)?.[+n.slice(1)]; if (!q) return null; // d dasar, s kasus, t tryout, g soal bergambar
  return { id, t, q: q[0], o: acak(q[1].map((s, i) => ({ s, ok: !i, n: i }))), e: q[2], k: d ? q[3] : null, jn: d ? 'ms' : q[3] || 'tx', ai: !!x.tambahan, gb: g ? q[4] : m.q[id], ge: m.e[id] }; // gb gambar di soal, ge gambar di pembahasan
}
export const soalTopik = (id, jenis) => ((jenis === 'g' ? R.gambar.s[id] : R.topik[id][jenis]) || []).map((_, i) => soal(`${id}-${jenis}${i}`));

export const DOKTER = ['koas-p', 'koas-h', 'koas'], dokter = () => DOKTER.includes(S.profil.dok) ? S.profil.dok : 'koas-p'; // tokoh yang dipilih saat masuk
export const JENIS = { dx: 'Diagnosis', px: 'Pemeriksaan', tx: 'Tata laksana', ms: 'Konsep dasar', cg: 'Pencegahan dan etik' };

/* ---------- Aturan naik lantai ---------- */
export const LANTAI = ['', 'Dasar', 'Inti', 'Lanjut'];
export const lulus = id => !!S.topik[id]?.l;
export const topikStase = st => R.indeks.filter(t => t.st === st);
const TAMBAH = Date.UTC(2027, 0, 1), dulu = (st, lt) => topikStase(st).every(t => t.n || t.lt >= lt || S.topik[t.id]?.l < TAMBAH); // topik bertanda n menyusul akhir Desember 2026; lantai yang sudah terbuka sebelum itu tidak dikunci lagi
export const lantaiBuka = (st, lt) => topikStase(st).every(t => t.lt >= lt || lulus(t.id)) || dulu(st, lt);
export const tamatStase = st => lantaiBuka(st, 4);
export const terbuka = id => { const t = R.peta[id]; return !!t && (t.tambahan || lantaiBuka(t.st, t.lt)); };
export const lantaiKini = st => lantaiBuka(st, 3) ? 3 : lantaiBuka(st, 2) ? 2 : 1;
export const persenStase = st => { const a = topikStase(st); return a.length ? a.filter(t => lulus(t.id)).length / a.length : 0; };
export const salahJatuhTempo = st => { const h = tgl(); return Object.entries(S.soal).filter(([k, v]) => v.b < 5 && v.d <= h && R.peta[k.split('-')[0]] && (!st || R.peta[k.split('-')[0]].st === st)).map(x => x[0]); };

/* ---------- Catatan harian ---------- */
let akhir = 0;
export const hariIni = () => S.hari[tgl()] ||= { s: 0, b: 0, m: 0, x: 0 };
export function denyut() { const k = Date.now(); if (akhir && k > akhir) hariIni().m += Math.min(k - akhir, 90000) / 1000; akhir = k; }
export function tambahSkp(n) { hariIni().x += n; simpan('hari'); }
const JEDA = [1, 3, 7, 14, 30];
export function catat(q, ok) {
  denyut(); const h = hariIni(), k = Date.now(); h.s++; if (ok) { h.b++; h.x++; }
  if (q.t) { const t = S.topik[q.t] ||= {}; t.s = (t.s || 0) + 1; t.b = (t.b || 0) + (ok ? 1 : 0); t.t = k; }
  if (q.id) { // soal yang pernah salah diulang 1, 3, 7, 14, lalu 30 hari kemudian
    const v = S.soal[q.id];
    if (!ok) S.soal[q.id] = { b: 0, d: geserHari(1), t: k };
    else if (v && v.b < 5) { const b = v.b + 1; S.soal[q.id] = { b, d: geserHari(JEDA[b] || 30), t: k }; }
  }
  simpan('hari', 'topik', 'soal');
}
export const skp = () => Math.round(Object.values(S.hari).reduce((n, h) => n + (h.x || 0), 0));
export function runtun() {
  const on = d => { const h = S.hari[tgl(d)]; return (h?.s || 0) >= 5 || (h?.k || 0) >= 10; }, d = new Date(); let n = 0; // 5 soal atau 10 flashcard sehari
  if (!on(d)) d.setDate(d.getDate() - 1);
  while (on(d)) { n++; d.setDate(d.getDate() - 1); } return n;
}
export const JABATAN = [[0, 'Koas baru'], [6, 'Koas jaga'], [18, 'Koas senior'], [36, 'Chief koas'], [60, 'Calon sejawat'], [120, 'Siap UKNPDPD']];
export const jabatan = () => { const n = R.indeks.filter(t => lulus(t.id)).length; return JABATAN.filter(j => n >= j[0]).pop()[1]; };

/* ---------- Tutor AI ---------- */
const PESAN = {
  tidak_ada: 'Tutor AI belum bisa dipakai dari tampilan ini. Masuk dulu ke akunmu, lalu buka app ini lagi.',
  not_granted: 'Izin memakai tutor AI belum diberikan. Muat ulang halaman, lalu pilih izinkan.',
  sampling_disabled: 'Tutor AI tidak tersedia untuk akun ini.', rate_limited: 'Batas pemakaian AI sedang penuh. Coba lagi nanti.',
  session_expired: 'Sesi berakhir. Masuk lagi ke akunmu.', refused: 'Tutor tidak bisa menjawab permintaan ini. Coba ubah kalimatnya.',
  invalid_json: 'Jawaban AI tidak terbaca. Tekan coba lagi.', prompt_too_large: 'Bahannya terlalu panjang untuk sekali kirim.',
  empty_completion: 'Tutor tidak memberi jawaban. Coba permintaan yang lebih singkat.'
};
export const pesanAi = e => PESAN[e?.code] || (e?.code === 'cancelled' ? '' : 'Sambungan ke tutor terputus. Coba lagi.');
export const adaAi = !MANDIRI; // tutor, pasien simulasi AI, dan soal dari berkas hanya ada di app yang tersambung akun
async function sampel() { const s = await pakai('sample'); if (!s) throw { code: 'tidak_ada' }; return s; }
export const tanya = async (isi, opsi) => (await sampel())(isi, opsi);
export const tanyaJson = async (isi, opsi) => (await sampel()).json(isi, opsi);
export const teksAi = s => { // Markdown ringan yang aman: teks di-escape dulu
  const baris = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n'); let h = '', ul = false;
  for (const b of baris) {
    const li = b.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)/);
    if (li) { h += (ul ? '' : '<ul>') + `<li>${li[1]}</li>`; ul = true; continue; }
    if (ul) { h += '</ul>'; ul = false; }
    if (b.trim()) h += `<p>${b.replace(/^#+\s*/, '')}</p>`;
  }
  return h + (ul ? '</ul>' : '');
};
const sahSoal = q => q && typeof q.q === 'string' && Array.isArray(q.o) && q.o.length >= 4 && new Set(q.o.map(String)).size === q.o.length && typeof q.e === 'string';
export const keSoal = (a, t = null) => (Array.isArray(a) ? a : []).filter(sahSoal).map(q => ({ id: null, t, q: q.q, o: acak(q.o.slice(0, 5).map((s, i) => ({ s: String(s), ok: !i }))), e: q.e, k: null, ai: true }));
export const FORMAT_SOAL = `Balas HANYA dengan array JSON: [{"q":"kasus dan pertanyaan","o":["jawaban benar","pengecoh","pengecoh","pengecoh","pengecoh"],"e":"pembahasan"}]
Aturan: 5 opsi dan opsi PERTAMA selalu yang benar (app akan mengacaknya); hanya satu opsi benar; panjang opsi setara; jangan pakai "semua benar". Kasus gaya UKNPDPD: usia, keluhan, tanda vital, pemeriksaan, lalu satu pertanyaan (30-60 kata). Pembahasan paling banyak 45 kata: kenapa benar dan kenapa pengecoh terdekat salah. Ikuti pedoman Indonesia terbaru (PNPK, PPK FKTP, konsensus perhimpunan). Bahasa Indonesia.`;

/* ---------- Google Drive ---------- */
export const petik = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
export const dalamFolder = () => akar() ? `'${petik(akar())}' in ancestors and ` : '';
export async function gdrive(alat, isi) {
  const m = await pakai('mcp'); if (!m) throw { code: 'tidak_ada' };
  const r = await m.callTool('Google Drive', alat, isi);
  let p = r.payload ?? r.content?.find(c => c.type === 'text')?.text;
  if (typeof p === 'string') try { p = JSON.parse(p); } catch { /* memang teks */ }
  return p || {};
}
