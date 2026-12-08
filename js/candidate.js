import { candidateApi, ApiError } from './api.js?v=20261208e';
import { bank, modules } from '../soal/questions.js?v=20261208e';
import { app, topbarSlot, esc, initials, toast, dialog, confirmDialog, setDark, formatToken, $, $$ } from './ui.js?v=20261208e';

const TOKEN_KEY = 'cq-token';
const getToken = () => localStorage.getItem(TOKEN_KEY);
const moduleInfo = id => modules.find(m => m.id === id);
let exam = null; // state tes yang sedang berjalan

export function leaveExam() {
  if (!exam) return;
  clearInterval(exam.tick);
  clearInterval(exam.autosave);
  removeEventListener('keydown', exam.onKey);
  removeEventListener('beforeunload', exam.onUnload);
  exam = null;
}

/* ---------------- Beranda + input token ---------------- */
export function renderHome() {
  leaveExam();
  setDark(true);
  topbarSlot.innerHTML = '<a class="btn-ghost-dark" href="#hrd">Masuk HRD</a>';
  const saved = getToken();
  app.innerHTML = `
  <section class="home">
    <div class="home-in">
      <div class="home-copy">
        <p class="basmalah" lang="ar" dir="rtl">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p>
        <h1>Tes Rekrutmen</h1>
        <p class="home-sub">Salam Cahaya Qur'an Depok</p>
        <p class="lead">Selamat datang, calon pengajar dan staf. Masukkan token dari HRD untuk mulai mengerjakan tes seleksi.</p>
        <form class="token-card" id="token-form" novalidate>
          <label for="token">Token dari HRD</label>
          <div class="token-row">
            <input id="token" name="token" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="AB12-CD34" value="${esc(saved ? formatToken(saved) : '')}" required>
            <button class="btn btn-green" id="go">Mulai tes</button>
          </div>
          <p class="err" id="token-err" role="alert"></p>
          <p class="token-help">Belum punya token? Hubungi HRD yayasan.</p>
        </form>
      </div>
      <figure class="home-visual" aria-hidden="true">${archArt()}</figure>
    </div>
    <div class="ornament-rule" aria-hidden="true"><span></span>${star(18)}<span></span></div>
    <div class="home-steps">
      <h2>Urutan tes</h2>
      <ol class="timeline">
        ${modules.map(m => `<li><span class="dot"></span><b>${esc(m.title)}</b><span>${m.count} ${m.unit === 'kotak' ? 'kotak' : 'soal'}, ${m.minutes} menit</span></li>`).join('')}
      </ol>
      <ul class="tips">
        <li><b>Sekitar 60 menit.</b> Kerjakan di tempat tenang dengan internet stabil.</li>
        <li><b>Tersimpan otomatis.</b> Jika koneksi terputus, masuk lagi dengan token yang sama.</li>
        <li><b>Waktu terus berjalan.</b> Timer tiap tes tidak berhenti walau halaman ditutup.</li>
      </ul>
    </div>
  </section>`;
  const form = $('#token-form');
  const input = $('#token');
  input.addEventListener('input', () => {
    const raw = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    input.value = raw.length > 4 ? raw.slice(0, 4) + '-' + raw.slice(4) : raw;
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#token-err');
    const token = input.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (token.length !== 8) { err.textContent = 'Token terdiri dari 8 huruf/angka.'; input.focus(); return; }
    const btn = $('#go');
    btn.disabled = true; err.textContent = '';
    try {
      await candidateApi.session(token);
      localStorage.setItem(TOKEN_KEY, token);
      location.hash = '#tes';
    } catch (error) {
      err.textContent = error.message;
    } finally { btn.disabled = false; }
  });
}


function star(size = 24, cls = '') {
  return `<svg class="star8 ${cls}" width="${size}" height="${size}" viewBox="-12 -12 24 24"><rect x="-7" y="-7" width="14" height="14"/><rect x="-7" y="-7" width="14" height="14" transform="rotate(45)"/><circle r="2.4"/></svg>`;
}

function archArt() {
  // Lengkung mihrab: bingkai emas ganda, isi foto kampus, medali bintang di puncak.
  const arch = (i) => `M${40 + i},460 V${205 + i * .4} C${40 + i},${118 + i * .6} ${118 + i * .5},${62 + i * .8} 250,${18 + i} C${382 - i * .5},${62 + i * .8} ${460 - i},${118 + i * .6} ${460 - i},${205 + i * .4} V460 Z`;
  return `<svg viewBox="0 0 500 470" class="arch-svg">
    <defs>
      <clipPath id="arch-clip"><path d="${arch(22)}"/></clipPath>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8cd8a"/><stop offset=".5" stop-color="#b8893a"/><stop offset="1" stop-color="#d9b66a"/></linearGradient>
      <pattern id="khatam" width="36" height="36" patternUnits="userSpaceOnUse"><g fill="none" stroke="#d9b66a" stroke-width=".8" opacity=".55" transform="translate(18 18)"><rect x="-9" y="-9" width="18" height="18"/><rect x="-9" y="-9" width="18" height="18" transform="rotate(45)"/></g></pattern>
    </defs>
    <path d="${arch(0)}" fill="#0b4a33"/>
    <path d="${arch(0)}" fill="url(#khatam)"/>
    <image href="kampus.jpg" x="-860" y="-10" width="1440" height="480" clip-path="url(#arch-clip)" preserveAspectRatio="xMidYMid slice"/>
    <path d="${arch(0)}" fill="none" stroke="url(#gold)" stroke-width="5"/>
    <path d="${arch(12)}" fill="none" stroke="url(#gold)" stroke-width="1.5"/>
    <path d="${arch(22)}" fill="none" stroke="url(#gold)" stroke-width="3"/>
    <line x1="22" y1="461" x2="478" y2="461" stroke="url(#gold)" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(250 22)"><circle r="19" fill="#fffdf6" stroke="url(#gold)" stroke-width="3"/>
      <g fill="none" stroke="url(#gold)" stroke-width="2"><rect x="-9" y="-9" width="18" height="18"/><rect x="-9" y="-9" width="18" height="18" transform="rotate(45)"/></g><circle r="3" fill="#b8893a"/></g>
  </svg>`;
}

/* ---------------- Lobi pelamar ---------------- */
export async function renderLobby() {
  leaveExam();
  setDark(false);
  const token = getToken();
  if (!token) { location.hash = ''; return; }
  topbarSlot.innerHTML = '';
  app.innerHTML = '<div class="page narrow"><p class="muted">Memuat data tes…</p></div>';
  let data;
  try { data = await candidateApi.session(token); } catch (error) {
    if (error.code === 'token_tidak_valid') { localStorage.removeItem(TOKEN_KEY); location.hash = ''; toast(error.message); return; }
    app.innerHTML = `<div class="page narrow"><div class="card card-b"><p>${esc(error.message)}</p><button class="btn btn-outline" style="margin-top:12px" onclick="location.reload()">Coba lagi</button></div></div>`;
    return;
  }
  const allDone = data.modules.every(m => m.status === 'selesai');
  const nextIdx = data.modules.findIndex(m => m.status !== 'selesai');
  topbarSlot.innerHTML = `
    <div class="user-pill"><span class="avatar">${esc(initials(data.name))}</span><span><strong>${esc(data.name)}</strong><small>Token ${esc(formatToken(token))}</small></span></div>
    <button class="btn-ghost-dark" id="logout">Keluar</button>`;
  $('#logout').onclick = async () => {
    if (!allDone && !(await confirmDialog('Keluar dari portal?', 'Anda bisa masuk lagi kapan saja dengan token yang sama. Waktu tes yang sedang berjalan tetap berjalan.', 'Keluar'))) return;
    localStorage.removeItem(TOKEN_KEY);
    location.hash = '';
  };

  if (allDone) {
    app.innerHTML = `<div class="page narrow"><div class="card done-box">
      <div class="check">✓</div>
      <h1 style="font-size:1.5rem">Jazakumullahu khairan, ${esc(data.name.split(' ')[0])}!</h1>
      <p class="muted" style="margin-top:10px;max-width:52ch;margin-inline:auto">Semua tes sudah selesai dan jawaban Anda telah diterima HRD Yayasan Islam Cahaya Qur'an. Hasil seleksi akan diinformasikan langsung oleh HRD.</p>
      <button class="btn btn-outline" id="bye" style="margin-top:22px">Tutup sesi</button>
    </div></div>`;
    $('#bye').onclick = () => { localStorage.removeItem(TOKEN_KEY); location.hash = ''; };
    return;
  }

  app.innerHTML = `<div class="page narrow">
    <div class="card welcome"><span class="avatar">${esc(initials(data.name))}</span>
      <div><p class="eyebrow">Assalamu'alaikum</p><h1>${esc(data.name)}</h1><p class="muted small">${data.position ? 'Posisi yang dilamar: ' + esc(data.position) + ' · ' : ''}Kerjakan ketiga tes secara berurutan.</p></div></div>
    <div class="lobby-list">
      ${data.modules.map((m, i) => {
        const info = moduleInfo(m.module);
        const badge = m.status === 'selesai' ? '<span class="badge green">✓ Selesai</span>'
          : m.status === 'berjalan' ? '<span class="badge yellow">● Sedang berjalan</span>'
          : i === nextIdx ? '<span class="badge blue">Siap dikerjakan</span>' : '<span class="badge gray">🔒 Terkunci</span>';
        const action = i === nextIdx
          ? `<button class="btn ${m.status === 'berjalan' ? 'btn-warn' : 'btn-primary'}" data-start="${m.module}">${m.status === 'berjalan' ? 'Lanjutkan' : 'Mulai'} →</button>` : '';
        return `<div class="card lobby-item ${m.status === 'selesai' ? 'done' : ''}">
          <span class="num">${m.status === 'selesai' ? '✓' : i + 1}</span>
          <div><h3>${esc(info.title)}</h3><p class="muted small">${info.count} ${info.unit} · ${info.minutes} menit</p><div style="margin-top:6px">${badge}</div></div>
          <div>${action}</div></div>`;
      }).join('')}
    </div>
    <p class="muted small" style="margin-top:16px">Waktu tiap tes mulai berjalan saat Anda menekan “Mulai Sekarang”, dan tetap berjalan walaupun halaman ditutup. Bila koneksi terputus, buka kembali halaman ini dengan token yang sama.</p>
  </div>`;
  $$('[data-start]').forEach(btn => btn.addEventListener('click', () => startModule(btn.dataset.start, data)));
}

async function startModule(moduleId, sessionData) {
  const info = moduleInfo(moduleId);
  const running = sessionData.modules.find(m => m.module === moduleId)?.status === 'berjalan';
  if (!running) {
    const ok = await dialog({
      title: info.title,
      body: `<p class="muted">${info.count} ${info.unit} · waktu ${info.minutes} menit</p><ul class="rules">${info.rules.map(r => `<li>${esc(r)}</li>`).join('')}
        <li>Jawaban tersimpan otomatis. Jika waktu habis, jawaban yang sudah diisi langsung dikirim.</li></ul>`,
      buttons: [{ label: 'Nanti dulu', value: false }, { label: 'Mulai Sekarang', value: true, cls: 'btn-teal' }]
    });
    if (!ok) return;
  }
  try {
    const res = await candidateApi.start(getToken(), moduleId);
    renderExam(moduleId, res, sessionData);
  } catch (error) {
    toast(error.message, 4000);
    renderLobby();
  }
}

/* ---------------- Layar tes ---------------- */
function storageKey(kind, moduleId) { return `cq-${kind}-${getToken()}-${moduleId}`; }

function renderExam(moduleId, res, sessionData) {
  leaveExam();
  setDark(false);
  const info = moduleInfo(moduleId);
  const qs = bank[moduleId];
  let local = {};
  try { local = JSON.parse(localStorage.getItem(storageKey('ans', moduleId))) ?? {}; } catch { local = {}; }
  let flags = [];
  try { flags = JSON.parse(localStorage.getItem(storageKey('flag', moduleId))) ?? []; } catch { flags = []; }
  const answers = { ...(res.answers ?? {}), ...local };
  const firstOpen = qs.findIndex((_, i) => !isAnswered(moduleId, answers[i + 1]));

  exam = {
    moduleId, info, qs, answers, flags: new Set(flags), idx: Math.max(0, firstOpen),
    offset: new Date(res.server_now).getTime() - Date.now(),
    deadline: new Date(res.deadline).getTime(),
    dirty: Object.keys(local).length > 0, saving: false, lastSaved: null, finishing: false
  };

  topbarSlot.innerHTML = `
    <div class="session-box">
      <div class="session-pill">Sesi ${modules.indexOf(info) + 1}: ${esc(info.title)} — Waktu: ${info.minutes} Menit</div>
      <div class="progress-line"><span id="prog-text"></span><span class="track"><i id="prog-bar"></i></span></div>
    </div>
    <div class="timer" id="timer">⏱ Sisa Waktu: <b id="time-left">--:--</b></div>
    <div class="user-pill"><span class="avatar">${esc(initials(sessionData.name))}</span><span><strong>${esc(sessionData.name)} · ${esc(formatToken(getToken()))}</strong><small>Ujian berlangsung</small></span></div>`;

  app.innerHTML = `<div class="page"><div class="exam">
    <section class="card q-card" aria-live="polite">
      <div class="card-h"><span class="q-no" id="q-no"></span><button class="btn btn-outline btn-sm" id="flag-top">⚑ Tandai Ragu-ragu</button></div>
      <div class="q-body" id="q-body"></div>
      <div class="q-foot">
        <button class="btn btn-outline" id="prev">← Sebelumnya</button>
        <span class="spacer"></span>
        <span class="save-state" id="save-state"></span>
        <button class="btn btn-warn" id="flag">⚠ Ragu-ragu</button>
        <button class="btn btn-primary" id="next">Selanjutnya →</button>
      </div>
    </section>
    <aside class="card nav-card">
      <div class="card-h"><h2>Navigasi ${info.short === 'DISC' ? 'Kotak' : 'Soal'} (${qs.length})</h2></div>
      <div class="legend"><span><i style="background:#1f9d55"></i>Terjawab</span><span><i style="background:#9aa7b8"></i>Belum</span><span><i style="background:#e3a008"></i>Ragu-ragu</span><span><i style="background:#2f7fe8"></i>Sedang dibuka</span></div>
      <div class="qgrid" id="qgrid">${qs.map((_, i) => `<button class="qbtn" data-i="${i}" aria-label="${info.short === 'DISC' ? 'Kotak' : 'Soal'} ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="nav-foot">
        <button class="btn btn-teal" id="finish">Selesaikan Tes</button>
        <p class="nav-sum" id="nav-sum"></p>
      </div>
    </aside>
  </div></div>`;
  document.getElementById('foot-note').textContent = 'Pilih 1 jawaban yang paling tepat. Jawaban tersimpan otomatis.';

  $('#prev').onclick = () => go(exam.idx - 1);
  $('#next').onclick = () => (exam.idx === qs.length - 1 ? finish(false) : go(exam.idx + 1));
  $('#flag').onclick = $('#flag-top').onclick = toggleFlag;
  $('#finish').onclick = () => finish(false);
  $('#qgrid').addEventListener('click', e => { const b = e.target.closest('.qbtn'); if (b) go(+b.dataset.i); });

  exam.onKey = e => {
    if (document.getElementById('modal-root').childElementCount || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && e.target.type !== 'radio') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(exam.idx + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(exam.idx - 1); }
    else if (moduleId !== 'disc' && /^[a-h]$/i.test(e.key)) {
      const q = qs[exam.idx];
      const v = e.key.toLowerCase();
      if (q.options.some(o => o.value === v)) { e.preventDefault(); choose(v); }
    }
  };
  exam.onUnload = e => { if (exam?.dirty) { save(); e.preventDefault(); e.returnValue = ''; } };
  addEventListener('keydown', exam.onKey);
  addEventListener('beforeunload', exam.onUnload);
  exam.tick = setInterval(tick, 500);
  exam.autosave = setInterval(() => { if (exam?.dirty) save(); }, 15000);
  tick();
  draw();
}

function isAnswered(moduleId, v) {
  if (moduleId === 'disc') return !!(v && v.m && v.l && v.m !== v.l);
  return !!v;
}

function go(i) {
  if (!exam || i < 0 || i >= exam.qs.length) return;
  exam.idx = i;
  draw();
  $('#q-body')?.scrollIntoView({ block: 'nearest' });
  if (innerWidth < 1000) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleFlag() {
  const n = exam.idx + 1;
  exam.flags.has(n) ? exam.flags.delete(n) : exam.flags.add(n);
  localStorage.setItem(storageKey('flag', exam.moduleId), JSON.stringify([...exam.flags]));
  draw();
}

function persistLocal() {
  localStorage.setItem(storageKey('ans', exam.moduleId), JSON.stringify(exam.answers));
}

let saveTimer;
function choose(value, part) {
  const n = exam.idx + 1;
  if (exam.moduleId === 'disc') {
    const cur = { ...(exam.answers[n] ?? {}) };
    cur[part] = value;
    const other = part === 'm' ? 'l' : 'm';
    if (cur[other] === value) delete cur[other];
    exam.answers[n] = cur;
  } else {
    exam.answers[n] = value;
  }
  exam.dirty = true;
  persistLocal();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 1200);
  draw();
}

async function save(final = false) {
  if (!exam || (exam.saving && !final)) return;
  const state = exam;
  state.saving = true;
  const snapshot = JSON.stringify(state.answers);
  setSaveState('Menyimpan…');
  try {
    const clean = {};
    for (const [k, v] of Object.entries(state.answers)) {
      if (state.moduleId === 'disc') { if (v && (v.m || v.l)) clean[k] = { ...(v.m ? { m: v.m } : {}), ...(v.l ? { l: v.l } : {}) }; }
      else if (v) clean[k] = v;
    }
    const res = await candidateApi.save(getToken(), state.moduleId, clean, final);
    if (JSON.stringify(state.answers) === snapshot) state.dirty = false;
    state.lastSaved = new Date();
    setSaveState('✓ Tersimpan ' + state.lastSaved.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    if (res.status === 'waktu_habis' || res.status === 'selesai') {
      if (!final) await closedByServer(res.status);
      return res;
    }
    return res;
  } catch (error) {
    setSaveState('⚠ Belum tersimpan — mencoba lagi…');
    if (final) throw error;
  } finally {
    state.saving = false;
  }
}

function setSaveState(text) { const el = $('#save-state'); if (el) el.textContent = text; }

async function closedByServer(status) {
  if (!exam || exam.finishing) return;
  exam.finishing = true;
  const moduleId = exam.moduleId;
  clearLocal(moduleId);
  leaveExam();
  await dialog({
    title: status === 'waktu_habis' ? 'Waktu habis' : 'Tes sudah selesai',
    body: '<p class="muted">Jawaban yang sudah tersimpan telah dikirim ke HRD.</p>',
    buttons: [{ label: 'Lanjut', value: true, cls: 'btn-primary' }]
  });
  renderLobby();
}

function clearLocal(moduleId) {
  localStorage.removeItem(storageKey('ans', moduleId));
  localStorage.removeItem(storageKey('flag', moduleId));
}

async function finish(timeUp) {
  if (!exam || exam.finishing) return;
  const total = exam.qs.length;
  const answered = exam.qs.filter((_, i) => isAnswered(exam.moduleId, exam.answers[i + 1])).length;
  if (!timeUp) {
    const unanswered = total - answered;
    const ok = await dialog({
      title: 'Selesaikan ' + exam.info.title + '?',
      body: `<p class="muted">Terjawab <b>${answered}</b> dari ${total}${exam.flags.size ? ` · ${exam.flags.size} ditandai ragu-ragu` : ''}.</p>
        ${unanswered ? `<p class="note warn" style="margin-top:12px">Masih ada ${unanswered} ${exam.moduleId === 'disc' ? 'kotak yang belum lengkap' : 'soal yang belum dijawab'}. Setelah dikirim, jawaban tidak bisa diubah.</p>` : '<p class="muted" style="margin-top:8px">Setelah dikirim, jawaban tidak bisa diubah.</p>'}`,
      buttons: [{ label: 'Periksa lagi', value: false }, { label: 'Kirim Jawaban', value: true, cls: 'btn-teal' }]
    });
    if (!ok || !exam) return;
  }
  exam.finishing = true;
  const btn = $('#finish');
  if (btn) { btn.disabled = true; btn.textContent = 'Mengirim…'; }
  const moduleId = exam.moduleId;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      exam.saving = false;
      await save(true);
      clearLocal(moduleId);
      leaveExam();
      if (timeUp) await dialog({ title: 'Waktu habis', body: '<p class="muted">Jawaban Anda sudah otomatis dikirim.</p>', buttons: [{ label: 'Lanjut', value: true, cls: 'btn-primary' }] });
      else toast('Jawaban terkirim. Jazakumullahu khairan!');
      renderLobby();
      return;
    } catch (error) {
      if (error instanceof ApiError && error.status && error.status < 500 && error.code !== 'offline') break;
      await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
  if (exam) {
    exam.finishing = false;
    if (btn) { btn.disabled = false; btn.textContent = 'Selesaikan Tes'; }
    toast('Gagal mengirim. Periksa koneksi lalu tekan “Selesaikan Tes” lagi. Jawaban Anda aman tersimpan di perangkat ini.', 6000);
  }
}

function tick() {
  if (!exam) return;
  const left = exam.deadline - (Date.now() + exam.offset);
  const el = $('#time-left');
  const sec = Math.max(0, Math.ceil(left / 1000));
  if (el) el.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  $('#timer')?.classList.toggle('low', sec <= 120);
  if (left <= 0 && !exam.finishing) finish(true);
}

function draw() {
  if (!exam) return;
  const { qs, idx, moduleId, answers, flags, info } = exam;
  const q = qs[idx];
  const n = idx + 1;
  const label = moduleId === 'disc' ? 'KOTAK' : 'SOAL';
  $('#q-no').textContent = `${label} NO. ${n}`;
  const flagged = flags.has(n);
  $('#flag').classList.toggle('on', flagged);
  $('#flag').textContent = flagged ? '⚠ Batal Ragu-ragu' : '⚠ Ragu-ragu';
  $('#flag-top').textContent = flagged ? '⚑ Hapus Tanda' : '⚑ Tandai Ragu-ragu';
  $('#prev').disabled = idx === 0;
  $('#next').textContent = idx === qs.length - 1 ? 'Selesai ✓' : 'Selanjutnya →';

  const body = $('#q-body');
  if (moduleId === 'disc') {
    const v = answers[n] ?? {};
    body.innerHTML = `<p class="q-prompt">Pilih 1 pernyataan yang <b>paling mirip</b> dan 1 yang <b>paling tidak mirip</b> dengan diri Anda.</p>
      <div class="disc-help"><span><span class="badge" style="background:#14b39c;color:#fff">M</span> Paling Mirip</span><span><span class="badge" style="background:#e8664f;color:#fff">T</span> Paling Tidak Mirip</span></div>
      <table class="disc-table"><thead><tr><th class="c">Mirip</th><th class="c">Tidak Mirip</th><th></th><th class="st">Pernyataan</th></tr></thead><tbody>
      ${q.map((text, i) => {
        const L = 'ABCD'[i];
        return `<tr class="${v.m === L ? 'most' : v.l === L ? 'least' : ''}">
          <td class="c"><label class="rb m ${v.m === L ? 'on' : ''}" title="Paling mirip"><input type="radio" name="m" value="${L}" ${v.m === L ? 'checked' : ''} aria-label="${L} paling mirip">M</label></td>
          <td class="c"><label class="rb l ${v.l === L ? 'on' : ''}" title="Paling tidak mirip"><input type="radio" name="l" value="${L}" ${v.l === L ? 'checked' : ''} aria-label="${L} paling tidak mirip">T</label></td>
          <td class="letter">${L}</td><td>${esc(text)}</td></tr>`;
      }).join('')}</tbody></table>`;
    body.querySelectorAll('input[type=radio]').forEach(r => r.addEventListener('change', () => choose(r.value, r.name)));
  } else {
    const v = answers[n];
    const visual = !!q.image || q.big;
    body.innerHTML = `<p class="q-prompt">${esc(q.prompt)}</p>
      ${q.image ? `<div class="q-fig"><img src="${esc(q.image)}" alt="Gambar soal nomor ${n}"></div><p class="muted small zoom-hint" style="display:none;margin-top:6px">↔ Geser gambar ke samping untuk melihat semua pilihan.</p>` : ''}
      <div class="opts ${visual ? 'grid5' : ''}" role="radiogroup" aria-label="Pilihan jawaban">
        ${q.options.map(o => `<label class="opt ${v === o.value ? 'on' : ''}">
          <input type="radio" name="opt" value="${o.value}" ${v === o.value ? 'checked' : ''}>
          <span class="dot"></span>${visual ? `<span ${q.big ? 'style="font-size:1.6rem;font-weight:800"' : ''}>${esc(o.text)}</span>` : `<span class="key">${o.value}.</span><span>${esc(o.text)}</span>`}
        </label>`).join('')}
      </div>`;
    body.querySelectorAll('input[type=radio]').forEach(r => r.addEventListener('change', () => choose(r.value)));
  }

  let answered = 0;
  $$('#qgrid .qbtn').forEach((b, i) => {
    const a = isAnswered(moduleId, answers[i + 1]);
    if (a) answered++;
    b.className = 'qbtn' + (i === idx ? ' cur' : flags.has(i + 1) ? ' flag' : a ? ' ans' : '');
    b.setAttribute('aria-current', i === idx ? 'true' : 'false');
  });
  const total = qs.length;
  $('#nav-sum').textContent = `Ringkasan: ${answered} terjawab · ${flags.size} ragu-ragu · ${total - answered} belum`;
  $('#prog-text').textContent = `Kemajuan: ${answered} dari ${total} (${Math.round(answered / total * 100)}%)`;
  $('#prog-bar').style.width = `${answered / total * 100}%`;
}
