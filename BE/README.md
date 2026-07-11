# Civic Report Backend

Backend Express JS + MySQL Workbench untuk sistem pelaporan pengaduan masyarakat.

## Koneksi Database

Project ini memakai `mysql2/promise` dengan connection pool di `lib/db.js`. File `src/config/db.js` hanya bridge supaya import lama tetap jalan.

Default database: `db_pelaporan`.

Sesuaikan `.env` kalau user/password MySQL Workbench berbeda:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=db_pelaporan
JWT_SECRET=ganti_dengan_secret_lokal_yang_panjang
```

## Setup cepat

1. Pastikan database `db_pelaporan` sudah ada di MySQL Workbench.
2. Kalau tabel masih versi awal dari screenshot, jalankan `database/migration_from_initial.sql`.
3. Kalau ingin bikin tabel dari nol di database yang sudah dipilih, jalankan `database/schema.sql`.
4. Jalankan API:

```bash
npm run dev
```

Akun pertama yang registrasi otomatis menjadi `super_admin`. Akun berikutnya menjadi `user`, lalu role bisa dinaikkan dari dashboard super admin.

## Endpoint utama

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/categories`
- `GET /api/reports/public`
- `GET /api/reports/map`
- `GET /api/reports`
- `POST /api/reports`
- `PATCH /api/reports/:id/status`
- `GET /api/users` khusus `super_admin`
