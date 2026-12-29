// Gambar asli: anatomi, PA, lab mikro, apusan darah, rontgen, dan tanda klinis. Dipakai di kartu teori, soal, pembahasan, flashcard, dan halaman Atlas.
import { $, esc, fmt, ikon, acak, AKSI, R, MANDIRI, denyut } from './inti.js';
import { ekgSvg, IRAMA } from './ekg.js';

export const JENIS_GAMBAR = { an: 'Anatomi', pa: 'PA', mi: 'Lab mikro', da: 'Apusan darah', ra: 'Rontgen, CT, USG', kl: 'Tanda klinis', ba: 'Bagan' };
const BUKU = { a: ['Anatomy and Physiology', 'https://openstax.org/details/books/anatomy-and-physiology'], m: ['Microbiology', 'https://openstax.org/details/books/microbiology'] };
const g = id => R.gambar.g[id], berkas = (id, k) => `gambar/${k ? 'k/' : ''}${id}.webp?v=${g(id).v}`, luar = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const lisensi = l => l.startsWith('CC BY') ? luar(`https://creativecommons.org/licenses/${l.slice(3).toLowerCase().replace(' ', '/')}/`, l) : l === 'CC0' ? luar('https://creativecommons.org/publicdomain/zero/1.0/', l) : esc(l);
export const sumberGambar = id => { const x = g(id), b = BUKU[x.o]; return `${x.s ? `${esc(x.s)}, lewat ` : ''}${b ? luar(b[1], `OpenStax ${b[0]}`) : luar(`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x.c.replace(/ /g, '_'))}`, 'Wikimedia Commons')}. ${lisensi(x.l)}`; };

/* cara: 'tanya' = sedang menjadi soal, nama dan keterangannya belum boleh terlihat atau terbaca pembaca layar; 'polos' = tanpa keterangan di bawahnya; 'daftar' = sama, baru dimuat saat terlihat */
export function foto(id, cara, daftar) {
  const irama = /^ekg:/.test(id) && id.slice(4); if (irama) return `<figure class="foto foto-ekg">${ekgSvg(irama, cara === 'tanya' ? '' : IRAMA[irama][0])}</figure>`; // rekaman EKG digambar, bukan foto
  const x = g(id), tanya = cara === 'tanya'; if (!x) return '';
  return `<figure class="foto"><button data-a="lihatGambar" data-id="${id}" ${tanya ? 'data-t="1"' : daftar ? `data-d="${daftar.join(' ')}"` : ''} aria-label="Perbesar ${tanya ? `gambar soal, ${JENIS_GAMBAR[x.n]}` : esc(x.j)}"><img src="${berkas(id)}" width="${x.w}" height="${x.h}" alt="" ${tanya || cara === 'polos' ? 'decoding="sync"' : 'loading="lazy" decoding="async"'}><i>${ikon('cari')}</i></button>${cara ? '' : `<figcaption><b>${esc(x.j)}</b> ${fmt(x.k)}</figcaption>`}</figure>`;
}
export const kapsi = (id, soal) => { const irama = /^ekg:/.test(id) && IRAMA[id.slice(4)]; if (irama) return `<p class="kapsi"><b>${irama[0]}</b> ${irama[1]}</p>`; const x = g(id); return x ? `<p class="kapsi">${/-g\d/.test(soal) ? `Gambar: <b>${esc(x.j)}</b>` : `<b>${esc(x.j)}</b> ${fmt(x.k)}`}</p>` : ''; }; // soal bergambar sudah menjelaskan gambarnya sendiri, cukup namanya
const kecil = (id, daftar) => `<button class="foto-kecil" data-a="lihatGambar" data-id="${id}" data-d="${daftar.join(' ')}"><img src="${berkas(id, 1)}" width="360" height="270" alt="" loading="lazy" decoding="async"><b>${esc(g(id).j)}</b></button>`;
export const gambarTopik = t => (R.gambar.t[t] || []).map(x => x[0]);
export function gambarKartu(t, i, sudah = []) { // gambar untuk satu kartu teori: satu tampil penuh, beberapa tampil berjajar; yang sudah tampil tidak diulang
  const a = (R.gambar.t[t] || []).filter(x => x[1] === i && !sudah.includes(x[0])).map(x => x[0]), semua = gambarTopik(t); return a.length === 1 ? foto(a[0], '', semua) : a.length ? `<div class="foto-deret">${a.map(id => kecil(id, semua)).join('')}</div>` : '';
}

export function kartuGambar(t, i, tajuk) { // kartu tersendiri sesudah kartu teorinya, supaya tinggi kartu tetap muat di layar HP
  const a = (R.gambar.t[t] || []).filter(x => x[1] === i).map(x => x[0]); return a.length ? `<section class="kartu bergambar ${a.length > 1 ? 'banyak' : ''}">${a.length > 1 ? `<h2>${esc(tajuk)}</h2><p class="kecil">Gambar aslinya. Tekan untuk memperbesar.</p>` : ''}${gambarKartu(t, i)}</section>` : '';
}

/* ---------- Pembesar ---------- */
let L = null;
function geserLup(n) { if (!L || L.a.length < 2) return; L.i = (L.i + n + L.a.length) % L.a.length; isiLup(); $(`#lup [data-n="${n}"]`)?.focus({ preventScroll: true }); denyut(); }
function besarkan(x, y) { // tanpa titik sentuh, yang dibesarkan bagian tengahnya
  const b = $('#lup-bingkai'), im = $('img', b), r = im.getBoundingClientRect(), ya = b.classList.toggle('besar'), fx = x == null ? .5 : (x - r.left) / r.width, fy = y == null ? .5 : (y - r.top) / r.height;
  im.style.width = ya ? `${Math.round(Math.max(r.width * 2.4, b.clientWidth * 1.6))}px` : ''; $('#lup [data-a=besarkanLup]').setAttribute('aria-pressed', ya);
  if (ya) { const k = im.getBoundingClientRect(); b.scrollLeft = fx * k.width - b.clientWidth / 2; b.scrollTop = fy * k.height - b.clientHeight / 2; }
}
function isiLup() {
  const id = L.a[L.i], x = g(id), banyak = L.a.length > 1, k = $('#lup');
  k.innerHTML = `<div class="lup-atas"><button class="bulat" data-a="tutupLup" aria-label="Tutup gambar">${ikon('silang')}</button><span>${banyak ? `${L.i + 1} dari ${L.a.length}` : ''}</span><button class="bulat" data-a="besarkanLup" aria-pressed="false" aria-label="Perbesar">${ikon('cari')}</button></div>
    <div class="lup-bingkai" id="lup-bingkai"><img src="${berkas(id)}" width="${x.w}" height="${x.h}" alt="${L.t ? `Gambar soal, ${JENIS_GAMBAR[x.n]}` : esc(x.j)}"></div>
    <div class="lup-bawah">${L.t ? '<p>Keterangannya muncul setelah kamu menjawab.</p>' : `<h2>${esc(x.j)}</h2><p>${fmt(x.k)}</p><p class="lup-sumber">${sumberGambar(id)}</p>`}${banyak ? `<div class="lup-pindah"><button class="bulat" data-a="geserLup" data-n="-1" aria-label="Gambar sebelumnya">${ikon('kiri')}</button><button class="bulat" data-a="geserLup" data-n="1" aria-label="Gambar berikutnya">${ikon('kanan')}</button></div>` : ''}</div>`;
  const b = $('#lup-bingkai'); let x0 = null, y0 = 0;
  b.onclick = e => besarkan(e.clientX, e.clientY); b.ontouchstart = e => { x0 = e.touches.length === 1 && !b.classList.contains('besar') ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; };
  b.ontouchend = e => { if (x0 == null) return; const d = e.changedTouches[0].clientX - x0, v = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(d) > 55 && Math.abs(d) > Math.abs(v) * 1.5) geserLup(d < 0 ? 1 : -1); };
}
function bukaLup() {
  let k = $('#lup'); if (!k) { k = document.createElement('dialog'); k.id = 'lup'; k.setAttribute('aria-label', 'Gambar diperbesar'); document.body.append(k); k.onclose = () => { k.innerHTML = ''; L = null; }; k.onkeydown = e => { if (e.key === 'ArrowLeft') geserLup(-1); if (e.key === 'ArrowRight') geserLup(1); }; }
  isiLup(); if (!k.open) k.showModal();
}

/* ---------- Atlas ---------- */
const A = { j: '', q: '' };
const isiAtlas = () => { // yang cocok di judul lebih dulu, lalu di keterangan, lalu di nama topiknya
  const rapi = t => t.toLowerCase().replace(/[^a-z0-9]+/g, ' '), q = rapi(A.q).split(' ').filter(Boolean), kena = t => { const s = ` ${rapi(t)}`; return q.every(k => s.includes(k.length < 4 ? ` ${k}` : k)); }, nilai = id => { const x = g(id); return kena(x.j) ? 0 : kena(`${x.j} ${x.k}`) ? 1 : kena(`${x.j} ${x.k} ${x.f || ''}`) ? 2 : 3; };
  return Object.keys(R.gambar.g).filter(id => !A.j || g(id).n === A.j).map(id => [id, nilai(id)]).filter(x => x[1] < 3).sort((a, b) => a[1] - b[1]).map(x => x[0]);
};
function rakAtlas() {
  const a = isiAtlas(), k = $('#atlas-isi'), main = a.filter(id => !g(id).b).length;
  $('#atlas-saring').innerHTML = [['', 'Semua'], ...Object.entries(JENIS_GAMBAR)].map(([j, n]) => `<button class="keping ${A.j === j ? 'aktif' : ''}" data-a="saringAtlas" data-j="${j}" aria-pressed="${A.j === j}">${n}</button>`).join('');
  k.innerHTML = a.length ? `<div class="atlas-kepala"><h2>${a.length} gambar</h2>${!A.q && main > 4 ? `<button class="tb tinta kecilan" data-a="main" data-g="gambar" data-j="${A.j}">Tebak ${A.j ? JENIS_GAMBAR[A.j].toLowerCase().replace('pa', 'PA').replace('usg', 'USG').replace('ct', 'CT') : 'gambar'}</button>` : ''}</div><div class="atlas">${a.map(id => kecil(id, a)).join('')}</div>` : '<p>Belum ada gambar yang cocok. Coba kata lain, misalnya nama organ atau penyakitnya.</p>';
}
export function halAtlas(main) {
  const n = Object.keys(R.gambar.g).length;
  if (!n) { main.innerHTML = '<div class="belajar"><p class="info salah">Atlas gagal dibuka. Periksa koneksi, lalu muat ulang halaman.</p></div>'; return; }
  main.innerHTML = `<section class="hero"><div class="isi" style="padding-block:14px 26px;grid-template-columns:minmax(0,1fr)"><div class="ajak" style="padding:0"><h1>Atlas gambar</h1><p>${n} foto dan gambar asli dari buku, CDC, dan dokter patologi. Tekan untuk memperbesar.</p>
    <div class="cari"><input id="cari-atlas" type="search" value="${esc(A.q)}" placeholder="Organ, kuman, atau penyakit" aria-label="Cari gambar" autocomplete="off" autocapitalize="off" spellcheck="false"></div><div class="deret-keping satu-baris" id="atlas-saring" role="group" aria-label="Jenis gambar" style="margin-top:0"></div></div></div></section>
    <section class="pita"><div class="isi"><div id="atlas-isi"></div>${MANDIRI && 'caches' in self ? `<div class="simpan-atlas"><p>Gambar yang pernah kamu buka bisa dilihat lagi tanpa internet. Mau semuanya sekaligus?</p><button class="tb" data-a="simpanAtlas">Simpan semua gambar, ${Math.ceil(R.gambar.mb)} MB</button></div>` : ''}<details class="sumber-gambar" id="sumber-gambar"><summary>Sumber dan lisensi semua gambar</summary><div></div></details></div></section>`;
  $('#cari-atlas').oninput = e => { A.q = e.target.value; rakAtlas(); }; rakAtlas(); $('#atlas-saring .aktif')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('#sumber-gambar').ontoggle = e => { const k = $('div', e.target); if (e.target.open && !k.innerHTML) k.innerHTML = `<p>Tidak ada gambar buatan AI. Sebagian dipotong atau diperkecil, dan turunannya memakai lisensi yang sama dengan aslinya.</p><ul>${Object.keys(R.gambar.g).map(id => `<li><b>${esc(g(id).j)}</b> ${sumberGambar(id)}</li>`).join('')}</ul>`; };
}

/* ---------- Tebak gambar ---------- */
export function soalTebak(j, n = 8) { // hanya gambar yang jawabannya tidak tertulis di gambarnya
  const semua = Object.keys(R.gambar.g).filter(id => !g(id).b && g(id).n !== 'an'), kelompok = j ? semua.filter(id => g(id).n === j) : semua, asal = {};
  for (const t in R.gambar.t) for (const [id] of R.gambar.t[t]) (asal[id] ||= new Set()).add(R.peta[t]?.st);
  const sebangsal = (a, b) => [...asal[a] || []].some(x => asal[b]?.has(x)) ? 0 : 1; // pengecohnya diutamakan dari stase yang sama
  return acak(kelompok).slice(0, n).map(id => ({ q: 'Gambar apa ini?', gb: id, tebak: true, o: acak([{ s: g(id).j, ok: true }, ...acak(semua.filter(x => x !== id && g(x).n === g(id).n)).sort((a, b) => sebangsal(id, a) - sebangsal(id, b)).slice(0, 3).map(x => ({ s: g(x).j, ok: false }))]), e: g(id).k }));
}

/* Tanpa internet, gambar yang belum pernah dibuka diberi keterangan, bukan kotak rusak */
document.addEventListener('error', e => { if (e.target.tagName === 'IMG' && e.target.src.includes('/gambar/')) e.target.closest('.foto,.foto-kecil,.lup-bingkai')?.classList.add('gagal'); }, true);

Object.assign(AKSI, {
  simpanAtlas: async (d, tb) => { // disimpan di tempat yang sama dengan sw.js
    const a = Object.keys(R.gambar.g).flatMap(id => [berkas(id), berkas(id, 1)]); let n = 0; tb.disabled = true;
    try { const c = await caches.open('gambar-anamnesis'); while (n < a.length) { await Promise.all(a.slice(n, n + 8).map(async u => await c.match(u) || c.add(u))); n = Math.min(a.length, n + 8); tb.textContent = `Menyimpan ${Math.floor(n / a.length * 100)}%`; } tb.textContent = 'Semua gambar tersimpan di sini'; } catch { tb.disabled = false; tb.textContent = 'Terputus, coba lagi'; }
  },
  lihatGambar: d => { const a = d.d ? d.d.split(' ') : [d.id]; L = { a, i: Math.max(0, a.indexOf(d.id)), t: !!d.t }; bukaLup(); denyut(); },
  tutupLup: () => $('#lup').close(), geserLup: d => geserLup(+d.n), besarkanLup: () => besarkan(),
  saringAtlas: d => { A.j = d.j; rakAtlas(); $('#atlas-saring .aktif')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
});
