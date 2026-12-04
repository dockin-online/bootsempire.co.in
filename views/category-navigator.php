<?php
/**
 * Layout Type 1: Category Navigator (Upper Categories)
 * Expects $route with keys: title, parent, children, surface
 */
$parentTitle = $route['parent']['title'] ?? 'Home';
$parentUrl   = $route['parent']['url'] ?? '/';
$title       = $route['title'] ?? '';
$children    = $route['children'] ?? [];
$surface     = $route['surface'] ?? null;
?>
<!-- Layout Type 1: Category Navigator (Upper Categories) -->
<div class="framer-Mm79v framer-7xnR9 framer-z8Coy framer-wa64e framer-QLzGZ framer-XR1SL framer-13os1hj"
  style="width:100%; display:flex; flex-direction:column; align-items:center;">
  <div class="framer-7x5t9t" data-framer-name="Container">
    <div class="framer-p7ibjj" data-framer-name="Hero Section">
      <div class="framer-1j17cmo" data-framer-name="Container">

        <!-- Back Navigation to Parent -->
        <a class="framer-19a8u96 framer-28r13n" data-framer-name="Last Page Navigation" href="<?= boots_h($parentUrl) ?>"
          style="text-decoration:none; cursor:pointer">
          <div class="framer-ezkXM framer-1w53i2m"></div>
          <div class="framer-197dm54" data-framer-component-type="RichTextContainer" style="transform:none">
            <p class="framer-text framer-styles-preset-1mq2mmv" data-styles-preset="lT1Or1PIR" dir="auto"><?= boots_h($parentTitle) ?></p>
          </div>
        </a>

        <!-- Current Category Title -->
        <div class="framer-q346hh" data-framer-component-type="RichTextContainer" style="transform:none">
          <h1 class="framer-text framer-styles-preset-wimov3" data-styles-preset="uj4_Wvenb" dir="auto"><?= boots_h($title) ?></h1>
        </div>

        <!-- Children Selection Pill Buttons -->
        <div class="framer-11r2uo2" data-framer-name="Container"
          style="display:flex; flex-wrap:wrap; gap:12px; align-items:center;">
          <?php foreach ($children as $child):
            $childUrl = boots_category_shop_url((string) ($child['fullPath'] ?? ''), $surface);
          ?>
          <a href="<?= boots_h($childUrl) ?>" class="boots-category-pill"
            style="text-decoration:none; color:inherit; display:inline-flex;">
            <div class="framer-1ar6jkm" data-border="true" data-framer-name="Button Container"
              style="cursor:pointer; transition:transform 0.2s ease, border-color 0.2s ease;">
              <div class="ssr-variant">
                <div class="framer-1gye8if" data-framer-component-type="RichTextContainer" style="transform:none">
                  <p class="framer-text framer-styles-preset-jm1fxj" data-styles-preset="jHZzQ3giB" dir="auto"
                    style="--framer-text-alignment:center; white-space:nowrap;"><?= boots_h((string) ($child['name'] ?? '')) ?></p>
                </div>
              </div>
            </div>
          </a>
          <?php endforeach; ?>
        </div>

      </div>
    </div>
  </div>
</div>
