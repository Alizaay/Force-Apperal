<?php
declare(strict_types=1);

/**
 * Create or reset the admin account.
 *
 * Usage (SSH / local):
 *   php api/scripts/create_admin.php admin@example.com 'YourStrongPassword'
 *
 * If the email already exists, the password is updated.
 */

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "This script can only be run from the command line.\n");
    exit(1);
}

if ($argc < 3) {
    fwrite(STDERR, "Usage: php api/scripts/create_admin.php <email> <password>\n");
    exit(1);
}

$email = strtolower(trim((string) $argv[1]));
$password = (string) $argv[2];

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Please provide a valid email address.\n");
    exit(1);
}

if (strlen($password) < 8) {
    fwrite(STDERR, "Password must be at least 8 characters.\n");
    exit(1);
}

$configFile = dirname(__DIR__) . '/config.php';
if (!is_file($configFile)) {
    fwrite(STDERR, "Missing api/config.php. Copy api/config.example.php first.\n");
    exit(1);
}

$config = require $configFile;
require_once dirname(__DIR__) . '/db.php';

$hash = password_hash($password, PASSWORD_DEFAULT);
$pdo = gtc_db();

$stmt = $pdo->prepare('SELECT id FROM admins WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$existing = $stmt->fetch();

if ($existing) {
    $update = $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?');
    $update->execute([$hash, (int) $existing['id']]);
    fwrite(STDOUT, "Updated password for {$email}\n");
    exit(0);
}

$insert = $pdo->prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)');
$insert->execute([$email, $hash]);
fwrite(STDOUT, "Created admin {$email}\n");
