export const PROJECT = 'https://paycxotvtkzvuglohurz.supabase.co';
export const PUBLIC_KEY = 'sb_publishable_mmssq0fXy2NpgjCpN6IwUQ_atxpR0Zo';
export const HRD_ID = 'hrdcq';
const HRD_EMAIL = 'hrdcq@hrd.cahayaquran.example';
const SESSION_KEY = 'cq-hrd-session';

const messages = {
  token_tidak_valid: 'Token tidak ditemukan. Periksa kembali token dari HRD.',
  selesaikan_modul_sebelumnya: 'Selesaikan tes sebelumnya terlebih dahulu.',
  modul_sudah_selesai: 'Tes ini sudah selesai dikerjakan.',
  modul_belum_dimulai: 'Tes ini belum dimulai.',
  jawaban_tidak_valid: 'Format jawaban tidak valid. Muat ulang halaman.',
  invalid_credentials: 'ID HRD atau kata sandi tidak sesuai.',
  email_not_confirmed: 'Akun HRD belum dikonfirmasi di Supabase.'
};

export class ApiError extends Error {
  constructor(code, status, fallback) {
    super(messages[code] ?? fallback ?? `Permintaan gagal (${status}).`);
    this.code = code;
    this.status = status;
  }
}

async function request(path, { token, ...options } = {}) {
  let response;
  try {
    response = await fetch(PROJECT + path, {
      ...options,
      headers: {
        apikey: PUBLIC_KEY,
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new ApiError('offline', 0, 'Tidak ada koneksi internet. Periksa jaringan Anda lalu coba lagi.');
  }
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const code = body?.error_code ?? body?.message ?? body?.code;
    throw new ApiError(code, response.status, body?.msg ?? body?.message);
  }
  return body;
}

/* ---------- Pelamar (tanpa login, lewat token) ---------- */
export const candidateApi = {
  session: token => request('/rest/v1/rpc/candidate_session', { method: 'POST', body: JSON.stringify({ p_token: token }) }),
  start: (token, module) => request('/rest/v1/rpc/candidate_start_module', { method: 'POST', body: JSON.stringify({ p_token: token, p_module: module }) }),
  save: (token, module, answers, final = false) => request('/rest/v1/rpc/candidate_save_answers', {
    method: 'POST', body: JSON.stringify({ p_token: token, p_module: module, p_answers: answers, p_final: final }), keepalive: final
  })
};

/* ---------- HRD (login Supabase Auth) ---------- */
let session = null;
try { session = JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch { session = null; }

function storeSession(data) {
  session = data && { access_token: data.access_token, refresh_token: data.refresh_token, expires_at: Date.now() + (data.expires_in ?? 3600) * 1000 };
  if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(SESSION_KEY);
}

export const hrd = {
  get signedIn() { return !!session; },
  async signIn(id, password) {
    if (id.trim().toLowerCase() !== HRD_ID) throw new ApiError('invalid_credentials', 400);
    const data = await request('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: HRD_EMAIL, password }) });
    const rows = await request('/rest/v1/recruitment_hrd?select=user_id&user_id=eq.' + encodeURIComponent(data.user.id), { token: data.access_token });
    if (!rows.length) throw new ApiError('bukan_hrd', 403, 'Akun ini belum terdaftar sebagai HRD.');
    storeSession(data);
  },
  signOut() {
    const token = session?.access_token;
    storeSession(null);
    if (token) request('/auth/v1/logout', { method: 'POST', token }).catch(() => {});
  },
  async fetch(path, options = {}) {
    if (!session) throw new ApiError('sesi_habis', 401, 'Sesi HRD berakhir. Silakan masuk lagi.');
    if (Date.now() > session.expires_at - 60_000) await refresh();
    try {
      return await request(path, { ...options, token: session.access_token });
    } catch (error) {
      if (error.status !== 401) throw error;
      await refresh();
      return request(path, { ...options, token: session.access_token });
    }
  }
};

async function refresh() {
  try {
    const data = await request('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: session.refresh_token }) });
    storeSession(data);
  } catch {
    storeSession(null);
    throw new ApiError('sesi_habis', 401, 'Sesi HRD berakhir. Silakan masuk lagi.');
  }
}
