<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap.php';

if (gtc_method() !== 'POST') {
    gtc_error('Method not allowed.', 405);
}

$_SESSION = [];

if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires' => time() - 42000,
        'path' => $params['path'] ?? '/',
        'domain' => $params['domain'] ?? '',
        'secure' => (bool) ($params['secure'] ?? false),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

session_destroy();

gtc_ok(['logged_out' => true]);
