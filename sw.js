// Semua berkas app disalin ke perangkat saat pertama dibuka, jadi Anamnesis bisa dipakai tanpa internet.
const VERSI = 'anamnesis-ac47ff7679de';
const ISI = ["./", "aset/apple-touch-icon.png", "aset/ikon-192.png", "aset/ikon-512.png", "aset/ikon-penuh-512.png", "aset/logo.svg", "aset/plus-jakarta-sans.woff2", "css/gaya.css", "css/huruf.css", "css/laga.css", "data/anak.json", "data/bedah.json", "data/emergensi.json", "data/forensik.json", "data/ikm.json", "data/indeks.json", "data/interna.json", "data/jiwa.json", "data/kardiopulmo.json", "data/kulit.json", "data/mata.json", "data/obgyn.json", "data/osce.json", "data/rak.json", "data/saraf.json", "data/stase.json", "data/tht.json", "data/to.json", "js/app.js", "js/battle.js", "js/belajar.js", "js/dek.js", "js/drive.js", "js/ekg.js", "js/hari.js", "js/inti.js", "js/kartu.js", "js/latihan.js", "js/lawan.js", "js/masuk.js", "js/osce.js", "js/pasien.js", "js/progres.js", "js/rumah.js", "js/tryout.js", "js/tutor.js", "js/video.js", "manifest.webmanifest"];
addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(ISI.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('anamnesis-') && x !== VERSI).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const beranda = e.request.mode === 'navigate' && /^\/(index\.html)?$/.test(u.pathname);
  e.respondWith(caches.open(VERSI).then(c => c.match(beranda ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
