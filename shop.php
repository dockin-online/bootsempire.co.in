<?php
/**
 * Boots Empire - Shop Front Controller
 * Replaces Statamic/Antlers dynamic routing with PHP + Payload CMS.
 */

require_once __DIR__ . '/app/cms.php';

$uriPath = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/shop', PHP_URL_PATH);
$shopPrefix = BOOTS_BASE_SHOP_PATH;

$subPath = '';
if (str_starts_with($uriPath, $shopPrefix)) {
    $subPath = substr($uriPath, strlen($shopPrefix));
} elseif (isset($_GET['route'])) {
    $subPath = (string) $_GET['route'];
}

$route = boots_resolve_shop_route($subPath);

if (($route['view'] ?? '404') === '404') {
    http_response_code(404);
    $notFoundPage = __DIR__ . '/pages/404.html';
    if (is_file($notFoundPage)) {
        readfile($notFoundPage);
        exit;
    }
    echo '404 Not Found';
    exit;
}

$pageTitle = (string) ($route['title'] ?? BOOTS_SITE_NAME);
$viewName  = (string) $route['view'];

ob_start();
require __DIR__ . '/views/' . $viewName . '.php';
$templateContent = ob_get_clean();

require __DIR__ . '/views/layout.php';
