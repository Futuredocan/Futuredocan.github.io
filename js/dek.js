// Menyusun flashcard dari materi topik yang sudah ada: soal dasar, tebak diagnosis, pasangan, angka penting, istilah, dan urutan langkah.
// Kartu: {id, t: topik, jn: tajuk kecil, f: depan (teks atau daftar petunjuk), b: belakang (teks atau daftar langkah), e: penjelasan, gb: gambar}
import { R } from './inti.js';
const besar = s => s[0].toUpperCase() + s.slice(1);
const adaAngka = s => /\d/.test(s) && !/^(WHO|AHA|IDAI|ATLS) \d+$/.test(s); // nama pedoman tidak dijadikan rumpang
export function kartuTopik(t) {
  const a = [], tambah = (kode, jn, f, b, e) => a.push({ id: `${t.id}-${kode}`, t: t.id, jn, f, b, ...(e ? { e } : {}) }), x = t.x || {};
  t.d.forEach((q, i) => { if (!/^mana\b|mana yang/i.test(q[0])) tambah(`d${i}`, 'Pertanyaan dasar', q[0], q[1][0], q[2]); });
  (R.gambar.t[t.id] || []).forEach(([g]) => { const x = R.gambar.g[g]; if (x && !x.b && x.n !== 'an') a.push({ id: `${t.id}-g${g}`, t: t.id, jn: 'Gambar asli', f: 'Gambar apa ini?', b: x.j, e: x.k, gb: g }); }); // hanya yang jawabannya tidak tertulis di gambar
  (x.dx || []).forEach(([n, c], i) => tambah(`x${i}`, 'Apa diagnosisnya?', c, n));
  if (x.pasang) x.pasang[1].forEach(([p, q], i) => tambah(`p${i}`, x.pasang[0], p, q));
  const angka = [], istilah = [];
  t.k.forEach(([judul, poin], i) => poin.forEach((p, j) => {
    const s = p.split('*'); // bagian ganjil = kata kunci
    // "*Istilah*: penjelasan. *Istilah lain*: penjelasan" menjadi satu kartu per istilah
    const mulai = s.map((_, n) => n).filter(n => n % 2 && /^(?: \([^)]*\))?: /.test(s[n + 1] || '') && (n === 1 ? !s[0].trim() : /[.;]\s*$/.test(s[n - 1])));
    if (mulai[0] === 1) return mulai.forEach((n, m) => {
      const def = s.slice(n + 1, mulai[m + 1] ?? s.length).map((v, k) => k % 2 ? `*${v}*` : v).join('').replace(/^(?: \([^)]*\))?: /, '').trim();
      if (def.length > 11) istilah.push([`i${i}${j}${m || ''}`, judul, s[n], besar(def)]);
    });
    // Angka dan dosis disembunyikan, kecuali bila yang hilang satu kalimat penuh
    let n = 0; const f = s.map((v, k) => { if (!(k % 2) || !adaAngka(v)) return v; const utuh = (!s[k - 1].trim() || /[.:;]\s*$/.test(s[k - 1]) && !/:\s*$/.test(s[k - 1])) && /^[.\s]*($|[A-Z])/.test(s[k + 1] ?? ''); if (utuh) return v; n++; return '____'; }).join('');
    if (n && f.replace(/[_\W]/g, '').length > 14) angka.push([`a${i}${j}`, judul, f, p]);
  }));
  angka.forEach(k => tambah(...k)); istilah.forEach(k => tambah(...k));
  (t.o || []).forEach(o => tambah(`o${o.id}`, 'Fungsi dan arah kerjanya?', o.n, o.f, `${o.a} Dosis: ${o.d}.`)); // satu kartu per obat, khusus stase farmakologi
  if (x.urut) tambah('u0', 'Sebutkan urutannya', x.urut[0], x.urut[1]);
  return a;
}
