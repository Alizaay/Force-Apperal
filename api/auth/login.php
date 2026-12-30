<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap.php';

if (gtc_method() !== 'POST') {
    gtc_error('Method not allowed.', 405);
}

$input = gtc_input();
$email = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');

if ($email === '' || $password === '') {
    gtc_error('Email and password are required.', 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    gtc_error('Invalid email or password.', 401);
}

$stmt = gtc_db()->prepare('SELECT id, email, password_hash FROM admins WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$admin = $stmt->fetch();

if (!$admin || !password_verify($password, $admin['password_hash'])) {
    gtc_error('Invalid email or password.', 401);
}

if (password_needs_rehash($admin['password_hash'], PASSWORD_DEFAULT)) {
    $rehash = password_hash($password, PASSWORD_DEFAULT);
    $update = gtc_db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?');
    $update->execute([$rehash, (int) $admin['id']]);
}

session_regenerate_id(true);
$_SESSION['admin_id'] = (int) $admin['id'];
$_SESSION['admin_email'] = $admin['email'];

gtc_ok([
    'id' => (int) $admin['id'],
    'email' => $admin['email'],
]);
