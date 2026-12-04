<?php
/**
 * Layout Type 3: Single Product Page (The Boot Itself)
 * Expects $route with keys: title, parent, product
 */
$parentTitle = $route['parent']['title'] ?? 'Home';
$parentUrl   = $route['parent']['url'] ?? '/';
$product     = $route['product'] ?? [];
$title       = (string) ($product['title'] ?? $route['title'] ?? '');
$images      = is_array($product['images'] ?? null) ? array_values($product['images']) : [];
$firstImg    = $images[0] ?? null;
?>
<!-- Layout Type 3: Single Product Page (The Boot Itself) -->
<div class="framer-KGvFT framer-7xnR9 framer-z8Coy framer-15zhurd" style="width:100%; display:flex; flex-direction:column; align-items:center;">
  <div class="framer-1iefdlk" data-framer-name="Container">
    <div class="framer-1aiola1" data-framer-name="Hero Section">
      <div class="framer-1s4xy4z" data-framer-name="Container">

        <!-- Back Navigation to Generation -->
        <a class="framer-1d4xm6v framer-pu5eq8" data-framer-name="Last Page Navigation" href="<?= boots_h($parentUrl) ?>"
          style="text-decoration:none; cursor:pointer">
          <div class="framer-ezkXM framer-1n4uio5"></div>
          <div class="framer-f2a7oa" data-framer-component-type="RichTextContainer" style="transform:none">
            <p class="framer-text framer-styles-preset-1mq2mmv" data-styles-preset="lT1Or1PIR" dir="auto"><?= boots_h($parentTitle) ?></p>
          </div>
        </a>

        <!-- Product Number / Title -->
        <div class="framer-ry75xb" data-framer-component-type="RichTextContainer" style="transform:none">
          <h1 class="framer-text framer-styles-preset-wimov3" data-styles-preset="uj4_Wvenb" dir="auto"><?= boots_h($title) ?></h1>
        </div>

      </div>

      <!-- Product Showcase Container -->
      <div class="framer-pytcm" data-framer-name="Container">

        <!-- Thumbnail Gallery (1 to 5+ images) -->
        <div class="framer-l69ckd" data-framer-name="Images Navigation Container" data-hide-scrollbars="true">
          <?php if (count($images) > 0): ?>
            <?php foreach ($images as $idx => $img):
              $imgUrl = boots_media_url($img);
              $imgW   = (int) ($img['width'] ?? 1000) ?: 1000;
              $imgH   = (int) ($img['height'] ?? 664) ?: 664;
              $isFirst = ($idx === 0);
            ?>
            <div class="ssr-variant">
              <div class="framer-1k4twhp boots-product-thumb <?= $isFirst ? 'is-active' : '' ?>" data-border="true"
                data-framer-name="Image <?= $idx + 1 ?>" style="cursor:pointer;">
                <div style="position:absolute;border-radius:inherit;top:0;right:0;bottom:0;left:0"
                  data-framer-background-image-wrapper="true">
                  <img decoding="auto" width="<?= $imgW ?>" height="<?= $imgH ?>"
                    sizes="(min-width: 1200px) 150px, (min-width: 810px) and (max-width: 1199.98px) 150px, (max-width: 809.98px) 75px"
                    src="<?= boots_h($imgUrl) ?>" alt="<?= boots_h($title) ?>"
                    style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:cover">
                </div>
              </div>
            </div>
            <?php endforeach; ?>
          <?php else: ?>
            <div class="ssr-variant">
              <div class="framer-1k4twhp boots-product-thumb is-active" data-border="true" data-framer-name="Image 1"
                style="cursor:pointer;">
                <div style="position:absolute;border-radius:inherit;top:0;right:0;bottom:0;left:0"
                  data-framer-background-image-wrapper="true">
                  <img decoding="auto" width="1000" height="664"
                    sizes="(min-width: 1200px) 150px, (min-width: 810px) and (max-width: 1199.98px) 150px, (max-width: 809.98px) 75px"
                    src="/assets/media/shared/social%20preview.jpg" alt="<?= boots_h($title) ?>"
                    style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:cover">
                </div>
              </div>
            </div>
          <?php endif; ?>
        </div>

        <!-- Main Display Image (Fixed 60vh on Desktop, Responsive on Tablet/Mobile) -->
        <div class="ssr-variant">
          <div class="framer-qwvwtj" data-framer-name="Current Image">
            <div style="position:absolute;border-radius:inherit;top:0;right:0;bottom:0;left:0"
              data-framer-background-image-wrapper="true">
              <?php
                $mainUrl = boots_media_url($firstImg);
                $mainW   = (int) ($firstImg['width'] ?? 1000) ?: 1000;
                $mainH   = (int) ($firstImg['height'] ?? 664) ?: 664;
              ?>
              <img decoding="async" fetchpriority="high" width="<?= $mainW ?>" height="<?= $mainH ?>" src="<?= boots_h($mainUrl) ?>"
                alt="<?= boots_h($title) ?>"
                sizes="(min-width: 1200px) max(150px, 100vw), (min-width: 810px) and (max-width: 1199.98px) max(150px, 100vw), (max-width: 809.98px) max(75px, calc(min(100vw - 40px, 1600px) - 30px))"
                style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:cover">
            </div>
          </div>
        </div>

      </div>

    </div>
  </div>
</div>
