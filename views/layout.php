<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/cWNzaWgzU0F5SDZjQXdoWDlSUGpJVXZRLndvZmYy.woff2">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/a_d2835f64bac061e9.woff2">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/RFNjNPT1lLdHJ3MklLbG5yU2ppRWpvNS53b2ZmMg.woff2"><link rel="stylesheet" href="/templates/fonts.css">
  <title><?= boots_h($pageTitle) ?> | <?= boots_h(BOOTS_SITE_NAME) ?></title>

  <meta name="description"
    content="Boots Empire has been delivering top-quality football shoes worldwide since 2021. Trusted by players in 40+ countries, we ensure premium products and service.">
  <link rel="icon" href="/assets/a_2a77975ad4ffa7ac.svg">
  <link rel="apple-touch-icon" href="/assets/media/shared/bootsempire%20apple%20touch.png">

  <!-- Open Graph / Social -->
  <?php
  $ogScheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') ? 'https' : 'http';
  $ogHost   = (string) ($_SERVER['HTTP_HOST'] ?? 'stage.bootsempire.in');
  $ogOrigin = $ogScheme . '://' . $ogHost;
  $ogTitle  = $pageTitle . ' | ' . BOOTS_SITE_NAME;
  $ogDesc   = 'Boots Empire - Elite Football Boots worldwide shipping.';
  $ogImgUrl = $ogOrigin . '/assets/media/shared/social%20preview.jpg';
  $ogImgType = 'image/jpeg';
  $ogIsProduct = (isset($route['view']) && $route['view'] === 'product' && !empty($route['product']['images'][0]));
  if ($ogIsProduct) {
      $firstMedia = $route['product']['images'][0];
      $firstMediaUrl = boots_media_url($firstMedia);
      $firstMediaFile = basename((string) parse_url($firstMediaUrl, PHP_URL_PATH));
      if ($firstMediaFile !== '') {
          $ogImgUrl = $ogOrigin . '/og/' . rawurlencode($firstMediaFile) . '.jpg';
      }
      $ogTitle = (string) ($route['product']['title'] ?? $pageTitle) . ' | ' . BOOTS_SITE_NAME;
      $ogDesc  = 'Boots Empire';
  }
  ?>
  <meta property="og:type" content="website">
  <meta property="og:title" content="<?= boots_h($ogTitle) ?>">
  <meta property="og:description" content="<?= boots_h($ogDesc) ?>">
  <meta property="og:image" content="<?= boots_h($ogImgUrl) ?>">
  <meta property="og:image:type" content="<?= boots_h($ogImgType) ?>">
  <?php if ($ogIsProduct): ?>
  <meta property="og:image:width" content="800">
  <meta property="og:image:height" content="533">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="<?= boots_h($ogImgUrl) ?>">
  <?php endif; ?>

  <!-- Boots Empire Design System & Catalog Styles -->
  <link rel="stylesheet" href="/templates/framer-catalog-bundle.css?v=21">
  <link rel="stylesheet" href="/templates/main-template.css?v=52">

  <style>
    /* Force white background */
    html,
    body,
    :root body,
    html body {
      background: #ffffff !important;
      background-color: #ffffff !important;
    }

    /* Desktop 60vh fixed height for product image showcase */
    @media (min-width: 1200px) {

      .framer-qwvwtj,
      [data-framer-name="Current Image"],
      [data-framer-name="Current Image"] img {
        height: 60vh !important;
        width: auto !important;
        max-height: 60vh !important;
      }
    }

    /* Thumbnail gallery border styling */
    .boots-product-thumb,
    .framer-l69ckd [data-border="true"] {
      --border-color: var(--token-820852dc-8bbf-4e22-b9f2-11a31d111e02, #ababab) !important;
      border-color: #ababab !important;
    }

    .boots-product-thumb.is-active,
    .framer-l69ckd [data-border="true"].is-active {
      --border-color: var(--token-15f3899e-d39a-44e0-af6e-885a84d61e77, #3aa63a) !important;
      border-color: #3aa63a !important;
    }
  </style>
</head>

<body>
  <!-- Hidden SVG Sprite Symbol for Boots Empire Logo -->
  <svg style="display:none" aria-hidden="true">
    <symbol viewBox="0 0 133 35" id="svg-1774309681_5748">
      <path
        d="M 121.542 19.345 L 132.997 19.345 L 132.997 22.643 L 121.542 22.643 Z M 121.542 25.524 L 132.997 25.524 L 132.997 28.822 L 121.542 28.822 Z M 121.542 31.702 L 132.997 31.702 L 132.997 35 L 121.542 35 Z M 118.72 34.997 L 114.431 34.997 L 111.37 29.763 L 106.821 29.763 L 106.821 26.438 L 112.772 26.438 C 113.872 26.457 114.754 25.546 114.713 24.507 C 114.672 23.519 113.811 22.703 112.772 22.725 L 106.821 22.725 L 106.821 19.343 L 113.029 19.343 C 113.246 19.353 116.238 19.552 117.513 21.933 C 118.026 22.89 118.062 23.829 118.031 24.379 C 118.075 24.68 118.281 26.343 117.127 27.769 C 116.57 28.445 115.824 28.938 114.985 29.185 L 118.723 35 Z M 100.356 19.345 L 103.891 19.345 L 103.891 35 L 100.356 35 Z M 85.909 35 L 85.909 26.392 L 91.342 26.392 C 92.875 26.562 94.019 25.375 93.972 24.352 C 93.926 23.378 92.785 22.345 91.342 22.53 L 85.909 22.53 L 85.909 19.343 L 92.486 19.343 C 92.812 19.353 94.962 19.462 96.388 21.274 C 97.367 22.519 97.458 23.874 97.466 24.352 C 97.483 24.651 97.551 26.666 95.958 28.212 C 94.441 29.684 92.563 29.616 92.25 29.6 L 89.664 29.6 L 89.664 35 Z M 69.312 35 L 65.755 35 L 65.755 27.694 L 69.312 31.076 Z M 83.109 19.345 L 83.109 35 L 79.615 35 L 79.615 26.912 L 74.617 31.401 L 65.755 23.465 L 65.755 19.345 L 74.433 26.804 Z M 62.953 19.345 L 62.953 22.51 L 54.35 22.51 L 54.35 25.437 L 62.953 25.437 L 62.953 28.819 L 54.35 28.819 L 54.35 31.64 L 62.953 31.64 L 62.953 35 L 50.749 35 L 50.749 19.345 Z M 126.297 0 C 126.252 0.554 126.312 1.111 126.473 1.643 C 126.557 1.921 126.672 2.291 126.956 2.695 C 127.279 3.15 127.641 3.399 128.139 3.734 C 128.647 4.077 128.742 4.057 129.395 4.448 C 129.706 4.636 130.219 4.941 130.755 5.382 C 131.17 5.725 131.718 6.166 132.171 6.892 C 132.553 7.504 132.804 8.188 132.91 8.902 C 132.976 9.36 133.221 10.842 132.45 12.462 C 132.103 13.184 131.613 13.828 131.008 14.354 C 130.651 14.661 130.254 14.92 129.828 15.122 C 128.969 15.529 128.221 15.601 127.625 15.644 C 127.055 15.684 126.319 15.73 125.389 15.5 C 124.737 15.342 124.116 15.075 123.553 14.71 C 123.126 14.426 122.741 14.085 122.408 13.696 C 121.967 13.223 121.682 12.627 121.592 11.988 L 124.354 10.486 C 124.411 10.797 124.535 11.092 124.716 11.35 C 124.83 11.479 124.985 11.635 125.185 11.79 C 125.336 11.908 125.56 12.09 125.903 12.215 C 126.71 12.515 127.602 12.49 128.391 12.146 C 128.77 11.957 129.089 11.667 129.312 11.308 C 129.665 10.734 129.78 10.046 129.631 9.389 C 129.452 8.927 129.188 8.503 128.852 8.139 C 128.314 7.566 127.923 7.515 126.6 6.691 C 125.935 6.276 125.528 6.019 125.073 5.599 C 124.546 5.113 124.1 4.545 123.752 3.918 C 123.532 3.594 123.357 3.241 123.231 2.869 C 123.071 2.401 123.034 2.029 122.994 1.62 C 122.942 1.081 122.942 0.539 122.994 0 Z M 119.159 1.244 L 119.151 3.423 C 119.151 3.423 118.214 3.881 117.823 3.934 C 117.45 3.983 117.161 3.94 116.705 3.875 C 116.186 3.801 116.035 3.721 115.46 3.605 C 115.059 3.525 114.654 3.469 114.246 3.437 L 114.246 15.673 L 110.816 15.673 L 110.816 3.415 L 105.501 3.415 L 105.501 0 L 119.162 0 C 119.151 0.284 119.159 1.244 119.159 1.244 M 83.154 7.836 C 83.154 12.164 79.332 15.673 74.618 15.673 C 69.906 15.673 66.084 12.164 66.084 7.836 C 66.084 3.509 69.906 0 74.618 0 C 79.332 0 83.154 3.509 83.154 7.836 M 79.851 7.837 C 79.851 5.182 77.508 3.033 74.618 3.033 C 71.728 3.033 69.387 5.182 69.387 7.837 C 69.387 10.491 71.728 12.641 74.618 12.641 C 77.508 12.641 79.851 10.492 79.851 7.837 M 103.154 7.836 C 103.154 12.164 99.332 15.673 94.619 15.673 C 89.905 15.673 86.083 12.164 86.083 7.836 C 86.083 3.509 89.905 0 94.619 0 C 99.334 0 103.154 3.509 103.154 7.836 M 99.851 7.837 C 99.851 5.182 97.509 3.033 94.619 3.033 C 91.729 3.033 89.387 5.182 89.387 7.837 C 89.387 10.491 91.728 12.641 94.619 12.641 C 97.509 12.641 99.851 10.492 99.851 7.837 M 50.749 0 L 58.706 0 C 59.124 0.083 60.673 0.447 61.786 1.847 C 62.404 2.626 62.765 3.578 62.821 4.571 C 62.856 4.93 62.869 5.556 62.619 6.279 C 62.412 6.866 62.076 7.398 61.634 7.836 C 61.898 8.131 62.281 8.635 62.542 9.341 C 62.81 10.071 62.836 10.711 62.821 11.102 C 62.842 11.469 62.874 12.753 61.937 13.953 C 60.766 15.448 58.999 15.644 58.706 15.673 L 50.749 15.673 Z M 59.664 10.986 L 59.664 10.958 C 59.664 10.098 58.972 9.405 58.121 9.405 L 53.875 9.405 L 53.875 12.54 L 58.121 12.54 C 58.976 12.537 59.667 11.842 59.664 10.986 M 59.664 4.716 L 59.664 4.686 C 59.664 3.827 58.972 3.134 58.121 3.134 L 53.875 3.134 L 53.875 6.268 L 58.121 6.268 C 58.975 6.268 59.664 5.572 59.664 4.716 M 41.999 0 L 41.999 35 L 0 35 L 0 0 Z M 16.449 29.543 C 16.887 29.5 19.513 29.19 21.252 26.832 C 22.647 24.942 22.599 22.914 22.566 22.338 C 22.639 20.462 22.01 18.627 20.801 17.19 C 22.103 15.809 22.746 13.934 22.566 12.045 C 22.529 11.329 22.341 9.504 21.026 7.751 C 19.371 5.543 17.071 4.973 16.449 4.84 L 4.625 4.84 L 4.625 29.548 L 16.452 29.548 Z M 37.314 24.608 L 24.924 24.608 C 24.488 26.426 23.635 28.117 22.432 29.548 L 37.314 29.548 Z M 37.314 14.722 L 24.879 14.722 C 24.827 15.145 24.722 15.561 24.565 15.957 C 24.388 16.402 24.147 16.818 23.849 17.193 C 24.437 17.892 24.797 18.755 24.879 19.665 L 37.314 19.665 Z M 37.314 4.843 L 22.432 4.843 C 23.634 6.275 24.487 7.967 24.924 9.784 L 37.314 9.784 Z M 15.432 19.662 C 16.784 19.662 17.879 20.768 17.879 22.133 C 17.879 23.498 16.784 24.605 15.432 24.605 L 9.275 24.605 L 9.275 19.665 L 15.432 19.665 Z M 15.432 9.781 C 16.784 9.781 17.879 10.888 17.879 12.253 C 17.879 13.618 16.784 14.725 15.432 14.725 L 9.275 14.725 L 9.275 9.784 L 15.432 9.784 Z"
        fill="var(--token-18cb32d6-9a8e-4c9a-827e-05a7328cc52d, rgb(0, 0, 0))" />
    </symbol>
  </svg>

  <!-- Announcement Bar Ticker -->
  <?php require __DIR__ . '/partials/announcement.php'; ?>

  <!-- Main Navbar -->
  <?php require __DIR__ . '/partials/navbar.php'; ?>

  <!-- Dynamic Content -->
  <main id="main">
    <?= $templateContent ?>
  </main>

  <!-- Global Footer -->
  <?php require __DIR__ . '/partials/footer.php'; ?>

  <!-- Boots Empire Core Template Script -->
  <script src="/templates/main-template.js?v=44" defer></script>
</body>

</html>
