// Akun di perangkat ini: siapa yang sedang masuk, kunci isi web yang dibawanya, dan pemeriksaan apakah akunnya masih berlaku.
// Semua materi di data/*.bin terenkripsi. Kata sandi tidak pernah disimpan, hanya kunci turunannya. Akun pengelola tidak pernah keluar sendiri.
import { bita, lepas, cocokkan, idKunci, namaAkun } from './sandi.js';
const TEMPAT = 'anamnesis-masuk', LAMA = 'anamnesis-pintu', HARI = 864e5, LURING = 3 * HARI; // selain pengelola, akun harus bisa diperiksa lewat internet paling lama 3 hari sekali
const baca = k => { try { return localStorage.getItem(k); } catch { return null; } }, tulis = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
const urai = s => { try { const o = JSON.parse(s); return o?.d ? o : null; } catch { return null; } };
let D = urai(baca(TEMPAT)) || { a: '', d: {}, l: '', r: 0 }; // a akun yang dipakai, d semua akun yang masuk di sini, l pemilik catatan lama tanpa nama akun, r nomor daftar terbaru yang pernah dilihat
let saya = D.a, isi = null, film = null, P = null, bekas = ''; // bekas = nama akun yang baru saja dikeluarkan, untuk diisikan di halaman masuk. saya tidak berubah selama halaman terbuka, walau tab lain berganti akun. film = kunci kedua khusus daftar video
const ubah = f => { D = urai(baca(TEMPAT)) || D; f(D); return tulis(TEMPAT, JSON.stringify(D)); };
export const laci = k => saya ? saya === D.l ? k : `${k}@${saya}` : D.l ? '' : k; // tempat simpan per akun; kosong = belum ada yang masuk, jangan menyimpan apa pun
export const aku = () => P && { j: P.j, u: P.u, n: P.n, h: P.h, kelola: !!P.m, t: D.d[P.j]?.t || Date.now() }, bisaVideo = () => !!film, kunciBuku = () => P?.m || '';
export const akunBekas = () => bekas, masihSaya = () => (urai(baca(TEMPAT)) || D).a === saya; // tab lain tidak keluar dan tidak berganti akun
export const akunSini = () => Object.entries(D.d).filter(([j]) => j !== saya).map(([j, s]) => ({ j, u: s.u, n: s.s || s.n || s.u })).sort((a, b) => a.u.localeCompare(b.u, 'id', { numeric: true }));

export async function daftarAkun(salinan) { // salinan = boleh memakai yang tersimpan saat app dipasang, untuk perangkat yang sedang luring
  const c = new AbortController(), w = setTimeout(() => c.abort(), 10000);
  try { const r = await fetch(`data/akun.json${salinan ? '' : `?t=${Date.now()}`}`, { cache: 'no-store', signal: c.signal }), d = r.ok && await r.json(); if (d?.v !== 3) throw Error('akun'); return d; } finally { clearTimeout(w); }
}
async function pasang(p) { const pakai = k => crypto.subtle.importKey('raw', bita(k), 'AES-GCM', false, ['decrypt']); [isi, film] = [await pakai(p.k), p.v ? await pakai(p.v) : null]; P = p; }
const catat = (p, x, r) => ubah(D => { const k = Date.now(); D.d[p.j] = { i: x.i, k: x.k, w: x.g[0], e: x.g[1], t: k, c: k, u: p.u, n: p.n }; D.a = p.j; D.l ||= p.j; D.r = Math.max(D.r || 0, r); });
const hapus = j => { bekas = D.d[j]?.u || ''; ubah(D => { delete D.d[j]; if (D.a === j) D.a = ''; }); };

/* ---------- Masuk, keluar, dan berganti akun ---------- */
export async function masuk(nama, sandi) { // 'ya' = halaman perlu dimuat ulang, 'langsung' = simpanan diblokir jadi lanjut di halaman ini, selain itu sebabnya. Tanpa internet: melempar galat
  const u = namaAkun(nama); let d = await daftarAkun(); if (d.r < (D.r || 0)) d = await daftarAkun(); const x = await cocokkan(u, sandi, d); if (!x) return 'salah'; if (!x.g) return 'mati';
  const p = await lepas(x.k, x.g[0]); if (u && p.u !== u) return 'nama'; if (catat(p, x, d.r)) return 'ya'; saya = p.j; await pasang(p); return 'langsung';
}
const lupaDrive = () => navigator.serviceWorker?.controller?.postMessage('lupa'); // pengalir video tidak boleh memakai akun Google milik akun sebelumnya
export const pakaiAkun = j => { lupaDrive(); ubah(D => { D.a = D.d[j] ? j : ''; }); }, keluar = () => { lupaDrive(); hapus(saya); };
export const masukLangsung = (o, g, r) => { lupaDrive(); return catat({ j: o.j, u: o.u, n: o.n }, { i: o.i, k: o.k, g }, r); }; // pengelola membuka akun lain dari halaman Kelola
export const siapkanDiri = o => { const s = D.d[o.j]; if (s && (s.i !== o.i || s.e !== o.e)) ubah(D => { if (D.d[o.j]) D.d[o.j].b = { i: o.i, k: o.k, e: o.e }; }); }; // dicatat sebelum menyimpan: bila jawabannya hilang, pengelola tetap tidak keluar dari sandi barunya sendiri
export const segarkanDiri = (o, g, r) => ubah(D => { const s = D.d[o.j]; if (s && g) { delete s.b; Object.assign(s, { i: o.i, k: o.k, w: g[0], e: g[1], c: Date.now(), u: o.u, n: o.n }); } D.r = Math.max(D.r || 0, r); }); // sandi sendiri diganti dari sini: perangkat ini tidak ikut keluar

export const catatNama = n => { if (D.d[saya] && D.d[saya].s !== n) ubah(D => { if (D.d[saya]) D.d[saya].s = n; }); }; // nama panggilan, supaya mudah dikenali di pilihan akun

/* ---------- Saat dibuka ---------- */
async function dariKode() { // perangkat yang dulu dibuka dengan kode dikenali akunnya, tanpa masuk ulang
  const k = baca(LAMA), d = await daftarAkun().catch(() => daftarAkun(true)), i = await idKunci(k), g = d.a[i];
  if (g) { const p = await lepas(k, g[0]); catat(p, { k, i, g }, d.r); saya = p.j; } tulis(LAMA, null); return g ? '' : d.x.includes(i) ? 'mati' : 'ganti';
}
export async function bukaSesi() { // 'ya' = akunnya siap, '' = belum ada yang masuk, selain itu alasan harus masuk lagi. 'luring' dan 'lamaluring' tidak mengeluarkan akunnya
  if (!saya && !Object.keys(D.d).length && baca(LAMA)) try { const r = await dariKode(); if (r) return r; } catch { return 'luring'; }
  const s = D.d[saya]; if (!s) return ''; let p; try { p = await lepas(s.k, s.w); } catch { hapus(saya); return 'ganti'; }
  if (!p.m && p.h && Date.now() - s.t > p.h * HARI) { hapus(saya); return 'lama'; }
  if (!p.m && Date.now() - s.c > LURING) { const r = await periksa(); if (r !== 'ya') return r || 'lamaluring'; } else await pasang(p);
  return 'ya';
}
export async function periksa() { // 'ya', 'ubah' = haknya berubah, '' = belum bisa diperiksa, selain itu alasan akunnya dikeluarkan
  const s = D.d[saya]; if (!s) return ''; let d; try { d = await daftarAkun(); } catch { return ''; } if (d.r < (D.r || 0)) return ''; // jaringan memberi salinan yang lebih lama
  if (s.b && d.a[s.b.i]?.[1] === s.b.e) { ubah(D => { const o = D.d[saya]; if (o?.b) { Object.assign(o, o.b); delete o.b; } }); return periksa(); }
  const g = d.a[s.i]; if (g?.[1] !== s.e) { hapus(saya); return g ? 'ulang' : d.x.includes(s.i) ? 'mati' : 'ganti'; }
  const lama = P, p = P && g[0] === s.w ? P : await lepas(s.k, g[0]);
  ubah(D => { D.r = d.r; for (const j in D.d) { const o = D.d[j], b = d.a[o.i]; if (b?.[1] !== o.e) { delete D.d[j]; continue; } if (j === saya) Object.assign(o, { c: Date.now(), w: g[0], u: p.u, n: p.n }); } }); // akun lain di perangkat ini yang sudah tidak berlaku ikut dibersihkan
  if (p !== P) await pasang(p); return lama && !lama.v !== !p.v ? 'ubah' : 'ya';
}

/* ---------- Isi web ---------- */
export async function muat(f) { // satu berkas materi: 12 bita awal adalah nomor acaknya, nama berkasnya ikut diperiksa
  const kunci = f === 'rak' ? film : isi; if (!kunci) throw Error(`${f} tidak termasuk akun ini`); const r = await fetch(`data/${f}.bin`); if (!r.ok) throw Error(f); const b = new Uint8Array(await r.arrayBuffer());
  return JSON.parse(new TextDecoder().decode(await kembang(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: new TextEncoder().encode(f) }, kunci, b.subarray(12))))));
}
const kembang = async z => self.DecompressionStream ? new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : (await import('./kembang.js')).gunzip(z);
