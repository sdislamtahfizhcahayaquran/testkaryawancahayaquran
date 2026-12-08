// Penilaian dihitung di dasbor HRD dari jawaban mentah + kunci yang diunggah HRD.
// Karena dihitung ulang setiap kali dibuka, mengganti kunci langsung memperbarui semua hasil.
import { aptitude, workingStyle, disc } from '../soal/questions.js?v=20261208h';

export const VAK_LABEL = { V: 'Visual', A: 'Auditory', K: 'Kinesthetic' };
export const VAK_DESC = {
  V: 'Paling mudah menyerap informasi lewat penglihatan: tulisan, gambar, diagram, dan contoh yang diperlihatkan. Cocok diberi instruksi tertulis, SOP bergambar, dan visualisasi data.',
  A: 'Paling mudah menyerap informasi lewat pendengaran dan diskusi. Nyaman dengan penjelasan lisan, briefing, dan berbicara untuk menata pikiran.',
  K: 'Paling mudah menyerap informasi lewat praktik langsung dan gerak. Cepat belajar dengan mencoba, simulasi, dan pengalaman nyata.'
};
export const DISC_LABEL = { D: 'Dominance', I: 'Influence', S: 'Steadiness', C: 'Compliance' };
export const DISC_COLOR = { D: '#e5534b', I: '#e3a008', S: '#1f9d55', C: '#2f7fe8' };
export const DISC_DESC = {
  D: 'Tegas, berorientasi hasil, berani mengambil keputusan dan tantangan. Perlu diimbangi kesabaran dan kepekaan terhadap orang lain.',
  I: 'Komunikatif, antusias, mudah bergaul dan memotivasi orang lain. Perlu diimbangi ketelitian dan konsistensi pada detail.',
  S: 'Sabar, stabil, setia, dan suka membantu. Nyaman dengan ritme kerja yang teratur. Perlu dukungan saat menghadapi perubahan mendadak.',
  C: 'Teliti, sistematis, taat aturan, dan mengutamakan kualitas. Perlu diimbangi keluwesan dan kecepatan mengambil keputusan.'
};

/** Saran pemetaan VAK berdasarkan isi pilihan jawaban (dapat diubah HRD lewat file kunci). */
export const VAK_SUGGESTED = {
  1: 'VAK', 2: 'AVK', 3: 'AKV', 4: 'VAK', 5: 'VKA', 6: 'KVA', 7: 'VAK', 8: 'VAK', 9: 'AVK', 10: 'AKV',
  11: 'VAK', 12: 'AVK', 13: 'AKV', 14: 'VAK', 15: 'VKA', 16: 'KVA', 17: 'VAK', 18: 'VAK', 19: 'AVK', 20: 'AKV',
  21: 'VAK', 22: 'AVK', 23: 'AKV', 24: 'VAK', 25: 'VKA', 26: 'KVA', 27: 'VAK', 28: 'VAK', 29: 'AVK', 30: 'AKV'
};

export const DEFAULT_IQ_CATEGORIES = [
  { min: 0, max: 20, label: 'Kurang' },
  { min: 21, max: 30, label: 'Di bawah rata-rata' },
  { min: 31, max: 40, label: 'Rata-rata' },
  { min: 41, max: 50, label: 'Di atas rata-rata' },
  { min: 51, max: 60, label: 'Sangat baik' }
];

export function scoreAptitude(answers = {}, key = {}, categories = DEFAULT_IQ_CATEGORIES) {
  const items = aptitude.map((_, i) => {
    const n = i + 1;
    const given = answers[n] ?? '';
    const correct = key[n] ?? '';
    return { n, given, correct, status: !correct ? 'nk' : !given ? 'na' : given === correct ? 'ok' : 'no' };
  });
  const keyed = items.filter(i => i.correct).length;
  const right = items.filter(i => i.status === 'ok').length;
  const wrong = items.filter(i => i.status === 'no').length;
  const blank = items.filter(i => !i.given).length;
  const category = keyed ? (categories.find(c => right >= c.min && right <= c.max)?.label ?? '—') : '';
  return { items, keyed, right, wrong, blank, answered: 60 - blank, category, percent: keyed ? Math.round(right / keyed * 100) : null };
}

export function scoreVak(answers = {}, key = {}) {
  const counts = { V: 0, A: 0, K: 0 };
  let keyed = 0, answered = 0;
  workingStyle.forEach((_, i) => {
    const n = i + 1;
    const a = answers[n];
    if (a) answered++;
    const map = key[n];
    if (map) keyed++;
    const dim = map?.[a];
    if (dim && counts[dim] != null) counts[dim]++;
  });
  const max = Math.max(...Object.values(counts));
  const dominant = max > 0 ? Object.keys(counts).filter(k => counts[k] === max) : [];
  return { counts, keyed, answered, dominant, dominantLabel: dominant.map(d => VAK_LABEL[d]).join(' & ') };
}

export function scoreDisc(answers = {}, key = {}) {
  const most = { D: 0, I: 0, S: 0, C: 0, '*': 0 };
  const least = { D: 0, I: 0, S: 0, C: 0, '*': 0 };
  let keyed = 0, complete = 0;
  disc.forEach((_, i) => {
    const n = i + 1;
    const a = answers[n] ?? {};
    const k = key[n];
    if (a.m && a.l) complete++;
    if (!k) return;
    keyed++;
    if (a.m && k[a.m]?.m) most[k[a.m].m]++;
    if (a.l && k[a.l]?.l) least[k[a.l].l]++;
  });
  const change = {};
  for (const d of 'DISC') change[d] = most[d] - least[d];
  const rank = obj => [...'DISC'].sort((x, y) => obj[y] - obj[x]);
  const order = rank(change);
  const top = change[order[0]];
  const dominant = keyed ? order.filter(d => change[d] === top) : [];
  const profile = keyed ? order.filter(d => change[d] > 0).join('') || order[0] : '';
  return { most, least, change, keyed, complete, dominant, profile, mostTop: rank(most)[0], leastTop: rank(least)[0] };
}

export function scoreAll(attempts, keys) {
  const by = Object.fromEntries((attempts ?? []).map(a => [a.module, a]));
  return {
    aptitude: by.aptitude ? scoreAptitude(by.aptitude.answers, keys.aptitude, keys.iq_categories ?? DEFAULT_IQ_CATEGORIES) : null,
    working_style: by.working_style ? scoreVak(by.working_style.answers, keys.working_style) : null,
    disc: by.disc ? scoreDisc(by.disc.answers, keys.disc) : null
  };
}
