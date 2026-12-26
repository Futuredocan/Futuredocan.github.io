// Akun Google di web mandiri: masuk sekali, kunci Drive diperbarui diam-diam, dan progres disimpan di ruang tersembunyi Drive milik pengguna sendiri.
import { GOOGLE } from './rumah.js';
import { $, S, R, AKSI, awan, satukan, isiSimpanan, simpan, lembar, kabar } from './inti.js';
import { bukaKode } from './masuk.js';

export const adaGoogle = !!GOOGLE?.id;
const IZIN = { data: 'https://www.googleapis.com/auth/drive.appdata', drive: 'https://www.googleapis.com/auth/drive.readonly' }, NAMA = 'anamnesis.json';
const baca = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const tulis = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* penuh atau diblokir */ } };
let kini = baca('anamnesis-kunci'), orang = baca('anamnesis-akun'), proses = null;
export const akun = () => orang, punya = k => !!kini?.s?.includes(IZIN[k]);
const sah = (detik = 60) => !!kini && kini.x - Date.now() > detik * 1000;

/* ---------- Masuk dan memperbarui kunci ---------- */
const nomor = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
const alamat = o => `${GOOGLE.masuk}?${new URLSearchParams({ client_id: GOOGLE.id, redirect_uri: `${location.origin}/`, response_type: 'token', scope: Object.values(IZIN).join(' '), include_granted_scopes: 'true', ...(orang ? { login_hint: orang.e } : {}), ...o })}`;
const simpanKunci = p => { kini = { t: p.get('access_token'), x: Date.now() + (+p.get('expires_in') || 3600) * 1000, s: p.get('scope') || '' }; tulis('anamnesis-kunci', kini); awan.putus = false; };
export function pergi(cara, tujuan = location.hash || '#hari') { // cara 0 = pilih akun, 1 = diam-diam, 2 = diam-diam dulu lalu pilih akun
  const n = nomor(); tulis('anamnesis-titip', { n, k: tujuan, c: cara }); location.assign(alamat({ state: n, ...(cara ? { prompt: 'none' } : orang ? {} : { prompt: 'select_account' }) })); return new Promise(() => {});
}
function bingkai() { // perbarui lewat bingkai tersembunyi; peramban yang membatasi kuki (Safari) memakai pergi()
  return new Promise((ok, gagal) => {
    const tolak = code => { awan.putus = true; gagal({ code }); };
    if (!orang) return tolak('belum_masuk'); if (!navigator.onLine) return gagal({ code: 'luring' }); if (baca('anamnesis-bingkai') === 0) return tolak('ketuk');
    const n = nomor(), f = document.createElement('iframe'); f.hidden = true; f.title = 'Menyambungkan akun'; f.src = alamat({ state: n, prompt: 'none' });
    const tutup = () => { clearTimeout(w); removeEventListener('message', dengar); f.remove(); }, w = setTimeout(() => { tutup(); tulis('anamnesis-bingkai', 0); tolak('ketuk'); }, 8000);
    const dengar = e => { if (e.origin !== location.origin || e.source !== f.contentWindow || !e.data?.google) return; const p = new URLSearchParams(e.data.google); if (p.get('state') !== n) return; tutup(); if (p.get('access_token')) { simpanKunci(p); ok(kini.t); } else { tulis('anamnesis-bingkai', 0); tolak('ketuk'); } };
    addEventListener('message', dengar); document.body.append(f);
  });
}
export const kunci = paksa => !paksa && sah() ? Promise.resolve(kini.t) : proses ||= bingkai().finally(() => { proses = null; });
if (adaGoogle && 'serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', async e => { if (!e.data?.mintaKunci) return; try { await kunci(!!kini && e.data.bekas === kini.t); e.ports[0].postMessage({ t: kini.t, x: kini.x }); } catch { e.ports[0].postMessage(null); } }); // pengalir video meminta kunci dari sini

/* ---------- Panggilan ke Drive ---------- */
async function galat(r) {
  let x = {}; try { x = (await r.json()).error || {}; } catch { /* bukan JSON */ } const a = [x.errors?.[0]?.reason, ...(x.details || []).map(d => d.reason)].join(' ');
  return { code: /accessNotConfigured|SERVICE_DISABLED/.test(a) ? 'api_mati' : /insufficient|SCOPE/i.test(a) ? 'izin' : /[Qq]uota/.test(a) ? 'kuota' : /cannotDownload|NotDownloadable/i.test(a) ? 'dilarang' : r.status === 404 ? 'tidak_ada_akses' : r.status === 401 ? 'ketuk' : 'sibuk', status: r.status };
}
export async function api(jalan, o = {}) {
  for (let i = 0; ; i++) {
    const k = await kunci(i > 0); let r; try { r = await fetch(GOOGLE.api + jalan, { ...o, headers: { ...o.headers, Authorization: `Bearer ${k}` } }); } catch { throw { code: 'luring' }; }
    if (r.status === 401 && !i) continue; if (!r.ok) throw await galat(r); return r;
  }
}
const PROYEK = () => `https://console.cloud.google.com/apis/library/drive.googleapis.com?project=${GOOGLE.id.split('-')[0]}`;
export const sebab = e => ({ // judul, penjelasan, tombol
  belum_masuk: ['Sambungkan Google dulu', 'Videonya dibaca langsung dari Drive-mu, jadi butuh akun Google yang punya akses ke folder.', '<button class="tb utama" data-a="masukGoogle">Masuk dengan Google</button>'],
  ketuk: ['Sambungan Google perlu disegarkan', 'Cukup sekali ketuk, lalu kamu kembali ke sini.', '<button class="tb utama" data-a="masukGoogle">Sambungkan lagi</button>'],
  izin: ['Izin Drive belum dicentang', 'Masuk sekali lagi, lalu centang semua kotak izin yang muncul.', '<button class="tb utama" data-a="izinGoogle">Beri izin</button>'],
  api_mati: ['Tinggal satu tombol lagi', 'Google Drive API di proyek Google-mu belum aktif. Buka halamannya, tekan Enable, tunggu sekitar 1 menit, lalu coba lagi.', `<a class="tb utama" href="${adaGoogle ? PROYEK() : ''}" target="_blank" rel="noopener">Buka halamannya</a><button class="tb" data-a="masukGoogle">Coba lagi</button>`],
  tidak_ada_akses: ['Akun ini belum punya akses', 'Pakai akun Google yang bisa membuka folder Drive-mu.', '<button class="tb utama" data-a="gantiAkun">Ganti akun</button>'],
  kuota: ['Drive sedang membatasi video ini', 'Terlalu banyak yang menontonnya hari ini. Coba lagi beberapa jam lagi.', ''], dilarang: ['Pemilik folder membatasi video ini', 'Video ini hanya bisa diputar di Google Drive.', ''],
  peramban: ['Pemutarnya belum siap', 'Buka futuredocan.github.io di Chrome atau Safari, bukan dari dalam app lain, lalu coba lagi.', '<button class="tb utama" data-a="ulangFilm">Coba lagi</button>'],
  luring: ['Tidak ada koneksi', 'Video butuh internet. Materi, kartu, dan soal tetap bisa dipakai.', ''], sibuk: ['Drive tidak menjawab', 'Tunggu sebentar, lalu coba lagi.', '']
}[e?.code] || ['Drive tidak menjawab', 'Tunggu sebentar, lalu coba lagi.', '']);

/* ---------- Progres di akun ---------- */
const urut = o => Array.isArray(o) ? o.map(urut) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, urut(o[k])])) : o; // urutan tetap, supaya mudah dibandingkan
const depan = () => (orang.n.trim().split(/\s+/)[0] || 'Dokter').slice(0, 18); // nama panggilan awal dari nama akun, bisa diganti di Progres
const lewat = async (b, alat) => new Response(b.stream().pipeThrough(alat)); let lihat = null, kotor = false, jeda = 0, jalan = null, segarkan = () => {};
async function kerja(baru) {
  if (!orang || !punya('data')) return; kotor = false; let ubah = false;
  const a = (await (await api(`/drive/v3/files?spaces=appDataFolder&orderBy=createdTime&fields=files(id,modifiedTime)&q=${encodeURIComponent(`name = '${NAMA}' and trashed = false`)}`)).json()).files || [], sama = a.length === 1 && lihat?.id === a[0].id && lihat.t === a[0].modifiedTime;
  let jauh = sama ? lihat.isi : ''; if (!sama) for (const f of a) { const r = await api(`/drive/v3/files/${f.id}?alt=media`); let t; try { t = await (await lewat(await r.blob(), new DecompressionStream('gzip'))).text(); const x = JSON.parse(t); if (satukan(x, baru)) ubah = true; if (x.kode && !R.video.length && await bukaKode(x.kode, true)) ubah = true; jauh = a.length === 1 ? t : ''; } catch { /* berkas rusak, ditimpa di bawah */ } }
  if (!S.profil.nama) { S.profil.nama = depan(); simpan('profil'); } const isi = JSON.stringify(urut(isiSimpanan())); let t = a[0]?.modifiedTime, id = a[0]?.id;
  if (isi !== jauh) {
    const z = await (await lewat(new Blob([isi]), new CompressionStream('gzip'))).blob();
    if (!id) id = (await (await api('/drive/v3/files?fields=id', { method: 'POST', body: JSON.stringify({ name: NAMA, parents: ['appDataFolder'], mimeType: 'application/gzip' }), headers: { 'Content-Type': 'application/json' } })).json()).id;
    t = (await (await api(`/upload/drive/v3/files/${id}?uploadType=media&fields=modifiedTime`, { method: 'PATCH', body: z, keepalive: document.hidden && z.size < 60000, headers: { 'Content-Type': 'application/gzip' } })).json()).modifiedTime;
  }
  for (const f of a.slice(1)) await api(`/drive/v3/files/${f.id}`, { method: 'DELETE' }).catch(() => {}); // dua perangkat pernah membuat berkas bersamaan
  lihat = { id, t, isi }; awan.kapan = Date.now(); awan.ada = true; if (ubah) segarkan(true);
}
const teks = s => new TextEncoder().encode(s), sari = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', teks(s))), bita = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function bukaDaftar() { // daftar video terbuka sendiri bila akun ini bisa melihat salah satu berkas kuncinya di Drive
  if (R.video.length || !punya('drive')) return; const x = await (await fetch('data/rak.json')).json(); if (!x.g) return;
  const a = (await (await api(`/drive/v3/files?${new URLSearchParams({ q: x.q, pageSize: 200, fields: 'files(id)' })}`)).json()).files || [];
  for (const { id } of a) { const g = x.g[[...(await sari(`cap${x.s}${id}`))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('')]; if (!g) continue; const k = await crypto.subtle.importKey('raw', await sari(`kunci${x.s}${id}`), 'AES-GCM', false, ['decrypt']); return bukaKode(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bita(g.i) }, k, bita(g.d))), true); }
}
export const sinkron = baru => jalan ||= kerja(baru).catch(e => { kotor = true; throw e; }).finally(() => { jalan = null; });
const coba = () => sinkron().catch(() => { /* dicoba lagi saat ada perubahan atau halaman dibuka lagi */ });
export function mulaiSinkron(f) {
  if (!adaGoogle) return; segarkan = f; awan.tanya = false;
  awan.titip = () => { if (!orang) return; kotor = true; clearTimeout(jeda); jeda = setTimeout(coba, Math.max(5000, 45000 - (Date.now() - awan.kapan))); };
  document.addEventListener('visibilitychange', () => { if (!orang) return; if (!document.hidden) segarkanSendiri(); if (document.hidden ? kotor && sah(5) : Date.now() - awan.kapan > 90000) coba(); }); if (orang && !awan.kapan) coba();
}

/* ---------- Saat app dibuka ---------- */
const hidup = () => fetch(`${GOOGLE.api}/drive/v3/about`, { mode: 'no-cors', signal: AbortSignal.timeout(2500) }).then(() => true, () => false); // isinya tidak dibaca, cukup tahu Google terjangkau
const diMenu = () => ['', 'hari', 'battle', 'kartu', 'ujian', 'osce', 'drive', 'progres'].includes(location.hash.slice(1)) && !$('#lembar').open;
async function segarkanSendiri(layar) { // Safari dan sejenisnya: singgah sebentar ke Google saat app dibuka atau dilihat lagi, paling sering 10 menit sekali
  const perlu = () => orang && !sah() && navigator.onLine && baca('anamnesis-bingkai') === 0 && Date.now() - (baca('anamnesis-coba') || 0) > 6e5 && (layar || diMenu()); if (!perlu() || !await hidup() || !perlu()) return;
  tulis('anamnesis-coba', Date.now()); layar?.('Menyambungkan akun Google'); return pergi(1);
}
export async function sambut(layar) { // mengolah jawaban Google, atau menyegarkan kunci lama di peramban yang tidak bisa diam-diam
  if (!adaGoogle) return {}; const h = window.__google; window.__google = null;
  if (h) {
    const p = new URLSearchParams(h), t = baca('anamnesis-titip'); tulis('anamnesis-titip', null); if (!t || p.get('state') !== t.n) return {};
    if (!p.get('access_token')) { if (t.c === 2) return pergi(0, t.k); awan.putus = !!orang; return { ke: t.k, kabar: t.c ? '' : 'Login Google dibatalkan.' }; }
    const dulu = orang?.e; simpanKunci(p); if (!t.c) tulis('anamnesis-bingkai', null); // beri kesempatan cara diam-diam lagi
    layar(dulu ? 'Menyambungkan akun Google' : 'Mengambil progresmu');
    try {
      const u = (await (await api('/drive/v3/about?fields=user(displayName,emailAddress)')).json()).user; const baru = u.emailAddress !== dulu; orang = { n: u.displayName || '', e: u.emailAddress }; tulis('anamnesis-akun', orang);
      if (punya('data')) await sinkron(baru); await bukaDaftar().catch(() => { /* masih bisa dibuka dengan kode */ }); if (!S.profil.nama) { S.profil.nama = depan(); simpan('profil'); }
      return { ke: t.k, kabar: baru ? `Halo, ${S.profil.nama}. Akun Google tersambung.` : '', galat: punya('data') && punya('drive') ? null : { code: 'izin' } };
    } catch (e) { return { ke: t.k, galat: e }; }
  }
  await segarkanSendiri(layar); return {};
}
export const ajakGoogle = () => adaGoogle && (awan.putus || !orang && R.video.length) ? `<div class="ajak-g"><p><b>${awan.putus ? 'Sambungan Google terputus' : 'Sambungkan akun Google'}</b><br>${awan.putus ? 'Progresmu aman di sini. Sambungkan lagi supaya sama di semua perangkat.' : 'Progres ikut ke semua perangkat, dan video diputar langsung di sini.'}</p><button class="tb google" data-a="masukGoogle">${awan.putus ? 'Sambungkan lagi' : 'Masuk dengan Google'}</button></div>` : '';
export const kabariSebab = e => { const [j, t, b] = sebab(e); lembar(j, `<p>${t}</p>${b ? `<div class="baris">${b}</div>` : ''}`); };
Object.assign(AKSI, {
  masukGoogle: d => pergi(orang ? 2 : 0, d.ke || undefined), izinGoogle: () => { tulis('anamnesis-titip', null); const n = nomor(); tulis('anamnesis-titip', { n, k: location.hash || '#hari', c: 0 }); location.assign(alamat({ state: n, prompt: 'consent' })); },
  gantiAkun: () => { orang = null; pergi(0); },
  sinkronkan: async () => { if (!sah() && baca('anamnesis-bingkai') === 0) return pergi(2); kabar('Menyinkronkan'); try { await sinkron(); kabar('Progres sudah sama di semua perangkat.'); segarkan(); } catch (e) { kabariSebab(e); } },
  keluarGoogle: () => { for (const k of ['kunci', 'akun', 'titip', 'coba', 'bingkai']) tulis(`anamnesis-${k}`, null); kini = orang = lihat = null; awan.ada = awan.putus = false; dispatchEvent(new HashChangeEvent('hashchange')); kabar('Akun Google dilepas dari perangkat ini. Progresnya tetap ada.'); }
});

/* ---------- Mencari berkas, dengan bentuk yang sama seperti penghubung Drive di app lama ---------- */
let pemilik; // pemilik folder dibaca saat jalan, tidak ditulis di kode
export const jembatan = () => ({ callTool: async (_, alat, i) => {
  if (alat !== 'search_files') throw { code: 'tidak_ada' }; const akar = i.query.match(/'([\w-]+)' in ancestors and /)?.[1];
  if (akar && pemilik === undefined) pemilik = await api(`/drive/v3/files/${akar}?fields=owners(emailAddress)`).then(r => r.json()).then(x => x.owners?.[0]?.emailAddress || '').catch(() => '');
  const q = i.query.replace(/'[\w-]+' in ancestors and /, pemilik ? `'${pemilik}' in owners and ` : '').replace(/\btitle (contains|=)/g, 'name $1').replace(/\bparentId = ('[\w-]+')/g, '$1 in parents');
  const r = await (await api(`/drive/v3/files?${new URLSearchParams({ q: `${q} and trashed = false`, pageSize: i.pageSize || 40, fields: 'nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink)', ...(i.orderBy && !/fullText/.test(q) ? { orderBy: i.orderBy } : {}), ...(i.pageToken ? { pageToken: i.pageToken } : {}) })}`)).json();
  return { payload: { files: (r.files || []).map(f => ({ id: f.id, title: f.name, mimeType: f.mimeType, fileSize: f.size, modifiedTime: f.modifiedTime, viewUrl: f.webViewLink })), nextPageToken: r.nextPageToken } };
} });
