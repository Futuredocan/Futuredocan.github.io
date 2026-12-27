// Pembuka gzip untuk peramban lama yang belum punya DecompressionStream, misalnya iPhone sebelum iOS 16.4 (RFC 1951).
const PJ = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], PT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const JJ = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], JT = JJ.map((_, i) => i < 4 ? 0 : (i >> 1) - 1), URUT = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
const pohon = l => { const c = new Uint16Array(16), a = new Uint16Array(17), s = new Uint16Array(l.length); l.forEach(x => { c[x]++; }); c[0] = 0; for (let i = 1; i < 16; i++) a[i + 1] = a[i] + c[i]; l.forEach((x, i) => { if (x) s[a[x]++] = i; }); return [c, s]; };
export function gunzip(z) {
  const n = z.length, h = new Uint8Array((z[n - 4] | z[n - 3] << 8 | z[n - 2] << 16 | z[n - 1] << 24) >>> 0); let p = 10, bit = 0, ada = 0, o = 0; // kepala gzip dari alat/kunci.mjs selalu 10 bita
  const ambil = k => { while (ada < k) { bit |= z[p++] << ada; ada += 8; } const v = bit & (1 << k) - 1; bit >>>= k; ada -= k; return v; };
  const huruf = ([c, s]) => { let k = 0, f = 0, i = 0; for (let b = 1; b < 16; b++) { k |= ambil(1); if (k - c[b] < f) return s[i + k - f]; i += c[b]; f = f + c[b] << 1; k <<= 1; } throw Error('gzip rusak'); };
  const tetap = [pohon(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)), pohon(Array(30).fill(5))];
  for (let akhir = 0; !akhir;) {
    akhir = ambil(1); const cara = ambil(2);
    if (!cara) { bit = ada = 0; const l = z[p] | z[p + 1] << 8; p += 4; h.set(z.subarray(p, p + l), o); p += l; o += l; continue; }
    let [a, b] = tetap;
    if (cara === 2) { const na = ambil(5) + 257, nb = ambil(5) + 1, nc = ambil(4) + 4, l = Array(19).fill(0); for (let i = 0; i < nc; i++) l[URUT[i]] = ambil(3); const c = pohon(l), m = []; while (m.length < na + nb) { const x = huruf(c); if (x < 16) m.push(x); else { const v = x === 16 ? m[m.length - 1] : 0; for (let r = x === 16 ? 3 + ambil(2) : x === 17 ? 3 + ambil(3) : 11 + ambil(7); r--;) m.push(v); } } a = pohon(m.slice(0, na)); b = pohon(m.slice(na)); }
    for (let x; (x = huruf(a)) !== 256;) { if (x < 256) { h[o++] = x; continue; } x -= 257; let l = PJ[x] + ambil(PT[x]); const y = huruf(b), j = JJ[y] + ambil(JT[y]); for (; l--; o++) h[o] = h[o - j]; }
  }
  return h;
}
