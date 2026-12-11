<?php
/**
 * Boots Empire - Category Search & Navigation JSON Endpoint
 * Returns all CMS categories with parentId, type label, breadcrumb, and shop URL.
 */

require_once dirname(__DIR__) . '/app/cms.php';

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: public, max-age=300');

$res = boots_cms_get('/api/categories', [
    'limit' => 500,
    'depth' => 1,
    'sort'  => 'featuredOrder',
]);

$items = [];
$rootId = null;
foreach ($res['docs'] ?? [] as $doc) {
    if (($doc['slug'] ?? '') === BOOTS_ROOT_CATEGORY_SLUG) {
        $rootId = (int) ($doc['id'] ?? 0);
        break;
    }
}

foreach ($res['docs'] ?? [] as $doc) {
    $slug = (string) ($doc['slug'] ?? '');
    if ($slug === '' || $slug === BOOTS_ROOT_CATEGORY_SLUG) {
        continue;
    }

    $fullPath = (string) ($doc['fullPath'] ?? '');
    if ($fullPath === '') {
        continue;
    }

    $parentRaw = $doc['parent'] ?? null;
    $parentId = is_array($parentRaw) ? (int) ($parentRaw['id'] ?? 0) : (int) $parentRaw;
    if ($rootId !== null && $parentId === $rootId) {
        $parentId = 0; // Top-level under Store
    }

    $typeName = 'Category';
    if (is_array($doc['categoryType'] ?? null) && !empty($doc['categoryType']['name'])) {
        $typeName = (string) $doc['categoryType']['name'];
    } elseif (!empty($doc['type'])) {
        $typeName = ucfirst(str_replace('-', ' ', (string) $doc['type']));
    }

    $crumbs = [];
    foreach ($doc['breadcrumbs'] ?? [] as $bc) {
        $label = trim((string) ($bc['label'] ?? ''));
        $bcUrl = (string) ($bc['url'] ?? '');
        if ($label === '' || $bcUrl === '/' . BOOTS_ROOT_CATEGORY_SLUG || $label === (string) ($doc['name'] ?? '')) {
            continue;
        }
        $crumbs[] = $label;
    }

    $menuImage = !empty($doc['menuImage']) ? boots_media_url($doc['menuImage']) : '';
    if ($menuImage === '') {
        $fallbackMenuImages = [
            'football-boots' => '/assets/media/home/limited%20edition/1.avif',
            'retro-boots'    => '/assets/media/home/limited%20edition/4.avif',
            'gloves'         => '/assets/media/home/surfaces/fg.avif',
            'accessories'    => '/assets/media/home/surfaces/tf.avif',
        ];
        if (isset($fallbackMenuImages[$slug])) {
            $menuImage = $fallbackMenuImages[$slug];
        } else {
            $samplePool = [
                '/assets/media/home/limited%20edition/1.avif',
                '/assets/media/home/limited%20edition/2.avif',
                '/assets/media/home/limited%20edition/3.avif',
                '/assets/media/home/limited%20edition/4.avif',
                '/assets/media/home/limited%20edition/5.avif',
                '/assets/media/home/limited%20edition/6.avif',
            ];
            $idx = abs(crc32($slug)) % count($samplePool);
            $menuImage = $samplePool[$idx];
        }
    }

    $items[] = [
        'id'            => (int) ($doc['id'] ?? 0),
        'parentId'      => $parentId,
        'featuredOrder' => (int) ($doc['featuredOrder'] ?? 0),
        'name'          => (string) ($doc['name'] ?? ''),
        'slug'          => $slug,
        'type'          => $typeName,
        'url'           => boots_category_shop_url($fullPath),
        'breadcrumb'    => implode(' › ', $crumbs),
        'menuImage'     => $menuImage,
    ];
}

usort($items, static function (array $a, array $b): int {
    if ($a['featuredOrder'] !== $b['featuredOrder']) {
        return $a['featuredOrder'] <=> $b['featuredOrder'];
    }
    return strnatcasecmp($a['name'], $b['name']);
});

echo json_encode(['categories' => $items], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
