// Latihan: simulasi bebas, permainan, buku salah, dan kamus EKG.
import { $, esc, acak, AKSI, R, S, muatStase, muatSemua, topikStase, soalTopik, lulus, terbuka, salahJatuhTempo, stase, kabar, denyut, tambahSkp } from './inti.js';
import { K, mulai, siapkan, halKuis } from './belajar.js';
import { barisMain, MAINAN } from './hari.js';
import { ekgSvg, IRAMA } from './ekg.js';
import { soalTebak } from './gambar.js';
import { berbobot } from './tryout.js';

/* Potongan halaman: dipakai di menu Battle dan Ujian */
export function bukuSalah() {
  const due = salahJatuhTempo(), semua = Object.entries(S.soal).filter(([, v]) => v.b < 5), per = {};
  semua.forEach(([k]) => { const t = R.peta[k.split('-')[0]]; if (t) per[t.st] = (per[t.st] || 0) + 1; });
  return `<div><h2>Buku salah</h2>${semua.length ? `<p style="margin-top:8px">${semua.length} soal masih kamu pelajari, ${due.length} jatuh tempo hari ini.</p><ul class="batang">${Object.entries(per).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li><b>${esc(stase(k).n)}</b><span>${n} soal</span><i style="--p:${n / semua.length * 100}%"></i></li>`).join('')}</ul><button class="tb tinta" style="margin-top:16px" data-a="ulang" ${due.length ? '' : 'disabled'}>${due.length ? `Ulang ${Math.min(15, due.length)} soal` : 'Tidak ada yang jatuh tempo'}</button>` : '<p style="margin-top:8px">Masih kosong. Setiap soal yang salah masuk ke sini dan muncul lagi setelah 1, 3, 7, 14, lalu 30 hari sampai kamu benar terus.</p>'}</div>`;
}
export const kamusEkg = {
  isi: '<div><h2>Kamus EKG</h2><p style="margin-top:8px">Gambar skematis 15 irama yang wajib dikenali, dengan tindakannya.</p><details id="kamus"><summary class="tb" style="margin-top:14px;display:inline-flex">Buka kamus</summary><div id="kamus-isi" class="daftar" style="margin-top:16px"></div></details></div>',
  pasang: () => { $('#kamus').ontoggle = e => { const k = $('#kamus-isi'); if (e.target.open && !k.innerHTML) k.innerHTML = Object.entries(IRAMA).map(([j, [n, c, t]]) => `<figure style="display:grid;gap:6px;margin-bottom:12px"><b>${esc(n)}</b>${ekgSvg(j, n)}<figcaption class="kecil">${esc(c)} <b>${esc(t)}</b></figcaption></figure>`).join(''); }; }
};
export function formSimulasi() {
  const nLulus = R.indeks.filter(t => lulus(t.id)).length, dasar = R.indeks.filter(t => t.lt === 1 && !lulus(t.id)).length;
  return `<form id="sim" class="atur" style="margin-top:16px"><label>Jumlah soal<select id="sim-n"><option value="10">10 soal, 13 menit</option><option value="25" selected>25 soal, 33 menit</option><option value="50">50 soal, 67 menit</option></select></label>
    <label>Cakupan<select id="sim-c"><option value="buka">Semua stase, lantai yang terbuka</option><option value="stase">${esc(stase(S.profil.stase).n)}, lantai yang terbuka</option><option value="sering">Yang paling sering keluar di ujian</option><option value="lulus" ${nLulus < 4 ? 'disabled' : ''}>Topik yang sudah lulus (${nLulus})</option><option value="semua" ${dasar ? 'disabled' : ''}>Semua materi${dasar ? `, ${dasar} topik dasar lagi` : ' sampai Lanjut'}</option></select></label>
    <div class="baris"><button class="tb tinta">Mulai simulasi</button>${K && !K.tamat && K.mode !== 'kilat' ? '<a class="tb" href="#main">Lanjutkan sesi tadi</a>' : ''}</div></form>`;
}
export const pasangSimulasi = () => { $('#sim').onsubmit = e => { e.preventDefault(); simulasi(+$('#sim-n').value, $('#sim-c').value); }; };
async function simulasi(n, c) {
  try { c === 'stase' ? await muatStase(S.profil.stase) : await muatSemua(); } catch { return kabar('Soal gagal dimuat. Periksa koneksi lalu coba lagi.'); }
  const t = c === 'stase' ? topikStase(S.profil.stase).filter(x => terbuka(x.id)) : c === 'lulus' ? R.indeks.filter(x => lulus(x.id)) : c === 'semua' ? R.indeks : R.indeks.filter(x => terbuka(x.id));
  const a = t.flatMap(x => [...soalTopik(x.id, 's'), ...soalTopik(x.id, 'g')]), q = c === 'sering' ? acak(berbobot(a, x => (R.peta[x.t].f?.[0] || 0) * 3).slice(-n)) : acak(a).slice(0, n);
  if (q.length < n) kabar(`Tersedia ${q.length} soal kasus untuk cakupan ini.`);
  mulai({ mode: 'sim', judul: `Simulasi ${q.length} soal`, q, batas: Date.now() + q.length * 80000 });
}

/* ---------- Permainan ---------- */
async function bahan(f, min) { // hanya dari lantai terbuka; utamakan stase hari ini, tambah stase lain bila kurang
  await muatStase(S.profil.stase); const ambil = a => a.filter(t => terbuka(t.id)).flatMap(t => f(R.topik[t.id]) || []); let x = ambil(topikStase(S.profil.stase));
  if (x.length < min) { await muatSemua(); x = [...x, ...acak(ambil(R.indeks.filter(t => t.st !== S.profil.stase)))]; } return x;
}
async function main(d) {
  const g = d.g, judul = MAINAN.find(m => m[0] === g)[1], dasar = { mode: 'main', g, judul, poin: 0 };
  try {
    if (g === 'ekg') {
      const k = Object.keys(IRAMA);
      mulai({ ...dasar, q: acak(k).slice(0, 6).map(j => ({ q: 'Irama apa ini?', svg: ekgSvg(j), o: acak([{ s: IRAMA[j][0], ok: true }, ...acak(k.filter(x => x !== j)).slice(0, 3).map(x => ({ s: IRAMA[x][0], ok: false }))]), e: IRAMA[j][1], aksi: IRAMA[j][2] })) });
    } else if (g === 'gambar') {
      const q = soalTebak(d.j); if (!q.length) throw 0; mulai({ ...dasar, j: d.j || '', q });
    } else if (g === 'dx') {
      const a = await bahan(t => (t.x.dx || []).map(x => ({ n: x[0], c: x[1], t: t.id })), 12), nama = [...new Set(a.map(x => x.n))];
      mulai({ ...dasar, q: acak(a.slice(0, Math.max(12, a.length > 20 ? 14 : 12))).slice(0, 5).map(x => ({ jenis: 'dx', c: x.c, t: x.t, lihat: 1, o: acak([{ s: x.n, ok: true }, ...acak(nama.filter(n => n !== x.n)).slice(0, 3).map(s => ({ s, ok: false }))]) })) });
    } else if (g === 'urut') {
      const a = await bahan(t => t.x.urut && [{ jenis: 'urut', q: t.x.urut[0], u: t.x.urut[1], t: t.id }], 3);
      mulai({ ...dasar, q: acak(a.slice(0, 6)).slice(0, 3).map(siapkan) });
    } else if (g === 'pasang') {
      const a = await bahan(t => t.x.pasang && [{ jenis: 'pasang', q: t.x.pasang[0], p: t.x.pasang[1], t: t.id }], 3);
      mulai({ ...dasar, q: acak(a.slice(0, 6)).slice(0, 3).map(siapkan) });
    } else {
      const a = await bahan(t => t.d.map(q => ({ t: t.id, q: q[0], o: q[1], e: q[2] })), 40);
      mulai({ mode: 'kilat', judul, poin: 0, keliru: [], batas: Date.now() + 60000, q: acak(a).slice(0, 40).map(x => { const ok = Math.random() < .5; return { ...x, ok, j: ok ? x.o[0] : x.o[1 + Math.random() * (x.o.length - 1) | 0] }; }) });
    }
  } catch { kabar('Permainan gagal dimuat. Coba lagi.'); }
}
let detak = 0;
export function halKilat(main) {
  clearInterval(detak); const habis = () => K.tamat || Date.now() >= K.batas || K.i >= K.q.length;
  if (habis()) {
    if (!K.tamat) { K.tamat = true; tambahSkp(Math.max(0, Math.round(K.poin / 2))); denyut(); }
    main.innerHTML = `<div class="kuis hasil"><p class="angka">${K.poin}</p><h1>benar dalam 60 detik</h1><p class="inti">${K.keliru.length ? `${K.keliru.length} keliru. Ini yang benar.` : 'Tanpa keliru.'}</p><div class="baris"><button class="tb utama" data-a="main" data-g="kilat">Main lagi</button><a class="tb" href="#battle">Selesai</a></div>${K.keliru.length ? `<ul class="daftar">${K.keliru.map(q => `<li><p>${esc(q.q)}</p><p><b>${esc(q.o[0])}</b></p><p class="kecil">${esc(q.e)}</p></li>`).join('')}</ul>` : ''}</div>`; return;
  }
  const q = K.q[K.i];
  main.innerHTML = `<div class="kuis"><div class="bar"><button class="bulat" data-a="keluarKuis" aria-label="Keluar"><svg class="ik" aria-hidden="true"><use href="#i-silang"/></svg></button><h1 style="font-size:19px">${K.poin} benar</h1><span class="waktu" id="waktu"></span></div><div class="kilat"><p>${esc(q.q)}</p><b>${esc(q.j)}</b></div><div class="pasang"><button data-a="kilat" data-v="1">Benar</button><button data-a="kilat" data-v="">Salah</button></div></div>`;
  const w = $('#waktu'), t = () => { if (!w.isConnected) return clearInterval(detak); const s = Math.max(0, Math.ceil((K.batas - Date.now()) / 1000)); w.textContent = `${s} dtk`; w.classList.toggle('habis', s < 11); if (!s) halKilat(main); }; t(); detak = setInterval(t, 250);
}
Object.assign(AKSI, {
  main,
  kilat: d => { const q = K.q[K.i]; !!d.v === q.ok ? K.poin++ : K.keliru.push(q); K.i++; halKilat($('#main')); }
});
export const halMain = m => K?.mode === 'kilat' ? halKilat(m) : halKuis(m);
