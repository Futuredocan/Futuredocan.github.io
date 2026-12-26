// Tutor AI: obrolan singkat yang selalu tahu topik atau soal yang sedang dibuka.
import { $, esc, ikon, AKSI, R, lembar, tanya, teksAi, pesanAi, LANTAI, denyut } from './inti.js';

const ATURAN = `Kamu tutor klinis untuk koas Indonesia yang menyiapkan UKNPDPD dan OSCE. Jawab dalam bahasa Indonesia yang santai dan akurat, paling banyak 170 kata, pakai poin bila membantu. Mulai langsung dari jawabannya. Utamakan pedoman Indonesia (PNPK, PPK FKTP, konsensus perhimpunan). Bila pedoman berbeda atau kamu tidak yakin, katakan terus terang. Jangan mengarang sumber. Akhiri dengan satu pertanyaan pendek untuk menguji pemahamanku bila cocok.`;
let T = null, ctl = null;

export const konteksTopik = t => `Topik: ${t.j} (stase ${R.stase.find(s => s.id === t.st)?.n}, tingkat ${LANTAI[t.lt] || 'tambahan'}).\nCatatan app:\n${t.k.map(k => `${k[0]}: ${k[1].join(' ')}`).join('\n')}\nJebakan: ${t.jebak.join(' ')}`.replace(/\*/g, '');
export const konteksSoal = (q, pilih) => `Soal: ${q.q}\nOpsi: ${q.o.map(o => o.s).join(' | ')}\nJawaban benar: ${q.o.find(o => o.ok).s}\n${pilih != null ? `Jawabanku: ${q.o[pilih].s}\n` : ''}Pembahasan app: ${q.e}`;

export function bukaTutor(judul, konteks, saran) {
  T = { konteks, saran, pesan: [] };
  lembar(`Tutor: ${judul}`, `<div class="obrol" id="tutor-obrol" aria-live="polite"><p class="tunggu">Tanya apa saja soal ini. Tutornya AI dan bisa keliru, jadi tetap cek hal penting ke pedoman.</p></div>
    <div class="deret-keping satu-baris">${saran.map(s => `<button class="keping" data-a="tutorCepat" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <form class="tulis" id="tutor-form"><textarea id="tutor-tulis" rows="1" aria-label="Pertanyaan untuk tutor" placeholder="Tulis pertanyaanmu"></textarea><button class="bulat" aria-label="Kirim">${ikon('kirim')}</button></form>`);
  $('#tutor-form').onsubmit = e => { e.preventDefault(); if (ctl) return ctl.abort(); const x = $('#tutor-tulis'); if (x.value.trim()) { kirim(x.value.trim()); x.value = ''; } };
  $('#tutor-tulis').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#tutor-form').requestSubmit(); } };
}
async function kirim(q) {
  if (ctl) return; denyut();
  const kotak = $('#tutor-obrol'), aku = document.createElement('p'), jw = document.createElement('div');
  aku.className = 'aku'; aku.textContent = q; jw.className = 'jawab-tutor'; jw.innerHTML = '<div class="proses"><span class="putar"></span>Tutor sedang berpikir</div>';
  kotak.append(aku, jw); jw.scrollIntoView({ block: 'nearest' });
  T.pesan.push({ role: 'user', content: q }); ctl = new AbortController(); const t = T, tb = $('#tutor-form .bulat'); tb.innerHTML = ikon('silang'); tb.setAttribute('aria-label', 'Hentikan');
  try {
    const r = await tanya([{ role: 'user', content: `${ATURAN}\n\n${t.konteks}` }, ...t.pesan.slice(-8)], { cache: false, signal: ctl.signal, onText: ({ text }) => { jw.innerHTML = teksAi(text); } });
    jw.innerHTML = teksAi(r.text); t.pesan.push({ role: 'assistant', content: r.text });
  } catch (e) {
    t.pesan.pop(); jw.innerHTML = (e.text && e.code !== 'refused' ? teksAi(e.text) : '') + `<p class="kecil">${esc(pesanAi(e) || 'Dihentikan.')}</p>`;
  } finally { ctl = null; tb.innerHTML = ikon('kirim'); tb.setAttribute('aria-label', 'Kirim'); }
}
AKSI.tutorCepat = d => kirim(d.q);
