// Mengunci isi web dan mengatur akunnya dari komputer. Materi asli ada di materi/*.json yang tidak pernah dikirim ke GitHub; yang dipasang hanya data/*.bin yang terenkripsi.
// Kata sandi dibaca dari lingkungan KODE dan tidak ditulis di berkas mana pun. Untuk sandi buatan sendiri, sebutkan juga AKUN=nama.
//   KODE=... node alat/kunci.mjs buka          data/*.bin menjadi materi/*.json, untuk mengubah isinya
//   KODE=... node alat/kunci.mjs tutup         materi/*.json menjadi data/*.bin, lalu versi di sw.js diperbarui
//   node alat/kunci.mjs versi                  setelah mengubah css, js, atau index.html saja
// Yang di bawah ini butuh KODE pengelola. Sehari-hari cukup lewat halaman Kelola akun di web. Selalu git pull dulu, karena halaman itu menyimpan langsung ke GitHub.
//   KODE=... node alat/kunci.mjs akun          daftar akun
//   KODE=... node alat/kunci.mjs tambah Nama   akun baru, boleh beberapa nama sekaligus. Tulis Nama+video bila boleh melihat daftar video
//   KODE=... node alat/kunci.mjs mati nama     juga: nyala, ulang (semua perangkatnya harus masuk ulang), hapus
//   KODE=... node alat/kunci.mjs ganti         kunci isi baru untuk semua berkas; akun yang ada tetap berlaku
//   node alat/kunci.mjs mulai Nama Nama        dari nol: kunci dan akun baru untuk semua, akun lama mati. Nama pertama menjadi pengelola
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from 'node:fs'; import { randomBytes, createCipheriv, createDecipheriv, createHash, createHmac } from 'node:crypto'; import { gzipSync, gunzipSync } from 'node:zlib';
import { cocokkan, lepas, susun, akunBaru, namaAkun } from '../js/sandi.js';
const web = process.env.WEB ? new URL(`file://${process.env.WEB}/`) : new URL('../', import.meta.url), di = p => new URL(p, web), N = 600000, VIDEO = 'rak'; // rak.bin memakai kunci kedua, jadi akun tanpa video tidak bisa membukanya walau berkasnya diambil langsung
const b64 = b => Buffer.from(b).toString('base64'), bita = s => Buffer.from(s, 'base64'), henti = t => { console.error(t); process.exit(1); };
const tutup = (kunci, iv, d, nama) => { const c = createCipheriv('aes-256-gcm', kunci, iv); c.setAAD(Buffer.from(nama)); return Buffer.concat([c.update(d), c.final(), c.getAuthTag()]); };
const buka = (kunci, iv, d, nama) => { const c = createDecipheriv('aes-256-gcm', kunci, iv); c.setAAD(Buffer.from(nama)); c.setAuthTag(d.subarray(-16)); return Buffer.concat([c.update(d.subarray(0, -16)), c.final()]); };
const daftar = () => JSON.parse(readFileSync(di('data/akun.json'), 'utf8')), simpanDaftar = d => writeFileSync(di('data/akun.json'), JSON.stringify(d));
const akunku = async d => { const x = await cocokkan(namaAkun(process.env.AKUN || ''), process.env.KODE || henti('Isi KODE dulu, misalnya: KODE=XXXX-XXXX-XXXX node alat/kunci.mjs buka'), d); return x?.g ? lepas(x.k, x.g[0]) : henti('Kodenya tidak cocok, atau akunnya sedang dimatikan.'); };
const kunciDari = p => ({ isi: bita(p.k), film: p.v ? bita(p.v) : null }), kunciBaru = B => { B.k = b64(randomBytes(32)); B.f = b64(randomBytes(32)); return { isi: bita(B.k), film: bita(B.f) }; };
const buku = async () => { const d = daftar(), p = await akunku(d); return p.m ? { d, M: p.m, B: await lepas(p.m, d.m) } : henti('Perintah ini butuh KODE akun pengelola.'); }, simpanBuku = async ({ d, M, B }) => simpanDaftar(await susun(B, M, d));
const urai = a => a.map(x => ({ n: x.replace(/\+video$/, ''), v: /\+video$/.test(x) })), kode = o => `${o.n}: ${o.u.toUpperCase().replace(/[^A-Z0-9]/g, '')}-${o.p}`;
const buat = async (a, d, m) => { const r = []; for (const [i, x] of a.entries()) r.push(await akunBaru({ n: x.n, u: namaAkun(x.n), v: x.v || m && !i, m: m && !i }, d)); return r; };
function pasang({ isi, film }) { // berkas yang isinya sama menghasilkan sandi yang sama, jadi hanya yang berubah yang ikut terkirim
  const a = readdirSync(di('materi/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)); if (!a.length) henti('Folder materi masih kosong. Jalankan buka dulu.');
  for (const f of a) { const kunci = f === VIDEO ? film : isi; if (!kunci) { console.log('Daftar video dibiarkan, karena akun yang dipakai tidak membukanya.'); continue; } const z = gzipSync(JSON.stringify(JSON.parse(readFileSync(di(`materi/${f}.json`), 'utf8'))), { level: 9 }), iv = createHmac('sha256', kunci).update(`${f}\0`).update(z).digest().subarray(0, 12); writeFileSync(di(`data/${f}.bin`), Buffer.concat([iv, tutup(kunci, iv, z, f)])); }
  for (const f of readdirSync(di('data/'))) if (f !== 'akun.json' && !(f.endsWith('.bin') && a.includes(f.slice(0, -4)))) rmSync(di(`data/${f}`)); versi(); console.log(`${a.length} berkas materi terkunci.`);
}
function versi() { // nomor versi dan daftar berkas di sw.js, supaya perangkat mengambil yang baru. Daftar akun tidak ikut dihitung, karena diperiksa sendiri
  const isi = ['aset', 'css', 'data', 'js'].flatMap(d => readdirSync(di(`${d}/`)).map(f => `${d}/${f}`)).filter(f => !/pratinjau|\.txt$/.test(f)).sort(), h = createHash('sha256'); for (const f of ['index.html', ...isi, 'manifest.webmanifest']) if (f !== 'data/akun.json') h.update(f).update(readFileSync(di(f)));
  const s = readFileSync(di('sw.js'), 'utf8'), v = h.digest('hex').slice(0, 12); writeFileSync(di('sw.js'), s.replace(/const VERSI = 'anamnesis-[0-9a-f]+';/, `const VERSI = 'anamnesis-${v}';`).replace(/const ISI = \[.*?\];/s, `const ISI = ${JSON.stringify(['./', ...isi, 'manifest.webmanifest']).replace(/","/g, '", "')};`)); console.log(`Versi ${v}.`);
}
const UBAH = { mati: o => { o.x = 1; o.e++; }, nyala: o => { o.x = 0; }, ulang: o => { o.e++; }, hapus: (o, B) => { B.a = B.a.filter(q => q !== o); } }, [perintah, ...nama] = process.argv.slice(2);
if (perintah === 'buka') { const { isi, film } = kunciDari(await akunku(daftar())); mkdirSync(di('materi/'), { recursive: true }); let n = 0; for (const f of readdirSync(di('data/'))) if (f.endsWith('.bin')) { const b = readFileSync(di(`data/${f}`)), j = f.slice(0, -4), kunci = j === VIDEO ? film : isi; if (!kunci) continue; writeFileSync(di(`materi/${j}.json`), gunzipSync(buka(kunci, b.subarray(0, 12), b.subarray(12), j))); n++; } console.log(`${n} berkas dibuka ke materi/.`); }
else if (perintah === 'tutup') pasang(kunciDari(await akunku(daftar())));
else if (perintah === 'versi') versi();
else if (perintah === 'akun') { const { B } = await buku(); for (const o of B.a) console.log([o.u, o.n, o.m ? 'pengelola' : o.h ? `masuk ulang ${o.h} hari` : 'tidak keluar sendiri', o.v ? 'video' : '', o.x ? 'MATI' : 'aktif'].filter(Boolean).join(', ')); }
else if (perintah === 'tambah' && nama.length) { const k = await buku(), a = urai(nama), ada = a.find(x => k.B.a.some(o => o.u === namaAkun(x.n))); if (ada) henti(`Nama akun ${namaAkun(ada.n)} sudah dipakai.`); const baru = await buat(a, k.d); k.B.a.push(...baru); await simpanBuku(k); for (const o of baru) console.log(kode(o)); }
else if (UBAH[perintah] && nama.length) { const k = await buku(); for (const n of nama) { const o = k.B.a.find(o => o.u === namaAkun(n)); if (!o || o.m) henti(o ? 'Akun pengelola tidak bisa diubah dengan perintah ini.' : `Tidak ada akun ${n}.`); UBAH[perintah](o, k.B); } await simpanBuku(k); console.log('Tersimpan.'); }
else if (perintah === 'ganti') { const k = await buku(); if (!existsSync(di('materi/indeks.json')) || !existsSync(di(`materi/${VIDEO}.json`))) henti('Jalankan buka dulu, supaya semuanya bisa dikunci ulang.'); const kunci = kunciBaru(k.B); await simpanBuku(k); pasang(kunci); }
else if (perintah === 'mulai' && nama.length) { const d = { s: b64(randomBytes(16)), n: N }, B = { a: await buat(urai(nama), d, 1) }, kunci = kunciBaru(B); mkdirSync(di('data/'), { recursive: true }); simpanDaftar(await susun(B, b64(randomBytes(32)), d)); pasang(kunci); for (const o of B.a) console.log(kode(o)); }
else henti(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(b => b.startsWith('//')).map(b => b.slice(3)).join('\n'));
