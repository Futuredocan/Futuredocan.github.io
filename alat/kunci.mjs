// Mengunci isi web. Materi asli ada di materi/*.json yang tidak pernah dikirim ke GitHub; yang dipasang hanya data/*.bin yang terenkripsi.
// Kode pribadi dibaca dari lingkungan KODE dan tidak ditulis di berkas mana pun.
//   KODE=... node alat/kunci.mjs buka          data/*.bin menjadi materi/*.json, untuk mengubah isinya
//   KODE=... node alat/kunci.mjs tutup         materi/*.json menjadi data/*.bin, lalu versi di sw.js diperbarui
//   KODE=... node alat/kunci.mjs tambah Nama   satu kode baru untuk orang itu
//   KODE=a,b node alat/kunci.mjs ganti         kunci isi baru; hanya kode yang disebut di KODE yang masih berlaku
//   node alat/kunci.mjs mulai Nama Nama        dari nol: kunci isi baru dan kode baru untuk semua, kode lama mati
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from 'node:fs'; import { randomBytes, randomInt, pbkdf2Sync, createCipheriv, createDecipheriv, createHash, createHmac } from 'node:crypto'; import { gzipSync, gunzipSync } from 'node:zlib';
import { rapikan } from '../js/kunci.js';
const web = process.env.WEB ? new URL(`file://${process.env.WEB}/`) : new URL('../', import.meta.url), di = p => new URL(p, web), HURUF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', N = 600000;
const b64 = b => Buffer.from(b).toString('base64'), bita = s => Buffer.from(s, 'base64'), henti = t => { console.error(t); process.exit(1); };
const tutup = (kunci, iv, d, nama = '') => { const c = createCipheriv('aes-256-gcm', kunci, iv); if (nama) c.setAAD(Buffer.from(nama)); return Buffer.concat([c.update(d), c.final(), c.getAuthTag()]); };
const buka = (kunci, iv, d, nama = '') => { const c = createDecipheriv('aes-256-gcm', kunci, iv); if (nama) c.setAAD(Buffer.from(nama)); c.setAuthTag(d.subarray(-16)); return Buffer.concat([c.update(d.subarray(0, -16)), c.final()]); };
const turunkan = (kode, d) => pbkdf2Sync(rapikan(kode), bita(d.s), d.n, 32, 'sha256');
const gembok = (kode, d, isi, n) => { const i = randomBytes(12); return { i: b64(i), d: b64(tutup(turunkan(kode, d), i, Buffer.from(JSON.stringify({ k: b64(isi), n })))) }; };
const buatKode = nama => { const a = Array.from({ length: 12 }, () => HURUF[randomInt(32)]).join(''); return `${nama.toUpperCase().replace(/[^A-Z]/g, '')}-${a.slice(0, 4)}-${a.slice(4, 8)}-${a.slice(8)}`; };
const daftar = () => JSON.parse(readFileSync(di('data/kunci.json'), 'utf8')), simpanDaftar = d => writeFileSync(di('data/kunci.json'), JSON.stringify(d));
const cocok = (kode, d) => { const k = turunkan(kode, d); for (const x of d.o) try { return { ...JSON.parse(buka(k, bita(x.i), bita(x.d)).toString()), x }; } catch { /* gembok orang lain */ } return null; };
const kodeku = () => (process.env.KODE || henti('Isi KODE dulu, misalnya: KODE=NAMA-XXXX-XXXX-XXXX node alat/kunci.mjs buka')).split(',');
const isiDari = d => { const p = cocok(kodeku()[0], d); return p ? bita(p.k) : henti('Kodenya tidak cocok.'); };
function pasang(isi) { // berkas yang isinya sama menghasilkan sandi yang sama, jadi hanya yang berubah yang ikut terkirim
  const a = readdirSync(di('materi/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)); if (!a.length) henti('Folder materi masih kosong. Jalankan buka dulu.');
  for (const f of a) { const z = gzipSync(JSON.stringify(JSON.parse(readFileSync(di(`materi/${f}.json`), 'utf8'))), { level: 9 }), iv = createHmac('sha256', isi).update(`${f}\0`).update(z).digest().subarray(0, 12); writeFileSync(di(`data/${f}.bin`), Buffer.concat([iv, tutup(isi, iv, z, f)])); }
  for (const f of readdirSync(di('data/'))) if (f !== 'kunci.json' && !(f.endsWith('.bin') && a.includes(f.slice(0, -4)))) rmSync(di(`data/${f}`)); versi(); console.log(`${a.length} berkas materi terkunci.`);
}
function versi() { // nomor versi dan daftar berkas di sw.js, supaya perangkat mengambil yang baru
  const isi = ['aset', 'css', 'data', 'js'].flatMap(d => readdirSync(di(`${d}/`)).map(f => `${d}/${f}`)).filter(f => !/pratinjau|\.txt$/.test(f)).sort(), h = createHash('sha256'); for (const f of ['index.html', ...isi, 'manifest.webmanifest']) h.update(f).update(readFileSync(di(f)));
  const s = readFileSync(di('sw.js'), 'utf8'), v = h.digest('hex').slice(0, 12); writeFileSync(di('sw.js'), s.replace(/const VERSI = 'anamnesis-[0-9a-f]+';/, `const VERSI = 'anamnesis-${v}';`).replace(/const ISI = \[.*?\];/s, `const ISI = ${JSON.stringify(['./', ...isi, 'manifest.webmanifest']).replace(/","/g, '", "')};`)); console.log(`Versi ${v}.`);
}
const [perintah, ...nama] = process.argv.slice(2);
if (perintah === 'buka') { const d = daftar(), isi = isiDari(d); mkdirSync(di('materi/'), { recursive: true }); let n = 0; for (const f of readdirSync(di('data/'))) if (f.endsWith('.bin')) { const b = readFileSync(di(`data/${f}`)), j = f.slice(0, -4); writeFileSync(di(`materi/${j}.json`), gunzipSync(buka(isi, b.subarray(0, 12), b.subarray(12), j))); n++; } console.log(`${n} berkas dibuka ke materi/.`); }
else if (perintah === 'tutup') pasang(isiDari(daftar()));
else if (perintah === 'versi') versi();
else if (perintah === 'tambah' && nama.length === 1) { const d = daftar(), isi = isiDari(d), k = buatKode(nama[0]); d.o.push(gembok(k, d, isi, nama[0])); d.o.sort((a, b) => a.i < b.i ? -1 : 1); simpanDaftar(d); versi(); console.log(`${nama[0]}: ${k}`); }
else if (perintah === 'ganti') { const d = daftar(), p = kodeku().map(k => [k, cocok(k, d) || henti('Ada kode yang tidak cocok.')]), isi = randomBytes(32); d.o = p.map(([k, x]) => gembok(k, d, isi, x.n)).sort((a, b) => a.i < b.i ? -1 : 1); if (!existsSync(di('materi/indeks.json'))) henti('Jalankan buka dulu, supaya materinya bisa dikunci ulang.'); simpanDaftar(d); pasang(isi); }
else if (perintah === 'mulai' && nama.length) { const d = { v: 1, s: b64(randomBytes(16)), n: N, o: [] }, isi = randomBytes(32), k = nama.map(n => [n, buatKode(n)]); d.o = k.map(([n, x]) => gembok(x, d, isi, n)).sort((a, b) => a.i < b.i ? -1 : 1); mkdirSync(di('data/'), { recursive: true }); simpanDaftar(d); pasang(isi); for (const [n, x] of k) console.log(`${n}: ${x}`); }
else henti(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(b => b.startsWith('//')).map(b => b.slice(3)).join('\n'));
