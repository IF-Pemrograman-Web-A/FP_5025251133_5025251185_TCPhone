# TCPhone — Toko Ponsel Online (Full-Stack E-Commerce)

**TCPhone Official Store** adalah aplikasi web toko ponsel berbahasa Indonesia dengan arsitektur *full-stack* (React + Vite di frontend serta PHP + MySQL REST API di backend). Aplikasi ini mendukung penelusuran katalog, filter produk, keranjang belanja, *checkout* langsung maupun via keranjang, simulasi pembayaran, riwayat pesanan, serta panel admin untuk mengelola produk, kategori, dan status pesanan.

🔗 **URL Produksi:** https://fptcphone.vercel.app/

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Struktur Proyek](#struktur-proyek)
- [Halaman Frontend](#halaman-frontend)
- [Dokumentasi REST API](#dokumentasi-rest-api)
- [Skema Database](#skema-database)
- [Variabel Lingkungan](#variabel-lingkungan)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Deployment](#deployment)
- [Tim & Repositori](#tim--repositori)

---

## Fitur Utama

### Pelanggan & Publik
- **Katalog & Pencarian:** Menampilkan daftar ponsel lengkap dengan foto produk (otomatis beralih ke ikon smartphone bila gambar gagal dimuat), pencarian *real-time* dari navbar (merk, tipe, warna, dan kategori di sisi API), serta data *fallback* lokal bila server backend tidak dapat dijangkau.
- **Filter Produk:** Filter berdasarkan **Merk** (`Samsung`, `Apple`, `Xiaomi`, `Oppo`, `Vivo`, `Infinix`), **Warna** (`Biru`, `Hitam`, `Abu-abu`, `Silver`, `Ungu`, `Hijau`), serta **Rentang Harga** minimum dan maksimum.
- **Detail Produk:** Menampilkan deskripsi, kategori, status stok, dan spesifikasi utama (`layar`, `chipset`, `kamera`, `baterai`). Mendukung pemilihan varian **kapasitas penyimpanan** dan **warna** dengan penyesuaian harga otomatis **+Rp 1.500.000** per tingkat kapasitas di atas varian dasar.
- **Keranjang Belanja:** Menyimpan item pilihan di `localStorage` (`tcphone_cart`), menggabungkan varian produk yang sama, serta membatasi jumlah sesuai stok tersedia.
- **Checkout & Beli Sekarang:** Mendukung *checkout* multi-item terpilih dari keranjang (`/checkout`) maupun pembelian langsung satu produk (`/beli-sekarang`). Tersedia pilihan kurir (`JNE Regular (Gratis)`, `J&T Express — Rp 20.000`, `SiCepat BEST — Rp 25.000`) dan metode pembayaran (`Transfer Bank (Virtual Account)`, `QRIS`, `Kartu Kredit / Debit`). Setiap pesanan menghasilkan kode invoice unik dengan format `INV-YYYYMMDD-XXXXXX`.
- **Autentikasi & Riwayat Pesanan:** Registrasi (role otomatis `pembeli`), login berbasis JWT (`Bearer` token), halaman profil, riwayat pesanan, dan simulasi pembayaran (`pending` → `paid`).

### Panel Admin (`/admin`)
- **Ringkasan Statistik:** Total produk HP, total kategori, jumlah produk stok menipis (`<= 5`), total pesanan masuk, dan total pendapatan (mengecualikan pesanan `pending` dan `Dibatalkan`).
- **Kelola Produk & Stok:** Pencarian, tambah, ubah, dan hapus produk beserta kategori, varian `storage`/`colors` (dipisah koma), spesifikasi teknis, harga dasar, stok, dan URL/path gambar dengan pratinjau langsung.
- **Kelola Kategori:** Pencarian, tambah, ubah, dan hapus kategori dengan pembuatan *slug* otomatis bila dikosongkan. Menghapus kategori tidak menghapus produk terkait (`category_id` menjadi `NULL` / Tanpa Kategori).
- **Kelola Pesanan & Sinkronisasi Stok Otomatis:** Memperbarui status pesanan (`pending`, `paid`, `Diproses`, `Dikirim`, `Selesai`, `Dibatalkan`). Pengurangan dan pengembalian stok dijalankan secara atomik dalam transaksi database menggunakan penguncian baris (`FOR UPDATE`):
  - Stok divalidasi saat pesanan dibuat (`pending`), lalu dikurangi saat dibayar (`paid`) atau diubah ke status aktif (`paid`, `Diproses`, `Dikirim`, `Selesai`).
  - Stok otomatis dikembalikan jika status diubah kembali dari status terpotong ke `Dibatalkan` atau `pending`.

---

## Teknologi yang Digunakan

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend** | React, Vite, React Router, Tailwind CSS (utility classes), Google Fonts (`Plus Jakarta Sans`, `Spline Sans Mono`), Material Symbols Outlined, Oxlint |
| **Backend** | PHP 8.4 (CLI server via Docker `php:8.4-cli` & `php.ini-production`), MySQL melalui PDO (`pdo_mysql`, `utf8mb4`) |
| **Autentikasi & Keamanan** | JWT `HS256` (masa berlaku bawaan 7 hari), `password_hash` / `password_verify` bcrypt dengan *auto-rehash*, validasi *input* & *prepared statements* PDO, konfigurasi CORS berbasis `ALLOWED_ORIGINS` |
| **Deployment** | Vercel (Frontend SPA) & Railway (Backend Docker + MySQL) |

---

## Struktur Proyek

```text
FP_5025251133_5025251185_TCPhone/
├── TCPhone-backend/
│   ├── config/
│   │   ├── config.php              # Pembacaan env DB, JWT_SECRET, dan CORS
│   │   └── database.php            # Koneksi singleton PDO MySQL
│   ├── controllers/
│   │   ├── AuthController.php      # Register, login, profil (/users/me)
│   │   ├── CategoryController.php  # CRUD kategori & total produk per kategori
│   │   ├── ProductController.php   # CRUD produk, filter & spesifikasi JSON
│   │   └── TransactionController.php # Checkout, bayar, riwayat & stok otomatis
│   ├── database/
│   │   ├── schema.sql              # Skema utama 5 tabel
│   │   ├── seed.sql                # Data contoh awal (akun, kategori, produk, transaksi)
│   │   └── migration_categories.sql # Migrasi penambahan kategori untuk DB lama
│   ├── helpers/
│   │   ├── auth.php                # Helper JWT, Bearer token, requireAuth & requireAdmin
│   │   └── response.php            # Format JSON respons sukses/error & parser input
│   ├── public/
│   │   └── index.php               # Entry point, CORS, dan routing REST API
│   ├── router.php                  # Router server built-in PHP
│   ├── Dockerfile                  # Build image PHP 8.4 + pdo_mysql
│   └── .dockerignore
├── TCPhone-frontend/
│   ├── public/
│   │   ├── images/                 # Aset gambar produk katalog awal
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Brand, kolom cari, tombol auth & navigasi pil
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── DetailProduk.jsx
│   │   │   ├── Keranjang.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── BeliSekarang.jsx
│   │   │   ├── Profil.jsx
│   │   │   ├── Riwayat.jsx
│   │   │   └── Admin.jsx
│   │   ├── services/
│   │   │   └── api.js              # Klien HTTP API berbasis VITE_API_URL
│   │   ├── App.jsx                 # Definisi React Router
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vercel.json                 # Konfigurasi routing SPA di Vercel
│   └── .oxlintrc.json
├── docs/                           # Dokumentasi & aset pendukung
├── PROJECT_CONTEXT.md              # Ringkasan konteks teknis proyek
├── endpoint_api.md                 # Catatan awal daftar endpoint
└── list_tabel.md                   # Catatan awal daftar tabel
```

[History Chat AI](https://share.gemini.google/bclRytZBGmFl)


