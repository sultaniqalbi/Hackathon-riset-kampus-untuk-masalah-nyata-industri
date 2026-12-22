# Panduan Migrasi & Deploy: Vercel + Supabase PostgreSQL

Dokumen ini merangkum jalur migrasi maju (*forward path*) dari SQLite lokal ke **Supabase PostgreSQL + Supabase Storage** untuk hosting di **Vercel**, serta jalur balik (*rollback path*) yang aman.

---

## 1. Status Supabase (`geosirkul` / `rxdqatiwvqsoggcvegnl`)
Project Supabase **sudah terpasang** (region `ap-southeast-1`, Postgres 17.12):
- **URL**: `https://rxdqatiwvqsoggcvegnl.supabase.co`
- **Schema & RLS**: 11 tabel + 6 enum sudah diterapkan via `init_bandungbersih_schema` dengan RLS aktif di seluruh tabel `public`.
- **Storage Bucket**: `report-photos` (publik, max 5 MB, `image/jpeg`, `image/png`, `image/webp`) sudah dibuat.
- Ambil dari dashboard Supabase (**Connect** & **Settings → API Keys**):
  - `DATABASE_URL` (*Transaction Pooler*, port `6543`, tambah `?pgbouncer=true&connection_limit=1`)
  - `DIRECT_URL` (*Session Pooler* / *Direct*, port `5432`)
  - `SUPABASE_SERVICE_ROLE_KEY` (khusus server-side, jangan pernah pakai prefix `NEXT_PUBLIC_`)

---

## 2. Sinkronkan Prisma Migration & Seed Data Asli + Simulasi
Karena skema sudah ada di Supabase, tandai migrasi baseline sebagai *applied* lalu jalankan seed:

```powershell
npx prisma migrate resolve --applied 0001_init_supabase
npm run db:seed
```

> Script `npm run db:seed` bersifat idempoten (aman dijalankan ulang: memasukkan 12 TPS resmi, 431 kelurahan/desa asli BIG/Kepmendagri 2025, 8 aturan daur ulang KLHK, 4 akun demo, dan data simulasi).

---

## 3. Environment Variables & Custom Domain (`geosirkul.web.id`) di Vercel
Di **Vercel Project → Settings → Environment Variables**, masukkan semua variabel pada `.env.example`:
- `DATABASE_URL` & `DIRECT_URL` (dari Supabase `geosirkul`)
- `NEXT_PUBLIC_SUPABASE_URL=https://rxdqatiwvqsoggcvegnl.supabase.co`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET=report-photos`
- `AUTH_SECRET` (buat baru minimal 32 karakter acak), `AUTH_TRUST_HOST=true`, `AUTH_URL=https://geosirkul.web.id`, `NEXT_PUBLIC_APP_URL=https://geosirkul.web.id`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (rotate secret sebelum produksi)
- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` (rotate secret sebelum produksi)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` (untuk OTP email lupa sandi)

Di **Vercel Project → Settings → Domains**, tambahkan `geosirkul.web.id` (dan opsional `www.geosirkul.web.id` redirect ke apex), lalu ikuti DNS record dari panel Vercel di registrar domain `.web.id` (umumnya `A` record `@` ke IP Vercel dan `CNAME` `www` ke target DNS Vercel).

---

## 4. Update Domain `geosirkul.web.id` di Google OAuth & Google reCAPTCHA
1. **Google Auth Platform → Clients → Web client**:
   - Tambahkan **Authorized JavaScript origins**: `https://geosirkul.web.id`
   - Tambahkan **Authorized redirect URIs**: `https://geosirkul.web.id/api/auth/callback/google`
   - Di menu **Audience**, ubah status **Testing → Publish app** (atau tambahkan email juri/pengguna ke **Test users**) agar semua orang bisa login Google.
2. **Google reCAPTCHA Admin**:
   - Tambahkan `geosirkul.web.id` (dan `www.geosirkul.web.id` bila dipakai) pada daftar **Domains**.

---

## 5. Rollback Path (Kembali ke SQLite Lokal)
Skema mempertahankan tipe kolom `acceptedTypes` dan `wasteTypes` sebagai JSON `String` sehingga 100% kompatibel dua arah tanpa mengubah kode aplikasi:
1. Ubah `datasource db` di `prisma/schema.prisma` kembali ke `provider = "sqlite"` (hapus baris `directUrl`).
2. Set `DATABASE_URL="file:./dev.db"` di `.env`.
3. Jalankan `npx prisma generate`. Data lokal `prisma/dev.db` tetap utuh.
