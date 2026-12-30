<?php
declare(strict_types=1);

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'ok' => false,
        'error' => 'API is not configured. Copy api/config.example.php to api/config.php.',
    ]);
    exit;
}

/** @var array $config */
$config = require $configFile;

require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';

gtc_send_cors_headers($config);
gtc_start_session($config);

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
