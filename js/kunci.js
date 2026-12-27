// Kunci web: semua materi di data/*.bin terenkripsi. Kode pribadi membuka kunci isinya, lalu kunci itu (bukan kodenya) diingat di perangkat ini.
const TEMPAT = 'anamnesis-pintu', teks = s => new TextEncoder().encode(s), baca = b => new TextDecoder().decode(b), bita = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const rapikan = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0').replace(/U/g, 'V').slice(-12); // nama di depan kode boleh ikut ditulis, boleh tidak
let isi = null, film = null, milik = ''; // film = kunci kedua khusus daftar video, hanya dibawa sebagian kode
export const pemilikKode = () => milik, bisaVideo = () => !!film;
const daftar = async () => { const r = await fetch('data/kunci.json'); if (!r.ok) throw Error('kunci'); return r.json(); };
const simpan = v => { try { v ? localStorage.setItem(TEMPAT, v) : localStorage.removeItem(TEMPAT); } catch { /* simpanan diblokir: kodenya diminta lagi lain kali */ } };
const lepas = (kunci, iv, d, nama) => crypto.subtle.decrypt({ name: 'AES-GCM', iv, ...(nama ? { additionalData: teks(nama) } : {}) }, kunci, d);
async function pasang(d, k) { // k = kunci turunan kode; dicoba ke tiap gembok karena daftarnya tidak menyebut nama
  const kunci = await crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['decrypt']);
  for (const x of d.o) { let p; try { p = JSON.parse(baca(await lepas(kunci, bita(x.i), bita(x.d)))); } catch { continue; } const pakai = x => crypto.subtle.importKey('raw', bita(x), 'AES-GCM', false, ['decrypt']); isi = await pakai(p.k); film = p.v ? await pakai(p.v) : null; milik = p.n || ''; return true; } return false;
}
export async function sudahBuka() { // true = terbuka, false = belum pernah, 'ganti' = kode yang dulu dipakai di sini sudah tidak berlaku
  let k; try { k = bita(localStorage.getItem(TEMPAT) || ''); } catch { return false; }
  return k.length === 32 && (await pasang(await daftar(), k) || 'ganti');
}
export async function bukaPintu(kode) {
  const s = rapikan(kode); if (s.length < 12) return false; const d = await daftar(), sandi = await crypto.subtle.importKey('raw', teks(s), 'PBKDF2', false, ['deriveBits']);
  const k = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bita(d.s), iterations: d.n }, sandi, 256));
  if (!await pasang(d, k)) return false; simpan(btoa(String.fromCharCode(...k))); return true;
}
export const lupakanKunci = () => { simpan(null); isi = film = null; };
export async function muat(f) { // satu berkas materi: 12 bita awal adalah nomor acaknya
  const kunci = f === 'rak' ? film : isi; if (!kunci) throw Error(`${f} tidak termasuk kode ini`); const r = await fetch(`data/${f}.bin`); if (!r.ok) throw Error(f); const b = new Uint8Array(await r.arrayBuffer());
  return JSON.parse(baca(await kembang(new Uint8Array(await lepas(kunci, b.subarray(0, 12), b.subarray(12), f)))));
}
const kembang = async z => self.DecompressionStream ? new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : (await import('./kembang.js')).gunzip(z);
