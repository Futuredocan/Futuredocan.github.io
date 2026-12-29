// Tryout soal UKNPDPD: satu paket per periode ujian, dan halaman pembahasan yang baru bisa dibuka setelah tryoutnya dikumpulkan.
import { $, esc, fmt, ikon, AKSI, R, S, JENIS, soal, stase, terbuka, lembar, kabar, denyut, muatDaftarUkn, muatWajib } from './inti.js';
import { ke } from './belajar.js';
import { foto, kapsi } from './gambar.js';
import { tabUjian, mulaiUkn, sesiUji, buangSesi, riwayat, uraikan, perluMuat, muatHasil, acakTetap, judulUji, grafik, vonis, jam, menit, tanggal } from './tryout.js';

const BULAN = { '02': 'Februari', '05': 'Mei', '08': 'Agustus', 11: 'November' }, HURUF = 'ABCDE';
export const namaPaket = id => `${BULAN[id.slice(3)] || ''} 20${id.slice(1, 3)}`; // u2408 = Agustus 2024
const ASAL = { u: ['kasus utuh', 'Kasus dan pilihannya tercatat lengkap di rekap peserta.'], c: ['dari catatan peserta', 'Rekapnya berupa catatan singkat, jadi kalimat kasus dan sebagian pilihannya dilengkapi.'], k: ['dari kata kunci', 'Rekapnya hanya kata kunci per nomor, jadi kasus dan pilihannya disusun ulang dari situ.'] };
const skor = e => Math.round(e.b / e.n * 100), paket = id => R.uknDaftar.find(p => p.id === id);
const hasil = p => { const a = riwayat().filter(e => e.j === 'ukn' && e.st === p.id); return { akhir: a.at(-1), penuh: a.filter(e => !e.bg).at(-1), bg: p.b.map((_, i) => a.filter(e => e.bg === i + 1).at(-1)) }; };
const selesai = (p, h = hasil(p)) => p.b.map((_, i) => !!(h.penuh || h.bg[i])); // bagian mana saja yang sudah pernah dikerjakan
const isi = (p, bg) => { const awal = p.b.slice(0, bg - 1).reduce((n, x) => n + x, 0); return bg ? [awal, awal + p.b[bg - 1]] : [0, p.n]; };

/* ---------- Daftar paket ---------- */
const sobekan = p => `<span class="sobek" aria-hidden="true"><i>${BULAN[p.id.slice(3)].slice(0, 3)}</i><b>${p.id.slice(1, 3)}</b></span>`;
function baris(p) {
  const h = hasil(p), s = selesai(p, h), n = s.filter(Boolean).length;
  return `<li><button data-a="paketUkn" data-id="${p.id}" aria-label="${esc(p.j)}, ${p.n} soal, ${ASAL[p.s][0]}. ${h.akhir ? `Skor terakhir ${skor(h.akhir)}, ${n} dari ${s.length} bagian selesai` : 'Belum dikerjakan'}">${sobekan(p)}<span><b>${esc(p.j)}</b><small>${p.n} soal, ${ASAL[p.s][0]}</small><span class="ruas" aria-hidden="true">${s.map(x => `<i class="${x ? 'nyala' : ''}"></i>`).join('')}</span></span>${h.akhir ? `<b class="nilai-ukn ${vonis(h.akhir.b / h.akhir.n * 100)}">${skor(h.akhir)}</b>` : ikon('kanan')}</button></li>`;
}
export async function halUkn(main) {
  if (!R.uknDaftar) { main.innerHTML = '<div class="belajar"><div class="proses"><span class="putar"></span>Membuka daftar tryout</div></div>'; try { await muatDaftarUkn(); } catch { main.innerHTML = '<div class="belajar"><p class="info salah">Daftar tryout gagal dibuka. Periksa koneksi, lalu buka lagi.</p></div>'; return; } if (location.hash !== '#ukn') return; }
  const d = R.uknDaftar, U = sesiUji(), a = riwayat().filter(e => e.j === 'ukn'), n = d.reduce((x, p) => x + p.n, 0), berikut = d.find(p => selesai(p).includes(false));
  main.innerHTML = `<section class="hero"><div class="isi hero-uji"><div class="ajak">${tabUjian('ukn')}<h1>Tryout soal UKNPDPD</h1><p>${n.toLocaleString('id-ID')} soal yang pernah keluar di CBT, disusun dari rekap peserta ${d.length} periode. Kerjakan semuanya dulu, pembahasannya terbuka setelah kamu kumpulkan.</p>
      <div class="baris">${U ? '' : berikut ? `<button class="tb utama" data-a="paketUkn" data-id="${berikut.id}">Mulai ${esc(berikut.j)}</button>` : ''}</div></div>
      <div class="kalender-sobek" aria-hidden="true"><i>CBT</i><b>150</b><span>200 menit</span></div></div></section>
    <section class="pita"><div class="isi">${U ? `<div class="lanjutkan"><p><b>${esc(judulUji(U))}</b><br>Berhenti di nomor ${U.i + 1} dari ${U.id.length}, sisa ${jam(U.sisa)}</p><a class="tb kecilan tinta" href="#uji">Lanjutkan</a></div>` : ''}<div class="kepala2"><h2>Pilih periode ujian</h2><p class="kecil">${d.filter(p => !selesai(p).includes(false)).length} dari ${d.length} paket selesai</p></div><ul class="daftar-ukn">${d.map(baris).join('')}</ul></div></section>
    <section class="pita lapis"><div class="isi dua-kolom"><div><h2>Hasilmu</h2>${a.length ? `${grafik(a.slice(-12))}<ul class="nilai" style="margin-top:6px">${[...a].reverse().slice(0, 10).map(e => `<li><button class="baris-rapor" data-a="rapor" data-t="${e.t}"><span><b>${esc(judulUji(e))}</b><small>${tanggal(e.t, true)}, ${e.b} dari ${e.n} benar</small></span><b class="${vonis(e.b / e.n * 100)}">${skor(e)}</b></button></li>`).join('')}</ul>` : '<p style="margin-top:8px">Belum ada. Setelah satu paket dikumpulkan, skor, rapor, dan pembahasan tiap nomornya tersimpan di sini.</p>'}</div>
      <div class="asal-ukn"><h2>Dari mana soalnya?</h2><p>Panitia ujian tidak pernah menerbitkan soal. Paket ini disusun dari rekap ingatan peserta, jadi urutan dan kalimatnya tidak persis sama dengan lembar aslinya.</p><p>Februari dan Agustus 2024 memakai rekap Atria (dr. Juvenius Martin), yang lain rekap peserta. Kalimat soal dan pembahasannya ditulis ulang dengan bantuan AI, lalu jawabannya dicocokkan dengan materi di web ini. Kalau kunci di rekap berbeda, pembahasannya menyebutkan. Dosis untuk pasien tetap cek PPK.</p><dl>${Object.keys(ASAL).filter(k => d.some(p => p.s === k)).map(k => `<div><dt>${ASAL[k][0][0].toUpperCase() + ASAL[k][0].slice(1)}</dt><dd>${ASAL[k][1]}</dd></div>`).join('')}</dl></div></div></section>`;
}
function pilihPaket(id) {
  const p = paket(id), U = sesiUji(), h = hasil(p), s = e => e ? `. Skor terakhir ${skor(e)}` : '';
  if (U) return lembar('Masih ada tryout yang berjalan', `<p><b>${esc(judulUji(U))}</b> berhenti di nomor ${U.i + 1} dari ${U.id.length}. Selesaikan dulu, atau hapus supaya bisa memulai yang baru.</p><div class="baris"><a class="tb utama" href="#uji">Lanjutkan</a><button class="tb" data-a="buangUji" data-id="${id}">Hapus tryout itu</button></div>`);
  lembar(`UKNPDPD ${p.j}`, `<p>${ASAL[p.s][1]} Pembahasan terbuka setelah dikumpulkan. Boleh dijeda, waktunya ikut berhenti.</p><form id="ukn-form" class="pilihan-to"><label><input type="radio" name="bg" value="0" checked><span><b>Semua ${p.n} soal, ${menit(p.n)} menit</b><small>Seperti ujian aslinya${s(h.penuh)}</small></span></label>${p.b.map((n, i) => `<label><input type="radio" name="bg" value="${i + 1}"><span><b>Bagian ${i + 1}: ${n} soal, ${menit(n)} menit</b><small>Campuran semua stase${s(h.bg[i])}</small></span></label>`).join('')}<button class="tb utama">Mulai sekarang</button></form>${h.akhir ? `<div class="baris"><button class="tb" data-a="rapor" data-t="${h.akhir.t}">Rapor terakhir</button>${h.akhir.r ? `<a class="tb" href="#bahas-${h.akhir.t}">Pembahasan</a>` : ''}</div>` : ''}`);
  $('#ukn-form').onsubmit = e => { e.preventDefault(); e.submitter.disabled = true; const bg = +new FormData(e.target).get('bg'); mulaiUkn(id, bg, x => x.q.slice(...isi(p, bg)).map(q => `${q[7]}-${id}x${q[8]}`)).finally(() => { if (e.submitter.isConnected) e.submitter.disabled = false; }); };
}

/* ---------- Pembahasan: satu nomor per layar, seperti lembar ujiannya ---------- */
const B = { t: 0, i: 0, s: 'semua' }, SARING = { semua: ['Semua', () => true], salah: ['Salah', q => !q.ok], ragu: ['Ragu', q => q.ragu] };
const giliran = a => a.map((q, i) => SARING[B.s][1](q) ? i : -1).filter(i => i >= 0);
export async function halBahas(main, t) {
  const e = S.to[t]; if (!e?.r) return ke(e ? `rapor-${t}` : 'ukn'); if (B.t !== +t) Object.assign(B, { t: +t, i: 0, s: 'semua' });
  if (perluMuat(e)) { main.innerHTML = '<div class="uji"><div class="proses"><span class="putar"></span>Membuka pembahasan</div></div>'; try { await muatHasil(e); } catch { main.innerHTML = '<div class="uji"><p class="info salah">Pembahasannya gagal dibuka. Periksa koneksi, lalu buka lagi.</p></div>'; return; } if (location.hash !== `#bahas-${t}`) return; }
  const a = uraikan(e), i = B.i = Math.min(B.i, a.length - 1), q = a[i], s = soal(q.id), g = giliran(a), k = g.indexOf(i), tp = R.peta[q.t];
  const opsi = s ? acakTetap(s.o.length, q.id + (e.m || '')).map((n, j) => { const o = s.o.find(o => o.n === n), ku = q.pil === n; return `<div class="${o.ok ? 'ok' : ku ? 'no' : ''}"><i>${HURUF[j]}</i><span>${esc(o.s)}${o.ok || ku ? `<small>${o.ok ? ku ? 'Jawabanmu, benar' : 'Jawaban benar' : 'Jawabanmu'}</small>` : ''}</span></div>`; }).join('') : '';
  main.innerHTML = `<div class="uji lembar-bahas"><div class="uji-atas"><a class="bulat" href="#rapor-${t}" aria-label="Kembali ke rapor">${ikon('kiri')}</a><p><b>Pembahasan nomor ${i + 1}</b><small>${esc(judulUji(e))}, ${e.b} dari ${e.n} benar</small></p><span class="tanda-bahas ${q.ok ? 'ok' : 'no'}">${q.ok ? 'Benar' : q.pil == null ? 'Kosong' : 'Salah'}</span></div>
    <div class="deret-keping satu-baris" role="group" aria-label="Nomor yang ditampilkan">${Object.entries(SARING).map(([x, [nama, f]]) => { const n = a.filter(f).length; return `<button class="keping ${B.s === x ? 'aktif' : ''}" data-a="saringBahas" data-k="${x}" aria-pressed="${B.s === x}" ${n ? '' : 'disabled'}>${nama} (${n})</button>`; }).join('')}</div>
    ${s ? `<article class="kertas"><b class="nomor">${i + 1}</b><p class="soal" id="stem" tabindex="-1">${fmt(s.q)}</p>${s.gb ? foto(s.gb, 'polos') : ''}<div class="opsi terkunci">${opsi}</div></article>
    <section class="uraian"><h2>Pembahasan</h2><p>${fmt(s.e)}</p>${s.gb ? kapsi(s.gb, s.id) : ''}${s.ge ? foto(s.ge) : ''}<p class="kecil" id="bahas-info">${esc([tp && `${stase(tp.st).n}, ${JENIS[s.jn].toLowerCase()}`, `${q.dtk} detik`, q.ragu && 'kamu tandai ragu'].filter(Boolean).join(', '))}</p>
      <div class="baris" id="bahas-lanjut">${tp ? `<button class="tb kecilan" data-a="teori" data-id="${tp.id}">${terbuka(tp.id) ? '' : ikon('kunci')}Teori ${esc(tp.p)}</button>` : ''}</div></section>` : '<p class="info">Soal ini sudah diganti di versi baru, jadi pembahasannya tidak ditampilkan.</p>'}
    <div class="uji-bawah tiga"><button class="tb" data-a="pindahBahas" data-n="-1" aria-label="Nomor sebelumnya" ${k > 0 || k < 0 && g[0] < i ? '' : 'disabled'}>${ikon('kiri')}</button><button class="tb" data-a="daftarBahas">Daftar soal</button><button class="tb utama" data-a="pindahBahas" data-n="1" aria-label="Nomor berikutnya" ${g.at(-1) > i ? '' : 'disabled'}>${ikon('kanan')}</button></div></div>`;
  if (s?.w) ringkas(s.w, t, i);
}
async function ringkas(w, t, i) { // sambungan ke daftar wajib tahu, menyusul supaya pembahasannya tampil dulu
  try { await muatWajib(); } catch { return; } const e = R.wajib.e.find(x => x.id === w), k = $('#bahas-lanjut'); if (!e || !k || B.i !== i || location.hash !== `#bahas-${t}` || $('[data-a=wajib]', k)) return;
  k.insertAdjacentHTML('afterbegin', `<button class="tb kecilan tinta" data-a="wajib" data-id="${w}">Ringkasan ${esc(e.n)}</button>`); if (e.j) $('#bahas-info').append(`. Keluar ${e.j} kali di ${e.f.length} periode`);
}
const lihatBahas = i => { B.i = i; denyut(); halBahas($('#main'), String(B.t)); scrollTo(0, 0); $('#stem')?.focus({ preventScroll: true }); };
const geserBahas = n => { const g = giliran(uraikan(S.to[B.t])), x = n > 0 ? g.find(i => i > B.i) : g.filter(i => i < B.i).at(-1); if (x != null) lihatBahas(x); };
function daftarBahas() {
  const a = uraikan(S.to[B.t]); lembar('Daftar soal', `<p>${a.filter(q => q.ok).length} benar, ${a.filter(q => !q.ok && q.pil != null).length} salah, ${a.filter(q => q.pil == null).length} kosong.</p><div class="petak">${a.map((q, i) => `<button data-a="lompatBahas" data-i="${i}" class="${q.ok ? 'benar' : 'keliru'} ${i === B.i ? 'kini' : ''}" aria-label="Nomor ${i + 1}, ${q.ok ? 'benar' : q.pil == null ? 'kosong' : 'salah'}">${i + 1}</button>`).join('')}</div>`);
}
document.addEventListener('keydown', e => { if (/^#bahas-/.test(location.hash) && !$('dialog[open]') && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) geserBahas(e.key === 'ArrowRight' ? 1 : -1); });
Object.assign(AKSI, {
  paketUkn: d => pilihPaket(d.id), buangUji: d => { buangSesi(); $('#lembar').close(); halUkn($('#main')); kabar('Tryout yang lama sudah dihapus.'); pilihPaket(d.id); },
  pindahBahas: d => geserBahas(+d.n), lompatBahas: d => { $('#lembar').close(); lihatBahas(+d.i); }, daftarBahas,
  saringBahas: d => { B.s = d.k; const g = giliran(uraikan(S.to[B.t])); lihatBahas(g.includes(B.i) ? B.i : g.find(i => i > B.i) ?? g[0] ?? B.i); }
});
