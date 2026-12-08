# Tes Rekrutmen Online · Cahaya Quran Salam

Portal tes seleksi calon karyawan Yayasan Islam Cahaya Qur'an: **Aptitude [IQ]** (60 soal, 30 menit), **Working Style [VAK]** (30 soal, 15 menit), **Attitude [DISC]** (24 kotak, 15 menit).

## Alur
1. **HRD** masuk lewat tombol *Masuk HRD* (ID `hrdcq`), lalu klik **+ Tambah Pelamar** untuk membuat token 8 karakter dan pesan undangan.
2. **Pelamar** membuka website, memasukkan token, dan mengerjakan tes berurutan IQ → VAK → DISC. Timer dijaga server, jawaban tersimpan otomatis, dan bila waktu habis jawaban langsung terkirim.
3. **HRD** melihat skor IQ + kategori, gaya kerja VAK, grafik DISC (Most / Least / Change), jawaban per soal, catatan & keputusan, lalu mengunduh rekap Excel.

## Kunci jawaban
Menu **Kunci Jawaban** → *Unduh kunci (.xlsx)* → isi → *Upload kunci*. Kunci disimpan di tabel `recruitment_answer_keys` dan hanya bisa dibaca akun HRD. Skor dihitung ulang setiap kali dasbor dibuka.

## Struktur
- `index.html`, `styles.css`, `js/` — aplikasi (tanpa build, cocok untuk GitHub Pages)
- `soal/questions.js`, `soal/iq-*.png` — bank soal (tanpa kunci)
- `supabase/001_tes_online.sql` — skema database, RLS, dan fungsi RPC pelamar

## Keamanan
- Pelamar tidak login; semua aksi lewat RPC `candidate_*` yang memeriksa token, urutan tes, dan batas waktu.
- Tabel pelamar, jawaban, dan kunci dilindungi RLS: hanya user yang terdaftar di `recruitment_hrd`.
