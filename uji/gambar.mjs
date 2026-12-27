// Memeriksa materi/gambar.json: berkas, tempatnya di materi, dan soal bergambar. Jalankan setelah materinya dibuka dengan alat/kunci.mjs: node uji/gambar.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
const web = new URL('../', import.meta.url), D = f => JSON.parse(readFileSync(new URL(`materi/${f}.json`, web), 'utf8'));
const G = D('gambar'), to = D('to'), T = {}; for (const s of D('stase')) for (const t of D(s.id)) T[t.id] = t;
let n = 0; const salah = [], cek = (ok, t) => { n++; if (!ok) salah.push(t); };
const JENIS = ['an', 'pa', 'mi', 'da', 'ra', 'kl', 'ba'], judul = new Set();
for (const [id, x] of Object.entries(G.g)) {
  cek(existsSync(new URL(`gambar/${id}.webp`, web)) && existsSync(new URL(`gambar/k/${id}.webp`, web)), `${id}: berkasnya tidak ada`);
  cek(JENIS.includes(x.n) && x.j && x.k && x.w && x.h && x.v, `${id}: keterangannya belum lengkap`); cek(x.l && (x.o || x.c && (x.s || x.l === 'Domain publik')), `${id}: sumber atau lisensinya kosong`);
  cek(!judul.has(x.j), `${id}: judul ganda`); judul.add(x.j); cek((x.k.match(/\*/g) || []).length % 2 === 0, `${id}: tanda bintang ganjil`);
}
for (const d of ['gambar/', 'gambar/k/']) for (const f of readdirSync(new URL(d, web))) if (f.endsWith('.webp')) cek(G.g[f.slice(0, -5)], `${d}${f}: tidak dipakai`);
for (const [t, a] of Object.entries(G.t)) for (const [id, i] of a) cek(G.g[id] && T[t]?.k[i], `${t}: gambar ${id} di kartu ${i}`);
for (const j of ['q', 'e']) for (const [s, id] of Object.entries(G[j])) { const [t, k] = s.split('-'), a = k[0] === 't' ? to[t] : T[t]?.[k[0]]; cek(a?.[+k.slice(1)] && G.g[id], `${s}: pasangannya ${id}`); }
for (const [t, a] of Object.entries(G.s)) a.forEach(([q, o, e, jn, id], i) => cek(T[t] && q && e && o.length === 5 && new Set(o).size === 5 && ['dx', 'px', 'tx', 'ms', 'cg'].includes(jn) && G.g[id], `${t}-g${i}: soal belum benar`));
console.log(salah.length ? salah.join('\n') : '', `\n${n} pemeriksaan, ${salah.length} salah`); process.exit(salah.length ? 1 : 0);
