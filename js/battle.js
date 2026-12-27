// Battle: melawan makhluk tiap stase, duel berdua di satu HP, dan menantang teman lewat kode.
import { $, $$, esc, fmt, ikon, acak, AKSI, R, S, JENIS, MANDIRI, simpan, soal, muatStase, muatSemua, topikStase, lantaiBuka, LANTAI, lulus, terbuka, stase, catat, denyut, tambahSkp, lembar, kabar, dokter } from './inti.js';
import { ke } from './belajar.js';
import { LAWAN, namaLawan, gambarLawan } from './lawan.js';
import { nama, salinTeks } from './masuk.js';
import { pilihanStase } from './kartu.js';
import { barisMain } from './hari.js';
import { bukuSalah, kamusEkg } from './latihan.js';

const HURUF = 'ABCDE', DARAH = [0, 100, 130, 160], SAKIT = [0, 20, 24, 28], WAKTU = { d: 30, s: 70 };
const LEMAH = { obgyn: 'tx', interna: 'tx', kardiopulmo: 'dx', anak: 'cg', bedah: 'dx', saraf: 'tx', jiwa: 'dx', kulit: 'tx', mata: 'tx', tht: 'tx', emergensi: 'tx', ikm: 'ms', forensik: 'cg', farmakologi: 'tx' };
const JURUS = { dx: ['Diagnosis jitu', 'steto'], px: ['Pemeriksaan tepat', 'cari'], tx: ['Terapi tepat', 'pil'], ms: ['Paham konsepnya', 'kartu'], cg: ['Cegah duluan', 'perisai'] };
const bintang = n => `<span class="bintang" role="img" aria-label="${n} dari 3 bintang">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.700.8-5 4.600 1.400 6.600-6-3.300-6 3.300 1.400-6.600-5-4.600 6.700-.8z"/></svg>`).join('')}</span>`;

let ac = null;
function bunyi(n) { // efek suara dan getar pendek, mati secara bawaan
  if (!S.profil.suara) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); let t = ac.currentTime;
    for (const [f, d, w] of { serang: [[520, .07], [780, .1]], kena: [[170, .1, 'square'], [95, .14, 'square']], menang: [[523, .11], [659, .11], [784, .11], [1047, .24]], kalah: [[392, .16], [330, .16], [262, .3]] }[n]) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = w || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .85;
    }
  } catch { /* peramban tanpa suara */ }
  navigator.vibrate?.(n === 'kena' ? [30, 40, 30] : 18);
}

/* ---------- Halaman Battle ---------- */
export const lawanKini = st => [1, 2, 3].find(l => lantaiBuka(st, l) && !S.laga[st + l]?.m) || [3, 2, 1].find(l => lantaiBuka(st, l));
export function halBattle(main) {
  const st = S.profil.stase, s = stase(st), lv = lawanKini(st), c = S.laga[st + lv], tangkap = Object.keys(LAWAN).flatMap(x => [1, 2, 3].filter(l => S.laga[x + l]?.m)).length;
  main.innerHTML = `${pilihanStase(st)}<section class="hero"><div class="isi hero-laga"><div class="ajak"><p class="kecil">${esc(s.n)}, Lantai ${lv}${c?.m ? ', sudah pernah kamu kalahkan' : ''}</p><h1>${esc(nama())} lawan ${namaLawan(st, lv)}</h1><p>Jawab benar untuk menyerang. Salah atau kehabisan waktu, kamu yang kena.</p>
      <div class="baris"><button class="tb utama" data-a="laga" data-st="${st}" data-lv="${lv}">Mulai battle</button></div></div>
      <div class="gelanggang" aria-hidden="true"><i></i><svg class="kecil-kita" viewBox="0 0 44 72"><use href="#${dokter()}"/></svg>${gambarLawan(st, lv, 'goyang-pelan')}</div></div></section>
    <section class="pita"><div class="isi"><h2>Tiga lawan di ${esc(s.n)}</h2><div class="tiga-lawan">${[1, 2, 3].map(l => { const bk = lantaiBuka(st, l), x = S.laga[st + l]; return `<button class="kotak-lawan ${bk ? '' : 'gelap'}" data-a="laga" data-st="${st}" data-lv="${l}">${gambarLawan(st, l)}<b>${bk ? namaLawan(st, l) : 'Belum terlihat'}</b><small>${bk ? `Lantai ${l}, ${LANTAI[l]}` : `${ikon('kunci')}Luluskan Lantai ${l - 1}`}</small>${bk ? bintang(x?.b || 0) : ''}</button>`; }).join('')}</div>
      <h2 style="margin-top:36px">Battle bareng teman</h2><div class="teman">
        <button data-a="duelAtur"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="4" width="32" height="56" rx="6" fill="#0b2b2e"/><path d="M20 9h24v22H20z" fill="#42c6b8"/><path d="M20 33h24v22H20z" fill="#ffc62e"/><circle cx="32" cy="20" r="5" fill="#fff"/><circle cx="32" cy="44" r="5" fill="#fff"/></svg><span><b>Duel di satu HP</b><small>Letakkan HP di tengah. Siapa cepat dan benar, dia yang memukul.</small></span></button>
        <button data-a="tantangAtur"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 14h34a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H25l-11 9v-9H8a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z" fill="#42c6b8"/><path d="M52 26h5a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-3v8l-9-8H34" fill="none" stroke="#ffc62e" stroke-width="5" stroke-linejoin="round"/><path d="M26 19l-9 11h7l-3 9 11-13h-7z" fill="#fff"/></svg><span><b>Tantang lewat ${MANDIRI ? 'link' : 'kode'}</b><small>Kerjakan 10 soal, kirim ke teman, lalu adu skor dengan soal yang sama.</small></span></button></div>
      <form class="cari kode-lawan" id="kode-lawan"><input id="kl" aria-label="Kode tantangan dari teman" autocomplete="off" spellcheck="false" placeholder="Tempel kode dari teman"><button class="tb tinta">Lawan</button></form></div></section>
    <section class="pita lapis"><div class="isi"><div class="kepala2"><h2>Buku lawan</h2><p class="kecil">${tangkap} dari ${Object.keys(LAWAN).length * 3} tertangkap</p></div><div class="buku-lawan">${Object.keys(LAWAN).map(x => `<div><h3>${esc(stase(x).n)}</h3><p>${[1, 2, 3].map(l => { const ada = S.laga[x + l]?.m; return `<span class="${ada ? '' : 'siluet'}" title="${ada ? namaLawan(x, l) : 'Belum tertangkap'}">${gambarLawan(x, l)}</span>`; }).join('')}</p></div>`).join('')}</div></div></section>
    <section class="pita kunyit"><div class="isi"><h2>Permainan 5 menit</h2>${barisMain()}</div></section>
    <section class="pita"><div class="isi dua-kolom">${bukuSalah()}${kamusEkg.isi}</div></section>`;
  kamusEkg.pasang(); $('.stase [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('#kode-lawan').onsubmit = e => { e.preventDefault(); terima($('#kl').value); };
}

/* ---------- Laga melawan makhluk ---------- */
let B = null, detak = 0;
const kodeSoal = t => ['d0', 'd1', 's0', 's1', 's2'].map(n => `${t.id}-${n}`);
async function mulaiLaga(st, lv) {
  if (!lantaiBuka(st, lv)) return kabar(`Lawan ini muncul setelah Lantai ${lv - 1} ${stase(st).n} lulus.`);
  try { await muatStase(st); } catch { return kabar('Soal gagal dimuat. Periksa koneksi lalu coba lagi.'); }
  const lantai = l => topikStase(st).filter(t => t.lt === l).flatMap(kodeSoal), pernah = Object.keys(S.soal).filter(id => S.soal[id].b < 3 && !/-[tg]\d/.test(id) && R.peta[id.split('-')[0]]?.st === st && terbuka(id.split('-')[0]) && R.peta[id.split('-')[0]].lt <= lv);
  const ini = acak(lantai(lv)), bawah = acak([1, 2].filter(l => l < lv).flatMap(lantai)), awal = ini.find(x => /-d/.test(x)); // pembuka selalu soal pendek
  const antre = [...new Set([awal, ...acak([...acak(pernah).slice(0, 3), ...ini.slice(0, 8), ...bawah.slice(0, 4)]), ...ini, ...bawah])];
  B = { st, lv, antre, i: 0, hp: 100, hl: DARAH[lv], kombo: 0, maks: 0, benar: 0, salah: [], bantu: { konsul: 1, infus: 1, napas: 1 }, fase: 'soal' }; siapkanSoal(); denyut(); ke('laga');
}
function siapkanSoal() { const id = B.antre[B.i % B.antre.length]; B.q = soal(id); B.pilih = null; B.hapus = []; B.waktu = B.sisa = WAKTU[id.split('-')[1][0]] * 1000; B.fase = 'soal'; }
const latar = `<svg class="latar" viewBox="0 0 390 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#2f9a91" d="M0 0h390v240H0z"/><path fill="#287f79" d="M0 0h390v22H0z"/><path fill="#ffe9a8" d="M40 0h70v7H40zM280 0h70v7h-70z"/><path fill="#237570" d="M0 150h390v8H0z"/><path fill="#3aa89e" d="M18 46h74v104H18zM298 46h74v104h-74z"/><path fill="#cfeef0" d="M30 58h22v34H30zM58 58h22v34H58zM310 58h22v34h-22zM338 58h22v34h-22z"/><rect x="158" y="38" width="74" height="26" rx="6" fill="#d2283a"/><path d="M191 44h8v5h5v7h-5v4h-8v-4h-5v-7h5z" fill="#fff"/><path fill="#1d5f5b" d="M0 158h390v82H0z"/><path fill="#246f6a" d="M0 158h390l-60 82H60z" opacity=".55"/></svg>`;
export function halLaga(main) {
  if (!B) return ke('battle'); if (B.fase === 'usai') return usai(main); const { st, lv } = B;
  main.innerHTML = `<div class="laga"><div class="arena" id="arena">${latar}<button class="bulat keluar" data-a="keluarLaga" aria-label="Keluar dari battle">${ikon('silang')}</button><button class="bulat suara" data-a="suara" aria-pressed="${!!S.profil.suara}" aria-label="Suara dan getar">${ikon(S.profil.suara ? 'suara' : 'bisu')}</button>
      <div class="hp musuh"><b>${namaLawan(st, lv)}</b><small>Lemah: ${JENIS[LEMAH[st]]}</small><i role="meter" aria-label="Darah lawan" id="hl"><u></u></i></div><div class="petarung musuh" id="musuh">${gambarLawan(st, lv)}</div>
      <div class="petarung kita" id="kita"><svg viewBox="0 0 44 72" aria-hidden="true"><use href="#${dokter()}"/></svg></div><div class="hp kita"><b>${esc(nama())}</b><small id="kombo"></small><i role="meter" aria-label="Darahmu" id="hp"><u></u></i></div>
      <span class="peluru" id="peluru"></span><b class="pukul" id="pukul" aria-hidden="true"></b><p class="jurus" id="jurus" aria-live="polite"></p></div><div class="panel" id="panel"></div></div>`;
  darah(); panel();
}
function darah() {
  const m = DARAH[B.lv], a = $('#hl'), b = $('#hp'); if (!a) return;
  a.firstChild.style.width = `${B.hl / m * 100}%`; b.firstChild.style.width = `${B.hp}%`; a.setAttribute('aria-valuenow', B.hl); b.setAttribute('aria-valuenow', B.hp); b.classList.toggle('kritis', B.hp <= 30); a.classList.toggle('kritis', B.hl / m <= .3);
  $('#kombo').textContent = B.kombo > 1 ? `${B.kombo} benar beruntun` : `${B.hp} darah`;
}
function panel() {
  const p = $('#panel'), q = B.q, buka = B.fase === 'bahas', ok = buka && B.pilih != null && q.o[B.pilih].ok; clearInterval(detak);
  p.innerHTML = `<div class="sumbu ${buka ? 'padam' : ''}"><i id="sumbu"></i></div><p class="kecil">Ronde ${B.i + 1}, ${JENIS[q.jn].toLowerCase()}</p><p class="soal" id="stem" tabindex="-1">${fmt(q.q)}</p>
    <div class="opsi" role="group" aria-labelledby="stem">${q.o.map((o, i) => `<button data-a="jawabLaga" data-i="${i}" ${buka || B.hapus.includes(i) ? 'disabled' : ''} class="${buka ? o.ok ? 'ok' : i === B.pilih ? 'no' : '' : B.hapus.includes(i) ? 'coret' : ''}"><i>${buka && o.ok ? ikon('cek') : buka && i === B.pilih ? ikon('silang') : HURUF[i]}</i><span>${esc(o.s)}</span></button>`).join('')}</div>
    ${buka ? `<section class="bahas ${ok ? 'ok' : 'no'}" id="bahas" tabindex="-1"><h2>${ok ? B.kombo >= 3 ? 'Serangan kritis' : 'Kena' : B.pilih == null ? 'Waktu habis' : 'Meleset'}</h2><p>${fmt(q.e)}</p></section><div class="lengket"><button class="tb utama" data-a="lanjutLaga">${B.hl <= 0 ? `Tangkap ${namaLawan(B.st, B.lv)}` : B.hp <= 0 ? 'Lihat hasilnya' : 'Ronde berikutnya'}</button></div>`
      : `<div class="bantuan">${[['konsul', 'chat', 'Konsul', '−2 opsi'], ['infus', 'pil', 'Infus', '+30'], ['napas', 'jam', 'Napas', '+20 detik']].map(([k, i, n, d]) => `<button data-a="bantu" data-k="${k}" ${B.bantu[k] ? '' : 'disabled'}>${ikon(i)}<span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>`}`;
  if (buka) return; const s = $('#sumbu'); let lalu = Date.now();
  const tik = () => { if (!s.isConnected || !B || B.fase !== 'soal') return clearInterval(detak); const k = Date.now(); B.sisa -= Math.min(k - lalu, 600); lalu = k; s.style.width = `${Math.max(0, B.sisa / B.waktu * 100)}%`; s.classList.toggle('habis', B.sisa < 10000); if (B.sisa <= 0) jawabLaga(null); }; tik(); detak = setInterval(tik, 200); // berhenti sendiri saat halaman ditutup
}
const ulangiGerak = (el, k) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); };
function jawabLaga(i) {
  if (B?.fase !== 'soal') return; const q = B.q, ok = i != null && q.o[i].ok; B.pilih = i; B.fase = 'bahas'; catat(q, ok); let d;
  if (ok) { B.benar++; B.kombo++; B.maks = Math.max(B.maks, B.kombo); d = 16 + Math.round(10 * Math.max(0, B.sisa) / B.waktu) + (q.jn === LEMAH[B.st] ? 6 : 0); if (B.kombo >= 3) d = Math.round(d * 1.4); B.hl = Math.max(0, B.hl - d); }
  else { B.kombo = 0; d = SAKIT[B.lv]; B.hp = Math.max(0, B.hp - d); B.salah.push(q); }
  const a = $('#arena'), pl = $('#peluru'), [nm, ik] = JURUS[q.jn]; pl.innerHTML = ikon(ok ? ik : 'petir'); pl.className = 'peluru'; ulangiGerak(pl, ok ? 'terbang' : 'balik'); $('#jurus').textContent = ok ? `${B.kombo >= 3 ? 'Kritis! ' : ''}${nm}` : 'Kamu diserang'; ulangiGerak($('#jurus'), 'tampil');
  setTimeout(() => { if (!a.isConnected || !B) return; bunyi(ok ? 'serang' : 'kena'); const x = $(ok ? '#musuh' : '#kita'); ulangiGerak(x, ok && B.hl <= 0 ? 'tumbang' : 'terpukul'); const p = $('#pukul'); p.textContent = `−${d}`; p.className = `pukul ${ok ? 'ke-musuh' : 'ke-kita'}`; ulangiGerak(p, 'naik'); if (!ok) ulangiGerak(a, 'guncang'); darah(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 330);
  panel(); $('#bahas').focus({ preventScroll: true }); setTimeout(() => $('#bahas')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 1000); // gerakan serangan dilihat dulu, baru pembahasan
}
function lanjutLaga() {
  if (B.hl > 0 && B.hp > 0) { B.i++; siapkanSoal(); panel(); scrollTo({ top: 0, behavior: 'smooth' }); return $('#stem').focus({ preventScroll: true }); }
  const k = B.st + B.lv, c = S.laga[k] ||= { m: 0, k: 0, b: 0 }; B.fase = 'usai'; B.menang = B.hl <= 0; c.t = Date.now();
  if (B.menang) { B.b = B.hp >= 70 ? 3 : B.hp >= 35 ? 2 : 1; B.skp = (c.m ? 3 : 10) + B.b * 2; c.m++; c.b = Math.max(c.b || 0, B.b); tambahSkp(B.skp); } else c.k++;
  simpan('laga', 'hari'); bunyi(B.menang ? 'menang' : 'kalah'); halLaga($('#main')); scrollTo(0, 0);
}
const daftarSalah = a => a.length ? `<h2 style="margin-top:8px">Yang membuatmu kena serang</h2><ul class="daftar">${a.map(q => `<li><p>${fmt(q.q)}</p><p><b>${esc(q.o.find(o => o.ok).s)}</b></p><p class="kecil">${fmt(q.e)}</p>${q.t && R.peta[q.t] ? `<button class="teks-tb" style="justify-self:start" data-a="teori" data-id="${q.t}">Teori ${esc(R.peta[q.t].p)}</button>` : ''}</li>`).join('')}</ul>` : '';
function usai(main) {
  const { st, lv } = B, n = namaLawan(st, lv), lagi = lv < 3 && lantaiBuka(st, lv + 1), t = [...new Set(B.salah.map(q => q.t))][0];
  main.innerHTML = `<div class="kuis hasil">${B.menang ? `<svg class="toples" viewBox="0 0 180 200" role="img" aria-label="${n} di dalam toples"><rect x="22" y="34" width="136" height="156" rx="26" fill="var(--kaca)"/><path d="M36 60v96" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><svg x="40" y="62" width="104" height="110" viewBox="0 0 120 112" class="di-toples">${gambarLawan(st, lv).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><rect x="22" y="34" width="136" height="156" rx="26" fill="none" stroke="var(--ink)" stroke-width="5"/><rect x="32" y="12" width="116" height="26" rx="8" fill="var(--kunyit)" stroke="var(--ink)" stroke-width="5"/></svg>`
      : `<div class="kalah-g">${gambarLawan(st, lv, 'goyang-pelan')}</div>`}<h1>${B.menang ? `${n} tertangkap` : `${n} masih berdiri`}</h1>${B.menang ? bintang(B.b) : ''}
    <p class="inti">${B.menang ? `${B.benar} serangan masuk, sisa darah ${B.hp}. Dapat ${B.skp} SKP.${B.b < 3 ? ' Sisakan 70 darah untuk 3 bintang.' : ''}` : B.hl < DARAH[lv] ? `Darahnya tinggal ${B.hl}. Baca dulu yang meleset, lalu balas.` : 'Belum ada serangan yang masuk. Baca dulu yang meleset, lalu balas.'}</p>
    <div class="baris">${B.menang ? lagi ? `<button class="tb utama" data-a="laga" data-st="${st}" data-lv="${lv + 1}">Lawan ${namaLawan(st, lv + 1)}</button>` : '<a class="tb utama" href="#battle">Buku lawan</a>' : t ? `<button class="tb utama" data-a="teori" data-id="${t}">Teori ${esc(R.peta[t].p)}</button>` : ''}<button class="tb ${B.menang ? '' : 'tinta'}" data-a="laga" data-st="${st}" data-lv="${lv}">${B.menang ? 'Tanding ulang' : 'Balas'}</button>${B.menang && !lagi ? '' : '<a class="tb" href="#battle">Selesai</a>'}</div>${daftarSalah(B.salah)}</div>`;
}

/* ---------- Duel dua orang di satu HP ---------- */
let D = null;
function kilatan(t, namaDx) { // soal pendek yang muat di setengah layar
  const x = t.x || {}, a = t.d.map(q => ({ t: t.id, q: q[0], o: q[1].slice(0, 4), e: q[2] }));
  if (x.pasang) x.pasang[1].forEach(([p, j]) => { const l = [...new Set(x.pasang[1].map(y => y[1]))].filter(y => y !== j); if (l.length >= 3) a.push({ t: t.id, l: x.pasang[0], q: `${p}?`, o: [j, ...acak(l).slice(0, 3)], e: `${p}: ${j}.` }); });
  (x.dx || []).forEach(([n, c]) => { const l = acak(namaDx.filter(y => y !== n)).slice(0, 3); if (l.length === 3) a.push({ t: t.id, l: 'Apa diagnosisnya?', q: `${c.slice(-3).join('. ')}.`, o: [n, ...l], e: `${n}.` }); });
  return a.filter(q => q.q.length <= 150 && q.o.every(o => o.length <= 48)).map(q => ({ ...q, o: acak(q.o.map((s, i) => ({ s, ok: !i }))) }));
}
async function mulaiDuel(n2, cakupan) {
  try { cakupan === 'stase' ? await muatStase(S.profil.stase) : await muatSemua(); } catch { return kabar('Soal gagal dimuat. Periksa koneksi lalu coba lagi.'); }
  const t = (cakupan === 'stase' ? topikStase(S.profil.stase) : R.indeks).filter(x => terbuka(x.id)), dx = {}; for (const x of t) (dx[x.st] ||= []).push(...(R.topik[x.id].x?.dx || []).map(y => y[0]));
  const semua = R.stase.flatMap(s => dx[s.id] || []), q = acak(t.flatMap(x => kilatan(R.topik[x.id], dx[x.st].length > 3 ? dx[x.st] : semua))).slice(0, 40);
  D = { n: [nama(), n2 || 'Teman'], hp: [100, 100], q, i: 0, fase: 'mulai', pilih: [null, null], pemenang: null }; $('#lembar').close(); denyut(); ke('duel');
}
export function halDuel(main) {
  if (!D) return ke('battle'); clearInterval(detak);
  if (D.fase === 'usai') {
    const m = D.hp[0] === D.hp[1] ? -1 : D.hp[0] > D.hp[1] ? 0 : 1;
    main.innerHTML = `<div class="duel usai"><section class="sisi atas ${m === 1 ? 'juara' : ''}"><h2>${m === -1 ? 'Seri' : m === 1 ? `${esc(D.n[1])} menang` : 'Belum kali ini'}</h2><p>Sisa darah ${D.hp[1]}</p></section><section class="sisi bawah ${m === 0 ? 'juara' : ''}"><h2>${m === -1 ? 'Seri' : m === 0 ? `${esc(D.n[0])} menang` : 'Belum kali ini'}</h2><p>Sisa darah ${D.hp[0]}</p><div class="baris"><button class="tb tinta" data-a="duelLagi">Tanding ulang</button><a class="tb" href="#battle">Selesai</a></div></section></div>`; return;
  }
  const q = D.q[D.i], sisi = (p, kls) => `<section class="sisi ${kls}" data-p="${p}"><header><b>${esc(D.n[p])}</b><i class="nyawa"><u style="width:${D.hp[p]}%"></u></i><span>${D.hp[p]}</span></header>${D.fase === 'mulai' ? `<div class="aba"><p>Jawab lebih cepat dari ${esc(D.n[1 - p])}. Benar memukul 20, salah kena 10.</p><button class="tb tinta" data-a="duelSiap">Mulai</button></div>` : `<p class="tanya">${q.l ? `<small>${esc(q.l)}</small>` : ''}${esc(q.q)}</p><div class="pil4">${q.o.map((o, i) => `<button data-a="duelJawab" data-p="${p}" data-i="${i}" ${D.fase !== 'soal' || D.pilih[p] != null ? 'disabled' : ''} class="${D.fase === 'buka' && o.ok ? 'ok' : D.pilih[p] === i && !o.ok ? 'no' : ''}">${esc(o.s)}</button>`).join('')}</div>`}<p class="kabar-duel" aria-live="polite">${D.fase === 'buka' ? D.pemenang === p ? 'Kena! Lawan −20' : D.pemenang === 1 - p ? 'Keduluan, −20' : 'Tidak ada yang benar' : D.pilih[p] != null ? 'Salah, −10. Tunggu lawan.' : ''}</p></section>`;
  main.innerHTML = `<div class="duel">${sisi(1, 'atas')}<div class="tengah"><i id="sumbu"></i><button class="bulat" data-a="keluarDuel" aria-label="Keluar dari duel">${ikon('silang')}</button></div>${sisi(0, 'bawah')}</div>`;
  if (D.fase !== 'soal') return; const s = $('#sumbu'); let lalu = Date.now(); D.sisa ??= 20000;
  detak = setInterval(() => { if (!s.isConnected || !D || D.fase !== 'soal') return clearInterval(detak); const k = Date.now(); D.sisa -= Math.min(k - lalu, 600); lalu = k; s.style.width = `${Math.max(0, D.sisa / 200)}%`; if (D.sisa <= 0) bukaDuel(null); }, 100);
}
function duelJawab(p, i) {
  if (D?.fase !== 'soal' || D.pilih[p] != null) return; D.pilih[p] = i; if (D.q[D.i].o[i].ok) return bukaDuel(p);
  D.hp[p] = Math.max(0, D.hp[p] - 10); bunyi('kena'); if (!D.hp[p]) return bukaDuel(null); D.pilih[1 - p] != null ? bukaDuel(null) : halDuel($('#main'));
}
function bukaDuel(p) {
  D.fase = 'buka'; D.pemenang = p; if (p != null) { D.hp[1 - p] = Math.max(0, D.hp[1 - p] - 20); bunyi('serang'); } halDuel($('#main')); const d = D;
  setTimeout(() => { if (D !== d || location.hash !== '#duel') return; if (!D.hp[0] || !D.hp[1] || D.i >= D.q.length - 1) { D.fase = 'usai'; const c = S.laga.duel ||= { m: 0, k: 0 }; c.t = Date.now(); if (D.hp[0] > D.hp[1]) c.m++; else if (D.hp[0] < D.hp[1]) c.k++; tambahSkp(5); denyut(); simpan('laga', 'hari'); bunyi('menang'); } else Object.assign(D, { i: D.i + 1, fase: 'soal', pilih: [null, null], pemenang: null, sisa: 20000 }); halDuel($('#main')); }, p == null ? 2600 : 1900);
}

/* ---------- Tantangan lewat kode ---------- */
// Kode berisi nomor 10 soal, hasil penantang, dan namanya, jadi tidak butuh server.
let T = null;
const SEMUA = () => R.indeks.flatMap(kodeSoal), BATAS = id => id.includes('-d') ? 30 : 60;
const nilaiSoal = (ok, dtk, id) => ok ? 100 + Math.round(50 * Math.max(0, 1 - dtk / BATAS(id))) : 0;
const skor = h => h.reduce((n, [ok, d], i) => n + nilaiSoal(ok, d, T.id[i]), 0);
function buatKode(x) {
  const bit = []; const tulis = (v, n) => { for (let i = n - 1; i >= 0; i--) bit.push(v >> i & 1); }, S0 = SEMUA(), nomor = x.id.map(id => S0.indexOf(id)), v2 = nomor.some(n => n > 511); tulis(v2 ? 2 : 1, 4); tulis(x.benih, 16); // versi 2 memakai nomor soal 10 bit, dipakai hanya bila perlu supaya app lama tetap bisa membaca
  nomor.forEach(n => tulis(n, v2 ? 10 : 9)); x.hasil.forEach(([ok, d]) => { tulis(ok ? 1 : 0, 1); tulis(Math.min(127, Math.round(d * 2)), 7); });
  const a = []; for (let i = 0; i < bit.length; i += 8) a.push(parseInt(bit.slice(i, i + 8).join('').padEnd(8, '0'), 2)); a.push(...new TextEncoder().encode(x.nama).slice(0, 30)); a.push(a.reduce((s, v) => (s * 31 + v) % 251, 7));
  return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function bacaKode(k) {
  const m = String(k).match(/(?:lawan=|^|\s)([\w-]{35,100})(?:\s|$)/); if (!m) return null;
  try {
    const a = [...atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))].map(c => c.charCodeAt(0)), cek = a.pop(); if (cek !== a.reduce((s, v) => (s * 31 + v) % 251, 7)) return null;
    const v = a[0] >> 4, kepala = v === 2 ? 25 : 24, bit = a.slice(0, kepala).map(v => v.toString(2).padStart(8, '0')).join(''); let p = 0; const baca = n => { const v = parseInt(bit.slice(p, p + n), 2); p += n; return v; }, S0 = SEMUA(); if (baca(4) !== v || v < 1 || v > 2) return null;
    const benih = baca(16), id = Array.from({ length: 10 }, () => S0[baca(v === 2 ? 10 : 9)]), hasil = id.map(() => [!!baca(1), baca(7) / 2]); if (id.some(x => !x)) return null;
    return { benih, id, hasil, nama: new TextDecoder().decode(new Uint8Array(a.slice(kepala))).replace(/[<>&"]/g, '').slice(0, 18) || 'Teman' };
  } catch { return null; }
}
const acakBenih = (a, s) => { a = [...a]; for (let i = a.length; i > 1;) { s = s * 1103515245 + 12345 & 0x7fffffff; const j = (s >> 8) % i--; [a[i], a[j]] = [a[j], a[i]]; } return a; }; // urutan sama di dua HP
async function susun(x) { await Promise.all([...new Set(x.id.map(i => R.peta[i.split('-')[0]].st))].map(muatStase)); return x.id.map((id, i) => { const q = soal(id); return { ...q, o: acakBenih(q.o.sort((a, b) => a.n - b.n), x.benih + i * 97) }; }); }
async function buatTantangan(cakupan) {
  const st = S.profil.stase, t = cakupan === 'dasar' ? R.indeks.filter(x => x.lt === 1) : topikStase(st).filter(x => terbuka(x.id)), id = acak(t.flatMap(kodeSoal)).slice(0, 10), benih = Math.random() * 65535 | 0;
  try { T = { benih, id, hasil: [], i: 0, lawan: null, label: cakupan === 'dasar' ? 'Dasar semua stase' : stase(st).n }; T.q = await susun(T); } catch { return kabar('Soal gagal dimuat. Periksa koneksi lalu coba lagi.'); }
  if ($('#lembar').open) $('#lembar').close(); T.fase = 'soal'; denyut(); ke('tantang');
}
export async function terima(k) {
  const x = bacaKode(k); if (!x) return kabar('Kodenya tidak dikenali. Salin lagi seluruhnya.');
  const tutup = [...new Set(x.id.map(i => i.split('-')[0]))].find(t => !terbuka(t)), stx = [...new Set(x.id.map(i => R.peta[i.split('-')[0]].st))];
  T = { benih: x.benih, id: x.id, hasil: [], i: 0, lawan: { nama: x.nama, hasil: x.hasil }, label: stx.length === 1 ? stase(stx[0]).n : 'Campuran', fase: tutup ? 'kunci' : 'siap', tutup }; ke('tantang');
}
export function halTantang(main) {
  if (!T) return ke('battle'); clearInterval(detak); const l = T.lawan, bar = `<div class="bar"><button class="bulat" data-a="keluarTantang" aria-label="Keluar">${ikon('silang')}</button><h1 style="font-size:19px">Tantangan ${esc(T.label)}</h1></div>`;
  if (T.fase === 'kunci') { const t = R.peta[T.tutup]; main.innerHTML = `<div class="kuis hasil">${bar}<h1>${esc(l.nama)} memakai soal Lantai ${t.lt}</h1><p class="inti">Tantangan ini butuh Lantai ${t.lt} ${esc(stase(t.st).n)}. Luluskan lantai di bawahnya dulu, lalu buka kodenya lagi.</p><div class="baris"><button class="tb utama" data-a="keStase" data-id="${t.st}">Buka gedung ${esc(stase(t.st).n)}</button></div></div>`; return; }
  if (T.fase === 'siap') { main.innerHTML = `<div class="kuis hasil">${bar}<div class="adu"><span>${esc(l.nama[0])}</span><b>lawan</b><span class="aku">${esc(nama()[0])}</span></div><h1>${esc(l.nama)} menantangmu</h1><p class="inti">10 soal yang sama, urutan yang sama. Benar dapat 100 poin, makin cepat makin besar bonusnya.</p><div class="baris"><button class="tb utama" data-a="tantangMulai">Terima tantangan</button></div></div>`; return; }
  if (T.fase === 'usai') return tantangUsai(main, bar);
  const q = T.q[T.i], buka = T.fase === 'buka', aku = skor(T.hasil), g = l && l.hasil.slice(0, T.i + (buka ? 1 : 0)), ok = buka && T.pilih != null && q.o[T.pilih].ok, maks = 1500;
  main.innerHTML = `<div class="kuis">${bar}<div class="pacu"><p><b>${esc(nama())}</b><i style="--p:${aku / maks * 100}%"></i><span>${aku}</span></p>${l ? `<p class="teman-pacu"><b>${esc(l.nama)}</b><i style="--p:${skor(g) / maks * 100}%"></i><span>${skor(g)}</span></p>` : ''}</div>
    <div class="sumbu ${buka ? 'padam' : ''}"><i id="sumbu"></i></div><p class="kecil">${T.i + 1} dari 10<span id="bayang"></span></p><p class="soal" id="stem" tabindex="-1">${fmt(q.q)}</p>
    <div class="opsi" role="group" aria-labelledby="stem">${q.o.map((o, i) => `<button data-a="jawabTantang" data-i="${i}" ${buka ? 'disabled' : ''} class="${buka ? o.ok ? 'ok' : i === T.pilih ? 'no' : '' : ''}"><i>${buka && o.ok ? ikon('cek') : HURUF[i]}</i><span>${esc(o.s)}</span></button>`).join('')}</div>
    ${buka ? `<section class="bahas ${ok ? 'ok' : 'no'}" id="bahas" tabindex="-1"><h2>${ok ? `+${nilaiSoal(true, T.hasil[T.i][1], T.id[T.i])}` : T.pilih == null ? 'Waktu habis' : 'Meleset'}${l ? `, ${esc(l.nama)} ${l.hasil[T.i][0] ? 'benar' : 'salah'}` : ''}</h2><p>${fmt(q.e)}</p><button class="tb utama" data-a="lanjutTantang">${T.i < 9 ? 'Lanjut' : 'Lihat hasil'}</button></section>` : ''}</div>`;
  if (buka) return; const s = $('#sumbu'), batas = BATAS(T.id[T.i]) * 1000; let lalu = Date.now(); T.pakai ||= 0;
  detak = setInterval(() => { if (!s.isConnected || T?.fase !== 'soal') return clearInterval(detak); const k = Date.now(); T.pakai += Math.min(k - lalu, 600); lalu = k; s.style.width = `${Math.max(0, 100 - T.pakai / batas * 100)}%`; s.classList.toggle('habis', batas - T.pakai < 8000); if (l && T.pakai / 1000 >= l.hasil[T.i][1]) $('#bayang').textContent = `, ${l.nama} sudah menjawab`; if (T.pakai >= batas) jawabTantang(null); }, 150);
}
function jawabTantang(i) {
  if (T?.fase !== 'soal') return; const q = T.q[T.i], ok = i != null && q.o[i].ok; T.pilih = i; T.hasil.push([ok, Math.min(63, Math.round(T.pakai / 500) / 2)]); T.fase = 'buka'; T.pakai = 0; catat(q, ok); bunyi(ok ? 'serang' : 'kena'); halTantang($('#main')); const b = $('#bahas'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const alamat = () => `${location.origin}${location.pathname}`;
function tantangUsai(main, bar) {
  const l = T.lawan, a = skor(T.hasil), b = l && skor(l.hasil), k = buatKode({ ...T, nama: nama() }), kotak = h => `<ul class="kotak10">${h.map(([ok]) => `<li class="${ok ? 'ok' : 'no'}">${ikon(ok ? 'cek' : 'silang')}</li>`).join('')}</ul>`; T.kode = k;
  main.innerHTML = `<div class="kuis hasil">${bar}<p class="angka">${a}</p><h1>${l ? a > b ? `Kamu mengalahkan ${esc(l.nama)}` : a < b ? `${esc(l.nama)} masih unggul` : 'Skor kalian sama' : 'Tantangan siap dikirim'}</h1>
    <div class="banding"><p><b>${esc(nama())}</b><span>${a}</span></p>${kotak(T.hasil)}${l ? `<p><b>${esc(l.nama)}</b><span>${b}</span></p>${kotak(l.hasil)}` : ''}</div>
    <p class="inti">${l ? 'Kirim hasilnya, atau tantang balik dengan 10 soal baru.' : 'Temanmu akan mengerjakan 10 soal yang sama dan melihat skormu di akhir.'}</p>
    <div class="baris"><button class="tb utama" data-a="kirimTantang">${l ? 'Kirim hasil' : `Kirim ke teman`}</button><button class="tb" data-a="salinTantang">Salin ${MANDIRI ? 'link' : 'kode'}</button>${l ? '<button class="tb" data-a="tantangAtur">Tantang balik</button>' : ''}</div><p class="kecil kode-teks">${MANDIRI ? '' : esc(k)}</p>${daftarSalah(T.q.filter((_, i) => !T.hasil[i][0])).replace('Yang membuatmu kena serang', 'Yang meleset')}</div>`;
}
const teksTantang = () => { const a = skor(T.hasil), l = T.lawan, isi = l ? `Skorku ${a} lawan ${skor(l.hasil)} punya ${l.nama} di battle Anamnesis (${T.label}).` : `${nama()} menantangmu battle UKNPDPD: ${T.label}, 10 soal, skor ${a}.`; return MANDIRI ? [isi, `${alamat()}#lawan=${T.kode}`] : [`${isi} Buka Anamnesis, menu Battle, lalu tempel kode ini: ${T.kode}`, '']; };
Object.assign(AKSI, {
  laga: d => mulaiLaga(d.st, +d.lv), jawabLaga: d => jawabLaga(+d.i), lanjutLaga: () => lanjutLaga(), keluarLaga: () => { clearInterval(detak); B = null; ke('battle'); },
  suara: (d, tb) => { S.profil.suara = !S.profil.suara; simpan('profil'); tb.setAttribute('aria-pressed', S.profil.suara); tb.innerHTML = ikon(S.profil.suara ? 'suara' : 'bisu'); bunyi('serang'); },
  bantu: d => {
    if (B?.fase !== 'soal' || !B.bantu[d.k]) return; if (d.k === 'infus' && B.hp >= 100) return kabar('Darahmu masih penuh. Simpan dulu infusnya.'); B.bantu[d.k]--;
    if (d.k === 'konsul') B.hapus = acak(B.q.o.map((o, i) => [o, i]).filter(([o]) => !o.ok)).slice(0, 2).map(x => x[1]); else if (d.k === 'infus') { B.hp = Math.min(100, B.hp + 30); darah(); } else B.sisa = Math.min(B.waktu, B.sisa + 20000); panel();
  },
  duelAtur: () => { const s = stase(S.profil.stase), n = topikStase(s.id).filter(t => terbuka(t.id)).length; lembar('Duel di satu HP', `<p>Letakkan HP di antara kalian. Layar terbagi dua, soalnya sama.</p><form id="duel-form" class="atur"><label>Nama lawan<input id="d-nama" maxlength="14" placeholder="Nama teman"></label><label>Soal dari<select id="d-c"><option value="semua">Semua stase, lantai yang terbuka</option><option value="stase" ${n < 3 ? 'disabled' : ''}>${esc(s.n)} saja</option></select></label><button class="tb utama">Siap duel</button></form>`); $('#duel-form').onsubmit = e => { e.preventDefault(); mulaiDuel($('#d-nama').value.trim(), $('#d-c').value); }; },
  duelSiap: () => { D.fase = 'soal'; D.sisa = 20000; halDuel($('#main')); }, duelJawab: d => duelJawab(+d.p, +d.i), keluarDuel: () => { D = null; ke('battle'); }, duelLagi: () => mulaiDuel(D.n[1], 'semua'),
  tantangAtur: () => { const s = stase(S.profil.stase); lembar('Tantang teman', `<p>Kerjakan 10 soal dulu. Skormu jadi target yang harus dikalahkan temanmu.</p><button class="tb utama" data-a="tantangBuat" data-c="dasar">Dasar semua stase</button><button class="tb" data-a="tantangBuat" data-c="stase">${esc(s.n)}, lantai yang terbuka</button><p class="kecil">Teman yang baru mulai sebaiknya ditantang dengan soal dasar.</p>`); },
  tantangBuat: d => buatTantangan(d.c), tantangMulai: async () => { try { T.q = await susun(T); } catch { return kabar('Soal gagal dimuat. Coba lagi.'); } T.fase = 'soal'; denyut(); halTantang($('#main')); }, jawabTantang: d => jawabTantang(+d.i),
  lanjutTantang: () => { if (T.i < 9) { T.i++; T.fase = 'soal'; T.pilih = null; } else { T.fase = 'usai'; const l = T.lawan; if (l) { const c = S.laga.tantang ||= { m: 0, k: 0 }, a = skor(T.hasil), b = skor(l.hasil); c.t = Date.now(); if (a > b) c.m++; else if (a < b) c.k++; bunyi(a >= b ? 'menang' : 'kalah'); } tambahSkp(5); simpan('laga', 'hari'); } halTantang($('#main')); scrollTo(0, 0); },
  kirimTantang: async () => { const [isi, url] = teksTantang(); if (navigator.share) try { await navigator.share(url ? { text: isi, url } : { text: isi }); return; } catch (e) { if (e?.name === 'AbortError') return; } kabar(await salinTeks([isi, url].filter(Boolean).join(' ')) ? 'Tersalin. Tempel di chat temanmu.' : 'Belum bisa menyalin otomatis. Pakai tombol salin.'); },
  salinTantang: async () => kabar(await salinTeks(teksTantang()[1] || T.kode) ? `${MANDIRI ? 'Link' : 'Kode'} tersalin.` : 'Tekan lama kodenya, lalu salin.'), keluarTantang: () => { T = null; ke('battle'); }, keStase: d => { S.profil.stase = d.id; simpan('profil'); ke('hari'); }
});
export const adaLaga = () => !!B && B.fase !== 'usai';
export { bacaKode };
