<?php

class CategoryController
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function index(): never
    {
        $sql = 'SELECT c.id, c.nama, c.slug, c.deskripsi, c.created_at, c.updated_at,
                       COUNT(p.id) AS total_produk
                FROM categories c
                LEFT JOIN products p ON p.category_id = c.id
                GROUP BY c.id, c.nama, c.slug, c.deskripsi, c.created_at, c.updated_at
                ORDER BY c.nama ASC, c.id ASC';

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll();

        $categories = array_map(fn(array $row): array => $this->formatCategory($row), $rows);
        successResponse($categories, 'Daftar kategori berhasil diambil.');
    }

    public function show(int $id): never
    {
        $row = $this->findById($id);
        if (!$row) {
            errorResponse('Kategori tidak ditemukan.', 404);
        }

        successResponse($this->formatCategory($row), 'Detail kategori berhasil diambil.');
    }

    public function store(): never
    {
        requireAdmin();
        $input = getJsonInput();

        $nama = trim((string)($input['nama'] ?? ''));
        $rawSlug = trim((string)($input['slug'] ?? ''));
        $slug = $this->slugify($rawSlug !== '' ? $rawSlug : $nama);
        $deskripsi = trim((string)($input['deskripsi'] ?? ''));

        $errors = $this->validateFields($nama, $slug, $deskripsi);
        if (!empty($errors)) {
            errorResponse('Validasi kategori gagal.', 422, $errors);
        }

        if ($this->existsDuplicate($nama, $slug)) {
            errorResponse('Nama atau slug kategori sudah digunakan.', 409);
        }

        $stmt = $this->db->prepare(
            'INSERT INTO categories (nama, slug, deskripsi) VALUES (?, ?, ?)'
        );
        $stmt->execute([
            $nama,
            $slug,
            $deskripsi !== '' ? $deskripsi : null,
        ]);

        $newId = (int)$this->db->lastInsertId();
        $created = $this->findById($newId);

        successResponse($this->formatCategory($created), 'Kategori berhasil ditambahkan.', 201);
    }

    public function update(int $id): never
    {
        requireAdmin();
        $existing = $this->findById($id);
        if (!$existing) {
            errorResponse('Kategori tidak ditemukan.', 404);
        }

        $input = getJsonInput();

        $nama = array_key_exists('nama', $input)
            ? trim((string)$input['nama'])
            : (string)$existing['nama'];

        if (array_key_exists('slug', $input)) {
            $rawSlug = trim((string)$input['slug']);
            $slug = $this->slugify($rawSlug !== '' ? $rawSlug : $nama);
        } elseif (array_key_exists('nama', $input)) {
            $slug = $this->slugify($nama);
        } else {
            $slug = (string)$existing['slug'];
        }

        $deskripsi = array_key_exists('deskripsi', $input)
            ? trim((string)$input['deskripsi'])
            : (string)($existing['deskripsi'] ?? '');

        $errors = $this->validateFields($nama, $slug, $deskripsi);
        if (!empty($errors)) {
            errorResponse('Validasi kategori gagal.', 422, $errors);
        }

        if ($this->existsDuplicate($nama, $slug, $id)) {
            errorResponse('Nama atau slug kategori sudah digunakan.', 409);
        }

        $stmt = $this->db->prepare(
            'UPDATE categories SET nama = ?, slug = ?, deskripsi = ? WHERE id = ?'
        );
        $stmt->execute([
            $nama,
            $slug,
            $deskripsi !== '' ? $deskripsi : null,
            $id,
        ]);

        $updated = $this->findById($id);
        successResponse($this->formatCategory($updated), 'Kategori berhasil diperbarui.');
    }

    public function destroy(int $id): never
    {
        requireAdmin();
        $stmt = $this->db->prepare('DELETE FROM categories WHERE id = ?');
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            errorResponse('Kategori tidak ditemukan.', 404);
        }

        successResponse(['id' => $id], 'Kategori berhasil dihapus. Produk terkait kini menjadi Tanpa Kategori.');
    }

    private function findById(int $id): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT c.id, c.nama, c.slug, c.deskripsi, c.created_at, c.updated_at,
                    COUNT(p.id) AS total_produk
             FROM categories c
             LEFT JOIN products p ON p.category_id = c.id
             WHERE c.id = ?
             GROUP BY c.id, c.nama, c.slug, c.deskripsi, c.created_at, c.updated_at
             LIMIT 1'
        );
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    private function existsDuplicate(string $nama, string $slug, ?int $excludeId = null): bool
    {
        if ($excludeId !== null) {
            $stmt = $this->db->prepare(
                'SELECT id FROM categories WHERE (nama = ? OR slug = ?) AND id <> ? LIMIT 1'
            );
            $stmt->execute([$nama, $slug, $excludeId]);
        } else {
            $stmt = $this->db->prepare(
                'SELECT id FROM categories WHERE nama = ? OR slug = ? LIMIT 1'
            );
            $stmt->execute([$nama, $slug]);
        }

        return (bool)$stmt->fetch();
    }

    private function validateFields(string $nama, string $slug, string $deskripsi): array
    {
        $errors = [];

        if ($nama === '' || strlen($nama) > 60) {
            $errors['nama'] = 'Nama kategori wajib diisi (maksimal 60 karakter).';
        }
        if ($slug === '' || strlen($slug) > 80) {
            $errors['slug'] = 'Slug kategori tidak valid (maksimal 80 karakter).';
        }
        if (strlen($deskripsi) > 255) {
            $errors['deskripsi'] = 'Deskripsi maksimal 255 karakter.';
        }

        return $errors;
    }

    private function slugify(string $text): string
    {
        $slug = strtolower(trim($text));
        $slug = (string)preg_replace('/[^a-z0-9]+/', '-', $slug);
        $slug = trim($slug, '-');

        return $slug !== '' ? substr($slug, 0, 80) : '';
    }

    private function formatCategory(array $row): array
    {
        return [
            'id' => (int)$row['id'],
            'nama' => (string)$row['nama'],
            'slug' => (string)$row['slug'],
            'deskripsi' => (string)($row['deskripsi'] ?? ''),
            'total_produk' => (int)($row['total_produk'] ?? 0),
        ];
    }
}
