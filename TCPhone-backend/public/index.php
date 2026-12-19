<?php

error_reporting(E_ALL);
ini_set('display_errors', '0');

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/CategoryController.php';
require_once __DIR__ . '/../controllers/ProductController.php';
require_once __DIR__ . '/../controllers/TransactionController.php';

$config = require __DIR__ . '/../config/config.php';

// CORS
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = $config['allowed_origins'] ?? [];

if ($origin !== '') {
    if (in_array('*', $allowedOrigins, true)) {
        header('Access-Control-Allow-Origin: *');
    } elseif (in_array($origin, $allowedOrigins, true)) {
        header("Access-Control-Allow-Origin: {$origin}");
        header('Vary: Origin');
    }
}

header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Max-Age: 86400');

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$rawPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = '/' . trim($rawPath, '/');

try {
    // Info & health check
    if ($method === 'GET' && $path === '/') {
        successResponse(['service' => 'TCPhone API', 'version' => '1.1'], 'API aktif.');
    }

    if ($method === 'GET' && $path === '/health') {
        $db = getDb();
        $db->query('SELECT 1');
        successResponse(['database' => 'connected'], 'OK');
    }

    $db = getDb();

    // Auth / Users
    if ($method === 'POST' && $path === '/users/register') {
        (new AuthController($db))->register();
    }
    if ($method === 'POST' && $path === '/users/login') {
        (new AuthController($db))->login();
    }
    if ($method === 'GET' && $path === '/users/me') {
        (new AuthController($db))->me();
    }

    // Categories
    if ($method === 'GET' && ($path === '/categories' || $path === '/admin/categories')) {
        (new CategoryController($db))->index();
    }
    if ($method === 'GET' && preg_match('#^/categories/(\d+)$#', $path, $matches)) {
        (new CategoryController($db))->show((int)$matches[1]);
    }
    if ($method === 'POST' && $path === '/admin/category') {
        (new CategoryController($db))->store();
    }
    if (($method === 'PUT' || $method === 'PATCH') && preg_match('#^/admin/category/(\d+)$#', $path, $matches)) {
        (new CategoryController($db))->update((int)$matches[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/category/(\d+)$#', $path, $matches)) {
        (new CategoryController($db))->destroy((int)$matches[1]);
    }

    // Products
    if ($method === 'GET' && $path === '/admin/products') {
        (new ProductController($db))->index();
    }
    if ($method === 'GET' && preg_match('#^/admin/products/(\d+)$#', $path, $matches)) {
        (new ProductController($db))->show((int)$matches[1]);
    }
    if ($method === 'POST' && $path === '/admin/product') {
        (new ProductController($db))->store();
    }
    if (($method === 'PUT' || $method === 'PATCH') && preg_match('#^/admin/product/(\d+)$#', $path, $matches)) {
        (new ProductController($db))->update((int)$matches[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/product/(\d+)$#', $path, $matches)) {
        (new ProductController($db))->destroy((int)$matches[1]);
    }

    // Transactions
    if ($method === 'GET' && $path === '/transactions') {
        (new TransactionController($db))->index(false);
    }
    if ($method === 'POST' && $path === '/transactions') {
        (new TransactionController($db))->store();
    }
    if ($method === 'GET' && preg_match('#^/transactions/(\d+)$#', $path, $matches)) {
        (new TransactionController($db))->show((int)$matches[1]);
    }
    if ($method === 'POST' && preg_match('#^/transactions/(\d+)/pay$#', $path, $matches)) {
        (new TransactionController($db))->pay((int)$matches[1]);
    }
    if ($method === 'GET' && $path === '/admin/transactions') {
        (new TransactionController($db))->index(true);
    }
    if (($method === 'PUT' || $method === 'PATCH') && preg_match('#^/admin/transactions/(\d+)/status$#', $path, $matches)) {
        (new TransactionController($db))->updateStatus((int)$matches[1]);
    }

    errorResponse('Endpoint tidak ditemukan.', 404);
} catch (Throwable $e) {
    error_log('[TCPhone API Error] ' . $e->getMessage());
    errorResponse('Terjadi kesalahan internal pada server.', 500);
}
