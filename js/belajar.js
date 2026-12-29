// Halaman topik (kartu teori) dan mesin soal: cek dasar, kegiatan, kasus, ulangan, simulasi, dan permainan.
import { $, $$, esc, fmt, ikon, acak, AKSI, R, S, simpan, topik, soal, soalTopik, muatStase, muatTo, muatUkn, paketUkn, topikStase, lulus, terbuka, lantaiBuka, LANTAI, stase, salahJatuhTempo, catat, denyut, tambahSkp, lembar, kabar, tanyaJson, keSoal, FORMAT_SOAL, pesanAi, persenStase, adaAi, MANDIRI, dokter } from './inti.js';
import { bukaTutor, konteksTopik, konteksSoal } from './tutor.js';
import { jumlahKartu } from './kartu.js';
import { videoTopik, videoLantai } from './video.js';
import { resepTopik } from './resep.js';
import { daftarObat } from './obat.js';
import { foto, kapsi, gambarKartu, kartuGambar, gambarTopik } from './gambar.js';
import { seringTopik, isiTopik } from './wajib.js';

export const ke = h => { if (location.hash.slice(1) === h) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; };
export let K = null; // sesi soal yang sedang berjalan
export const pulihkan = k => { K = k; };
const NBL = 66;

/* ---------- Topik ---------- */
export async function mulaiTopik(id, cara) {
  const t = await topik(id).catch(() => null); if (!t) return kabar('Materi gagal dimuat. Coba lagi.');
  if (cara === 'teori') return ke(`t-${id}`);
  if (!terbuka(id)) return ke(`t-${id}`);
  if (cara === 'soal') return mulaiSoal(t);
  const c = S.topik[id] || {};
  lembar(t.j, `<p class="inti">${esc(t.inti)}</p>${c.l ? `<p>Sudah lulus${c.s ? `, ${Math.round(c.b / c.s * 100)}% jawabanmu benar` : ''}. Boleh diulang kapan saja.</p>` : `<p class="kecil">Sekitar ${t.m || 9} menit. Jendela menyala setelah 2 soal dasar benar dan minimal 2 dari 3 kasus benar.</p>`}
    <div class="baris"><button class="tb utama" data-a="teori" data-id="${id}">${c.k > 1 && !c.l ? 'Lanjut teori' : 'Teori dulu'}</button><button class="tb tinta" data-a="mcq" data-id="${id}">Langsung MCQ</button></div>`);
}
export async function halTopik(main, id) {
  const t = await topik(id).catch(() => null); if (!t) { ke('hari'); return; }
  if (!terbuka(id)) {
    const k = topikStase(t.st).filter(x => x.lt < t.lt && !lulus(x.id));
    main.innerHTML = `<div class="belajar"><div class="bar"><a class="bulat" href="#hari" aria-label="Kembali">${ikon('kiri')}</a><h1>Lantai ${t.lt} masih terkunci</h1></div><p class="inti">${esc(t.j)} butuh dasar yang belum kamu luluskan.</p><ul class="daftar">${k.map(x => `<li><b>${esc(x.j)}</b><div class="baris"><button class="tb kecilan tinta" data-a="teori" data-id="${x.id}">Teori</button><button class="tb kecilan" data-a="mcq" data-id="${x.id}">MCQ</button></div></li>`).join('')}</ul></div>`; return;
  }
  const c = S.topik[id] ||= { t: Date.now() }, jml = t.k.length + t.k.filter((_, i) => kartuGambar(id, i, '')).length + 2, rs = resepTopik(id), rsKini = rs.find(x => !S.resep[x.id]?.s) || rs[0], vid = videoTopik(id).length + (t.lt < 4 ? videoLantai(t.st, t.lt).length : 0), gbr = gambarTopik(id);
  main.innerHTML = `<article class="belajar"><div class="bar"><a class="bulat" href="#hari" aria-label="Kembali ke gedung">${ikon('kiri')}</a><h1>${esc(t.j)}</h1></div>
    <ol class="langkah"><li class="ini">Teori</li><li>Cek dasar</li><li>Kasus</li></ol><p class="inti">${esc(t.inti)}</p>${seringTopik(R.peta[id])}
    <div class="deret" id="deret" tabindex="0" role="group" aria-label="Kartu teori">${t.k.map((k, i) => `<section class="kartu"><h2>${esc(k[0])}</h2><ul>${k[1].map(b => `<li>${fmt(b)}</li>`).join('')}</ul></section>${kartuGambar(id, i, k[0])}`).join('')}
      <section class="kartu ingat"><h2>Cara ingat</h2><p>${esc(t.ingat)}</p></section><section class="kartu jebak"><h2>Jebakan ujian</h2><ul>${t.jebak.map(b => `<li>${fmt(b)}</li>`).join('')}</ul></section></div>
    <div class="geser"><button class="bulat" data-a="kartu" data-n="-1" aria-label="Kartu sebelumnya">${ikon('kiri')}</button><span id="ke">1 dari ${jml}</span><button class="bulat" data-a="kartu" data-n="1" aria-label="Kartu berikutnya">${ikon('kanan')}</button></div>
    <div class="baris"><button class="tb utama" style="flex:1 1 200px" data-a="mcq" data-id="${id}">Cek dasar, 2 soal</button>${adaAi ? `<button class="tb" style="flex:1 1 160px" data-a="tutorTopik" data-id="${id}">${ikon('chat')}Tanya tutor</button>` : ''}</div>
    <div class="kembar"><button data-a="dek" data-id="${id}">${ikon('kartu')}<b>Flashcard</b><small>${jumlahKartu(t)} kartu</small></button>${gbr.length ? `<button data-a="lihatGambar" data-id="${gbr[0]}" data-d="${gbr.join(' ')}">${ikon('foto')}<b>Gambar</b><small>${gbr.length} gambar asli</small></button>` : ''}${vid ? `<button data-a="videoTopik" data-id="${id}">${ikon('tonton')}<b>Video</b><small>${vid} dari Drive</small></button>` : ''}${rs.length ? `<button data-a="tulisResep" data-id="${rsKini.id}">${ikon('resep')}<b>Tulis resep</b><small>${esc(rs.length > 1 ? `${rs.length} kasus` : rsKini.j)}</small></button>` : ''}</div>
    ${t.o?.length ? `<section><h2 style="font-size:22px">Obat di topik ini</h2>${daftarObat(t.o)}</section>` : ''}<section id="wajib-topik"></section>
    <div class="sumber"><span>Acuan: ${esc(t.ref || 'disusun AI, cek ulang dengan PPK')}</span>${MANDIRI ? '' : `<button class="teks-tb" data-a="cariDrive" data-q="${esc((t.cari || [t.j])[0])}">Cari topik ini di Drive</button>`}</div></article>`;
  if (R.peta[id].f) isiTopik(id, $('#wajib-topik'));
  const d = $('#deret'), hitung = () => {
    if (!d.isConnected) return; // halaman sudah berganti
    const n = Math.min(jml - 1, Math.round(d.scrollLeft / ((d.scrollWidth - d.clientWidth) / (jml - 1) || 1)));
    $('#ke').textContent = `${n + 1} dari ${jml}`; if (n + 1 > (c.k || 0)) { c.k = n + 1; c.t = Date.now(); denyut(); simpan('topik', 'hari'); } d.dataset.n = n;
  };
  d.onscroll = () => { clearTimeout(d.j); d.j = setTimeout(hitung, 90); }; d.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); geser(e.key === 'ArrowRight' ? 1 : -1); } };
  denyut(); if (c.k > 1 && c.k < jml && !c.l) requestAnimationFrame(() => d.children[c.k - 1]?.scrollIntoView({ block: 'nearest', inline: 'center' })); else hitung();
}
const geser = n => { const d = $('#deret'), i = Math.max(0, Math.min(d.children.length - 1, (+d.dataset.n || 0) + n)); d.dataset.n = i; d.children[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); };

/* ---------- Memulai sesi ---------- */
export function mulai(k) { K = { i: 0, benar: 0, pilih: null, salah: 0, jw: [], q: [], ...k }; denyut(); $('#lembar').open && $('#lembar').close(); ke('main'); }
function mulaiSoal(t) { mulai({ mode: 'topik', fase: 'dasar', topik: t.id, judul: t.j, q: soalTopik(t.id, 'd'), catatSalah: [] }); }
const kegiatan = t => { const x = t.x || {}, a = []; if (x.pasang) a.push({ jenis: 'pasang', q: x.pasang[0], p: x.pasang[1] }); if (x.urut) a.push({ jenis: 'urut', q: x.urut[0], u: x.urut[1] }); return [...bergambar(t.id), ...(a.length ? [siapkan(acak(a)[0])] : [])]; };
function bergambar(id) { // dua soal bergambar tiap sesi, bergiliran supaya semuanya kebagian
  const a = soalTopik(id, 'g'); if (a.length < 3) return a; const c = S.topik[id] ||= {}, n = c.g || 0; c.g = (n + 2) % a.length; return [a[n % a.length], a[(n + 1) % a.length]];
}
export function siapkan(b) { // bentuk acak untuk butir permainan
  if (b.jenis === 'pasang') return { ...b, kiri: acak(b.p.map((_, i) => i)), kanan: acak(b.p.map((_, i) => i)), jadi: [], keliru: 0 };
  if (b.jenis === 'urut') return { ...b, acakan: acak(b.u.map((_, i) => i)), langkah: 0, keliru: 0 };
  return b;
}
export async function mulaiUlang() {
  const id = salahJatuhTempo().slice(0, 15); if (!id.length) return kabar('Tidak ada soal yang jatuh tempo hari ini.');
  try { await Promise.all([...new Set(id.map(x => R.peta[x.split('-')[0]].st))].map(muatStase).concat(id.some(x => x.includes('-t')) ? muatTo() : [], paketUkn(id).map(muatUkn))); } catch { return kabar('Soal gagal dimuat. Coba lagi.'); }
  const q = acak(id.map(soal).filter(Boolean)); if (!q.length) return kabar('Soal gagal dimuat. Coba lagi.');
  mulai({ mode: 'ulang', judul: 'Ulang soal yang pernah salah', q });
}

/* ---------- Tampilan butir ---------- */
const HURUF = 'ABCDE';
const terjawab = () => K.jw.filter(x => x != null).length;
let detak = 0;
export function halKuis(main) {
  clearInterval(detak); if (!K) return ke('hari');
  if (K.batas && !K.tamat) detak = setInterval(() => {
    const s = Math.max(0, Math.ceil((K.batas - Date.now()) / 1000)), w = $('#waktu'); if (!w) return clearInterval(detak);
    w.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; w.classList.toggle('habis', s < 60); if (!s) { clearInterval(detak); tutupUjian(); }
  }, 500);
  if (K.tamat) return hasil(main);
  if (K.antara) return antara(main);
  const b = K.q[K.i], ujian = K.mode === 'sim', langkah = K.mode === 'topik' && ['dasar', 'kegiatan', 'kasus'].indexOf(K.fase);
  const isi = { pasang: tampilPasang, urut: tampilUrut, dx: tampilDx }[b.jenis] || tampilMcq;
  main.innerHTML = `<div class="kuis"><div class="bar"><button class="bulat" data-a="keluarKuis" aria-label="Keluar">${ikon('silang')}</button><h1 style="font-size:19px">${esc(K.judul)}</h1>${K.batas ? '<span class="waktu" id="waktu">0:00</span>' : ''}</div>
    ${langkah !== false ? `<ol class="langkah"><li class="lewat">Teori</li><li class="${langkah === 2 ? 'lewat' : 'ini'}">Cek dasar</li><li class="${langkah === 2 ? 'ini' : ''}">Kasus</li></ol>` : ''}
    <div class="maju" role="progressbar" aria-label="Kemajuan" aria-valuemin="0" aria-valuemax="${K.q.length}" aria-valuenow="${K.i}"><i style="width:${(K.i + (K.pilih != null ? 1 : 0)) / K.q.length * 100}%"></i></div>
    <p class="kecil">${ujian ? `Nomor ${K.i + 1} dari ${K.q.length}` : `${K.i + 1} dari ${K.q.length}${b.t && R.peta[b.t] && K.mode !== 'topik' ? `, ${esc(R.peta[b.t].p)}` : ''}${b.ai ? '. Disusun AI, cek ulang bila ragu' : ''}`}</p>${isi(b, ujian)}</div>`;
}
function tampilMcq(b, ujian) {
  const terpilih = ujian ? K.jw[K.i] : K.pilih, buka = !ujian && K.pilih != null;
  return `${b.svg || ''}<p class="soal" id="stem" tabindex="-1">${fmt(b.q)}</p>${b.gb ? foto(b.gb, buka ? 'polos' : 'tanya') : ''}<div class="opsi" role="group" aria-labelledby="stem">${b.o.map((o, i) => `<button data-a="jawab" data-i="${i}" ${buka ? 'disabled' : ''} class="${buka ? (o.ok ? 'ok' : i === terpilih ? 'no' : '') : i === terpilih ? 'pilih' : ''}" ${ujian ? `aria-pressed="${i === terpilih}"` : ''}><i>${buka && o.ok ? ikon('cek') : buka && i === terpilih ? ikon('silang') : HURUF[i]}</i><span>${esc(o.s)}</span></button>`).join('')}</div>
    ${buka ? bahas(b, b.o[terpilih].ok) : ''}${ujian ? `<div class="baris"><button class="tb" data-a="pindah" data-n="-1" ${K.i ? '' : 'disabled'}>Sebelumnya</button>${K.i < K.q.length - 1 ? '<button class="tb utama" data-a="pindah" data-n="1">Berikutnya</button>' : ''}<button class="tb tinta" data-a="kumpul">Kumpulkan (${terjawab()}/${K.q.length})</button></div>` : ''}`;
}
function bahas(b, ok) {
  const t = b.t && R.topik[b.t], kartu = !ok && t && b.k != null ? t.k[b.k] : null;
  return `<section class="bahas ${ok ? 'ok' : 'no'}" id="bahas" tabindex="-1"><h2>${ok ? acakBenar() : 'Belum tepat'}</h2><p>${fmt(b.e)}</p>${b.gb && !b.tebak ? kapsi(b.gb, b.id) : ''}${b.ge ? foto(b.ge) : ''}${b.aksi ? `<p><b>Tindakan:</b> ${esc(b.aksi)}</p>` : ''}${kartu ? `<details open><summary>Baca lagi: ${esc(kartu[0])}</summary><ul>${kartu[1].map(x => `<li>${fmt(x)}</li>`).join('')}</ul>${gambarKartu(b.t, b.k, [b.gb, b.ge])}</details><p class="kecil">Soal ini akan muncul lagi sebelum kamu boleh lanjut ke kasus.</p>` : ''}
    <div class="baris"><button class="tb utama" data-a="lanjut">Lanjut</button>${b.o && adaAi ? `<button class="tb" data-a="tutorSoal">${ikon('chat')}Tanya tutor</button>` : ''}</div></section>`;
}
const acakBenar = () => ['Benar', 'Tepat', 'Betul, lanjutkan', 'Kena'][Math.random() * 4 | 0];
function tampilPasang(b) {
  const beres = b.jadi.length === b.p.length, sel = (sisi, i) => `<button data-a="cocok" data-s="${sisi}" data-i="${i}" ${b.jadi.includes(i) ? 'disabled' : ''} aria-pressed="${b.pil?.s === sisi && b.pil.i === i}">${esc(b.p[i][sisi])}</button>`;
  return `<p class="soal"><b>Pasangkan: ${esc(b.q)}</b><br>Tekan satu di kiri, lalu pasangannya di kanan.</p><div class="pasang"><div>${b.kiri.map(i => sel(0, i)).join('')}</div><div>${b.kanan.map(i => sel(1, i)).join('')}</div></div>${beres ? tutupButir(b, b.keliru < 2, b.keliru ? `Selesai dengan ${b.keliru} kali keliru.` : 'Semua cocok tanpa salah.') : ''}`;
}
function tampilUrut(b) {
  const beres = b.langkah === b.u.length;
  return `<p class="soal"><b>Urutkan: ${esc(b.q)}</b><br>${beres ? 'Urutan lengkapnya:' : `Tekan langkah ke-${b.langkah + 1}.`}</p><div class="urut">${b.u.slice(0, b.langkah).map((s, i) => `<button disabled>${i + 1}. ${esc(s)}</button>`).join('')}${b.acakan.filter(i => i >= b.langkah).map(i => `<button data-a="susun" data-i="${i}">${esc(b.u[i])}</button>`).join('')}</div>${beres ? tutupButir(b, b.keliru < 2, b.keliru ? `Selesai dengan ${b.keliru} kali keliru.` : 'Urutannya tepat dari awal.') : ''}`;
}
function tampilDx(b) {
  const buka = K.pilih != null, n = buka ? b.c.length : b.lihat;
  return `<p class="soal"><b>Apa diagnosisnya?</b></p><ol class="petunjuk">${b.c.map((c, i) => i < n ? `<li>${esc(c)}</li>` : `<li class="sembunyi">Petunjuk ${i + 1}</li>`).join('')}</ol>${!buka && n < b.c.length ? `<button class="tb" data-a="petunjuk">Buka petunjuk ke-${n + 1} (nilai jadi ${b.c.length - n})</button>` : ''}
    <div class="opsi">${b.o.map((o, i) => `<button data-a="jawab" data-i="${i}" ${buka ? 'disabled' : ''} class="${buka ? (o.ok ? 'ok' : i === K.pilih ? 'no' : '') : ''}"><i>${buka && o.ok ? ikon('cek') : HURUF[i]}</i><span>${esc(o.s)}</span></button>`).join('')}</div>${buka ? tutupButir(b, b.o[K.pilih].ok, b.o[K.pilih].ok ? `Kena di petunjuk ke-${b.lihat}. Dapat ${b.c.length + 1 - b.lihat} poin.` : `Jawabannya ${b.o.find(o => o.ok).s}.`) : ''}`;
}
const tutupButir = (b, ok, teks) => `<section class="bahas ${ok ? 'ok' : 'no'}" id="bahas" tabindex="-1"><h2>${ok ? acakBenar() : 'Nyaris'}</h2><p>${esc(teks)}</p><div class="baris"><button class="tb utama" data-a="lanjut">Lanjut</button>${b.t ? `<button class="tb" data-a="teori" data-id="${b.t}">Buka teorinya</button>` : ''}</div></section>`;
const gambar = () => { halKuis($('#main')); const b = $('#bahas'); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };

/* ---------- Alur topik ---------- */
function antara(main) {
  const t = R.topik[K.topik];
  main.innerHTML = `<div class="kuis hasil"><h1>Dasar beres</h1><p class="inti">Sekarang 3 kasus gaya UKNPDPD tentang ${esc(t.j)}. Minimal 2 benar supaya jendelanya menyala.</p><button class="tb utama" data-a="bukaKasus">Mulai kasus</button></div>`;
}
function selesaiKasus() {
  const t = R.topik[K.topik], ok = K.benar >= Math.ceil(K.q.length * 2 / 3), dulu = lulus(t.id), sebelum = t.lt < 4 && lantaiBuka(t.st, t.lt + 1);
  const c = S.topik[t.id] ||= {}; c.n = Math.max(c.n || 0, Math.round(K.benar / K.q.length * 100)); c.t = Date.now();
  if (ok) c.u = Date.now(); if (ok && !dulu) { c.l = Date.now(); tambahSkp(10); }
  simpan('topik'); K.tamat = true; K.ok = ok; K.baru = ok && !dulu; K.naik = ok && t.lt < 3 && !sebelum && lantaiBuka(t.st, t.lt + 1); K.gedung = ok && !dulu && t.lt < 4 && persenStase(t.st) === 1;
}
const jendelaSvg = (x, y, isi) => `<rect x="${x}" y="${y}" width="46" height="40" rx="5" ${isi}/><path d="M${x + 23} ${y}v40" stroke="var(--kusen)" stroke-width="3"/><rect x="${x}" y="${y}" width="46" height="40" rx="5" fill="none" stroke="var(--kusen)" stroke-width="4"/>`;
const adeganLift = lt => `<svg class="adegan" viewBox="0 0 260 204" role="img" aria-label="Lift membawa koas naik ke Lantai ${lt}"><path fill="var(--langit)" d="M0 0h260v204H0z"/><path fill="var(--tembok)" d="M24 204V26a12 12 0 0 1 12-12h188a12 12 0 0 1 12 12v178z"/><path fill="var(--tembok2)" d="M24 102h212v6H24zM24 190h212v14H24z"/>
  ${[44, 104].map(x => jendelaSvg(x, 46, 'fill="var(--kaca2)"') + `<rect class="tirai" x="${x + 2}" y="48" width="42" height="36"/>` + jendelaSvg(x, 134, 'fill="var(--kunyit)"')).join('')}
  <path fill="var(--poros)" d="M168 22h52v168h-52z"/><g class="kabin"><path fill="var(--kabin)" d="M173 116h42v74h-42z"/><use href="#${dokter()}" x="175" y="124" width="38" height="64"/></g><path fill="var(--poros)" d="M168 100h52v8h-52z"/><path fill="var(--aspal)" d="M0 194h260v10H0z"/></svg>`;
const adeganGedung = () => `<svg class="adegan" viewBox="0 0 260 204" role="img" aria-label="Semua lampu gedung menyala"><path fill="var(--langit)" d="M0 0h260v204H0z"/><path fill="var(--tembok)" d="M34 204V26a12 12 0 0 1 12-12h168a12 12 0 0 1 12 12v178z"/>${[0, 1, 2].map(b => [0, 1, 2].map(k => jendelaSvg(48 + k * 59, 140 - b * 56, `class="lampu" style="--d:${.3 + b * .5 + k * .16}s"`)).join('')).join('')}<path fill="var(--aspal)" d="M0 194h260v10H0z"/></svg>`;
function hasil(main) {
  const n = K.q.length, daftarSalah = K.q.filter((q, i) => q.o && !q.jenis && (K.jw[i] == null || !q.o[K.jw[i]]?.ok));
  const ulasan = daftarSalah.length ? `<h2 style="margin-top:8px">Yang perlu dilihat lagi</h2><ul class="daftar">${daftarSalah.map(q => `<li><p>${fmt(q.q)}</p>${q.gb ? foto(q.gb, 'daftar') : ''}<p><b>${esc(q.o.find(o => o.ok).s)}</b></p><p class="kecil">${fmt(q.e)}</p>${q.ge ? foto(q.ge) : ''}${q.w ? `<button class="teks-tb" style="justify-self:start" data-a="wajib" data-id="${q.w}">Buka ringkasannya</button>` : ''}${q.t && R.peta[q.t] ? `<button class="teks-tb" style="justify-self:start" data-a="teori" data-id="${q.t}">Teori ${esc(R.peta[q.t].p)}</button>` : ''}</li>`).join('')}</ul>` : '';
  let h = '';
  if (K.mode === 'topik') {
    const t = R.topik[K.topik], lanjut = topikStase(t.st).find(x => !lulus(x.id) && lantaiBuka(t.st, x.lt));
    h = `${K.gedung ? adeganGedung() : K.naik ? adeganLift(t.lt + 1) : `<div class="jendela ${K.ok ? 'nyala' : 'kunci'}"><span class="kaca"></span><span>${esc(t.p || t.j)}</span></div>`}<h1>${K.gedung ? 'Satu gedung menyala' : K.naik ? `Lantai ${t.lt + 1} terbuka` : K.ok ? 'Lampunya menyala' : 'Belum naik dulu'}</h1>
      <p class="inti">${K.ok ? `${K.benar} dari ${n} kasus benar.${K.baru ? ' Dapat 10 SKP.' : ''}${K.naik ? ` Sekarang kamu boleh masuk materi ${LANTAI[t.lt + 1]}.` : ''}` : `${K.benar} dari ${n} kasus benar, butuh ${Math.ceil(n * 2 / 3)}. Baca ulang kartunya, lalu coba lagi.`}</p>
      <div class="baris">${K.ok ? (lanjut ? `<button class="tb utama" data-a="teori" data-id="${lanjut.id}">Lanjut: ${esc(lanjut.p)}</button>` : persenStase(t.st) === 1 ? `<button class="tb utama" data-a="toStase" data-st="${t.st}">Tryout stase</button>` : '') : `<button class="tb utama" data-a="teori" data-id="${t.id}">Baca ulang kartu</button><button class="tb" data-a="ulangKasus">Ulangi kasus</button>`}${K.ok ? `<button class="tb ${lanjut ? 'tinta' : ''}" data-a="dek" data-id="${t.id}">Hafalkan ${jumlahKartu(t)} flashcard</button>` : ''}${adaAi ? '<button class="tb" data-a="kasusBaru">Minta 3 kasus baru</button>' : ''}<a class="tb" href="#hari">Lihat gedung</a></div>${ulasan}`;
  } else if (K.mode === 'main') {
    const maks = K.q.reduce((s, q) => s + (q.jenis === 'dx' ? 4 : 1), 0);
    h = `<p class="angka">${K.poin || 0}</p><h1>dari ${maks} poin</h1><p class="inti">${esc(K.judul)}. ${K.poin >= maks * .7 ? 'Tajam. Naikkan taruhannya di ronde berikut.' : 'Lumayan untuk pemanasan. Ronde kedua biasanya lebih baik.'}</p><div class="baris"><button class="tb utama" data-a="main" data-g="${K.g}" ${K.j ? `data-j="${K.j}"` : ''}>Main lagi</button><a class="tb" href="#battle">Selesai</a></div>`;
  } else {
    const p = Math.round(K.benar / n * 100), ujian = K.mode === 'sim';
    h = `<p class="angka">${p}%</p><h1>${K.benar} dari ${n} benar</h1><p class="inti">${ujian ? (p >= NBL ? `Di atas ${NBL}, patokan aman dari nilai batas lulus CBT Februari 2026 (66,38).` : `Masih di bawah ${NBL}. Nilai batas lulus CBT 2026 pernah 66,38 (Februari) dan 60,00 (Agustus).`) : K.mode === 'video' ? 'Kalau ada yang meleset, ulang bagian videonya atau buka teorinya.' : K.mode === 'ulang' ? 'Soal yang benar akan muncul lagi lebih lama. Yang salah kembali besok.' : K.mode === 'wajib' ? K.j === 'tebak' ? 'Yang benar masuk daftar paham. Yang salah kembali ke daftar yang harus dipelajari.' : 'Yang salah kembali ke daftar yang harus dipelajari.' : 'Soal ini disusun AI dari bahanmu.'}</p>
      <div class="baris">${K.mode === 'drive' ? '<button class="tb utama" data-a="driveLagi">Bagian berikutnya</button><a class="tb" href="#drive">Kembali ke Drive</a>' : K.mode === 'wajib' ? `<button class="tb utama" data-a="kuisWajib" data-j="${K.j}">Sepuluh soal lagi</button><a class="tb" href="#wajib">Selesai</a>` : `<a class="tb utama" href="#${ujian ? 'ujian' : K.mode === 'video' ? 'drive' : 'hari'}">Selesai</a>`}</div>${ulasan}`;
  }
  main.innerHTML = `<div class="kuis hasil">${h}</div>`;
}
function tutupUjian() {
  K.q.forEach((q, i) => { const ok = K.jw[i] != null && q.o[K.jw[i]].ok; if (ok) K.benar++; catat(q, ok); });
  K.tamat = true; S.profil.sim = [...(S.profil.sim || []), { t: Date.now(), n: K.q.length, b: K.benar, j: K.judul }].slice(-30); simpan('profil'); halKuis($('#main')); scrollTo(0, 0);
}
function maju() {
  const b = K.q[K.i]; K.pilih = null;
  if (K.mode === 'topik' && K.fase === 'dasar' && b.gagal) { const u = soal(b.id) || { ...b, o: acak(b.o) }; K.q.push(u); } // salah di dasar: muncul lagi sampai benar
  if (K.i < K.q.length - 1) { K.i++; return; }
  if (K.mode === 'topik' && K.fase === 'dasar') { const k = kegiatan(R.topik[K.topik]); if (k.length) { K.fase = 'kegiatan'; K.q = k; K.i = 0; return; } K.antara = true; return; }
  if (K.mode === 'topik' && K.fase === 'kegiatan') { K.antara = true; return; }
  if (K.mode === 'topik') selesaiKasus(); else K.tamat = true;
}

Object.assign(AKSI, {
  kartu: d => geser(+d.n),
  tutorTopik: async d => { const t = await topik(d.id); bukaTutor(t.j, konteksTopik(t), ['Jelaskan pakai analogi sederhana', 'Beri contoh pasien di puskesmas', 'Apa yang paling sering keluar di ujian?', 'Bandingkan dengan penyakit yang mirip']); },
  tutorSoal: () => { const b = K.q[K.i], t = b.t && R.topik[b.t]; bukaTutor(t?.p || 'soal ini', `${t ? konteksTopik(t) + '\n\n' : ''}${konteksSoal(b, K.pilih)}`, ['Kenapa opsi lain salah?', 'Bagaimana cara cepat mengenali kasus ini?', 'Jelaskan mekanismenya pelan-pelan']); },
  jawab: d => {
    const b = K.q[K.i], i = +d.i;
    if (K.mode === 'sim') { K.jw[K.i] = i; denyut(); return gambar(); }
    if (K.pilih != null) return; K.pilih = i; K.jw[K.i] = i; const ok = b.o[i].ok;
    if (b.jenis === 'dx') { if (ok) { K.poin = (K.poin || 0) + b.c.length + 1 - b.lihat; tambahSkp(b.c.length + 1 - b.lihat); } denyut(); return gambar(); }
    if (K.mode === 'main') { if (ok) { K.poin = (K.poin || 0) + 1; tambahSkp(1); } denyut(); return gambar(); }
    if (ok) K.benar++; b.gagal = !ok; catat(b, ok); if (b.w) AKSI.nilaiWajib(b.w, ok, K.j); gambar();
  },
  petunjuk: () => { K.q[K.i].lihat++; gambar(); },
  cocok: (d, tb) => {
    const b = K.q[K.i], s = +d.s, i = +d.i;
    if (!b.pil || b.pil.s === s) { b.pil = { s, i }; return gambar(); }
    if (b.pil.i === i) { b.jadi.push(i); b.pil = null; if (b.jadi.length === b.p.length) selesaiButir(b); return gambar(); }
    b.keliru++; b.pil = null; $$('.pasang [aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); tb.classList.remove('goyang'); void tb.offsetWidth; tb.classList.add('goyang');
  },
  susun: (d, tb) => { const b = K.q[K.i]; if (+d.i === b.langkah) { b.langkah++; if (b.langkah === b.u.length) selesaiButir(b); return gambar(); } b.keliru++; tb.classList.remove('goyang'); void tb.offsetWidth; tb.classList.add('goyang'); },
  lanjut: () => { maju(); halKuis($('#main')); scrollTo(0, 0); $('#stem')?.focus({ preventScroll: true }); },
  pindah: d => { K.i = Math.max(0, Math.min(K.q.length - 1, K.i + +d.n)); halKuis($('#main')); scrollTo(0, 0); },
  kumpul: () => { const kosong = K.q.length - terjawab(); if (kosong && !K.yakin) { K.yakin = true; return kabar(`${kosong} soal belum dijawab. Tekan Kumpulkan sekali lagi bila yakin.`); } clearInterval(detak); tutupUjian(); },
  bukaKasus: () => { K.antara = false; K.fase = 'kasus'; K.q = soalTopik(K.topik, 's'); K.i = 0; K.benar = 0; K.jw = []; halKuis($('#main')); scrollTo(0, 0); },
  ulangKasus: () => { K.tamat = false; AKSI.bukaKasus(); },
  kasusBaru: async (d, tb) => {
    const t = R.topik[K.topik]; tb.disabled = true; tb.innerHTML = '<span class="putar"></span>Menyusun kasus';
    try {
      const q = keSoal(await tanyaJson(`Susun 3 soal kasus BARU tentang "${t.j}" untuk koas Indonesia, tingkat ${LANTAI[t.lt] || 'inti'}. Pakai catatan ini sebagai cakupan, jangan mengulang soal yang sudah ada.\n\n${konteksTopik(t)}\n\nSoal yang sudah ada:\n${t.s.map(s => s[0]).join('\n')}\n\n${FORMAT_SOAL}`, { cache: false }), t.id);
      if (q.length < 2) throw { code: 'invalid_json' };
      Object.assign(K, { tamat: false, antara: false, fase: 'kasus', q, i: 0, benar: 0, jw: [], pilih: null }); halKuis($('#main')); scrollTo(0, 0);
    } catch (e) { tb.disabled = false; tb.textContent = 'Minta 3 kasus baru'; kabar(pesanAi(e)); }
  },
  keluarKuis: () => { const m = K?.mode; K = null; clearInterval(detak); ke(m === 'drive' || m === 'video' ? 'drive' : m === 'wajib' ? 'wajib' : m === 'sim' ? 'ujian' : m === 'main' || m === 'kilat' ? 'battle' : 'hari'); }
});
function selesaiButir(b) { const ok = b.keliru < 2; if (K.mode === 'main' && ok) { K.poin = (K.poin || 0) + 1; tambahSkp(2); } denyut(); simpan('hari'); }
