<?php
/**
 * Boots Empire - Domain-Agnostic Media Proxy with Local Disk Cache, ETag & Download Watermark
 * Serves clean original images when embedded on our own website (<img>),
 * and serves a BOOTSEMPIRE-watermarked JPEG when requested directly / externally (new tab, download, hotlink).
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

// Determine whether this request is an embedded same-origin image load on our own site
$secFetchDest = strtolower(trim((string) ($_SERVER['HTTP_SEC_FETCH_DEST'] ?? '')));
$secFetchSite = strtolower(trim((string) ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '')));
$refererHost  = strtolower((string) parse_url((string) ($_SERVER['HTTP_REFERER'] ?? ''), PHP_URL_HOST));
$selfHost     = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
$selfHostNoPort = explode(':', $selfHost)[0];
$isSameHostRef = ($refererHost !== '' && $refererHost === $selfHostNoPort);

$isEmbeddedOnSite = (
    $secFetchDest === 'image' && (
        $secFetchSite === 'same-origin' ||
        $secFetchSite === 'same-site' ||
        $isSameHostRef
    )
) || ($secFetchDest === '' && $isSameHostRef);

header('Vary: Sec-Fetch-Dest, Sec-Fetch-Site, Referer');

$serveWatermarked = static function (string $filePath, string $dataFile, string $metaFile, string $cacheDir, string $hash): bool {
    if (!function_exists('imagecreatefromjpeg') || !function_exists('imagecreatefrompng')) {
        return false;
    }
    $wmCacheFile = $cacheDir . DIRECTORY_SEPARATOR . 'wm_' . $hash . '.jpg';
    if (is_file($wmCacheFile) && filesize($wmCacheFile) > 0) {
        header('Content-Type: image/jpeg');
        header('Cache-Control: private, max-age=300');
        header('X-Boots-Watermark: 1');
        header('Content-Length: ' . filesize($wmCacheFile));
        readfile($wmCacheFile);
        exit;
    }

    $stampPath = __DIR__ . '/assets/media/shared/wm-stamp.png';
    if (!is_file($stampPath)) {
        return false;
    }

    $srcImg = false;
    $baseName = basename($filePath);
    $ogJpg = __DIR__ . '/.cache/og/' . $baseName . '.jpg';
    if (is_file($ogJpg) && filesize($ogJpg) > 0) {
        $srcImg = @imagecreatefromjpeg($ogJpg);
    }
    if (!$srcImg && is_file($dataFile) && filesize($dataFile) > 0) {
        $ct = is_file($metaFile) ? strtolower(trim((string) @file_get_contents($metaFile))) : '';
        if (str_contains($ct, 'jpeg') || str_contains($ct, 'jpg') || preg_match('/\.jpe?g$/i', $baseName)) {
            $srcImg = @imagecreatefromjpeg($dataFile);
        } elseif (str_contains($ct, 'png') || preg_match('/\.png$/i', $baseName)) {
            $rawPng = @imagecreatefrompng($dataFile);
            if ($rawPng) {
                $w = imagesx($rawPng);
                $h = imagesy($rawPng);
                $canvas = imagecreatetruecolor($w, $h);
                $white = imagecolorallocate($canvas, 255, 255, 255);
                imagefilledrectangle($canvas, 0, 0, $w, $h, $white);
                imagecopy($canvas, $rawPng, 0, 0, 0, 0, $w, $h);
                imagedestroy($rawPng);
                $srcImg = $canvas;
            }
        }
    }

    if (!$srcImg) {
        return false;
    }

    $stamp = @imagecreatefrompng($stampPath);
    if (!$stamp) {
        imagedestroy($srcImg);
        return false;
    }

    $dw = imagesx($srcImg);
    $dh = imagesy($srcImg);
    $sw = imagesx($stamp);
    $sh = imagesy($stamp);

    // Tile / scale stamp cleanly over the full image
    imagecopyresampled($srcImg, $stamp, 0, 0, 0, 0, $dw, $dh, $sw, $sh);
    imagedestroy($stamp);

    @imagejpeg($srcImg, $wmCacheFile, 84);
    imagedestroy($srcImg);

    if (is_file($wmCacheFile) && filesize($wmCacheFile) > 0) {
        header('Content-Type: image/jpeg');
        header('Cache-Control: private, max-age=300');
        header('X-Boots-Watermark: 1');
        header('Content-Length: ' . filesize($wmCacheFile));
        readfile($wmCacheFile);
        exit;
    }
    return false;
};

$serveClean = static function (string $dataFile, string $metaFile, string $etag): void {
    $ct = is_file($metaFile) ? trim((string) @file_get_contents($metaFile)) : '';
    if ($ct !== '') {
        header('Content-Type: ' . $ct);
    }
    header('Cache-Control: private, max-age=31536000, immutable');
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

// Ensure original file is fetched into local cache if missing
if (!is_file($dataFile) || filesize($dataFile) === 0) {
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
                break;
            }
        }
    }
}

if (is_file($dataFile) && filesize($dataFile) > 0) {
    if (!$isEmbeddedOnSite) {
        if ($serveWatermarked($filePath, $dataFile, $metaFile, $cacheDir, $hash)) {
            exit;
        }
    }
    $serveClean($dataFile, $metaFile, $etag);
}

http_response_code(404);
exit('Media not found');
