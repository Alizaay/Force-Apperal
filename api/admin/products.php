<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap.php';
gtc_require_admin();

$method = gtc_method();
$pdo = gtc_db();

function gtc_admin_product_by_id(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare(
        'SELECT p.*, c.slug AS category_slug, c.title AS category_title
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         WHERE p.id = ?
         LIMIT 1'
    );
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function gtc_gallery_json($value): ?string
{
    $gallery = gtc_decode_gallery($value);
    return $gallery === [] ? null : json_encode($gallery, JSON_UNESCAPED_SLASHES);
}

if ($method === 'GET') {
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    if ($id > 0) {
        $row = gtc_admin_product_by_id($pdo, $id);
        if (!$row) {
            gtc_error('Product not found.', 404);
        }
        gtc_ok(gtc_format_product($row));
    }

    $where = ['1=1'];
    $params = [];
    $categoryId = isset($_GET['category_id']) ? (int) $_GET['category_id'] : 0;
    if ($categoryId > 0) {
        $where[] = 'p.category_id = ?';
        $params[] = $categoryId;
    }
    $categorySlug = isset($_GET['category_slug']) ? trim((string) $_GET['category_slug']) : '';
    if ($categorySlug !== '') {
        $where[] = 'c.slug = ?';
        $params[] = $categorySlug;
    }

    $sql = 'SELECT p.*, c.slug AS category_slug, c.title AS category_title
            FROM products p
            INNER JOIN categories c ON c.id = p.category_id
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY p.display_order ASC, p.id DESC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    gtc_ok(array_map('gtc_format_product', $stmt->fetchAll()));
}

$input = gtc_input();
$action = strtolower((string) ($input['action'] ?? $_GET['action'] ?? ''));

if ($method === 'POST' && $action === 'reorder') {
    $ids = $input['ids'] ?? [];
    if (!is_array($ids) || $ids === []) {
        gtc_error('Provide an ordered list of product ids.', 422);
    }
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('UPDATE products SET display_order = ? WHERE id = ?');
        foreach (array_values($ids) as $index => $id) {
            $stmt->execute([$index + 1, (int) $id]);
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        gtc_error('Unable to reorder products.', 500);
    }
    gtc_ok(['reordered' => true]);
}

if ($method === 'POST') {
    $categoryId = (int) ($input['category_id'] ?? 0);
    $title = trim((string) ($input['title'] ?? ''));
    if ($categoryId <= 0 || $title === '') {
        gtc_error('Category and title are required.', 422);
    }

    $check = $pdo->prepare('SELECT id FROM categories WHERE id = ? LIMIT 1');
    $check->execute([$categoryId]);
    if (!$check->fetch()) {
        gtc_error('Category not found.', 404);
    }

    $displayOrder = isset($input['display_order']) ? (int) $input['display_order'] : 0;
    if ($displayOrder <= 0) {
        $max = $pdo->prepare('SELECT COALESCE(MAX(display_order), 0) + 1 FROM products WHERE category_id = ?');
        $max->execute([$categoryId]);
        $displayOrder = (int) $max->fetchColumn();
    }

    $stmt = $pdo->prepare(
        'INSERT INTO products
         (category_id, title, moq, short_desc, description, specifications, fabric_details, customization, image, gallery_json, is_featured, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $categoryId,
        $title,
        gtc_null_if_empty($input['moq'] ?? null),
        gtc_null_if_empty($input['short_desc'] ?? null),
        gtc_null_if_empty($input['description'] ?? null),
        gtc_null_if_empty($input['specifications'] ?? null),
        gtc_null_if_empty($input['fabric_details'] ?? null),
        gtc_null_if_empty($input['customization'] ?? null),
        gtc_null_if_empty($input['image'] ?? null),
        gtc_gallery_json($input['gallery'] ?? $input['gallery_json'] ?? []),
        gtc_bool($input['is_featured'] ?? 0),
        $displayOrder,
    ]);

    $id = (int) $pdo->lastInsertId();
    gtc_ok(gtc_format_product(gtc_admin_product_by_id($pdo, $id)), 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = (int) ($input['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        gtc_error('Product id is required.', 422);
    }
    $existing = gtc_admin_product_by_id($pdo, $id);
    if (!$existing) {
        gtc_error('Product not found.', 404);
    }

    $categoryId = array_key_exists('category_id', $input) ? (int) $input['category_id'] : (int) $existing['category_id'];
    $title = array_key_exists('title', $input) ? trim((string) $input['title']) : $existing['title'];
    if ($categoryId <= 0 || $title === '') {
        gtc_error('Category and title are required.', 422);
    }

    $check = $pdo->prepare('SELECT id FROM categories WHERE id = ? LIMIT 1');
    $check->execute([$categoryId]);
    if (!$check->fetch()) {
        gtc_error('Category not found.', 404);
    }

    $gallery = array_key_exists('gallery', $input) || array_key_exists('gallery_json', $input)
        ? gtc_gallery_json($input['gallery'] ?? $input['gallery_json'])
        : $existing['gallery_json'];

    $stmt = $pdo->prepare(
        'UPDATE products SET
            category_id = ?, title = ?, moq = ?, short_desc = ?, description = ?, specifications = ?,
            fabric_details = ?, customization = ?, image = ?, gallery_json = ?, is_featured = ?, display_order = ?
         WHERE id = ?'
    );
    $stmt->execute([
        $categoryId,
        $title,
        array_key_exists('moq', $input) ? gtc_null_if_empty($input['moq']) : $existing['moq'],
        array_key_exists('short_desc', $input) ? gtc_null_if_empty($input['short_desc']) : $existing['short_desc'],
        array_key_exists('description', $input) ? gtc_null_if_empty($input['description']) : $existing['description'],
        array_key_exists('specifications', $input) ? gtc_null_if_empty($input['specifications']) : $existing['specifications'],
        array_key_exists('fabric_details', $input) ? gtc_null_if_empty($input['fabric_details']) : $existing['fabric_details'],
        array_key_exists('customization', $input) ? gtc_null_if_empty($input['customization']) : $existing['customization'],
        array_key_exists('image', $input) ? gtc_null_if_empty($input['image']) : $existing['image'],
        $gallery,
        array_key_exists('is_featured', $input) ? gtc_bool($input['is_featured']) : (int) $existing['is_featured'],
        array_key_exists('display_order', $input) ? (int) $input['display_order'] : (int) $existing['display_order'],
        $id,
    ]);

    gtc_ok(gtc_format_product(gtc_admin_product_by_id($pdo, $id)));
}

if ($method === 'DELETE') {
    $id = (int) ($input['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        gtc_error('Product id is required.', 422);
    }
    $stmt = $pdo->prepare('DELETE FROM products WHERE id = ?');
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) {
        gtc_error('Product not found.', 404);
    }
    gtc_ok(['deleted' => true, 'id' => $id]);
}

gtc_error('Method not allowed.', 405);
