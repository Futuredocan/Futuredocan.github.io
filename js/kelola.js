// Kelola akun, khusus pengelola: membuat, mematikan, mengeluarkan, dan mengganti sandi akun. Buku akunnya terenkripsi di data/akun.json,
// dan perubahan disimpan ke repo web ini lewat GitHub memakai kunci milik pengelola sendiri, yang hanya ada di perangkat ini.
import { $, esc, ikon, AKSI, lembar, kabar } from './inti.js';
import { GITHUB } from './rumah.js';
import { aku, kunciBuku, laci, daftarAkun, masukLangsung, siapkanDiri, segarkanDiri } from './kunci.js';
import { bungkus, lepas, susun, akunBaru, kunciAkun, idKunci, sandiBaru, namaAkun, lemah } from './sandi.js';
import { wajah, salinTeks, muatUlang } from './masuk.js';

let B = null, D = null, T = null, antre = [], jalan = false, kata = ['', '']; // B buku akun yang tampil, D daftar yang terakhir terpasang, T kunci GitHub, antre perubahan yang belum tersimpan
const SIMPANAN = 'anamnesis-github', ALAMAT = `https://api.github.com/repos/${GITHUB}/contents/data/akun.json`, REPO = GITHUB.split('/')[1], WEB = `${location.origin}${location.pathname}`;
const BUAT_KUNCI = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({ name: 'Kelola akun Anamnesis', description: 'Dipakai halaman Kelola akun untuk menyimpan daftar akun.', target_name: GITHUB.split('/')[0], expires_in: 366, contents: 'write' })}`;
const GALAT = { luring: 'Tidak ada internet.', kunci: 'Kunci GitHub-nya salah atau sudah habis masa berlakunya. Buat yang baru, lalu tempel.', izin: `Kunci GitHub-nya belum boleh mengubah web ini. Pastikan kamu memilih repo ${REPO} saat membuatnya.`, bentrok: 'Ada perubahan lain di saat yang sama. Coba lagi.', sibuk: 'GitHub sedang sibuk. Tunggu sebentar, lalu coba lagi.' };
const jeda = ms => new Promise(r => setTimeout(r, ms)), cari = (j, b = B) => b.a.find(o => o.j === j), diriku = o => o.j === aku().j, diHalaman = () => location.hash === '#akun' && !!$('#ka-daftar');
const HARI = [[1, '1 hari'], [7, '7 hari'], [30, '30 hari'], [90, '90 hari'], [0, 'Tidak pernah']], pilihHari = (h, id) => `<select id="${id}">${HARI.map(([n, t]) => `<option value="${n}" ${n === h ? 'selected' : ''}>${t}</option>`).join('')}</select>`;

/* ---------- Menyimpan ke GitHub ---------- */
async function git(kunci, badan) {
  const c = new AbortController(), w = setTimeout(() => c.abort(), 25000); let r; try { r = await fetch(badan ? ALAMAT : `${ALAMAT}?ref=main`, { cache: 'no-store', signal: c.signal, method: badan ? 'PUT' : 'GET', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${kunci}`, ...(badan ? { 'Content-Type': 'application/json' } : {}) }, body: badan && JSON.stringify(badan) }); } catch { throw { code: 'luring' }; } finally { clearTimeout(w); }
  if (r.ok) return r.json(); const t = await r.text().catch(() => ''); throw { code: r.status === 401 ? 'kunci' : /rate limit|abuse/i.test(t) ? 'sibuk' : r.status === 403 || r.status === 404 ? 'izin' : r.status === 409 || r.status === 422 ? 'bentrok' : 'sibuk' };
}
const dariGit = async kunci => { const x = await git(kunci); return { sha: x.sha, d: JSON.parse(atob(x.content.replace(/\s/g, ''))) }; };
async function simpanKe(kunci, kerja) { // perubahan selalu diterapkan pada daftar terbaru; bila ada yang menyimpan bersamaan, diulang dari awal
  for (let i = 0; ; i++) {
    const { sha, d } = await dariGit(kunci), b = await lepas(kunciBuku(), d.m); for (const f of kerja) f(b); const baru = await susun(b, kunciBuku(), d), s = b.a.find(diriku);
    if ((await lepas(s.k, baru.a[s.i][0])).m !== kunciBuku()) throw { code: 'sibuk' }; siapkanDiri(s); // tidak pernah menyimpan daftar yang mengunci pengelolanya sendiri
    try { await git(kunci, { message: 'Atur akun', content: btoa(JSON.stringify(baru)), sha, branch: 'main' }); } catch (e) {
      if (e.code === 'bentrok' && i < 5) { await jeda(500 * (i + 1)); continue; } if (!/luring|sibuk/.test(e.code)) throw e; await jeda(1000); if ((await dariGit(kunci).catch(() => null))?.d.m !== baru.m) throw e; // jawabannya hilang di jalan, padahal mungkin sudah tersimpan
    }
    segarkanDiri(s, baru.a[s.i], baru.r); return [b, baru];
  }
}
function ubah(f, t) { if (!T) { sambungDulu(); return false; } f(B); f.kabar = t; antre.push(f); daftar(); kirim(); return true; } // t baru dikatakan setelah benar-benar tersimpan
async function kirim() {
  if (jalan) return; jalan = true;
  while (antre.length) {
    const kerja = antre; antre = []; status('simpan', 'Menyimpan');
    try { [B, D] = await simpanKe(T, kerja); for (const f of antre) f(B); daftar(); const t = kerja.filter(f => f.kabar).at(-1)?.kabar; if (t) kabar(t); } catch (e) { antre = [...kerja, ...antre]; jalan = false; if (e.code === 'kunci') putus(); return status('gagal', `Belum tersimpan. ${GALAT[e.code] || GALAT.sibuk}`); }
  }
  jalan = false; tungguTayang(D.r);
}
async function tungguTayang(r) { // GitHub butuh sebentar untuk memasang daftar yang baru
  status('simpan', 'Tersimpan. Berlaku sekitar 1 menit lagi.');
  for (let i = 0; i < 50; i++) { await jeda(6000); if (jalan || D.r !== r) return; const d = await daftarAkun().catch(() => null); if (d?.r >= r) return status('beres', 'Sudah berlaku. Perangkat yang sedang terbuka ikut paling lama 3 menit.'); }
  status('', 'Tersimpan. Webnya masih diperbarui GitHub, biasanya tidak lama lagi.');
}
function status(...k) { if (k.length) kata = k; const p = $('#ka-status'); if (!p) return; p.hidden = !kata[1]; p.className = `akun-status ${kata[0]}`; p.innerHTML = `${kata[0] === 'simpan' ? '<span class="putar"></span>' : kata[0] === 'beres' ? ikon('cek') : ''}<span>${esc(kata[1])}</span>${kata[0] === 'gagal' ? `<button class="teks-tb" data-a="${T ? 'kaUlangi' : 'kaSambung'}">${T ? 'Coba lagi' : 'Sambungkan'}</button>` : ''}`; }
const putus = () => { T = null; try { localStorage.removeItem(laci(SIMPANAN)); } catch { /* diblokir */ } };
addEventListener('beforeunload', e => { if (jalan || antre.length) e.preventDefault(); });

/* ---------- Halaman ---------- */
const urut = a => [...a].sort((p, q) => q.m - p.m || p.n.localeCompare(q.n, 'id', { numeric: true })), ket = o => [o.u, diriku(o) ? 'akunmu' : '', !diriku(o) && o.v ? 'dengan video' : '', o.x ? 'dimatikan' : ''].filter(Boolean).join(', ');
const saklar = (o, a, on, label) => `<button type="button" class="saklar" role="switch" aria-checked="${on}" aria-label="${esc(label)}" data-a="${a}" data-j="${esc(o.j)}"><i></i></button>`;
function daftar() {
  if (!diHalaman()) return; const q = ($('#ka-cari')?.value || '').trim().toLowerCase(), a = urut(B.a).filter(o => !q || `${o.n} ${o.u}`.toLowerCase().includes(q)), lain = B.a.filter(o => !diriku(o)), mati = lain.filter(o => o.x).length;
  $('#ka-jumlah').textContent = `${B.a.length} akun, ${mati ? `${mati} dimatikan` : 'semuanya aktif'}.`;
  $('#ka-daftar').innerHTML = a.map(o => `<li class="${o.x ? 'mati' : ''}"><button type="button" class="akun-baris" data-a="kaRinci" data-j="${esc(o.j)}">${wajah(o.n)}<span><b>${esc(o.n)}</b><small>${esc(ket(o))}</small></span></button>${diriku(o) ? '' : saklar(o, 'kaSaklar', !o.x, `Akun ${o.n} aktif`)}</li>`).join('') || '<li><p>Tidak ada akun dengan nama itu.</p></li>';
  $('#ka-semua').innerHTML = lain.length > 1 ? `<button class="tb kecilan" data-a="kaSemua" data-x="${mati === lain.length ? 'nyala' : 'mati'}">${mati === lain.length ? 'Nyalakan semua' : 'Matikan semua'}</button>${mati === lain.length ? '' : '<button class="tb kecilan" data-a="kaSemua" data-x="ulang">Keluarkan semua</button>'}` : '';
}
const SEMUA = { // judul, penjelasan, tombol, pesan setelah tersimpan, perubahannya
  mati: ['Matikan semua akun?', 'Semua akun selain akunmu keluar dan tidak bisa dipakai masuk sampai dinyalakan lagi.', 'Matikan semua', 'Semua akun selain akunmu dimatikan.', o => { if (!o.x) { o.x = 1; o.e++; } }],
  nyala: ['Nyalakan semua akun?', 'Semua akun bisa dipakai lagi. Pemiliknya perlu masuk ulang.', 'Nyalakan semua', 'Semua akun dinyalakan lagi.', o => { o.x = 0; }],
  ulang: ['Keluarkan semua akun?', 'Semua akun selain akunmu harus masuk ulang dengan sandi yang sama.', 'Keluarkan semua', 'Semua akun selain akunmu harus masuk ulang.', o => { if (!o.x) o.e++; }]
};
const ajakan = () => `<div class="akun-sambung"><h2>Sambungkan sekali dulu</h2><p>Supaya perubahan bisa disimpan dari perangkat ini, web butuh kunci dari akun GitHub-mu. Kira-kira 2 menit.</p><button class="tb tinta" data-a="kaSambung">Sambungkan GitHub</button></div>`;
export async function halKelola(main) {
  if (!T) try { const s = localStorage.getItem(laci(SIMPANAN)); if (s) T = (await lepas(kunciBuku(), s)).t; } catch { /* belum pernah disambungkan di sini */ }
  if (!jalan && !antre.length) try { let d = null; if (T) try { d = (await dariGit(T)).d; } catch (e) { if (e.code === 'kunci') { putus(); kata = ['gagal', GALAT.kunci]; } } d ||= await daftarAkun(); if (!D || d.r >= D.r) { B = await lepas(kunciBuku(), d.m); D = d; } } catch { /* tetap memakai yang sudah dibuka */ }
  if (location.hash !== '#akun') return; if (!B) { main.innerHTML = '<div class="belajar"><h1>Daftar akun belum bisa dibuka</h1><p>Butuh internet untuk mengatur akun. Periksa koneksi, lalu coba lagi.</p><button class="tb utama" data-a="cobaLagi">Coba lagi</button></div>'; return; }
  main.innerHTML = `<section class="hero"><div class="isi" style="padding-block:20px 28px;grid-template-columns:minmax(0,1fr)"><div class="ajak" style="padding:0"><h1>Kelola akun</h1><p id="ka-jumlah"></p><div class="baris"><button class="tb utama" data-a="kaBuat">Buat akun</button></div></div></div></section>
    <section class="pita"><div class="isi akun-hal">${T ? '' : ajakan()}<p class="akun-status" id="ka-status" role="status" hidden></p>${B.a.length > 15 ? '<input type="search" id="ka-cari" placeholder="Cari nama" aria-label="Cari akun">' : ''}<ul class="akun-daftar" id="ka-daftar"></ul><div class="baris" id="ka-semua"></div>
    <p class="kecil">Akun yang dimatikan langsung keluar begitu perangkatnya tersambung internet, dan harus masuk ulang setelah dinyalakan lagi. Tanpa internet, akun selain akunmu berhenti sendiri setelah 3 hari.</p>${T ? '<p class="kecil">GitHub tersambung di perangkat ini. <button class="teks-tb" data-a="kaPutus">Putuskan</button></p>' : ''}</div></section>`;
  $('#ka-cari')?.addEventListener('input', daftar); daftar(); status();
}
const muatHalaman = () => { if (location.hash === '#akun') { const y = scrollY; halKelola($('#main')).then(() => scrollTo(0, y)); } };

/* ---------- Menyambungkan GitHub ---------- */
function sambungDulu() {
  lembar('Sambungkan GitHub', `<ol class="cara-pasang"><li>Buka halaman pembuat kunci, lalu masuk ke GitHub. Isiannya sudah terisi sebagian.<br><a class="tb kecilan" style="margin-top:8px" href="${esc(BUAT_KUNCI)}" target="_blank" rel="noopener">Buka GitHub</a></li><li>Di <b>Repository access</b>, pilih <b>Only select repositories</b>, lalu pilih <b>${esc(REPO)}</b>.</li><li>Tekan <b>Generate token</b> di paling bawah, lalu salin kuncinya.</li><li>Kembali ke sini dan tempel.</li></ol>
    <form id="ka-kunci" class="atur"><label>Kunci dari GitHub<input id="ka-t" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="github_pat_"></label><p class="info salah" id="ka-salah" role="alert" hidden></p><button class="tb utama">Sambungkan</button></form>
    <p class="kecil">Kunci ini hanya disimpan di perangkat ini dan hanya bisa mengubah web ini. Jangan kirim ke siapa pun, termasuk lewat chat. Berlaku setahun.</p>`);
  $('#ka-kunci').onsubmit = async e => {
    e.preventDefault(); const t = $('#ka-t').value.trim(), b = $('#ka-kunci .tb'), p = $('#ka-salah'), salah = x => { p.textContent = x; p.hidden = false; b.disabled = false; b.textContent = 'Sambungkan'; }; if (b.disabled) return; if (t.length < 30 || /\s/.test(t)) return salah('Kuncinya belum lengkap. Salin semuanya dari GitHub.');
    b.disabled = true; b.innerHTML = '<span class="putar"></span>Memeriksa'; p.hidden = true; try { [B, D] = await simpanKe(t, []); } catch (e) { return salah(GALAT[e.code] || GALAT.sibuk); } // dicoba menyimpan betulan, supaya izinnya pasti cukup
    T = t; try { localStorage.setItem(laci(SIMPANAN), await bungkus(kunciBuku(), { t })); } catch { /* diblokir: diminta lagi lain kali */ } $('#lembar').close(); muatHalaman(); kabar('Tersambung. Sekarang kamu bisa mengatur akun dari sini.'); if (antre.length) kirim(); else tungguTayang(D.r);
  };
}

/* ---------- Membuat dan mengubah akun ---------- */
const kodeBentuk = p => /^\w{4}-\w{4}-\w{4}$/.test(p), tautan = o => kodeBentuk(o.p) ? `${WEB}#kode=${o.u.toUpperCase().replace(/[^A-Z0-9]/g, '')}-${o.p}` : `${WEB}#masuk=${btoa(String.fromCharCode(...new TextEncoder().encode(`${o.u}\n${o.p}`))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
const teksMasuk = a => `${a.length > 1 ? 'Akun Anamnesis' : 'Akun Anamnesis untukmu'}\n\n${a.map(o => `Nama akun: ${o.u}\nKata sandi: ${o.p}\nBuka langsung: ${tautan(o)}`).join('\n\n')}`;
const jadi = a => { lembar(a.length > 1 ? `${a.length} akun jadi` : 'Akunnya jadi', `<p>Bisa dipakai sekitar 1 menit lagi.</p><textarea id="ka-teks" rows="${a.length > 1 ? 9 : 6}" readonly aria-label="Data masuk">${esc(teksMasuk(a))}</textarea><div class="baris">${navigator.share ? '<button class="tb utama" data-a="kaKirim">Bagikan</button>' : ''}<button class="tb ${navigator.share ? '' : 'utama'}" data-a="kaSalin">Salin</button></div>`); };
const bebas = (u, b = B) => { if (!b.a.some(o => o.u === u)) return u; for (let i = 2; ; i++) if (!b.a.some(o => o.u === u + i)) return u + i; };
const BIDANG_SANDI = p => `<label>Kata sandi<input id="ka-p" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="80" value="${esc(p)}"></label><button type="button" class="teks-tb" data-a="kaAcak">Acak lagi</button>`;
function rinci(j) {
  const o = cari(j); if (!o) return $('#lembar').close(); const s = diriku(o);
  lembar(o.n, `<dl class="akun-data"><dt>Nama akun</dt><dd>${esc(o.u)}</dd><dt>Kata sandi</dt><dd><code id="ka-lihat">••••••••</code><button type="button" class="teks-tb" data-a="kaLihat" data-j="${esc(j)}">Lihat</button></dd><dt>Dibuat</dt><dd>${new Date(o.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></dl>
    <button class="tb tinta" data-a="kaBagi" data-j="${esc(j)}">${s ? 'Lihat data masuk' : 'Bagikan data masuk'}</button>
    ${s ? '<p class="kecil">Akunmu tidak pernah keluar sendiri, dan tidak bisa dimatikan dari sini.</p>' : `<ul class="akun-atur"><li><span><b>Akun aktif</b><small>${o.x ? 'Sedang dimatikan, tidak bisa dipakai masuk.' : 'Bisa dipakai masuk.'}</small></span>${saklar(o, 'kaSaklar', !o.x, 'Akun aktif')}</li><li><span><b>Daftar video Drive</b><small>Videonya sendiri tetap hanya bisa diputar akun Google yang diberi akses pemilik foldernya.</small></span>${saklar(o, 'kaVideo', !!o.v, 'Daftar video Drive')}</li><li><label for="ka-hari"><b>Keluar otomatis setelah</b></label>${pilihHari(o.h, 'ka-hari')}</li></ul>`}
    <div class="akun-aksi">${s || o.x ? '' : `<button class="tb kecilan" data-a="kaMasuk" data-j="${esc(j)}">Masuk ke akun ini</button>`}<button class="tb kecilan" data-a="kaUlang" data-j="${esc(j)}">${s ? 'Keluarkan perangkat lain' : 'Keluarkan dari semua perangkat'}</button><button class="tb kecilan" data-a="kaGanti" data-j="${esc(j)}">Ganti nama atau sandi</button>${s ? '' : `<button class="tb kecilan bahaya" data-a="kaHapus" data-j="${esc(j)}">Hapus akun</button>`}</div>`);
  $('#ka-hari')?.addEventListener('change', e => { const h = +e.target.value; if (ubah(b => { const q = cari(j, b); if (q) q.h = h; }, h ? `${o.n} masuk ulang tiap ${h} hari.` : `${o.n} tidak keluar otomatis.`)) return; });
}
Object.assign(AKSI, {
  kaSambung: sambungDulu, kaUlangi: kirim, kaRinci: d => rinci(d.j), kaAcak: () => { $('#ka-p').value = sandiBaru(); },
  kaPutus: () => { putus(); kata = ['', '']; muatHalaman(); kabar('GitHub dilepas dari perangkat ini.'); },
  kaSaklar: d => { const o = cari(d.j), x = +!o.x; if (ubah(b => { const q = cari(d.j, b); if (q) { q.x = x; q.e += x; } }, `${o.n} ${x ? 'dimatikan' : 'dinyalakan lagi'}.`) && $('#lembar').open) rinci(d.j); }, // putaran masuk naik saat dimatikan, jadi setelah dinyalakan pun harus masuk ulang
  kaVideo: d => { const o = cari(d.j), v = +!o.v; if (ubah(b => { const q = cari(d.j, b); if (q) q.v = v; }, `Daftar video ${v ? 'dibuka' : 'ditutup'} untuk ${o.n}.`)) rinci(d.j); },
  kaLihat: (d, b) => { const k = $('#ka-lihat'), buka = k.textContent[0] === '•'; k.textContent = buka ? cari(d.j).p : '••••••••'; b.textContent = buka ? 'Tutup' : 'Lihat'; },
  kaBagi: d => { const o = cari(d.j); lembar(`Data masuk ${o.n}`, `<textarea id="ka-teks" rows="6" readonly aria-label="Data masuk">${esc(teksMasuk([o]))}</textarea><div class="baris">${navigator.share && !diriku(o) ? '<button class="tb utama" data-a="kaKirim">Bagikan</button>' : ''}<button class="tb" data-a="kaSalin">Salin</button></div><p class="kecil">Siapa pun yang memegang data ini bisa masuk ke akunnya.</p>`); },
  kaSalin: async () => kabar(await salinTeks($('#ka-teks').value) ? 'Tersalin.' : 'Tekan lama teksnya, lalu salin.'), kaKirim: () => navigator.share({ text: $('#ka-teks').value }).catch(() => { /* dibatalkan */ }),
  kaMasuk: d => { const o = cari(d.j), g = D.a[o.i]; if (jalan || antre.length || !g) return kabar('Tunggu sampai perubahannya tersimpan.'); masukLangsung(o, g, D.r); muatUlang({ halo: 1 }, '#hari'); },
  kaUlang: d => { const o = cari(d.j), s = diriku(o); lembar(s ? 'Keluarkan perangkat lain?' : `Keluarkan ${o.n}?`, `<p>${s ? 'Semua perangkat lain yang memakai akunmu harus masuk ulang. Perangkat ini tidak ikut keluar.' : `Semua perangkat yang memakai akun ${esc(o.u)} harus masuk ulang dengan sandi yang sama.`}</p><div class="baris"><button class="tb utama" data-a="kaYakinUlang" data-j="${esc(d.j)}">Keluarkan</button><button class="tb" data-a="tutupLembar">Batal</button></div>`); },
  kaYakinUlang: d => { const o = cari(d.j); if (ubah(b => { const q = cari(d.j, b); if (q) q.e++; }, diriku(o) ? 'Perangkat lain dikeluarkan.' : `${o.n} dikeluarkan dari semua perangkat.`)) $('#lembar').close(); },
  kaHapus: d => { const o = cari(d.j); lembar(`Hapus akun ${o.n}?`, `<p>Akun <b>${esc(o.u)}</b> hilang dari daftar dan tidak bisa dipakai lagi. Kalau hanya ingin menghentikan sementara, matikan saja.</p><div class="baris"><button class="tb tinta" data-a="kaYakinHapus" data-j="${esc(d.j)}">Hapus</button><button class="tb" data-a="tutupLembar">Batal</button></div>`); },
  kaYakinHapus: d => { const o = cari(d.j); if (ubah(b => { b.a = b.a.filter(q => q.j !== d.j || q.m); }, `Akun ${o.n} dihapus.`)) $('#lembar').close(); },
  kaSemua: d => { const [j, t, b] = SEMUA[d.x]; lembar(j, `<p>${t}</p><div class="baris"><button class="tb utama" data-a="kaYakinSemua" data-x="${d.x}">${b}</button><button class="tb" data-a="tutupLembar">Batal</button></div>`); },
  kaYakinSemua: d => { const [, , , t, f] = SEMUA[d.x]; if (ubah(b => { for (const o of b.a) if (!o.m) f(o); }, t)) $('#lembar').close(); },
  kaBuat: () => {
    if (!T) return sambungDulu(); const p = sandiBaru();
    lembar('Buat akun', `<form id="ka-form" class="atur"><div class="akun-dua"><label>Nama<input id="ka-n" maxlength="24" autocomplete="off" placeholder="Misalnya Dinda"></label><label>Jumlah<select id="ka-jml">${[1, 2, 3, 5, 10, 20].map(n => `<option>${n}</option>`).join('')}</select></label></div><p class="kecil" id="ka-kira">Nama akun dan sandinya dibuatkan otomatis.</p>
      <details><summary>Atur sendiri</summary><div class="atur"><div id="ka-satu" class="atur"><label>Nama akun<input id="ka-u" maxlength="24" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="dinda"></label>${BIDANG_SANDI(p)}</div><label>Keluar otomatis setelah${pilihHari(30, 'ka-h')}</label><label class="centang"><input type="checkbox" id="ka-v">Boleh melihat daftar video Drive</label></div></details>
      <p class="info salah" id="ka-salah" role="alert" hidden></p><button class="tb utama">Buat akun</button></form>`);
    const n = $('#ka-n'), u = $('#ka-u'), jml = $('#ka-jml'), rencana = () => { const nm = n.value.replace(/\s+/g, ' ').trim(), c = +jml.value; if (c === 1) return [{ n: nm, u: namaAkun(u.value) || bebas(namaAkun(nm)) }]; const a = [], dasar = nm.replace(/\d+$/, ''), pakai = new Set(B.a.map(o => o.u)); for (let i = 1; a.length < c; i++) { const x = namaAkun(dasar + i); if (!pakai.has(x)) a.push({ n: dasar + i, u: x }); } return a; };
    const kira = () => { const a = n.value.trim() ? rencana() : []; $('#ka-satu').hidden = +jml.value > 1; $('#ka-kira').textContent = !a[0]?.u ? 'Nama akun dan sandinya dibuatkan otomatis.' : a.length > 1 ? `Nama akunnya ${a[0].u} sampai ${a.at(-1).u}, sandinya acak.` : `Nama akunnya ${a[0].u}.`; }; for (const x of [n, u, jml]) x.oninput = kira; n.focus();
    $('#ka-form').onsubmit = async e => {
      e.preventDefault(); const b = $('#ka-form .tb'), salah = t => { $('#ka-salah').textContent = t; $('#ka-salah').hidden = false; }, a = n.value.trim() ? rencana() : []; if (b.disabled) return; $('#ka-salah').hidden = true;
      if (!a[0]?.u) { n.focus(); return salah('Tulis namanya dulu, pakai huruf atau angka.'); } const sendiri = a.length === 1 ? $('#ka-p').value.trim() : ''; if (a.length === 1 && B.a.some(o => o.u === a[0].u)) return salah(`Nama akun ${a[0].u} sudah dipakai.`);
      if (sendiri && sendiri !== p) { const t = lemah(sendiri, a[0].u); if (t) return salah(t); } b.disabled = true; const baru = [], h = +$('#ka-h').value, v = $('#ka-v').checked;
      for (const [i, x] of a.entries()) { b.innerHTML = `<span class="putar"></span>Membuat${a.length > 1 ? ` ${i + 1} dari ${a.length}` : ''}`; await jeda(20); baru.push(await akunBaru({ ...x, h, v, ...(sendiri ? { p: sendiri } : {}) }, D)); }
      if (baru.some(x => B.a.some(o => o.i === x.i))) { b.disabled = false; b.textContent = 'Buat akun'; return salah('Sandi itu sudah dipakai akun lain. Pakai yang lain.'); } if (ubah(q => { for (const x of baru) if (!cari(x.j, q)) q.a.push({ ...x }); })) jadi(baru); // aman diulang bila jawaban GitHub sempat hilang
    };
  },
  kaGanti: d => {
    if (!T) return sambungDulu(); const o = cari(d.j), s = diriku(o);
    lembar('Ganti nama atau sandi', `<form id="ka-form" class="atur"><label>Nama<input id="ka-n" maxlength="24" autocomplete="off" value="${esc(o.n)}"></label><label>Nama akun<input id="ka-u" maxlength="24" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(o.u)}"></label>${BIDANG_SANDI(o.p)}<p class="kecil">${s ? 'Kalau sandinya diganti, perangkatmu yang lain harus masuk ulang. Perangkat ini tidak.' : 'Kalau sandinya diganti, semua perangkat yang memakai akun ini harus masuk ulang.'}</p><p class="info salah" id="ka-salah" role="alert" hidden></p><button class="tb utama">Simpan</button></form>`);
    $('#ka-form').onsubmit = async e => {
      e.preventDefault(); const b = $('#ka-form .tb'), salah = t => { $('#ka-salah').textContent = t; $('#ka-salah').hidden = false; }, n = $('#ka-n').value.replace(/\s+/g, ' ').trim(), u = namaAkun($('#ka-u').value), p = $('#ka-p').value.trim(); if (b.disabled) return; $('#ka-salah').hidden = true;
      if (!n || !u || !p) return salah('Semua harus diisi.'); if (B.a.some(x => x.j !== d.j && x.u === u)) return salah(`Nama akun ${u} sudah dipakai.`); if (p !== o.p) { const t = lemah(p, u, s ? 12 : 10); if (t) return salah(t); }
      b.disabled = true; b.innerHTML = '<span class="putar"></span>Menyiapkan'; await jeda(20); const k = u === o.u && p === o.p ? o.k : await kunciAkun(u, p, D), i = await idKunci(k); if (B.a.some(x => x.j !== d.j && x.i === i)) { b.disabled = false; b.textContent = 'Simpan'; return salah('Sandi itu sudah dipakai akun lain. Pakai yang lain.'); }
      if (ubah(q => { const x = cari(d.j, q); if (x) Object.assign(x, { n, u, p }, i === x.i ? {} : { k, i, e: 1 }); }, 'Perubahan disimpan.')) rinci(d.j);
    };
  }
});
