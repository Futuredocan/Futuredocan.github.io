// Pembaca berkas Drive di dalam app: PDF, gambar, dan dokumen Google, tanpa pindah ke Drive. Halaman digambar hanya saat mendekati layar supaya ringan di HP.
import { $, $$, esc, ikon, AKSI, S, simpan, denyut } from './inti.js';
import { ke } from './belajar.js';
import { akun, punya, api, kunci, sebab } from './google.js';

const DEKAT = '700px 0px', GOOGLE_DOK = /^application\/vnd\.google-apps\.(document|presentation|spreadsheet)$/; let B = null, asal = 'drive';
export const bisaDibaca = f => /^(application\/pdf|image\/)/.test(f.mimeType) || GOOGLE_DOK.test(f.mimeType);
export const bacaBerkas = id => { asal = location.hash.slice(1) || 'drive'; ke(`b-${id}`); };
export function tutupBaca() { if (!B) return; B.amat?.disconnect(); B.dok?.destroy(); B = null; }
function gagal(e, id) { const k = $('#lembaran'); if (!k || B?.id !== id) return; const [j, t, b] = e?.code === 'jenis' ? ['Berkas ini belum bisa dibuka di sini', 'Word dan PowerPoint hanya bisa dibuka di Google Drive.', ''] : sebab(e); k.innerHTML = `<div class="info"><h2 style="font-size:20px">${j}</h2><p>${t}</p><div class="baris">${b || (e?.code === 'jenis' ? '' : '<button class="tb utama" data-a="ulangBaca">Coba lagi</button>')}<a class="tb" href="https://drive.google.com/file/d/${encodeURIComponent(id)}/view" target="_blank" rel="noopener">Buka di Drive</a></div></div>`; }

export async function halBaca(main, id) {
  tutupBaca(); const F = B = { id, skala: 1, n: 0, kini: 0 };
  main.innerHTML = `<div class="baca"><div class="baca-atas"><button class="bulat" data-a="tutupBerkas" aria-label="Kembali">${ikon('kiri')}</button><div><h1 id="baca-judul">Membuka berkas</h1><p class="kecil" id="baca-hal" role="status"></p></div><div class="baca-alat" hidden><button data-a="ukurBaca" data-n="-1" aria-label="Perkecil">−</button><button data-a="ukurBaca" data-n="1" aria-label="Perbesar">+</button></div></div><div id="lembaran" class="lembaran"><div class="proses"><span class="putar"></span>Mengambil dari Drive</div></div></div>`;
  try {
    if (!akun()) throw { code: 'belum_masuk' }; await kunci(); if (!punya('drive')) throw { code: 'izin' }; const e = encodeURIComponent(id);
    const f = await (await api(`/drive/v3/files/${e}?supportsAllDrives=true&fields=id,name,size,mimeType,capabilities(canDownload)`)).json(); if (B !== F) return; $('#baca-judul').textContent = (f.name || 'Berkas').replace(/\.\w{3,4}$/, '');
    if (f.capabilities?.canDownload === false) throw { code: 'dilarang' }; if (!bisaDibaca(f)) throw { code: 'jenis' }; const alir = `_drive/${e}?${new URLSearchParams({ u: f.size || 0, j: f.mimeType })}`;
    if (/^image\//.test(f.mimeType)) { $('#lembaran').innerHTML = `<img src="${esc(alir)}" alt="${esc(f.name)}">`; return; }
    const sumber = GOOGLE_DOK.test(f.mimeType) ? { data: await (await api(`/drive/v3/files/${e}/export?mimeType=application%2Fpdf`)).arrayBuffer() } : navigator.serviceWorker?.controller ? { url: alir } : { data: await (await api(`/drive/v3/files/${e}?alt=media`)).arrayBuffer() };
    const pdf = await import('../pdfjs/pdf.min.mjs'); pdf.GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.min.mjs', document.baseURI).href;
    F.dok = await pdf.getDocument({ ...sumber, disableAutoFetch: true, disableStream: true, rangeChunkSize: 524288, isEvalSupported: false, standardFontDataUrl: new URL('pdfjs/standard_fonts/', document.baseURI).href }).promise; if (B !== F) return F.dok.destroy();
    await susun(F);
  } catch (x) { if (!x?.code) console.error(x); gagal(x?.code ? x : { code: navigator.onLine ? 'sibuk' : 'luring' }, id); }
}
async function susun(F) {
  const v = (await F.dok.getPage(1)).getViewport({ scale: 1 }), k = $('#lembaran'); F.n = F.dok.numPages; k.innerHTML = Array.from({ length: F.n }, (_, i) => `<div class="halaman" data-n="${i + 1}" style="aspect-ratio:${v.width}/${v.height}"></div>`).join(''); $('.baca-alat').hidden = false;
  F.amat = new IntersectionObserver(a => a.forEach(x => { x.isIntersecting ? lukis(F, x.target) : hapus(x.target); }), { rootMargin: DEKAT }); $$('.halaman', k).forEach(h => F.amat.observe(h)); const l = S.profil.hal?.[F.id]; if (l > 1 && l <= F.n) $(`.halaman[data-n="${l}"]`).scrollIntoView(); posisi();
}
async function lukis(F, h) {
  const lebar = h.clientWidth, tanda = `${lebar}`; if (h.dataset.lebar === tanda) return; h.dataset.lebar = tanda;
  try {
    const p = await F.dok.getPage(+h.dataset.n), v0 = p.getViewport({ scale: 1 }); h.style.aspectRatio = `${v0.width}/${v0.height}`; const px = Math.min(2, devicePixelRatio || 1), v = p.getViewport({ scale: Math.min(lebar / v0.width * px, 4096 / Math.max(v0.width, v0.height)) }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Halaman ${h.dataset.n}`);
    await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; if (B === F && h.dataset.lebar === tanda) h.replaceChildren(c); p.cleanup();
  } catch { if (h.dataset.lebar === tanda) delete h.dataset.lebar; }
}
function hapus(h) { const c = h.firstChild; if (c) { c.width = c.height = 0; c.remove(); } delete h.dataset.lebar; } // lepaskan ingatan halaman yang sudah jauh
let tunda = 0;
function posisi() {
  if (!B?.n) return; const t = innerHeight * .4, h = $$('.halaman').find(x => x.getBoundingClientRect().bottom > t); if (!h) return; const n = +h.dataset.n; if (n === B.kini) return; B.kini = n; $('#baca-hal').textContent = `Halaman ${n} dari ${B.n}`; denyut();
  clearTimeout(tunda); const id = B.id; tunda = setTimeout(() => { const e = Object.entries({ ...S.profil.hal, [id]: undefined }).filter(x => x[1]).slice(-59); S.profil.hal = Object.fromEntries([...e, [id, n]]); simpan('profil', 'hari'); }, 1500);
}
addEventListener('scroll', posisi, { passive: true });
Object.assign(AKSI, {
  tutupBerkas: () => ke(asal), ulangBaca: () => halBaca($('#main'), B.id),
  ukurBaca: d => { const U = [1, 1.4, 2, 2.8], i = U.indexOf(B.skala) + +d.n, n = B.kini; if (!U[i]) return; B.skala = U[i]; $('#lembaran').style.setProperty('--skala', U[i]); $$('.halaman').forEach(h => { delete h.dataset.lebar; }); $(`.halaman[data-n="${n}"]`)?.scrollIntoView(); $$('.halaman').forEach(h => { const r = h.getBoundingClientRect(); if (r.bottom > -700 && r.top < innerHeight + 700) lukis(B, h); }); }
});
