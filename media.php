<?php
/**
 * Boots Empire - Domain-Agnostic Media Proxy with Local Disk Cache & ETag
 * Proxies /api/media/file/<filename> from Payload CMS so media URLs work on any domain
 * and serve at local-disk speed after first fetch.
 */

require_once __DIR__ . '/app/config.php';

$filePath = (string) ($_GET['path'] ?? '');
$filePath = ltrim($filePath, '/');

if ($filePath === '' || str_contains($filePath, '..') || str_contains($filePath, "\0")) {
    http_response_code(400);
    exit('Invalid media path');
}

$cacheDir = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'bootsempire_media_cache';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0775, true);
}

$hash = md5($filePath);
$dataFile = $cacheDir . DIRECTORY_SEPARATOR . $hash . '.bin';
$metaFile = $cacheDir . DIRECTORY_SEPARATOR . $hash . '.meta';

$serveCached = static function (string $dataFile, string $metaFile, string $etag): void {
    $ct = is_file($metaFile) ? trim((string) @file_get_contents($metaFile)) : '';
    if ($ct !== '') {
        header('Content-Type: ' . $ct);
    }
    header('Cache-Control: public, max-age=31536000, immutable');
    header('ETag: ' . $etag);

    if (isset($_SERVER['HTTP_IF_NONE_MATCH']) && trim((string) $_SERVER['HTTP_IF_NONE_MATCH']) === $etag) {
        http_response_code(304);
        exit;
    }

    header('Content-Length: ' . filesize($dataFile));
    readfile($dataFile);
    exit;
};

$etag = '"' . $hash . '"';

if (is_file($dataFile) && filesize($dataFile) > 0) {
    $serveCached($dataFile, $metaFile, $etag);
}

$encodedSegments = array_map('rawurlencode', explode('/', $filePath));
$remotePath = '/api/media/file/' . implode('/', $encodedSegments);

$bases = array_unique(array_filter([BOOTS_CMS_INTERNAL_URL, BOOTS_CMS_PUBLIC_URL]));

foreach ($bases as $base) {
    $url = $base . $remotePath;
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_CONNECTTIMEOUT => 3,
        ]);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $ct   = (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
        curl_close($ch);

        if ($body !== false && $code >= 200 && $code < 300 && $body !== '') {
            @file_put_contents($dataFile, $body, LOCK_EX);
            if ($ct !== '') {
                @file_put_contents($metaFile, $ct, LOCK_EX);
            }
            $serveCached($dataFile, $metaFile, $etag);
        }
    }
}

http_response_code(404);
exit('Media not found');
