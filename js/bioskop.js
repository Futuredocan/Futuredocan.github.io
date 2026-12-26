// Bioskop: video Drive diputar di dalam app dengan akun penontonnya sendiri. Lanjut dari detik terakhir, kecepatan, catatan bermenit, dan soal selingan.
import { $, esc, fmt, ikon, acak, AKSI, R, S, simpan, muatStase, soalTopik, stase, terbuka, catat, denyut, hariIni, tambahSkp, kabar } from './inti.js';
import { ke } from './belajar.js';
import { cari, boleh, alasanKunci, besar, simpanVideo, topikVideo, videoLantai, videoTopik } from './video.js';
import { adaGoogle, akun, punya, api, kunci, sebab } from './google.js';

const LAJU = [1, 1.25, 1.5, 1.75, 2], SELANG = 900; // soal selingan tiap 15 menit menonton
const jam = s => { s = Math.max(0, Math.floor(s || 0)); const h = s / 3600 | 0, m = s % 3600 / 60 | 0, d = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${d}` : `${m}:${d}`; };
const angka = n => String(n).replace('.', ',') + '×'; let V = null, asal = 'drive'; // V = video yang sedang dibuka
export const nonton = id => { const h = location.hash.slice(1) || 'hari'; if (!h.startsWith('v-')) asal = h; if ($('#lembar').open) $('#lembar').close(); ke(`v-${id}`); };

function rekam(paksa) { // simpan posisi dan waktu belajar
  if (!V?.el || !V.mulai) return; const e = V.el, d = Math.floor(e.currentTime), k = Date.now(); if (!paksa && k - V.simpan < 15000) return; V.simpan = k; hariIni().m += V.main - V.dicatat; V.dicatat = V.main;
  if (d > 4) simpanVideo(V.id, { d, m: Math.max(1, Math.round(d / 60)), p: Math.round(e.duration) || V.p }); denyut();
}
export function tutupFilm() { // dipanggil tiap pindah halaman
  if (!V) return; rekam(true); const e = V.el; V = null; if (e) { e.pause(); e.removeAttribute('src'); e.load(); } if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
}
const siapAlir = async () => { // pengalir video ada di sw.js, jadi halaman harus sudah dikendalikannya
  const s = navigator.serviceWorker; if (!s) return false; if (s.controller) return true; await s.ready;
  return new Promise(ok => { if (s.controller) return ok(true); const w = setTimeout(() => ok(!!s.controller), 6000); s.addEventListener('controllerchange', () => { clearTimeout(w); ok(true); }, { once: true }); });
};
const diDrive = id => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
function gagal(e, id) { const k = $('#layar-film'); if (!k || V?.id !== id) return; const [j, t, b] = sebab(e); k.innerHTML = `<div class="film-galat"><h2>${j}</h2><p>${t}</p><div class="baris">${b || `<button class="tb utama" data-a="ulangFilm">Coba lagi</button>`}<a class="tb" href="${diDrive(id)}" target="_blank" rel="noopener" data-v="${esc(id)}">Buka di Drive</a></div></div>`; }

export async function halBioskop(main, id) {
  const v = cari(id); if (!v) { ke('drive'); return kabar('Video ini tidak ada di daftarmu.'); } if (!boleh(v)) { ke('drive'); return kabar(alasanKunci(v)); }
  const F = V = { id, v, main: 0, dicatat: 0, simpan: 0, jeda: 0, pakai: new Set() }, c = S.video[id], sl = S.profil.selang ?? 1, lain = sesudah(v);
  main.innerHTML = `<div class="bioskop"><div class="film-kiri"><div class="layar-film" id="layar-film"><div class="film-muat"><span class="putar"></span>Menyiapkan video</div></div>
      <div class="film-judul"><button class="bulat" data-a="tutupFilm" aria-label="Kembali">${ikon('kiri')}</button><div><h1 tabindex="-1" id="film-judul">${esc(v.j)}</h1><p class="kecil">${esc([v.s, besar(v)].filter(Boolean).join(', '))}${c?.l ? ', selesai' : ''}</p></div></div>
      <div class="film-alat" role="group" aria-label="Kendali video"><button data-a="lompatFilm" data-n="-10" aria-label="Mundur 10 detik"><b>−10</b><small>detik</small></button><button data-a="lajuFilm" id="laju" aria-label="Kecepatan"><b>${angka(S.profil.laju || 1)}</b><small>kecepatan</small></button><button data-a="lompatFilm" data-n="10" aria-label="Maju 10 detik"><b>+10</b><small>detik</small></button><button data-a="catatFilm" class="utama"><b>Catat</b><small id="film-jam">di 0:00</small></button></div>
      <div id="film-tengah"></div></div>
    <div class="film-kanan"><section><h2>Catatanmu</h2><div id="film-nota"></div></section>
      <section><h2>Setelah menonton</h2><div class="baris">${topikVideo(v).length ? `<button class="tb tinta" data-a="ujiVideo" data-id="${esc(id)}">Uji 5 soal</button>` : ''}<button class="tb" data-a="videoBeres" data-id="${esc(id)}">Sudah selesai</button></div>
      <label class="saklar"><input type="checkbox" id="selang" ${sl ? 'checked' : ''}><span>Selingi 1 soal tiap 15 menit</span></label></section>
      ${lain.length ? `<section><h2>Sesudah ini</h2><ul class="film">${lain.map(x => `<li><button data-a="video" data-id="${esc(x.id)}" class="${S.video[x.id]?.l ? 'selesai' : boleh(x) ? '' : 'kunci'}"><span class="kaset">${ikon(boleh(x) ? S.video[x.id]?.l ? 'cek' : 'tonton' : 'kunci')}</span><span><b>${esc(x.j)}</b><small>${esc([x.s, besar(x)].filter(Boolean).join(', '))}</small></span>${ikon('kanan')}</button></li>`).join('')}</ul></section>` : ''}</div></div>`;
  nota(); $('#selang').onchange = e => { S.profil.selang = e.target.checked ? 1 : 0; simpan('profil'); };
  try {
    if (!adaGoogle || !akun()) throw { code: 'belum_masuk' }; await kunci(); if (!punya('drive')) throw { code: 'izin' };
    const [f, alir] = await Promise.all([api(`/drive/v3/files/${encodeURIComponent(id)}?supportsAllDrives=true&fields=id,name,size,mimeType,capabilities(canDownload),videoMediaMetadata(durationMillis)`).then(r => r.json()), siapAlir()]); if (V !== F) return;
    if (f.capabilities?.canDownload === false) throw { code: 'dilarang' }; if (!alir) throw { code: 'peramban' };
    F.p = Math.round(f.videoMediaMetadata?.durationMillis / 1000) || 0; pasang(F, f, c);
  } catch (e) { if (!e?.code) console.error(e); gagal(e, id); }
}
function pasang(F, f, c) {
  const k = $('#layar-film'), e = document.createElement('video'); Object.assign(e, { controls: true, playsInline: true, autoplay: true, preload: 'auto' }); e.setAttribute('playsinline', ''); e.setAttribute('aria-label', F.v.j); F.el = e;
  const dari = c?.d || (c?.m && !c.l ? c.m * 60 : 0); let lalu = 0;
  e.onloadedmetadata = () => { e.playbackRate = S.profil.laju || 1; if (dari > 20 && dari < e.duration * .95) { e.currentTime = dari - 3; tengah(`<p class="film-lanjut"><span>Lanjut dari <b>${jam(dari - 3)}</b></span><button class="teks-tb" data-a="awalFilm">Putar dari awal</button></p>`); } F.mulai = true; };
  e.ontimeupdate = () => {
    const t = e.currentTime, dt = t - lalu; lalu = t; const j = $('#film-jam'); if (j) j.textContent = `di ${jam(t)}`; if (e.paused || e.seeking || dt <= 0 || dt > 4) return; const nyata = dt / e.playbackRate; F.main += nyata; F.jeda += nyata; rekam();
    if (!S.video[F.id]?.l && e.duration && t / e.duration > .93) beres(F); else if ((S.profil.selang ?? 1) && F.jeda >= SELANG && e.duration - t > 120) selingan(F);
  };
  e.onpause = () => rekam(true); e.onended = () => { rekam(true); if (!$('.film-beres')) beres(F); }; e.onratechange = () => { if (!F.mulai) return; S.profil.laju = e.playbackRate; const b = $('#laju b'); if (b) b.textContent = angka(e.playbackRate); };
  e.onerror = async () => { if (V !== F || !e.getAttribute('src')) return; try { await api(`/drive/v3/files/${encodeURIComponent(F.id)}?fields=id&supportsAllDrives=true`); if (V !== F) return; k.innerHTML = `<div class="film-galat"><h2>${F.mulai ? 'Videonya terputus' : 'Format ini tidak didukung pemutar HP'}</h2><p>${F.mulai ? 'Posisimu sudah tersimpan.' : 'Beberapa video lama memakai format MKV. Yang ini lebih aman dibuka di Drive.'}</p><div class="baris"><button class="tb utama" data-a="ulangFilm">Coba lagi</button><a class="tb" href="${diDrive(F.id)}" target="_blank" rel="noopener" data-v="${esc(F.id)}">Buka di Drive</a></div></div>`; } catch (x) { gagal(x, F.id); } };
  e.src = `_drive/${encodeURIComponent(F.id)}?${new URLSearchParams({ u: f.size, j: f.mimeType })}`; k.replaceChildren(e); e.play().catch(() => { /* menunggu ditekan */ });
  if ('mediaSession' in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: F.v.j, artist: 'Anamnesis', artwork: [{ src: 'aset/ikon-512.png', sizes: '512x512', type: 'image/png' }] }); for (const [a, n] of [['seekbackward', -10], ['seekforward', 10]]) try { navigator.mediaSession.setActionHandler(a, () => lompat(n)); } catch { /* tidak didukung */ } }
}
const tengah = h => { const k = $('#film-tengah'); if (k) k.innerHTML = h; }, lompat = n => { const e = V?.el; if (e?.duration) e.currentTime = Math.max(0, Math.min(e.duration - 1, e.currentTime + n)); };
const keluarPenuh = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else V?.el?.webkitExitFullscreen?.(); } catch { /* memang tidak layar penuh */ } };
function sesudah(v) { // tiga video berikutnya di jalur yang sama
  const a = v.jn === 'kelas' ? [1, 2, 3].flatMap(l => videoLantai(v.st, l)) : v.t?.length ? [...new Set(v.t.flatMap(t => [...videoTopik(t), ...videoLantai(R.peta[t].st, R.peta[t].lt)]))] : R.video.filter(x => x.jn === v.jn && x.st === v.st), i = a.findIndex(x => x.id === v.id); return a.slice(i + 1, i + 4);
}
function beres(F) {
  const baru = !S.video[F.id]?.l; if (baru) { simpanVideo(F.id, { l: Date.now() }); tambahSkp(5); } const tk = (F.v.t || []).find(terbuka);
  tengah(`<section class="film-beres"><h2>Video selesai</h2><p>${baru ? 'Dapat 5 SKP. ' : ''}Paling nempel kalau langsung diuji selagi masih hangat.</p><div class="baris">${topikVideo(F.v).length ? `<button class="tb utama" data-a="ujiVideo" data-id="${esc(F.id)}">Uji 5 soal</button>` : ''}${tk ? `<button class="tb tinta" data-a="dek" data-id="${tk}">Flashcard</button>` : ''}</div></section>`);
}

/* ---------- Soal selingan ---------- */
async function selingan(F) {
  F.jeda = 0; const t = topikVideo(F.v); if (!t.length) return; try { await Promise.all([...new Set(t.map(x => x.st))].map(muatStase)); } catch { return; }
  const q = acak(t.flatMap(x => [...soalTopik(x.id, 'd'), ...soalTopik(x.id, 's')])).find(x => !F.pakai.has(x.id)); if (!q || V !== F) return; F.pakai.add(q.id); F.q = q; F.el.pause(); keluarPenuh();
  tengah(`<section class="selingan"><p class="kecil">Jeda sebentar, 1 soal dari ${esc(R.peta[q.t].p)}</p><p class="soal" id="selingan-soal">${fmt(q.q)}</p><div class="opsi" role="group" aria-labelledby="selingan-soal">${q.o.map((o, i) => `<button data-a="jawabSelingan" data-i="${i}"><i>${'ABCDE'[i]}</i><span>${esc(o.s)}</span></button>`).join('')}</div><button class="teks-tb" data-a="lanjutFilm">Lewati, lanjut nonton</button></section>`); $('.selingan')?.scrollIntoView({ block: matchMedia('(min-width:900px)').matches ? 'nearest' : 'start', behavior: 'smooth' });
}

/* ---------- Catatan bermenit ---------- */
const notaku = id => Object.entries(S.nota).filter(([, x]) => x.v === id && x.x).sort((a, b) => a[1].d - b[1].d);
function nota() {
  const k = $('#film-nota'), a = notaku(V.id); if (k) k.innerHTML = a.length ? `<ul class="nota">${a.map(([id, x]) => `<li><button data-a="keNota" data-d="${x.d}" aria-label="Putar dari ${jam(x.d)}">${jam(x.d)}</button><p>${esc(x.x)}</p><button class="bulat kecilan" data-a="hapusNota" data-id="${id}" aria-label="Hapus catatan">${ikon('silang')}</button></li>`).join('')}</ul>` : '<p class="kecil">Tekan Catat saat ada poin penting. Nanti ketuk catatannya untuk kembali ke menit itu.</p>';
}
Object.assign(AKSI, {
  tutupFilm: () => ke(asal), ulangFilm: () => halBioskop($('#main'), V.id), lompatFilm: d => lompat(+d.n), awalFilm: () => { if (V?.el) { V.el.currentTime = 0; V.el.play().catch(() => {}); } tengah(''); },
  lajuFilm: () => { const e = V?.el, i = LAJU.indexOf(S.profil.laju || 1), n = LAJU[(i + 1) % LAJU.length]; S.profil.laju = n; simpan('profil'); if (e) e.playbackRate = n; $('#laju b').textContent = angka(n); },
  lanjutFilm: () => { tengah(''); V?.el?.play().catch(() => {}); },
  jawabSelingan: (d, tb) => { const q = V?.q; if (!q || tb.parentNode.classList.contains('dijawab')) return; const ok = q.o[+d.i].ok; tb.parentNode.classList.add('dijawab'); [...tb.parentNode.children].forEach((b, i) => { b.disabled = true; if (q.o[i].ok || i === +d.i) { b.classList.add(q.o[i].ok ? 'ok' : 'no'); b.querySelector('i').innerHTML = ikon(q.o[i].ok ? 'cek' : 'silang'); } }); catat(q, ok); $('.selingan .teks-tb').outerHTML = `<div class="info ${ok ? '' : 'salah'}"><p><b>${ok ? 'Benar' : 'Belum tepat'}.</b> ${fmt(q.e)}</p></div><button class="tb utama" data-a="lanjutFilm">Lanjut nonton</button>`; },
  catatFilm: () => {
    const e = V?.el, d = Math.floor(e?.currentTime || 0), main = e && !e.paused; if (!e) return kabar('Tunggu videonya terbuka dulu.'); e.pause(); keluarPenuh();
    tengah(`<form class="film-catat" id="film-catat"><label>Catatan di ${jam(d)}<textarea id="nota-x" rows="2" maxlength="400" placeholder="Misalnya: beda preeklampsia dan eklampsia"></textarea></label><div class="baris"><button class="tb utama">Simpan</button><button type="button" class="tb" data-a="lanjutFilm">Batal</button></div></form>`); $('#nota-x').focus();
    $('#film-catat').onsubmit = x => { x.preventDefault(); const isi = $('#nota-x').value.trim(); if (!isi) return kabar('Catatannya masih kosong.'); S.nota[`n${Date.now().toString(36)}`] = { v: V.id, d, x: isi, t: Date.now() }; simpan('nota'); tengah(''); nota(); kabar(`Tersimpan di ${jam(d)}.`); if (main) e.play().catch(() => {}); };
  },
  keNota: d => { if (!V?.el?.duration) return; V.el.currentTime = +d.d; V.el.play().catch(() => {}); scrollTo({ top: 0, behavior: 'smooth' }); }, hapusNota: d => { S.nota[d.id] = { ...S.nota[d.id], x: '', t: Date.now() }; simpan('nota'); nota(); }
});
document.addEventListener('keydown', e => { // papan ketik di laptop
  if (!V?.el || $('#lembar').open || e.target.matches('input,textarea,select,video,button,a') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  if (k === ' ' || k === 'k') V.el.paused ? V.el.play().catch(() => {}) : V.el.pause(); else if (k === 'ArrowLeft') lompat(-10); else if (k === 'ArrowRight') lompat(10); else return; e.preventDefault();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) rekam(true); }); addEventListener('pagehide', () => rekam(true));
