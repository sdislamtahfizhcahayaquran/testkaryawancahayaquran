export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const app = document.getElementById('app');
export const topbarSlot = document.getElementById('topbar-slot');

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

export function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('') || '?';
}

let toastTimer;
export function toast(message, ms = 2600) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/** Dialog sederhana. Mengembalikan Promise<string|null> berisi nilai tombol yang dipilih. */
export function dialog({ title, body = '', buttons = [{ label: 'Tutup', value: null, cls: 'btn-outline' }], wide = false, onOpen }) {
  return new Promise(resolve => {
    const root = document.getElementById('modal-root');
    const last = document.activeElement;
    root.innerHTML = `<div class="modal-bg"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
      <div class="m-b"><h2 id="dlg-title">${esc(title)}</h2><div class="dlg-body" style="margin-top:10px">${body}</div></div>
      <div class="m-f">${buttons.map((b, i) => `<button class="btn ${b.cls ?? 'btn-outline'}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div>
    </div></div>`;
    const close = value => {
      root.innerHTML = '';
      removeEventListener('keydown', onKey, true);
      last?.focus?.();
      resolve(value);
    };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(null); } };
    addEventListener('keydown', onKey, true);
    root.querySelector('.modal-bg').addEventListener('click', e => { if (e.target.classList.contains('modal-bg')) close(null); });
    root.querySelectorAll('.m-f button').forEach(btn => btn.addEventListener('click', async () => {
      const b = buttons[btn.dataset.i];
      if (b.action) {
        const result = await b.action(root.querySelector('.modal'));
        if (result === false) return;
        close(result ?? b.value);
      } else close(b.value);
    }));
    onOpen?.(root.querySelector('.modal'));
    (root.querySelector('.m-f .btn-primary, .m-f .btn-teal') ?? root.querySelector('.m-f button')).focus();
  });
}

export const confirmDialog = (title, body, okLabel = 'Ya, lanjutkan', okCls = 'btn-primary') =>
  dialog({ title, body: `<p class="muted">${body}</p>`, buttons: [{ label: 'Batal', value: false }, { label: okLabel, value: true, cls: okCls }] });

const dtf = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
export const fmtDate = v => (v ? dtf.format(new Date(v)) + ' WIB' : '—');
export function fmtDuration(ms) {
  if (ms == null || ms < 0) return '—';
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)} mnt ${String(s % 60).padStart(2, '0')} dtk`;
}
export const formatToken = t => (t ? t.slice(0, 4) + '-' + t.slice(4) : '');

export function setDark(on) {
  document.body.classList.toggle('dark', on);
}
