<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap.php';
gtc_require_admin();

if (gtc_method() !== 'POST') {
    gtc_error('Method not allowed.', 405);
}

$folder = strtolower(trim((string) ($_POST['folder'] ?? $_GET['folder'] ?? '')));
$allowedFolders = ['categories', 'products', 'home'];
if (!in_array($folder, $allowedFolders, true)) {
    gtc_error('folder must be categories, products, or home.', 422);
}

if (empty($_FILES['file']) || !is_array($_FILES['file'])) {
    gtc_error('No file uploaded. Use the field name "file".', 422);
}

$file = $_FILES['file'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    gtc_error('Upload failed.', 400);
}

$maxBytes = (int) ($config['upload_max_bytes'] ?? (5 * 1024 * 1024));
if (($file['size'] ?? 0) <= 0 || $file['size'] > $maxBytes) {
    gtc_error('File exceeds the maximum allowed size of 5 MB.', 422);
}

$originalName = (string) ($file['name'] ?? '');
$extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
$allowedExt = ['jpg', 'jpeg', 'png', 'webp'];
if (!in_array($extension, $allowedExt, true)) {
    gtc_error('Only jpg, jpeg, png, and webp images are allowed.', 422);
}

$tmp = (string) ($file['tmp_name'] ?? '');
if ($tmp === '' || !is_uploaded_file($tmp)) {
    gtc_error('Invalid upload.', 400);
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($tmp) ?: '';
$allowedMime = [
    'jpg' => ['image/jpeg'],
    'jpeg' => ['image/jpeg'],
    'png' => ['image/png'],
    'webp' => ['image/webp'],
];
if (!in_array($mime, $allowedMime[$extension], true)) {
    gtc_error('File MIME type does not match the allowed image types.', 422);
}

$imageInfo = @getimagesize($tmp);
if ($imageInfo === false) {
    gtc_error('The uploaded file is not a valid image.', 422);
}

$dir = gtc_ensure_upload_dir($folder);
$safeName = bin2hex(random_bytes(16)) . '.' . ($extension === 'jpeg' ? 'jpg' : $extension);
$destination = $dir . '/' . $safeName;

if (!move_uploaded_file($tmp, $destination)) {
    gtc_error('Unable to save uploaded file.', 500);
}

@chmod($destination, 0644);

gtc_ok([
    'url' => '/uploads/' . $folder . '/' . $safeName,
    'folder' => $folder,
    'filename' => $safeName,
    'mime' => $mime,
    'size' => (int) $file['size'],
], 201);
