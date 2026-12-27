// Titik masuk: rute dari #alamat, menu, dan penyalur tombol.
import { $, $$, esc, ikon, kabar, AKSI, R, S, MANDIRI, simpan, topik, muatDasar, sambungAwan, runtun, skp, denyut, salin, adaVideo } from './inti.js';
import { hot } from './rumah.js';
import { halHari } from './hari.js';
import { halTopik, K, pulihkan } from './belajar.js';
import { halMain } from './latihan.js';
import { halOsce, halStation, keadaan, pulihkanStation } from './osce.js';
import { halDrive } from './drive.js';
import { halProgres } from './progres.js';
import { halKartu, halFlash, F, pulihkanFlash, muatKartu } from './kartu.js';
import { mulaiTonton, cekTonton } from './video.js';
import { halBattle, halLaga, halDuel, halTantang, terima } from './battle.js';
import { halUjian, halUji, halRapor } from './tryout.js';
import { halResep, halKertas, W, pulihkanResep } from './resep.js';
import { halObat } from './obat.js';
import { halAtlas } from './gambar.js';
import { halMasuk, halPintu, terimaPindahan, masukDariPindahan } from './masuk.js';
import { sudahBuka, bukaPintu } from './kunci.js';
import { halBioskop, tutupFilm } from './bioskop.js';
import { halBaca, tutupBaca } from './baca.js';
import { adaGoogle, sambut, mulaiSinkron, kabariSebab } from './google.js';

const RUTE = { hari: halHari, battle: halBattle, latihan: halBattle, laga: halLaga, duel: halDuel, tantang: halTantang, ujian: halUjian, uji: halUji, osce: halOsce, drive: halDrive, progres: halProgres, main: halMain, kartu: halKartu, flash: halFlash, resep: halResep, obat: halObat, atlas: halAtlas };
const PENUH = ['main', 'flash', 'laga', 'duel', 'tantang', 'uji']; // halaman tanpa menu bawah
let siap = false, lama = '', titipan = ''; // tautan tantangan atau pindahan yang dibuka sebelum masuk
function gambar() {
  let h = location.hash.slice(1) || 'hari'; const m = $('#main'), kirim = h.match(/^(lawan|pindah|kode)=(.+)$/);
  if (kirim) { titipan = h; history.replaceState(null, '', '#hari'); h = 'hari'; }
  const masuk = !S.profil.nama, t = h.match(/^t-(\w+)$/), o = h.match(/^o-(\w+)$/), rp = h.match(/^rapor-(\d+)$/), vd = h.match(/^([vb])-([\w-]+)$/), rs = h.match(/^r-(\w+)$/), fokus = masuk || !!t || !!rp || !!vd || !!rs || PENUH.includes(h), menu = fokus ? '' : o || h === 'osce' || h === 'resep' ? 'ujian' : h === 'latihan' ? 'battle' : h === 'obat' || h === 'atlas' ? 'hari' : h;
  tutupFilm(); tutupBaca(); document.body.classList.toggle('fokus', fokus || !!o); document.body.classList.toggle('di-meja', h === 'flash' && !masuk); document.body.classList.toggle('di-arena', (h === 'laga' || h === 'duel') && !masuk); document.body.classList.toggle('belum-masuk', masuk);
  if (masuk && titipan.startsWith('pindah=')) { const isi = titipan.slice(7); titipan = ''; return masukDariPindahan(isi).then(ok => { if (!ok) titipan = `ulang=${isi}`; gambar(); if (ok) kabar(`Halo, ${S.profil.nama}. Progresmu sudah pindah.`); }); }
  if (masuk) { lama = 'masuk'; return halMasuk(m, () => { gambar(); if (titipan) buka(); }, titipan.startsWith('lawan=')); }
  $$('#nav a').forEach(a => a.dataset.n === menu ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#skor').innerHTML = `<span title="Hari beruntun">${ikon('api')}${runtun()}</span><span title="SKP terkumpul">${skp()} SKP</span><button class="inisial" data-a="gantiNama" aria-label="${esc(S.profil.nama)}, ganti nama">${esc([...S.profil.nama][0].toUpperCase())}</button>`;
  if (lama !== h) for (const d of ['#lembar', '#lup']) if ($(d)?.open) $(d).close();
  t ? halTopik(m, t[1]) : o ? halStation(m, o[1]) : rs ? halKertas(m, rs[1]) : rp ? halRapor(m, rp[1]) : vd ? (vd[1] === 'v' ? halBioskop : halBaca)(m, vd[2]) : (RUTE[h] || halHari)(m);
  if (lama !== h) { $('#kabar').classList.remove('ada'); scrollTo(0, 0); if (lama) m.focus({ preventScroll: true }); } lama = h; if (titipan) buka();
}
const TAUTAN = { lawan: terima, kode: () => kabar('Web ini sudah terbuka di perangkat ini.'), pindah: terimaPindahan, ulang: terimaPindahan };
function buka() { const [, jenis, isi] = titipan.match(/^(\w+)=(.+)$/); titipan = ''; TAUTAN[jenis](isi); }
document.addEventListener('click', e => {
  const v = e.target.closest('a[data-v]'); if (v) return mulaiTonton(v.dataset.v);
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  e.preventDefault(); AKSI[b.dataset.a]?.(b.dataset, b); clearTimeout(simpanSesi.t); simpanSesi.t = setTimeout(simpanSesi, 500); setTimeout(cekTonton, 60);
});
$('#lembar').addEventListener('click', e => { if (e.target.id === 'lembar') e.target.close(); });
addEventListener('hashchange', () => { if (siap) gambar(); else if (/^#kode=/.test(location.hash)) mulai(); });
// Sesi soal dan station disimpan di perangkat, supaya tidak hilang saat HP menutup halaman di latar belakang
const SESI = 'bangsal-sesi', simpanSesi = () => { if (siap) try { localStorage.setItem(SESI, JSON.stringify({ t: Date.now(), K, O: keadaan(), F, W })); } catch { /* penuh atau diblokir */ } };
function sesiLama() {
  try { const s = JSON.parse(localStorage.getItem(SESI) || 'null'); if (!s || Date.now() - s.t > 432e5) return {}; return { K: s.K && !s.K.tamat && s.K.mode !== 'kilat' ? s.K : null, O: s.O && s.O.fase !== 'nilai' ? s.O : null, F: s.F && s.F.i < s.F.a.length ? s.F : null, W: s.W?.isi ? s.W : null }; } catch { return {}; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { denyut(); simpan('hari'); simpanSesi(); } else cekTonton(true); });
addEventListener('pagehide', simpanSesi);

const muatTopikSesi = k => Promise.all([...new Set([k.topik, ...(k.q || []).map(q => q.t)].filter(Boolean))].map(topik));
async function terkunci(d) { // web mandiri: materi baru dimuat setelah kode pribadinya cocok. Kode juga boleh datang dari tautan #kode=
  const t = location.hash.match(/^#kode=([\w-]+)$/)?.[1]; if (t) history.replaceState(null, '', '#hari'); let r;
  try { r = t && await bukaPintu(t) || await sudahBuka(); } catch { return false; } if (r === true) return false; // gagal memuat ditangani mulai()
  document.body.classList.add('fokus', 'belum-masuk'); halPintu($('#main'), r || (t ? 'salah' : ''), () => mulai(d)); return true;
}
async function mulai(d = {}) {
  if (MANDIRI && await terkunci(d)) return;
  document.body.classList.toggle('tanpa-video', !adaVideo()); // kode tanpa video: menu Video tidak ditampilkan
  try { await muatDasar(); siap = true; } catch {
    $('#main').innerHTML = `<div class="belajar"><h1>Materi gagal dibuka</h1><p>Periksa koneksi internet, lalu muat ulang halaman ini.</p></div>`; return;
  }
  const g = await sambut(t => { document.body.classList.add('fokus'); $('#main').innerHTML = `<div class="belajar"><div class="proses"><span class="putar"></span>${t}</div></div>`; }); if (g.ke) history.replaceState(null, '', g.ke);
  if (!d.K && !d.O && !d.F && !d.W) d = sesiLama(); if (d.O) pulihkanStation(d.O); if (d.W && R.resep.some(x => x.id === d.W.id)) pulihkanResep(d.W);
  if (d.K) { try { const t = await muatTopikSesi(d.K); if (t.every(Boolean)) pulihkan(d.K); } catch { /* materi sesi lama tidak termuat, mulai dari beranda */ } }
  if (d.F) { try { await muatKartu(d.F.a); pulihkanFlash(d.F); } catch { /* sama */ } }
  gambar(); if (g.galat) kabariSebab(g.galat); else if (g.kabar) kabar(g.kabar); if (!g.galat) cekTonton(true);
  const segar = rak => { const h = location.hash.slice(1) || 'hari'; if (document.body.classList.contains('belum-masuk') ? S.profil.nama : (['hari', 'progres', 'osce', 'kartu', 'battle', 'ujian', 'resep'].includes(h) || rak && $('#video-isi')) && !document.activeElement?.matches('input,select,textarea') && !$('#lembar').open) { const y = scrollY; gambar(); scrollTo(0, y); } }; adaGoogle ? mulaiSinkron(segar) : sambungAwan(segar);
}
// Saat versi baru terbit, sesi soal dan station yang sedang berjalan dikembalikan
hot?.snapshot?.(() => salin({ K, O: keadaan(), F, W }));
if (!window.__diam) hot?.ready ? hot.ready(mulai) : mulai(hot?.data ?? {}); // __diam = bingkai tersembunyi untuk memperbarui kunci Google
if (MANDIRI && 'serviceWorker' in navigator) { // bisa dibuka tanpa internet dan dipasang di layar utama
  navigator.storage?.persist?.().catch(() => {});
  navigator.serviceWorker.register('sw.js').then(r => { let cek = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - cek > 36e5) { cek = Date.now(); r.update().catch(() => {}); } }); }).catch(() => { /* tetap jalan daring */ });
  // Versi baru dipakai saat pengguna sedang di halaman menu, tidak pernah di tengah soal atau isian
  const muatUlang = () => { if (['', 'hari', 'battle', 'kartu', 'ujian', 'osce', 'drive', 'progres', 'resep', 'obat', 'atlas'].includes(location.hash.slice(1)) && !$('dialog[open]') && !document.activeElement?.matches('input,select,textarea')) { simpanSesi(); location.reload(); } else addEventListener('hashchange', muatUlang, { once: true }); };
  let ganti = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (ganti) muatUlang(); ganti = true; });
}
