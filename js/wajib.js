// Wajib tahu: semua penyakit di standar kompetensi, berapa kali keluar di ujian, dan apa yang harus bisa dilakukan untuk tiap penyakit.
import { $, esc, fmt, ikon, acak, AKSI, R, S, simpan, muatWajib, lembar, kabar, terbuka } from './inti.js';
import { mulai } from './belajar.js';
import { berbobot } from './tryout.js';

/* Kelas menurut standar 2026. Yang tidak tercantum di sana memakai level lama: 4 tuntas, 3 dirujuk setelah tata laksana awal, 1 dan 2 cukup dikenali */
const KELAS = { T: ['Tuntas', 'Kamu tangani sampai selesai di layanan primer.'], R: ['Awal, lalu rujuk', 'Kamu beri tata laksana awal, lalu rujuk.'], D: ['Kenali, lalu rujuk', 'Cukup mengenali dan tahu ke mana merujuknya.'], K: ['Konsep', 'Bukan penyakit, tetapi hampir selalu ditanyakan.'] };
const kelas = e => e.k !== '-' ? e.k : e.l === '4' ? 'T' : e.l[0] === '3' ? 'R' : 'D';
const paham = id => !!S.wajib[id]?.p, tandai = (id, p) => { S.wajib[id] = { t: Date.now(), p: p ? 1 : 0 }; simpan('wajib'); };
const satu = id => R.wajib.e.find(e => e.id === id), LEMBAR = 60;
const W = { q: '', k: '', s: '', b: false, n: LEMBAR, a: [] }; // cari, kelas, sistem, hanya yang belum paham, jumlah tampil, urutan yang sedang tampil

/* ---------- Potongan ---------- */
const jendela9 = f => `<span class="deret9" aria-hidden="true">${f.map(n => `<i class="${n ? 'nyala' : ''}"></i>`).join('')}</span>`;
const lencana = e => `<span class="lv ${paham(e.id) ? 'nyala' : ''}">${paham(e.id) ? ikon('cek') : e.k === 'K' ? `<small>${e.t[0]?.startsWith('fo') ? 'Etik' : 'IKM'}</small>` : e.l !== '-' ? esc(e.l) : e.k === '-' ? '–' : e.k}</span>`;
const dari = f => `${f.filter(Boolean).length} dari ${f.length} periode`;
const baris = (e, sistem) => `<li><button data-a="wajib" data-id="${e.id}" aria-label="${esc(e.n)}. ${KELAS[kelas(e)][0]}. ${e.j ? `Keluar ${e.j} kali di ${dari(e.f)}` : 'Belum keluar di rekap'}${paham(e.id) ? '. Sudah paham' : ''}">${lencana(e)}<span class="nama"><b>${esc(e.n)}</b><small>${KELAS[kelas(e)][0]}${sistem ? ` · ${esc(R.wajib.s[e.s])}` : ''}</small></span><span class="kali">${e.j ? `<b>${e.j}×</b>` : ''}${jendela9(e.f)}</span></button></li>`;
export const seringTopik = t => t?.f ? `<p class="sering"><b>Keluar ${t.f[0]} kali</b>${jendela9(Array.from({ length: 9 }, (_, i) => t.f[1] >> i & 1))}<span>di 9 periode ujian yang terekam</span></p>` : '';
export async function isiTopik(id, tempat) { // daftar penyakit di halaman topik, menyusul setelah teorinya tampil
  try { await muatWajib(); } catch { return; } const a = R.wajib.e.filter(e => e.t.includes(id)).sort((x, y) => y.j - x.j); if (!tempat.isConnected || !a.length) return; W.a = a.map(e => e.id);
  tempat.innerHTML = `<h2>Yang wajib dari topik ini</h2><p class="kecil">Angka di kotak adalah level kompetensinya. Tekan untuk ringkasan apa yang harus kamu kenali dan lakukan.</p><ul class="wajib">${a.map(e => baris(e)).join('')}</ul>`;
}

/* ---------- Halaman ---------- */
const rapi = s => ` ${s.toLowerCase().replace(/\*/g, '').replace(/[^a-z0-9]+/g, ' ')} `;
function saring() {
  const q = rapi(W.q).trim().split(' ').filter(Boolean), kena = (e, s) => q.every(k => s.includes(k.length < 4 ? ` ${k}` : k)), nilai = e => !q.length ? 0 : kena(e, e._n ||= rapi(`${e.n} ${e.id}`)) ? 0 : kena(e, e._s ||= rapi(`${e.n} ${e.a} ${e.b} ${e.c}`)) ? 1 : 2;
  return R.wajib.e.map(e => [e, nilai(e)]).filter(([e, v]) => v < 2 && (!W.k || kelas(e) === W.k) && (W.s === '' || e.s === +W.s) && (!W.b || !paham(e.id))).sort((x, y) => x[1] - y[1] || y[0].j - x[0].j || x[0].n.localeCompare(y[0].n)).map(x => x[0]);
}
const sistem = () => R.wajib._s ||= R.wajib.s.map((s, i) => [i, s, R.wajib.e.reduce((n, e) => n + (e.s === i ? e.j : 0), 0)]).sort((a, b) => b[2] - a[2]); // sistem yang paling banyak ditanyakan lebih dulu
const keping = (aksi, k, nama, on) => `<button class="keping ${on ? 'aktif' : ''}" data-a="${aksi}" data-k="${k}" aria-pressed="${on}">${nama}</button>`;
function rak() {
  const a = saring(), semua = R.wajib.e, n = semua.filter(e => paham(e.id)).length; W.a = a.map(e => e.id);
  $('#wajib-isi').innerHTML = `<div class="kepala2"><h2>${W.q.trim() ? `Hasil "${esc(W.q.trim())}"` : W.s !== '' ? esc(R.wajib.s[W.s]) : 'Paling sering keluar'}</h2><p class="kecil">${n} dari ${semua.length} sudah paham</p></div><div class="maju" role="progressbar" aria-label="Sudah paham" aria-valuemin="0" aria-valuemax="${semua.length}" aria-valuenow="${n}"><i style="width:${n / semua.length * 100}%"></i></div>
    <div class="deret-keping satu-baris" role="group" aria-label="Sistem">${keping('sistemWajib', '', 'Semua sistem', W.s === '')}${sistem().map(([i, s, n]) => keping('sistemWajib', i, `${esc(s)} ${n}×`, W.s === String(i))).join('')}</div>
    <div class="uji-wajib"><button class="tb kecilan tinta" data-a="kuisWajib" data-j="tebak">Tebak penyakit</button><button class="tb kecilan" data-a="kuisWajib" data-j="kelas">Tuntas atau rujuk?</button>${a.length < semua.length && a.length ? `<p class="kecil">${a.length} cocok</p>` : ''}</div>
    ${a.length ? `<ul class="wajib">${a.slice(0, W.n).map(e => baris(e, W.s === '')).join('')}</ul>${a.length > W.n ? `<button class="tb" data-a="lagiWajib" style="margin-top:18px">Tampilkan ${Math.min(LEMBAR, a.length - W.n)} lagi</button>` : ''}` : `<p style="margin-top:16px">${W.b && !W.q ? 'Semua di bagian ini sudah kamu pahami.' : 'Tidak ketemu. Coba kata lain, misalnya nama gejala atau obatnya.'}</p>`}`;
  $('#wajib-isi .satu-baris .aktif')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
const saringKelas = () => { const n = k => R.wajib.e.filter(e => kelas(e) === k).length; $('#wajib-kelas').innerHTML = keping('kelasWajib', '', 'Semua', !W.k) + keping('belumWajib', '', 'Belum paham', W.b) + Object.keys(KELAS).map(k => keping('kelasWajib', k, `${KELAS[k][0]} ${n(k)}`, W.k === k)).join(''); };
const geserTetap = () => { const x = $('#wajib-kelas').scrollLeft; saringKelas(); $('#wajib-kelas').scrollLeft = x; };
export async function halWajib(main) {
  if (!R.wajib) { main.innerHTML = '<div class="belajar"><div class="proses"><span class="putar"></span>Membuka daftar wajib tahu</div></div>'; try { await muatWajib(); } catch { main.innerHTML = '<div class="belajar"><p class="info salah">Daftarnya gagal dibuka. Periksa koneksi, lalu buka lagi.</p></div>'; return; } if (location.hash !== '#wajib') return; }
  const w = R.wajib; W.n = LEMBAR;
  main.innerHTML = `<section class="hero"><div class="isi" style="padding-block:14px 26px;grid-template-columns:minmax(0,1fr)"><div class="ajak" style="padding:0"><h1>Wajib tahu</h1><p>Semua ${w.r} penyakit di standar 2026, ditambah level 1 sampai 4 dari standar lama. Jendela kecil yang menyala berarti keluar di periode ujian itu.</p>
    <div class="cari"><input id="cari-wajib" type="search" value="${esc(W.q)}" placeholder="Penyakit, gejala, atau obat" aria-label="Cari penyakit" autocomplete="off" autocapitalize="off" spellcheck="false"></div><div class="deret-keping satu-baris" id="wajib-kelas" role="group" aria-label="Kelas kompetensi" style="margin-top:0"></div></div></div></section>
    <section class="pita"><div class="isi"><div id="wajib-isi"></div><details class="asal-angka"><summary>Dari mana angkanya?</summary><p>Panitia ujian tidak pernah menerbitkan daftar soal. Angka ini dihitung dari rekap ingatan peserta CBT untuk ${w.p.length} periode, ${w.p[0]} sampai ${w.p.at(-1)}, sekitar ${w.n.toLocaleString('id-ID')} soal yang masih terbaca. Rekapnya tidak lengkap, jadi pakai untuk memilih mana yang didahulukan, bukan untuk menebak soal. Keterangan OSCE berasal dari daftar station yang diingat peserta sejak 2016.</p><p>Tuntas dan rujuk mengikuti Keputusan Ketua KKI HK.01.02/KKI/2183/2026 (16 Juli 2026). Angka level 1 sampai 4 berasal dari SNPPDI 2019, kecuali THT dari SKDI 2012. Ringkasannya disusun dengan bantuan AI, jadi cocokkan dosis dengan PPK terbaru.</p></details></div></section>`;
  $('#cari-wajib').oninput = e => { W.q = e.target.value; W.n = LEMBAR; rak(); }; saringKelas(); rak();
}

/* ---------- Rincian satu penyakit ---------- */
const BLN = { Februari: 'Feb', Mei: 'Mei', Agustus: 'Agu', November: 'Nov' };
function buka(id) {
  const e = satu(id); if (!e) return; const k = kelas(e), i = W.a.indexOf(id), lanjut = W.a[i + 1], bagian = (j, v) => v ? `<div><dt>${j}</dt><dd>${fmt(v)}</dd></div>` : '', [A, B, C] = e.k === 'K' ? ['Intinya', 'Penerapannya', 'Ingat'] : ['Kenali', 'Lakukan', 'Rujuk'];
  lembar(e.n, `<p class="tajuk-wajib">${lencana(e)}<span><b>${KELAS[k][0]}</b><small>${KELAS[k][1]}</small></span></p>
    <dl class="isi-obat">${bagian(A, e.a)}${bagian(B, e.b)}${bagian(C, e.c)}
      <div><dt>Keluar di CBT</dt><dd>${e.j ? `<b>${e.j} kali</b>, di ${dari(e.f)}` : `Belum keluar di ${e.f.length} periode yang terekam`}<ol class="periode">${e.f.map((n, i) => { const [b, th] = R.wajib.p[i].split(' '); return `<li class="${n ? 'nyala' : ''}" aria-label="${R.wajib.p[i]}: ${n} soal"><i>${n || ''}</i><span>${BLN[b]}<br>${th.slice(2)}</span></li>`; }).join('')}</ol></dd></div>
      ${e.o ? `<div><dt>OSCE</dt><dd>${e.o > 1 ? 'Sering jadi station' : 'Pernah jadi station'}</dd></div>` : ''}
      ${e.k === 'K' ? '' : `<div><dt>Standar</dt><dd>${e.k === '-' ? 'Tidak tertulis di standar 2026' : `Standar 2026: ${KELAS[e.k][0].toLowerCase()}`}${e.l === '-' ? '' : `. Level lama: ${esc(e.l)}`}</dd></div>`}</dl>
    <div class="baris"><button class="tb ${paham(id) ? '' : 'utama'}" data-a="pahamWajib" data-id="${id}">${paham(id) ? 'Tandai belum paham' : 'Sudah paham'}</button>${lanjut ? `<button class="tb tinta" data-a="wajib" data-id="${lanjut}">Berikutnya</button>` : ''}</div>
    ${e.t.length ? `<div class="baris">${e.t.filter(t => R.peta[t]).map(t => `<button class="tb kecilan" data-a="teori" data-id="${t}">${terbuka(t) ? '' : ikon('kunci')}Teori ${esc(R.peta[t].p)}</button>`).join('')}</div>` : ''}`).scrollTop = 0;
  const d = $('#lembar'); d.scrollTop = 0; d.onclose = () => { d.onclose = null; segarkan(); };
}
const segarkan = () => { if (location.hash === '#wajib' && $('#wajib-isi')) { const y = scrollY; rak(); scrollTo(0, y); } else document.querySelectorAll('.wajib [data-a=wajib]').forEach(b => { const e = satu(b.dataset.id); $('.lv', b).outerHTML = lencana(e); }); };

/* ---------- Kuis: diutamakan yang belum paham dan yang sering keluar ---------- */
const pilih = (a, n) => berbobot(a, e => (e.j * 2 + 1) * (paham(e.id) ? .25 : 1)).reverse().slice(0, n);
function pengecoh(e) { // sesistem, dan tidak ada yang sama-sama bisa benar
  const a = acak(R.wajib.e.filter(x => x.id !== e.id && x.s === e.s && x.k !== 'K' && !x.w.some(g => e.w.includes(g)))), dekat = x => x.t.some(t => e.t.includes(t)) ? 0 : 1; const b = a.sort((x, y) => dekat(x) - dekat(y)); return [...b.slice(0, 2), ...acak(b.slice(2)).slice(0, 2)];
}
async function kuis(j) {
  try { await muatWajib(); } catch { return kabar('Daftarnya gagal dibuka. Periksa koneksi, lalu coba lagi.'); }
  const layak = e => j === 'tebak' ? e.q : e.k === 'T' || e.k === 'R', tampil = location.hash === '#wajib' ? saring().filter(layak) : [], cukup = tampil.length >= 5, a = cukup ? tampil : R.wajib.e.filter(layak);
  if (!cukup && (W.q || W.k || W.s !== '' || W.b)) kabar('Pilihanmu terlalu sedikit untuk kuis, jadi soalnya dari semua sistem.');
  const q = j === 'tebak' ? pilih(a, 10).map(e => ({ id: null, w: e.id, q: `${e.a.replace(/\*/g, '')} Apa ini?`, o: acak([{ s: e.n, ok: true }, ...pengecoh(e).map(x => ({ s: x.n, ok: false }))]), e: `${e.b} ${e.c ? `*Rujuk:* ${e.c}` : ''}` }))
    : acak([...pilih(a.filter(e => e.k === 'T'), 5), ...pilih(a.filter(e => e.k === 'R'), 5)]).map(e => ({ id: null, w: e.id, q: `*${e.n}.* Kamu dokter di puskesmas. Menurut standar 2026, sampai mana kamu menanganinya?`, o: ['T', 'R'].map(k => ({ s: k === 'T' ? 'Sampai tuntas' : 'Tata laksana awal, lalu rujuk', ok: e.k === k })), e: `${e.b} ${e.c ? `*Rujuk:* ${e.c}` : ''}` }));
  mulai({ mode: 'wajib', j, judul: j === 'tebak' ? 'Tebak penyakit' : 'Tuntas atau rujuk?', q });
}
Object.assign(AKSI, {
  wajib: async d => { try { await muatWajib(); } catch { return kabar('Ringkasannya gagal dibuka. Periksa koneksi, lalu coba lagi.'); } buka(d.id); },
  pahamWajib: d => { const p = !paham(d.id), i = W.a.indexOf(d.id), l = W.a[i + 1]; tandai(d.id, p); p && l ? buka(l) : buka(d.id); if (p) kabar(`${satu(d.id).n} masuk daftar paham.`); },
  sistemWajib: d => { W.s = d.k; W.n = LEMBAR; rak(); }, kelasWajib: d => { W.k = d.k; W.n = LEMBAR; geserTetap(); rak(); }, belumWajib: () => { W.b = !W.b; W.n = LEMBAR; geserTetap(); rak(); }, lagiWajib: () => { W.n += LEMBAR; rak(); },
  kuisWajib: d => kuis(d.j), nilaiWajib: (id, ok, j) => { if (!ok || j === 'tebak') tandai(id, ok); } // benar menebak dari petunjuknya berarti paham, salah berarti dipelajari lagi
});
