<?php
/**
 * Boots Empire - Category Search & Navigation JSON Endpoint
 * Returns all CMS categories with parentId, type label, breadcrumb, shop URL,
 * and smart product-image fallback when menuImage is not assigned in CMS.
 */

require_once dirname(__DIR__) . '/app/cms.php';

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: public, max-age=300');

$cacheFile = boots_cms_cache_dir() . DIRECTORY_SEPARATOR . 'categories_menu_cache.json';
$cacheTtl = 300;
if (is_file($cacheFile) && (time() - filemtime($cacheFile)) < $cacheTtl) {
    $cachedJson = @file_get_contents($cacheFile);
    if ($cachedJson !== false && $cachedJson !== '') {
        echo $cachedJson;
        exit;
    }
}

$res = boots_cms_get('/api/categories', [
    'limit' => 500,
    'depth' => 1,
    'sort'  => 'featuredOrder',
]);

$docs = $res['docs'] ?? [];
$rootId = null;
foreach ($docs as $doc) {
    if (($doc['slug'] ?? '') === BOOTS_ROOT_CATEGORY_SLUG) {
        $rootId = (int) ($doc['id'] ?? 0);
        break;
    }
}

$parentMap = [];
$rawCats = [];
$needsFallback = false;

foreach ($docs as $doc) {
    $id = (int) ($doc['id'] ?? 0);
    $slug = trim((string) ($doc['slug'] ?? ''));
    if ($id <= 0 || $slug === '' || $slug === BOOTS_ROOT_CATEGORY_SLUG) {
        continue;
    }

    $fullPath = trim((string) ($doc['fullPath'] ?? ''));
    if ($fullPath === '') {
        continue;
    }

    $parentRaw = $doc['parent'] ?? null;
    $rawParentId = is_array($parentRaw) ? (int) ($parentRaw['id'] ?? 0) : (int) $parentRaw;

    // Strictly map parentId = 0 ONLY when parent is the Store root.
    // Skip any orphaned category with parent: null so duplicates never leak into Shop All.
    if ($rootId !== null && $rawParentId === $rootId) {
        $parentId = 0;
    } elseif ($rawParentId > 0) {
        $parentId = $rawParentId;
    } else {
        continue;
    }

    $name = trim((string) ($doc['name'] ?? ''));
    if ($name === '') {
        continue;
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
        if ($label === '' || $bcUrl === '/' . BOOTS_ROOT_CATEGORY_SLUG || $label === $name) {
            continue;
        }
        $crumbs[] = $label;
    }

    $menuImage = '';
    if (!empty($doc['menuImage'])) {
        $candidate = boots_media_url($doc['menuImage']);
        if ($candidate !== '' && strpos($candidate, 'social%20preview.jpg') === false) {
            $menuImage = $candidate;
        }
    }
    if ($menuImage === '') {
        $needsFallback = true;
    }

    $parentMap[$id] = $parentId;
    $rawCats[] = [
        'id'            => $id,
        'parentId'      => $parentId,
        'featuredOrder' => (int) ($doc['featuredOrder'] ?? 0),
        'name'          => $name,
        'slug'          => $slug,
        'type'          => $typeName,
        'url'           => boots_category_shop_url($fullPath),
        'breadcrumb'    => implode(' › ', $crumbs),
        'menuImage'     => $menuImage,
    ];
}

// Build product-image fallback map: category ID => first real published product image
// from that category or any descendant subcategory.
$catFallbackImg = [];
if ($needsFallback) {
    $page = 1;
    $maxPages = 20;
    do {
        $prodRes = boots_cms_get('/api/products', [
            'limit'                       => 500,
            'page'                        => $page,
            'depth'                       => 1,
            'where[status][equals]'       => 'published',
            'sort'                        => 'id',
        ]);
        $prodDocs = $prodRes['docs'] ?? [];
        if (!$prodDocs) {
            break;
        }

        foreach ($prodDocs as $prod) {
            $images = is_array($prod['images'] ?? null) ? $prod['images'] : [];
            if (!$images) {
                continue;
            }
            $firstImg = boots_media_url($images[0]);
            if ($firstImg === '' || strpos($firstImg, 'social%20preview.jpg') !== false) {
                continue;
            }

            $catRaw = $prod['category'] ?? null;
            $catId = is_array($catRaw) ? (int) ($catRaw['id'] ?? 0) : (int) $catRaw;
            $visited = [];
            while ($catId > 0 && !isset($visited[$catId])) {
                $visited[$catId] = true;
                if (!isset($catFallbackImg[$catId])) {
                    $catFallbackImg[$catId] = $firstImg;
                }
                $catId = $parentMap[$catId] ?? 0;
            }
        }

        $totalPages = (int) ($prodRes['totalPages'] ?? 1);
        $page++;
    } while ($page <= $totalPages && $page <= $maxPages);
}

$items = [];
foreach ($rawCats as $cat) {
    if ($cat['menuImage'] === '' && isset($catFallbackImg[$cat['id']])) {
        $cat['menuImage'] = $catFallbackImg[$cat['id']];
    }
    $items[] = $cat;
}

usort($items, static function (array $a, array $b): int {
    if ($a['featuredOrder'] !== $b['featuredOrder']) {
        return $a['featuredOrder'] <=> $b['featuredOrder'];
    }
    return strnatcasecmp($a['name'], $b['name']);
});

$json = json_encode(['categories' => $items], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
if ($json !== false) {
    @file_put_contents($cacheFile, $json, LOCK_EX);
    echo $json;
} else {
    echo '{"categories":[]}';
}
