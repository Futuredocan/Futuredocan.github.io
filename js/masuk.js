// Masuk sekali dengan nama sendiri, ganti nama, serta memindahkan progres antarperangkat.
import { $, $$, esc, AKSI, R, S, CATATAN, MANDIRI, DOKTER, dokter, simpan, simpanBuatan, lembar, kabar, adaVideo } from './inti.js';
import { adaGoogle } from './google.js';
import { bukaPintu, lupakanKunci, pemilikKode } from './kunci.js';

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

/* ---------- Pintu: web terkunci sampai kode pribadinya cocok ---------- */
const SEBAB = { salah: 'Kodenya belum cocok. Cek lagi huruf dan angkanya.', ganti: 'Kode yang dulu dipakai di sini sudah diganti. Masukkan kode yang baru.', progres: 'Itu kode progres. Masukkan kode masukmu dulu, kode progresnya dipakai setelah ini.', luring: 'Butuh internet untuk membuka pertama kali. Periksa koneksi, lalu coba lagi.' };
export function halPintu(main, sebab, lanjut) {
  main.innerHTML = `<div class="masuk"><div class="masuk-isi">
    ${dokterPapan('<g transform="translate(147 121)" fill="none" stroke="#0b2b2e" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><use href="#i-kunci" width="26" height="26"/></g>')}
    <h1 class="merek-besar">${MEREK}</h1><p>Web ini khusus pemegang kode.</p>
    <form id="pintu" class="atur"><label>Kode masukmu<input id="p-kode" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="80" placeholder="NAMA-XXXX-XXXX-XXXX" aria-describedby="p-salah"></label><p class="info salah" id="p-salah" role="alert" ${sebab ? '' : 'hidden'}>${SEBAB[sebab] || ''}</p>
      <button class="tb tinta">Buka</button><p class="kecil" style="text-align:center;margin-top:10px">Cukup sekali di perangkat ini.${S.profil.nama ? ' Progresmu tetap tersimpan.' : petunjukIphone()}</p></form></div></div>`;
  $('#pintu').onsubmit = async e => {
    e.preventDefault(); const i = $('#p-kode'), t = $('#pintu button'), p = $('#p-salah'), v = i.value.trim(); if (!v || t.disabled) return i.focus();
    t.disabled = true; t.innerHTML = '<span class="putar"></span>Membuka'; p.hidden = true; let r; try { r = /ANA1\./.test(v) ? 'progres' : await bukaPintu(v) || 'salah'; } catch { r = 'luring'; }
    if (r === true) { await lanjut(); const n = S.profil.nama || pemilikKode(); return kabar(n ? `Terbuka. Halo, ${n}.` : 'Terbuka.'); } t.disabled = false; t.textContent = 'Buka'; p.textContent = SEBAB[r]; p.hidden = false; i.focus(); i.select();
  };
}

/* ---------- Layar masuk: menulis papan nama ---------- */
export function halMasuk(main, lanjut, tamu) { // tamu = datang dari tautan tantangan, cukup memakai nama
  const google = adaGoogle && !tamu && adaVideo(); // akun Google hanya untuk pemegang kode penuh
  main.innerHTML = `<div class="masuk"><div class="masuk-isi">
    ${dokterPapan('<text id="papan" x="160" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#0b2b2e">?</text>')}
    <h1 class="merek-besar">${MEREK}</h1><p>Teman koas menuju UKNPDPD dan OSCE.</p>
    <form id="masuk" class="atur"><label>Siapa namamu?<input id="m-nama" autocomplete="given-name" maxlength="18" placeholder="Nama panggilan" value="${esc(S.profil.nama || pemilikKode())}"></label>
      <fieldset class="pilih-dok"><legend>Pilih tokohmu</legend>${pilihanDokter()}</fieldset>
      ${MANDIRI ? `<details class="kode"><summary>Punya kode progres dari perangkat lain?</summary><label>Kode progres<textarea id="m-kode" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tempel di sini"></textarea></label></details>` : ''}
      <button class="tb utama">Masuk</button><p class="kecil" style="text-align:center;margin-top:10px">Cukup sekali. Namamu tersimpan di ${MANDIRI ? 'perangkat ini' : 'akunmu'}, tidak perlu masuk lagi.${petunjukIphone()}</p></form>
    ${google ? '<button type="button" class="tb google" data-a="masukGoogle">Masuk dengan Google</button><p class="kecil">Khusus akun pemilik web ini. Progres ikut ke semua perangkat dan video diputar langsung di sini.</p>' : ''}</div></div>`;
  const i = $('#m-nama'), tulis = () => { const n = rapi(i.value), p = $('#papan'); p.textContent = n || '?'; p.setAttribute('font-size', n.length > 13 ? 9.5 : n.length > 9 ? 12 : 17); }; i.oninput = tulis; tulis();
  $$('.pilih-dok input').forEach(x => { x.onchange = () => $('#m-dok').setAttribute('href', `#${x.value}`); });
  $('#masuk').onsubmit = async e => {
    e.preventDefault(); const k = $('#m-kode')?.value.trim() || '';
    if (k) try { pasangCadangan(await dariTeks(k)); } catch { return kabar('Kode progresnya tidak lengkap. Salin ulang dari perangkat lama.'); }
    const n = (k && i.value === pemilikKode() ? S.profil.nama : rapi(i.value)) || S.profil.nama; if (!n) { i.focus(); return kabar('Tulis nama panggilanmu dulu.'); } // nama di progres lama didahulukan dari nama bawaan kode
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
const kodeCadangan = () => keTeks({ v: 1, ...S }); // kode masuk tidak ikut: tiap perangkat dibuka dengan kodenya sendiri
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
  pasang: () => { if (ajakan) { ajakan.prompt(); ajakan = null; return; } lembar('Pasang di layar utama', `<ol class="cara-pasang">${(iphone ? ['Buka futuredocan.github.io di Safari.', 'Tekan tombol Bagikan.', 'Pilih Tambah ke Layar Utama, lalu Tambah.'] : ['Buka futuredocan.github.io di Chrome.', 'Tekan menu titik tiga di kanan atas.', 'Pilih Tambahkan ke layar utama atau Instal aplikasi.']).map(x => `<li>${x}</li>`).join('')}</ol><p class="kecil">${iphone ? 'Di iPhone, ikon ini punya simpanan sendiri, jadi kode masukmu diminta sekali lagi. Salin juga kode progresmu lewat Pindah perangkat, lalu tempel saat masuk dari ikonnya.' : 'Progres dan namamu tetap sama, dan app bisa dibuka tanpa internet.'}</p>${iphone ? '<button class="tb tinta" data-a="pindahHp">Salin kode progres</button>' : ''}`); },
  gantiNama: () => { lembar('Nama dan tokoh', `<form id="ganti" class="atur"><label>Nama panggilan<input id="g-nama" maxlength="18" value="${esc(S.profil.nama)}"></label><fieldset class="pilih-dok"><legend>Tokohmu</legend>${pilihanDokter()}</fieldset><button class="tb utama">Simpan</button></form><p class="kecil">Progresmu tetap sama.</p>`); $('#ganti').onsubmit = e => { e.preventDefault(); const n = rapi($('#g-nama').value); if (!n) return kabar('Namanya masih kosong.'); S.profil.nama = n; S.profil.dok = $('#ganti .pilih-dok input:checked').value; simpan('profil'); $('#lembar').close(); dispatchEvent(new HashChangeEvent('hashchange')); kabar(`Tersimpan, ${n}.`); }; },
  kunciLagi: () => lembar('Kunci di perangkat ini?', '<p>Kode masukmu akan diminta lagi saat web ini dibuka. Progresmu tetap tersimpan.</p><div class="baris"><button class="tb utama" data-a="yakinKunci">Kunci sekarang</button><button class="tb" data-a="tutupLembar">Batal</button></div>'),
  yakinKunci: () => { lupakanKunci(); location.hash = 'hari'; location.reload(); },
  pindahHp: async () => {
    lembar('Pindah perangkat', `<p>Salin kode ini, buka ${'Anamnesis'} di perangkat baru, lalu tempel di menu yang sama. Semua progres ikut.</p><textarea id="cad" rows="3" readonly aria-label="Kode progres">Menyiapkan kode</textarea><button class="tb utama" data-a="salinCadangan">Salin kode progres</button><hr><label>Punya kode dari perangkat lain?<textarea id="cad-masuk" rows="3" placeholder="Tempel di sini"></textarea></label><button class="tb" data-a="pakaiCadangan">Masukkan progres</button>`);
    try { const k = await kodeCadangan(); if ($('#cad')) $('#cad').value = k; } catch { if ($('#cad')) $('#cad').value = 'Peramban ini belum mendukung. Coba perbarui dulu.'; }
  },
  pakaiPindahan: async () => { try { pasangCadangan(titipan); titipan = null; $('#lembar').close(); dispatchEvent(new HashChangeEvent('hashchange')); kabar('Progres lama sudah masuk.'); } catch { kabar('Progresnya tidak bisa dibaca.'); } },
  keWeb: async () => { lembar('Pindah ke web sendiri', `<p>Progresmu ikut terbawa. Setelah ini pakai alamat barunya saja.</p><div id="ke-web" class="proses"><span class="putar"></span>Menyiapkan</div>`); try { const k = await kodeCadangan(); if ($('#ke-web')) $('#ke-web').outerHTML = `<a class="tb utama" href="${WEB}#pindah=${k}" target="_blank" rel="noopener">Buka ${WEB.replace(/^https:\/\/|\/$/g, '')}</a><p>Atau pakai cara manual: salin kode ini, buka webnya, lalu tempel di <b>Punya kode</b> saat masuk.</p><textarea id="cad" rows="2" readonly aria-label="Kode progres">${k}</textarea><button class="tb" data-a="salinCadangan">Salin kode progres</button>`; } catch { if ($('#ke-web')) $('#ke-web').textContent = 'Peramban ini belum mendukung. Coba perbarui dulu.'; } },
  salinCadangan: async () => kabar(await salinTeks($('#cad').value) ? 'Kode progres tersalin.' : 'Tekan lama teksnya, lalu salin.'),
  pakaiCadangan: async () => { try { pasangCadangan(await dariTeks($('#cad-masuk').value)); $('#lembar').close(); dispatchEvent(new HashChangeEvent('hashchange')); kabar('Progres sudah masuk.'); } catch { kabar('Kodenya tidak lengkap. Salin ulang dari perangkat lama.'); } }
});
