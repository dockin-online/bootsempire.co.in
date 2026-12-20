<?php
/**
 * Boots Empire - Ultra-fast Disk-Cached JPEG Open Graph Preview Endpoint
 * Serves pre-generated 800px JPEG previews from .cache/og/ for instant WhatsApp link previews.
 */
require_once __DIR__ . '/app/config.php';

$file = (string) ($_GET['file'] ?? '');
$file = basename(str_replace('\\', '/', $file));
if ($file === '' || str_contains($file, '..') || str_contains($file, "\0")) {
    http_response_code(400);
    exit('Invalid image');
}

$ogDir = __DIR__ . DIRECTORY_SEPARATOR . '.cache' . DIRECTORY_SEPARATOR . 'og';
$jpgPath = $ogDir . DIRECTORY_SEPARATOR . $file . '.jpg';

if (is_file($jpgPath) && filesize($jpgPath) > 0) {
    $etag = '"' . md5($file . '-' . filemtime($jpgPath)) . '"';
    header('Content-Type: image/jpeg');
    header('Cache-Control: public, max-age=31536000, immutable');
    header('ETag: ' . $etag);
    if (isset($_SERVER['HTTP_IF_NONE_MATCH']) && trim((string) $_SERVER['HTTP_IF_NONE_MATCH']) === $etag) {
        http_response_code(304);
        exit;
    }
    header('Content-Length: ' . filesize($jpgPath));
    readfile($jpgPath);
    exit;
}

// Fallback: proxy original file from media cache/CMS so new products never 404
$_GET['path'] = $file;
require __DIR__ . '/media.php';
