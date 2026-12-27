// Flashcard: lemari kartu per topik, sesi balik kartu, dan jadwal ulang yang makin lama makin jarang.
import { $, esc, fmt, ikon, acak, AKSI, R, S, simpan, simpanKartuku, hapusKartuku, muatStase, topikStase, topik, stase, terbuka, lantaiBuka, LANTAI, tgl, geserHari, denyut, hariIni, lembar, kabar, adaAi } from './inti.js';
import { ke } from './belajar.js';
import { kartuTopik } from './dek.js';
import { bukaTutor, konteksTopik } from './tutor.js';
import { foto } from './gambar.js';

export let F = null; // sesi flashcard yang sedang berjalan
export const pulihkanFlash = f => { F = f; };
const DEK = {}, dek = t => DEK[t.id] ||= kartuTopik(t), punyaku = id => id.startsWith('my');
const asal = id => id.split('-')[0];
export const satu = id => { if (punyaku(id)) { const k = S.kartuku[id]; return k && { id, jn: k.s || 'Kartu buatanku', f: k.f, b: k.b, e: k.e }; } const t = R.topik[asal(id)]; return t && dek(t).find(k => k.id === id); };
export const muatKartu = a => Promise.all([...new Set(a.filter(id => !punyaku(id)).map(asal))].map(topik));

/* ---------- Jadwal ---------- */
const JEDA = [1, 3, 7, 14, 30, 60], HAFAL = 3; // hafal = sudah ingat minimal 3 kali berturut-turut
const jadwal = (v, n) => { // n: 0 lupa, 1 ragu, 2 ingat
  const b = v?.b || 0; if (!n) return { b: 0, h: 1 }; if (n === 1) return { b, h: Math.max(1, Math.round(JEDA[b] / 2)) };
  return { b: Math.min(b + 1, 5), h: JEDA[Math.min(b + 1, 5)] };
};
export const kartuTempo = () => { const h = tgl(); return Object.keys(S.kartu).filter(id => S.kartu[id].d <= h && (punyaku(id) ? S.kartuku[id] : R.peta[asal(id)])).sort((a, b) => S.kartu[a].d < S.kartu[b].d ? -1 : 1); };
export const kartuHafal = () => Object.values(S.kartu).filter(v => v.b >= HAFAL).length;
export const jumlahKartu = t => dek(t).length;
function kartuBaru(st, n) { // hanya dari lantai terbuka; topik yang sudah dibaca lebih dulu
  const dibaca = t => S.topik[t.id]?.l || S.topik[t.id]?.k > 1 ? 0 : 1;
  const a = [...topikStase(st), ...Object.values(S.buatan).filter(t => t.st === st)].filter(t => R.topik[t.id] && terbuka(t.id)).sort((x, y) => dibaca(x) - dibaca(y)).flatMap(t => dek(R.topik[t.id]));
  return [...Object.keys(S.kartuku).filter(id => S.kartuku[id].st === st), ...a.map(k => k.id)].filter(id => !S.kartu[id]).slice(0, n);
}
const rencana = st => { const t = kartuTempo().slice(0, 30); return { t, b: kartuBaru(st, t.length > 20 ? 5 : 10) }; };

/* ---------- Memulai ---------- */
export async function mulaiKartu({ tid, s } = {}) {
  const st = S.profil.stase; let a, judul = 'Flashcard hari ini', bebas = false;
  try {
    if (s != null) { const m = Object.keys(S.kartuku).filter(id => (S.kartuku[id].s || '') === s); a = m.filter(id => !S.kartu[id] || S.kartu[id].d <= tgl()); if (!a.length) { a = acak(m); bebas = true; } judul = s || 'Kartu buatanku'; }
    else if (tid) {
      const t = await topik(tid); if (!terbuka(tid)) return kabar(`Laci ini terbuka setelah Lantai ${t.lt - 1} lulus.`);
      const m = dek(t).map(k => k.id); a = [...m.filter(id => S.kartu[id]?.d <= tgl()), ...m.filter(id => !S.kartu[id]).slice(0, 12)]; judul = t.p || t.j;
      if (!a.length) { a = acak(m).slice(0, 12); bebas = true; }
    } else { await muatStase(st); const r = rencana(st); await muatKartu(r.t); a = [...acak(r.t), ...r.b]; }
  } catch { return kabar('Kartu gagal dimuat. Periksa koneksi, lalu coba lagi.'); }
  a = a.filter(satu); if (!a.length) return kabar('Semua kartu yang terbuka sudah kamu pelajari hari ini.');
  F = { judul, a, i: 0, balik: false, ulang: {}, n: [0, 0, 0], bebas, tid: tid || '', s: s ?? null }; denyut(); if ($('#lembar').open) $('#lembar').close(); ke('flash');
}

/* ---------- Sesi balik kartu ---------- */
const rumpang = h => h.replace(/_{3,}/g, '<span class="rumpang"></span>');
const isiMuka = (x, belakang) => Array.isArray(x) ? `<ol class="${belakang ? 'langkah-kartu' : 'gejala'}">${x.map(s => `<li>${fmt(s)}</li>`).join('')}</ol>` : `<p class="${x.length < 34 ? 'besar' : x.length < 90 ? 'sedang' : ''}">${rumpang(fmt(x))}</p>`;
const kapan = h => h === 1 ? 'besok' : `${h} hari lagi`;
export function halFlash(main) {
  if (!F) return ke('kartu'); if (F.i >= F.a.length) return tamat(main);
  const k = satu(F.a[F.i]); if (!k) { F.i++; return halFlash(main); }
  const t = R.topik[asal(k.id)], v = S.kartu[k.id], u = F.ulang[k.id], sisa = F.a.length - F.i;
  main.innerHTML = `<div class="meja"><div class="bar"><button class="bulat" data-a="keluarFlash" aria-label="Keluar">${ikon('silang')}</button><h1 style="font-size:19px">${esc(F.judul)}</h1><b class="sisa">${sisa} kartu</b></div>
    <div class="maju" role="progressbar" aria-label="Kemajuan" aria-valuemin="0" aria-valuemax="${F.a.length}" aria-valuenow="${F.i}"><i style="width:${F.i / F.a.length * 100}%"></i></div>
    <div class="tumpuk s${Math.min(sisa - 1, 2)}"><div class="flash" id="flash"><div class="dalam">
      <section class="muka depan"><header><b>${esc(k.jn)}</b><span>${esc(t?.p || t?.j || '')}</span></header><div class="isi-muka">${k.gb ? foto(k.gb, 'tanya') : ''}${isiMuka(k.f)}</div><p class="petunjuk-balik">Jawab dalam hati, lalu tekan kartunya</p></section>
      <section class="muka belakang" aria-hidden="true"><header><b>${esc(Array.isArray(k.f) ? k.jn : k.f.length < 34 ? k.f : k.jn)}</b><span>${esc(t?.p || t?.j || '')}</span></header><div class="isi-muka">${isiMuka(k.b, true)}${k.gb ? foto(k.gb, 'polos') : ''}${k.e ? `<p class="alasan">${fmt(k.e)}</p>` : ''}</div>${t && adaAi ? `<button class="teks-tb" data-a="tutorKartu">Tanya tutor</button>` : ''}</section>
      </div><span class="cap ingat">Ingat</span><span class="cap lupa">Lupa</span></div></div>
    <div class="aksi-kartu"><button class="tb tinta lihat" data-a="balik">Lihat jawaban</button>
      <div class="nilai-kartu"><button class="n0" data-a="nilaiKartu" data-n="0">Lupa<small>muncul lagi</small></button><button class="n1" data-a="nilaiKartu" data-n="1">Ragu<small>${u || F.bebas ? 'cukup dulu' : kapan(jadwal(v, 1).h)}</small></button><button class="n2" data-a="nilaiKartu" data-n="2">Ingat<small>${u ? 'besok' : F.bebas ? 'cukup dulu' : kapan(jadwal(v, 2).h)}</small></button></div></div>
    ${Object.keys(S.kartu).length < 15 ? '<p class="kecil arah">Sudah dibalik? Geser kanan bila ingat, kiri bila lupa.</p>' : ''}</div>`;
  geser($('#flash')); if (F.balik) balik(true);
}
function balik(ya = !F.balik) {
  F.balik = ya; const k = $('#flash'); if (!k) return; k.classList.toggle('balik', ya); $('.meja').classList.toggle('terbalik', ya);
  $('.depan', k).setAttribute('aria-hidden', ya); $('.belakang', k).setAttribute('aria-hidden', !ya); $('.belakang', k).inert = !ya; if (ya) $('.belakang .isi-muka', k).scrollTop = 0;
}
function geser(k) {
  let x0 = null, dx = 0, id = null;
  k.onpointerdown = e => { if (e.target.closest('button') || e.button) return; x0 = e.clientX; dx = 0; id = e.pointerId; };
  k.onpointermove = e => { if (x0 == null || e.pointerId !== id || !F.balik) return; dx = e.clientX - x0; if (Math.abs(dx) > 8 && !k.classList.contains('pegang')) { k.classList.add('pegang'); k.setPointerCapture(id); } k.style.setProperty('--x', dx); k.dataset.arah = dx > 50 ? 'ingat' : dx < -50 ? 'lupa' : ''; };
  const lepas = batal => { if (x0 == null) return; x0 = null; k.classList.remove('pegang'); k.dataset.arah = ''; if (!batal && F.balik && Math.abs(dx) > 90) return nilai(dx > 0 ? 2 : 0); k.style.setProperty('--x', 0); };
  k.onpointerup = () => { const diam = Math.abs(dx) < 8, mulai = x0 != null; lepas(); if (mulai && diam) balik(); }; k.onpointercancel = () => lepas(true);
}
let jeda = false;
function nilai(n) {
  if (!F?.balik || jeda) return; const id = F.a[F.i], v = S.kartu[id], j = jadwal(v, n);
  if (!F.ulang[id]) { // penilaian pertama di ronde ini yang menentukan jadwal
    if (!F.bebas || !n || !v) S.kartu[id] = { b: j.b, d: geserHari(j.h), t: Date.now() };
    F.n[n]++; const h = hariIni(); h.k = (h.k || 0) + 1; if (n === 2) h.x++;
  }
  if (!n) { F.ulang[id] = 1; F.a.push(id); } denyut(); simpan('kartu', 'hari');
  const k = $('#flash'); k.classList.add(n === 2 ? 'pergi-kanan' : n ? 'pergi-atas' : 'pergi-kiri'); jeda = true;
  setTimeout(() => { jeda = false; F.i++; F.balik = false; if (location.hash === '#flash') halFlash($('#main')); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 230);
}
function tamat(main) {
  const [l, r, i] = F.n, n = l + r + i, lagi = rencana(S.profil.stase), ada = lagi.t.length + lagi.b.length;
  main.innerHTML = `<div class="meja tamat"><div class="kuis hasil"><p class="angka">${i + r}<small> dari ${n}</small></p><h1>${l === 0 ? 'Semua ada di kepala' : i + r >= l ? 'Ronde selesai' : 'Pelan-pelan saja'}</h1>
    <p class="inti">${l ? `${l} kartu yang lupa kembali lagi besok. ` : ''}Yang diingat muncul lagi makin jarang, sampai 60 hari sekali.</p>
    <ul class="rekap"><li style="--w:var(--benar);--p:${i}"><b>${i}</b> ingat</li><li style="--w:var(--kunyit);--p:${r}"><b>${r}</b> ragu</li><li style="--w:var(--merah);--p:${l}"><b>${l}</b> lupa</li></ul>
    <div class="baris">${ada ? `<button class="tb utama" data-a="mulaiKartu">Satu ronde lagi</button>` : ''}${F.tid ? `<button class="tb" data-a="mcq" data-id="${esc(F.tid)}">Uji dengan MCQ</button>` : ''}<a class="tb" href="#kartu">Lemari kartu</a></div></div></div>`;
}
document.addEventListener('keydown', e => {
  if (location.hash !== '#flash' || !F || F.i >= F.a.length || $('#lembar').open || e.target.matches('input,textarea,select')) return;
  if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button,a')) { e.preventDefault(); balik(); }
  else if (F.balik) { const n = { 1: 0, 2: 1, 3: 2, ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2 }[e.key]; if (n != null) { e.preventDefault(); nilai(n); } }
});

/* ---------- Lemari kartu ---------- */
const laci = (nama, n, hafal, tempo, aksi, kunci) => `<button class="laci ${kunci ? 'terkunci' : hafal && hafal === n ? 'penuh' : ''}" ${aksi}>${tempo ? `<b class="tempo" title="Jatuh tempo">${tempo}</b>` : ''}<span class="pelat">${esc(nama)}</span><i class="gagang"></i><small>${kunci ? `${ikon('kunci')}${n} kartu` : `${hafal} dari ${n} hafal`}</small><i class="isi-laci" style="--p:${n ? hafal / n * 100 : 0}%"></i></button>`;
export function pilihanStase(st) { return `<div class="stase" role="group" aria-label="Pilih stase"><button data-a="pilihkan">Pilihkan</button>${R.stase.map(x => `<button data-a="stase" data-id="${x.id}" aria-pressed="${x.id === st}">${esc(x.n)}</button>`).join('')}</div>`; }
export async function halKartu(main) {
  const st = S.profil.stase, s = stase(st), kosong = `${pilihanStase(st)}<section class="hero"><div class="isi"><div class="ajak"><h1>Membuka lemari kartu</h1></div></div></section>`;
  if (!R.isi[st] || !R.topik[topikStase(st)[0].id]) { main.innerHTML = kosong; try { await muatStase(st); } catch { main.innerHTML = kosong.replace('Membuka lemari kartu', 'Kartu gagal dimuat') + '<div class="belajar"><button class="tb tinta" data-a="stase" data-id="' + st + '">Coba lagi</button></div>'; return; } if (location.hash !== '#kartu' || S.profil.stase !== st) return; }
  const h = tgl(), r = rencana(st), nT = r.t.length, nB = r.b.length, n = nT + nB, atas = r.t.map(satu).find(Boolean) || r.b.map(satu).find(Boolean);
  const hitung = ids => ids.reduce((a, id) => { const v = S.kartu[id]; if (v) { if (v.b >= HAFAL) a[0]++; if (v.d <= h) a[1]++; } return a; }, [0, 0]);
  const semua = topikStase(st).flatMap(t => dek(R.topik[t.id]).map(k => k.id)), hafal = hitung(semua)[0];
  const lantai = [1, 2, 3].map(l => `<h3>${lantaiBuka(st, l) ? '' : ikon('kunci')}Lantai ${l}, ${LANTAI[l]}${lantaiBuka(st, l) ? '' : `<span>luluskan Lantai ${l - 1} dulu</span>`}</h3><div class="rak">${topikStase(st).filter(t => t.lt === l).map(t => { const ids = dek(R.topik[t.id]).map(k => k.id), [a, b] = hitung(ids); return laci(t.p, ids.length, a, b, `data-a="dek" data-id="${t.id}"`, !lantaiBuka(st, l)); }).join('')}</div>`).join('');
  const kelompok = {}; for (const id in S.kartuku) (kelompok[S.kartuku[id].s || ''] ||= []).push(id);
  const depan = atas && (Array.isArray(atas.f) ? atas.f[0] : atas.f.replace(/_{3,}/g, '…'));
  main.innerHTML = `${pilihanStase(st)}<section class="hero"><div class="isi hero-kartu"><div class="ajak"><h1>${n ? `${n} kartu menunggu` : 'Kartu hari ini beres'}</h1>
      <p>${n ? `${nT ? `${nT} jatuh tempo${nB ? ' dan ' : '. '}` : ''}${nB ? `${nB} kartu baru dari ${esc(s.n)}. ` : ''}Sekitar ${Math.max(1, Math.round(n / 4))} menit.` : 'Buka laci mana saja untuk mengulang, atau ganti stase untuk kartu baru.'}</p>
      <div class="baris">${n ? '<button class="tb utama" data-a="mulaiKartu">Mulai flashcard</button>' : ''}<button class="tb tinta" data-a="tambahKartu">Tambah kartu</button></div></div>
      ${atas ? `<button class="kipas" data-a="mulaiKartu" aria-label="Mulai dari kartu teratas"><i></i><i></i><span><b>${esc(atas.jn)}</b><em>${esc(depan)}</em></span></button>` : ''}</div></section>
    <section class="pita"><div class="isi"><div class="kepala2"><h2>Lemari kartu ${esc(s.n)}</h2><p class="kecil">${hafal} dari ${semua.length} kartu hafal</p></div><div class="lemari">${lantai}</div>
      <p class="kecil" style="margin-top:12px;max-width:70ch">Kartu yang kamu ingat muncul lagi setelah 3, 7, 14, 30, lalu 60 hari. Yang lupa kembali besok. Dihitung hafal setelah 3 kali ingat berturut-turut.</p></div></section>
    <section class="pita lapis"><div class="isi"><div class="kepala2"><h2>Kartu buatanmu</h2><button class="tb kecilan tinta" data-a="tambahKartu">Tambah kartu</button></div>
      ${Object.keys(kelompok).length ? `<div class="rak milik">${Object.entries(kelompok).map(([k, ids]) => { const [a, b] = hitung(ids); return laci(k || 'Tulisanku', ids.length, a, b, `data-a="laciku" data-s="${esc(k)}"`); }).join('')}</div>` : `<p style="margin-top:10px;max-width:64ch">Belum ada. ${adaAi ? 'Tulis sendiri, atau buka satu berkas di menu Drive lalu pilih Buat 10 flashcard.' : 'Tulis hal yang sering kamu lupa, nanti ikut muncul sesuai jadwal.'}</p>`}</div></section>`;
  $('.stase [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function laciku(s) {
  const a = Object.entries(S.kartuku).filter(([, k]) => (k.s || '') === s); if (!a.length) { $('#lembar').close(); return ke('kartu'); }
  lembar(s || 'Tulisanku', `<div class="baris"><button class="tb utama" data-a="dekku" data-s="${esc(s)}">Latih ${a.length} kartu</button>${s ? '' : '<button class="tb" data-a="tambahKartu">Tambah kartu</button>'}</div><ul class="daftar">${a.map(([id, k]) => `<li><p><b>${esc(k.f)}</b></p><p>${esc(k.b)}</p><button class="teks-tb" style="justify-self:start" data-a="hapusKartu" data-id="${id}" data-s="${esc(s)}">Hapus kartu</button></li>`).join('')}</ul>`);
}
export const kartuku = (f, b, e, st, s) => simpanKartuku('my' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { f: String(f).slice(0, 400), b: String(b).slice(0, 800), ...(e ? { e: String(e).slice(0, 500) } : {}), st, ...(s ? { s: String(s).slice(0, 90) } : {}), t: Date.now() });
Object.assign(AKSI, {
  mulaiKartu: () => mulaiKartu(), dek: d => mulaiKartu({ tid: d.id }), dekku: d => mulaiKartu({ s: d.s }), laciku: d => laciku(d.s),
  balik: () => balik(), nilaiKartu: d => nilai(+d.n), keluarFlash: () => { const f = F; F = null; ke(f?.i ? 'kartu' : f?.tid && terbuka(f.tid) ? `t-${f.tid}` : 'kartu'); },
  tutorKartu: () => { const k = satu(F.a[F.i]), t = R.topik[asal(k.id)]; bukaTutor(t.p || t.j, `${konteksTopik(t)}\n\nFlashcard yang sedang kubuka.\nDepan: ${[k.f].flat().join('; ')}\nBelakang: ${[k.b].flat().join('; ')}`, ['Beri cara gampang mengingat ini', 'Kenapa begitu? Jelaskan mekanismenya', 'Kapan ini keluar di ujian?']); },
  tambahKartu: () => {
    lembar('Tambah kartu', `<form id="kartu-baru" class="atur"><label>Depan, pertanyaannya<textarea id="kb-f" rows="2" placeholder="Misalnya: dosis awal MgSO4?"></textarea></label><label>Belakang, jawabannya<textarea id="kb-b" rows="3"></textarea></label><label>Stase<select id="kb-st">${R.stase.map(x => `<option value="${x.id}" ${x.id === S.profil.stase ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label><button class="tb utama">Simpan kartu</button></form>`);
    $('#kartu-baru').onsubmit = e => { e.preventDefault(); const f = $('#kb-f'), b = $('#kb-b'); if (!f.value.trim() || !b.value.trim()) return kabar('Isi depan dan belakang kartunya dulu.'); kartuku(f.value.trim(), b.value.trim(), '', $('#kb-st').value); f.value = b.value = ''; f.focus(); kabar('Kartu tersimpan. Bisa langsung tambah lagi.'); if (location.hash === '#kartu') halKartu($('#main')); };
  },
  hapusKartu: async d => { hapusKartuku(d.id); laciku(d.s); if (location.hash === '#kartu') halKartu($('#main')); }
});
