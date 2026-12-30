<?php
declare(strict_types=1);

/**
 * One-time admin setup for Namecheap accounts without SSH.
 * Works only while the admins table is empty, and only with setup_token from config.php.
 * Delete this file after creating the admin account.
 */

require_once __DIR__ . '/bootstrap.php';

$count = (int) gtc_db()->query('SELECT COUNT(*) FROM admins')->fetchColumn();
if ($count > 0) {
    gtc_error('Setup is disabled because an admin account already exists. Delete api/setup.php.', 403);
}

if (gtc_method() === 'GET') {
    gtc_ok([
        'setup_required' => true,
        'message' => 'POST email, password, and setup_token to create the first admin.',
    ]);
}

if (gtc_method() !== 'POST') {
    gtc_error('Method not allowed.', 405);
}

$input = gtc_input();
$token = (string) ($input['setup_token'] ?? '');
$email = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');
$expected = (string) ($config['setup_token'] ?? '');

if ($expected === '' || $expected === 'CHANGE_THIS_SETUP_TOKEN') {
    gtc_error('Set a unique setup_token in api/config.php before using setup.', 500);
}

if (!hash_equals($expected, $token)) {
    gtc_error('Invalid setup token.', 403);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    gtc_error('A valid email is required.', 422);
}

if (strlen($password) < 8) {
    gtc_error('Password must be at least 8 characters.', 422);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = gtc_db()->prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)');
$stmt->execute([$email, $hash]);

gtc_ok([
    'created' => true,
    'email' => $email,
    'message' => 'Admin created. Delete api/setup.php now.',
], 201);
