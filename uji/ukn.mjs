// Memeriksa paket tryout soal UKNPDPD: node uji/ukn.mjs. Butuh folder materi/ yang sudah dibuka dengan alat/kunci.mjs buka.
import { readFileSync } from 'node:fs'; import { IRAMA } from '../js/ekg.js';
const baca = f => JSON.parse(readFileSync(new URL(`../materi/${f}.json`, import.meta.url), 'utf8')), G = baca('gambar').g, topik = new Set(baca('indeks').map(t => t.id)), wajib = new Set(baca('wajib').e.map(e => e[0])); let n = 0, salah = 0; const cek = (ok, ...t) => { n++; if (!ok) { salah++; console.log('✗', ...t); } };
const gambar = g => !g || (g.startsWith('ekg:') ? !!IRAMA[g.slice(4)] : !!G[g]), terang = s => (s.match(/\*/g) || []).length % 2 === 0 && !/—/.test(s);
for (const d of baca('ukn')) {
  const { q } = baca(d.id), no = new Set(q.map(x => x[8])); cek(/^u\d{4}$/.test(d.id) && q.length === d.n && d.b.reduce((a, b) => a + b, 0) === d.n && no.size === d.n && 'uck'.includes(d.s), d.id, 'jumlah soal dan bagian');
  for (const [s, o, e, j, gb, ge, w, t, i] of q) { const di = `${d.id} nomor ${i}`; cek(o.length === 5 && new Set(o.map(x => x.toLowerCase())).size === 5 && o.every(Boolean), di, 'lima pilihan berbeda'); cek(['dx', 'px', 'tx', 'ms', 'cg'].includes(j), di, 'jenis'); cek(gambar(gb) && gambar(ge), di, 'gambar', gb, ge); cek(topik.has(t) && wajib.has(w), di, 'topik', t, w); cek([s, e, ...o].every(terang) && s.endsWith('?') && e.length > 40, di, 'penulisan'); cek(!gb || /gambar/.test(s), di, 'gambar disebut di kasus'); }
}
console.log(`${n} pemeriksaan, ${salah} salah`); process.exit(salah ? 1 : 0);
