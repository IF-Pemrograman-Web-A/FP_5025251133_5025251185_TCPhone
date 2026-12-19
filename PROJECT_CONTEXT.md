# Konteks proyek TCPhone

## Gambaran umum

TCPhone adalah aplikasi toko ponsel dengan katalog, detail produk, keranjang, checkout, profil, riwayat pesanan, dan halaman admin. Antarmuka menggunakan bahasa Indonesia.

Repositori baru berada di [FriedSandal/FP_5025251133_5025251185_TCPhone](https://github.com/FriedSandal/FP_5025251133_5025251185_TCPhone). Cabang utama repositori baru menggunakan `main`.

## Struktur

- `TCPhone-frontend/` berisi aplikasi React dan Vite. Routing ada di `src/App.jsx`, halaman di `src/pages/`, komponen bersama di `src/components/`, dan klien API di `src/services/api.js`.
- `TCPhone-backend/` berisi API PHP. Routing ada di `public/index.php`, router server lokal di `router.php`, logika fitur di `controllers/`, konfigurasi di `config/`, dan fungsi bersama di `helpers/`.
- `TCPhone-backend/database/schema.sql` mendefinisikan tabel MySQL. Isi data awal lokal di `seed.sql` tidak dipublikasikan karena mengandung data pribadi. Gunakan data contoh fiktif untuk lingkungan bersama.
- `endpoint_api.md` dan `list_tabel.md` adalah catatan awal yang belum mencakup seluruh implementasi. Gunakan routing dan skema sebagai acuan terbaru.
- `docs/` menyimpan materi pendukung.

## Alur dan data

- Halaman `/`, `/produk/:id`, `/keranjang`, `/checkout`, `/beli-sekarang`, `/profil`, `/riwayat`, dan `/admin` ditentukan di `App.jsx`.
- API mencakup pengguna (`/users/register`, `/users/login`, `/users/me`), produk (`/admin/products`, `/admin/product`), serta transaksi (`/transactions`, `/admin/transactions`). Lihat `public/index.php` untuk metode dan parameter ID yang tepat.
- Tabel utama adalah `users`, `products`, `transactions`, dan `transaction_items`. Status transaksi meliputi `Diproses`, `Dikirim`, `Selesai`, dan `Dibatalkan`.
- Klien API menggunakan `VITE_API_URL` dan secara default mengarah ke `http://localhost:8000`.

## Menjalankan secara lokal

1. Siapkan PHP dengan PDO MySQL serta MySQL. Buat database lokal, lalu jalankan `schema.sql`. Gunakan data contoh fiktif bila memerlukan data awal. Sesuaikan konfigurasi koneksi di `TCPhone-backend/config/` dengan lingkungan lokal.
2. Dari `TCPhone-backend/`, jalankan `php -S localhost:8000 -t public router.php`.
3. Dari `TCPhone-frontend/`, jalankan `npm install` lalu `npm run dev`. Jika API memakai alamat lain, atur `VITE_API_URL` sebelum menjalankan Vite.
4. Perintah frontend lainnya adalah `npm run build`, `npm run lint`, dan `npm run preview`.

Backend juga memiliki `Dockerfile` yang menjalankan PHP pada `PORT` atau port 8000 secara default.

## Git dan repositori

- `origin` mengarah ke [repo lama](https://github.com/IF-Pemrograman-Web-A/FP_5025251133_5025251185_TCPhone), dengan branch tujuan `garda_commit_01`.
- `fried-sandal` mengarah ke [repo baru](https://github.com/FriedSandal/FP_5025251133_5025251185_TCPhone), dengan branch tujuan `main`.
- Branch lokal `garda_commit_01` mengikuti `fried-sandal/main`. Gunakan tujuan eksplisit saat push dari branch tersebut.

```powershell
# Push ke repo lama
git push origin HEAD:garda_commit_01

# Push ke repo baru
git push fried-sandal HEAD:main
```

Periksa `git status` dan `git remote -v` sebelum commit atau push. Hindari memasukkan isi `seed.sql` lokal yang mengandung data pribadi ke commit publik.

## Panduan perubahan

- Saat mengubah fitur, cocokkan halaman dan fungsi di `src/services/api.js` dengan route serta controller PHP.
- Saat mengubah data, periksa `schema.sql`, data contoh fiktif jika tersedia, dan penggunaan kolom di controller terkait.
- Perbarui dokumentasi ini jika struktur, perintah, atau alur utama berubah.
