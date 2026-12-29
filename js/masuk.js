// Masuk, keluar, dan berganti akun, nama panggilan, serta memindahkan progres antarperangkat.
import { $, $$, esc, ikon, AKSI, R, S, CATATAN, MANDIRI, DOKTER, dokter, simpan, simpanBuatan, lembar, kabar, adaVideo } from './inti.js';
import { adaGoogle } from './google.js';
import { masuk, keluar, pakaiAkun, akunSini, aku } from './kunci.js';
import { depanKode } from './sandi.js';

export const nama = () => S.profil.nama || 'Dokter';
export const MEREK = '<b>Ana</b>mnesis';
const rapi = s => String(s).replace(/\s+/g, ' ').trim().slice(0, 18);
const iphone = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
export const terpasang = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const pilihanDokter = () => DOKTER.map((d, i) => `<label><input type="radio" name="dok" value="${d}" ${d === dokter() ? 'checked' : ''}><svg viewBox="4 0 36 34" aria-hidden="true"><use href="#${d}" width="44" height="72"/></svg><span class="baca-saja">${['Rambut panjang', 'Berhijab', 'Rambut pendek'][i]}</span></label>`).join('');

const dokterPapan = isi => `<svg class="masuk-dok" viewBox="0 0 220 210" role="img" aria-label="Dokter muda dengan papan nama">
      <circle cx="110" cy="104" r="96" fill="var(--langit2)"/><path d="M46.500 176a96 96 0 0 0 127 0z" fill="var(--rumput)" opacity=".3"/><use id="m-dok" href="#${dokter()}" x="50" y="8" width="120" height="196"/>
      <g class="papan-nama"><rect x="112" y="112" width="96" height="44" rx="9" fill="#fff" stroke="#0b2b2e" stroke-width="3.500"/><path d="M112 121a9 9 0 0 1 9-9h78a9 9 0 0 1 9 9v3h-96z" fill="#d2283a"/>${isi}</g></svg>`;
const petunjukIphone = () => MANDIRI && iphone && !terpasang() ? ' Di iPhone, pasang dulu ke layar utama (tombol Bagikan, lalu Tambah ke Layar Utama), lalu masuk dari ikonnya.' : '';

/* ---------- Pintu: masuk dengan nama akun dan kata sandi ---------- */
export const SEBAB = {
  salah: 'Nama akun atau kata sandinya belum cocok. Kalau akunnya baru dibuat, tunggu 2 menit lalu coba lagi.', nama: 'Nama akunnya belum cocok dengan kata sandi ini.',
  mati: 'Akun ini sedang dimatikan. Hubungi yang memberimu akun.', ganti: 'Akun ini sudah dihapus atau sandinya diganti. Masuk dengan data yang terbaru.', ulang: 'Akun ini diminta masuk ulang. Progresnya tetap tersimpan di sini.', lama: 'Sudah waktunya masuk ulang. Progresmu tetap tersimpan di sini.',
  luring: 'Butuh internet untuk masuk. Periksa koneksi, lalu coba lagi.', lamaluring: 'Sudah 3 hari tanpa internet. Sambungkan sebentar supaya akunmu bisa diperiksa.', progres: 'Itu kode progres. Masuk dulu dengan akunmu, kode progresnya dipakai setelah ini.'
};
const PESAN = 'anamnesis-pesan'; // pesan singkat yang dibawa melewati muat ulang
export const ambilPesan = () => { try { const x = JSON.parse(sessionStorage.getItem(PESAN) || 'null'); sessionStorage.removeItem(PESAN); return x || {}; } catch { return {}; } };
export function muatUlang(pesan = {}, alamat = location.hash) { try { sessionStorage.setItem(PESAN, JSON.stringify(pesan)); } catch { /* tanpa pesan */ } if (alamat !== location.hash) history.replaceState(null, '', alamat); location.reload(); }
export const wajah = n => { const a = n.match(/\d{1,2}$/)?.[0] || ''; return `<i class="muka-akun${a ? ' angka-akun' : ''}" aria-hidden="true">${esc(([...n][0]?.toUpperCase() || '?') + a)}</i>`; }; // Teman1 dan Teman10 tetap mudah dibedakan
const daftarSini = a => `<ul class="akun-pilih">${a.map(x => `<li><button type="button" data-a="pakaiAkun" data-j="${esc(x.j)}">${wajah(x.n)}<span><b>${esc(x.n)}</b>${x.n === x.u ? '' : `<small>${esc(x.u)}</small>`}</span>${ikon('kanan')}</button></li>`).join('')}</ul>`;
export function halPintu(main, { sebab, u, isian }, lanjut) { // u = nama akun yang diisikan lebih dulu, isian = kolomnya langsung tampil walau ada akun lain di sini
  const lain = akunSini(), tunda = /luring$/.test(sebab), sembunyi = lain.length && !sebab && !isian;
  main.innerHTML = `<div class="masuk"><div class="masuk-isi">
    ${dokterPapan('<g transform="translate(147 121)" fill="none" stroke="#0b2b2e" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><use href="#i-kunci" width="26" height="26"/></g>')}
    <h1 class="merek-besar">${MEREK}</h1><p>${sembunyi ? 'Pilih akun yang mau dipakai.' : lain.length ? 'Pilih akun, atau masuk dengan akun lain.' : 'Masuk dengan akunmu.'}</p>${lain.length ? daftarSini(lain) : ''}
    ${sembunyi ? '<button type="button" class="tb" id="p-buka">Masuk akun lain</button>' : ''}
    <form id="pintu" class="atur" ${sembunyi ? 'hidden' : ''}><p class="info salah" id="p-salah" role="alert" ${sebab ? '' : 'hidden'}>${SEBAB[sebab] || ''}</p>${tunda ? '<button type="button" class="tb tinta" data-a="cobaLagi">Coba lagi</button>' : `
      <label>Nama akun<input id="p-nama" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="80" value="${esc(u || '')}"></label>
      <div class="sandi"><label>Kata sandi<input id="p-sandi" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="120" aria-describedby="p-salah"></label><button type="button" data-a="lihatSandi" aria-pressed="false">Lihat</button></div>
      <button class="tb tinta">Masuk</button>`}</form>
    <p class="kecil">Belum punya akun? Minta ke pengelola web ini.${petunjukIphone()}</p></div></div>`;
  $('#p-buka')?.addEventListener('click', e => { e.target.remove(); const f = $('#pintu'); f.hidden = false; f.scrollIntoView({ block: 'end' }); $('#p-nama').focus({ preventScroll: true }); }); if (tunda) return addEventListener('online', () => location.reload(), { once: true });
  $('#pintu').onsubmit = async e => {
    e.preventDefault(); const n = $('#p-nama'), s = $('#p-sandi'), t = $('#pintu .tb'), p = $('#p-salah'); if (t.disabled) return;
    let u = n.value.trim(), v = s.value.trim(); if (!v && depanKode(u)) v = u; if (depanKode(v) && (!u || u === v)) u = depanKode(v); // kode lama yang ditulis utuh, NAMA-XXXX-XXXX-XXXX, tetap diterima
    if (!u) return n.focus(); if (!v) return s.focus();
    t.disabled = true; t.innerHTML = '<span class="putar"></span>Memeriksa'; p.hidden = true; let r; try { r = /ANA1\./.test(u + v) ? 'progres' : await masuk(u, v); } catch { r = 'luring'; }
    if (r === 'ya') return muatUlang({ halo: 1 }); if (r === 'langsung') return lanjut(); t.disabled = false; t.textContent = 'Masuk'; p.textContent = SEBAB[r]; p.hidden = false; const f = r === 'nama' ? n : s; f.focus(); f.select();
  };
}

/* ---------- Layar masuk: menulis papan nama ---------- */
export function halMasuk(main, lanjut, tamu) { // tamu = datang dari tautan tantangan, cukup memakai nama
  const google = adaGoogle && !tamu && adaVideo(), sapa = S.profil.nama || aku()?.n || ''; // akun Google hanya untuk akun yang boleh membuka daftar video
  main.innerHTML = `<div class="masuk"><div class="masuk-isi">
    ${dokterPapan('<text id="papan" x="160" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#0b2b2e">?</text>')}
    <h1 class="merek-besar">${MEREK}</h1><p>Teman koas menuju UKNPDPD dan OSCE.</p>
    <form id="masuk" class="atur"><label>Siapa namamu?<input id="m-nama" autocomplete="given-name" maxlength="18" placeholder="Nama panggilan" value="${esc(sapa)}"></label>
      <fieldset class="pilih-dok"><legend>Pilih tokohmu</legend>${pilihanDokter()}</fieldset>
      ${MANDIRI ? `<details class="kode"><summary>Punya kode progres dari perangkat lain?</summary><label>Kode progres<textarea id="m-kode" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tempel di sini"></textarea></label></details>` : ''}
      <button class="tb utama">Mulai</button><p class="kecil" style="text-align:center;margin-top:10px">Cukup sekali, dan bisa diganti kapan saja.</p></form>
    ${google ? '<button type="button" class="tb google" data-a="masukGoogle">Masuk dengan Google</button><p class="kecil">Khusus akun pemilik web ini. Progres ikut ke semua perangkat dan video diputar langsung di sini.</p>' : ''}</div></div>`;
  const i = $('#m-nama'), tulis = () => { const n = rapi(i.value), p = $('#papan'); p.textContent = n || '?'; p.setAttribute('font-size', n.length > 13 ? 9.5 : n.length > 9 ? 12 : 17); }; i.oninput = tulis; tulis();
  $$('.pilih-dok input').forEach(x => { x.onchange = () => $('#m-dok').setAttribute('href', `#${x.value}`); });
  $('#masuk').onsubmit = async e => {
    e.preventDefault(); const k = $('#m-kode')?.value.trim() || '';
    if (k) try { pasangCadangan(await dariTeks(k)); } catch { return kabar('Kode progresnya tidak lengkap. Salin ulang dari perangkat lama.'); }
    const n = (k && i.value === sapa ? S.profil.nama : rapi(i.value)) || S.profil.nama; if (!n) { i.focus(); return kabar('Tulis nama panggilanmu dulu.'); } // nama di progres lama didahulukan dari nama bawaan akun
    S.profil.nama = n; S.profil.dok = $('.pilih-dok input:checked')?.value || dokter(); simpan('profil'); lanjut(); kabar(`Halo, ${n}.`);
  };
}

/* ---------- Pindah perangkat ---------- */
const bita = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const keTeks = async o => { // dipadatkan supaya muat disalin
  const j = new TextEncoder().encode(JSON.stringify(o)), z = new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let s = ''; for (let i = 0; i < z.length; i += 8192) s += String.fromCharCode(...z.subarray(i, i + 8192)); return 'ANA1.' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const dariTeks = async t => {
  const m = String(t).replace(/\s+/g, '').match(/ANA1\.([\w-]+)/); if (!m) throw 0;
  return JSON.parse(await new Response(new Blob([bita(m[1].replace(/-/g, '+').replace(/_/g, '/'))]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
};
export async function salinTeks(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* cara lama untuk bingkai yang membatasi papan klip */ }
  const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; ($('#lembar').open ? $('#lembar') : document.body).append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* tidak didukung */ } a.remove(); return ok;
}
const kodeCadangan = () => keTeks({ v: 1, ...S }); // data masuk tidak ikut: di perangkat baru tetap masuk dengan akunnya
const utuh = t => t && typeof t.j === 'string' && R.stase.some(s => s.id === t.st) && [t.k, t.jebak, t.d, t.s, t.cari].every(Array.isArray) && t.k.every(k => typeof k?.[0] === 'string' && Array.isArray(k[1])) && [...t.d, ...t.s].every(q => typeof q?.[0] === 'string' && Array.isArray(q[1]) && q[1].length > 3 && typeof q[2] === 'string');
const bersih = (o, d = 0) => typeof o === 'number' && isFinite(o) || typeof o === 'boolean' ? o : typeof o === 'string' ? o.slice(0, 9000).replace(/[<>"'&]/g, '') : Array.isArray(o) && d < 5 ? o.slice(0, 400).map(v => bersih(v, d + 1)) : o && typeof o === 'object' && d < 5 ? Object.fromEntries(Object.entries(o).filter(([k]) => /^[\w.-]{1,60}$/.test(k)).map(([k, v]) => [k, bersih(v, d + 1)])) : 0;
export function pasangCadangan(x) { // catatan terbaru menang, sama seperti saat dua perangkat bertemu
  if (!x || typeof x !== 'object' || !x.profil || !x.topik) throw 0; const { kartuku = {}, buatan = {} } = x; x = { ...bersih(x), kartuku, buatan }; // teks kartu dan topik buatan dibiarkan utuh, selalu di-escape saat tampil
  for (const k of CATATAN) for (const id in x[k] || {}) { const a = S[k][id], b = x[k][id]; if (!b || typeof b !== 'object') continue; if (k === 'hari') { const m = S.hari[id] ||= { s: 0, b: 0, m: 0, x: 0 }; for (const f of ['s', 'b', 'm', 'x', 'k']) if ((+b[f] || 0) > (m[f] || 0)) m[f] = +b[f]; } else if (!a || (+b.t || 0) > (a.t || 0)) S[k][id] = { ...b, ...(a?.l && !b.l ? { l: a.l } : {}) }; }
  for (const id in x.buatan || {}) if (/^x[a-z]+\d+$/.test(id) && !S.buatan[id] && utuh(x.buatan[id])) simpanBuatan({ ...x.buatan[id], id });
  for (const id in x.kartuku || {}) if (/^my\w+$/.test(id) && x.kartuku[id]?.f && x.kartuku[id]?.b) S.kartuku[id] ||= { ...x.kartuku[id], u: undefined };
  const p = x.profil; for (const k of ['stase', 'menit', 'cbt', 'osce', 'renc', 'dok', 'paraf', 'tulis']) if (p[k] && (k === 'stase' ? R.stase.some(s => s.id === p[k]) : true)) S.profil[k] = p[k]; if (!S.profil.nama && p.nama) S.profil.nama = rapi(p.nama);
  if (Array.isArray(p.sim)) { const m = new Map([...S.profil.sim, ...p.sim].map(s => [s.t, s])); S.profil.sim = [...m.values()].slice(-30); } simpan('profil', ...CATATAN);
}
/* Tautan pindahan dari app lama: progres dibawa di alamatnya, tidak lewat server */
const WEB = 'https://futuredocan.github.io/';
export async function terimaPindahan(isi) {
  let x; try { x = await dariTeks(decodeURIComponent(isi)); if (!x.profil || !x.topik) throw 0; } catch { return kabar('Tautan pindahannya tidak lengkap. Ulangi dari app lama.'); }
  lembar('Masukkan progres lama?', `<p>Tautan ini membawa progres${x.profil.nama ? ` atas nama <b>${esc(rapi(x.profil.nama))}</b>` : ''}: ${Object.values(x.topik).filter(t => t?.l).length} topik lulus dan ${Object.keys(x.kartu || {}).length} flashcard. Catatan yang lebih baru tetap dipakai.</p><div class="baris"><button class="tb utama" data-a="pakaiPindahan">Masukkan</button><button class="tb" data-a="tutupLembar">Jangan</button></div>`); titipan = x;
}
let titipan = null;
export async function masukDariPindahan(isi) { // perangkat baru: nama dan progres langsung dipakai, tanpa masuk lagi
  try { const x = await dariTeks(decodeURIComponent(isi)); if (!rapi(x.profil?.nama || '')) return false; pasangCadangan(x); return true; } catch { return false; }
}
let ajakan = null; if (MANDIRI) addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajakan = e; });
Object.assign(AKSI, {
  pasang: () => { if (ajakan) { ajakan.prompt(); ajakan = null; return; } lembar('Pasang di layar utama', `<ol class="cara-pasang">${(iphone ? ['Buka futuredocan.github.io di Safari.', 'Tekan tombol Bagikan.', 'Pilih Tambah ke Layar Utama, lalu Tambah.'] : ['Buka futuredocan.github.io di Chrome.', 'Tekan menu titik tiga di kanan atas.', 'Pilih Tambahkan ke layar utama atau Instal aplikasi.']).map(x => `<li>${x}</li>`).join('')}</ol><p class="kecil">${iphone ? 'Di iPhone, ikon ini punya simpanan sendiri, jadi kamu perlu masuk sekali lagi dari ikonnya. Salin juga kode progresmu lewat Pindah perangkat, lalu tempel setelah masuk.' : 'Progres dan namamu tetap sama, dan app bisa dibuka tanpa internet.'}</p>${iphone ? '<button class="tb tinta" data-a="pindahHp">Salin kode progres</button>' : ''}`); },
  gantiNama: () => { lembar('Nama dan tokoh', `<form id="ganti" class="atur"><label>Nama panggilan<input id="g-nama" maxlength="18" value="${esc(S.profil.nama)}"></label><fieldset class="pilih-dok"><legend>Tokohmu</legend>${pilihanDokter()}</fieldset><button class="tb utama">Simpan</button></form><p class="kecil">Progresmu tetap sama.</p>`); $('#ganti').onsubmit = e => { e.preventDefault(); const n = rapi($('#g-nama').value); if (!n) return kabar('Namanya masih kosong.'); S.profil.nama = n; S.profil.dok = $('#ganti .pilih-dok input:checked').value; simpan('profil'); $('#lembar').close(); dispatchEvent(new HashChangeEvent('hashchange')); kabar(`Tersimpan, ${n}.`); }; },
  akunku: () => {
    const a = aku(), lain = akunSini(); if (!a) return AKSI.gantiNama(); const safari = iphone && !terpasang();
    lembar('Akun', `<div class="akun-kepala">${wajah(nama())}<p><b>${esc(nama())}</b><br><span class="kecil">${esc(a.u)}. ${a.kelola || !a.h ? 'Tetap masuk sampai kamu keluar sendiri.' : `Masuk ulang ${new Date(a.t + a.h * 864e5).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}.`}</span></p></div>${safari ? '<p class="kecil">Safari bisa menghapus data web yang 7 hari tidak dibuka. Pasang di layar utama supaya kamu tidak keluar sendiri.</p>' : ''}
      ${a.kelola ? '<button class="tb utama" data-a="keKelola">Kelola akun</button>' : ''}<div class="baris"><button class="tb kecilan" data-a="gantiNama">Nama dan tokoh</button>${safari ? '<button class="tb kecilan" data-a="pasang">Pasang di layar utama</button>' : ''}</div>
      <hr>${lain.length ? `<h3>Akun lain di perangkat ini</h3>${daftarSini(lain)}` : ''}<button class="tb" data-a="tambahAkun">Masuk akun lain</button><button class="tb" data-a="tanyaKeluar">Keluar dari akun ini</button>`);
  },
  keKelola: () => { $('#lembar').close(); location.hash = 'akun'; },
  tanyaKeluar: () => { const a = aku(); lembar('Keluar dari akun ini?', `<p>Progres <b>${esc(a.u)}</b> tetap tersimpan di perangkat ini, dan muncul lagi saat akun ini masuk lagi di sini. Pastikan kata sandinya sudah kamu catat${a.kelola ? ', karena tanpa sandi ini semua akun lain juga tidak bisa diatur' : ''}.</p>${a.kelola ? '<button class="teks-tb" data-a="keKelola">Lihat sandinya di Kelola akun</button>' : ''}<div class="baris"><button class="tb utama" data-a="yakinKeluar">Keluar</button><button class="tb" data-a="tutupLembar">Batal</button></div>`); },
  yakinKeluar: () => { simpan(); keluar(); muatUlang({}, '#hari'); }, tambahAkun: () => { simpan(); pakaiAkun(''); muatUlang({ isian: 1 }, '#hari'); }, pakaiAkun: d => { pakaiAkun(d.j); muatUlang({ halo: 1 }, '#hari'); }, cobaLagi: () => location.reload(),
  lihatSandi: (d, b) => { const i = b.parentElement.querySelector('input'), buka = i.type === 'password'; i.type = buka ? 'text' : 'password'; b.textContent = buka ? 'Tutup' : 'Lihat'; b.setAttribute('aria-pressed', buka); i.focus(); },
  pindahHp: async () => {
    lembar('Pindah perangkat', `<p>Salin kode ini, buka ${'Anamnesis'} di perangkat baru, lalu tempel di menu yang sama. Semua progres ikut.</p><textarea id="cad" rows="3" readonly aria-label="Kode progres">Menyiapkan kode</textarea><button class="tb utama" data-a="salinCadangan">Salin kode progres</button><hr><label>Punya kode dari perangkat lain?<textarea id="cad-masuk" rows="3" placeholder="Tempel di sini"></textarea></label><button class="tb" data-a="pakaiCadangan">Masukkan progres</button>`);
    try { const k = await kodeCadangan(); if ($('#cad')) $('#cad').value = k; } catch { if ($('#cad')) $('#cad').value = 'Peramban ini belum mendukung. Coba perbarui dulu.'; }
  },
  pakaiPindahan: async () => { try { pasangCadangan(titipan); titipan = null; $('#lembar').close(); dispatchEvent(new HashChangeEvent('hashchange')); kabar('Progres lama sudah masuk.'); } catch { kabar('Progresnya tidak bisa dibaca.'); } },
  keWeb: async () => { lembar('Pindah ke web sendiri', `<p>Progresmu ikut terbawa. Setelah ini pakai alamat barunya saja.</p><div id="ke-web" class="proses"><span class="putar"></span>Menyiapkan</div>`); try { const k = await kodeCadangan(); if ($('#ke-web')) $('#ke-web').outerHTML = `<a class="tb utama" href="${WEB}#pindah=${k}" target="_blank" rel="noopener">Buka ${WEB.replace(/^https:\/\/|\/$/g, '')}</a><p>Atau pakai cara manual: salin kode ini, buka webnya, lalu tempel di <b>Punya kode</b> saat masuk.</p><textarea id="cad" rows="2" readonly aria-label="Kode progres">${k}</textarea><button class="tb" data-a="salinCadangan">Salin kode progres</button>`; } catch { if ($('#ke-web')) $('#ke-web').textContent = 'Peramban ini belum mendukung. Coba perbarui dulu.'; } },
  salinCadangan: async () => kabar(await salinTeks($('#cad').value) ? 'Kode progres tersalin.' : 'Tekan lama teksnya, lalu salin.'),
  pakaiCadangan: async () => { try { pasangCadangan(await dariTeks($('#cad-masuk').value)); $('#lembar').close(); dispatchEvent(new HashChangeEvent('hashchange')); kabar('Progres sudah masuk.'); } catch { kabar('Kodenya tidak lengkap. Salin ulang dari perangkat lama.'); } }
});
