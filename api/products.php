<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (gtc_method() !== 'GET') {
    gtc_error('Method not allowed.', 405);
}

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($id > 0) {
    $stmt = gtc_db()->prepare(
        'SELECT p.*, c.slug AS category_slug, c.title AS category_title
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         WHERE p.id = ?
         LIMIT 1'
    );
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        gtc_error('Product not found.', 404);
    }
    gtc_ok(gtc_format_product($row));
}

$where = ['1=1'];
$params = [];

$categorySlug = isset($_GET['category_slug']) ? trim((string) $_GET['category_slug']) : '';
if ($categorySlug !== '') {
    $where[] = 'c.slug = ?';
    $params[] = $categorySlug;
}

if (isset($_GET['featured']) && (string) $_GET['featured'] === '1') {
    $where[] = 'p.is_featured = 1';
}

$search = isset($_GET['search']) ? trim((string) $_GET['search']) : '';
if ($search !== '') {
    $where[] = '(p.title LIKE ? OR p.short_desc LIKE ? OR p.description LIKE ? OR p.moq LIKE ? OR p.fabric_details LIKE ? OR p.customization LIKE ?)';
    $like = '%' . $search . '%';
    array_push($params, $like, $like, $like, $like, $like, $like);
}

$sort = isset($_GET['sort']) ? strtolower(trim((string) $_GET['sort'])) : 'featured';
$orderBy = match ($sort) {
    'newest' => 'p.created_at DESC, p.id DESC',
    'popular' => 'p.display_order ASC, p.is_featured DESC, p.id ASC',
    default => 'p.is_featured DESC, p.display_order ASC, p.id DESC',
};

$sql = 'SELECT p.*, c.slug AS category_slug, c.title AS category_title
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id
        WHERE ' . implode(' AND ', $where) . '
        ORDER BY ' . $orderBy;

$stmt = gtc_db()->prepare($sql);
$stmt->execute($params);

gtc_ok(array_map('gtc_format_product', $stmt->fetchAll()));
