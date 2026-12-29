// Beranda: pilih stase, gedung bertingkat, dan triase (saran belajar) hari ini.
import { $, esc, ikon, AKSI, R, S, simpan, muatStase, topikStase, lulus, lantaiBuka, lantaiKini, tamatStase, LANTAI, persenStase, salahJatuhTempo, stase, tgl, kabar, adaAi, dokter } from './inti.js';
import { K, ke, mulaiTopik, mulaiUlang } from './belajar.js';
import { buatTambahan } from './drive.js';
import { kartuTempo } from './kartu.js';
import { layar, videoTopik, videoLantai } from './video.js';
import { bulanan, rencana, sesiUji, toStaseSiap } from './tryout.js';
import { lawanKini } from './battle.js';
import { namaLawan } from './lawan.js';
import { nama } from './masuk.js';
import { ajakGoogle } from './google.js';
import { resepBerikut, resepStase, sahStase } from './resep.js';

export function saran(st) { // satu topik baru, ulangan yang jatuh tempo, dan satu praktik
  const baru = topikStase(st).find(t => !lulus(t.id) && lantaiBuka(st, t.lt));
  const ulang = salahJatuhTempo();
  const pr = R.osce.filter(o => o.st === st && o.req.every(lulus)).sort((a, b) => (S.osce[a.id]?.n || 0) - (S.osce[b.id]?.n || 0))[0];
  return { baru, ulang, osce: pr && (S.osce[pr.id]?.n || 0) < 80 ? pr : null };
}
const termudah = () => [...R.stase].sort((a, b) => persenStase(a.id) - persenStase(b.id))[0].id;

const apotek = st => { const a = resepStase(st), b = resepBerikut(st) || a[0]; return `<section class="lantai"><h3>Lantai dasar<span>${a.length ? `${sahStase(st)} dari ${a.length} resep sah` : ''}</span></h3><div class="loket empat"><a href="#wajib">${ikon('cek')}Wajib tahu</a>${b ? `<button data-a="tulisResep" data-id="${b.id}">${ikon('resep')}Tulis resep</button>` : `<a href="#resep">${ikon('resep')}Tulis resep</a>`}<a href="#obat">${ikon('pil')}Lemari obat</a><a href="#atlas">${ikon('foto')}Atlas gambar</a></div></section>`; };
const penggal = s => s.replace(/[a-z]{10,}/gi, w => w.replace(/[aiueo][^aiueo]?(?=[^aiueo][aiueo])/gi, (m, i) => i + m.length < 4 ? m : `${m}\u00ad`)); // kata panjang boleh terpotong di suku katanya pada layar sempit
function gedung(st, kini) {
  const a = topikStase(st), posisi = lantaiKini(st), osce = R.osce.filter(o => o.st === st), tamat = tamatStase(st);
  const jendela = t => {
    const ok = lulus(t.id), bk = lantaiBuka(st, t.lt), jln = S.topik[t.id]?.k || S.topik[t.id]?.s, utang = salahJatuhTempo(st).some(q => q.startsWith(t.id + '-'));
    const c = ok ? 'nyala' : !bk ? 'kunci' : jln ? 'jalan' : 'buka';
    return `<button class="jendela ${c} ${t.id === kini ? 'kini' : ''}" data-a="jendela" data-id="${t.id}" aria-label="${esc(t.j)}, ${ok ? 'lulus' : bk ? 'terbuka' : 'terkunci'}">
      <span class="kaca"></span>${utang ? `<span class="tanda merah" title="Ada soal untuk diulang">${ikon('jam')}</span>` : ok ? `<span class="tanda">${ikon('cek')}</span>` : ''}<span>${penggal(esc(t.p))}</span></button>`;
  };
  const lantai = [3, 2, 1].map(l => {
    const x = a.filter(t => t.lt === l), bk = lantaiBuka(st, l), n = x.filter(t => lulus(t.id)).length;
    return `<section class="lantai ${bk ? '' : 'gelap'}"><h3>${bk ? '' : ikon('kunci')}Lantai ${l}, ${LANTAI[l]}<span>${bk ? `${n} dari ${x.length} menyala` : `luluskan Lantai ${l - 1} dulu`}</span></h3>
      <div class="kamar" style="--n:${x.length === 4 ? 2 : Math.min(3, x.length)}">${x.map(jendela).join('')}</div>
      <div class="lift ${l === posisi ? 'isi-koas' : ''}">${l === posisi ? `<svg aria-hidden="true"><use href="#${dokter()}"/></svg>` : ''}</div>${layar(st, l)}</section>`;
  }).join('');
  const pintu = osce.map(o => { const bk = o.req.every(lulus), n = S.osce[o.id]?.n; return `<button class="pintu-atap ${n >= 80 ? 'lulus' : bk ? 'siap' : ''}" data-a="station" data-id="${o.id}">${ikon(bk ? 'steto' : 'kunci')}<span>${esc(o.p)}</span></button>`; }).join('')
    + `<button class="pintu-atap ${tamat ? 'siap' : ''}" data-a="toStase" data-st="${st}">${ikon(tamat ? 'ujian' : 'kunci')}<span>Tryout stase</span></button>`;
  return `<div class="gedung"><i class="surya"></i><div class="atap"><div class="papan"><svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="4" fill="#d92d3a"/><path d="M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5z" fill="#fff"/></svg>Gedung ${esc(stase(st).n)}</div>
      <svg class="antena" viewBox="0 0 54 44" aria-hidden="true"><path d="M14 44V24h26v20z" fill="var(--tembok2)"/><path d="M11 24h32l-4-8H15z" fill="var(--tembok)"/><path d="M27 16V3M21 7h12M23 11h8" stroke="var(--ink)" stroke-width="2.200" stroke-linecap="round"/><circle cx="27" cy="3" r="2.600" fill="#d92d3a"/></svg></div>
    <div class="badan"><section class="lantai"><h3>Atap, ${osce.length ? 'OSCE dan ujian' : 'ujian'}</h3><div class="kamar puncak" style="grid-column:1/-1">${pintu}</div></section>${lantai}${apotek(st)}<div class="lobi" aria-hidden="true"><svg viewBox="0 0 150 58"><path d="M20 58V22h110v36z" fill="var(--rumput)"/><path d="M26 58V26h47v32zM77 58V26h47v32z" fill="var(--kaca)"/><path d="M36 26l22 32h9L45 26zM88 26l22 32h9L97 26z" fill="#ffffff70"/><path d="M8 22L18 6h114l10 16z" fill="#d92d3a"/><path d="M8 22L18 6h19l-5 16zM56 22l3-16h17v16zM99 22L95 6h18l8 16z" fill="#fff"/></svg></div></div>
    <svg class="pohon kiri" viewBox="0 0 46 62" aria-hidden="true"><path d="M23 62V34" stroke="#7a4326" stroke-width="6"/><circle cx="23" cy="23" r="22" fill="var(--daun)"/><path d="M23 1a22 22 0 0 1 0 44z" fill="var(--daun2)"/></svg>
    <svg class="ambulans" viewBox="0 0 72 46" aria-hidden="true"><path d="M2 10a5 5 0 0 1 5-5h42l19 15v18H2z" fill="#fff"/><path d="M68 20v18H48V5z" fill="#dcebe8"/><path d="M51 9l14 11H51z" fill="#42c6b8"/><path d="M2 27h66v6H2z" fill="#d92d3a"/><path d="M20 10h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="#d92d3a"/><rect x="29" y="1" width="12" height="4.500" rx="2" fill="#ffc62e"/><circle cx="17" cy="38" r="7.500" fill="#0b2b2e"/><circle cx="54" cy="38" r="7.500" fill="#0b2b2e"/><circle cx="17" cy="38" r="3" fill="#cfe3df"/><circle cx="54" cy="38" r="3" fill="#cfe3df"/></svg></div>`;
}

const GAMBAR = {
  ekg: () => `<svg viewBox="0 0 150 48" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30h26l5-6 5 6h8l4 5 6-32 6 40 4-13h12c6 0 7-10 13-10s7 10 13 10h48" fill="none" stroke="#ff8d86" stroke-width="2.600" stroke-linejoin="round"/></svg>`,
  dx: () => `<svg viewBox="0 0 150 48" aria-hidden="true"><rect x="4" y="7" width="40" height="34" rx="6" fill="#ffc62e"/><rect x="52" y="7" width="40" height="34" rx="6" fill="#42c6b8"/><rect x="100" y="7" width="40" height="34" rx="6" fill="#fff"/><path d="M12 18h24M12 26h15M60 18h24M60 26h18" stroke="#0b2b2e" stroke-width="3" stroke-linecap="round"/><path d="M114 19a6 6 0 1 1 8 6c-2 1-2 2-2 4M120 34v.500" stroke="#0b2b2e" stroke-width="3.200" fill="none" stroke-linecap="round"/></svg>`,
  gambar: () => `<svg viewBox="0 0 150 48" aria-hidden="true"><circle cx="30" cy="24" r="20" fill="#ffc62e"/><path d="M18 20c5-6 9 5 14-1M22 30c5-5 9 4 16-2M31 12v4" stroke="#0b2b2e" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="60" y="6" width="36" height="36" rx="5" fill="#fff"/><path d="M71 13c-6 5-6 17-3 22M85 13c6 5 6 17 3 22M78 11v24M71 20h14M70 27h16" stroke="#0b2b2e" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="121" cy="20" r="13" fill="none" stroke="#42c6b8" stroke-width="5"/><path d="M131 30l12 12" stroke="#42c6b8" stroke-width="6" stroke-linecap="round"/></svg>`,
  kilat: () => `<svg viewBox="0 0 150 48" aria-hidden="true"><circle cx="26" cy="25" r="19" fill="none" stroke="#ffc62e" stroke-width="5"/><path d="M26 13v12l8 5" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M66 25l10 10 18-22" stroke="#42c6b8" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M116 14l20 20M136 14l-20 20" stroke="#ff8d86" stroke-width="6" stroke-linecap="round"/></svg>`,
  urut: () => `<svg viewBox="0 0 150 48" aria-hidden="true"><path d="M4 42h34V32h34V22h34V12h38v30z" fill="#42c6b8"/><path d="M4 42h34V32h34V22h34V12h38" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="125" cy="6" r="4" fill="#ffc62e"/></svg>`,
  pasang: () => `<svg viewBox="0 0 150 48" aria-hidden="true"><rect x="4" y="5" width="44" height="15" rx="5" fill="#ffc62e"/><rect x="4" y="28" width="44" height="15" rx="5" fill="#fff"/><rect x="100" y="5" width="44" height="15" rx="5" fill="#fff"/><rect x="100" y="28" width="44" height="15" rx="5" fill="#ffc62e"/><path d="M50 12c24 0 24 23 48 23M50 35c24 0 24-23 48-23" stroke="#42c6b8" stroke-width="3.500" fill="none"/></svg>`
};
export const MAINAN = [['dx', 'Tebak diagnosis', 'Buka petunjuk satu per satu. Makin sedikit, makin tinggi nilainya.'], ['gambar', 'Tebak gambar', 'Foto asli PA, lab mikro, apusan darah, rontgen, dan kulit.'], ['ekg', 'Tebak EKG', 'Irama baru tiap ronde, lengkap dengan tindakannya.'], ['kilat', 'Kilat 60 detik', 'Benar atau salah? Jawab sebanyak mungkin.'], ['urut', 'Urutkan langkah', 'Susun algoritma dari ingatan.'], ['pasang', 'Pasangkan', 'Cocokkan temuan dengan artinya.']];
export const barisMain = () => `<div class="mainan">${MAINAN.map(([id, n, k]) => `<button data-a="main" data-g="${id}">${GAMBAR[id]()}<b>${n}</b><span>${k}</span></button>`).join('')}</div>`;

export function halHari(main) {
  const st = S.profil.stase, s = stase(st), r = saran(st), b = r.baru, tamat = !b;
  muatStase(st).catch(() => kabar('Materi stase ini gagal dimuat. Periksa koneksi lalu coba lagi.'));
  const jam = new Date().getHours(), salam = jam < 4 ? 'Jaga malam' : jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
  const h = S.hari[tgl()], menit = Math.round((h?.m || 0) / 60), sisa = Math.max(0, S.profil.menit - menit);
  const urutan = b && topikStase(st).filter(t => t.lt === b.lt), ke = b && urutan.findIndex(t => t.id === b.id) + 1;
  const tag = (w, wt, nama, judul, isi, tombol) => `<article class="tag" style="--w:${w};--wt:${wt}"><i>${nama}</i><div><h3>${judul}</h3><p>${isi}</p>${tombol ? `<div class="baris">${tombol}</div>` : ''}</div></article>`;
  const bl = bulanan(), rc = rencana(), uj = sesiUji(), lw = lawanKini(st), kt = kartuTempo().length, rsp = resepBerikut(st), tahu = Object.values(S.wajib).filter(v => v.p).length, berikut = b && topikStase(st).filter(t => !lulus(t.id) && t.id !== b.id)[0];
  main.innerHTML = `<div class="stase" role="group" aria-label="Pilih stase hari ini"><button data-a="pilihkan">Pilihkan</button>${R.stase.map(x => `<button data-a="stase" data-id="${x.id}" aria-pressed="${x.id === st}">${esc(x.n)}<i style="--p:${persenStase(x.id) * 100}%"></i></button>`).join('')}</div>
  <section class="hero"><svg class="awan" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path fill="var(--langit2)" d="M330 500a38 38 0 0 1 72-18 32 32 0 0 1 56 18zM742 62a30 30 0 0 1 58-14 26 26 0 0 1 44 14zM40 430a46 46 0 0 1 88-22 38 38 0 0 1 64 22z"/></svg>
   <div class="isi"><div class="ajak"><p class="kecil">${salam}, ${esc(nama())}. ${esc(s.n)}, ${b ? `Lantai ${b.lt} topik ${ke} dari ${urutan.length}` : 'semua lampu menyala'}</p>
     <h1>${b ? `${topikStase(st).some(t => lulus(t.id)) || S.topik[b.id]?.k > 1 ? 'Lanjut ke' : 'Mulai dari'} ${esc(b.j)}` : `Gedung ${esc(s.n)} sudah tamat`}</h1>
     <p>${b ? `Sekitar ${b.m} menit. ${b.f ? `Materinya keluar ${b.f[0]} kali di 9 periode ujian yang terekam.` : 'Kalau dasarnya sudah kuat, langsung kerjakan soalnya.'}` : toStaseSiap(st) ? 'Kunci dengan tryout stase, 20 soal dalam 27 menit.' : 'Tryout stasenya sudah kamu kerjakan. Pindah ke stase yang lampunya masih gelap.'}</p>
     <div class="baris">${b ? `<button class="tb utama" data-a="teori" data-id="${b.id}">Teori dulu</button><button class="tb tinta" data-a="mcq" data-id="${b.id}">MCQ</button>${videoTopik(b.id).length || videoLantai(st, b.lt).length ? `<button class="tb" data-a="videoTopik" data-id="${b.id}">${ikon('tonton')}Video</button>` : ''}` : toStaseSiap(st) ? `<button class="tb utama" data-a="toStase" data-st="${st}">Tryout stase</button><button class="tb tinta" data-a="pilihkan">Pilihkan stase lain</button>` : `<button class="tb utama" data-a="pilihkan">Pilihkan stase lain</button><button class="tb tinta" data-a="toStase" data-st="${st}">Tryout lagi</button>`}</div></div>
     ${gedung(st, b?.id)}</div><div class="jalan-raya"></div></section>
  <section class="pita"><div class="isi">${K && !K.tamat && K.mode !== 'kilat' && K.q.length ? `<div class="lanjutkan"><p><b>${esc(K.judul)}</b><br>Berhenti di nomor ${K.i + 1} dari ${K.q.length}</p><a class="tb kecilan tinta" href="#main">Lanjutkan</a></div>` : ''}${uj ? `<div class="lanjutkan"><p><b>Tryout belum selesai</b><br>Nomor ${uj.i + 1} dari ${uj.id.length}, waktunya sedang berhenti</p><a class="tb kecilan tinta" href="#uji">Lanjutkan</a></div>` : bl.siap ? `<div class="lanjutkan ajakan-to"><p><b>Tryout bulanan siap</b><br>Lihat posisimu, lalu dapat daftar yang harus dipelajari dulu.</p><a class="tb kecilan tinta" href="#ujian">Lihat</a></div>` : ''}${ajakGoogle()}<div class="kepala2"><h2>Triase belajar hari ini</h2><p class="kecil">${sisa ? `${menit} dari ${S.profil.menit} menit target` : `Target ${S.profil.menit} menit tercapai`}</p></div><div class="triase">
    ${b ? tag('#d2283a', '#fff', 'Merah', esc(b.j), `Materi baru yang harus dikuasai sebelum naik.${berikut ? ` Sesudahnya: ${esc(berikut.j)}.` : ''}`, `<button class="tb kecilan tinta" data-a="teori" data-id="${b.id}">Teori</button><button class="tb kecilan" data-a="mcq" data-id="${b.id}">MCQ</button>${videoTopik(b.id).length ? `<button class="tb kecilan" data-a="videoTopik" data-id="${b.id}">Video</button>` : ''}`) : !toStaseSiap(st) ? tag('#d2283a', '#fff', 'Merah', `Lanjut ke ${esc(stase(termudah()).n)}`, `${esc(s.n)} sudah tamat dan sudah kamu uji. Buka gedung yang lampunya paling banyak mati.`, '<button class="tb kecilan tinta" data-a="pilihkan">Buka gedungnya</button>') : tag('#d2283a', '#fff', 'Merah', 'Tryout stase', 'Semua topik sudah lulus. Uji dengan 20 soal, lalu baca rapornya.', `<button class="tb kecilan tinta" data-a="toStase" data-st="${st}">Buka tryout</button>`)}
    ${r.ulang.length || kt ? tag('#ffc62e', '#0b2b2e', 'Kuning', `Ulang ${[kt && `${kt} flashcard`, r.ulang.length && `${r.ulang.length} soal`].filter(Boolean).join(' dan ')}`, `Jatuh tempo hari ini supaya tidak lupa. Kira-kira ${Math.max(1, Math.round(Math.min(kt, 30) / 4 + Math.min(r.ulang.length, 15) / 2))} menit.`, `${kt ? '<button class="tb kecilan tinta" data-a="mulaiKartu">Flashcard</button>' : ''}${r.ulang.length ? `<button class="tb kecilan ${kt ? '' : 'tinta'}" data-a="ulang">Soal yang salah</button>` : ''}`) : tag('#ffc62e', '#0b2b2e', 'Kuning', 'Flashcard baru', `Hafalkan angka, dosis, dan istilah penting ${b ? esc(b.p) : esc(s.n)}. Kartunya muncul lagi sebelum kamu lupa.`, '<button class="tb kecilan tinta" data-a="mulaiKartu">Mulai flashcard</button>')}
    ${r.osce ? tag('#0a7f5a', '#fff', 'Hijau', `OSCE: ${esc(r.osce.j)}`, 'Dasarnya sudah lulus. Latih 15 menit dengan pasien simulasi.', `<button class="tb kecilan tinta" data-a="station" data-id="${r.osce.id}">Masuk station</button>`) : rsp ? tag('#0a7f5a', '#fff', 'Hijau', `Resep: ${esc(rsp.j)}`, 'Tulis di kertas, lalu lihat apakah apoteker mau melayaninya. Sekitar 5 menit.', `<button class="tb kecilan tinta" data-a="tulisResep" data-id="${rsp.id}">Ambil kertas</button><a class="tb kecilan" href="#resep">Semua resep</a>`) : tag('#0a7f5a', '#fff', 'Hijau', `Battle: ${namaLawan(st, lw)}`, `Ronde cepat memakai soal ${esc(s.n)} yang sudah terbuka, termasuk yang pernah salah.`, `<button class="tb kecilan tinta" data-a="laga" data-st="${st}" data-lv="${lw}">Mulai battle</button>`)}
  </div>${rc?.sisa.length ? `<div class="kepala2" style="margin-top:34px"><h2>Rencana setelah tryout</h2><p class="kecil">${rc.n - rc.sisa.length} dari ${rc.n} topik beres</p></div><ul class="rencana">${rc.sisa.slice(0, 2).map(id => { const t = R.peta[id]; return `<li><div><b>${esc(t.j)}</b><small>${esc(stase(t.st).n)}, Lantai ${t.lt}. Beres kalau kasusnya lulus lagi.</small></div><div class="baris"><button class="tb kecilan tinta" data-a="teori" data-id="${id}">Teori</button><button class="tb kecilan" data-a="mcq" data-id="${id}">MCQ</button></div></li>`; }).join('')}</ul><a class="teks-tb" href="#rapor-${rc.t}">Buka rapornya</a>` : ''}</div></section>
  <section class="pita lapis"><div class="isi dua-kolom"><div><h2>Tryout soal UKNPDPD</h2><p style="margin-top:6px;max-width:62ch">Soal yang pernah keluar di CBT, per periode ujian. Pembahasannya terbuka setelah semua kamu kerjakan.</p><div class="baris" style="margin-top:14px"><a class="tb utama" href="#ukn">Pilih periode</a></div></div><div><h2>Wajib tahu sebelum ujian</h2><p style="margin-top:6px;max-width:62ch">Semua penyakit di standar 2026, diurutkan dari yang paling sering keluar.${tahu ? ` Kamu sudah paham ${tahu}.` : ''}</p><div class="baris" style="margin-top:14px"><a class="tb tinta" href="#wajib">Buka daftarnya</a><button class="tb" data-a="kuisWajib" data-j="tebak">Tebak penyakit</button></div></div></div></section>
  <section class="pita kunyit"><div class="isi"><h2>Bosan membaca? Main dulu</h2>${barisMain()}</div></section>
  ${adaAi || s.plus.some((_, i) => S.buatan[`x${st}${i}`]) ? `<section class="pita lapis"><div class="isi"><h2>Topik tambahan ${esc(s.n)}</h2><p class="kecil" style="margin-top:6px;max-width:64ch">Di luar jalur utama. Kartu dan soalnya disusun AI saat kamu tekan, jadi cek ulang dengan PPK sebelum dihafal. Terbuka setelah Lantai 1 lulus.</p>
   <div class="deret-keping">${s.plus.map((p, i) => { const id = `x${st}${i}`, ada = S.buatan[id]; return !adaAi && !ada ? '' : `<button class="keping" data-a="tambahan" data-i="${i}" ${lantaiBuka(st, 2) ? '' : 'disabled'}>${ada ? (lulus(id) ? 'Lulus: ' : 'Siap: ') : ''}${esc(p)}</button>`; }).join('')}</div></div></section>` : ''}`;
  $('.stase [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

const pilih = id => { S.profil.stase = id; simpan('profil'); ke(location.hash.slice(1) || 'hari'); }; // halaman yang sedang dibuka ikut berganti stase
Object.assign(AKSI, {
  stase: d => { pilih(d.id); scrollTo({ top: 0 }); },
  pilihkan: () => { const id = termudah(); pilih(id); scrollTo({ top: 0 }); kabar(`Hari ini ${stase(id).n}, stase yang paling banyak lampu mati.`); },
  teori: d => mulaiTopik(d.id, 'teori'), mcq: d => mulaiTopik(d.id, 'soal'),
  jendela: d => {
    const t = R.peta[d.id]; if (!lantaiBuka(t.st, t.lt)) { const k = topikStase(t.st).filter(x => x.lt < t.lt && !lulus(x.id)); return kabar(`Masih terkunci. Luluskan dulu: ${k.slice(0, 2).map(x => x.p).join(', ')}${k.length > 2 ? ` dan ${k.length - 2} lagi` : ''}.`); }
    mulaiTopik(d.id, 'pilih');
  },
  ulang: () => mulaiUlang(),
  tambahan: d => { const st = S.profil.stase, id = `x${st}${d.i}`; S.buatan[id] ? mulaiTopik(id, 'pilih') : buatTambahan(st, +d.i); }
});
