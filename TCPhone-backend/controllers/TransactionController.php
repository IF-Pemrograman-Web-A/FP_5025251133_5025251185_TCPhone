<?php

class TransactionController
{
    private const STORAGE_SURCHARGE = 1500000;
    private const ALLOWED_STATUSES = ['pending', 'paid', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];
    private const STOCK_DEDUCTED_STATUSES = ['paid', 'Diproses', 'Dikirim', 'Selesai'];

    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function index(bool $adminView = false): never
    {
        $claims = $adminView ? requireAdmin() : requireAuth();

        if ($adminView) {
            $sql = 'SELECT t.id, t.invoice_code, t.user_id, u.nama AS pelanggan,
                           t.nama_penerima, t.alamat_pengiriman, t.kurir,
                           t.metode_pembayaran, t.ongkir, t.total_harga,
                           t.status, t.created_at
                    FROM transactions t
                    JOIN users u ON u.id = t.user_id';
            $params = [];
            if (!empty($_GET['status']) && in_array($_GET['status'], self::ALLOWED_STATUSES, true)) {
                $sql .= ' WHERE t.status = ?';
                $params[] = (string)$_GET['status'];
            }
            $sql .= ' ORDER BY t.created_at DESC, t.id DESC';
        } else {
            $sql = 'SELECT t.id, t.invoice_code, t.user_id, u.nama AS pelanggan,
                           t.nama_penerima, t.alamat_pengiriman, t.kurir,
                           t.metode_pembayaran, t.ongkir, t.total_harga,
                           t.status, t.created_at
                    FROM transactions t
                    JOIN users u ON u.id = t.user_id
                    WHERE t.user_id = ?';
            $params = [(int)$claims['sub']];
            if (!empty($_GET['status']) && in_array($_GET['status'], self::ALLOWED_STATUSES, true)) {
                $sql .= ' AND t.status = ?';
                $params[] = (string)$_GET['status'];
            }
            $sql .= ' ORDER BY t.created_at DESC, t.id DESC';
        }

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        $transactions = $this->attachItems($rows);
        successResponse($transactions, 'Daftar transaksi berhasil diambil.');
    }

    public function show(int $id): never
    {
        $claims = requireAuth();

        $stmt = $this->db->prepare(
            'SELECT t.id, t.invoice_code, t.user_id, u.nama AS pelanggan,
                    t.nama_penerima, t.alamat_pengiriman, t.kurir,
                    t.metode_pembayaran, t.ongkir, t.total_harga,
                    t.status, t.created_at
             FROM transactions t
             JOIN users u ON u.id = t.user_id
             WHERE t.id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        if (!$row) {
            errorResponse('Transaksi tidak ditemukan.', 404);
        }

        $isOwner = (int)$row['user_id'] === (int)$claims['sub'];
        $isAdmin = ($claims['role'] ?? '') === 'admin';
        if (!$isOwner && !$isAdmin) {
            errorResponse('Akses ditolak.', 403);
        }

        $result = $this->attachItems([$row])[0];
        successResponse($result, 'Detail transaksi berhasil diambil.');
    }

    public function store(): never
    {
        $claims = requireAuth();
        $userId = (int)$claims['sub'];
        $input = getJsonInput();

        $itemsInput = $input['items'] ?? null;
        if (!is_array($itemsInput) || empty($itemsInput)) {
            errorResponse('Daftar item pesanan wajib diisi.', 422);
        }

        $userStmt = $this->db->prepare('SELECT nama, alamat FROM users WHERE id = ? LIMIT 1');
        $userStmt->execute([$userId]);
        $user = $userStmt->fetch();
        if (!$user) {
            errorResponse('Pengguna tidak ditemukan.', 404);
        }

        $namaPenerima = trim((string)($input['nama_penerima'] ?? $user['nama']));
        $alamatPengiriman = trim((string)($input['alamat_pengiriman'] ?? $user['alamat']));
        $kurir = trim((string)($input['kurir'] ?? 'JNE Regular (Gratis)'));
        $metodePembayaran = trim((string)($input['metode_pembayaran'] ?? 'Transfer Bank (Virtual Account)'));

        if ($namaPenerima === '' || $alamatPengiriman === '') {
            errorResponse('Nama penerima dan alamat pengiriman wajib diisi.', 422);
        }

        $ongkir = $this->resolveShippingCost($kurir);

        $this->db->beginTransaction();
        try {
            $preparedItems = [];
            $itemsTotal = 0;

            $prodStmt = $this->db->prepare(
                'SELECT id, merk, tipe, warna, harga, spesifikasi, stok
                 FROM products WHERE id = ? LIMIT 1'
            );

            foreach ($itemsInput as $item) {
                $productId = (int)($item['product_id'] ?? $item['id'] ?? 0);
                $qty = (int)($item['qty'] ?? 0);

                if ($productId <= 0 || $qty <= 0) {
                    $this->db->rollBack();
                    errorResponse('Setiap item harus memiliki product_id dan qty > 0.', 422);
                }

                $prodStmt->execute([$productId]);
                $product = $prodStmt->fetch();
                if (!$product) {
                    $this->db->rollBack();
                    errorResponse("Produk dengan ID {$productId} tidak ditemukan.", 404);
                }

                if ((int)$product['stok'] < $qty) {
                    $this->db->rollBack();
                    errorResponse("Stok {$product['tipe']} tidak mencukupi (sisa {$product['stok']}).", 409);
                }

                $spec = is_string($product['spesifikasi'])
                    ? (json_decode($product['spesifikasi'], true) ?: [])
                    : [];
                $storageOptions = (isset($spec['storage']) && is_array($spec['storage']))
                    ? array_values($spec['storage'])
                    : [];

                $selectedStorage = isset($item['storage']) ? trim((string)$item['storage']) : ($storageOptions[0] ?? null);
                $selectedWarna = isset($item['warna']) && trim((string)$item['warna']) !== ''
                    ? trim((string)$item['warna'])
                    : (string)$product['warna'];

                $extra = 0;
                if ($selectedStorage !== null && !empty($storageOptions)) {
                    $idx = array_search($selectedStorage, $storageOptions, true);
                    if ($idx !== false && $idx > 0) {
                        $extra = $idx * self::STORAGE_SURCHARGE;
                    }
                }

                $hargaSatuan = (int)$product['harga'] + $extra;
                $subtotal = $hargaSatuan * $qty;
                $itemsTotal += $subtotal;

                $preparedItems[] = [
                    'product_id' => $productId,
                    'product_name' => trim($product['merk'] . ' ' . $product['tipe']),
                    'warna' => $selectedWarna,
                    'storage' => $selectedStorage,
                    'harga_satuan' => $hargaSatuan,
                    'qty' => $qty,
                    'subtotal' => $subtotal,
                ];
            }

            $totalHarga = $itemsTotal + $ongkir;
            $invoiceCode = sprintf('INV-%s-%s', date('Ymd'), strtoupper(bin2hex(random_bytes(3))));

            $txStmt = $this->db->prepare(
                'INSERT INTO transactions
                 (invoice_code, user_id, nama_penerima, alamat_pengiriman, kurir, metode_pembayaran, ongkir, total_harga, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $txStmt->execute([
                $invoiceCode,
                $userId,
                $namaPenerima,
                $alamatPengiriman,
                $kurir,
                $metodePembayaran,
                $ongkir,
                $totalHarga,
                'pending',
            ]);
            $txId = (int)$this->db->lastInsertId();

            $itemStmt = $this->db->prepare(
                'INSERT INTO transaction_items
                 (transaction_id, product_id, product_name, warna, storage, harga_satuan, qty, subtotal)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
            );
            foreach ($preparedItems as $pi) {
                $itemStmt->execute([
                    $txId,
                    $pi['product_id'],
                    $pi['product_name'],
                    $pi['warna'],
                    $pi['storage'],
                    $pi['harga_satuan'],
                    $pi['qty'],
                    $pi['subtotal'],
                ]);
            }

            $this->db->commit();

            successResponse([
                'id' => $txId,
                'invoice_code' => $invoiceCode,
                'user_id' => $userId,
                'nama_penerima' => $namaPenerima,
                'alamat_pengiriman' => $alamatPengiriman,
                'kurir' => $kurir,
                'metode_pembayaran' => $metodePembayaran,
                'ongkir' => $ongkir,
                'total_harga' => $totalHarga,
                'status' => 'pending',
                'items' => $preparedItems,
            ], 'Pesanan berhasil dibuat. Silakan selesaikan pembayaran.', 201);
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }

    public function pay(int $id): never
    {
        $claims = requireAuth();

        $this->db->beginTransaction();
        try {
            $stmt = $this->db->prepare(
                'SELECT id, user_id, status FROM transactions WHERE id = ? FOR UPDATE'
            );
            $stmt->execute([$id]);
            $tx = $stmt->fetch();

            if (!$tx) {
                $this->db->rollBack();
                errorResponse('Transaksi tidak ditemukan.', 404);
            }

            $isOwner = (int)$tx['user_id'] === (int)$claims['sub'];
            $isAdmin = ($claims['role'] ?? '') === 'admin';
            if (!$isOwner && !$isAdmin) {
                $this->db->rollBack();
                errorResponse('Akses ditolak.', 403);
            }

            if ((string)$tx['status'] !== 'pending') {
                $this->db->rollBack();
                errorResponse('Transaksi ini tidak dalam status menunggu pembayaran (pending).', 409);
            }

            $this->deductStockForTransaction($id);

            $upd = $this->db->prepare('UPDATE transactions SET status = ? WHERE id = ?');
            $upd->execute(['paid', $id]);

            $this->db->commit();
            successResponse(['id' => $id, 'status' => 'paid'], 'Pembayaran berhasil! Stok produk telah dikurangi.');
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }

    public function updateStatus(int $id): never
    {
        requireAdmin();
        $input = getJsonInput();
        $status = trim((string)($input['status'] ?? ''));

        if (!in_array($status, self::ALLOWED_STATUSES, true)) {
            errorResponse(
                'Status tidak valid. Pilihan: ' . implode(', ', self::ALLOWED_STATUSES),
                422
            );
        }

        $this->db->beginTransaction();
        try {
            $stmt = $this->db->prepare('SELECT status FROM transactions WHERE id = ? FOR UPDATE');
            $stmt->execute([$id]);
            $current = $stmt->fetch();

            if (!$current) {
                $this->db->rollBack();
                errorResponse('Transaksi tidak ditemukan.', 404);
            }

            $prevStatus = (string)$current['status'];
            $wasDeducted = in_array($prevStatus, self::STOCK_DEDUCTED_STATUSES, true);
            $willDeduct = in_array($status, self::STOCK_DEDUCTED_STATUSES, true);

            if (!$wasDeducted && $willDeduct) {
                $this->deductStockForTransaction($id);
            } elseif ($wasDeducted && ($status === 'Dibatalkan' || $status === 'pending')) {
                $this->restoreStockForTransaction($id);
            }

            $upd = $this->db->prepare('UPDATE transactions SET status = ? WHERE id = ?');
            $upd->execute([$status, $id]);

            $this->db->commit();
            successResponse(['id' => $id, 'status' => $status], 'Status pesanan berhasil diperbarui.');
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }

    private function deductStockForTransaction(int $txId): void
    {
        $itemsStmt = $this->db->prepare(
            'SELECT product_id, product_name, qty FROM transaction_items WHERE transaction_id = ? AND product_id IS NOT NULL'
        );
        $itemsStmt->execute([$txId]);
        $items = $itemsStmt->fetchAll();

        $prodStmt = $this->db->prepare('SELECT stok, tipe FROM products WHERE id = ? FOR UPDATE');
        $stockStmt = $this->db->prepare('UPDATE products SET stok = stok - ? WHERE id = ?');

        foreach ($items as $item) {
            $productId = (int)$item['product_id'];
            $qty = (int)$item['qty'];

            $prodStmt->execute([$productId]);
            $product = $prodStmt->fetch();
            if (!$product) {
                $this->db->rollBack();
                errorResponse("Produk {$item['product_name']} sudah tidak tersedia.", 409);
            }
            if ((int)$product['stok'] < $qty) {
                $this->db->rollBack();
                errorResponse("Stok {$product['tipe']} tidak mencukupi (sisa {$product['stok']}).", 409);
            }
            $stockStmt->execute([$qty, $productId]);
        }
    }

    private function restoreStockForTransaction(int $txId): void
    {
        $itemsStmt = $this->db->prepare(
            'SELECT product_id, qty FROM transaction_items WHERE transaction_id = ? AND product_id IS NOT NULL'
        );
        $itemsStmt->execute([$txId]);
        $restoreStmt = $this->db->prepare('UPDATE products SET stok = stok + ? WHERE id = ?');

        foreach ($itemsStmt->fetchAll() as $item) {
            $restoreStmt->execute([(int)$item['qty'], (int)$item['product_id']]);
        }
    }

    private function resolveShippingCost(string $kurir): int
    {
        if (stripos($kurir, 'SiCepat') !== false) {
            return 25000;
        }
        if (stripos($kurir, 'J&T') !== false) {
            return 20000;
        }
        return 0;
    }

    private function attachItems(array $transactions): array
    {
        if (empty($transactions)) {
            return [];
        }

        $ids = array_map(fn(array $t): int => (int)$t['id'], $transactions);
        $placeholders = implode(',', array_fill(0, count($ids), '?'));

        $stmt = $this->db->prepare(
            "SELECT transaction_id, product_id, product_name, warna, storage, harga_satuan, qty, subtotal
             FROM transaction_items
             WHERE transaction_id IN ({$placeholders})
             ORDER BY id ASC"
        );
        $stmt->execute($ids);

        $grouped = [];
        foreach ($stmt->fetchAll() as $item) {
            $txId = (int)$item['transaction_id'];
            $grouped[$txId][] = [
                'product_id' => $item['product_id'] !== null ? (int)$item['product_id'] : null,
                'product_name' => (string)$item['product_name'],
                'warna' => $item['warna'],
                'storage' => $item['storage'],
                'harga_satuan' => (int)$item['harga_satuan'],
                'qty' => (int)$item['qty'],
                'subtotal' => (int)$item['subtotal'],
            ];
        }

        $result = [];
        foreach ($transactions as $tx) {
            $txId = (int)$tx['id'];
            $result[] = [
                'id' => $txId,
                'invoice_code' => (string)$tx['invoice_code'],
                'user_id' => (int)$tx['user_id'],
                'pelanggan' => (string)$tx['pelanggan'],
                'nama_penerima' => (string)$tx['nama_penerima'],
                'alamat_pengiriman' => (string)$tx['alamat_pengiriman'],
                'kurir' => (string)$tx['kurir'],
                'metode_pembayaran' => (string)$tx['metode_pembayaran'],
                'ongkir' => (int)$tx['ongkir'],
                'total_harga' => (int)$tx['total_harga'],
                'status' => (string)$tx['status'],
                'created_at' => (string)$tx['created_at'],
                'items' => $grouped[$txId] ?? [],
            ];
        }

        return $result;
    }
}
