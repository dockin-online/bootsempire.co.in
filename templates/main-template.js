/**
 * Boots Empire - Main Template System
 * 
 * Central template script that loads on every page of the website.
 * Manages global components (Announcement Ticker, Navbar, Hero Slideshow, Community Card, Footer, Mobile Drawer, Floating Order Button).
 */

(function () {
  'use strict';

  function getBasePath() {
    let basePath = './';
    const path = window.location.pathname;
    if (path.includes('/pages/')) {
      const sub = path.substring(path.indexOf('/pages/'));
      const slashCount = (sub.match(/\//g) || []).length;
      if (slashCount > 1) {
        basePath = '../'.repeat(slashCount - 1);
      }
    }
    return basePath;
  }

  const BootsTemplate = {
    // Registered components map
    components: {},
    mounted: {},

    /**
     * Register a new component into the main template
     * @param {string} name - Component identifier name
     * @param {Object} config - { targetSelector: string, render: function(context), init: function() }
     */
    registerComponent: function (name, config) {
      this.components[name] = config;
      if (document.readyState !== 'loading') {
        this.mountComponent(name);
      }
    },

    /**
     * Mount a specific registered component to its target container
     * @param {string} name - Component name
     */
    mountComponent: function (name) {
      if (this.mounted[name]) return;
      this.mounted[name] = true;

      const config = this.components[name];
      if (!config) return;

      if (config.targetSelector) {
        const target = document.querySelector(config.targetSelector);
        if (target && typeof config.render === 'function') {
          if (target.innerHTML.trim() === '') {
            const html = config.render.call(config, this);
            target.innerHTML = html;
          }
        }
      }

      if (typeof config.init === 'function') {
        try {
          config.init.call(config, this);
        } catch (err) {
          if (window.console && console.error) console.error('[BootsTemplate]', name, err);
        }
      }
    },

    /**
     * Initialize all registered components
     */
    init: function () {
      for (const name of Object.keys(this.components)) {
        this.mountComponent(name);
      }
    }
  };

  // -------------------------------------------------------------
  // Component 1: Announcement Bar Ticker Component
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('announcementTicker', {
    targetSelector: '#boots-template-announcement-bar, .boots-announcement-bar',
    init: function () {
      const bar = document.querySelector('#boots-template-announcement-bar, .boots-announcement-bar');
      if (!bar) return;

      const singleSet = `
        <span class="boots-ticker-item">Worldwide Shipping</span>
        <span class="boots-ticker-dot">&bull;</span>
        <a class="boots-ticker-item boots-ticker-link" href="https://instagram.com/bootsempire10" target="_blank" rel="noopener">Join Boots Empire Community.</a>
        <span class="boots-ticker-dot">&bull;</span>
        <span class="boots-ticker-item">Trusted by more than 10,000+ players</span>
        <span class="boots-ticker-dot">&bull;</span>
      `;
      const fullSet = singleSet.repeat(4);

      let wrap = bar.querySelector('.boots-ticker-wrap');
      if (!wrap) {
        bar.innerHTML = `
          <div class="boots-ticker-wrap">
            <div class="boots-ticker-track">
              <div class="boots-ticker-content">${fullSet}</div>
              <div class="boots-ticker-content" aria-hidden="true">${fullSet}</div>
            </div>
          </div>
        `;
      } else {
        const contents = wrap.querySelectorAll('.boots-ticker-content');
        if (contents.length >= 2 && contents[0].children.length < 10) {
          contents[0].innerHTML = fullSet;
          contents[1].innerHTML = fullSet;
        }
      }
    }
  });

  // -------------------------------------------------------------
  // Component 2: Navbar Component
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('navbar', {
    targetSelector: '#FYNAz6zLh-yqnz5q, .boots-navbar-container',
    init: function () {
      const navContainer = document.querySelector('#FYNAz6zLh-yqnz5q, .boots-navbar-container');
      if (!navContainer) return;

      const basePath = getBasePath();
      const isLive = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      const homeHref = isLive ? '/' : `${basePath}index.html`;

      // Ensure all Logo links in the navbar redirect to site/index.html or / on live
      const logoLinks = navContainer.querySelectorAll('[data-framer-name="Logo"]');
      logoLinks.forEach(logo => {
        logo.href = homeHref;
      });

      // Update category & info links in the navbar
      navContainer.querySelectorAll('a').forEach(a => {
        const text = a.textContent.trim().toLowerCase();
        if (text === 'football boots') {
          a.href = isLive ? '/shop/football-boots' : `${basePath}pages/football-boots/index.html`;
        } else if (text === 'retro boots') {
          a.href = isLive ? '/shop/retro-boots' : `${basePath}pages/retro-boots/index.html`;
        } else if (text === 'gloves') {
          a.href = isLive ? '/shop/gloves' : `${basePath}pages/gloves/index.html`;
        } else if (text === 'accessories') {
          a.href = isLive ? '/shop/accessories' : `${basePath}pages/accessories/index.html`;
        } else if (text === 'about us' || text === 'about') {
          a.href = isLive ? '/about' : `${basePath}pages/about/index.html`;
        } else if (text === 'contact us' || text === 'contact') {
          a.href = isLive ? '/contact' : `${basePath}pages/contact/index.html`;
        }
      });

      // Ensure Tablet - Phone variant exists
      if (!navContainer.querySelector('[data-framer-name="Tablet - Phone"]')) {
        const mobileNavHtml = `
          <div class="ssr-variant hidden-gds7e7">
            <div class="framer-c8tIq framer-XR1SL framer-H1mkj framer-5opnal framer-v-1yzgqzb" data-border="true" data-framer-name="Tablet - Phone" style="--border-bottom-width:1px;--border-color:var(--token-820852dc-8bbf-4e22-b9f2-11a31d111e02, rgb(184, 184, 184));--border-left-width:0px;--border-right-width:0px;--border-style:solid;--border-top-width:0px;background-color:var(--token-2792bf1b-a665-46b2-aa9c-8a03d5378a5c, rgb(255, 255, 255));width:100%">
              <div class="framer-f84cm7" data-framer-name="Container">
                <div class="framer-ykws7b" data-framer-name="Main Container" style="border-bottom-left-radius:35px;border-bottom-right-radius:35px;border-top-left-radius:35px;border-top-right-radius:35px">
                  <a class="framer-7pxmnn framer-1pyxkx9" data-framer-name="Logo" href="${homeHref}" data-framer-page-link-current="true">
                    <div data-framer-component-type="SVG" class="framer-121c59h" aria-hidden="true" style="image-rendering:pixelated;flex-shrink:0">
                      <div class="svgContainer" style="width:100%;height:100%;aspect-ratio:inherit">
                        <svg style="width:100%;height:100%;"><use href="#svg-1774309681_5748"/></svg>
                      </div>
                    </div>
                  </a>
                  <div class="framer-1mmcnu2" data-framer-name="Buttons Container">
                    <div class="framer-1vl0tvn boots-mobile-search-btn" data-border="true" data-framer-name="Search Button" role="button" tabindex="0" aria-label="Search" style="--border-bottom-width:1px;--border-color:rgb(34, 34, 34);--border-left-width:1px;--border-right-width:1px;--border-style:dashed;--border-top-width:1px;cursor:pointer">
                      <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="rgb(0, 0, 0)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"></circle><line x1="21" y1="21" x2="15.8" y2="15.8"></line></svg>
                    </div>
                    <div class="framer-74rar9" data-border="true" data-framer-name="Hamburger Button" data-highlight="true" tabindex="0" style="--border-bottom-width:1px;--border-color:var(--token-18cb32d6-9a8e-4c9a-827e-05a7328cc52d, rgb(0, 0, 0));--border-left-width:1px;--border-right-width:1px;--border-style:dashed;--border-top-width:1px;cursor:pointer">
                      <div class="framer-vd3y7w">
                        <div class="framer-up0ggs" style="background-color:var(--token-18cb32d6-9a8e-4c9a-827e-05a7328cc52d, rgb(0, 0, 0));border-bottom-left-radius:2px;border-bottom-right-radius:2px;border-top-left-radius:2px;border-top-right-radius:2px"></div>
                        <div class="framer-1nmri92" style="background-color:var(--token-18cb32d6-9a8e-4c9a-827e-05a7328cc52d, rgb(0, 0, 0));border-bottom-left-radius:2px;border-bottom-right-radius:2px;border-top-left-radius:2px;border-top-right-radius:2px"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
        const temp = document.createElement('div');
        temp.innerHTML = mobileNavHtml;
        navContainer.appendChild(temp.firstElementChild);
      }
    }
  });

  // -------------------------------------------------------------
  // Component 3: Hero Slideshow Component
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('heroSlideshow', {
    init: function () {
      const container = document.querySelector('.boots-hero-slideshow, .framer-1l4j1oo');
      if (!container) return;

      const track = container.querySelector('.boots-slides-track');
      const slides = container.querySelectorAll('.boots-slide');
      const titleEl = container.querySelector('.boots-slide-title');
      const subtitleEl = container.querySelector('.boots-slide-subtitle');
      const buttonsContainer = container.querySelector('.boots-hero-buttons, .framer-1s3y5by');
      const shopBtn = container.querySelector('.boots-slide-shop-btn');
      const exploreBtn = container.querySelector('.boots-slide-explore-btn');
      const progressBars = container.querySelectorAll('.boots-progress-bar');
      const progressFills = container.querySelectorAll('.boots-progress-fill');

      if (!track || slides.length === 0) return;

      const basePath = getBasePath();
      const isLive = window.location.protocol === 'http:' || window.location.protocol === 'https:';

      const slideData = [
        {
          title: "NIKE Mercurial Dream Speed 006",
          subtitle: "Designed to meet the needs of the fastest players on earth.",
          shopLink: isLive ? "/shop/football-boots" : `${basePath}pages/football-boots/index.html`,
          exploreLink: isLive ? "/shop/football-boots/fg/nike/mercurial" : `${basePath}pages/football-boots/fg/nike/mercurial/index.html`
        },
        {
          title: "ADIDAS Predator Elite FT",
          subtitle: "Crafted for ultimate precision and game-changing control.",
          shopLink: isLive ? "/shop/football-boots" : `${basePath}pages/football-boots/index.html`,
          exploreLink: isLive ? "/shop/football-boots/fg" : `${basePath}pages/football-boots/fg/index.html`
        },
        {
          title: "PUMA Future 7 Ultimate",
          subtitle: "Engineered for creative playmakers and match winners.",
          shopLink: isLive ? "/shop/football-boots" : `${basePath}pages/football-boots/index.html`,
          exploreLink: isLive ? "/shop/football-boots/fg" : `${basePath}pages/football-boots/fg/index.html`
        }
      ];

      let currentIndex = 0;
      const totalSlides = slides.length;
      const slideDuration = 5000;
      let slideStartTime = Date.now();
      let isPaused = false;
      let isDragging = false;
      let startX = 0;
      let currentX = 0;
      const dragThreshold = 40;

      function updateTexts(index) {
        const data = slideData[index] || slideData[0];
        if (titleEl && subtitleEl) {
          titleEl.classList.add('boots-text-transitioning');
          subtitleEl.classList.add('boots-text-transitioning');
          if (buttonsContainer) buttonsContainer.classList.add('boots-text-transitioning');
          setTimeout(() => {
            titleEl.textContent = data.title;
            subtitleEl.textContent = data.subtitle;
            if (shopBtn && data.shopLink) shopBtn.href = data.shopLink;
            if (exploreBtn && data.exploreLink) exploreBtn.href = data.exploreLink;
            titleEl.classList.remove('boots-text-transitioning');
            subtitleEl.classList.remove('boots-text-transitioning');
            if (buttonsContainer) buttonsContainer.classList.remove('boots-text-transitioning');
          }, 200);
        }
      }

      function goToSlide(index) {
        if (index < 0) index = totalSlides - 1;
        if (index >= totalSlides) index = 0;
        currentIndex = index;

        const offset = -(currentIndex * (100 / totalSlides));
        track.style.transform = `translateX(${offset}%)`;

        updateTexts(currentIndex);

        progressBars.forEach((bar, i) => {
          bar.classList.toggle('active', i === currentIndex);
          const fill = bar.querySelector('.boots-progress-fill');
          if (fill) {
            if (i < currentIndex) fill.style.width = '100%';
            else if (i > currentIndex) fill.style.width = '0%';
            else fill.style.width = '0%';
          }
        });

        slideStartTime = Date.now();
      }

      function animateProgress() {
        if (!isPaused && !isDragging) {
          const elapsed = Date.now() - slideStartTime;
          const progress = Math.min(elapsed / slideDuration, 1);
          const currentFill = progressFills[currentIndex];
          if (currentFill) {
            currentFill.style.width = `${progress * 100}%`;
          }
          if (progress >= 1) {
            goToSlide((currentIndex + 1) % totalSlides);
          }
        }
        requestAnimationFrame(animateProgress);
      }

      progressBars.forEach((bar) => {
        bar.addEventListener('click', function (e) {
          e.stopPropagation();
          const targetIndex = parseInt(this.getAttribute('data-slide-index'), 10);
          if (!isNaN(targetIndex)) {
            goToSlide(targetIndex);
          }
        });
      });

      function handleDragStart(pageX) {
        isDragging = true;
        isPaused = true;
        startX = pageX;
        currentX = pageX;
        track.classList.add('is-grabbing');
      }

      function handleDragMove(pageX) {
        if (!isDragging) return;
        currentX = pageX;
        const diff = currentX - startX;
        const baseOffset = -(currentIndex * (100 / totalSlides));
        const containerWidth = container.offsetWidth || window.innerWidth || 1;
        const percentDiff = (diff / containerWidth) * (100 / totalSlides);
        track.style.transform = `translateX(${baseOffset + percentDiff}%)`;
      }

      function handleDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('is-grabbing');
        const diff = currentX - startX;

        if (diff < -dragThreshold) {
          goToSlide((currentIndex + 1) % totalSlides);
        } else if (diff > dragThreshold) {
          goToSlide((currentIndex - 1 + totalSlides) % totalSlides);
        } else {
          goToSlide(currentIndex);
        }
        isPaused = false;
        slideStartTime = Date.now();
      }

      track.addEventListener('mousedown', (e) => {
        e.preventDefault();
        handleDragStart(e.pageX);
      });
      window.addEventListener('mousemove', (e) => {
        if (isDragging) handleDragMove(e.pageX);
      });
      window.addEventListener('mouseup', () => {
        if (isDragging) handleDragEnd();
      });

      track.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) handleDragStart(e.touches[0].pageX);
      }, { passive: true });
      track.addEventListener('touchmove', (e) => {
        if (isDragging && e.touches.length === 1) handleDragMove(e.touches[0].pageX);
      }, { passive: true });
      track.addEventListener('touchend', () => {
        if (isDragging) handleDragEnd();
      });

      goToSlide(0);
      requestAnimationFrame(animateProgress);
    }
  });

  // -------------------------------------------------------------
  // Section Carousels Component (Surface, Players, Limited Edition, Production)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('sectionCarousels', {
    init: function () {
      const carousels = document.querySelectorAll('section[aria-roledescription="carousel"]');
      if (!carousels || carousels.length === 0) return;

      carousels.forEach(function (carouselSection) {
        const carousel = carouselSection.querySelector('.framer--carousel');
        const prevBtn = carouselSection.querySelector('.boots-surface-prev, .boots-carousel-prev, button[aria-label="Previous"]');
        const nextBtn = carouselSection.querySelector('.boots-surface-next, .boots-carousel-next, button[aria-label="Next"]');

        if (!carousel) return;

        function getScrollStep() {
          const containerWidth = carousel.clientWidth || 1000;
          return Math.max(330, containerWidth * 0.8);
        }

        function updateControls() {
          const maxScroll = carousel.scrollWidth - carousel.clientWidth - 5;
          const currentScroll = carousel.scrollLeft;

          if (prevBtn) {
            if (currentScroll <= 15) {
              prevBtn.style.opacity = '0';
              prevBtn.style.pointerEvents = 'none';
              prevBtn.style.cursor = 'default';
            } else {
              prevBtn.style.opacity = '1';
              prevBtn.style.pointerEvents = 'auto';
              prevBtn.style.cursor = 'pointer';
            }
          }

          if (nextBtn) {
            if (currentScroll >= maxScroll) {
              nextBtn.style.opacity = '0';
              nextBtn.style.pointerEvents = 'none';
              nextBtn.style.cursor = 'default';
            } else {
              nextBtn.style.opacity = '1';
              nextBtn.style.pointerEvents = 'auto';
              nextBtn.style.cursor = 'pointer';
            }
          }
        }

        if (prevBtn) {
          prevBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            carousel.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
          });
        }

        if (nextBtn) {
          nextBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            carousel.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
          });
        }

        carousel.addEventListener('scroll', updateControls, { passive: true });
        window.addEventListener('resize', updateControls);
        updateControls();
      });

      // Surface Section 3D Card Flip (Info "i" Button & Back Button)
      const surfaceSection = document.querySelector('.framer-kzkek7[data-framer-name="Surface Section"]');
      if (surfaceSection) {
        const cards = surfaceSection.querySelectorAll('.framer-bXZo0');
        cards.forEach(function (card) {
          const infoBtn = card.querySelector('.framer-cnojq3, [data-framer-name="Info Button"]');
          const backBtn = card.querySelector('.boots-surface-back-btn, .framer-o8eb83, [data-framer-name="Close Button"]');

          if (infoBtn) {
            infoBtn.addEventListener('click', function (e) {
              e.preventDefault();
              e.stopPropagation();
              e.stopImmediatePropagation();
              card.classList.add('is-flipped');
              card.classList.add('show-info');
            });
          }

          if (backBtn) {
            backBtn.addEventListener('click', function (e) {
              e.preventDefault();
              e.stopPropagation();
              e.stopImmediatePropagation();
              card.classList.remove('is-flipped');
              card.classList.remove('show-info');
            });
          }

          card.addEventListener('click', function (e) {
            if (card.classList.contains('is-flipped') || card.classList.contains('show-info')) {
              if (!e.target.closest('.boots-surface-back-btn, .framer-o8eb83')) {
                e.preventDefault();
                e.stopPropagation();
              }
            }
          });
        });
      }
    }
  });

  // -------------------------------------------------------------
  // Infinite Tickers Component (Customers & Reviews)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('infiniteTickers', {
    init: function () {
      function setupTicker(sectionSelector, wrapperSelector, animClass, durationSec) {
        const section = document.querySelector(sectionSelector);
        if (!section) return;

        const wrapper = section.querySelector(wrapperSelector);
        if (!wrapper) return;

        const originalUl = wrapper.querySelector('ul');
        if (!originalUl || wrapper.querySelector('.boots-card-ticker-track')) return;

        const items = Array.from(originalUl.children);
        items.forEach(function (li) {
          li.style.transform = 'none';
        });

        const content1 = document.createElement('ul');
        content1.className = 'boots-card-ticker-content';
        while (originalUl.firstChild) {
          content1.appendChild(originalUl.firstChild);
        }

        const content2 = content1.cloneNode(true);
        content2.setAttribute('aria-hidden', 'true');

        const track = document.createElement('div');
        track.className = 'boots-card-ticker-track ' + animClass;
        track.appendChild(content1);
        track.appendChild(content2);

        wrapper.innerHTML = '';
        wrapper.classList.add('boots-infinite-ticker');
        wrapper.appendChild(track);

        // Draggable / Slideable interaction
        let isPointerDown = false;
        let startPointerX = 0;
        let startTranslateX = 0;
        let currentTranslateX = 0;
        let hasMoved = false;

        function getTrackTranslateX() {
          const style = window.getComputedStyle(track);
          if (typeof DOMMatrixReadOnly !== 'undefined') {
            const matrix = new DOMMatrixReadOnly(style.transform);
            return matrix.m41 || 0;
          }
          const match = style.transform.match(/matrix\(([^)]+)\)/);
          if (match) {
            const parts = match[1].split(',');
            return parseFloat(parts[4]) || 0;
          }
          return 0;
        }

        function onPointerDown(e) {
          if (e.button && e.button !== 0) return;
          if (e.type === 'mousedown') {
            e.preventDefault();
          }
          isPointerDown = true;
          hasMoved = false;
          startPointerX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX) || 0;
          startTranslateX = getTrackTranslateX();
          currentTranslateX = startTranslateX;

          track.style.setProperty('animation', 'none', 'important');
          track.style.setProperty('transform', 'translateX(' + currentTranslateX + 'px)', 'important');
          wrapper.classList.add('is-dragging');
        }

        function onPointerMove(e) {
          if (!isPointerDown) return;
          const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX) || 0;
          const deltaX = clientX - startPointerX;
          if (Math.abs(deltaX) > 3) {
            hasMoved = true;
          }
          currentTranslateX = startTranslateX + deltaX;
          track.style.setProperty('transform', 'translateX(' + currentTranslateX + 'px)', 'important');
        }

        function onPointerUp() {
          if (!isPointerDown) return;
          isPointerDown = false;
          wrapper.classList.remove('is-dragging');

          const halfWidth = content1.offsetWidth || 1;
          let normalizedX = currentTranslateX % halfWidth;
          if (normalizedX > 0) {
            normalizedX -= halfWidth;
          }

          const progress = (-normalizedX) / halfWidth;
          const elapsed = progress * durationSec;

          track.style.removeProperty('transform');
          track.style.removeProperty('animation');
          track.style.setProperty('animation-delay', '-' + elapsed + 's', 'important');
        }

        wrapper.addEventListener('click', function (e) {
          if (hasMoved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }, true);

        wrapper.addEventListener('mousedown', onPointerDown);
        window.addEventListener('mousemove', onPointerMove);
        window.addEventListener('mouseup', onPointerUp);

        wrapper.addEventListener('touchstart', onPointerDown, { passive: true });
        window.addEventListener('touchmove', onPointerMove, { passive: true });
        window.addEventListener('touchend', onPointerUp, { passive: true });
        window.addEventListener('touchcancel', onPointerUp, { passive: true });
      }

      setupTicker('[data-framer-name="Customer Section"]', '.framer-h6dn14', 'boots-card-ticker-track-customers', 45);
      setupTicker('[data-framer-name="Reviews Section"]', '.framer-zyziam', 'boots-card-ticker-track-reviews', 55);
    }
  });

  // -------------------------------------------------------------
  // Boots Production Video Player Component
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('videoCards', {
    init: function () {
      const section = document.querySelector('[data-framer-name="Boots Production Section"]');
      if (!section) return;

      const isMobileTablet = window.innerWidth < 1200;
      const videoCards = section.querySelectorAll('.framer-5sUL9');

      function formatDuration(sec) {
        if (!sec || isNaN(sec) || !isFinite(sec)) return '0:00';
        const total = Math.round(sec);
        const m = Math.floor(total / 60);
        const s = total % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
      }

      const isDesktop = (window.innerWidth || document.documentElement.clientWidth) >= 1200;

      videoCards.forEach(function (card, idx) {
        if (card._bootsVideoInit) return;
        card._bootsVideoInit = true;

        const video = card.querySelector('video');
        if (!video) return;

        function ensureVideoSrc() {
          if (!video.getAttribute('src') && video.dataset && video.dataset.src) {
            video.src = video.dataset.src;
          }
        }
        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                if (isDesktop || idx === 0) {
                  ensureVideoSrc();
                  video.muted = true;
                  video.play().then(updatePlayState).catch(function () { });
                }
                io.disconnect();
              }
            });
          }, { rootMargin: '250px 0px' });
          io.observe(card);
        }

        video.muted = true;
        video.playsInline = true;

        const progressBar = card.querySelector('.framer-1bciu63');
        const durationText = card.querySelector('.framer-1q3durz p') || card.querySelector('.framer-1q3durz');

        function updateDuration() {
          if (video.duration && isFinite(video.duration) && durationText) {
            durationText.textContent = formatDuration(video.duration);
          }
        }

        function updateProgress() {
          if (!progressBar) return;
          const pct = (video.duration && isFinite(video.duration) && video.duration > 0)
            ? Math.min(100, Math.max(0, (video.currentTime / video.duration) * 100))
            : 0;
          progressBar.style.background = `linear-gradient(90deg, var(--token-15f3899e-d39a-44e0-af6e-885a84d61e77, rgb(58, 166, 58)) ${pct}%, var(--token-2792bf1b-a665-46b2-aa9c-8a03d5378a5c, rgb(255, 255, 255)) ${pct}%)`;
        }

        if (video.readyState >= 1) {
          updateDuration();
          updateProgress();
        } else {
          video.addEventListener('loadedmetadata', function () {
            updateDuration();
            updateProgress();
          });
        }

        video.addEventListener('timeupdate', updateProgress);
        video.addEventListener('seeked', updateProgress);
        video.addEventListener('ended', updateProgress);
        video.addEventListener('play', updatePlayState);
        video.addEventListener('pause', updatePlayState);
        updateProgress();
        updatePlayState();

        if (progressBar) {
          progressBar.style.cursor = 'pointer';
          progressBar.addEventListener('click', function (e) {
            e.stopPropagation();
            e.preventDefault();
            const rect = progressBar.getBoundingClientRect();
            if (rect.width > 0 && video.duration && isFinite(video.duration)) {
              const clickPos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              video.currentTime = clickPos * video.duration;
              updateProgress();
            }
          });
        }

        let animId = null;
        function stepProgress() {
          updateProgress();
          if (!video.paused && !video.ended) {
            animId = requestAnimationFrame(stepProgress);
          }
        }

        function updatePlayState() {
          if (video.paused) {
            card.classList.remove('boots-video-playing');
            card.classList.add('boots-video-paused');
          } else {
            card.classList.remove('boots-video-paused');
            card.classList.add('boots-video-playing');
          }
        }

        if (isMobileTablet) {
          video.pause();
          video.autoplay = false;
          updatePlayState();
        } else {
          if (!video.paused) {
            updatePlayState();
            animId = requestAnimationFrame(stepProgress);
          } else {
            video.addEventListener('play', function () {
              updatePlayState();
              animId = requestAnimationFrame(stepProgress);
            }, { once: true });
          }
        }

        video.addEventListener('play', function () {
          updatePlayState();
          if (animId) cancelAnimationFrame(animId);
          animId = requestAnimationFrame(stepProgress);
        });

        video.addEventListener('pause', function () {
          updatePlayState();
          if (animId) cancelAnimationFrame(animId);
          updateProgress();
        });

        card.style.cursor = 'pointer';
        card.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (video.paused) {
            // On mobile/tablet, pause any other playing videos to save CPU/GPU; on desktop allow multiple
            if ((window.innerWidth || document.documentElement.clientWidth) < 1200) {
              section.querySelectorAll('video').forEach(function (other) {
                if (other !== video && !other.paused) {
                  other.pause();
                }
              });
            }
            ensureVideoSrc();
            video.muted = true;
            video.play().then(updatePlayState).catch(function () { });
          } else {
            video.pause();
            updatePlayState();
          }
        });
      });
    }
  });

  // Shared CMS categories loader & fuzzy helpers
  let __bootsCatsCache = null;
  let __bootsCatsPromise = null;
  function loadCmsCategories() {
    if (__bootsCatsCache) return Promise.resolve(__bootsCatsCache);
    if (__bootsCatsPromise) return __bootsCatsPromise;
    __bootsCatsPromise = fetch('/api/categories-search')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        __bootsCatsCache = Array.isArray(data && data.categories) ? data.categories : [];
        return __bootsCatsCache;
      })
      .catch(function () {
        __bootsCatsCache = [];
        return [];
      });
    return __bootsCatsPromise;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  // -------------------------------------------------------------
  // Component 7: Mobile Navigation Drawer Component (Dynamic CMS Drill-Down)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('mobileMenu', {
    init: function () {
      let menuOverlay = document.getElementById('boots-mobile-menu-overlay');
      const aboutLink = '/about';
      const contactLink = '/contact';

      const fallbackRoots = [
        { id: -1, parentId: 0, name: 'Football Boots', url: '/shop/football-boots' },
        { id: -2, parentId: 0, name: 'Retro Boots', url: '/shop/retro-boots' },
        { id: -3, parentId: 0, name: 'Gloves', url: '/shop/gloves' },
        { id: -4, parentId: 0, name: 'Accessories', url: '/shop/accessories' }
      ];

      if (!menuOverlay) {
        menuOverlay = document.createElement('div');
        menuOverlay.id = 'boots-mobile-menu-overlay';
        document.body.appendChild(menuOverlay);
      }
      menuOverlay.style.cssText = '';
      menuOverlay.className = 'boots-mobile-menu-overlay';
      menuOverlay.innerHTML = `
          <div class="boots-mobile-backdrop"></div>
          <nav class="boots-mobile-drawer" aria-label="Mobile navigation">
            <div class="boots-mobile-header">
              <button type="button" class="boots-mobile-back" hidden>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
                <span class="boots-mobile-back-label">Shop All</span>
              </button>
              <button type="button" class="boots-mobile-close" aria-label="Close menu">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <h3 class="boots-mobile-title">Shop All</h3>
            <div class="boots-mobile-list"></div>
            <div class="boots-mobile-footer">
              <a class="boots-mobile-footer-link" href="${aboutLink}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                <span>About Us</span>
              </a>
              <a class="boots-mobile-footer-link" href="${contactLink}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><polyline points="22,6 12,13 2,6"></polyline></svg>
                <span>Contact Us</span>
              </a>
              <a class="boots-mobile-footer-link" href="https://portfolio.bootsempire.in" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                <span>Why we are Best</span>
              </a>
            </div>
          </nav>
        `;

      const backdrop = menuOverlay.querySelector('.boots-mobile-backdrop');
      const closeBtn = menuOverlay.querySelector('.boots-mobile-close');
      const backBtn = menuOverlay.querySelector('.boots-mobile-back');
      const backLabel = menuOverlay.querySelector('.boots-mobile-back-label');
      const titleEl = menuOverlay.querySelector('.boots-mobile-title');
      const listEl = menuOverlay.querySelector('.boots-mobile-list');

      // Navigation stack: [{ id: 0, title: 'Shop All' }, ...]
      let navStack = [{ id: 0, title: 'Shop All' }];

      function getChildrenOf(parentId, cats) {
        return (cats || []).filter(function (c) {
          return Number(c.parentId || 0) === Number(parentId);
        });
      }

      function renderLevel() {
        const cats = __bootsCatsCache && __bootsCatsCache.length ? __bootsCatsCache : fallbackRoots;
        const current = navStack[navStack.length - 1];
        const prev = navStack.length > 1 ? navStack[navStack.length - 2] : null;

        titleEl.textContent = current.title;
        if (prev) {
          backBtn.hidden = false;
          backLabel.textContent = prev.title;
        } else {
          backBtn.hidden = true;
        }

        const children = getChildrenOf(current.id, cats);
        listEl.innerHTML = children.map(function (cat) {
          const hasKids = getChildrenOf(cat.id, cats).length > 0;
          if (hasKids) {
            return `
              <button type="button" class="boots-mobile-row" data-cat-id="${cat.id}" data-cat-name="${escapeHtml(cat.name)}">
                <span>${escapeHtml(cat.name)}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            `;
          }
          return `
            <a href="${escapeHtml(cat.url)}" class="boots-mobile-row">
              <span>${escapeHtml(cat.name)}</span>
            </a>
          `;
        }).join('');
      }

      function openMenu(e) {
        if (e) e.preventDefault();
        navStack = [{ id: 0, title: 'Shop All' }];
        renderLevel();
        menuOverlay.style.display = 'block';
        menuOverlay.classList.add('is-open');
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        loadCmsCategories().then(function () {
          renderLevel();
        });
      }

      function closeMenu(e) {
        if (e) e.preventDefault();
        menuOverlay.classList.remove('is-open');
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
      }

      if (!document._bootsMobileDelegated) {
        document._bootsMobileDelegated = true;
        document.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-framer-name="Hamburger Button"]');
          if (btn) openMenu(e);
        });
      }

      if (!menuOverlay._bootsNavInit) {
        menuOverlay._bootsNavInit = true;
        closeBtn.addEventListener('click', closeMenu);
        backdrop.addEventListener('click', closeMenu);
        backBtn.addEventListener('click', function () {
          if (navStack.length > 1) {
            navStack.pop();
            renderLevel();
          }
        });
        listEl.addEventListener('click', function (e) {
          const btn = e.target.closest('button.boots-mobile-row[data-cat-id]');
          if (btn) {
            navStack.push({
              id: Number(btn.getAttribute('data-cat-id')),
              title: btn.getAttribute('data-cat-name') || 'Back'
            });
            renderLevel();
            return;
          }
          const link = e.target.closest('a.boots-mobile-row');
          if (link) closeMenu();
        });
        menuOverlay.querySelectorAll('.boots-mobile-footer-link').forEach(function (link) {
          link.addEventListener('click', closeMenu);
        });
      }
    }
  });

  // -------------------------------------------------------------
  // Component 8: Community Card Component
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('communityCard', {
    targetSelector: '.boots-community-card-container',
    init: function () {
      const ccContainers = document.querySelectorAll('.boots-community-card-container');
      ccContainers.forEach(function (cc) {
        const phoneJoin = cc.querySelector('[data-framer-name="Mobile"] .framer-mivm83-container, [data-framer-name="Phone"] .framer-mivm83-container, .framer-v-vuxdfb .framer-mivm83-container');
        if (phoneJoin) {
          phoneJoin.style.position = 'absolute';
          phoneJoin.style.top = '15px';
          phoneJoin.style.right = '15px';
          phoneJoin.style.bottom = 'auto';
          phoneJoin.style.left = 'auto';
          phoneJoin.style.zIndex = '2';
        }
      });
    }
  });

  // -------------------------------------------------------------
  // Component 9: Footer Component
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('footer', {
    targetSelector: '.boots-footer-container',
    init: function () {
      const footerContainer = document.querySelector('.boots-footer-container');
      if (!footerContainer) return;

      const basePath = getBasePath();
      const isLive = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      const homeHref = isLive ? '/' : `${basePath}index.html`;

      // Update all Home links in the footer
      const allLinks = footerContainer.querySelectorAll('a');
      allLinks.forEach(a => {
        if (a.textContent.trim().toLowerCase() === 'home') {
          a.href = homeHref;
        }
      });

      // Update any Logo links in the footer
      const logoLinks = footerContainer.querySelectorAll('[data-framer-name="Logo"]');
      logoLinks.forEach(logo => {
        logo.href = homeHref;
      });

      const phoneJoin = footerContainer.querySelector('[data-framer-name="Phone"] .framer-mivm83-container, .framer-v-vuxdfb .framer-mivm83-container');
      if (phoneJoin) {
        phoneJoin.style.position = 'absolute';
        phoneJoin.style.top = '15px';
        phoneJoin.style.right = '15px';
        phoneJoin.style.bottom = 'auto';
        phoneJoin.style.left = 'auto';
        phoneJoin.style.zIndex = '2';
      }
    }
  });

  // -------------------------------------------------------------
  // Component 10: Floating Instagram Order Now Button (IG Tablet - Mobile)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('floatingOrderButton', {
    init: function () {
      const imgPath = '/assets/media/shared/instagram-order.svg';
      const existing = document.querySelector('.boots-floating-order-now a');
      if (existing) {
        existing.outerHTML = `<a class="framer-wetnG framer-wa64e framer-ulqofz framer-v-jg8gsd framer-vxg36d boots-ig-order-btn boots-ig-mobile-btn" data-border="true" data-framer-name="IG Tablet - Mobile" href="https://wa.me/918826524723" target="_blank" style="--border-bottom-width:1px;--border-color:rgb(149, 124, 214);--border-left-width:1px;--border-right-width:1px;--border-style:solid;--border-top-width:1px;background-color:var(--token-2792bf1b-a665-46b2-aa9c-8a03d5378a5c, rgb(255, 255, 255));border-radius:30px"><div class="framer-184bgm4" data-framer-component-type="RichTextContainer" style="transform:none"><p class="framer-text framer-styles-preset-jm1fxj" data-styles-preset="jHZzQ3giB" dir="auto"><span data-text-fill="true" class="framer-text boots-ig-gradient-text">Order Now</span></p></div><div class="framer-1qwuz5l boots-ig-icon-mobile" data-framer-name="Image"><div style="position:absolute;border-radius:inherit;top:0;right:0;bottom:0;left:0" data-framer-background-image-wrapper="true"><img decoding="async" width="132" height="132" src="${imgPath}" alt="" style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:cover"></div></div></a>`;
        return;
      }

      if (document.querySelector('.boots-floating-order-now-wrapper')) return;
      const floatBtn = document.createElement('div');
      floatBtn.className = 'ssr-variant hidden-gds7e7 boots-floating-order-now-wrapper';
      floatBtn.innerHTML = `
        <div class="framer-u6sc3y-container boots-floating-order-now hidden-gds7e7">
          <a class="framer-wetnG framer-wa64e framer-ulqofz framer-v-jg8gsd framer-vxg36d boots-ig-order-btn boots-ig-mobile-btn" data-border="true" data-framer-name="IG Tablet - Mobile" href="https://wa.me/918826524723" target="_blank" style="--border-bottom-width:1px;--border-color:rgb(149, 124, 214);--border-left-width:1px;--border-right-width:1px;--border-style:solid;--border-top-width:1px;background-color:var(--token-2792bf1b-a665-46b2-aa9c-8a03d5378a5c, rgb(255, 255, 255));border-radius:30px">
            <div class="framer-184bgm4" data-framer-component-type="RichTextContainer" style="transform:none">
              <p class="framer-text framer-styles-preset-jm1fxj" data-styles-preset="jHZzQ3giB" dir="auto"><span data-text-fill="true" class="framer-text boots-ig-gradient-text">Order Now</span></p>
            </div>
            <div class="framer-1qwuz5l boots-ig-icon-mobile" data-framer-name="Image">
              <div style="position:absolute;border-radius:inherit;top:0;right:0;bottom:0;left:0" data-framer-background-image-wrapper="true">
                <img decoding="async" width="132" height="132" src="${imgPath}" alt="" style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:cover">
              </div>
            </div>
          </a>
        </div>
      `;
      document.body.appendChild(floatBtn);
    }
  });

  // -------------------------------------------------------------
  // Component: Product Image Gallery Interactive Switching
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('productGallery', {
    targetSelector: '[data-framer-name="Current Image"]',
    init: function () {
      const currentImg = document.querySelector('[data-framer-name="Current Image"] img');
      const thumbs = document.querySelectorAll('.framer-l69ckd [data-framer-name^="Image "], .framer-l69ckd .boots-product-thumb');
      if (!currentImg || thumbs.length === 0) return;

      thumbs.forEach(thumb => {
        thumb.style.cursor = 'pointer';
        thumb.addEventListener('click', function () {
          const thumbImg = this.querySelector('img');
          if (thumbImg && thumbImg.src) {
            currentImg.src = thumbImg.src;
            if (thumbImg.srcset) currentImg.srcset = thumbImg.srcset;
          }
          thumbs.forEach(t => {
            t.style.setProperty('--border-color', 'var(--token-820852dc-8bbf-4e22-b9f2-11a31d111e02, #ababab)', 'important');
            t.classList.remove('is-active');
          });
          this.style.setProperty('--border-color', 'var(--token-15f3899e-d39a-44e0-af6e-885a84d61e77, #3aa63a)', 'important');
          this.classList.add('is-active');
        });
      });
    }
  });

  // -------------------------------------------------------------
  // Component: Interactive FAQ Accordion
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('faqAccordion', {
    targetSelector: '.framer-pTUAu',
    init: function () {
      if (document._bootsFaqDelegated) return;
      document._bootsFaqDelegated = true;

      document.addEventListener('click', function (e) {
        const item = e.target.closest('.framer-pTUAu .framer-NNzBJ');
        if (!item) return;
        e.preventDefault();
        const faqContainer = item.closest('.framer-pTUAu');
        const items = faqContainer ? faqContainer.querySelectorAll('.framer-NNzBJ') : [];
        const isOpen = item.getAttribute('data-framer-name') === 'Open' || item.classList.contains('is-open');

        items.forEach(function (other) {
          other.setAttribute('data-framer-name', 'Closed');
          other.classList.remove('is-open');
        });

        if (!isOpen) {
          item.setAttribute('data-framer-name', 'Open');
          item.classList.add('is-open');
        }
      });
    }
  });

  // -------------------------------------------------------------
  // Component 11: Dynamic Responsive Breakpoints Controller
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('responsiveBreakpoints', {
    init: function () {
      function syncBreakpoints() {
        const width = window.innerWidth || document.documentElement.clientWidth;
        const framerRootElements = document.querySelectorAll('.framer-S1ISV[data-layout-template="true"]');

          framerRootElements.forEach(el => {
            if (width >= 1200) {
              // Desktop
              el.classList.add('framer-gds7e7', 'framer-1b8kx8p', 'framer-13os1hj');
              el.classList.remove('framer-blolf3', 'framer-1mui2ca', 'framer-1ugkspt', 'framer-17ra0cu');
            } else if (width >= 810) {
              // Tablet
              el.classList.add('framer-blolf3', 'framer-1mui2ca');
              el.classList.remove('framer-gds7e7', 'framer-1b8kx8p', 'framer-13os1hj', 'framer-1ugkspt', 'framer-17ra0cu');
            } else {
              // Mobile
              el.classList.add('framer-1ugkspt', 'framer-17ra0cu');
              el.classList.remove('framer-gds7e7', 'framer-1b8kx8p', 'framer-13os1hj', 'framer-blolf3', 'framer-1mui2ca');
            }
          });
        }

      window.addEventListener('resize', syncBreakpoints, { passive: true });
        syncBreakpoints();
      }
    });

  // -------------------------------------------------------------
  // Component 12: Desktop Navbar Smart Fuzzy Category Search
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('navbarSearch', {
    init: function () {
      const searchBars = document.querySelectorAll('.boots-navbar-container [data-framer-name="Search Bar"], .boots-navbar-container [data-framer-name="Search Button"]');
      if (searchBars.length === 0) return;

      let selectedIndex = -1;

      function levenshtein(a, b) {
        const m = a.length, n = b.length;
        if (Math.abs(m - n) > 2) return 99;
        const dp = new Array(n + 1);
        for (let j = 0; j <= n; j++) dp[j] = j;
        for (let i = 1; i <= m; i++) {
          let prev = dp[0];
          dp[0] = i;
          for (let j = 1; j <= n; j++) {
            const tmp = dp[j];
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
            prev = tmp;
          }
        }
        return dp[n];
      }

      function scoreTokenAgainstWords(tok, words, fullText) {
        if (fullText.includes(tok)) {
          for (let i = 0; i < words.length; i++) {
            if (words[i] === tok) return 50;
            if (words[i].startsWith(tok)) return 40;
          }
          return 25;
        }
        if (tok.length <= 3) return 0; // Short tokens (e.g. "14", "fg") must match strictly
        const maxDist = tok.length >= 7 ? 2 : 1;
        let best = 0;
        for (let i = 0; i < words.length; i++) {
          const w = words[i];
          if (w.length < 3) continue;
          const d = levenshtein(tok, w);
          if (d <= maxDist) {
            const s = d === 1 ? 18 : 12;
            if (s > best) best = s;
          }
        }
        return best;
      }

      let overlay = document.getElementById('boots-search-overlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'boots-search-overlay';
        overlay.className = 'boots-search-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Search categories');
        overlay.innerHTML = `
          <div class="boots-search-modal">
            <div class="boots-search-input-wrap">
              <svg class="boots-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input type="text" class="boots-search-input" placeholder="Search" autocomplete="off" spellcheck="false" />
            </div>
            <div class="boots-search-results">
              <div class="boots-search-empty">Type to search categories…</div>
            </div>
          </div>
        `;
        document.body.appendChild(overlay);
      }

      const input = overlay.querySelector('.boots-search-input');
      const resultsEl = overlay.querySelector('.boots-search-results');

      function renderResults(query) {
        const raw = (query || '').trim().toLowerCase();
        if (!__bootsCatsCache) {
          resultsEl.innerHTML = '<div class="boots-search-empty">Loading…</div>';
          return;
        }

        let matches;
        if (!raw) {
          matches = __bootsCatsCache.slice(0, 12);
        } else {
          const tokens = raw.split(/[\s\-_]+/).filter(Boolean);
          const scored = [];
          for (let i = 0; i < __bootsCatsCache.length; i++) {
            const cat = __bootsCatsCache[i];
            const nameL = (cat.name || '').toLowerCase();
            const slugL = (cat.slug || '').toLowerCase();
            const crumbL = (cat.breadcrumb || '').toLowerCase();
            const nameWords = (nameL + ' ' + slugL).split(/[\s\-_]+/).filter(Boolean);
            const crumbWords = crumbL.split(/[\s\-_›]+/).filter(Boolean);

            let totalScore = 0;
            let allMatched = true;

            for (let t = 0; t < tokens.length; t++) {
              const tok = tokens[t];
              const nameScore = scoreTokenAgainstWords(tok, nameWords, nameL + ' ' + slugL);
              const crumbScore = scoreTokenAgainstWords(tok, crumbWords, crumbL);
              const bestTok = Math.max(nameScore * 2, crumbScore);
              if (bestTok === 0) {
                allMatched = false;
                break;
              }
              totalScore += bestTok;
            }

            if (allMatched && totalScore > 0) {
              if (nameL === raw || slugL === raw) totalScore += 120;
              else if (nameL.startsWith(raw)) totalScore += 60;
              scored.push({ cat: cat, score: totalScore });
            }
          }
          scored.sort(function (a, b) {
            if (b.score !== a.score) return b.score - a.score;
            return a.cat.name.localeCompare(b.cat.name);
          });
          matches = scored.slice(0, 20).map(function (s) { return s.cat; });
        }

        if (matches.length === 0) {
          selectedIndex = -1;
          resultsEl.innerHTML = '<div class="boots-search-empty">No matching categories found.</div>';
          return;
        }

        selectedIndex = 0;
        resultsEl.innerHTML = matches.map(function (cat, idx) {
          return `
            <a href="${escapeHtml(cat.url)}" class="boots-search-item${idx === 0 ? ' is-selected' : ''}" data-idx="${idx}">
              <div class="boots-search-item-main">
                <span class="boots-search-item-title">${escapeHtml(cat.name)}</span>
                ${cat.breadcrumb ? `<span class="boots-search-item-crumb">${escapeHtml(cat.breadcrumb)}</span>` : ''}
              </div>
              <span class="boots-search-item-type">${escapeHtml(cat.type || 'Category')}</span>
            </a>
          `;
        }).join('');
      }

      function updateSelection(newIdx) {
        const items = resultsEl.querySelectorAll('.boots-search-item');
        if (items.length === 0) return;
        selectedIndex = (newIdx + items.length) % items.length;
        items.forEach(function (el, i) {
          el.classList.toggle('is-selected', i === selectedIndex);
          if (i === selectedIndex) el.scrollIntoView({ block: 'nearest' });
        });
      }

      function openSearch() {
        overlay.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        setTimeout(function () { input.focus(); }, 30);
        loadCmsCategories().then(function () {
          renderResults(input.value);
        });
      }

      function closeSearch() {
        overlay.classList.remove('is-open');
        document.body.style.overflow = '';
      }

      if (!document._bootsSearchDelegated) {
        document._bootsSearchDelegated = true;
        document.addEventListener('click', function (e) {
          const trigger = e.target && e.target.closest ? e.target.closest('.boots-navbar-container [data-framer-name="Search Bar"], .boots-navbar-container [data-framer-name="Search Button"]') : null;
          if (trigger) {
            e.preventDefault();
            openSearch();
          }
        });
      }

      searchBars.forEach(function (bar) {
        if (bar._bootsSearchInit) return;
        bar._bootsSearchInit = true;
        bar.setAttribute('role', 'button');
        bar.setAttribute('tabindex', '0');
        bar.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openSearch();
          }
        });
      });

      if (!overlay._bootsSearchInit) {
        overlay._bootsSearchInit = true;

        overlay.addEventListener('click', function (e) {
          if (e.target === overlay) closeSearch();
        });
        input.addEventListener('input', function () {
          renderResults(input.value);
        });
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            e.preventDefault();
            closeSearch();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            updateSelection(selectedIndex + 1);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            updateSelection(selectedIndex - 1);
          } else if (e.key === 'Enter') {
            const active = resultsEl.querySelector('.boots-search-item.is-selected') || resultsEl.querySelector('.boots-search-item');
            if (active) {
              e.preventDefault();
              window.location.href = active.getAttribute('href');
            }
          }
        });
        document.addEventListener('keydown', function (e) {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (overlay.classList.contains('is-open')) closeSearch();
            else openSearch();
          } else if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
            closeSearch();
          }
        });
      }
    }
  });

  // -------------------------------------------------------------
  // Component 13: Generation Grid Load More (25 per batch)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('gridLoadMore', {
    init: function () {
      const btn = document.getElementById('boots-load-more-btn');
      const grid = document.getElementById('boots-product-grid');
      const dataEl = document.getElementById('boots-grid-remaining');
      if (!btn || !grid || !dataEl) return;

      let remaining = [];
      try {
        remaining = JSON.parse(dataEl.textContent || '[]');
      } catch (e) {
        remaining = [];
      }
      let offset = 0;
      const batchSize = 25;

      btn.addEventListener('click', function () {
        const slice = remaining.slice(offset, offset + batchSize);
        const frag = document.createDocumentFragment();
        slice.forEach(function (item) {
          const wrap = document.createElement('div');
          wrap.className = 'ssr-variant';
          wrap.innerHTML = `
            <a class="framer-1re04rx framer-zsqnn5" data-framer-name="Image" href="${escapeHtml(item.url)}"
              style="text-decoration:none; display:block; position:relative;">
              <div style="position:absolute;border-radius:inherit;top:0;right:0;bottom:0;left:0"
                data-framer-background-image-wrapper="true">
                <img loading="lazy" decoding="async" width="${item.imgW || 1000}" height="${item.imgH || 664}"
                  sizes="(min-width: 1200px) max((min(100vw - 40px, 1600px) - 180px) / 5, 50px), (min-width: 810px) and (max-width: 1199.98px) max((min(100vw - 40px, 1600px) - 75px) / 4, 50px), (max-width: 809.98px) max((min(100vw - 40px, 1600px) - 45px) / 2, 50px)"
                  src="${escapeHtml(item.imgUrl)}" alt="${escapeHtml(item.title)}"
                  style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:cover">
              </div>
              <div class="framer-5lgs2q framer-xtdgxe" data-framer-name="Count Container">
                <div class="framer-3lsn14 framer-x44i16" data-framer-component-type="RichTextContainer"
                  style="transform:none">
                  <p class="framer-text framer-styles-preset-1qa0z45" data-styles-preset="wCKg7y1z6" dir="auto">${escapeHtml(item.title)}</p>
                </div>
              </div>
            </a>
          `;
          frag.appendChild(wrap);
        });
        grid.appendChild(frag);
        offset += slice.length;
        if (offset >= remaining.length) {
          const wrap = btn.closest('.boots-load-more-wrap');
          if (wrap) wrap.remove();
        }
      });
    }
  });

  // -------------------------------------------------------------
  // Component 14: Instant Hover/Touch Link Prefetching
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('linkPrefetch', {
    init: function () {
      if (document._bootsPrefetchInit) return;
      document._bootsPrefetchInit = true;
      const prefetched = new Set();

      function prefetchUrl(href) {
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
        let url;
        try {
          url = new URL(href, window.location.origin);
        } catch (e) {
          return;
        }
        if (url.origin !== window.location.origin) return;
        const path = url.pathname + url.search;
        if (path === window.location.pathname + window.location.search || prefetched.has(path)) return;
        prefetched.add(path);
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = path;
        document.head.appendChild(link);
      }

      document.addEventListener('pointerenter', function (e) {
        const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (a) prefetchUrl(a.getAttribute('href'));
      }, true);

      document.addEventListener('touchstart', function (e) {
        const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (a) prefetchUrl(a.getAttribute('href'));
      }, { passive: true, capture: true });
    }
  });

  // -------------------------------------------------------------
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      BootsTemplate.init();
    });
  } else {
    BootsTemplate.init();
  }

  window.BootsTemplate = BootsTemplate;
})();
