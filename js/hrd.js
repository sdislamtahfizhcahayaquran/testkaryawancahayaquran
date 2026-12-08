import { hrd, HRD_ID } from './api.js?v=20261208h';
import { modules, aptitude, workingStyle, disc } from '../soal/questions.js?v=20261208h';
import { scoreAll, VAK_LABEL, VAK_DESC, DISC_LABEL, DISC_DESC, DISC_COLOR, DEFAULT_IQ_CATEGORIES } from './scoring.js?v=20261208h';
import { buildKeyWorkbook, parseKeyWorkbook } from './keys.js?v=20261208h';
import { app, topbarSlot, esc, toast, dialog, confirmDialog, fmtDate, fmtDuration, formatToken, setDark, initials, $, $$ } from './ui.js?v=20261208h';

const DECISIONS = { '': 'Belum diputuskan', lolos: 'Lolos', dipertimbangkan: 'Dipertimbangkan', tidak_lolos: 'Tidak lolos' };
const DECISION_BADGE = { '': 'gray', lolos: 'green', dipertimbangkan: 'yellow', tidak_lolos: 'red' };
const MOD_SHORT = { aptitude: 'IQ', working_style: 'VAK', disc: 'DISC' };
let data = { candidates: [], attempts: [], keys: {}, keyMeta: {} };
let listState = { q: '', status: '' };

/* ---------------- data ---------------- */
async function loadAll() {
  const [candidates, attempts, keyRows] = await Promise.all([
    hrd.fetch('/rest/v1/recruitment_candidates?select=*&order=created_at.desc'),
    hrd.fetch('/rest/v1/recruitment_attempts?select=*'),
    hrd.fetch('/rest/v1/recruitment_answer_keys?select=*')
  ]);
  const keys = {}, keyMeta = {};
  for (const r of keyRows) { keys[r.module] = r.key; keyMeta[r.module] = r.updated_at; }
  data = { candidates, attempts, keys, keyMeta };
  return data;
}

function attemptsOf(id) { return data.attempts.filter(a => a.candidate_id === id); }

function moduleState(a) {
  if (!a) return 'belum';
  if (a.submitted_at) return 'selesai';
  if (Date.now() > new Date(a.deadline).getTime() + 60_000) return 'selesai';
  return 'berjalan';
}

function summarize(c) {
  const atts = attemptsOf(c.id);
  const states = Object.fromEntries(modules.map(m => [m.id, moduleState(atts.find(a => a.module === m.id))]));
  const done = Object.values(states).filter(s => s === 'selesai').length;
  const running = Object.values(states).includes('berjalan');
  const status = done === 3 ? 'selesai' : running ? 'berjalan' : done > 0 || c.first_login_at ? 'sebagian' : 'belum';
  return { c, atts, states, done, status, score: scoreAll(atts, data.keys) };
}

const STATUS_BADGE = {
  selesai: '<span class="badge green">✓ Selesai</span>',
  berjalan: '<span class="badge blue">● Sedang tes</span>',
  sebagian: '<span class="badge yellow">Belum lengkap</span>',
  belum: '<span class="badge gray">Belum mulai</span>'
};

function newToken() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map(b => alphabet[b % alphabet.length]).join('');
}

const siteUrl = () => location.origin + location.pathname;
function invitation(c) {
  return `Assalamu'alaikum warahmatullahi wabarakatuh, ${c.full_name}.\n\nSilakan mengerjakan tes rekrutmen Yayasan Islam Cahaya Qur'an secara online:\n${siteUrl()}\n\nToken Anda: ${formatToken(c.token)}\n\nTes terdiri dari 3 bagian (total ± 60 menit): Aptitude [IQ] 30 menit, Working Style [VAK] 15 menit, dan DISC 15 menit. Siapkan tempat yang tenang dan koneksi internet yang stabil. Token hanya untuk Anda, mohon tidak dibagikan.\n\nJazakumullahu khairan.\nHRD Yayasan Islam Cahaya Qur'an`;
}

async function copy(text, msg = 'Disalin ke clipboard') {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { await dialog({ title: 'Salin manual', body: `<textarea class="field" style="width:100%;min-height:200px">${esc(text)}</textarea>` }); }
}

function hrdTopbar(active) {
  setDark(false);
  topbarSlot.innerHTML = `
    <nav class="nav-links"><a href="#hrd" class="${active === 'list' ? 'on' : ''}">Pelamar</a><a href="#hrd/kunci" class="${active === 'keys' ? 'on' : ''}">Kunci Jawaban</a></nav>
    <div class="user-pill"><span class="avatar">HR</span><span><strong>HRD · ${HRD_ID}</strong><small>Dasbor seleksi</small></span></div>
    <button class="btn-ghost-dark" id="hrd-out">Keluar</button>`;
  $('#hrd-out').onclick = () => { hrd.signOut(); location.hash = '#hrd'; renderHrd('#hrd'); };
  document.getElementById('foot-note').textContent = 'Data pelamar dan kunci jawaban hanya dapat diakses akun HRD.';
}

/* ---------------- router ---------------- */
export async function renderHrd(hash) {
  if (!hrd.signedIn) return renderLogin();
  const [, sub, id] = hash.split('/');
  hrdTopbar(sub === 'kunci' ? 'keys' : 'list');
  app.innerHTML = '<div class="page"><p class="muted">Memuat data…</p></div>';
  try { await loadAll(); } catch (error) {
    if (error.status === 401) return renderLogin(error.message);
    app.innerHTML = `<div class="page"><div class="card card-b"><p>${esc(error.message)}</p><button class="btn btn-outline" style="margin-top:12px" onclick="location.reload()">Coba lagi</button></div></div>`;
    return;
  }
  if (sub === 'kunci') return renderKeys();
  if (sub === 'p' && id) return renderDetail(id);
  return renderList();
}

function renderLogin(message = '') {
  setDark(false);
  topbarSlot.innerHTML = '<a class="btn-ghost-dark" href="#">Halaman pelamar</a>';
  app.innerHTML = `<div class="page"><form class="card login-card" id="login">
    <div class="card-h"><h2>Masuk HRD</h2><span class="badge purple">Khusus HRD</span></div>
    <div class="card-b">
      <label class="field">ID HRD<input name="id" required autocomplete="username" autocapitalize="none" spellcheck="false"></label>
      <label class="field">Kata sandi<input name="pw" type="password" required autocomplete="current-password"></label>
      <button class="btn btn-primary">Masuk</button>
      <p class="status-msg err" role="alert">${esc(message)}</p>
    </div></form></div>`;
  const form = $('#login');
  form.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(form);
    const btn = form.querySelector('button');
    const msg = form.querySelector('.status-msg');
    btn.disabled = true; msg.textContent = '';
    try { await hrd.signIn(fd.get('id'), fd.get('pw')); renderHrd(location.hash || '#hrd'); }
    catch (error) { msg.textContent = error.message; }
    finally { btn.disabled = false; }
  };
  form.querySelector('input').focus();
}

/* ---------------- daftar pelamar ---------------- */
function keyCoverage() {
  return {
    aptitude: Object.keys(data.keys.aptitude ?? {}).length,
    working_style: Object.keys(data.keys.working_style ?? {}).length,
    disc: Object.values(data.keys.disc ?? {}).filter(b => Object.keys(b).length === 4).length
  };
}

function renderList() {
  const rows = data.candidates.map(summarize);
  const count = s => rows.filter(r => r.status === s).length;
  const cov = keyCoverage();
  const keyWarn = cov.aptitude < 60 || cov.working_style < 30 || cov.disc < 24;
  app.innerHTML = `<div class="page">
    <div class="hrd-top"><div><p class="eyebrow">Dasbor HRD</p><h1>Seleksi Calon Karyawan</h1></div>
      <div class="toolbar"><button class="btn btn-outline" id="refresh">↻ Muat ulang</button><button class="btn btn-outline" id="export" ${rows.length ? '' : 'disabled'}>⬇ Excel (rekap + jawaban)</button><button class="btn btn-teal" id="add">+ Tambah Pelamar</button></div></div>
    ${keyWarn ? `<p class="note warn" style="margin-bottom:16px">Kunci jawaban belum lengkap (IQ ${cov.aptitude}/60 · VAK ${cov.working_style}/30 · DISC ${cov.disc}/24). Skor akan muncul setelah kunci diunggah di menu <a href="#hrd/kunci">Kunci Jawaban</a>.</p>` : ''}
    <div class="stats">
      <div class="card stat"><b>${rows.length}</b><span>Total pelamar</span></div>
      <div class="card stat"><b>${count('selesai')}</b><span>Selesai semua tes</span></div>
      <div class="card stat"><b>${count('berjalan') + count('sebagian')}</b><span>Sedang / belum lengkap</span></div>
      <div class="card stat"><b>${count('belum')}</b><span>Belum mulai</span></div>
    </div>
    <section class="card">
      <div class="card-h"><h2>Daftar Pelamar</h2>
        <div class="toolbar"><input type="search" id="q" placeholder="Cari nama, posisi, token…" value="${esc(listState.q)}">
          <select id="st"><option value="">Semua status</option>${Object.entries({ selesai: 'Selesai', berjalan: 'Sedang tes', sebagian: 'Belum lengkap', belum: 'Belum mulai' }).map(([v, l]) => `<option value="${v}" ${listState.status === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pelamar</th><th>Token</th><th>Status</th><th>IQ</th><th>Gaya kerja (VAK)</th><th>DISC</th><th>Keputusan</th><th></th></tr></thead><tbody id="rows"></tbody></table>
      <div class="empty" id="empty" hidden></div></div>
    </section></div>`;

  const draw = () => {
    const q = listState.q.trim().toLowerCase();
    const list = rows.filter(r => (!listState.status || r.status === listState.status)
      && (!q || [r.c.full_name, r.c.position, r.c.token, formatToken(r.c.token), r.c.contact].some(v => String(v).toLowerCase().includes(q))));
    $('#rows').innerHTML = list.map(r => {
      const s = r.score;
      const iq = s.aptitude ? (s.aptitude.keyed ? `<b>${s.aptitude.right}</b>/60<div class="muted small">${esc(s.aptitude.category)}</div>` : '<span class="muted small">Belum ada kunci</span>') : '—';
      const vak = s.working_style ? (s.working_style.dominant.length ? `<b>${esc(s.working_style.dominantLabel)}</b><div class="muted small">V${s.working_style.counts.V} · A${s.working_style.counts.A} · K${s.working_style.counts.K}</div>` : '<span class="muted small">Belum ada kunci</span>') : '—';
      const dc = s.disc ? (s.disc.keyed ? `<b>${esc(s.disc.dominant.map(d => DISC_LABEL[d]).join(' & '))}</b><div class="muted small">Profil ${esc(s.disc.profile)}</div>` : '<span class="muted small">Belum ada kunci</span>') : '—';
      const prog = modules.map(m => `<span class="badge ${r.states[m.id] === 'selesai' ? 'green' : r.states[m.id] === 'berjalan' ? 'blue' : 'gray'}" title="${m.title}">${MOD_SHORT[m.id]}</span>`).join(' ');
      return `<tr>
        <td><div class="name">${esc(r.c.full_name)}</div><div class="muted small">${esc(r.c.position || '—')}</div></td>
        <td><span class="token">${esc(formatToken(r.c.token))}</span> <button class="btn-link small" data-copy="${r.c.id}" title="Salin undangan">Salin</button></td>
        <td>${STATUS_BADGE[r.status]}<div style="margin-top:5px">${prog}</div></td>
        <td>${iq}</td><td>${vak}</td><td>${dc}</td>
        <td><span class="badge ${DECISION_BADGE[r.c.hrd_decision]}">${DECISIONS[r.c.hrd_decision]}</span></td>
        <td><a class="btn btn-outline btn-sm" href="#hrd/p/${r.c.id}">Detail ›</a></td></tr>`;
    }).join('');
    const empty = $('#empty');
    empty.hidden = list.length > 0;
    empty.innerHTML = rows.length ? 'Tidak ada pelamar yang cocok dengan pencarian.' : '<b>Belum ada pelamar.</b><br>Klik “+ Tambah Pelamar” untuk membuat token tes pertama.';
    $$('[data-copy]').forEach(b => b.onclick = () => copy(invitation(data.candidates.find(c => c.id === b.dataset.copy)), 'Pesan undangan + token disalin'));
  };
  $('#q').oninput = e => { listState.q = e.target.value; draw(); };
  $('#st').onchange = e => { listState.status = e.target.value; draw(); };
  $('#refresh').onclick = () => renderHrd('#hrd');
  $('#export').onclick = () => exportExcel(rows);
  $('#add').onclick = addCandidate;
  draw();
}

async function addCandidate() {
  const created = await dialog({
    title: 'Tambah Pelamar',
    body: `<form id="add-form" class="form-grid" style="grid-template-columns:1fr" onsubmit="return false">
      <label class="field">Nama lengkap *<input name="full_name" required maxlength="120" autocomplete="off"></label>
      <label class="field">Posisi yang dilamar<input name="position" maxlength="120" placeholder="cth. Guru Kelas, Staf TU" autocomplete="off"></label>
      <label class="field">Kontak (No. WA / email)<input name="contact" maxlength="120" autocomplete="off"></label>
      <p class="status-msg err" id="add-err"></p></form>`,
    buttons: [{ label: 'Batal', value: null }, {
      label: 'Buat Token', cls: 'btn-teal', action: async modal => {
        const form = modal.querySelector('#add-form');
        const fd = Object.fromEntries(new FormData(form));
        const err = modal.querySelector('#add-err');
        if (!fd.full_name.trim()) { err.textContent = 'Nama wajib diisi.'; form.full_name.focus(); return false; }
        for (let i = 0; i < 3; i++) {
          try {
            const [row] = await hrd.fetch('/rest/v1/recruitment_candidates', {
              method: 'POST', headers: { Prefer: 'return=representation' },
              body: JSON.stringify({ token: newToken(), full_name: fd.full_name.trim(), position: fd.position.trim(), contact: fd.contact.trim() })
            });
            return row;
          } catch (error) {
            if (error.status === 409 && i < 2) continue;
            err.textContent = error.message; return false;
          }
        }
      }
    }],
    onOpen: m => setTimeout(() => m.querySelector('input').focus())
  });
  if (!created) return;
  data.candidates.unshift(created);
  await showToken(created);
  renderHrd('#hrd');
}

async function showToken(c) {
  const choice = await dialog({
    title: 'Token tes untuk ' + c.full_name,
    body: `<p class="muted">Berikan token ini kepada pelamar. Token hanya bisa dipakai oleh pelamar ini.</p>
      <p style="text-align:center;margin:18px 0"><span class="token" style="font-size:1.8rem;padding:8px 16px">${esc(formatToken(c.token))}</span></p>
      <label class="field">Pesan undangan (siap kirim via WhatsApp/email)<textarea readonly style="min-height:190px">${esc(invitation(c))}</textarea></label>`,
    buttons: [{ label: 'Tutup', value: null }, { label: 'Salin token', value: 'token' }, { label: 'Salin pesan undangan', value: 'msg', cls: 'btn-primary' }]
  });
  if (choice === 'token') await copy(formatToken(c.token), 'Token disalin');
  if (choice === 'msg') await copy(invitation(c), 'Pesan undangan disalin');
}

/* ---------------- detail pelamar ---------------- */
function renderDetail(id) {
  const c = data.candidates.find(x => x.id === id);
  if (!c) { app.innerHTML = '<div class="page"><div class="card card-b">Pelamar tidak ditemukan. <a href="#hrd">Kembali</a></div></div>'; return; }
  const r = summarize(c);
  const s = r.score;
  const att = m => r.atts.find(a => a.module === m);

  const timeRow = m => {
    const a = att(m.id);
    const st = r.states[m.id];
    const end = a?.submitted_at ?? (st === 'selesai' ? a?.deadline : null);
    const auto = a?.auto_submitted || (a && !a.submitted_at && st === 'selesai');
    return `<tr><td><b>${m.title}</b></td><td>${st === 'selesai' ? `<span class="badge green">Selesai</span>${auto ? ' <span class="badge yellow">waktu habis</span>' : ''}` : st === 'berjalan' ? '<span class="badge blue">Sedang dikerjakan</span>' : '<span class="badge gray">Belum</span>'}</td>
      <td>${fmtDate(a?.started_at)}</td><td>${end ? fmtDuration(new Date(end) - new Date(a.started_at)) + ` <span class="muted small">/ ${m.minutes} mnt</span>` : '—'}</td>
      <td class="no-print">${a ? `<button class="btn btn-danger btn-sm" data-reset="${m.id}">Ulangi</button>` : ''}</td></tr>`;
  };

  app.innerHTML = `<div class="page">
    <div class="hrd-top">
      <div><p class="eyebrow"><a href="#hrd" class="no-print" style="color:inherit;text-decoration:none">← Daftar pelamar</a></p>
        <div style="display:flex;align-items:center;gap:14px"><span class="avatar">${esc(initials(c.full_name))}</span><div><h1>${esc(c.full_name)}</h1><p class="muted">${esc(c.position || 'Posisi belum diisi')} · Token <span class="token">${esc(formatToken(c.token))}</span> · ${STATUS_BADGE[r.status]}</p></div></div></div>
      <div class="toolbar no-print"><button class="btn btn-primary" id="sheet" ${r.atts.length ? '' : 'disabled'}>⬇ Lembar jawaban (Excel)</button><button class="btn btn-outline" id="inv">Salin undangan</button><button class="btn btn-outline" onclick="print()">🖨 Cetak laporan</button><button class="btn btn-danger" id="del">Hapus</button></div>
    </div>
    <div class="detail-grid">
      <section class="card full">
        <div class="card-h"><h2>Ringkasan Hasil</h2><span class="muted small">Terdaftar ${fmtDate(c.created_at)}${c.finished_at ? ' · Selesai ' + fmtDate(c.finished_at) : ''}</span></div>
        <div class="card-b"><div class="stats" style="margin:0">
          <div class="card stat"><span>Aptitude [IQ]</span><b>${s.aptitude?.keyed ? s.aptitude.right + '<small style="font-size:.9rem;color:var(--muted)">/60</small>' : '—'}</b><span>${esc(s.aptitude?.category || (s.aptitude ? 'Kunci belum diunggah' : 'Belum dikerjakan'))}</span></div>
          <div class="card stat"><span>Gaya kerja [VAK]</span><b style="font-size:1.2rem">${esc(s.working_style?.dominantLabel || '—')}</b><span>${s.working_style ? `V ${s.working_style.counts.V} · A ${s.working_style.counts.A} · K ${s.working_style.counts.K}` : 'Belum dikerjakan'}</span></div>
          <div class="card stat"><span>Karakter [DISC]</span><b style="font-size:1.2rem">${esc(s.disc?.dominant.map(d => DISC_LABEL[d]).join(' & ') || '—')}</b><span>${s.disc?.keyed ? 'Profil ' + esc(s.disc.profile) : s.disc ? 'Kunci belum diunggah' : 'Belum dikerjakan'}</span></div>
          <div class="card stat"><span>Keputusan HRD</span><b style="font-size:1.2rem">${DECISIONS[c.hrd_decision]}</b><span>${c.notes ? esc(c.notes.slice(0, 60)) + (c.notes.length > 60 ? '…' : '') : 'Belum ada catatan'}</span></div>
        </div></div>
      </section>

      <section class="card">
        <div class="card-h"><h2>Data & Keputusan</h2></div>
        <form class="card-b" id="edit" style="display:grid;gap:12px">
          <label class="field">Nama lengkap<input name="full_name" value="${esc(c.full_name)}" required maxlength="120"></label>
          <div class="form-grid"><label class="field">Posisi<input name="position" value="${esc(c.position)}" maxlength="120"></label>
          <label class="field">Kontak<input name="contact" value="${esc(c.contact)}" maxlength="120"></label></div>
          <label class="field">Keputusan<select name="hrd_decision">${Object.entries(DECISIONS).map(([v, l]) => `<option value="${v}" ${c.hrd_decision === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label class="field">Catatan HRD (wawancara, pertimbangan, dll.)<textarea name="notes" maxlength="2000">${esc(c.notes)}</textarea></label>
          <div class="no-print"><button class="btn btn-primary">Simpan</button> <span class="status-msg" id="edit-msg"></span></div>
        </form>
      </section>

      <section class="card">
        <div class="card-h"><h2>Waktu Pengerjaan</h2></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tes</th><th>Status</th><th>Mulai</th><th>Durasi</th><th class="no-print"></th></tr></thead><tbody>${modules.map(timeRow).join('')}</tbody></table></div>
        <p class="muted small" style="padding:12px 16px">“Ulangi” menghapus jawaban tes tersebut sehingga pelamar bisa mengerjakan ulang dengan token yang sama (misalnya bila ada gangguan teknis).</p>
      </section>

      ${iqSection(s.aptitude)}
      ${vakSection(s.working_style)}
      ${discSection(s.disc, att('disc'))}
    </div></div>`;

  $('#inv').onclick = () => showToken(c);
  $('#sheet').onclick = () => downloadAnswerSheet(r);
  $('#del').onclick = async () => {
    if (!(await confirmDialog('Hapus pelamar ini?', `Data, token, dan semua jawaban <b>${esc(c.full_name)}</b> akan dihapus permanen dan tidak bisa dikembalikan.`, 'Hapus permanen', 'btn-danger'))) return;
    try { await hrd.fetch('/rest/v1/recruitment_candidates?id=eq.' + c.id, { method: 'DELETE' }); toast('Pelamar dihapus'); location.hash = '#hrd'; }
    catch (error) { toast(error.message); }
  };
  $$('[data-reset]').forEach(b => b.onclick = async () => {
    const m = modules.find(x => x.id === b.dataset.reset);
    if (!(await confirmDialog(`Ulangi ${m.title}?`, `Jawaban ${esc(c.full_name)} untuk tes ini akan dihapus permanen, dan tes tersebut bisa dikerjakan ulang dari awal. Tes sesudahnya yang sudah dikerjakan tidak ikut terhapus.`, 'Hapus & izinkan ulang', 'btn-danger'))) return;
    try {
      await hrd.fetch(`/rest/v1/recruitment_attempts?candidate_id=eq.${c.id}&module=eq.${m.id}`, { method: 'DELETE' });
      await hrd.fetch(`/rest/v1/recruitment_candidates?id=eq.${c.id}`, { method: 'PATCH', body: JSON.stringify({ finished_at: null }) });
      toast('Tes dibuka ulang'); renderHrd(location.hash);
    } catch (error) { toast(error.message); }
  });
  const form = $('#edit');
  form.onsubmit = async e => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(form));
    const msg = $('#edit-msg');
    if (!fd.full_name.trim()) { msg.className = 'status-msg err'; msg.textContent = 'Nama wajib diisi.'; return; }
    try {
      await hrd.fetch('/rest/v1/recruitment_candidates?id=eq.' + c.id, { method: 'PATCH', body: JSON.stringify({ ...fd, full_name: fd.full_name.trim() }) });
      Object.assign(c, fd);
      toast('Tersimpan');
      renderDetail(id);
    } catch (error) { msg.className = 'status-msg err'; msg.textContent = error.message; }
  };
}

function iqSection(s) {
  if (!s) return '<section class="card"><div class="card-h"><h2>Aptitude Test [IQ]</h2></div><p class="empty">Belum dikerjakan.</p></section>';
  const cats = data.keys.iq_categories?.length ? data.keys.iq_categories : DEFAULT_IQ_CATEGORIES;
  return `<section class="card"><div class="card-h"><h2>Aptitude Test [IQ]</h2><span class="badge purple">${esc(s.category || 'Kunci belum ada')}</span></div>
    <div class="card-b">
      ${s.keyed ? `<div class="score-big"><b>${s.right}</b><span class="muted">benar dari ${s.keyed} soal berkunci (${s.percent}%)</span></div>
      <div class="meter"><i style="width:${s.right / 60 * 100}%"></i></div>
      <p class="small muted">Benar ${s.right} · Salah ${s.wrong} · Kosong ${s.blank}${s.keyed < 60 ? ` · <b>${60 - s.keyed} soal belum punya kunci</b>` : ''}</p>
      <p class="small muted" style="margin-top:4px">Kategori: ${cats.map(c => `${c.min}–${c.max} ${esc(c.label)}`).join(' · ')}</p>`
      : `<p class="note warn">Kunci IQ belum diunggah. Pelamar menjawab ${s.answered} dari 60 soal.</p>`}
      <div class="ans-grid">${s.items.map(i => `<div class="${i.status}" title="Soal ${i.n}"><b>${i.n}</b>${i.given || '–'}${i.status === 'no' ? ` <small>(${i.correct})</small>` : ''}</div>`).join('')}</div>
      <p class="small muted" style="margin-top:8px">Hijau = benar · Merah = salah (kunci dalam kurung) · Abu-abu = kosong</p>
    </div></section>`;
}

function vakSection(s) {
  if (!s) return '<section class="card"><div class="card-h"><h2>Working Style [VAK]</h2></div><p class="empty">Belum dikerjakan.</p></section>';
  const colors = { V: '#2f7fe8', A: '#14b39c', K: '#8b5cf6' };
  return `<section class="card"><div class="card-h"><h2>Working Style [VAK]</h2>${s.dominantLabel ? `<span class="badge blue">${esc(s.dominantLabel)}</span>` : ''}</div>
    <div class="card-b">
      ${s.keyed ? '' : '<p class="note warn">Kunci VAK belum diunggah.</p>'}
      <div class="hbars">${['V', 'A', 'K'].map(d => `<div class="hbar"><span>${VAK_LABEL[d]}</span><span class="tr"><i style="width:${s.counts[d] / 30 * 100}%;background:${colors[d]}"></i></span><b>${s.counts[d]}</b></div>`).join('')}</div>
      <p class="small muted" style="margin-top:8px">Dijawab ${s.answered} dari 30 pertanyaan.</p>
      ${s.dominant.map(d => `<p class="note" style="margin-top:12px"><b>${VAK_LABEL[d]}:</b> ${VAK_DESC[d]}</p>`).join('')}
    </div></section>`;
}

function discChart(title, values, min, max) {
  const W = 220, H = 170, top = 14, bottom = 26, left = 26;
  const plotH = H - top - bottom;
  const y = v => top + (max - v) / (max - min) * plotH;
  const bw = (W - left - 10) / 4;
  const ticks = min < 0 ? [max, max / 2, 0, min / 2, min] : [max, max / 2, 0];
  return `<div class="dgraph"><h4>${title}</h4><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}">
    ${ticks.map(t => `<line x1="${left}" x2="${W - 4}" y1="${y(t)}" y2="${y(t)}" stroke="${t === 0 ? '#9aa7b8' : '#e6ebf1'}"/><text x="${left - 5}" y="${y(t) + 3}" font-size="9" text-anchor="end" fill="#7b8899">${t}</text>`).join('')}
    ${[...'DISC'].map((d, i) => {
      const v = values[d];
      const x = left + 6 + i * bw;
      const y0 = y(0), y1 = y(v);
      return `<rect x="${x}" y="${Math.min(y0, y1)}" width="${bw - 12}" height="${Math.max(1.5, Math.abs(y1 - y0))}" rx="3" fill="${DISC_COLOR[d]}"/>
        <text x="${x + (bw - 12) / 2}" y="${v >= 0 ? Math.min(y0, y1) - 3 : Math.max(y0, y1) + 10}" font-size="10" font-weight="700" text-anchor="middle" fill="#142033">${v}</text>
        <text x="${x + (bw - 12) / 2}" y="${H - 8}" font-size="11" font-weight="700" text-anchor="middle" fill="#3c4d63">${d}</text>`;
    }).join('')}
  </svg></div>`;
}

function discSection(s, attempt) {
  if (!s) return '<section class="card full"><div class="card-h"><h2>Attitude Test [DISC]</h2></div><p class="empty">Belum dikerjakan.</p></section>';
  const ans = attempt?.answers ?? {};
  if (!s.keyed) return `<section class="card full"><div class="card-h"><h2>Attitude Test [DISC]</h2></div><div class="card-b">
    <p class="note warn">Kunci DISC belum diunggah. Pelamar melengkapi ${s.complete} dari 24 kotak.</p>
    <p class="small muted" style="margin-top:10px">Jawaban (Mirip/Tidak Mirip): ${disc.map((_, i) => `${i + 1}: ${ans[i + 1]?.m ?? '–'}/${ans[i + 1]?.l ?? '–'}`).join(' · ')}</p></div></section>`;
  return `<section class="card full"><div class="card-h"><h2>Attitude Test [DISC]</h2><span class="badge purple">Profil ${esc(s.profile)}</span></div>
    <div class="card-b">
      <div class="disc-graphs">
        ${discChart('Grafik 1 · Mirip (Most) — topeng/publik', s.most, 0, 24)}
        ${discChart('Grafik 2 · Tidak Mirip (Least) — saat tertekan', s.least, 0, 24)}
        ${discChart('Grafik 3 · Selisih (Change) — diri sebenarnya', s.change, -24, 24)}
      </div>
      <table class="disc-tbl"><thead><tr><th></th>${[...'DISC'].map(d => `<th style="color:${DISC_COLOR[d]}">${d} · ${DISC_LABEL[d]}</th>`).join('')}<th>*</th><th>Total</th></tr></thead><tbody>
        <tr><th>Mirip (M)</th>${[...'DISC'].map(d => `<td>${s.most[d]}</td>`).join('')}<td>${s.most['*']}</td><td>${Object.values(s.most).reduce((a, b) => a + b, 0)}</td></tr>
        <tr><th>Tidak Mirip (L)</th>${[...'DISC'].map(d => `<td>${s.least[d]}</td>`).join('')}<td>${s.least['*']}</td><td>${Object.values(s.least).reduce((a, b) => a + b, 0)}</td></tr>
        <tr><th>Selisih (M−L)</th>${[...'DISC'].map(d => `<td><b>${s.change[d] > 0 ? '+' : ''}${s.change[d]}</b></td>`).join('')}<td></td><td></td></tr>
      </tbody></table>
      ${s.complete < 24 ? `<p class="note warn" style="margin-top:12px">Hanya ${s.complete} dari 24 kotak yang dijawab lengkap.</p>` : ''}
      ${s.keyed < 24 ? `<p class="note warn" style="margin-top:12px">Kunci DISC baru mencakup ${s.keyed} dari 24 kotak.</p>` : ''}
      <div class="detail-grid" style="margin-top:14px">${s.dominant.map(d => `<p class="note"><b style="color:${DISC_COLOR[d]}">${DISC_LABEL[d]} (${d}) dominan:</b> ${DISC_DESC[d]}</p>`).join('')}
        <p class="note"><b>Cara membaca:</b> Grafik 1 menggambarkan perilaku yang ditampilkan di lingkungan kerja, Grafik 2 kecenderungan saat di bawah tekanan, dan Grafik 3 gambaran diri yang paling mendasar. Dimensi bernilai positif pada Grafik 3 membentuk profil.</p></div>
      <p class="small muted" style="margin-top:12px">Jawaban per kotak (Mirip/Tidak Mirip): ${disc.map((_, i) => `${i + 1}: ${ans[i + 1]?.m ?? '–'}/${ans[i + 1]?.l ?? '–'}`).join(' · ')}</p>
    </div></section>`;
}

/* ---------------- kunci jawaban ---------------- */
function renderKeys() {
  const cov = keyCoverage();
  const cats = data.keys.iq_categories ?? [];
  const card = (label, n, total, meta) => `<div class="card"><span class="muted small">${label}</span><b>${n}/${total}</b>
    <span class="badge ${n >= total ? 'green' : n ? 'yellow' : 'red'}">${n >= total ? 'Lengkap' : n ? 'Belum lengkap' : 'Belum diisi'}</span>
    <p class="muted small" style="margin-top:8px">${meta ? 'Diperbarui ' + fmtDate(meta) : 'Belum pernah diunggah'}</p></div>`;
  app.innerHTML = `<div class="page">
    <div class="hrd-top"><div><p class="eyebrow">Dasbor HRD</p><h1>Kunci Jawaban</h1></div>
      <div class="toolbar"><button class="btn btn-outline" id="dl">⬇ Unduh kunci (.xlsx)</button>
      <label class="btn btn-teal" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.querySelector('input').click()}">⬆ Upload kunci<input type="file" id="up" accept=".xlsx,.xls" hidden></label></div></div>
    <div class="key-status">
      ${card('Aptitude [IQ]', cov.aptitude, 60, data.keyMeta.aptitude)}
      ${card('Working Style [VAK]', cov.working_style, 30, data.keyMeta.working_style)}
      ${card('Attitude [DISC]', cov.disc, 24, data.keyMeta.disc)}
      <div class="card"><span class="muted small">Kategori IQ</span><b>${cats.length || DEFAULT_IQ_CATEGORIES.length}</b>
        <span class="badge ${cats.length ? 'green' : 'gray'}">${cats.length ? 'Dari file kunci' : 'Bawaan'}</span>
        <p class="muted small" style="margin-top:8px">${(cats.length ? cats : DEFAULT_IQ_CATEGORIES).map(c => `${c.min}–${c.max}: ${esc(c.label)}`).join('<br>')}</p></div>
    </div>
    <section class="card" style="margin-top:18px"><div class="card-h"><h2>Cara memperbarui kunci</h2></div><div class="card-b">
      <ol class="rules" style="margin:0">
        <li>Klik <b>Unduh kunci</b>. File berisi kunci yang tersimpan sekarang (atau template kosong) dengan 5 sheet: Petunjuk, Kunci IQ, Kunci VAK, Kunci DISC, Kategori IQ.</li>
        <li>Isi atau perbaiki kunci di Excel. Sheet VAK sudah berisi saran pemetaan V/A/K — mohon dicek dengan kunci resmi.</li>
        <li>Klik <b>Upload kunci</b> dan pilih file tersebut. Sistem memeriksa isinya dulu sebelum menyimpan.</li>
        <li>Semua skor pelamar langsung dihitung ulang memakai kunci terbaru.</li>
      </ol>
      <p class="note" style="margin-top:14px">🔒 Kunci tersimpan di database dan hanya bisa dibaca oleh akun HRD. Pelamar tidak pernah menerima kunci maupun skor.</p>
    </div></section></div>`;
  $('#dl').onclick = () => {
    window.XLSX.writeFile(buildKeyWorkbook(data.keys), `kunci-jawaban-tes-rekrutmen-${new Date().toISOString().slice(0, 10)}.xlsx`, { compression: true });
  };
  $('#up').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let parsed;
    try { parsed = parseKeyWorkbook(new Uint8Array(await file.arrayBuffer())); }
    catch { toast('File tidak bisa dibaca. Pastikan formatnya .xlsx dari tombol “Unduh kunci”.', 5000); return; }
    const { errors, warnings, summary } = parsed;
    const ok = await dialog({
      title: errors.length ? 'Kunci belum bisa disimpan' : 'Simpan kunci jawaban?',
      wide: true,
      body: `<p class="muted">File: <b>${esc(file.name)}</b></p>
        <div class="key-status" style="margin-top:12px;grid-template-columns:repeat(4,1fr)">
          <div class="card"><span class="small muted">IQ</span><b>${summary.aptitude}/60</b></div>
          <div class="card"><span class="small muted">VAK</span><b>${summary.working_style}/30</b></div>
          <div class="card"><span class="small muted">DISC</span><b>${summary.disc}/24</b></div>
          <div class="card"><span class="small muted">Kategori IQ</span><b>${summary.iq_categories}</b></div></div>
        ${errors.length ? `<div class="note" style="margin-top:12px;background:var(--red-bg);border-color:#f0b2b2"><b>Perbaiki dulu:</b><ul>${errors.slice(0, 15).map(x => `<li>${esc(x)}</li>`).join('')}${errors.length > 15 ? `<li>…dan ${errors.length - 15} lainnya</li>` : ''}</ul></div>` : ''}
        ${warnings.length ? `<div class="note warn" style="margin-top:12px"><b>Perhatian:</b><ul>${warnings.slice(0, 12).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        ${errors.length ? '' : '<p class="muted small" style="margin-top:12px">Kunci lama akan diganti dan semua skor dihitung ulang.</p>'}`,
      buttons: errors.length ? [{ label: 'Tutup', value: false }] : [{ label: 'Batal', value: false }, { label: 'Simpan Kunci', value: true, cls: 'btn-teal' }]
    });
    if (!ok) return;
    const rows = Object.entries(parsed.keys)
      .map(([module, key]) => ({ module, key, updated_at: new Date().toISOString() }));
    try {
      await hrd.fetch('/rest/v1/recruitment_answer_keys?on_conflict=module', {
        method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(rows)
      });
      toast('Kunci jawaban tersimpan');
      renderHrd('#hrd/kunci');
    } catch (error) { toast(error.message, 5000); }
  };
}

/* ---------------- ekspor Excel ---------------- */
const UP = v => (v ? String(v).toUpperCase() : '-');
const localDate = v => (v ? new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : '');

/** Lembar jawaban satu pelamar, tata letak seperti lembar jawaban Frexor (No | Jawaban, huruf kapital). */
function answerSheetAoa(r) {
  const ans = m => r.atts.find(a => a.module === m)?.answers ?? {};
  const iq = ans('aptitude'), vak = ans('working_style'), dc = ans('disc');
  const rows = [
    ['LEMBAR JAWABAN TES REKRUTMEN'],
    ['Nama', ':', r.c.full_name],
    ['Posisi', ':', r.c.position || '-'],
    ['Token', ':', formatToken(r.c.token)],
    ['Tanggal', ':', localDate(r.atts.map(a => a.started_at).sort()[0])],
    [],
    ['Aptitude Test [IQ]', '', '', '', '', 'Working Style Test [VAK]', '', '', 'Attitude Test [DISC]'],
    ['No', 'Jawaban', 'No', 'Jawaban', '', 'No', 'Jawaban', '', 'No', 'Mirip', 'Tidak Mirip']
  ];
  for (let i = 0; i < 30; i++) {
    const n1 = i + 1, n2 = i + 31;
    rows.push([
      n1, UP(iq[n1]), n2, UP(iq[n2]), '',
      n1, UP(vak[n1]), '',
      ...(n1 <= 24 ? [n1, UP(dc[n1]?.m), UP(dc[n1]?.l)] : [])
    ]);
  }
  return rows;
}

function answerSheet(r) {
  const ws = window.XLSX.utils.aoa_to_sheet(answerSheetAoa(r));
  ws['!cols'] = [{ wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 3 }, { wch: 9 }, { wch: 9 }, { wch: 3 }, { wch: 9 }, { wch: 9 }, { wch: 12 }];
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 10 } }, { s: { r: 6, c: 0 }, e: { r: 6, c: 3 } }, { s: { r: 6, c: 5 }, e: { r: 6, c: 6 } }, { s: { r: 6, c: 8 }, e: { r: 6, c: 10 } }, { s: { r: 1, c: 2 }, e: { r: 1, c: 6 } }, { s: { r: 2, c: 2 }, e: { r: 2, c: 6 } }];
  return ws;
}

function sheetName(name, used) {
  let base = String(name).replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 28) || 'Pelamar';
  let n = base, i = 2;
  while (used.has(n.toLowerCase())) n = `${base.slice(0, 25)} (${i++})`;
  used.add(n.toLowerCase());
  return n;
}

function downloadAnswerSheet(r) {
  const { utils, writeFile } = window.XLSX;
  const wb = utils.book_new();
  utils.book_append_sheet(wb, answerSheet(r), sheetName(r.c.full_name, new Set()));
  writeFile(wb, `lembar-jawaban-${r.c.full_name.replace(/[^\w]+/g, '-').toLowerCase()}.xlsx`, { compression: true });
}

function exportExcel(rows) {
  const { utils, writeFile } = window.XLSX;
  const wb = utils.book_new();
  const statusText = { selesai: 'Selesai', berjalan: 'Sedang tes', sebagian: 'Belum lengkap', belum: 'Belum mulai' };
  const noKey = 'Kunci belum diunggah';
  const head = ['No', 'Nama', 'Posisi', 'Kontak', 'Token', 'Terdaftar', 'Status', 'Selesai',
    'IQ Dijawab', 'IQ Benar', 'IQ Salah', 'IQ %', 'Kategori IQ', 'VAK Dijawab', 'V', 'A', 'K', 'Gaya Kerja Dominan',
    'DISC Lengkap', 'M-D', 'M-I', 'M-S', 'M-C', 'L-D', 'L-I', 'L-S', 'L-C', 'Selisih D', 'Selisih I', 'Selisih S', 'Selisih C', 'Profil DISC', 'DISC Dominan', 'Keputusan', 'Catatan HRD'];
  const body = rows.map((r, i) => {
    const { aptitude: a, working_style: v, disc: d } = r.score;
    const dash = (cond, val) => (cond ? val : '-');
    return [i + 1, r.c.full_name, r.c.position, r.c.contact, formatToken(r.c.token), localDate(r.c.created_at), statusText[r.status], localDate(r.c.finished_at),
      a ? a.answered : '-', a ? dash(a.keyed, a.right) : '-', a ? dash(a.keyed, a.wrong) : '-', a ? dash(a.keyed, a.percent) : '-', a ? (a.keyed ? a.category : noKey) : '-',
      v ? v.answered : '-', ...(v ? ['V', 'A', 'K'].map(x => dash(v.keyed, v.counts[x])) : ['-', '-', '-']), v ? (v.keyed ? v.dominantLabel : noKey) : '-',
      d ? d.complete : '-',
      ...[...'DISC'].map(x => (d?.keyed ? d.most[x] : '-')),
      ...[...'DISC'].map(x => (d?.keyed ? d.least[x] : '-')),
      ...[...'DISC'].map(x => (d?.keyed ? d.change[x] : '-')),
      d ? (d.keyed ? d.profile : noKey) : '-', d?.keyed ? d.dominant.map(x => DISC_LABEL[x]).join(' & ') : '-', DECISIONS[r.c.hrd_decision], r.c.notes || '-'];
  });
  const rekap = utils.aoa_to_sheet([head, ...body]);
  rekap['!cols'] = head.map((h, i) => ({ wch: i === 1 ? 28 : i === head.length - 1 ? 40 : Math.max(7, h.length + 2) }));
  rekap['!autofilter'] = { ref: rekap['!ref'] };
  utils.book_append_sheet(wb, rekap, 'Rekap');

  // Jawaban ke bawah: baris = nomor soal, kolom = pelamar, isi = huruf kapital.
  const done = rows.filter(r => r.atts.length);
  const ansOf = (r, m) => r.atts.find(x => x.module === m)?.answers ?? {};
  const vertical = (title, moduleId, count, keyRow) => {
    const aoa = [['No', ...(keyRow ? ['Kunci'] : []), ...done.map(r => r.c.full_name)]];
    for (let n = 1; n <= count; n++) aoa.push([n, ...(keyRow ? [UP(keyRow[n])] : []), ...done.map(r => UP(ansOf(r, moduleId)[n]))]);
    const sheet = utils.aoa_to_sheet(aoa);
    sheet['!cols'] = [{ wch: 6 }, ...(keyRow ? [{ wch: 7 }] : []), ...done.map(r => ({ wch: Math.max(10, r.c.full_name.length + 2) }))];
    sheet['!freeze'] = { xSplit: 1, ySplit: 1 };
    utils.book_append_sheet(wb, sheet, title);
  };
  vertical('Jawaban IQ', 'aptitude', aptitude.length, data.keys.aptitude && Object.keys(data.keys.aptitude).length ? data.keys.aptitude : null);
  vertical('Jawaban VAK', 'working_style', workingStyle.length);
  const discAoa = [['No', ...done.flatMap(r => [`${r.c.full_name} (Mirip)`, `${r.c.full_name} (Tidak Mirip)`])]];
  for (let n = 1; n <= disc.length; n++) discAoa.push([n, ...done.flatMap(r => [UP(ansOf(r, 'disc')[n]?.m), UP(ansOf(r, 'disc')[n]?.l)])]);
  const dws = utils.aoa_to_sheet(discAoa);
  dws['!cols'] = [{ wch: 6 }, ...done.flatMap(r => [{ wch: Math.max(12, r.c.full_name.length + 9) }, { wch: Math.max(14, r.c.full_name.length + 15) }])];
  utils.book_append_sheet(wb, dws, 'Jawaban DISC');

  // Lembar jawaban per pelamar (format No | Jawaban).
  const used = new Set(['rekap', 'jawaban iq', 'jawaban vak', 'jawaban disc']);
  rows.filter(r => r.atts.length).forEach(r => utils.book_append_sheet(wb, answerSheet(r), sheetName(r.c.full_name, used)));
  writeFile(wb, `rekap-tes-rekrutmen-${new Date().toISOString().slice(0, 10)}.xlsx`, { compression: true });
}
