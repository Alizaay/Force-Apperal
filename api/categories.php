<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (gtc_method() !== 'GET') {
    gtc_error('Method not allowed.', 405);
}

$slug = isset($_GET['slug']) ? trim((string) $_GET['slug']) : '';

if ($slug !== '') {
    $stmt = gtc_db()->prepare('SELECT * FROM categories WHERE slug = ? LIMIT 1');
    $stmt->execute([$slug]);
    $row = $stmt->fetch();
    if (!$row) {
        gtc_error('Category not found.', 404);
    }
    gtc_ok(gtc_format_category($row));
}

$stmt = gtc_db()->query('SELECT * FROM categories ORDER BY display_order ASC, id ASC');
gtc_ok(array_map('gtc_format_category', $stmt->fetchAll()));
