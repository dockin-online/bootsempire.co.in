<?php
/**
 * Layout Type 2: Generation Leaf Grid (Direct Parent of Products)
 * Expects $route with keys: title, parent, category, products
 * Limits initial render to 25 products with a "Load More" button for the rest.
 */
$parentTitle = $route['parent']['title'] ?? 'Home';
$parentUrl   = $route['parent']['url'] ?? '/';
$title       = $route['title'] ?? '';
$category    = $route['category'] ?? [];
$products    = $route['products'] ?? [];
$catShopBase = boots_category_shop_url((string) ($category['fullPath'] ?? ''));

$initialLimit = 25;
$initialProducts = array_slice($products, 0, $initialLimit);
$remainingProducts = array_slice($products, $initialLimit);
$remainingPayload = [];
foreach ($remainingProducts as $prod) {
    $prodSlug = (string) ($prod['slug'] ?? $prod['id'] ?? '');
    $images = is_array($prod['images'] ?? null) ? $prod['images'] : [];
    $imgUrls = array_values(array_filter(array_map('boots_media_url', $images)));
    $firstImg = $images[0] ?? null;
    $remainingPayload[] = [
        'title'  => (string) ($prod['title'] ?? ''),
        'url'    => rtrim($catShopBase, '/') . '/' . rawurlencode($prodSlug),
        'imgUrl' => boots_media_url($firstImg),
        'images' => $imgUrls,
        'imgW'   => (int) ($firstImg['width'] ?? 1000) ?: 1000,
        'imgH'   => (int) ($firstImg['height'] ?? 664) ?: 664,
    ];
}
?>
<!-- Layout Type 2: Generation Leaf Grid (Direct Parent of Products) -->
<div class="framer-Y5wN5 framer-7xnR9 framer-z8Coy framer-XR1SL framer-1ndc8b4"
  style="width:100%; display:flex; flex-direction:column; align-items:center;">
  <div class="framer-45c6nf" data-framer-name="Container">
    <div class="framer-1n6m490" data-framer-name="Hero Section">
      <div class="framer-14njtr0" data-framer-name="Container">

        <!-- Back Navigation to Silo / Parent Model -->
        <a class="framer-xxoq3u framer-pu5eq8" data-framer-name="Last Page Navigation" href="<?= boots_h($parentUrl) ?>"
          style="text-decoration:none; cursor:pointer">
          <div class="framer-ezkXM framer-3go6db"></div>
          <div class="framer-makdnx" data-framer-component-type="RichTextContainer" style="transform:none">
            <p class="framer-text framer-styles-preset-1mq2mmv" data-styles-preset="lT1Or1PIR" dir="auto"><?= boots_h($parentTitle) ?></p>
          </div>
        </a>

        <!-- Generation Title -->
        <div class="framer-1b25r3y" data-framer-component-type="RichTextContainer" style="transform:none">
          <h1 class="framer-text framer-styles-preset-wimov3" data-styles-preset="uj4_Wvenb" dir="auto"><?= boots_h($title) ?></h1>
        </div>

      </div>

      <!-- Dynamic Product Grid -->
      <?php if (count($initialProducts) === 0): ?>
      <div class="boots-empty-state">
        <p>Products for this collection are coming soon.</p>
      </div>
      <?php else: ?>
      <div class="framer-1t60wnz" id="boots-product-grid">
        <?php foreach ($initialProducts as $idx => $prod):
          $prodSlug = (string) ($prod['slug'] ?? $prod['id'] ?? '');
          $prodUrl  = rtrim($catShopBase, '/') . '/' . rawurlencode($prodSlug);
          $prodTitle = (string) ($prod['title'] ?? '');
          $images = is_array($prod['images'] ?? null) ? $prod['images'] : [];
          $imgUrls = array_values(array_filter(array_map('boots_media_url', $images)));
          $firstImg = $images[0] ?? null;
          $imgUrl = boots_media_url($firstImg);
          $imgW = (int) ($firstImg['width'] ?? 1000) ?: 1000;
          $imgH = (int) ($firstImg['height'] ?? 664) ?: 664;
          $loadingAttr = $idx < 10 ? 'eager' : 'lazy';
          $priorityAttr = $idx < 5 ? ' fetchpriority="high"' : '';
        ?>
        <div class="ssr-variant">
          <a class="framer-1re04rx framer-zsqnn5" data-framer-name="Image" href="<?= boots_h($prodUrl) ?>"
            style="text-decoration:none; display:block; position:relative; border: 1px solid #e5e5e5; border-radius: 10px; overflow: hidden;"
            data-images="<?= boots_h(json_encode($imgUrls, JSON_UNESCAPED_SLASHES)) ?>"
            data-title="<?= boots_h($prodTitle) ?>">
            <div style="position:absolute;border-radius:inherit;top:0;right:0;bottom:0;left:0"
              data-framer-background-image-wrapper="true">
              <img loading="<?= $loadingAttr ?>" decoding="async"<?= $priorityAttr ?> width="<?= $imgW ?>" height="<?= $imgH ?>"
                sizes="(min-width: 1200px) max((min(100vw - 40px, 1600px) - 180px) / 5, 50px), (min-width: 810px) and (max-width: 1199.98px) max((min(100vw - 40px, 1600px) - 75px) / 4, 50px), (max-width: 809.98px) max((min(100vw - 40px, 1600px) - 45px) / 2, 50px)"
                src="<?= boots_h($imgUrl) ?>" alt="<?= boots_h($prodTitle) ?>"
                style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:cover">
            </div>
          </a>
        </div>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>

      <?php if (count($remainingPayload) > 0): ?>
      <div class="boots-load-more-wrap">
        <button type="button" id="boots-load-more-btn" class="boots-load-more-btn">Load More</button>
      </div>
      <script id="boots-grid-remaining" type="application/json"><?= json_encode($remainingPayload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?></script>
      <?php endif; ?>

    </div>
  </div>
</div>
<style>
.boots-empty-state {
  width: 100%;
  max-width: 560px;
  margin: 24px auto 48px;
  padding: 36px 24px;
  border: 1px solid #e5e5e5;
  border-radius: 16px;
  background: #fafafa;
  text-align: center;
  box-sizing: border-box;
}
.boots-empty-state p {
  margin: 0;
  font-family: "Google Sans", "Google Sans Placeholder", sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
  color: #555555;
}
#boots-prod-modal {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
}
#boots-prod-modal.is-open {
  display: flex;
}
#boots-prod-modal .boots-prod-modal-card {
  position: relative;
  background: #ffffff;
  border-radius: 18px;
  width: 100%;
  max-width: 680px;
  max-height: 90vh;
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
  overflow: hidden;
}
#boots-prod-modal .boots-prod-modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid #e5e5e5;
  background: rgba(255, 255, 255, 0.92);
  color: #111111;
  font-size: 20px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
#boots-prod-modal .boots-prod-modal-close:hover {
  background: #f3f3f3;
}
#boots-prod-modal .boots-prod-modal-title {
  margin: 0 36px 12px 0;
  font-family: "Google Sans", "Google Sans Placeholder", sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #111111;
  line-height: 1.3;
}
#boots-prod-modal .boots-prod-modal-track {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  border-radius: 12px;
  background: #f8f8f8;
}
#boots-prod-modal .boots-prod-modal-track::-webkit-scrollbar {
  display: none;
}
#boots-prod-modal .boots-prod-modal-slide {
  flex: 0 0 100%;
  width: 100%;
  scroll-snap-align: center;
  scroll-snap-stop: always;
  display: flex;
  align-items: center;
  justify-content: center;
}
#boots-prod-modal .boots-prod-modal-slide img {
  display: block;
  width: 100%;
  max-height: 54vh;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}
#boots-prod-modal .boots-prod-modal-thumbs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-top: 12px;
  scrollbar-width: none;
}
#boots-prod-modal .boots-prod-modal-thumbs::-webkit-scrollbar {
  display: none;
}
#boots-prod-modal .boots-prod-modal-thumb {
  flex: 0 0 auto;
  width: 56px;
  height: 56px;
  padding: 0;
  border-radius: 8px;
  border: 2px solid transparent;
  overflow: hidden;
  cursor: pointer;
  background: #f5f5f5;
  opacity: 0.65;
  transition: border-color 0.15s ease, opacity 0.15s ease;
}
#boots-prod-modal .boots-prod-modal-thumb.is-active {
  border: 2px solid #3AA63A;
  opacity: 1;
}
#boots-prod-modal .boots-prod-modal-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
#boots-prod-modal .boots-prod-modal-actions {
  display: flex;
  justify-content: center;
  padding-top: 14px;
}
#boots-prod-modal .boots-prod-modal-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  padding: 12px 20px;
  border-radius: 999px;
  background: #0B0B0B;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.2);
  font-family: "Google Sans", "Google Sans Placeholder", sans-serif;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  box-sizing: border-box;
  transition: transform 0.15s ease, background-color 0.15s ease;
}
#boots-prod-modal .boots-prod-modal-cta:hover {
  background: #1a1a1a;
  transform: translateY(-1px);
}
#boots-prod-modal .boots-prod-modal-cta-icon {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #3AA63A;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  box-sizing: border-box;
  flex-shrink: 0;
}
#boots-prod-modal .boots-prod-modal-cta-icon img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
