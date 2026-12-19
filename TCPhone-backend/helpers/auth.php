<?php

function base64UrlEncode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string|false
{
    $remainder = strlen($data) % 4;
    if ($remainder !== 0) {
        $data .= str_repeat('=', 4 - $remainder);
    }

    return base64_decode(strtr($data, '-_', '+/'), true);
}

function getJwtSecret(): string
{
    static $secret = null;
    if ($secret === null) {
        $cfg = require __DIR__ . '/../config/config.php';
        if (empty($cfg['jwt_secret'])) {
            throw new RuntimeException('JWT_SECRET belum dikonfigurasi.');
        }
        $secret = (string)$cfg['jwt_secret'];
    }

    return $secret;
}


function generateJwt(array $claims, int $ttlSeconds = 604800): string
{
    $now = time();
    $header = ['alg' => 'HS256', 'typ' => 'JWT'];
    $payload = array_merge($claims, [
        'iat' => $now,
        'exp' => $now + $ttlSeconds,
    ]);

    $headerB64 = base64UrlEncode((string)json_encode($header));
    $payloadB64 = base64UrlEncode((string)json_encode($payload));
    $signature = hash_hmac('sha256', $headerB64 . '.' . $payloadB64, getJwtSecret(), true);

    return $headerB64 . '.' . $payloadB64 . '.' . base64UrlEncode($signature);
}

function verifyJwt(string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }

    [$headerB64, $payloadB64, $sigB64] = $parts;

    $headerRaw = base64UrlDecode($headerB64);
    if ($headerRaw === false) {
        return null;
    }

    $header = json_decode($headerRaw, true);
    if (!is_array($header) || ($header['alg'] ?? '') !== 'HS256') {
        return null;
    }

    $expectedSig = base64UrlEncode(
        hash_hmac('sha256', $headerB64 . '.' . $payloadB64, getJwtSecret(), true)
    );
    if (!hash_equals($expectedSig, $sigB64)) {
        return null;
    }

    $payloadRaw = base64UrlDecode($payloadB64);
    if ($payloadRaw === false) {
        return null;
    }

    $payload = json_decode($payloadRaw, true);
    if (!is_array($payload)) {
        return null;
    }

    $exp = $payload['exp'] ?? null;
    if (!is_int($exp) && !ctype_digit((string)$exp)) {
        return null;
    }

    if ((int)$exp < time()) {
        return null;
    }

    return $payload;
}

function getBearerToken(): ?string
{
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';

    if ($authHeader === '' && function_exists('getallheaders')) {
        foreach (getallheaders() as $name => $value) {
            if (strcasecmp((string)$name, 'Authorization') === 0) {
                $authHeader = (string)$value;
                break;
            }
        }
    }

    if ($authHeader !== '' && preg_match('/^Bearer\s+(\S+)$/i', trim($authHeader), $matches)) {
        return $matches[1];
    }

    return null;
}

function requireAuth(): array
{
    $token = getBearerToken();
    if ($token === null) {
        errorResponse('Token autentikasi tidak ditemukan. Silakan login terlebih dahulu.', 401);
    }

    $claims = verifyJwt($token);
    if ($claims === null || !isset($claims['sub'])) {
        errorResponse('Token tidak valid atau sudah kedaluwarsa.', 401);
    }

    return $claims;
}

function requireAdmin(): array
{
    $claims = requireAuth();
    if (($claims['role'] ?? '') !== 'admin') {
        errorResponse('Akses ditolak. Endpoint ini khusus admin.', 403);
    }

    return $claims;
}
