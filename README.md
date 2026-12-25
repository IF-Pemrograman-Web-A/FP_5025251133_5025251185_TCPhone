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
- [ERD & Skema Database](#erd--skema-database)
- [Variabel Lingkungan](#variabel-lingkungan)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Deployment](#deployment)
- [Hasil Pengujian](#hasil-pengujian)
- [Laporan & Video Demo](#laporan--video-demo)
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

---

## Halaman Frontend

| Rute | Halaman | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `/` | `Home.jsx` | Publik | Katalog produk, pencarian *real-time*, filter merk/warna/harga |
| `/produk/:id` | `DetailProduk.jsx` | Publik | Detail produk, spesifikasi, pilih *storage*/warna, tambah ke keranjang |
| `/keranjang` | `Keranjang.jsx` | Wajib Login | Daftar item keranjang, sinkronisasi stok & harga, pilih item checkout |
| `/checkout` | `Checkout.jsx` | Wajib Login | Form alamat penerima, kurir, metode pembayaran untuk item keranjang |
| `/beli-sekarang` | `BeliSekarang.jsx` | Wajib Login | Pembelian langsung (*direct checkout*) 1 produk |
| `/profil` | `Profil.jsx` | Publik / Login | Login, registrasi akun, info profil, dan logout |
| `/riwayat` | `Riwayat.jsx` | Wajib Login | Daftar transaksi user, filter status, dan tombol simulasi bayar (`Bayar Sekarang`) |
| `/admin` | `Admin.jsx` | Khusus Admin | Statistik ringkas, CRUD produk & kategori, serta kelola status pesanan |

---

## Dokumentasi REST API

Base URL Lokal: `http://localhost:8000`

### 1. Autentikasi & Pengguna (`/users`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/users/register` | Publik | Mendaftarkan pengguna baru (role default `pembeli`) |
| `POST` | `/users/login` | Publik | Login pengguna dan mengembalikan JWT Bearer token |
| `GET` | `/users/me` | Login (Bearer) | Mengambil profil pengguna yang sedang login |

### 2. Kategori (`/categories` & `/admin/category`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | Publik | Menampilkan seluruh kategori beserta jumlah produk |
| `GET` | `/categories/{id}` | Publik | Menampilkan detail satu kategori |
| `POST` | `/admin/category` | Admin (Bearer) | Menambahkan kategori baru |
| `PUT` | `/admin/category/{id}` | Admin (Bearer) | Memperbarui kategori berdasarkan ID |
| `DELETE` | `/admin/category/{id}` | Admin (Bearer) | Menghapus kategori (`category_id` produk terkait menjadi `NULL`) |

### 3. Produk (`/admin/products` & `/admin/product`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/products` | Publik | Menampilkan seluruh produk (mendukung query filter `search`, `merk`, `warna`, dll.) |
| `GET` | `/admin/products/{id}` | Publik | Menampilkan detail satu produk berdasarkan ID |
| `POST` | `/admin/product` | Admin (Bearer) | Menambahkan produk baru |
| `PUT` | `/admin/product/{id}` | Admin (Bearer) | Memperbarui informasi & stok produk berdasarkan ID |
| `DELETE` | `/admin/product/{id}` | Admin (Bearer) | Menghapus produk berdasarkan ID |

### 4. Transaksi & Pesanan (`/transactions` & `/admin/transactions`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/transactions` | Login (Bearer) | Mengambil riwayat transaksi milik pengguna (mendukung filter `?status=...`) |
| `GET` | `/transactions/{id}` | Login (Bearer) | Mengambil detail satu transaksi milik pengguna |
| `POST` | `/transactions` | Login (Bearer) | Membuat pesanan baru berstatus `pending` dengan invoice `INV-YYYYMMDD-XXXXXX` |
| `POST` | `/transactions/{id}/pay` | Login (Bearer) | Simulasi pembayaran (`pending` → `paid`) dan mengurangi stok secara atomik |
| `GET` | `/admin/transactions` | Admin (Bearer) | Mengambil seluruh pesanan pelanggan |
| `PUT` | `/admin/transactions/{id}/status` | Admin (Bearer) | Mengubah status pesanan (`pending`, `paid`, `Diproses`, `Dikirim`, `Selesai`, `Dibatalkan`) |

---

## ERD & Skema Database

Skema database lengkap tersedia pada [`TCPhone-backend/database/schema.sql`](TCPhone-backend/database/schema.sql) dan data awal pada `TCPhone-backend/database/seed.sql`.

```mermaid
erDiagram
    users ||--o{ transactions : "memiliki"
    categories ||--o{ products : "mengelompokkan"
    transactions ||--|{ transaction_items : "berisi"
    products ||--o{ transaction_items : "dipesan_dalam"

    users {
        int id PK
        varchar nama
        varchar username UK
        varchar password
        varchar alamat
        enum role "admin | pembeli"
    }

    categories {
        int id PK
        varchar nama UK
        varchar slug UK
        varchar deskripsi
    }

    products {
        int id PK
        int category_id FK
        varchar merk
        varchar warna
        varchar tipe
        bigint harga
        json spesifikasi
        int stok
        varchar gambar
    }

    transactions {
        int id PK
        varchar invoice_code UK
        int user_id FK
        varchar nama_penerima
        varchar alamat_pengiriman
        varchar kurir
        varchar metode_pembayaran
        bigint ongkir
        bigint total_harga
        enum status "pending | paid | Diproses | Dikirim | Selesai | Dibatalkan"
    }

    transaction_items {
        int id PK
        int transaction_id FK
        int product_id FK
        varchar product_name
        varchar warna
        varchar storage
        bigint harga_satuan
        int qty
        bigint subtotal
    }
```

---

## Variabel Lingkungan

### Frontend (`TCPhone-frontend/.env`)
```env
VITE_API_URL=http://localhost:8000
```
*(Saat produksi di Vercel, isi `VITE_API_URL` dengan URL backend Railway tanpa garis miring di akhir).*

### Backend (`TCPhone-backend` Environment)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` — Kredensial database MySQL
- `JWT_SECRET` — Kunci rahasia penandatanganan token JWT `HS256`
- `ALLOWED_ORIGINS` — Daftar domain frontend yang diizinkan oleh CORS

---

## Menjalankan Secara Lokal

### 1. Database MySQL
1. Buat database baru bernama `tcphone` di MySQL (via phpMyAdmin / HeidiSQL).
2. Impor [`TCPhone-backend/database/schema.sql`](TCPhone-backend/database/schema.sql) lalu `TCPhone-backend/database/seed.sql`.

### 2. Backend (PHP)
```bash
cd TCPhone-backend
php -S localhost:8000 router.php
```

### 3. Frontend (React + Vite)
```bash
cd TCPhone-frontend
npm install
npm run dev
```
Buka browser pada `http://localhost:5173`.

---

## Deployment

- **Frontend (HTTPS):** Di-deploy sebagai *Single Page Application* di **Vercel** (`https://fptcphone.vercel.app/`) dengan konfigurasi rewrite pada [`TCPhone-frontend/vercel.json`](TCPhone-frontend/vercel.json).
- **Backend & Database:** Di-deploy menggunakan Docker (`TCPhone-backend/Dockerfile`, PHP 8.4 CLI + `pdo_mysql`) dan layanan **MySQL** di **Railway**.

---

## Hasil Pengujian

### Pengujian Fungsional
| Fitur / Skenario | Hasil yang Diharapkan | Status |
| :--- | :--- | :---: |
| Katalog, Pencarian, & Filter | Produk tampil, filter merk/warna/harga dan pencarian bekerja | ✅ Lulus |
| Detail Produk & Varian | Harga menyesuaikan kapasitas penyimpanan, stok tervalidasi | ✅ Lulus |
| Keranjang & Checkout | Item tersimpan, batas qty sesuai stok, pesanan terbuat (`pending`) | ✅ Lulus |
| Simulasi Bayar (`POST /transactions/{id}/pay`) | Status berubah menjadi `paid` dan stok berkurang otomatis | ✅ Lulus |
| Autentikasi & Proteksi Admin | User non-admin ditolak (`401`/`403`) pada endpoint & halaman admin | ✅ Lulus |
| CRUD Produk & Kategori Admin | Tambah, edit, hapus produk/kategori tersimpan ke MySQL | ✅ Lulus |

### Pengujian Performa & Lint
- **Linting Frontend:** Menjalankan `npm run lint` (`oxlint`) pada seluruh file React.
- **Performa / Lighthouse:** *(Lampirkan hasil skor Lighthouse / waktu respons API di sini jika sudah diuji pada URL produksi).*

---

## Laporan & Video Demo

- 📄 **Laporan PDF (Bagian Frontend):** [[`docs/Laporan_Frontend_5025251185_Muhammad_Irsyad_Prihasto.pdf](https://drive.google.com/file/d/1nVGvYL6RRgBIJiUTlqI69kNN1YbY93GH/view?usp=sharing)`](docs/Laporan_Frontend_5025251185_Muhammad_Irsyad_Prihasto.pdf)
- 📄 **Laporan PDF (Bagian Backend):** [`docs/Laporan_Backend_5025251133_Garda_Putra_Brahmantya.pdf`](docs/Laporan_Backend_5025251133_Garda_Putra_Brahmantya.pdf)
- 🎥 **Video Demo (≤ 5 menit):** [link video](https://drive.google.com/file/d/1PaLM_CIPZsrRKTud-FIdYDflRIRsBSBU/view?usp=sharing)

---

## Tim & Repositori

- **Garda Putra Brahmantya** — `5025251133` *(Backend PHP & Database MySQL)*
- **Muhammad Irsyad Prihasto** — `5025251185` *(Frontend React & UI/UX)*
- **Repositori GitHub:** [IF-Pemrograman-Web-A/FP_5025251133_5025251185_TCPhone](https://github.com/IF-Pemrograman-Web-A/FP_5025251133_5025251185_TCPhone)


