// Kembali dari login Google: jawabannya ada di alamat. Di bingkai tersembunyi cukup kabari halaman utama, di halaman utama simpan lalu bersihkan alamatnya.
(() => {
  const h = location.hash.slice(1); if (!/(^|&)state=/.test(h) || !/(^|&)(access_token|error)=/.test(h)) return;
  if (self !== top) { window.__diam = true; parent.postMessage({ google: h }, location.origin); window.stop(); return; }
  window.__google = h; history.replaceState(null, '', location.pathname);
})();
