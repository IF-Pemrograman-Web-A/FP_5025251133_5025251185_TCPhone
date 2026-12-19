<?php
$dbUrl = getenv('MYSQL_URL') ?: '';
$parsed = $dbUrl ? parse_url($dbUrl) : [];

$jwtSecret = getenv('JWT_SECRET');
if (!$jwtSecret) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'JWT_SECRET belum dikonfigurasi']);
    exit;
}

return [
    'db' => [
        'host' => getenv('MYSQLHOST') ?: ($parsed['host'] ?? '127.0.0.1'),
        'port' => getenv('MYSQLPORT') ?: (string)($parsed['port'] ?? '3306'),
        'name' => getenv('MYSQLDATABASE') ?: ltrim($parsed['path'] ?? '/tcphone', '/'),
        'user' => getenv('MYSQLUSER') ?: ($parsed['user'] ?? 'root'),
        'pass' => getenv('MYSQLPASSWORD') ?: ($parsed['pass'] ?? ''),
    ],
    'jwt_secret' => $jwtSecret,
    'allowed_origins' => array_filter(array_map(
        'trim',
        explode(',', getenv('ALLOWED_ORIGINS') ?: 'http://localhost:5173')
    )),
];
