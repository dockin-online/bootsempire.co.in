<?php
/**
 * Boots Empire - Wishlist Page
 * Client-side wishlist backed by localStorage (boots_wishlist_v1).
 */
require_once __DIR__ . '/app/cms.php';

$pageTitle = 'Wishlist';

ob_start();
?>
<div class="framer-Y5wN5 framer-7xnR9 framer-z8Coy framer-XR1SL framer-1ndc8b4" id="boots-wishlist-page"
  style="width:100%; display:flex; flex-direction:column; align-items:center;">
  <div class="framer-45c6nf" data-framer-name="Container">
    <div class="framer-1n6m490" data-framer-name="Hero Section">
      <div class="framer-14njtr0" data-framer-name="Container">

        <a class="framer-xxoq3u framer-pu5eq8" data-framer-name="Last Page Navigation" href="/"
          style="text-decoration:none; cursor:pointer">
          <div class="framer-ezkXM framer-3go6db"></div>
          <div class="framer-makdnx" data-framer-component-type="RichTextContainer" style="transform:none">
            <p class="framer-text framer-styles-preset-1mq2mmv" data-styles-preset="lT1Or1PIR" dir="auto">Home</p>
          </div>
        </a>

        <div class="framer-1b25r3y" data-framer-component-type="RichTextContainer" style="transform:none">
          <h1 class="boots-zing-section-title">YOUR <span class="boots-green-accent">WISHLIST</span> <span id="boots-wishlist-heading-count" class="boots-wishlist-heading-count"></span></h1>
        </div>

      </div>

      <div id="boots-wishlist-grid" class="boots-wishlist-grid"></div>

      <div id="boots-wishlist-empty" class="boots-wishlist-empty" hidden>
        <p class="boots-wishlist-empty-text">Your wishlist is empty.</p>
        <a href="/shop/football-boots" class="boots-wishlist-browse-btn">Browse Boots</a>
      </div>
    </div>
  </div>
</div>
<?php
$templateContent = ob_get_clean();

require __DIR__ . '/views/layout.php';
