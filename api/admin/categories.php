<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap.php';
gtc_require_admin();

$method = gtc_method();
$pdo = gtc_db();

if ($method === 'GET') {
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    if ($id > 0) {
        $stmt = $pdo->prepare('SELECT * FROM categories WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            gtc_error('Category not found.', 404);
        }
        gtc_ok(gtc_format_category($row));
    }

    $stmt = $pdo->query('SELECT * FROM categories ORDER BY display_order ASC, id ASC');
    gtc_ok(array_map('gtc_format_category', $stmt->fetchAll()));
}

$input = gtc_input();
$action = strtolower((string) ($input['action'] ?? $_GET['action'] ?? ''));

if ($method === 'POST' && $action === 'reorder') {
    $ids = $input['ids'] ?? [];
    if (!is_array($ids) || $ids === []) {
        gtc_error('Provide an ordered list of category ids.', 422);
    }
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('UPDATE categories SET display_order = ? WHERE id = ?');
        foreach (array_values($ids) as $index => $id) {
            $stmt->execute([$index + 1, (int) $id]);
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        gtc_error('Unable to reorder categories.', 500);
    }
    $stmt = $pdo->query('SELECT * FROM categories ORDER BY display_order ASC, id ASC');
    gtc_ok(array_map('gtc_format_category', $stmt->fetchAll()));
}

if ($method === 'POST') {
    $title = trim((string) ($input['title'] ?? ''));
    if ($title === '') {
        gtc_error('Title is required.', 422);
    }
    $slug = gtc_slugify((string) ($input['slug'] ?? $title));
    $subtitle = gtc_null_if_empty($input['subtitle'] ?? null);
    $cardImage = gtc_null_if_empty($input['card_image'] ?? null);
    $bannerImage = gtc_null_if_empty($input['banner_image'] ?? null);
    $displayOrder = isset($input['display_order']) ? (int) $input['display_order'] : 0;
    $showOnHome = array_key_exists('show_on_home', $input) ? gtc_bool($input['show_on_home']) : 1;

    if ($displayOrder <= 0) {
        $displayOrder = (int) $pdo->query('SELECT COALESCE(MAX(display_order), 0) + 1 FROM categories')->fetchColumn();
    }

    try {
        $stmt = $pdo->prepare(
            'INSERT INTO categories (title, slug, subtitle, card_image, banner_image, display_order, show_on_home)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$title, $slug, $subtitle, $cardImage, $bannerImage, $displayOrder, $showOnHome]);
    } catch (PDOException $e) {
        if ((int) $e->errorInfo[1] === 1062) {
            gtc_error('A category with that slug already exists.', 409);
        }
        gtc_error('Unable to create category.', 500);
    }

    $id = (int) $pdo->lastInsertId();
    $stmt = $pdo->prepare('SELECT * FROM categories WHERE id = ?');
    $stmt->execute([$id]);
    gtc_ok(gtc_format_category($stmt->fetch()), 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = (int) ($input['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        gtc_error('Category id is required.', 422);
    }

    $stmt = $pdo->prepare('SELECT * FROM categories WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $existing = $stmt->fetch();
    if (!$existing) {
        gtc_error('Category not found.', 404);
    }

    $title = array_key_exists('title', $input) ? trim((string) $input['title']) : $existing['title'];
    if ($title === '') {
        gtc_error('Title is required.', 422);
    }
    $slug = array_key_exists('slug', $input) ? gtc_slugify((string) $input['slug']) : $existing['slug'];
    $subtitle = array_key_exists('subtitle', $input) ? gtc_null_if_empty($input['subtitle']) : $existing['subtitle'];
    $cardImage = array_key_exists('card_image', $input) ? gtc_null_if_empty($input['card_image']) : $existing['card_image'];
    $bannerImage = array_key_exists('banner_image', $input) ? gtc_null_if_empty($input['banner_image']) : $existing['banner_image'];
    $displayOrder = array_key_exists('display_order', $input) ? (int) $input['display_order'] : (int) $existing['display_order'];
    $showOnHome = array_key_exists('show_on_home', $input) ? gtc_bool($input['show_on_home']) : (int) $existing['show_on_home'];

    try {
        $update = $pdo->prepare(
            'UPDATE categories
             SET title = ?, slug = ?, subtitle = ?, card_image = ?, banner_image = ?, display_order = ?, show_on_home = ?
             WHERE id = ?'
        );
        $update->execute([$title, $slug, $subtitle, $cardImage, $bannerImage, $displayOrder, $showOnHome, $id]);
    } catch (PDOException $e) {
        if ((int) $e->errorInfo[1] === 1062) {
            gtc_error('A category with that slug already exists.', 409);
        }
        gtc_error('Unable to update category.', 500);
    }

    $stmt = $pdo->prepare('SELECT * FROM categories WHERE id = ?');
    $stmt->execute([$id]);
    gtc_ok(gtc_format_category($stmt->fetch()));
}

if ($method === 'DELETE') {
    $id = (int) ($input['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        gtc_error('Category id is required.', 422);
    }
    $stmt = $pdo->prepare('DELETE FROM categories WHERE id = ?');
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) {
        gtc_error('Category not found.', 404);
    }
    gtc_ok(['deleted' => true, 'id' => $id]);
}

gtc_error('Method not allowed.', 405);
