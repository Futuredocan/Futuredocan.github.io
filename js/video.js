// Video belajar: daftar pribadi dari Drive yang dipasang ke lantai, topik, dan station. Videonya diputar di Google Drive dengan akun pembuka halaman.
import { $, esc, ikon, acak, AKSI, R, S, simpan, muatStase, topikStase, soalTopik, stase, terbuka, lantaiBuka, LANTAI, denyut, hariIni, tambahSkp, lembar, kabar, gdrive, petik, dalamFolder, awan, akar, MANDIRI } from './inti.js';
import { ke, mulai } from './belajar.js';
import { adaGoogle, akun, ajakGoogle, sebab } from './google.js';
import { nonton } from './bioskop.js';

const LUAR = {}; // video hasil pencarian langsung yang belum ada di daftar
export const cari = id => R.video.find(v => v.id === id) || LUAR[id] || (S.video[id] && { id, j: S.video[id].j || 'Video dari Drive', s: 'Drive' });
export const videoTopik = id => R.video.filter(v => v.t?.includes(id));
export const videoLantai = (st, lt) => R.video.filter(v => v.jn === 'kelas' && v.st === st && v.lt === lt);
export const videoStation = id => R.video.filter(v => v.o?.includes(id));
export const videoSelesai = () => Object.values(S.video).filter(v => v.l).length;
export const catatLuar = v => { LUAR[v.id] ||= v; };
export const boleh = v => v.jn === 'kelas' ? lantaiBuka(v.st, v.lt) : v.jn === 'kasus' ? v.t.some(terbuka) : true; // kelas dan kasus ikut aturan lantai, keterampilan dasar bebas
export const besar = v => !v.mb ? '' : v.mb >= 1000 ? `${(v.mb / 1024).toFixed(1).replace('.', ',')} GB` : `${v.mb} MB`;
export const baris = a => `<ul class="film">${a.map(v => { const c = S.video[v.id], ok = boleh(v); return `<li><button class="${c?.l ? 'selesai' : ok ? '' : 'kunci'}" data-a="video" data-id="${esc(v.id)}"><span class="kaset">${ikon(!ok ? 'kunci' : c?.l ? 'cek' : 'tonton')}</span><span><b>${esc(v.j)}</b><small>${esc([v.s, besar(v)].filter(Boolean).join(', '))}${c?.l ? ', selesai' : c?.m ? `, sampai menit ${c.m}` : ''}</small></span>${ikon('kanan')}</button></li>`; }).join('')}</ul>`;

/* ---------- Satu video ---------- */
export const alasanKunci = v => `Video ini terbuka setelah Lantai ${(v.jn === 'kelas' ? v.lt : Math.min(...v.t.map(t => R.peta[t].lt))) - 1} ${stase(v.st).n} lulus.`;
function buka(id) {
  const v = cari(id), c = S.video[id]; if (!v) return;
  if (!boleh(v)) return kabar(alasanKunci(v)); if (adaGoogle && akun()) return nonton(id); // diputar di dalam app
  const uji = v.t?.some(terbuka) || v.jn === 'kelas';
  lembar(v.j, `<p class="kecil">${esc([v.s, besar(v)].filter(Boolean).join(', '))}</p>${c?.l ? '<p>Sudah selesai kamu tonton. Boleh diputar lagi.</p>' : c?.m ? `<p>Terakhir berhenti di <b>menit ${c.m}</b>.</p>` : ''}
    ${adaGoogle ? `<button class="tb utama" data-a="masukGoogle" data-ke="#v-${esc(id)}">${ikon('tonton')}Putar di sini dengan Google</button>` : ''}<a class="tb ${adaGoogle ? '' : 'utama'}" href="https://drive.google.com/file/d/${encodeURIComponent(id)}/view" target="_blank" rel="noopener" data-v="${esc(id)}">${ikon('tonton')}${c?.m && !c.l ? 'Lanjut nonton' : 'Tonton di Drive'}</a>
    ${MANDIRI && !adaGoogle ? `<button class="tb" data-a="putarSini" data-id="${esc(id)}">Coba putar di sini</button><div id="pemutar"></div>` : ''}
    ${uji ? `<button class="tb tinta" data-a="ujiVideo" data-id="${esc(id)}">Uji 5 soal dari materi ini</button>` : ''}
    <div class="posisi"><label>Berhenti di menit<input id="v-menit" type="number" inputmode="numeric" min="0" max="600" value="${c?.m || ''}"></label><button class="tb" data-a="simpanMenit" data-id="${esc(id)}">Simpan</button><button class="tb" data-a="videoBeres" data-id="${esc(id)}">Sudah selesai</button></div>
    <p class="kecil">Video terbuka di Google Drive. Kalau Drive minta akses, ganti ke akun Google yang punya akses ke folder. ${v.mb > 150 ? 'Ukurannya besar, lebih aman pakai Wi-Fi.' : ''}${v.mkv ? ' Format MKV: kalau tidak bisa diputar, unduh lalu buka dengan VLC.' : ''}</p>`);
}
export const simpanVideo = (id, isi) => { lupakan(); const v = cari(id); S.video[id] = { ...S.video[id], ...isi, j: v?.j, t: Date.now() }; simpan('video', 'hari'); };

/* ---------- Kembali dari Drive: tanya sampai mana ---------- */
const TONTON = 'bangsal-tonton'; let titip = null;
export function mulaiTonton(id) { denyut(); titip = { id, t: Date.now() }; try { localStorage.setItem(TONTON, JSON.stringify(titip)); } catch { /* cukup di ingatan halaman */ } }
const lupakan = () => { titip = null; try { localStorage.removeItem(TONTON); } catch { /* abaikan */ } };
export function cekTonton(kembali) { // kembali = halaman baru terlihat lagi; selain itu dicek setelah tombol ditekan, untuk HP yang membuka Drive di atas app
  let p = titip; if (!p) try { p = JSON.parse(localStorage.getItem(TONTON) || 'null'); } catch { p = null; }
  if (!p || !cari(p.id) || !kembali && $('#lembar').open) return; const lama = (Date.now() - p.t) / 60000; if (lama < .4) return kembali && lupakan(); // cuma terbuka sebentar
  lupakan(); const v = cari(p.id), c = S.video[p.id], tebak = lama < 240 ? Math.round((c?.m || 0) + lama) : c?.m || '';
  if (lama < 240) hariIni().m += Math.min(lama, 180) * 60; simpan('hari');
  lembar('Sampai mana nontonnya?', `<p>${esc(v.j)}</p><div class="posisi"><label>Berhenti di menit<input id="v-menit" type="number" inputmode="numeric" min="0" max="600" value="${tebak}"></label><button class="tb utama" data-a="simpanMenit" data-id="${esc(p.id)}">Simpan</button></div>
    <div class="baris"><button class="tb tinta" data-a="videoBeres" data-id="${esc(p.id)}">Sudah selesai</button><button class="tb" data-a="tutupLembar">Nanti saja</button></div>`);
}

/* ---------- Daftar per lantai dan topik ---------- */
function daftarLantai(st, lt) {
  if (!lantaiBuka(st, lt)) return kabar(`Video Lantai ${lt} terbuka setelah Lantai ${lt - 1} lulus.`);
  lembar(`Video Lantai ${lt} ${stase(st).n}`, `<p class="kecil">${['', 'Mulai dari kelas dasar supaya kartunya lebih mudah masuk.', 'Kelas lengkap, setelah dasarnya kuat.', 'Kelas intensif gaya ujian.'][lt]} Boleh dicicil, app ingat menit terakhirmu.</p>${baris(videoLantai(st, lt))}`);
}
function daftarTopik(id) {
  const t = R.peta[id], a = videoTopik(id), k = t.lt < 4 ? videoLantai(t.st, t.lt) : [];
  lembar(`Video ${t.p}`, `${a.length ? `<h3 class="sub">Khusus topik ini</h3>${baris(a)}` : ''}${k.length ? `<h3 class="sub">Kelas ${esc(stase(t.st).n)}, Lantai ${t.lt}</h3>${baris(k)}` : ''}${a.length || k.length ? '' : '<p>Belum ada video untuk topik ini di Drive.</p>'}`);
}
export const layar = (st, lt) => { const a = videoLantai(st, lt), n = a.filter(v => S.video[v.id]?.l).length, bk = lantaiBuka(st, lt); return a.length ? `<button class="layar ${bk ? '' : 'mati'}" data-a="layar" data-st="${st}" data-lt="${lt}">${ikon(bk ? 'tonton' : 'kunci')}<span>${['', 'Kelas dasar', 'Kelas lengkap', 'Kelas intensif'][lt]}, ${a.length} video</span><i style="--p:${n / a.length * 100}%"></i></button>` : ''; };
export const topikVideo = v => (v.jn === 'kelas' ? topikStase(v.st).filter(x => x.lt === v.lt) : (v.t || []).map(x => R.peta[x])).filter(x => x && terbuka(x.id));
async function uji(id) {
  const v = cari(id), t = topikVideo(v);
  try { await Promise.all([...new Set(t.map(x => x.st))].map(muatStase)); } catch { return kabar('Soal gagal dimuat. Coba lagi.'); }
  mulai({ mode: 'video', judul: v.j, q: acak(t.flatMap(x => [...soalTopik(x.id, 's'), ...soalTopik(x.id, 'd')])).slice(0, 5) });
}

/* ---------- Bagian Video di menu Drive ---------- */
const kunciVideo = '<section class="rak-film"><h2>Daftar video masih terkunci</h2><p style="margin:8px 0 14px;max-width:56ch">Video belajarnya ada di folder Drive pribadi. Masukkan kode video sekali saja, lalu daftarnya tersimpan di perangkat ini.</p><button class="tb utama" data-a="formKode">Masukkan kode</button></section>';
const kunciGoogle = '<section class="rak-film"><h2>Nonton langsung di sini</h2><p style="margin:8px 0 14px;max-width:56ch">Masuk dengan akun Google yang punya akses ke folder. Daftar videonya terbuka sendiri dan diputar tanpa pindah ke Drive.</p><button class="tb google" style="width:auto" data-a="masukGoogle">Masuk dengan Google</button></section>';
const judulLain = () => R.video.length ? 'Versi lain di Drive' : 'Video di Drive-mu';
export function halVideo(k, st) {
  const s = stase(st), kasus = R.video.filter(v => v.jn === 'kasus' && v.st === st), skill = R.video.filter(v => v.jn === 'skill' && v.st === st), osce = R.video.filter(v => v.jn === 'osce' && v.st === st), resep = R.video.filter(v => v.jn === 'resep');
  const bagian = (j, a, p = '') => a.length ? `<section class="rak-film"><h2>${j}</h2>${p ? `<p class="kecil">${p}</p>` : ''}${baris(a)}</section>` : '';
  if (MANDIRI && !R.video.length) { k.innerHTML = adaGoogle && !akun() ? kunciGoogle + kunciVideo : kunciVideo; return; }
  k.innerHTML = `${ajakGoogle()}${[1, 2, 3].map(l => bagian(`Lantai ${l}, ${['', 'kelas dasar', 'kelas lengkap', 'kelas intensif'][l]}`, videoLantai(st, l), lantaiBuka(st, l) ? '' : `Terbuka setelah Lantai ${l - 1} lulus.`)).join('')}
    ${bagian('Kasus pendek per topik', kasus)}${bagian(`Keterampilan ${esc(s.n)}`, skill)}${bagian('Kelas OSCE', osce)}${bagian('Menulis resep', resep)}
    ${MANDIRI && !(adaGoogle && akun()) ? akar() ? `<section class="rak-film"><h2>Berkas dan TO</h2><p class="kecil">PDF, soal, dan video lain dibuka langsung di Google Drive.</p><a class="tb" style="margin-top:12px" href="https://drive.google.com/drive/folders/${encodeURIComponent(akar())}" target="_blank" rel="noopener">Buka folder Drive ${ikon('keluar')}</a></section>` : '' : `<section class="rak-film" id="video-lain"><h2>${judulLain()}</h2><p class="kecil">${R.video.length ? `Batch lama, prediksi, dan pembahasan TO untuk ${esc(s.n)}.` : `${awan.tanya ? 'Sedang membuka daftar video di akunmu.' : 'Belum ada daftar video di akun ini.'} Kamu bisa mencari video ${esc(s.n)} langsung di Google Drive-mu.`}</p><button class="tb" style="margin-top:12px" data-a="videoLain">Cari di Drive</button></section>`}`;
}
async function lain() {
  const k = $('#video-lain'), st = S.profil.stase; if (!k) return; k.innerHTML = `<h2>${judulLain()}</h2><div class="proses" style="margin-top:12px"><span class="putar"></span>Mencari di Drive</div>`;
  try {
    const r = await gdrive('search_files', { query: `${dalamFolder()}mimeType contains 'video/' and (${stase(st).cari.map(c => `title contains '${petik(c)}'`).join(' or ')})`, pageSize: 60, excludeContentSnippets: true, orderBy: 'modifiedTime desc' });
    const a = (r.files || []).filter(f => f.id && f.title && !R.video.some(v => v.id === f.id)).map(f => ({ id: f.id, j: f.title.replace(/\.(mp4|mkv|mov|avi|webm)$/i, '').trim(), s: f.modifiedTime ? new Date(f.modifiedTime).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : 'Drive', mb: Math.round(f.fileSize / 1048576) || 0 })); a.forEach(catatLuar);
    if (k.isConnected) k.innerHTML = `<h2>${judulLain()}</h2>${a.length ? baris(a) : '<p style="margin-top:10px">Tidak ada video lain dengan nama stase ini.</p>'}`;
  } catch (e) { if (k.isConnected) k.innerHTML = `<h2>${judulLain()}</h2><p class="info salah" style="margin-top:12px">${MANDIRI ? sebab(e)[1] : e?.code === 'server_not_connected' || e?.code === 'needs_reauth' ? 'Google Drive belum tersambung. Sambungkan di pengaturan akunmu, lalu coba lagi.' : 'Drive tidak menjawab. Coba lagi sebentar.'}</p><button class="tb" style="margin-top:12px" data-a="videoLain">Coba lagi</button>`; }
}
Object.assign(AKSI, {
  putarSini: d => { mulaiTonton(d.id); $('#pemutar').innerHTML = `<iframe class="pemutar" title="Pemutar video Drive" src="https://drive.google.com/file/d/${encodeURIComponent(d.id)}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe><p class="kecil">Kalau layarnya meminta masuk atau akses, pakai tombol Tonton di Drive.</p>`; },
  video: d => buka(d.id), layar: d => daftarLantai(d.st, +d.lt), videoTopik: d => daftarTopik(d.id), videoLain: () => lain(), ujiVideo: d => uji(d.id),
  simpanMenit: d => { const m = Math.round(+$('#v-menit').value); if (!(m > 0 && m <= 600)) return kabar('Isi menitnya dulu, misalnya 25.'); simpanVideo(d.id, { m }); $('#lembar').close(); segar(); kabar(`Tersimpan. Lanjut lagi dari menit ${m}.`); },
  videoBeres: d => { const baru = !S.video[d.id]?.l, v = cari(d.id); simpanVideo(d.id, { l: S.video[d.id]?.l || Date.now() }); if (baru) tambahSkp(5); segar(); const bisa = v.t?.some(terbuka) || v.jn === 'kelas', tk = (v.t || []).find(terbuka); lembar('Video selesai', `<p>${esc(v.j)}${baru ? '. Dapat 5 SKP.' : ''}</p><p>${bisa ? 'Paling nempel kalau langsung diuji selagi masih hangat.' : 'Lanjut ke materi berikutnya kapan pun kamu siap.'}</p><div class="baris">${bisa ? `<button class="tb utama" data-a="ujiVideo" data-id="${esc(d.id)}">Uji 5 soal</button>` : ''}${tk ? `<button class="tb tinta" data-a="dek" data-id="${tk}">Flashcard</button>` : ''}<button class="tb" data-a="tutupLembar">Nanti</button></div>`); }
});
const segar = () => { const h = location.hash.slice(1) || 'hari'; if (['hari', 'drive', 'progres', 'osce'].includes(h)) { const y = scrollY; ke(h); scrollTo(0, y); } };
