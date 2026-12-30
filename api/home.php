<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (gtc_method() !== 'GET') {
    gtc_error('Method not allowed.', 405);
}

$home = gtc_format_home(gtc_home_row());

$catStmt = gtc_db()->query(
    'SELECT * FROM categories WHERE show_on_home = 1 ORDER BY display_order ASC, id ASC'
);
$categories = array_map('gtc_format_category', $catStmt->fetchAll());

$prodStmt = gtc_db()->query(
    'SELECT p.*, c.slug AS category_slug, c.title AS category_title
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.is_featured = 1
     ORDER BY p.display_order ASC, p.id DESC'
);
$featured = array_map('gtc_format_product', $prodStmt->fetchAll());

gtc_ok([
    'settings' => $home,
    'categories' => $categories,
    'featured_products' => $featured,
]);
