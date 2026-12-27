// Menulis dengan tangan di kertas resep. Goresan disimpan dalam satuan kertas (340 x 600), jadi sama di semua ukuran layar.
// Di HP, jari menulis di jendela pembesar lalu muncul kecil di kertasnya. Di layar lebar atau dengan stylus, langsung di kertas.
import { $, esc, ikon, S } from './inti.js';
import { nama } from './masuk.js';

export const KERTAS = { w: 340, h: 600 };
const TINTA = '#1d2f86', CETAK = '#0f5f63', GARIS = '#cbdedb', KIRI = 10, PERBESAR = 2.3;
const BARIS = [84, ...Array.from({ length: 15 }, (_, i) => 118 + i * 26), 520, 546, 572]; // garis tempat huruf berpijak: tanggal, isi resep, lalu identitas pasien

/* ---------- Kertas yang tercetak ---------- */
export const klinik = () => ['Klinik Latihan Anamnesis', `dr. ${nama()}`, `SIP: LATIHAN/001/${new Date().getFullYear()}`, 'Jl. Contoh No. 1. Telp. 000-0000'];
function cetak(c, s, ox, oy) {
  const X = x => (x - ox) * s, Y = y => (y - oy) * s, tulis = (t, x, y, u, tebal = 500, w = CETAK) => { c.fillStyle = w; c.font = `${tebal} ${u * s}px "Plus Jakarta Sans",sans-serif`; c.fillText(t, X(x), Y(y)); }, garis = (x, y, x2, w, l, putus) => { c.strokeStyle = w; c.lineWidth = l * s; c.setLineDash(putus ? [2 * s, 2.5 * s] : []); c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x2), Y(y)); c.stroke(); c.setLineDash([]); };
  c.fillStyle = '#fffdf5'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.textBaseline = 'alphabetic'; c.lineCap = 'butt';
  c.save(); c.translate(X(170), Y(310)); c.rotate(-.5); c.textAlign = 'center'; c.fillStyle = '#0f5f6312'; c.font = `800 ${58 * s}px "Plus Jakarta Sans",sans-serif`; c.fillText('LATIHAN', 0, 0); c.restore(); c.textAlign = 'left';
  const k = klinik(); c.fillStyle = CETAK; c.fillRect(X(14), Y(13), 34 * s, 34 * s); c.fillStyle = '#fff'; c.fillRect(X(28), Y(20), 6 * s, 20 * s); c.fillRect(X(21), Y(27), 20 * s, 6 * s);
  tulis(k[0], 56, 21, 13, 800); tulis(k[1], 56, 35, 12, 700); tulis(k[2], 56, 47, 10.5); tulis(k[3], 56, 59, 10.5); garis(14, 66, 326, CETAK, 1.6);
  tulis('Tanggal', 96, 84, 11); garis(142, 85, 244, '#8fb3ae', 1, 1); // kiri atas untuk iter, kanan atas untuk cito for (const y of BARIS.slice(1, 16)) garis(14, y + 1, 326, GARIS, .8);
  garis(14, 499, 326, CETAK, 1.2); for (const [t, x, y, a, b] of [['Pro', 14, 520, 38, 326], ['Umur', 14, 546, 47, 128], ['L/P', 138, 546, 160, 206], ['BB', 216, 546, 235, 326], ['Alamat', 14, 572, 56, 326]]) { tulis(t, x, y, 11); garis(a, y + 1, b, '#8fb3ae', 1, 1); }
  tulis('Kertas latihan. Tidak berlaku di apotek.', 14, 592, 10, 600);
}
function gores(c, g, s, ox, oy, warna = TINTA) {
  const p = g.p, X = i => (p[i] / 10 - ox) * s, Y = i => (p[i + 1] / 10 - oy) * s; c.strokeStyle = c.fillStyle = warna; c.lineWidth = g.w * s; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (p.length < 5) { c.arc(X(0), Y(0), g.w * s * .7, 0, 7); return c.fill(); }
  c.moveTo(X(0), Y(0)); for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 2)) / 2, (Y(i) + Y(i + 2)) / 2); c.lineTo(X(p.length - 2), Y(p.length - 2)); c.stroke();
}
const titik = e => Math.min(devicePixelRatio || 1, 2.5) * e;
function ukur(k, w, h) { const a = Math.round(titik(w)), b = Math.round(titik(h)); if (k.width !== a || k.height !== b) { k.width = a; k.height = b; } }
export function lukis(k, a) { // seluruh kertas, dipakai juga untuk melihat hasil tulisan
  const w = k.clientWidth || KERTAS.w, s = titik(w) / KERTAS.w; ukur(k, w, w * KERTAS.h / KERTAS.w); const c = k.getContext('2d'); cetak(c, s, 0, 0); a.forEach(g => gores(c, g, s, 0, 0));
}
const hurufSiap = f => { f(); document.fonts?.load?.('700 12px "Plus Jakarta Sans"').then(f).catch(() => {}); };

/* ---------- Papan tulis ---------- */
export const papanTulis = () => `<div class="papan-tangan"><p class="kecil hanya-strip">Tulis di kotak merah, hasilnya muncul kecil di kertas. Tekan kertasnya untuk memindahkan kotak.</p><div class="wadah-kertas"><canvas class="kk" role="img" aria-label="Kertas resep untuk ditulis tangan"></canvas><i class="lup" aria-hidden="true"></i></div>
  <div class="strip"><canvas class="ks" role="img" aria-label="Jendela pembesar tempat menulis"></canvas></div>
  <div class="alat" role="group" aria-label="Alat tulis"><button class="bulat hanya-strip" data-p="kiri" aria-label="Geser ke kiri">${ikon('kiri')}</button><button class="bulat hanya-strip" data-p="kanan" aria-label="Geser ke kanan">${ikon('kanan')}</button><button class="tb kecilan hanya-strip" data-p="turun">Baris baru</button><button class="bulat" data-p="hapus" aria-label="Penghapus" aria-pressed="false">${ikon('penghapus')}</button><button class="bulat" data-p="urung" aria-label="Urungkan">${ikon('urung')}</button></div></div>`;
export function pasangPena(akar, W, ubah) { // W.gores = daftar goresan {w, p: [x, y, ...] dalam sepersepuluh satuan kertas}
  const kk = $('.kk', akar), ks = $('.ks', akar), lup = $('.lup', akar), a = W.gores ||= [], riwayat = []; let pos = W.pos ||= { x: KIRI, b: 1 }, hapus = false, kini = null, tunda = 0, pena = false;
  const lebar = () => kk.clientWidth >= 520, zona = () => ({ w: ks.clientWidth / PERBESAR, h: ks.clientHeight / PERBESAR }), asal = () => ({ x: pos.x, y: BARIS[pos.b] - zona().h * .7 });
  const gambar = () => {
    if (!kk.isConnected) return; akar.firstElementChild.classList.toggle('langsung', lebar()); lukis(kk, a); if (lebar() || !ks.clientWidth) return;
    const z = zona(), o = asal(), s = titik(PERBESAR); ukur(ks, ks.clientWidth, ks.clientHeight); const c = ks.getContext('2d'); cetak(c, s, o.x, o.y); a.forEach(g => gores(c, g, s, o.x, o.y));
    const k = kk.clientWidth / KERTAS.w; lup.style.cssText = `left:${o.x * k}px;top:${o.y * k}px;width:${z.w * k}px;height:${z.h * k}px`;
  };
  const geser = n => { clearTimeout(tunda); pos.x = Math.max(0, Math.min(KERTAS.w - zona().w + 6, pos.x + n)); gambar(); }, turun = () => { clearTimeout(tunda); pos.x = KIRI; pos.b = Math.min(BARIS.length - 1, pos.b + 1); gambar(); };
  const dihapus = (x, y) => { const r = []; for (let i = a.length - 1; i >= 0; i--) { const p = a[i].p; for (let j = 0; j < p.length; j += 2) if (Math.hypot(p[j] / 10 - x, p[j + 1] / 10 - y) < 5) { r.push([i, a[i]]); a.splice(i, 1); break; } } if (r.length) { riwayat.push(r); gambar(); ubah?.(); } };
  function mulai(e, k, s, ox, oy) { // k = kanvas yang disentuh, s = perbesaran, ox oy = sudut kiri atasnya di kertas
    clearTimeout(tunda); e.preventDefault(); k.setPointerCapture?.(e.pointerId); const kotak = k.getBoundingClientRect(), di = v => [(v.clientX - kotak.left) / s + ox, (v.clientY - kotak.top) / s + oy], [x, y] = di(e);
    if (hapus) { kini = { id: e.pointerId, hapus: 1, di }; return dihapus(x, y); }
    kini = { id: e.pointerId, di, k, s, ox, oy, g: { w: e.pointerType === 'pen' ? 1 + (e.pressure || .5) * .8 : 1.35, p: [Math.round(x * 10), Math.round(y * 10)] } }; gores(k.getContext('2d'), kini.g, titik(s), ox, oy);
  }
  const jalan = e => {
    if (!kini || e.pointerId !== kini.id) return; const v = e.getCoalescedEvents?.() || []; for (const w of v.length ? v : [e]) { const [x, y] = kini.di(w); if (kini.hapus) { dihapus(x, y); continue; } const p = kini.g.p, X = Math.round(x * 10), Y = Math.round(y * 10); if (Math.abs(X - p[p.length - 2]) + Math.abs(Y - p[p.length - 1]) < 5) continue; p.push(X, Y); gores(kini.k.getContext('2d'), { w: kini.g.w, p: p.slice(-6) }, titik(kini.s), kini.ox, kini.oy); }
  };
  const selesai = e => {
    if (!kini || e.pointerId !== kini.id) return; const x = kini; kini = null; if (x.hapus) return; a.push(x.g); riwayat.push(1); ubah?.(); gambar();
    if (x.k === ks && Math.max(...x.g.p.filter((_, i) => !(i % 2))) / 10 > pos.x + zona().w * .8 && pos.x < KERTAS.w - zona().w) tunda = setTimeout(() => geser(zona().w * .62), 700); // tulisan sampai di ujung, jendelanya ikut maju
  };
  ks.onpointerdown = e => { if (kini || e.button) return; const o = asal(); mulai(e, ks, PERBESAR, o.x, o.y); };
  kk.onpointerdown = e => {
    if (kini || e.button) return; const s = kk.clientWidth / KERTAS.w, k = kk.getBoundingClientRect(); if (e.pointerType === 'pen' && !pena) { pena = true; kk.style.touchAction = 'none'; }
    if (lebar() || e.pointerType === 'pen') return mulai(e, kk, s, 0, 0); kini = null; kk.t = [e.clientX, e.clientY, (e.clientX - k.left) / s, (e.clientY - k.top) / s];
  };
  kk.onpointerup = e => { if (kini) return selesai(e); const t = kk.t; kk.t = null; if (!t || Math.hypot(e.clientX - t[0], e.clientY - t[1]) > 10) return; const b = BARIS.findIndex(y => y >= t[3] - 3); pos.b = b < 0 ? BARIS.length - 1 : b; pos.x = Math.max(0, Math.min(KERTAS.w - zona().w + 6, t[2] - zona().w * .12)); gambar(); };
  for (const k of [kk, ks]) { k.onpointermove = jalan; k.onpointercancel = e => { kk.t = null; selesai(e); }; } ks.onpointerup = selesai;
  $('.alat', akar).onclick = e => {
    const t = e.target.closest('[data-p]'); if (!t) return; const p = t.dataset.p;
    if (p === 'kiri') geser(-zona().w * .5); else if (p === 'kanan') geser(zona().w * .5); else if (p === 'turun') turun(); else if (p === 'hapus') { hapus = !hapus; t.setAttribute('aria-pressed', hapus); akar.firstElementChild.classList.toggle('menghapus', hapus); }
    else if (p === 'urung') { const r = riwayat.pop(); if (!r && a.length || r === 1) a.pop(); else if (r) r.reverse().forEach(([i, g]) => a.splice(i, 0, g)); gambar(); ubah?.(); }
  };
  if (lebar()) kk.style.touchAction = 'none'; new ResizeObserver(() => { if (!pena) kk.style.touchAction = lebar() ? 'none' : ''; gambar(); }).observe(akar); hurufSiap(gambar);
}

/* ---------- Paraf ---------- */
const BENAR = /^(?:M\d{1,3} \d{1,3}(?:L\d{1,3} \d{1,3})*){1,40}$/; // hanya perintah garis, jadi aman ditampilkan sebagai SVG
export const adaParaf = () => S.profil.paraf === 'inisial' || BENAR.test(S.profil.paraf || '');
const inisial = () => nama().split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
export const gambarParaf = () => S.profil.paraf !== 'inisial' && BENAR.test(S.profil.paraf || '') ? `<svg class="coretan" viewBox="0 0 160 80" aria-hidden="true"><path d="${S.profil.paraf}"/></svg>` : `<svg class="coretan" viewBox="0 0 160 80" aria-hidden="true"><text x="78" y="54" text-anchor="middle">${esc(inisial())}</text><path d="M24 66C60 58 110 58 142 50C120 62 96 68 70 70"/></svg>`;
export function pasangParaf(k) { // mengembalikan fungsi pengambil hasil
  const a = []; let g = null; const c = k.getContext('2d'); ukur(k, k.clientWidth, k.clientHeight); const s = k.clientWidth / 160, di = e => { const r = k.getBoundingClientRect(); return [(e.clientX - r.left) / s, (e.clientY - r.top) / s].map((v, i) => Math.round(Math.max(0, Math.min(i ? 80 : 160, v)))); };
  const gambar = () => { c.clearRect(0, 0, k.width, k.height); a.forEach(p => gores(c, { w: 2.2, p: p.map(v => v * 10) }, titik(s), 0, 0)); };
  k.onpointerdown = e => { e.preventDefault(); k.setPointerCapture?.(e.pointerId); a.push(g = di(e)); gambar(); }; k.onpointermove = e => { if (!g) return; const [x, y] = di(e); if (Math.abs(x - g[g.length - 2]) + Math.abs(y - g[g.length - 1]) < 2) return; g.push(x, y); gambar(); }; k.onpointerup = k.onpointercancel = () => { g = null; };
  return { ambil: () => a.filter(p => p.length > 3).slice(0, 40).map(p => { const n = Math.ceil(p.length / 240), t = []; for (let i = 0; i < p.length; i += 2 * n) t.push(`${p[i]} ${p[i + 1]}`); return `M${t.join('L')}`; }).join(''), ulang: () => { a.length = 0; gambar(); } };
}
