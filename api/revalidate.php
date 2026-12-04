<?php
/**
 * Boots Empire - On-Demand CMS Cache Revalidation Endpoint
 * Called by Payload CMS afterChange / afterDelete hooks to clear cached API responses.
 */

require_once dirname(__DIR__) . '/app/cms.php';

header('Content-Type: application/json; charset=UTF-8');

$dir = boots_cms_cache_dir();
$cleared = 0;

if (is_dir($dir)) {
    foreach (glob($dir . DIRECTORY_SEPARATOR . '*.json') ?: [] as $file) {
        if (@unlink($file)) {
            $cleared++;
        }
    }
}

echo json_encode(['ok' => true, 'cleared' => $cleared]);
