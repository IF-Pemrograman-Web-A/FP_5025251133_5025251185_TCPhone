# Konteks proyek TCPhone

## Gambaran umum

TCPhone adalah aplikasi toko ponsel berbahasa Indonesia. Fitur mencakup katalog dan kategori produk, detail produk, keranjang, checkout, profil, riwayat pesanan, serta pengelolaan produk, kategori, dan transaksi melalui halaman admin.

## Struktur proyek

- `TCPhone-frontend/` menggunakan React, Vite, dan React Router. Routing ada di `src/App.jsx`, halaman di `src/pages/`, komponen bersama di `src/components/`, dan klien API di `src/services/api.js`.
- `TCPhone-backend/` menyediakan API PHP dengan MySQL melalui PDO. Routing ada di `public/index.php`, logika fitur di `controllers/`, konfigurasi di `config/`, dan fungsi bersama di `helpers/`.
- `TCPhone-backend/database/schema.sql` mendefinisikan skema. `migration_categories.sql` menambahkan kategori ke database lama dan memetakan beberapa produk contoh.
- `endpoint_api.md` dan `list_tabel.md` merupakan catatan awal. Untuk implementasi terkini, lihat routing dan skema SQL.
- `docs/` berisi materi pendukung.

## Alur dan data

- Halaman frontend meliputi `/`, `/produk/:id`, `/keranjang`, `/checkout`, `/beli-sekarang`, `/profil`, `/riwayat`, dan `/admin`.
- API mencakup pengguna (`/users/register`, `/users/login`, `/users/me`), kategori (`/categories`, `/admin/category`), produk (`/admin/products`, `/admin/product`), serta transaksi (`/transactions`, `/admin/transactions`). Lihat `public/index.php` untuk metode dan parameter ID.
- Pembayaran menggunakan simulasi melalui `POST /transactions/{id}/pay`. Skema mencantumkan status `pending`, `paid`, `Diproses`, `Dikirim`, `Selesai`, dan `Dibatalkan`.
- Tabel utama adalah `users`, `categories`, `products`, `transactions`, dan `transaction_items`. Produk dapat terhubung ke kategori melalui `category_id`.
- Klien API menggunakan `VITE_API_URL`, dengan nilai bawaan `http://localhost:8000`.

## Menjalankan secara lokal

1. Siapkan PHP dengan PDO MySQL serta MySQL. Buat database dan jalankan `TCPhone-backend/database/schema.sql` pada database tersebut. Sesuaikan konfigurasi koneksi di `TCPhone-backend/config/`.
2. Untuk database lama yang belum memiliki kategori, tinjau dan jalankan `migration_categories.sql` pada database tujuan. Gunakan data contoh fiktif bila diperlukan.
3. Dari `TCPhone-backend/`, jalankan `php -S localhost:8000 -t public router.php`.
4. Dari `TCPhone-frontend/`, jalankan `npm install` lalu `npm run dev`. Atur `VITE_API_URL` jika alamat API berbeda.
5. Perintah frontend lainnya adalah `npm run build`, `npm run lint`, dan `npm run preview`.

Backend memiliki `Dockerfile` yang menjalankan PHP pada `PORT` atau port 8000 secara default. Frontend memiliki `vercel.json` untuk routing SPA di Vercel.

## Git dan repositori

- `origin` mengarah ke [repo awal](https://github.com/IF-Pemrograman-Web-A/FP_5025251133_5025251185_TCPhone).
- `fried-sandal` mengarah ke [FP_5025251133_5025251185_TCPhone](https://github.com/FriedSandal/FP_5025251133_5025251185_TCPhone), dengan tujuan `garda_commit_01` dan `main`.
- `vercel-repo` mengarah ke [fp_tcphone](https://github.com/FriedSandal/fp_tcphone), dengan tujuan `main`.
- Branch lokal `garda_commit_01` mengikuti `fried-sandal/main`. Untuk menyinkronkan ketiga branch, tentukan tujuan secara eksplisit.

```powershell
git push fried-sandal HEAD:garda_commit_01 HEAD:main
git push vercel-repo HEAD:main
```

Periksa `git status` dan `git remote -v` sebelum commit atau push. `seed.sql` pernah berisi data pribadi. Hindari memasukkan perubahan yang mengandung data pribadi ke commit publik dan gunakan data fiktif untuk contoh.

## Panduan perubahan

- Cocokkan perubahan halaman dan `src/services/api.js` dengan route serta controller PHP.
- Saat mengubah data, periksa skema, migrasi terkait, dan penggunaan kolom di controller.
- Perbarui dokumentasi ini jika struktur, alur utama, atau tujuan repositori berubah.
