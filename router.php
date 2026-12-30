<?php
declare(strict_types=1);

/**
 * Router for PHP's built-in server during local development:
 *   php -S 127.0.0.1:8080 router.php
 *
 * Vite proxies /api and /uploads to this server.
 */

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
$file = __DIR__ . $uri;

if ($uri !== '/' && is_file($file)) {
    return false;
}

if (str_starts_with($uri, '/api/') || str_starts_with($uri, '/uploads/')) {
    http_response_code(404);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Not found.']);
    return true;
}

http_response_code(404);
echo 'Not found';
return true;
