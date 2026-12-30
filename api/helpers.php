<?php
declare(strict_types=1);

function gtc_is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    if (isset($_SERVER['SERVER_PORT']) && (int) $_SERVER['SERVER_PORT'] === 443) {
        return true;
    }
    $forwarded = strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''));
    return $forwarded === 'https';
}

function gtc_send_cors_headers(array $config): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = $config['cors_origins'] ?? [];

    if ($origin !== '' && in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
    header('Access-Control-Max-Age: 86400');
}

function gtc_start_session(array $config): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $secure = gtc_is_https();
    session_name($config['session_name'] ?? 'GTCADMINSESSID');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function gtc_json(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function gtc_ok($data = null, int $status = 200): void
{
    gtc_json(['ok' => true, 'data' => $data], $status);
}

function gtc_error(string $message, int $status = 400): void
{
    gtc_json(['ok' => false, 'error' => $message], $status);
}

function gtc_method(): string
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if ($method === 'POST') {
        $override = $_POST['_method'] ?? $_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE'] ?? '';
        if (is_string($override) && $override !== '') {
            $method = strtoupper($override);
        }
    }
    return $method;
}

function gtc_read_json(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        gtc_error('Invalid JSON body.', 400);
    }
    return $decoded;
}

function gtc_input(): array
{
    $contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? ''));
    if (str_contains($contentType, 'application/json')) {
        return gtc_read_json();
    }
    if (!empty($_POST)) {
        return $_POST;
    }
    return gtc_read_json();
}

function gtc_require_admin(): array
{
    if (empty($_SESSION['admin_id']) || empty($_SESSION['admin_email'])) {
        gtc_error('Authentication required.', 401);
    }

    $stmt = gtc_db()->prepare('SELECT id, email, created_at FROM admins WHERE id = ? LIMIT 1');
    $stmt->execute([(int) $_SESSION['admin_id']]);
    $admin = $stmt->fetch();
    if (!$admin) {
        $_SESSION = [];
        gtc_error('Authentication required.', 401);
    }

    return $admin;
}

function gtc_bool($value): int
{
    if (is_bool($value)) {
        return $value ? 1 : 0;
    }
    if (is_numeric($value)) {
        return ((int) $value) ? 1 : 0;
    }
    $normalized = strtolower(trim((string) $value));
    return in_array($normalized, ['1', 'true', 'yes', 'on'], true) ? 1 : 0;
}

function gtc_slugify(string $value): string
{
    $value = strtolower(trim($value));
    $value = preg_replace('/[^a-z0-9]+/', '-', $value) ?? '';
    $value = trim($value, '-');
    return $value !== '' ? $value : 'category';
}

function gtc_null_if_empty($value): ?string
{
    if ($value === null) {
        return null;
    }
    $trimmed = trim((string) $value);
    return $trimmed === '' ? null : $trimmed;
}

function gtc_public_path(?string $path): ?string
{
    if ($path === null || $path === '') {
        return null;
    }
    return $path;
}

function gtc_decode_gallery($value): array
{
    if (is_array($value)) {
        return array_values(array_filter($value, static fn($item) => is_string($item) && $item !== ''));
    }
    if (!is_string($value) || trim($value) === '') {
        return [];
    }
    $decoded = json_decode($value, true);
    if (!is_array($decoded)) {
        return [];
    }
    return array_values(array_filter($decoded, static fn($item) => is_string($item) && $item !== ''));
}

function gtc_format_category(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'title' => $row['title'],
        'slug' => $row['slug'],
        'subtitle' => $row['subtitle'],
        'card_image' => gtc_public_path($row['card_image'] ?? null),
        'banner_image' => gtc_public_path($row['banner_image'] ?? null),
        'display_order' => (int) $row['display_order'],
        'show_on_home' => (bool) $row['show_on_home'],
        'created_at' => $row['created_at'] ?? null,
        'updated_at' => $row['updated_at'] ?? null,
    ];
}

function gtc_format_product(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'category_id' => (int) $row['category_id'],
        'category_slug' => $row['category_slug'] ?? null,
        'category_title' => $row['category_title'] ?? null,
        'title' => $row['title'],
        'moq' => $row['moq'],
        'short_desc' => $row['short_desc'],
        'description' => $row['description'],
        'specifications' => $row['specifications'],
        'fabric_details' => $row['fabric_details'],
        'customization' => $row['customization'],
        'image' => gtc_public_path($row['image'] ?? null),
        'gallery' => gtc_decode_gallery($row['gallery_json'] ?? null),
        'is_featured' => (bool) $row['is_featured'],
        'display_order' => (int) $row['display_order'],
        'created_at' => $row['created_at'] ?? null,
        'updated_at' => $row['updated_at'] ?? null,
    ];
}

function gtc_format_home(array $row): array
{
    return [
        'hero_image' => gtc_public_path($row['hero_image'] ?? null),
        'hero_heading' => $row['hero_heading'] ?? null,
        'hero_heading_line2' => $row['hero_heading_line2'] ?? null,
        'hero_subtext' => $row['hero_subtext'] ?? null,
        'hero_cta_text' => $row['hero_cta_text'] ?? null,
        'stat1_value' => $row['stat1_value'] ?? null,
        'stat1_label' => $row['stat1_label'] ?? null,
        'stat2_value' => $row['stat2_value'] ?? null,
        'stat2_label' => $row['stat2_label'] ?? null,
        'stat3_value' => $row['stat3_value'] ?? null,
        'stat3_label' => $row['stat3_label'] ?? null,
        'collections_eyebrow' => $row['collections_eyebrow'] ?? null,
        'collections_heading' => $row['collections_heading'] ?? null,
        'solutions_image_1' => gtc_public_path($row['solutions_image_1'] ?? null),
        'solutions_image_2' => gtc_public_path($row['solutions_image_2'] ?? null),
        'solutions_image_3' => gtc_public_path($row['solutions_image_3'] ?? null),
        'solutions_image_4' => gtc_public_path($row['solutions_image_4'] ?? null),
        'updated_at' => $row['updated_at'] ?? null,
    ];
}

function gtc_home_row(): array
{
    $stmt = gtc_db()->query('SELECT * FROM home_settings WHERE id = 1 LIMIT 1');
    $row = $stmt->fetch();
    if ($row) {
        return $row;
    }

    gtc_db()->exec('INSERT INTO home_settings (id) VALUES (1)');
    $stmt = gtc_db()->query('SELECT * FROM home_settings WHERE id = 1 LIMIT 1');
    return $stmt->fetch() ?: ['id' => 1];
}

function gtc_uploads_root(): string
{
    return dirname(__DIR__) . '/uploads';
}

function gtc_ensure_upload_dir(string $folder): string
{
    $allowed = ['categories', 'products', 'home'];
    if (!in_array($folder, $allowed, true)) {
        gtc_error('Invalid upload folder.', 400);
    }

    $dir = gtc_uploads_root() . '/' . $folder;
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        gtc_error('Unable to create upload directory.', 500);
    }
    return $dir;
}
