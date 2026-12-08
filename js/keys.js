// Unduh / unggah kunci jawaban dalam bentuk Excel.
import { aptitude, workingStyle, disc } from '../soal/questions.js?v=20261208h';
import { VAK_SUGGESTED, DEFAULT_IQ_CATEGORIES } from './scoring.js?v=20261208h';

const SHEETS = { iq: 'Kunci IQ', vak: 'Kunci VAK', disc: 'Kunci DISC', cat: 'Kategori IQ' };
const short = (s, n = 70) => (s.length > n ? s.slice(0, n - 1) + '…' : s).replace(/\n/g, ' ');
const validIq = i => aptitude[i].options.map(o => o.value);

export function buildKeyWorkbook(keys) {
  const { utils } = window.XLSX;
  const wb = utils.book_new();

  const guide = [
    ['PETUNJUK PENGISIAN KUNCI JAWABAN – Tes Rekrutmen Cahaya Quran Salam'],
    [],
    ['1. Isi sheet "Kunci IQ": kolom Kunci diisi huruf jawaban benar (a, b, c, d, e …). Lihat kolom "Pilihan valid".'],
    ['2. Isi sheet "Kunci VAK": untuk setiap pilihan a, b, c tulis V (Visual), A (Auditory), atau K (Kinesthetic).'],
    ['   Sheet ini sudah berisi saran pemetaan berdasarkan isi jawaban. Periksa dan sesuaikan dengan kunci resmi.'],
    ['3. Isi sheet "Kunci DISC": untuk setiap huruf A–D di setiap kotak, isi kolom Mirip dan Tidak Mirip dengan D, I, S, C, atau * (bintang = tidak dihitung).'],
    ['4. Sheet "Kategori IQ": rentang skor benar (0–60) beserta nama kategorinya. Ubah sesuai norma yang dipakai yayasan.'],
    ['5. Simpan file, lalu klik "Upload Kunci" di dasbor HRD. Hasil semua pelamar langsung dihitung ulang.'],
    [],
    ['Catatan: jangan mengubah nama sheet, urutan kolom, atau nomor soal. Sel kosong berarti soal tersebut belum dinilai.']
  ];
  const g = utils.aoa_to_sheet(guide);
  g['!cols'] = [{ wch: 120 }];
  utils.book_append_sheet(wb, g, 'Petunjuk');

  const iqRows = [['No', 'Kunci', 'Pilihan valid', 'Soal (ringkas)']];
  aptitude.forEach((q, i) => {
    const opts = validIq(i);
    iqRows.push([i + 1, keys.aptitude?.[i + 1] ?? '', opts.length > 1 ? `${opts[0]}–${opts.at(-1)}` : opts[0], short((q.image ? '[Gambar] ' : '') + q.prompt)]);
  });
  const iq = utils.aoa_to_sheet(iqRows);
  iq['!cols'] = [{ wch: 6 }, { wch: 8 }, { wch: 13 }, { wch: 80 }];
  utils.book_append_sheet(wb, iq, SHEETS.iq);

  const vakRows = [['No', 'a', 'b', 'c', 'Pertanyaan (ringkas)']];
  workingStyle.forEach((q, i) => {
    const n = i + 1;
    const saved = keys.working_style?.[n];
    const s = VAK_SUGGESTED[n];
    vakRows.push([n, saved?.a ?? s[0], saved?.b ?? s[1], saved?.c ?? s[2], short(q.prompt)]);
  });
  const vak = utils.aoa_to_sheet(vakRows);
  vak['!cols'] = [{ wch: 6 }, { wch: 6 }, { wch: 6 }, { wch: 6 }, { wch: 80 }];
  utils.book_append_sheet(wb, vak, SHEETS.vak);

  const discRows = [['No', 'Huruf', 'Mirip', 'Tidak Mirip', 'Pernyataan']];
  disc.forEach((box, i) => box.forEach((text, j) => {
    const L = 'ABCD'[j];
    const k = keys.disc?.[i + 1]?.[L];
    discRows.push([i + 1, L, k?.m ?? '', k?.l ?? '', text]);
  }));
  const ds = utils.aoa_to_sheet(discRows);
  ds['!cols'] = [{ wch: 6 }, { wch: 7 }, { wch: 8 }, { wch: 12 }, { wch: 60 }];
  utils.book_append_sheet(wb, ds, SHEETS.disc);

  const cats = keys.iq_categories?.length ? keys.iq_categories : DEFAULT_IQ_CATEGORIES;
  const cs = utils.aoa_to_sheet([['Skor Min', 'Skor Max', 'Kategori'], ...cats.map(c => [c.min, c.max, c.label])]);
  cs['!cols'] = [{ wch: 10 }, { wch: 10 }, { wch: 30 }];
  utils.book_append_sheet(wb, cs, SHEETS.cat);
  return wb;
}

/** Membaca file kunci. Mengembalikan { keys, errors, warnings, summary }. */
export function parseKeyWorkbook(buffer) {
  const { read, utils } = window.XLSX;
  const wb = read(buffer, { type: 'array' });
  const errors = [], warnings = [];
  const rows = name => {
    const ws = wb.Sheets[name];
    if (!ws) { errors.push(`Sheet "${name}" tidak ditemukan.`); return []; }
    return utils.sheet_to_json(ws, { header: 1, defval: '', raw: false }).slice(1);
  };
  const cell = v => String(v ?? '').trim();

  const aptitudeKey = {};
  for (const r of rows(SHEETS.iq)) {
    const n = parseInt(r[0], 10);
    if (!(n >= 1 && n <= 60)) continue;
    const v = cell(r[1]).toLowerCase().replace(/[().]/g, '');
    if (!v) continue;
    if (!validIq(n - 1).includes(v)) errors.push(`Kunci IQ no. ${n}: "${cell(r[1])}" bukan pilihan valid (${validIq(n - 1).join(', ')}).`);
    else aptitudeKey[n] = v;
  }

  const vakKey = {};
  for (const r of rows(SHEETS.vak)) {
    const n = parseInt(r[0], 10);
    if (!(n >= 1 && n <= 30)) continue;
    const vals = [r[1], r[2], r[3]].map(v => cell(v).toUpperCase());
    if (vals.every(v => !v)) continue;
    const bad = vals.find(v => !['V', 'A', 'K'].includes(v));
    if (bad !== undefined) { errors.push(`Kunci VAK no. ${n}: isi a/b/c harus V, A, atau K.`); continue; }
    if (new Set(vals).size < 3) warnings.push(`Kunci VAK no. ${n}: ada gaya yang dipakai dua kali (${vals.join('/')}).`);
    vakKey[n] = { a: vals[0], b: vals[1], c: vals[2] };
  }

  const discKey = {};
  const norm = v => { const s = cell(v).toUpperCase(); return ['N', '#', 'X', '-', '★'].includes(s) ? '*' : s; };
  for (const r of rows(SHEETS.disc)) {
    const n = parseInt(r[0], 10);
    const L = cell(r[1]).toUpperCase();
    if (!(n >= 1 && n <= 24) || !'ABCD'.includes(L) || !L) continue;
    const m = norm(r[2]), l = norm(r[3]);
    if (!m && !l) continue;
    if (![m, l].every(v => ['D', 'I', 'S', 'C', '*'].includes(v))) { errors.push(`Kunci DISC kotak ${n} huruf ${L}: isi harus D, I, S, C, atau *.`); continue; }
    (discKey[n] ??= {})[L] = { m, l };
  }
  for (const [n, box] of Object.entries(discKey)) {
    if (Object.keys(box).length !== 4) warnings.push(`Kunci DISC kotak ${n} belum lengkap untuk huruf A–D.`);
  }

  const categories = [];
  for (const r of rows(SHEETS.cat)) {
    const min = parseInt(r[0], 10), max = parseInt(r[1], 10), label = cell(r[2]);
    if (Number.isNaN(min) && Number.isNaN(max) && !label) continue;
    if (Number.isNaN(min) || Number.isNaN(max) || !label || min > max) { errors.push(`Kategori IQ "${label || '(tanpa nama)'}": skor min/max tidak valid.`); continue; }
    categories.push({ min, max, label });
  }
  categories.sort((a, b) => a.min - b.min);
  for (let i = 1; i < categories.length; i++) {
    if (categories[i].min <= categories[i - 1].max) warnings.push(`Kategori IQ "${categories[i - 1].label}" dan "${categories[i].label}" rentangnya bertumpuk.`);
  }

  const summary = {
    aptitude: Object.keys(aptitudeKey).length,
    working_style: Object.keys(vakKey).length,
    disc: Object.values(discKey).filter(b => Object.keys(b).length === 4).length,
    iq_categories: categories.length
  };
  if (summary.aptitude < 60) warnings.push(`Kunci IQ baru terisi ${summary.aptitude} dari 60 soal.`);
  if (summary.working_style < 30) warnings.push(`Kunci VAK baru terisi ${summary.working_style} dari 30 pertanyaan.`);
  if (summary.disc < 24) warnings.push(`Kunci DISC baru lengkap ${summary.disc} dari 24 kotak.`);
  return { keys: { aptitude: aptitudeKey, working_style: vakKey, disc: discKey, iq_categories: categories }, errors, warnings, summary };
}
