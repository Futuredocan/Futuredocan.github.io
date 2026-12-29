// Semua berkas app disalin ke perangkat saat pertama dibuka, jadi Anamnesis bisa dipakai tanpa internet.
const VERSI = 'anamnesis-01c2a2dca567';
const ISI = ["./", "aset/apple-touch-icon.png", "aset/caveat.woff2", "aset/ikon-192.png", "aset/ikon-512.png", "aset/ikon-penuh-512.png", "aset/logo.svg", "aset/plus-jakarta-sans.woff2", "css/akun.css", "css/film.css", "css/gambar.css", "css/gaya.css", "css/huruf.css", "css/laga.css", "css/resep.css", "css/ukn.css", "css/wajib.css", "data/akun.json", "data/anak.bin", "data/bedah.bin", "data/emergensi.bin", "data/farmakologi.bin", "data/forensik.bin", "data/gambar.bin", "data/ikm.bin", "data/indeks.bin", "data/interna.bin", "data/jiwa.bin", "data/kardiopulmo.bin", "data/kulit.bin", "data/mata.bin", "data/obat.bin", "data/obgyn.bin", "data/osce.bin", "data/rak.bin", "data/resep.bin", "data/saraf.bin", "data/stase.bin", "data/tht.bin", "data/to.bin", "data/u2208.bin", "data/u2211.bin", "data/u2302.bin", "data/u2305.bin", "data/u2308.bin", "data/u2311.bin", "data/u2402.bin", "data/u2405.bin", "data/u2408.bin", "data/ukn.bin", "data/wajib.bin", "js/app.js", "js/baca.js", "js/battle.js", "js/belajar.js", "js/bioskop.js", "js/dek.js", "js/drive.js", "js/ekg.js", "js/gambar.js", "js/google.js", "js/hari.js", "js/inti.js", "js/kartu.js", "js/kelola.js", "js/kembang.js", "js/kunci.js", "js/latihan.js", "js/lawan.js", "js/masuk.js", "js/obat.js", "js/osce.js", "js/pasien.js", "js/pena.js", "js/pintu.js", "js/progres.js", "js/resep.js", "js/rumah.js", "js/sandi.js", "js/telaah.js", "js/tryout.js", "js/tutor.js", "js/ukn.js", "js/video.js", "js/wajib.js", "manifest.webmanifest"];
addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(ISI.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('anamnesis-') && x !== VERSI).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const film = u.pathname.match(/\/_drive\/([\w-]+)$/); if (film) return e.respondWith(alirkan(e, film[1], u.searchParams).catch(() => new Response('', { status: 502 })));
  if (/\/gambar\/(k\/)?[\w-]+\.webp$/.test(u.pathname)) return e.respondWith(gambar(e));
  if (u.search && u.pathname.endsWith('/data/akun.json')) return; // pemeriksaan akun selalu ke jaringan; tanpa ?t= memakai salinan saat dipasang
  const beranda = e.request.mode === 'navigate' && /^\/(index\.html)?$/.test(u.pathname);
  e.respondWith(caches.open(VERSI).then(c => c.match(beranda ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

/* Gambar materi disimpan saat pertama kali dibuka, terpisah dari berkas app, supaya tidak diunduh ulang tiap versi baru */
async function gambar(e) {
  const c = await caches.open('gambar-anamnesis'), ada = await c.match(e.request); if (ada) return ada;
  const r = await fetch(e.request); if (r.ok) { const s = r.clone(); e.waitUntil(c.delete(e.request, { ignoreSearch: true }).then(() => c.put(e.request, s)).catch(() => {})); } return r; // gambar yang diganti menghapus versi lamanya
}

/* Video dan berkas dari Drive dialirkan sepotong demi sepotong. Kunci akunnya diminta dari halaman yang sedang terbuka dan tidak pernah disimpan di sini. */
const API = 'https://www.googleapis.com', SAFARI = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent), POTONG = 8 * 1048576; let kunci = null;
addEventListener('message', e => { if (e.data === 'lupa') kunci = null; }); // akun web berganti atau keluar
async function mintaKunci(id, bekas) { // bekas = kunci yang baru saja ditolak Drive
  const h = (id && await clients.get(id)) || (await clients.matchAll({ type: 'window' }))[0]; if (!h) throw 0;
  return new Promise((ok, gagal) => { const m = new MessageChannel(), w = setTimeout(gagal, 15000); m.port1.onmessage = x => { clearTimeout(w); x.data ? ok(kunci = x.data) : gagal(); }; h.postMessage({ mintaKunci: 1, bekas }, [m.port2]); });
}
async function alirkan(e, id, p) {
  const total = +p.get('u') || 0, utuh = !e.request.headers.has('range'), m = /bytes=(\d*)-(\d*)/.exec(e.request.headers.get('range') || '') || []; let a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : total - 1; if (!m[1] && m[2]) { a = Math.max(0, total - +m[2]); b = total - 1; }
  if (a >= total) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } }); b = Math.min(b, total - 1); if (!SAFARI && !utuh) b = Math.min(b, a + POTONG - 1);
  let bekas; for (let i = 0; i < 2; i++) {
    if (!kunci || kunci.x - Date.now() < 60000 || kunci.t === bekas) await mintaKunci(e.clientId, bekas);
    const r = await fetch(`${API}/drive/v3/files/${id}?alt=media&supportsAllDrives=true`, { headers: { Authorization: `Bearer ${kunci.t}`, ...(utuh ? {} : { Range: `bytes=${a}-${b}` }) } }); if (r.status === 401) { bekas = kunci.t; continue; } if (!r.ok) return new Response(null, { status: r.status });
    if (utuh) return new Response(r.body, { headers: { 'Content-Type': p.get('j') || 'application/octet-stream', 'Content-Length': `${total}`, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' } });
    const isi = r.status === 206 ? r.body : (await r.arrayBuffer()).slice(a, b + 1);
    return new Response(isi, { status: 206, headers: { 'Content-Type': p.get('j') || 'video/mp4', 'Content-Range': `bytes ${a}-${b}/${total}`, 'Content-Length': `${b - a + 1}`, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' } });
  }
  return new Response(null, { status: 401 });
}
