// Gembok akun: menurunkan kunci dari kata sandi, membungkus isi, dan menyusun daftar akun. Tanpa menyentuh halaman, jadi dipakai juga oleh alat/kunci.mjs.
const teks = s => new TextEncoder().encode(s), baca = b => new TextDecoder().decode(b), HURUF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const bita = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const b64 = b => btoa(Array.from(new Uint8Array(b), c => String.fromCharCode(c)).join(''));
const aes = k => crypto.subtle.importKey('raw', bita(k), 'AES-GCM', false, ['encrypt', 'decrypt']), acak = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => HURUF[x & 31]);
export async function bungkus(k, o) { // 12 bita awal adalah nomor acaknya
  const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(k), teks(JSON.stringify(o)))), z = new Uint8Array(12 + d.length); z.set(iv); z.set(d, 12); return b64(z);
}
export async function lepas(k, s) { const z = bita(s); return JSON.parse(baca(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: z.subarray(0, 12) }, await aes(k), z.subarray(12)))); }

/* ---------- Nama akun dan kata sandi ---------- */
export const namaAkun = s => String(s).normalize('NFKD').toLowerCase().replace(/[^a-z0-9._]/g, '').replace(/^[._]+|[._]+$/g, '').slice(0, 24);
export const rapikan = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0').replace(/U/g, 'V').slice(-12); // sandi acak: huruf yang mirip disamakan, nama di depannya boleh ikut ditulis
const berkode = p => /^(?:[a-z0-9]+[\s\u2010-\u2015-]+)?[a-z0-9]{4}(?:[\s\u2010-\u2015-]+[a-z0-9]{4}){2}$/i.test(String(p).trim()); // bentuk XXXX-XXXX-XXXX
export const depanKode = p => berkode(p) ? namaAkun(String(p).trim().match(/^([a-z0-9]+)[\s\u2010-\u2015-]+[a-z0-9]{4}(?:[\s\u2010-\u2015-]+[a-z0-9]{4}){2}$/i)?.[1] || '') : '';
export const sandiBaru = () => { const a = acak(12).join(''); return `${a.slice(0, 4)}-${a.slice(4, 8)}-${a.slice(8)}`; };
export function lemah(p, u = '', paling = 10) { // daftar akunnya bisa diunduh siapa pun, jadi sandi pendek atau umum bisa ditebak komputer
  const s = String(p).trim().toLowerCase(); if (s.length < paling) return `Minimal ${paling} huruf atau angka.`;
  return new Set(s).size < 6 || /^\d+$/.test(s) || u && s.replace(u, '').length < 6 || /0?12345|abcdef|qwerty|password|katasandi|anamnesis|futuredocan/.test(s) ? 'Terlalu mudah ditebak. Pakai yang acak, atau gabungkan beberapa kata.' : '';
}
const bakuSandi = p => String(p).trim().normalize('NFC');
const turunkan = async (s, d) => b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bita(d.s), iterations: d.n }, await crypto.subtle.importKey('raw', teks(s), 'PBKDF2', false, ['deriveBits']), 256));
export const kunciAkun = (u, p, d) => turunkan(berkode(p) ? rapikan(p) : `${u}\n${bakuSandi(p)}`, d);
export const idKunci = async k => b64(await crypto.subtle.digest('SHA-256', teks(`id ${k}`))).slice(0, 12); // nomor gembok di daftar, tidak menunjukkan namanya
export async function cocokkan(u, p, d) { // mencari gembok yang cocok; g kosong berarti akunnya sedang dimatikan
  const coba = berkode(p) ? [rapikan(p)] : [`${u}\n${bakuSandi(p)}`, ...(rapikan(p).length === 12 ? [rapikan(p)] : [])];
  for (const s of coba) { const k = await turunkan(s, d), i = await idKunci(k); if (d.a[i] || d.x.includes(i)) return { k, i, g: d.a[i] }; } return null;
}

/* ---------- Buku akun: catatan lengkap semua akun, hanya terbuka untuk pengelola ----------
   Isinya { a: [{ j nomor tetap, u nama akun, n nama, p sandi, k kunci, i gembok, e putaran masuk, h hari sampai masuk ulang, v video, m pengelola, x mati, t dibuat }], k kunci isi, f kunci video } */
export const sapaan = n => /\d$/.test(n) ? '' : n; // nama bernomor seperti Teman1 tidak dipakai menyapa
export async function akunBaru({ n, u, p = sandiBaru(), h = 30, v = 0, m = 0 }, d) { const k = await kunciAkun(u, p, d); return { j: acak(8).join(''), u, n, p, k, i: await idKunci(k), e: 1, h, v: +!!v, m: +!!m, x: 0, t: Date.now() }; }
export async function susun(B, M, d) { // buku akun menjadi daftar gembok yang dipasang di web. r harus selalu naik, supaya perangkat tahu mana yang terbaru
  const a = {}, x = []; for (const o of [...B.a].sort((p, q) => p.i < q.i ? -1 : 1)) if (o.x) x.push(o.i); else a[o.i] = [await bungkus(o.k, { j: o.j, u: o.u, n: sapaan(o.n), h: o.m ? 0 : o.h, k: B.k, ...(o.v ? { v: B.f } : {}), ...(o.m ? { m: M } : {}) }), o.e];
  return { v: 3, r: (d.r || 0) + 1, s: d.s, n: d.n, a, x, m: await bungkus(M, B) };
}
