-- Pilih schema target terlebih dahulu:
-- Railway : USE railway;
-- Lokal   : USE tcphone;

CREATE TABLE IF NOT EXISTS categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(60) NOT NULL UNIQUE,
    slug VARCHAR(80) NOT NULL UNIQUE,
    deskripsi VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tambahkan kolom category_id jika belum ada
SET @has_col := (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'products'
      AND COLUMN_NAME = 'category_id'
);
SET @sql := IF(
    @has_col = 0,
    'ALTER TABLE products ADD COLUMN category_id INT UNSIGNED NULL AFTER id',
    'SELECT "Kolom category_id sudah ada"'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Tambahkan index jika belum ada
SET @has_idx := (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'products'
      AND INDEX_NAME = 'idx_products_category'
);
SET @sql := IF(
    @has_idx = 0,
    'ALTER TABLE products ADD INDEX idx_products_category (category_id)',
    'SELECT "Index idx_products_category sudah ada"'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Tambahkan foreign key ON DELETE SET NULL jika belum ada
SET @has_fk := (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'products'
      AND CONSTRAINT_NAME = 'fk_products_category'
      AND CONSTRAINT_TYPE = 'FOREIGN KEY'
);
SET @sql := IF(
    @has_fk = 0,
    'ALTER TABLE products ADD CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE',
    'SELECT "FK fk_products_category sudah ada"'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Seed kategori awal
INSERT IGNORE INTO categories (id, nama, slug, deskripsi) VALUES
(1, 'Flagship', 'flagship', 'Smartphone kelas atas dengan spesifikasi dan kamera terbaik'),
(2, 'Mid-Range', 'mid-range', 'Smartphone kelas menengah dengan performa dan fitur seimbang'),
(3, 'Entry-Level', 'entry-level', 'Smartphone terjangkau untuk kebutuhan harian'),
(4, 'Gaming', 'gaming', 'Smartphone performa tinggi dengan layar refresh rate cepat'),
(5, 'Foldable', 'foldable', 'Smartphone layar lipat modern');

-- Petakan produk bawaan ke kategori (hanya jika category_id masih NULL)
UPDATE products SET category_id = 1 WHERE id IN (1, 2, 3) AND category_id IS NULL;
UPDATE products SET category_id = 2 WHERE id = 4 AND category_id IS NULL;
