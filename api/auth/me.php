<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap.php';

if (gtc_method() !== 'GET') {
    gtc_error('Method not allowed.', 405);
}

$admin = gtc_require_admin();

gtc_ok([
    'id' => (int) $admin['id'],
    'email' => $admin['email'],
    'created_at' => $admin['created_at'],
]);
