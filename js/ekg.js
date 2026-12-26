// Gambar EKG skematis dari penjumlahan gelombang P, QRS, dan T. Kertas 25 mm/detik, 4 satuan = 1 mm.
const FS = 200, DTK = 4.8, W = 480, H = 150;
export const IRAMA = {
  sinus: ['Irama sinus normal', 'Laju 75/menit, teratur, satu P sebelum tiap QRS, PR normal.', 'Tidak perlu terapi irama.'],
  af: ['Fibrilasi atrium', 'Jarak antar-R tidak teratur sama sekali dan tidak ada gelombang P.', 'Kontrol laju, nilai kebutuhan antikoagulan. Tidak stabil: kardioversi.'],
  flutter: ['Flutter atrium', 'Garis dasar seperti gigi gergaji sekitar 300/menit.', 'Kontrol laju atau kardioversi, antikoagulan seperti AF.'],
  svt: ['Takikardia supraventrikular', 'Sangat cepat, teratur, QRS sempit, P tidak terlihat.', 'Stabil: manuver vagal lalu adenosin 6 mg. Tidak stabil: kardioversi tersinkron.'],
  vt: ['Takikardia ventrikular', 'Cepat, teratur, QRS lebar.', 'Ada nadi dan stabil: amiodaron. Tidak stabil: kardioversi. Tanpa nadi: defibrilasi.'],
  vf: ['Fibrilasi ventrikel', 'Gelombang kacau tanpa bentuk QRS.', 'Defibrilasi segera dan RJP.'],
  torsades: ['Torsades de pointes', 'QRS lebar yang membesar dan mengecil seperti berputar.', 'MgSO4 2 g IV, hentikan obat pemanjang QT. Tanpa nadi: defibrilasi.'],
  av1: ['Blok AV derajat 1', 'PR memanjang tetap lebih dari 0,20 detik, semua QRS ada.', 'Umumnya hanya diobservasi.'],
  av2a: ['Blok AV derajat 2 tipe 1', 'PR makin panjang, lalu satu QRS hilang.', 'Bergejala: atropin.'],
  av2b: ['Blok AV derajat 2 tipe 2', 'PR tetap, lalu QRS mendadak hilang.', 'Siapkan pacu jantung karena bisa menjadi blok total.'],
  av3: ['Blok AV total', 'P dan QRS berjalan sendiri-sendiri, QRS lambat.', 'Pacu jantung.'],
  stemi: ['ST elevasi (STEMI)', 'Segmen ST terangkat menyatu dengan T seperti batu nisan.', 'Aspirin, klopidogrel, dan reperfusi secepatnya.'],
  hiperk: ['Hiperkalemia', 'T tinggi runcing, P mengecil, QRS melebar.', 'Kalsium glukonas IV, insulin dan dekstrosa, lalu buang kalium.'],
  asistol: ['Asistol', 'Hampir datar tanpa aktivitas listrik.', 'RJP dan epinefrin secepatnya. Jangan didefibrilasi.'],
  ves: ['Ekstrasistol ventrikel', 'Satu denyut lebar datang lebih awal, diikuti jeda.', 'Cari elektrolit dan iskemia. Bila jarang dan tanpa gejala: edukasi.']
};
function jejak(j) {
  const n = DTK * FS, y = new Float32Array(n), a = Math.random;
  const g = (t0, k, s) => { for (let i = Math.max(0, (t0 - 4 * s) * FS | 0); i < Math.min(n, (t0 + 4 * s) * FS); i++) { const d = i / FS - t0; y[i] += k * Math.exp(-(d * d) / (2 * s * s)); } };
  const P = (t, k = .15) => g(t, k, .026), T = (t, k = .3) => g(t + .27, k, .048);
  const Q = (t, l = 1, k = 1) => { g(t - .032 * l, -.13 * k, .009 * l); g(t, 1.15 * k, .012 * l); g(t + .036 * l, -.3 * k, .012 * l); };
  const ulang = (rr, f, mulai = .45) => { let i = 0; for (let t = mulai; t < DTK + .3; t += rr) f(t, i++); };
  const gel = f => { for (let i = 0; i < n; i++) y[i] += f(i / FS); };
  switch (j) {
    case 'sinus': ulang(.8, t => { P(t - .16); Q(t); T(t); }); break;
    case 'af': { let t = .35; while (t < DTK) { Q(t); g(t + .25, .16, .05); t += .38 + a() * .58; } gel(t => .045 * Math.sin(43 * t + 1) + .035 * Math.sin(61 * t) + .03 * Math.sin(29 * t)); break; }
    case 'flutter': gel(t => { const f = t * 5 % 1; return .24 * (f < .72 ? 1 - f / .72 : (f - .72) / .28) - .12; }); ulang(.8, t => Q(t), .42); break;
    case 'svt': ulang(.32, t => { Q(t); g(t + .14, .2, .035); }, .2); break;
    case 'vt': ulang(.36, t => { g(t, 1.05, .055); g(t + .15, -.62, .06); }, .2); break;
    case 'vf': { const f = [3.1, 4.3, 5.2, 6.7].map(x => [x + a(), a() * 6]); gel(t => (.45 + .4 * Math.sin(1.7 * t + f[0][1])) * f.reduce((s, [x, p], i) => s + Math.sin(6.283 * x * t + p) * [.5, .4, .35, .22][i], 0) * .9); break; }
    case 'torsades': gel(t => Math.sin(6.283 * 3.9 * t) * (.16 + .95 * Math.abs(Math.sin(6.283 * t / 4.4 + .3)))); break;
    case 'av1': ulang(.95, t => { P(t - .34); Q(t); T(t); }, .55); break;
    case 'av2a': ulang(.78, (t, i) => { P(t); const k = i % 4; if (k < 3) { const r = t + [.17, .26, .36][k]; Q(r); g(r + .24, .24, .042); } }, .2); break;
    case 'av2b': ulang(.72, (t, i) => { P(t); if (i % 3 !== 2) { Q(t + .18); g(t + .43, .24, .042); } }, .2); break;
    case 'av3': ulang(.68, t => P(t, .17), .12); ulang(1.65, t => { Q(t, 2.3, .85); g(t + .36, -.28, .06); }, .5); break;
    case 'stemi': ulang(.78, t => { P(t - .16); g(t - .03, -.1, .009); g(t, .95, .013); g(t + .1, .42, .045); g(t + .2, .5, .055); g(t + .28, .36, .05); }); break;
    case 'hiperk': ulang(.86, t => { P(t - .2, .05); Q(t, 1.9, .8); g(t + .28, 1.05, .034); }); break;
    case 'asistol': gel(t => .03 * Math.sin(2 * t) + .02 * Math.sin(5.1 * t + 1)); break;
    case 'ves': ulang(.8, (t, i) => { if (i % 4 === 2) { const v = t - .3; g(v, -.95, .05); g(v + .22, .5, .07); } else { P(t - .16); Q(t); T(t); } }); break;
  }
  let d = ''; for (let i = 0; i < n; i += 1) d += `${i ? 'L' : 'M'}${(i / n * W).toFixed(1)} ${(92 - y[i] * 46).toFixed(1)}`; return d;
}
let kisi = '';
for (let x = 0; x <= W; x += 4) kisi += `<path class="g${x % 20 ? 1 : 2}" d="M${x} 0V${H}"/>`;
for (let y = 2; y <= H; y += 4) kisi += `<path class="g${(y - 2) % 20 ? 1 : 2}" d="M0 ${y}H${W}"/>`;
export const ekgSvg = (j, label = '') => `<svg class="ekg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rekaman EKG${label ? ', ' + label : ''}"><g>${kisi}</g><path class="jejak" d="${jejak(j)}"/></svg>`;
