<?php

class ProductController
{
    private const TEXT_SPEC_KEYS = ['desc', 'layar', 'chipset', 'kamera', 'baterai'];
    private const LIST_SPEC_KEYS = ['storage', 'colors'];

    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function index(): never
    {
        $conditions = [];
        $params = [];

        if (isset($_GET['category_id']) && $_GET['category_id'] !== '' && $_GET['category_id'] !== 'ALL') {
            $catParam = trim((string)$_GET['category_id']);
            if ($catParam === 'none') {
                $conditions[] = 'p.category_id IS NULL';
            } elseif (ctype_digit($catParam) && (int)$catParam > 0) {
                $conditions[] = 'p.category_id = ?';
                $params[] = (int)$catParam;
            }
        }
        if (!empty($_GET['category']) && $_GET['category'] !== 'ALL') {
            $conditions[] = 'c.slug = ?';
            $params[] = trim((string)$_GET['category']);
        }
        if (!empty($_GET['merk']) && $_GET['merk'] !== 'ALL') {
            $conditions[] = 'p.merk = ?';
            $params[] = trim((string)$_GET['merk']);
        }
        if (!empty($_GET['warna']) && $_GET['warna'] !== 'ALL') {
            $conditions[] = 'p.warna = ?';
            $params[] = trim((string)$_GET['warna']);
        }
        if (isset($_GET['min_harga']) && is_numeric($_GET['min_harga'])) {
            $conditions[] = 'p.harga >= ?';
            $params[] = max(0, (int)$_GET['min_harga']);
        }
        if (isset($_GET['max_harga']) && is_numeric($_GET['max_harga'])) {
            $conditions[] = 'p.harga <= ?';
            $params[] = max(0, (int)$_GET['max_harga']);
        }
        if (!empty($_GET['search'])) {
            $keyword = '%' . trim((string)$_GET['search']) . '%';
            $conditions[] = '(p.merk LIKE ? OR p.tipe LIKE ? OR p.warna LIKE ? OR c.nama LIKE ?)';
            $params[] = $keyword;
            $params[] = $keyword;
            $params[] = $keyword;
            $params[] = $keyword;
        }

        $sql = 'SELECT p.id, p.category_id, c.nama AS category_name, c.slug AS category_slug,
                       p.merk, p.warna, p.tipe, p.harga, p.spesifikasi, p.stok, p.gambar,
                       p.created_at, p.updated_at
                FROM products p
                LEFT JOIN categories c ON c.id = p.category_id';
        if (!empty($conditions)) {
            $sql .= ' WHERE ' . implode(' AND ', $conditions);
        }
        $sql .= ' ORDER BY p.id ASC';

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        $products = array_map(fn(array $row): array => $this->formatProduct($row), $rows);
        successResponse($products, 'Daftar produk berhasil diambil.');
    }

    public function show(int $id): never
    {
        $row = $this->findById($id);
        if (!$row) {
            errorResponse('Produk tidak ditemukan.', 404);
        }

        successResponse($this->formatProduct($row), 'Detail produk berhasil diambil.');
    }

    public function store(): never
    {
        requireAdmin();
        $input = getJsonInput();

        $merk = trim((string)($input['merk'] ?? ''));
        $tipe = trim((string)($input['tipe'] ?? ''));
        $warna = trim((string)($input['warna'] ?? ''));
        $hargaRaw = $input['harga'] ?? 0;
        $stokRaw = $input['stok'] ?? 0;
        $gambar = trim((string)($input['gambar'] ?? ''));

        $errors = $this->validateProductFields($merk, $tipe, $warna, $hargaRaw, $stokRaw, $gambar);
        $categoryId = $this->parseAndValidateCategoryId($input['category_id'] ?? null, $errors);

        if (!empty($errors)) {
            errorResponse('Validasi produk gagal.', 422, $errors);
        }

        $spec = $this->extractSpecification($input, []);
        $specJson = !empty($spec)
            ? json_encode($spec, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            : null;

        $stmt = $this->db->prepare(
            'INSERT INTO products (category_id, merk, warna, tipe, harga, spesifikasi, stok, gambar)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $categoryId,
            $merk,
            $warna,
            $tipe,
            (int)$hargaRaw,
            $specJson,
            (int)$stokRaw,
            $gambar !== '' ? $gambar : null,
        ]);

        $newId = (int)$this->db->lastInsertId();
        $created = $this->findById($newId);

        successResponse($this->formatProduct($created), 'Produk berhasil ditambahkan.', 201);
    }

    public function update(int $id): never
    {
        requireAdmin();
        $existing = $this->findById($id);
        if (!$existing) {
            errorResponse('Produk tidak ditemukan.', 404);
        }

        $input = getJsonInput();

        $merk = array_key_exists('merk', $input) ? trim((string)$input['merk']) : (string)$existing['merk'];
        $tipe = array_key_exists('tipe', $input) ? trim((string)$input['tipe']) : (string)$existing['tipe'];
        $warna = array_key_exists('warna', $input) ? trim((string)$input['warna']) : (string)$existing['warna'];
        $hargaRaw = array_key_exists('harga', $input) ? $input['harga'] : $existing['harga'];
        $stokRaw = array_key_exists('stok', $input) ? $input['stok'] : $existing['stok'];
        $gambar = array_key_exists('gambar', $input)
            ? trim((string)$input['gambar'])
            : (string)($existing['gambar'] ?? '');

        $errors = $this->validateProductFields($merk, $tipe, $warna, $hargaRaw, $stokRaw, $gambar);
        $categoryId = array_key_exists('category_id', $input)
            ? $this->parseAndValidateCategoryId($input['category_id'], $errors)
            : ($existing['category_id'] !== null ? (int)$existing['category_id'] : null);

        if (!empty($errors)) {
            errorResponse('Validasi produk gagal.', 422, $errors);
        }

        $existingSpec = $this->decodeSpec($existing['spesifikasi']);
        $spec = $this->extractSpecification($input, $existingSpec);
        $specJson = !empty($spec)
            ? json_encode($spec, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            : null;

        $stmt = $this->db->prepare(
            'UPDATE products
             SET category_id = ?, merk = ?, warna = ?, tipe = ?, harga = ?, spesifikasi = ?, stok = ?, gambar = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $categoryId,
            $merk,
            $warna,
            $tipe,
            (int)$hargaRaw,
            $specJson,
            (int)$stokRaw,
            $gambar !== '' ? $gambar : null,
            $id,
        ]);

        $updated = $this->findById($id);
        successResponse($this->formatProduct($updated), 'Produk berhasil diperbarui.');
    }

    public function destroy(int $id): never
    {
        requireAdmin();
        $stmt = $this->db->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            errorResponse('Produk tidak ditemukan.', 404);
        }

        successResponse(['id' => $id], 'Produk berhasil dihapus.');
    }

    private function findById(int $id): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT p.id, p.category_id, c.nama AS category_name, c.slug AS category_slug,
                    p.merk, p.warna, p.tipe, p.harga, p.spesifikasi, p.stok, p.gambar,
                    p.created_at, p.updated_at
             FROM products p
             LEFT JOIN categories c ON c.id = p.category_id
             WHERE p.id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    private function parseAndValidateCategoryId(mixed $raw, array &$errors): ?int
    {
        if ($raw === null || $raw === '' || $raw === 0 || $raw === '0') {
            return null;
        }

        if (!ctype_digit((string)$raw) || (int)$raw <= 0) {
            $errors['category_id'] = 'Kategori tidak valid.';
            return null;
        }

        $categoryId = (int)$raw;
        $stmt = $this->db->prepare('SELECT id FROM categories WHERE id = ? LIMIT 1');
        $stmt->execute([$categoryId]);
        if (!$stmt->fetch()) {
            $errors['category_id'] = 'Kategori yang dipilih tidak ditemukan.';
            return null;
        }

        return $categoryId;
    }

    private function validateProductFields(
        string $merk,
        string $tipe,
        string $warna,
        mixed $hargaRaw,
        mixed $stokRaw,
        string $gambar
    ): array {
        $errors = [];

        if ($merk === '' || strlen($merk) > 60) {
            $errors['merk'] = 'Merk wajib diisi (maksimal 60 karakter).';
        }
        if ($tipe === '' || strlen($tipe) > 120) {
            $errors['tipe'] = 'Tipe wajib diisi (maksimal 120 karakter).';
        }
        if ($warna === '' || strlen($warna) > 50) {
            $errors['warna'] = 'Warna wajib diisi (maksimal 50 karakter).';
        }
        if (!is_numeric($hargaRaw) || (float)$hargaRaw < 0) {
            $errors['harga'] = 'Harga harus berupa angka >= 0.';
        }
        if (!is_numeric($stokRaw) || (int)$stokRaw < 0 || floor((float)$stokRaw) != (float)$stokRaw) {
            $errors['stok'] = 'Stok harus berupa bilangan bulat >= 0.';
        }
        if ($gambar !== '') {
            if (strlen($gambar) > 255) {
                $errors['gambar'] = 'Path/URL gambar maksimal 255 karakter.';
            } elseif (
                !str_starts_with($gambar, '/') &&
                !preg_match('#^https?://#i', $gambar)
            ) {
                $errors['gambar'] = 'Gambar harus berupa path relatif (/images/...) atau URL http(s).';
            }
        }

        return $errors;
    }

    private function decodeSpec(mixed $raw): array
    {
        if (is_array($raw)) {
            return $raw;
        }
        if (is_string($raw) && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            return is_array($decoded) ? $decoded : [];
        }

        return [];
    }

    private function normalizeStringList(mixed $value): array
    {
        if (!is_array($value)) {
            return [];
        }

        $result = [];
        foreach ($value as $item) {
            $clean = trim((string)$item);
            if ($clean !== '' && !in_array($clean, $result, true)) {
                $result[] = $clean;
            }
        }

        return $result;
    }

    private function extractSpecification(array $input, array $base): array
    {
        $spec = $base;

        if (array_key_exists('spesifikasi', $input)) {
            $incoming = $input['spesifikasi'];
            if (is_array($incoming)) {
                $spec = $incoming;
            } elseif (is_string($incoming) && trim($incoming) !== '') {
                $decoded = json_decode($incoming, true);
                if (is_array($decoded)) {
                    $spec = $decoded;
                }
            } elseif ($incoming === null || $incoming === '') {
                $spec = [];
            }
        }

        foreach (self::TEXT_SPEC_KEYS as $key) {
            if (array_key_exists($key, $input)) {
                $val = trim((string)$input[$key]);
                if ($val === '') {
                    unset($spec[$key]);
                } else {
                    $spec[$key] = $val;
                }
            } elseif (array_key_exists($key, $spec)) {
                $val = trim((string)$spec[$key]);
                if ($val === '') {
                    unset($spec[$key]);
                } else {
                    $spec[$key] = $val;
                }
            }
        }

        foreach (self::LIST_SPEC_KEYS as $key) {
            if (array_key_exists($key, $input)) {
                $list = $this->normalizeStringList($input[$key]);
                if (empty($list)) {
                    unset($spec[$key]);
                } else {
                    $spec[$key] = $list;
                }
            } elseif (array_key_exists($key, $spec)) {
                $list = $this->normalizeStringList($spec[$key]);
                if (empty($list)) {
                    unset($spec[$key]);
                } else {
                    $spec[$key] = $list;
                }
            }
        }

        return $spec;
    }

    private function formatProduct(array $row): array
    {
        $spec = $this->decodeSpec($row['spesifikasi'] ?? null);
        $storage = $this->normalizeStringList($spec['storage'] ?? []);
        $colors = $this->normalizeStringList($spec['colors'] ?? []);
        $desc = isset($spec['desc']) ? trim((string)$spec['desc']) : '';

        return [
            'id' => (int)$row['id'],
            'category_id' => $row['category_id'] !== null ? (int)$row['category_id'] : null,
            'category_name' => (string)($row['category_name'] ?? ''),
            'category_slug' => (string)($row['category_slug'] ?? ''),
            'merk' => (string)$row['merk'],
            'warna' => (string)$row['warna'],
            'tipe' => (string)$row['tipe'],
            'harga' => (int)$row['harga'],
            'stok' => (int)$row['stok'],
            'gambar' => (string)($row['gambar'] ?? ''),
            'spesifikasi' => $spec,
            'desc' => $desc,
            'storage' => $storage,
            'colors' => $colors,
        ];
    }
}
