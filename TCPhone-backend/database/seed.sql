-- Akun awal (hash bcrypt $2y$ cost 10; otomatis di-rehash ke cost default PHP 8.4 saat login)
INSERT IGNORE INTO users (id, nama, username, password, alamat, role) VALUES
(1, 'Admin TCPhone', 'admin', '$2y$10$MYFjSpZuwjTawW7eLDF5du64JrhbJdJX637Y33kg.jJlEULkNScHa', 'Jl. Teknik Kimia, Keputih, Sukolilo, Surabaya', 'admin'),
(2, 'Irsyad', 'irsyad', '$2y$10$x4OJWrC3X44L7DKLkr4e8.iMRP4Tp8Ty5Hrq9boZZr4KyCJbM6dRe', 'Jl. Arif Rahman Hakim, Sukolilo, Surabaya', 'pembeli'),
(3, 'Garda', 'garda', '$2y$10$fF96hPRtAo2z7MTVZ6Qpwucfo2jsVY2Yh7xQGS6scb.zdH.MmxHg6', 'Jl. Raya Darmo, Wonokromo, Surabaya', 'pembeli');

-- Katalog awal smartphone
INSERT IGNORE INTO products (id, merk, warna, tipe, harga, spesifikasi, stok, gambar) VALUES
(
    1,
    'Samsung',
    'Abu-abu',
    'Galaxy S24 Ultra',
    19999000,
    JSON_OBJECT(
        'desc', 'Smartphone flagship dengan S-Pen terintegrasi, kamera 200MP, dan layar Dynamic AMOLED 2X.',
        'storage', JSON_ARRAY('256GB', '512GB', '1TB'),
        'colors', JSON_ARRAY('Abu-abu', 'Hitam', 'Ungu'),
        'layar', '6.8 inci Dynamic AMOLED 2X 120Hz',
        'chipset', 'Snapdragon 8 Gen 3 for Galaxy',
        'kamera', '200MP + 50MP + 12MP + 10MP',
        'baterai', '5000 mAh'
    ),
    12,
    '/images/galaxy-s24-ultra.jpg'
),
(
    2,
    'Apple',
    'Biru',
    'iPhone 15 Pro',
    20999000,
    JSON_OBJECT(
        'desc', 'Desain titanium kelas dirgantara dengan chip A17 Pro dan kamera Pro 48MP.',
        'storage', JSON_ARRAY('128GB', '256GB', '512GB'),
        'colors', JSON_ARRAY('Biru', 'Hitam', 'Silver'),
        'layar', '6.1 inci Super Retina XDR OLED 120Hz',
        'chipset', 'Apple A17 Pro',
        'kamera', '48MP + 12MP + 12MP',
        'baterai', '3274 mAh'
    ),
    4,
    '/images/iphone-15-pro.jpg'
),
(
    3,
    'Xiaomi',
    'Hitam',
    'Xiaomi 14',
    11999000,
    JSON_OBJECT(
        'desc', 'Kolaborasi optik Leica Summilux dengan performa Snapdragon 8 Gen 3.',
        'storage', JSON_ARRAY('256GB', '512GB'),
        'colors', JSON_ARRAY('Hitam', 'Hijau', 'Silver'),
        'layar', '6.36 inci LTPO OLED 120Hz',
        'chipset', 'Snapdragon 8 Gen 3',
        'kamera', '50MP + 50MP + 50MP Leica',
        'baterai', '4610 mAh'
    ),
    15,
    '/images/xiaomi-14.jpg'
),
(
    4,
    'Oppo',
    'Silver',
    'Reno 11 Pro',
    8999000,
    JSON_OBJECT(
        'desc', 'Kamera portrait telefoto profesional dengan pengisian daya super cepat SUPERVOOC.',
        'storage', JSON_ARRAY('256GB', '512GB'),
        'colors', JSON_ARRAY('Silver', 'Abu-abu'),
        'layar', '6.7 inci AMOLED 120Hz',
        'chipset', 'MediaTek Dimensity 8200',
        'kamera', '50MP + 32MP + 8MP',
        'baterai', '4600 mAh'
    ),
    3,
    '/images/oppo-reno-11-pro.jpg'
);

-- Contoh transaksi awal
INSERT IGNORE INTO transactions (id, invoice_code, user_id, nama_penerima, alamat_pengiriman, kurir, metode_pembayaran, ongkir, total_harga, status) VALUES
(1, 'INV-2026-001', 2, 'Irsyad', 'Jl. Arif Rahman Hakim, Sukolilo, Surabaya', 'JNE Regular (Gratis)', 'Transfer Bank (Virtual Account)', 0, 19999000, 'Diproses'),
(2, 'INV-2026-002', 3, 'Garda', 'Jl. Raya Darmo, Wonokromo, Surabaya', 'JNE Regular (Gratis)', 'QRIS', 0, 20999000, 'Dikirim');

INSERT IGNORE INTO transaction_items (id, transaction_id, product_id, product_name, warna, storage, harga_satuan, qty, subtotal) VALUES
(1, 1, 1, 'Samsung Galaxy S24 Ultra', 'Abu-abu', '256GB', 19999000, 1, 19999000),
(2, 2, 2, 'Apple iPhone 15 Pro', 'Biru', '256GB', 20999000, 1, 20999000);
