<?php
/**
 * Boots Empire - Application Configuration
 *
 * Domain-agnostic configuration. Reads from environment variables or optional .env file,
 * with automatic fallback for Docker internal networking (cms-payload:3000) and public HTTPS.
 */

if (!function_exists('boots_load_env')) {
    function boots_load_env(string $path): void
    {
        if (!is_file($path) || !is_readable($path)) {
            return;
        }
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if ($lines === false) {
            return;
        }
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
                continue;
            }
            [$key, $val] = explode('=', $line, 2);
            $key = trim($key);
            $val = trim($val, " \t\n\r\0\x0B\"'");
            if ($key !== '' && getenv($key) === false) {
                putenv("$key=$val");
                $_ENV[$key] = $val;
            }
        }
    }
}

boots_load_env(dirname(__DIR__) . '/.env');

if (!function_exists('boots_env')) {
    function boots_env(string $key, string $default = ''): string
    {
        $val = getenv($key);
        if ($val === false || $val === '') {
            return $default;
        }
        return $val;
    }
}

define('BOOTS_SITE_NAME', boots_env('SITE_NAME', 'Boots Empire'));
define('BOOTS_CMS_INTERNAL_URL', rtrim(boots_env('CMS_INTERNAL_URL', 'http://cms-payload:3000'), '/'));
define('BOOTS_CMS_PUBLIC_URL', rtrim(boots_env('CMS_PUBLIC_URL', 'https://cms.bootsempire.in'), '/'));
define('BOOTS_CMS_TIMEOUT', (int) boots_env('CMS_TIMEOUT', '8'));
define('BOOTS_CMS_CACHE_TTL', (int) boots_env('CMS_CACHE_TTL', '86400'));
define('BOOTS_BASE_SHOP_PATH', '/shop');
define('BOOTS_ROOT_CATEGORY_SLUG', 'store');
