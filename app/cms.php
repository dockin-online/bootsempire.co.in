<?php
/**
 * Boots Empire - Payload CMS Client & Router
 */

require_once __DIR__ . '/config.php';

function boots_h(?string $str): string
{
    return htmlspecialchars((string) $str, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function boots_cms_cache_dir(): string
{
    $dir = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'bootsempire_cms_cache';
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    return $dir;
}

function boots_http_get_raw(string $url, int $timeout = 8): ?array
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT        => $timeout,
            CURLOPT_CONNECTTIMEOUT => min(3, $timeout),
            CURLOPT_HTTPHEADER     => ['Accept: application/json'],
        ]);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $ct   = (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
        curl_close($ch);
        if ($body !== false && $code >= 200 && $code < 300) {
            return ['status' => $code, 'content_type' => $ct, 'body' => $body];
        }
        return null;
    }

    $ctx = stream_context_create([
        'http' => [
            'method'  => 'GET',
            'timeout' => $timeout,
            'header'  => "Accept: application/json\r\n",
        ],
    ]);
    $body = @file_get_contents($url, false, $ctx);
    if ($body === false) {
        return null;
    }
    return ['status' => 200, 'content_type' => 'application/json', 'body' => $body];
}

function boots_cms_get(string $endpoint, array $query = [], bool $useCache = true): ?array
{
    $endpoint = '/' . ltrim($endpoint, '/');
    $qs = $query ? ('?' . http_build_query($query)) : '';
    $cacheKey = md5($endpoint . $qs);
    $cacheFile = boots_cms_cache_dir() . DIRECTORY_SEPARATOR . $cacheKey . '.json';

    if ($useCache && BOOTS_CMS_CACHE_TTL > 0 && is_file($cacheFile)) {
        if ((time() - filemtime($cacheFile)) < BOOTS_CMS_CACHE_TTL) {
            $cached = @file_get_contents($cacheFile);
            if ($cached !== false) {
                $decoded = json_decode($cached, true);
                if (is_array($decoded)) {
                    return $decoded;
                }
            }
        }
    }

    $bases = array_unique(array_filter([BOOTS_CMS_INTERNAL_URL, BOOTS_CMS_PUBLIC_URL]));
    foreach ($bases as $base) {
        $res = boots_http_get_raw($base . $endpoint . $qs, BOOTS_CMS_TIMEOUT);
        if ($res !== null) {
            $decoded = json_decode($res['body'], true);
            if (is_array($decoded)) {
                if ($useCache && BOOTS_CMS_CACHE_TTL > 0) {
                    @file_put_contents($cacheFile, $res['body'], LOCK_EX);
                }
                return $decoded;
            }
        }
    }

    return null;
}

function boots_media_url($media): string
{
    if (is_array($media) && !empty($media['url'])) {
        $url = (string) $media['url'];
        if (str_starts_with($url, 'http://') || str_starts_with($url, 'https://')) {
            $parsed = parse_url($url, PHP_URL_PATH);
            return $parsed ?: $url;
        }
        return str_starts_with($url, '/') ? $url : '/' . $url;
    }
    return '/assets/media/shared/social%20preview.jpg';
}

function boots_get_surfaces(): array
{
    $res = boots_cms_get('/api/surfaces', ['limit' => 50, 'depth' => 0]);
    $map = [];
    foreach ($res['docs'] ?? [] as $doc) {
        $slug = strtolower((string) ($doc['slug'] ?? ''));
        $code = strtolower((string) ($doc['code'] ?? ''));
        if ($slug !== '') {
            $map[$slug] = $doc;
        }
        if ($code !== '' && !isset($map[$code])) {
            $map[$code] = $doc;
        }
    }
    return $map;
}

function boots_find_category_by_full_path(string $fullPath): ?array
{
    $res = boots_cms_get('/api/categories', [
        'where[fullPath][equals]' => $fullPath,
        'depth' => 1,
        'limit' => 1,
    ]);
    $docs = $res['docs'] ?? [];
    return $docs[0] ?? null;
}

function boots_get_child_categories(int $parentId): array
{
    $res = boots_cms_get('/api/categories', [
        'where[parent][equals]' => $parentId,
        'depth' => 0,
        'limit' => 200,
    ]);
    $docs = $res['docs'] ?? [];
    usort($docs, static function (array $a, array $b): int {
        $oa = (int) ($a['featuredOrder'] ?? 0);
        $ob = (int) ($b['featuredOrder'] ?? 0);
        if ($oa !== $ob) {
            return $oa <=> $ob;
        }
        return strnatcasecmp((string) ($a['name'] ?? ''), (string) ($b['name'] ?? ''));
    });
    return $docs;
}

function boots_get_surface_category_ids(int $surfaceId): array
{
    $res = boots_cms_get('/api/products', [
        'where[surfaces][in]' => $surfaceId,
        'where[status][equals]' => 'published',
        'depth' => 0,
        'limit' => 2000,
    ]);
    $catIds = [];
    foreach ($res['docs'] ?? [] as $prod) {
        foreach ($prod['ancestorCategoryIds'] ?? [] as $cid) {
            $catIds[(int) $cid] = true;
        }
        if (!empty($prod['category'])) {
            $cid = is_array($prod['category']) ? ($prod['category']['id'] ?? 0) : $prod['category'];
            if ($cid) {
                $catIds[(int) $cid] = true;
            }
        }
    }
    return $catIds;
}

function boots_get_products_in_category(int $categoryId, ?int $surfaceId = null): array
{
    $query = [
        'where[category][equals]' => $categoryId,
        'where[status][equals]' => 'published',
        'depth' => 1,
        'limit' => 500,
    ];
    if ($surfaceId !== null) {
        $query['where[surfaces][in]'] = $surfaceId;
    }
    $res = boots_cms_get('/api/products', $query);
    $docs = $res['docs'] ?? [];

    usort($docs, static function (array $a, array $b): int {
        $sa = isset($a['sortOrder']) && $a['sortOrder'] !== null && $a['sortOrder'] !== '' ? (int) $a['sortOrder'] : PHP_INT_MAX;
        $sb = isset($b['sortOrder']) && $b['sortOrder'] !== null && $b['sortOrder'] !== '' ? (int) $b['sortOrder'] : PHP_INT_MAX;
        if ($sa !== $sb) {
            return $sa <=> $sb;
        }
        $ca = strtotime((string) ($a['createdAt'] ?? '')) ?: 0;
        $cb = strtotime((string) ($b['createdAt'] ?? '')) ?: 0;
        if ($ca !== $cb) {
            return $cb <=> $ca;
        }
        return ((int) ($b['id'] ?? 0)) <=> ((int) ($a['id'] ?? 0));
    });

    return $docs;
}

function boots_find_product(int $categoryId, string $slugOrId, ?int $surfaceId = null): ?array
{
    $query = [
        'where[category][equals]' => $categoryId,
        'where[slug][equals]' => $slugOrId,
        'where[status][equals]' => 'published',
        'depth' => 1,
        'limit' => 1,
    ];
    if ($surfaceId !== null) {
        $query['where[surfaces][in]'] = $surfaceId;
    }
    $res = boots_cms_get('/api/products', $query);
    if (!empty($res['docs'][0])) {
        return $res['docs'][0];
    }

    if (ctype_digit($slugOrId)) {
        $queryById = [
            'where[category][equals]' => $categoryId,
            'where[id][equals]' => (int) $slugOrId,
            'where[status][equals]' => 'published',
            'depth' => 1,
            'limit' => 1,
        ];
        if ($surfaceId !== null) {
            $queryById['where[surfaces][in]'] = $surfaceId;
        }
        $resById = boots_cms_get('/api/products', $queryById);
        if (!empty($resById['docs'][0])) {
            return $resById['docs'][0];
        }
    }

    return null;
}

function boots_category_shop_url(string $fullPath, ?array $surface = null): string
{
    $prefix = '/' . BOOTS_ROOT_CATEGORY_SLUG;
    $rel = str_starts_with($fullPath, $prefix) ? substr($fullPath, strlen($prefix)) : $fullPath;
    $rel = '/' . ltrim($rel, '/');

    if ($surface !== null && !empty($surface['slug'])) {
        $surfSlug = strtolower((string) $surface['slug']);
        if (str_starts_with($rel, '/football-boots')) {
            $after = substr($rel, strlen('/football-boots'));
            $rel = '/football-boots/' . $surfSlug . $after;
        }
    }

    return BOOTS_BASE_SHOP_PATH . ($rel === '/' ? '' : $rel);
}

function boots_build_parent_nav(array $category, ?array $surface = null, bool $isProduct = false): array
{
    if ($isProduct) {
        return [
            'title' => (string) ($category['name'] ?? 'Back'),
            'url'   => boots_category_shop_url((string) ($category['fullPath'] ?? ''), $surface),
        ];
    }

    $parent = $category['parent'] ?? null;
    if (!is_array($parent) || empty($parent['slug']) || $parent['slug'] === BOOTS_ROOT_CATEGORY_SLUG) {
        if ($surface !== null && ($category['slug'] ?? '') !== 'football-boots') {
            return [
                'title' => (string) ($surface['code'] ?? strtoupper((string) $surface['slug'])),
                'url'   => BOOTS_BASE_SHOP_PATH . '/football-boots/' . strtolower((string) $surface['slug']),
            ];
        }
        if ($surface !== null && ($category['slug'] ?? '') === 'football-boots') {
            return [
                'title' => 'Football Boots',
                'url'   => BOOTS_BASE_SHOP_PATH . '/football-boots',
            ];
        }
        return [
            'title' => 'Home',
            'url'   => '/',
        ];
    }

    if ($surface !== null && ($parent['slug'] ?? '') === 'football-boots') {
        return [
            'title' => (string) ($surface['code'] ?? strtoupper((string) $surface['slug'])),
            'url'   => BOOTS_BASE_SHOP_PATH . '/football-boots/' . strtolower((string) $surface['slug']),
        ];
    }

    return [
        'title' => (string) ($parent['name'] ?? 'Home'),
        'url'   => boots_category_shop_url((string) ($parent['fullPath'] ?? ''), $surface),
    ];
}

function boots_resolve_shop_route(string $shopPath): array
{
    $clean = trim($shopPath, '/');
    $segments = $clean === '' ? [] : array_values(array_filter(explode('/', $clean), static fn($s) => $s !== ''));

    $surfaces = boots_get_surfaces();
    $activeSurface = null;
    $catSegments = $segments;

    if (count($segments) >= 2 && $segments[0] === 'football-boots') {
        $maybeSurf = strtolower($segments[1]);
        if (isset($surfaces[$maybeSurf])) {
            $activeSurface = $surfaces[$maybeSurf];
            $catSegments = array_merge([$segments[0]], array_slice($segments, 2));
        }
    }

    $fullPath = '/' . BOOTS_ROOT_CATEGORY_SLUG . (count($catSegments) ? '/' . implode('/', $catSegments) : '');
    $category = boots_find_category_by_full_path($fullPath);

    if ($category !== null) {
        $children = boots_get_child_categories((int) $category['id']);
        if ($activeSurface !== null && count($children) > 0) {
            $allowedIds = boots_get_surface_category_ids((int) $activeSurface['id']);
            $children = array_values(array_filter($children, static fn($c) => isset($allowedIds[(int) $c['id']])));
        }

        $parentNav = boots_build_parent_nav($category, $activeSurface, false);
        $displayTitle = (string) $category['name'];
        if ($activeSurface !== null && ($category['slug'] ?? '') === 'football-boots') {
            $displayTitle = (string) ($activeSurface['name'] ?? $activeSurface['code']) . ' (' . ($activeSurface['code'] ?? '') . ')';
        }

        if (count($children) > 0) {
            return [
                'view'     => 'category-navigator',
                'title'    => $displayTitle,
                'category' => $category,
                'children' => $children,
                'surface'  => $activeSurface,
                'parent'   => $parentNav,
            ];
        }

        $products = boots_get_products_in_category(
            (int) $category['id'],
            $activeSurface !== null ? (int) $activeSurface['id'] : null
        );
        return [
            'view'     => 'generation-grid',
            'title'    => $displayTitle,
            'category' => $category,
            'products' => $products,
            'surface'  => $activeSurface,
            'parent'   => $parentNav,
        ];
    }

    if (count($catSegments) >= 2) {
        $productSlug = array_pop($catSegments);
        $parentFullPath = '/' . BOOTS_ROOT_CATEGORY_SLUG . '/' . implode('/', $catSegments);
        $parentCategory = boots_find_category_by_full_path($parentFullPath);

        if ($parentCategory !== null) {
            $product = boots_find_product(
                (int) $parentCategory['id'],
                $productSlug,
                $activeSurface !== null ? (int) $activeSurface['id'] : null
            );
            if ($product !== null) {
                return [
                    'view'     => 'product',
                    'title'    => (string) ($product['title'] ?? 'Product'),
                    'product'  => $product,
                    'category' => $parentCategory,
                    'surface'  => $activeSurface,
                    'parent'   => boots_build_parent_nav($parentCategory, $activeSurface, true),
                ];
            }
        }
    }

    return ['view' => '404'];
}
