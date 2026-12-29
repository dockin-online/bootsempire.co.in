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
        <span class="boots-ticker-item">Trusted by 30,000+ players</span>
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
  // -------------------------------------------------------------
  // Shared Wishlist Store (localStorage: boots_wishlist_v1)
  // -------------------------------------------------------------
  const BOOTS_WISHLIST_KEY = 'boots_wishlist_v1';
  const HEART_OUTLINE_SVG = '<svg class="boots-wish-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';

  function toAbsMediaUrl(src) {
    if (!src) return '';
    if (/^https?:\/\//i.test(src)) return src;
    try {
      return new URL(src, window.location.origin).href;
    } catch (err) {
      return src;
    }
  }

  const BootsWishlist = {
    getAll: function () {
      try {
        const raw = localStorage.getItem(BOOTS_WISHLIST_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        return [];
      }
    },
    saveAll: function (items) {
      try {
        localStorage.setItem(BOOTS_WISHLIST_KEY, JSON.stringify(items));
      } catch (err) {}
      this.syncBadges();
      try {
        document.dispatchEvent(new CustomEvent('boots:wishlist-change', { detail: { items: items } }));
      } catch (err) {}
    },
    has: function (key) {
      if (!key) return false;
      return this.getAll().some(function (it) { return it && it.key === key; });
    },
    toggle: function (item) {
      if (!item || !item.key) return false;
      const items = this.getAll();
      const idx = items.findIndex(function (it) { return it && it.key === item.key; });
      let saved = false;
      if (idx >= 0) {
        items.splice(idx, 1);
        saved = false;
      } else {
        items.unshift(item);
        saved = true;
      }
      this.saveAll(items);
      return saved;
    },
    remove: function (key) {
      const items = this.getAll().filter(function (it) { return it && it.key !== key; });
      this.saveAll(items);
    },
    count: function () {
      return this.getAll().length;
    },
    syncBadges: function () {
      const n = this.count();
      document.querySelectorAll('.boots-wishlist-badge').forEach(function (badge) {
        badge.textContent = n > 99 ? '99+' : String(n);
        if (n > 0) {
          badge.hidden = false;
        } else {
          badge.hidden = true;
        }
      });
    }
  };
  window.BootsWishlist = BootsWishlist;
  window.addEventListener('storage', function (e) {
    if (e.key === BOOTS_WISHLIST_KEY) {
      BootsWishlist.syncBadges();
      try {
        document.dispatchEvent(new CustomEvent('boots:wishlist-change', { detail: { items: BootsWishlist.getAll() } }));
      } catch (err) {}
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

      // Inject Wishlist Icon + Count Badge on Tablet/Mobile & Desktop Navbars
      const mobileBtns = navContainer.querySelector('[data-framer-name="Tablet - Phone"] .framer-1mmcnu2');
      if (mobileBtns && !mobileBtns.querySelector('.boots-nav-wishlist-mobile')) {
        const wishMobile = document.createElement('a');
        wishMobile.href = '/wishlist';
        wishMobile.className = 'boots-nav-wishlist-btn boots-nav-wishlist-mobile';
        wishMobile.setAttribute('aria-label', 'Wishlist');
        wishMobile.innerHTML = HEART_OUTLINE_SVG + '<span class="boots-wishlist-badge" hidden>0</span>';
        const hamBtn = mobileBtns.querySelector('.framer-74rar9');
        if (hamBtn) {
          mobileBtns.insertBefore(wishMobile, hamBtn);
        } else {
          mobileBtns.appendChild(wishMobile);
        }
      }

      const desktopMain = navContainer.querySelector('[data-framer-name="Desktop"] .framer-ykws7b');
      const desktopOrder = desktopMain ? desktopMain.querySelector('.framer-1pwjjn1-container') : null;
      if (desktopMain && desktopOrder && !desktopMain.querySelector('.boots-nav-wishlist-desktop')) {
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'boots-nav-desk-actions';
        const wishDesk = document.createElement('a');
        wishDesk.href = '/wishlist';
        wishDesk.className = 'boots-nav-wishlist-btn boots-nav-wishlist-desktop';
        wishDesk.setAttribute('aria-label', 'Wishlist');
        wishDesk.innerHTML = HEART_OUTLINE_SVG + '<span class="boots-wishlist-badge" hidden>0</span>';
        desktopMain.insertBefore(actionsWrap, desktopOrder);
        actionsWrap.appendChild(wishDesk);
        actionsWrap.appendChild(desktopOrder);
      }

      BootsWishlist.syncBadges();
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
      const titleEl = container.querySelector('.boots-hero-zing-title, .boots-slide-title');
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
        { title: "Your game\nneeds best cleats" },
        { title: "Step into\nconfidence" },
        { title: "Find your\nperfect pair" }
      ];

      let currentIndex = 0;
      const totalSlides = slides.length;
      const slideDuration = 5000;
      let slideStartTime = Date.now();
      let isPaused = false;
      let isDragging = false;
      let isTouchActive = false;
      let gestureLock = null;
      let startX = 0;
      let startY = 0;
      let dragStartX = 0;
      let currentX = 0;
      const dragThreshold = 40;

      function updateTexts(index) {
        const data = slideData[index] || slideData[0];
        if (titleEl) {
          titleEl.classList.add('boots-text-transitioning');
          setTimeout(() => {
            titleEl.innerHTML = data.title.replace(/\n/g, '<br>');
            titleEl.classList.remove('boots-text-transitioning');
          }, 180);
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

      function handleDragStart(clientX) {
        isDragging = true;
        isPaused = true;
        startX = clientX;
        dragStartX = clientX;
        currentX = clientX;
        track.classList.add('is-grabbing');
      }

      function handleDragMove(clientX) {
        if (!isDragging) return;
        currentX = clientX;
        const diff = currentX - dragStartX;
        const baseOffset = -(currentIndex * (100 / totalSlides));
        const containerWidth = container.offsetWidth || window.innerWidth || 1;
        const percentDiff = (diff / containerWidth) * (100 / totalSlides);
        track.style.transform = `translateX(${baseOffset + percentDiff}%)`;
      }

      function handleDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('is-grabbing');
        const diff = currentX - dragStartX;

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
        handleDragStart(e.clientX);
      });
      window.addEventListener('mousemove', (e) => {
        if (isDragging) handleDragMove(e.clientX);
      });
      window.addEventListener('mouseup', () => {
        if (isDragging) handleDragEnd();
      });

      track.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        isTouchActive = true;
        gestureLock = null;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        currentX = startX;
      }, { passive: true });
      track.addEventListener('touchmove', (e) => {
        if (!isTouchActive || gestureLock === 'vertical' || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;

        if (gestureLock === null) {
          if (Math.abs(dx) <= 12 && Math.abs(dy) <= 12) return;
          if (Math.abs(dy) >= Math.abs(dx)) {
            gestureLock = 'vertical';
            return;
          }
          if (Math.abs(dx) > Math.abs(dy) * 1.4 && Math.abs(dx) > 14) {
            gestureLock = 'horizontal';
            handleDragStart(touch.clientX);
          } else {
            return;
          }
        }

        if (gestureLock === 'horizontal' && isDragging) {
          handleDragMove(touch.clientX);
        }
      }, { passive: true });
      function handleTouchEnd() {
        isTouchActive = false;
        gestureLock = null;
        if (isDragging) handleDragEnd();
      }
      track.addEventListener('touchend', handleTouchEnd, { passive: true });
      track.addEventListener('touchcancel', handleTouchEnd, { passive: true });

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


    }
  });

  // -------------------------------------------------------------
  // Boots Production Video Cards & Modal Helper
  // -------------------------------------------------------------
  function initBootsProductionVideos() {
    const section = document.querySelector('[data-framer-name="Boots Production Section"]');
    if (!section) return;

    function ensureVideoSrc(video) {
      if (!video) return '';
      if (!video.getAttribute('src') && video.dataset && video.dataset.src) {
        video.src = video.dataset.src;
      }
      return video.currentSrc || video.getAttribute('src') || (video.dataset ? video.dataset.src : '') || '';
    }

    function formatDuration(sec) {
      if (!sec || isNaN(sec) || !isFinite(sec)) return '0:00';
      const total = Math.round(sec);
      const m = Math.floor(total / 60);
      const s = total % 60;
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    function getVideoModal() {
      let modal = document.getElementById('boots-video-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'boots-video-modal';
        modal.className = 'boots-video-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-hidden', 'true');
        modal.setAttribute('aria-labelledby', 'boots-video-modal-title');
        modal.innerHTML =
          '<div class="boots-video-modal-dialog">' +
            '<button type="button" class="boots-video-modal-close" aria-label="Close">' +
              '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
                '<path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />' +
              '</svg>' +
            '</button>' +
            '<video class="boots-video-modal-player" controls autoplay muted loop playsinline></video>' +
            '<div class="boots-video-modal-meta">' +
              '<div id="boots-video-modal-title" class="boots-video-modal-title"></div>' +
              '<div class="boots-video-modal-sub"></div>' +
            '</div>' +
          '</div>';
        document.body.appendChild(modal);
      }

      if (!modal._bootsModalController) {
        const closeBtn = modal.querySelector('.boots-video-modal-close');
        const modalVideo = modal.querySelector('.boots-video-modal-player');
        const titleEl = modal.querySelector('.boots-video-modal-title');
        const subEl = modal.querySelector('.boots-video-modal-sub');
        let prevOverflow = '';
        let lastTrigger = null;

        function closeModal() {
          if (!modal.classList.contains('is-open')) return;
          if (modalVideo) {
            modalVideo.pause();
          }
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = prevOverflow;
          if (lastTrigger && typeof lastTrigger.focus === 'function') {
            lastTrigger.focus();
          }
          lastTrigger = null;
        }

        function openModal(card) {
          const cardTitleEl = card.querySelector('.framer-m9nwh9 p') || card.querySelector('.framer-m9nwh9');
          const cardSubEl = card.querySelector('.framer-f7n2va p') || card.querySelector('.framer-f7n2va');
          const cardVideo = card.querySelector('video');

          const title = cardTitleEl ? cardTitleEl.textContent.trim() : '';
          const sub = cardSubEl ? cardSubEl.textContent.trim() : '';
          const src = ensureVideoSrc(cardVideo);
          const poster = cardVideo ? (cardVideo.getAttribute('poster') || '') : '';

          if (titleEl) titleEl.textContent = title;
          if (subEl) subEl.textContent = sub;

          if (modalVideo) {
            modalVideo.controls = true;
            modalVideo.autoplay = true;
            modalVideo.muted = true;
            modalVideo.loop = true;
            modalVideo.playsInline = true;
            if (poster) {
              modalVideo.setAttribute('poster', poster);
            } else {
              modalVideo.removeAttribute('poster');
            }
            if (src) {
              if (modalVideo.getAttribute('src') !== src) {
                modalVideo.src = src;
              } else if (modalVideo.readyState >= 1) {
                modalVideo.currentTime = 0;
              }
              modalVideo.play().catch(function () { });
            }
          }

          lastTrigger = card;
          prevOverflow = document.body.style.overflow;
          document.body.style.overflow = 'hidden';

          modal.classList.add('is-open');
          modal.setAttribute('aria-hidden', 'false');
          if (closeBtn) closeBtn.focus();
        }

        if (closeBtn) {
          closeBtn.addEventListener('click', closeModal);
        }

        modal.addEventListener('click', function (e) {
          if (e.target === modal) {
            closeModal();
          }
        });

        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            closeModal();
          }
        });

        modal._bootsModalController = { open: openModal, close: closeModal };
      }

      return modal._bootsModalController;
    }

    if (!section._bootsDragGuardInit) {
      section._bootsDragGuardInit = true;
      section._bootsPointerDragged = false;
      let dragActive = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragResetTimer = null;

      function onDragStart(e) {
        if (e.button && e.button !== 0) return;
        const pt = e.touches ? e.touches[0] : e;
        if (!pt) return;
        if (dragResetTimer) {
          clearTimeout(dragResetTimer);
          dragResetTimer = null;
        }
        dragActive = true;
        section._bootsPointerDragged = false;
        dragStartX = pt.clientX;
        dragStartY = pt.clientY;
      }

      function onDragMove(e) {
        if (!dragActive || section._bootsPointerDragged) return;
        const pt = e.touches ? e.touches[0] : e;
        if (!pt) return;
        const dx = pt.clientX - dragStartX;
        const dy = pt.clientY - dragStartY;
        if ((dx * dx + dy * dy) > 64) {
          section._bootsPointerDragged = true;
        }
      }

      function onDragEnd() {
        if (!dragActive) return;
        dragActive = false;
        if (section._bootsPointerDragged) {
          dragResetTimer = setTimeout(function () {
            section._bootsPointerDragged = false;
            dragResetTimer = null;
          }, 350);
        }
      }

      section.addEventListener('mousedown', onDragStart);
      window.addEventListener('mousemove', onDragMove);
      window.addEventListener('mouseup', onDragEnd);

      section.addEventListener('touchstart', onDragStart, { passive: true });
      window.addEventListener('touchmove', onDragMove, { passive: true });
      window.addEventListener('touchend', onDragEnd, { passive: true });
      window.addEventListener('touchcancel', onDragEnd, { passive: true });
    }

    const modalController = getVideoModal();
    const cards = section.querySelectorAll('.framer-5sUL9');

    cards.forEach(function (card) {
      if (card._bootsVideoInit) return;
      card._bootsVideoInit = true;

      const video = card.querySelector('video');
      if (!video) return;

      video.muted = true;
      video.playsInline = true;

      const progressBar = card.querySelector('.framer-1bciu63');
      const durationText = card.querySelector('.framer-1q3durz p') || card.querySelector('.framer-1q3durz');
      let animId = null;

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

      video.addEventListener('play', function () {
        updatePlayState();
        if (animId) cancelAnimationFrame(animId);
        animId = requestAnimationFrame(stepProgress);
      });

      video.addEventListener('pause', function () {
        updatePlayState();
        if (animId) {
          cancelAnimationFrame(animId);
          animId = null;
        }
        updateProgress();
      });

      updateProgress();
      updatePlayState();
      if (!video.paused && !video.ended) {
        animId = requestAnimationFrame(stepProgress);
      }

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              ensureVideoSrc(video);
              video.muted = true;
              video.playsInline = true;
              video.play().catch(function () { });
            } else if (!video.paused) {
              video.pause();
            }
          });
        }, { threshold: 0, rootMargin: '40px 0px' });
        io.observe(card);
      } else {
        ensureVideoSrc(video);
        video.muted = true;
        video.playsInline = true;
        video.play().catch(function () { });
      }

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

      card.style.cursor = 'pointer';
      card.addEventListener('click', function (e) {
        if (e.defaultPrevented || (e.detail !== 0 && section._bootsPointerDragged)) {
          section._bootsPointerDragged = false;
          return;
        }
        section._bootsPointerDragged = false;
        e.preventDefault();
        e.stopPropagation();
        modalController.open(card);
      });
    });
  }
  window.__initBootsProductionVideos = initBootsProductionVideos;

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
        content1.style.setProperty('gap', '15px', 'important');
        content1.style.setProperty('padding', '0 15px 0 0', 'important');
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

        if (
          sectionSelector === '[data-framer-name="Boots Production Section"]' &&
          typeof window.__initBootsProductionVideos === 'function'
        ) {
          window.__initBootsProductionVideos();
        }

        // Draggable / Slideable interaction
        let isPointerDown = false;
        let gestureLock = null;
        let isHorizontalDragging = false;
        let startX = 0;
        let startY = 0;
        let dragBaseX = 0;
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

        function beginHorizontalDrag(clientX) {
          if (isHorizontalDragging) return;
          isHorizontalDragging = true;
          dragBaseX = clientX;
          startTranslateX = getTrackTranslateX();
          currentTranslateX = startTranslateX;

          track.style.setProperty('animation', 'none', 'important');
          track.style.setProperty('transform', 'translateX(' + currentTranslateX + 'px)', 'important');
          wrapper.classList.add('is-dragging');
        }

        function onPointerDown(e) {
          if (e.button && e.button !== 0) return;
          if (e.type === 'mousedown') {
            e.preventDefault();
          }
          const pt = e.touches ? e.touches[0] : e;
          if (!pt) return;
          isPointerDown = true;
          hasMoved = false;
          gestureLock = null;
          isHorizontalDragging = false;
          startX = pt.clientX;
          startY = pt.clientY;
        }

        function onPointerMove(e) {
          if (!isPointerDown || gestureLock === 'vertical') return;
          const pt = e.touches ? e.touches[0] : e;
          if (!pt) return;

          const dx = pt.clientX - startX;
          const dy = pt.clientY - startY;

          if (gestureLock === null) {
            if (Math.abs(dx) <= 12 && Math.abs(dy) <= 12) return;
            if (Math.abs(dy) >= Math.abs(dx)) {
              gestureLock = 'vertical';
              return;
            }
            if (Math.abs(dx) > Math.abs(dy) * 1.4 && Math.abs(dx) > 14) {
              gestureLock = 'horizontal';
              beginHorizontalDrag(pt.clientX);
            } else {
              return;
            }
          }

          if (gestureLock === 'horizontal') {
            if (!isHorizontalDragging) beginHorizontalDrag(pt.clientX);
            hasMoved = true;
            currentTranslateX = startTranslateX + (pt.clientX - dragBaseX);
            track.style.setProperty('transform', 'translateX(' + currentTranslateX + 'px)', 'important');
          }
        }

        function onPointerUp() {
          if (!isPointerDown) return;
          isPointerDown = false;
          gestureLock = null;
          if (!isHorizontalDragging) return;
          isHorizontalDragging = false;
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
      setupTicker('[data-framer-name="Players Section"]', '.boots-responsive-carousel', 'boots-card-ticker-track-players', 42);
      setupTicker('[data-framer-name="Limited Edition Section"]', '.boots-responsive-carousel', 'boots-card-ticker-track-limited', 38);
      setupTicker('[data-framer-name="Boots Production Section"]', '.boots-responsive-carousel', 'boots-card-ticker-track-production', 48);
    }
  });

  // -------------------------------------------------------------
  // Boots Production Video Player Component
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('videoCards', {
    init: function () {
      if (typeof window.__initBootsProductionVideos === 'function') {
        window.__initBootsProductionVideos();
      }
    }
  });

  // Shared CMS categories loader & fuzzy helpers (with localStorage cache + background refresh)
  const __BOOTS_CATS_LS_KEY = 'boots_cats_cache_v2';
  const __BOOTS_CATS_TTL_MS = 5 * 60 * 1000;
  let __bootsCatsCache = null;
  let __bootsCatsPromise = null;
  function preloadRootMenuImages(cats) {
    if (!Array.isArray(cats)) return;
    cats.forEach(function (c) {
      if (Number(c.parentId || 0) === 0 && c.menuImage) {
        const img = new Image();
        img.decoding = 'async';
        img.src = c.menuImage;
      }
    });
  }
  function readCatsFromStorage() {
    try {
      const raw = localStorage.getItem(__BOOTS_CATS_LS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.categories) && parsed.categories.length) {
        return parsed;
      }
    } catch (err) {}
    return null;
  }
  function writeCatsToStorage(cats) {
    try {
      localStorage.setItem(__BOOTS_CATS_LS_KEY, JSON.stringify({
        ts: Date.now(),
        categories: cats
      }));
    } catch (err) {}
  }
  function fetchCmsCategoriesFresh() {
    if (__bootsCatsPromise) return __bootsCatsPromise;
    __bootsCatsPromise = fetch('/api/categories-search')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        const list = Array.isArray(data && data.categories) ? data.categories : [];
        if (list.length) {
          __bootsCatsCache = list;
          writeCatsToStorage(list);
          preloadRootMenuImages(list);
        }
        return __bootsCatsCache || [];
      })
      .catch(function () {
        return __bootsCatsCache || [];
      })
      .finally(function () {
        __bootsCatsPromise = null;
      });
    return __bootsCatsPromise;
  }
  function loadCmsCategories() {
    if (__bootsCatsCache && __bootsCatsCache.length) {
      return Promise.resolve(__bootsCatsCache);
    }
    const stored = readCatsFromStorage();
    if (stored) {
      __bootsCatsCache = stored.categories;
      preloadRootMenuImages(__bootsCatsCache);
      if ((Date.now() - (stored.ts || 0)) > __BOOTS_CATS_TTL_MS) {
        fetchCmsCategoriesFresh();
      }
      return Promise.resolve(__bootsCatsCache);
    }
    return fetchCmsCategoriesFresh();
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
        { id: -1, parentId: 0, name: 'Football Boots', url: '/shop/football-boots', menuImage: '' },
        { id: -2, parentId: 0, name: 'Retro Boots', url: '/shop/retro-boots', menuImage: '' },
        { id: -3, parentId: 0, name: 'Gloves', url: '/shop/gloves', menuImage: '' },
        { id: -4, parentId: 0, name: 'Accessories', url: '/shop/accessories', menuImage: '' }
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
          const imgSrc = cat.menuImage || '';
          const imgHtml = imgSrc
            ? `<img class="boots-mobile-item-img" src="${escapeHtml(imgSrc)}" alt="" loading="lazy" decoding="async" style="width:36px;height:36px;border-radius:8px;object-fit:cover;flex-shrink:0;" />`
            : '';
          if (hasKids) {
            return `
              <button type="button" class="boots-mobile-row" data-cat-id="${cat.id}" data-cat-name="${escapeHtml(cat.name)}">
                <span>${escapeHtml(cat.name)}</span>
                <span class="boots-mobile-item-right" style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
                  ${imgHtml}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </span>
              </button>
            `;
          }
          return `
            <a href="${escapeHtml(cat.url)}" class="boots-mobile-row boots-mobile-row-leaf">
              <span>${escapeHtml(cat.name)}</span>
              ${imgHtml ? `<span class="boots-mobile-item-right" style="display:flex;align-items:center;gap:10px;flex-shrink:0;">${imgHtml}</span>` : ''}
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
          if (menuOverlay.classList.contains('is-open')) {
            renderLevel();
          }
        });
      }

      // Warm cache & preload root CMS menu images immediately so first open is never wrong
      loadCmsCategories();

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
      menuOverlay.querySelectorAll('.boots-mobile-footer-link').forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.stopPropagation();
          const href = link.getAttribute('href');
          const target = link.getAttribute('target');
          if (href && target !== '_blank') {
            e.preventDefault();
            window.location.assign(href);
          }
        });
      });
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
  // Component 10: Floating WhatsApp Order Now Button (Tablet/Mobile)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('floatingOrderButton', {
    init: function () {
      const isLive = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      const basePath = getBasePath();
      const imgPath = isLive ? '/assets/media/shared/instagram-order.svg' : `${basePath}assets/media/shared/instagram-order.svg`;

      // Fix any existing Order Now buttons in HTML that have broken relative ./assets
      const existingImgs = document.querySelectorAll('.framer-1qwuz5l img, .boots-floating-order-now img');
      existingImgs.forEach(img => {
        const srcAttr = img.getAttribute('src');
        if (srcAttr && (srcAttr.startsWith('./assets/') || (!srcAttr.startsWith('/') && !srcAttr.startsWith('http')))) {
          img.src = '/assets/media/shared/instagram-order.svg';
        }
        const srcsetAttr = img.getAttribute('srcset');
        if (srcsetAttr && srcsetAttr.includes('./assets/')) {
          img.srcset = srcsetAttr.replaceAll('./assets/', '/assets/');
        }
      });

      if (document.querySelector('.boots-floating-order-now-wrapper')) return;

      const floatBtn = document.createElement('div');
      floatBtn.className = 'ssr-variant hidden-gds7e7 boots-floating-order-now-wrapper';
      floatBtn.innerHTML = `
        <div class="framer-u6sc3y-container boots-floating-order-now hidden-gds7e7">
          <a class="framer-iOpsu framer-wa64e framer-ulqofz framer-v-1knsz0m framer-vxg36d" data-border="true" data-framer-name="Tablet - Mobile" href="https://ig.me/m/bootsempire10" target="_blank" style="background:#0B0B0B;color:#ffffff;border:1px solid rgba(255,255,255,0.14);box-shadow:0 10px 28px rgba(0,0,0,0.28);border-radius:999px">
            <div class="framer-184bgm4" data-framer-component-type="RichTextContainer" style="--extracted-r6o4lv:#ffffff;transform:none">
              <p class="framer-text framer-styles-preset-jm1fxj" data-styles-preset="jHZzQ3giB" dir="auto" style="--framer-text-color:#ffffff;color:#ffffff">Order Now</p>
            </div>
            <div class="framer-1qwuz5l" data-framer-name="Image">
              <div style="position:relative;width:100%;height:100%;border-radius:inherit" data-framer-background-image-wrapper="true">
                <img decoding="async" width="960" height="962" sizes="(min-width: 1200px) 25px, (min-width: 810px) and (max-width: 1199.98px) 32px, (max-width: 809.98px) 32px" srcset="${imgPath} 960w" src="${imgPath}" alt="" style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:contain">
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
          const imgs = Array.isArray(item.images) && item.images.length
            ? item.images
            : (item.imgUrl ? [item.imgUrl] : []);
          const wrap = document.createElement('div');
          wrap.className = 'ssr-variant';
          wrap.innerHTML = `
            <a class="framer-1re04rx framer-zsqnn5" data-framer-name="Image" href="${escapeHtml(item.url)}"
              style="text-decoration:none; display:block; position:relative; border: 1px solid #e5e5e5; border-radius: 10px; overflow: hidden;"
              data-images="${escapeHtml(JSON.stringify(imgs))}"
              data-title="${escapeHtml(item.title || '')}">
              <div style="position:absolute;border-radius:inherit;top:0;right:0;bottom:0;left:0"
                data-framer-background-image-wrapper="true">
                <img loading="lazy" decoding="async" width="${item.imgW || 1000}" height="${item.imgH || 664}"
                  sizes="(min-width: 1200px) max((min(100vw - 40px, 1600px) - 180px) / 5, 50px), (min-width: 810px) and (max-width: 1199.98px) max((min(100vw - 40px, 1600px) - 75px) / 4, 50px), (max-width: 809.98px) max((min(100vw - 40px, 1600px) - 45px) / 2, 50px)"
                  src="${escapeHtml(item.imgUrl)}" alt="${escapeHtml(item.title)}"
                  style="display:block;width:100%;height:100%;border-radius:inherit;object-position:center;object-fit:cover">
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
  // Component 15: Surface Card Flip (Know more / Back / Navigate)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('surfaceCardFlip', {
    init: function () {
      const cards = document.querySelectorAll('.boots-surface-card');
      if (!cards || cards.length === 0) return;

      cards.forEach(function (card) {
        if (card._bootsSurfaceFlipInit) return;
        card._bootsSurfaceFlipInit = true;

        const knowMoreBtn = card.querySelector('.boots-surface-know-more');
        const backBtn = card.querySelector('.boots-surface-back-btn');
        const frontFace = card.querySelector('.boots-surface-front');
        const backFace = card.querySelector('.boots-surface-back');

        function setFlipped(flipped) {
          card.classList.toggle('is-flipped', flipped);
          if (frontFace) frontFace.setAttribute('aria-hidden', flipped ? 'true' : 'false');
          if (backFace) backFace.setAttribute('aria-hidden', flipped ? 'false' : 'true');
        }

        if (knowMoreBtn) {
          knowMoreBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            setFlipped(true);
          });
        }

        if (backBtn) {
          backBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            setFlipped(false);
          });
        }

        card.addEventListener('click', function (e) {
          if (e.target && e.target.closest && e.target.closest('.boots-surface-know-more, .boots-surface-back-btn')) {
            return;
          }
          if (card.classList.contains('is-flipped')) return;
          const href = card.getAttribute('data-href') || card.getAttribute('href');
          if (href) window.location.href = href;
        });

        card.addEventListener('keydown', function (e) {
          if (e.target !== card) return;
          if (e.key === 'Enter' || e.key === ' ') {
            if (card.classList.contains('is-flipped')) return;
            e.preventDefault();
            const href = card.getAttribute('data-href') || card.getAttribute('href');
            if (href) window.location.href = href;
          }
        });
      });
    }
  });

  // -------------------------------------------------------------
  // Component 16: Limited Edition Lightbox
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('limitedEditionLightbox', {
    init: function () {
      if (document._bootsLeLightboxInit) return;
      if (!document.querySelector('.boots-le-card')) return;
      document._bootsLeLightboxInit = true;

      let overlay = document.getElementById('boots-le-lightbox');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'boots-le-lightbox';
        overlay.className = 'boots-le-lightbox';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-hidden', 'true');
        overlay.setAttribute('aria-labelledby', 'boots-le-lightbox-model');
        overlay.innerHTML =
          '<div class="boots-le-lightbox-dialog">' +
            '<button type="button" class="boots-le-lightbox-close" aria-label="Close">&times;</button>' +
            '<div class="boots-le-lightbox-img-wrap"><img class="boots-le-lightbox-img" src="" alt="" draggable="false" /></div>' +
            '<div class="boots-le-lightbox-brand"></div>' +
            '<div id="boots-le-lightbox-model" class="boots-le-lightbox-model"></div>' +
            '<a class="boots-le-lightbox-cta" href="https://ig.me/m/bootsempire10" target="_blank" rel="noopener noreferrer"><span>Order Now</span><span class="boots-prod-modal-cta-icon"><img src="/assets/media/shared/instagram-order.svg" alt="" loading="lazy" decoding="async" /></span></a>' +
          '</div>';
        document.body.appendChild(overlay);
      }

      const closeBtn = overlay.querySelector('.boots-le-lightbox-close');
      const imgEl = overlay.querySelector('.boots-le-lightbox-img');
      const brandEl = overlay.querySelector('.boots-le-lightbox-brand');
      const modelEl = overlay.querySelector('.boots-le-lightbox-model');
      const ctaEl = overlay.querySelector('.boots-le-lightbox-cta');

      let prevOverflow = '';
      let lastTrigger = null;

      function openLightbox(card) {
        const cardImg = card.querySelector('.boots-le-img img') || card.querySelector('img');
        const cardBrand = card.querySelector('.boots-le-brand');
        const cardModel = card.querySelector('.boots-le-model');

        const brand = cardBrand ? cardBrand.textContent.trim() : '';
        const model = cardModel ? cardModel.textContent.trim() : '';
        const src = cardImg ? (cardImg.currentSrc || cardImg.getAttribute('src') || '') : '';
        const alt = (cardImg && cardImg.getAttribute('alt')) || [brand, model].filter(Boolean).join(' ') || 'Limited Edition Boot';
        const href = card.getAttribute('href') || '/shop/football-boots';

        if (imgEl) {
          imgEl.src = src;
          imgEl.alt = alt;
        }
        if (brandEl) brandEl.textContent = brand;
        if (modelEl) modelEl.textContent = model;
        if (ctaEl) {
          const absImg = toAbsMediaUrl(src);
          ctaEl.setAttribute('href', 'https://ig.me/m/bootsempire10');
        }

        lastTrigger = card;
        prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        overlay.classList.add('is-open');
        overlay.setAttribute('aria-hidden', 'false');
        if (closeBtn) closeBtn.focus();
      }

      function closeLightbox() {
        if (!overlay.classList.contains('is-open')) return;
        overlay.classList.remove('is-open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = prevOverflow;
        if (lastTrigger && typeof lastTrigger.focus === 'function') {
          lastTrigger.focus();
        }
        lastTrigger = null;
      }

      document.addEventListener('click', function (e) {
        const card = e.target && e.target.closest ? e.target.closest('.boots-le-card') : null;
        if (!card) return;
        e.preventDefault();
        openLightbox(card);
      });

      if (closeBtn) {
        closeBtn.addEventListener('click', closeLightbox);
      }

      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          closeLightbox();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
          closeLightbox();
        }
      });
    }
  });

  // -------------------------------------------------------------
  // Component 17: Generation Grid Product Gallery Modal
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('productGalleryModal', {
    init: function () {
      if (document._bootsProdModalInit) return;
      document._bootsProdModalInit = true;

      let modal = document.getElementById('boots-prod-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'boots-prod-modal';
        modal.className = 'boots-prod-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-hidden', 'true');
        modal.innerHTML =
          '<div class="boots-prod-modal-card">' +
            '<button type="button" class="boots-prod-modal-close" aria-label="Close">&times;</button>' +
            '<div class="boots-prod-modal-title"></div>' +
            '<div class="boots-prod-modal-track"></div>' +
            '<div class="boots-prod-modal-thumbs"></div>' +
            '<div class="boots-prod-modal-actions">' +
              '<a class="boots-prod-modal-cta" href="https://ig.me/m/bootsempire10" target="_blank" rel="noopener noreferrer">' +
                '<span>Order Now</span>' +
                '<span class="boots-prod-modal-cta-icon"><img src="/assets/media/shared/instagram-order.svg" alt="" loading="lazy" decoding="async" /></span>' +
              '</a>' +
              '<button type="button" class="boots-prod-modal-wish" aria-label="Save to wishlist" aria-pressed="false">' + HEART_OUTLINE_SVG + '</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(modal);
      }

      const closeBtn = modal.querySelector('.boots-prod-modal-close');
      const titleEl = modal.querySelector('.boots-prod-modal-title');
      const trackEl = modal.querySelector('.boots-prod-modal-track');
      const thumbsEl = modal.querySelector('.boots-prod-modal-thumbs');
      const ctaEl = modal.querySelector('.boots-prod-modal-cta');
      const wishBtnEl = modal.querySelector('.boots-prod-modal-wish');
      let currentItem = null;
      function syncModalWish() {
        if (!wishBtnEl || !currentItem) return;
        const saved = BootsWishlist.has(currentItem.key);
        wishBtnEl.classList.toggle('is-saved', saved);
        wishBtnEl.setAttribute('aria-pressed', saved ? 'true' : 'false');
        wishBtnEl.setAttribute('aria-label', saved ? 'Remove from wishlist' : 'Save to wishlist');
      }

      let prevOverflow = '';
      let lastTrigger = null;
      let scrollRaf = null;

      function setActiveThumb(idx) {
        const thumbs = thumbsEl.querySelectorAll('.boots-prod-modal-thumb');
        thumbs.forEach(function (btn, i) {
          btn.classList.toggle('is-active', i === idx);
        });
      }

      function openModal(card) {
        let images = [];
        try {
          images = JSON.parse(card.getAttribute('data-images') || '[]');
        } catch (err) {
          images = [];
        }
        if (!Array.isArray(images) || !images.length) {
          const cardImg = card.querySelector('img');
          const fallbackSrc = cardImg ? (cardImg.currentSrc || cardImg.getAttribute('src') || '') : '';
          if (fallbackSrc) images = [fallbackSrc];
        }
        if (!images.length) return;

        const title = card.getAttribute('data-title') || '';
        if (titleEl) {
          titleEl.textContent = title;
          titleEl.style.display = title ? '' : 'none';
        }
        const firstAbs = toAbsMediaUrl(images[0]);
        const cardHref = card.getAttribute('href') || window.location.pathname;
        currentItem = {
          key: card.getAttribute('data-wish-key') || (cardHref !== '#' ? cardHref : firstAbs),
          title: title,
          url: cardHref,
          images: images
        };
        syncModalWish();
        if (ctaEl) {
          const isGripSocks = /\/grip-socks(\/|$|\?|#)/i.test(String(cardHref || '') + ' ' + String(window.location.pathname || ''));
          const labelEl = ctaEl.querySelector('span:first-child');
          const iconEl = ctaEl.querySelector('.boots-prod-modal-cta-icon');
          if (isGripSocks) {
            ctaEl.classList.add('is-not-for-sale');
            ctaEl.removeAttribute('href');
            ctaEl.removeAttribute('target');
            ctaEl.setAttribute('aria-disabled', 'true');
            if (labelEl) labelEl.textContent = 'Not for sale';
            if (iconEl) iconEl.style.display = 'none';
          } else {
            ctaEl.classList.remove('is-not-for-sale');
            ctaEl.removeAttribute('aria-disabled');
            ctaEl.setAttribute('target', '_blank');
            const prodAbsUrl = (cardHref && cardHref !== '#') ? toAbsMediaUrl(cardHref) : firstAbs;
            ctaEl.href = 'https://ig.me/m/bootsempire10';
            if (labelEl) labelEl.textContent = 'Order Now';
            if (iconEl) iconEl.style.display = '';
          }
        }

        trackEl.innerHTML = images.map(function (src, i) {
          return '<div class="boots-prod-modal-slide">' +
            '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(title || ('Product image ' + (i + 1))) + '" draggable="false" />' +
          '</div>';
        }).join('');

        thumbsEl.innerHTML = images.map(function (src, i) {
          return '<button type="button" class="boots-prod-modal-thumb' + (i === 0 ? ' is-active' : '') + '" data-idx="' + i + '" aria-label="View image ' + (i + 1) + '">' +
            '<img src="' + escapeHtml(src) + '" alt="" loading="lazy" decoding="async" />' +
          '</button>';
        }).join('');

        lastTrigger = card;
        prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        trackEl.scrollLeft = 0;
        setActiveThumb(0);
        if (closeBtn) closeBtn.focus();
      }

      function closeModal() {
        if (!modal.classList.contains('is-open')) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = prevOverflow;
        if (lastTrigger && typeof lastTrigger.focus === 'function') {
          lastTrigger.focus();
        }
        lastTrigger = null;
      }

      document.addEventListener('click', function (e) {
        const card = e.target && e.target.closest ? e.target.closest('#boots-product-grid a.framer-1re04rx, #boots-wishlist-grid a.boots-wish-card') : null;
        if (!card) return;
        e.preventDefault();
        openModal(card);
      });

      if (trackEl) {
        trackEl.addEventListener('scroll', function () {
          if (scrollRaf) cancelAnimationFrame(scrollRaf);
          scrollRaf = requestAnimationFrame(function () {
            const w = trackEl.clientWidth;
            if (!w) return;
            const idx = Math.max(0, Math.round(trackEl.scrollLeft / w));
            setActiveThumb(idx);
          });
        }, { passive: true });
      }

      if (thumbsEl) {
        thumbsEl.addEventListener('click', function (e) {
          const btn = e.target && e.target.closest ? e.target.closest('.boots-prod-modal-thumb') : null;
          if (!btn) return;
          const idx = Number(btn.getAttribute('data-idx') || 0);
          setActiveThumb(idx);
          if (trackEl) {
            trackEl.scrollTo({ left: idx * trackEl.clientWidth, behavior: 'smooth' });
          }
        });
      }

      if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
      }
      if (ctaEl) {
        ctaEl.addEventListener('click', function (e) {
          if (ctaEl.classList.contains('is-not-for-sale')) {
            e.preventDefault();
            e.stopPropagation();
          }
        });
      }
      if (wishBtnEl) {
        wishBtnEl.addEventListener('click', function () {
          if (!currentItem) return;
          BootsWishlist.toggle(currentItem);
          syncModalWish();
        });
      }

      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          closeModal();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
          closeModal();
        }
      });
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

  // -------------------------------------------------------------
  // Hostname-Gated Analytics (GTM/GA4 + Meta Pixel)
  // Fires ONLY on the live production domain so staging sends 0 false data.
  // -------------------------------------------------------------
  (function initLiveTracking() {
    var host = (window.location.hostname || '').toLowerCase();
    var isLive = (host === 'bootsempire.co.in' || host === 'www.bootsempire.co.in');
    if (!isLive || window.__bootsTrackingLoaded) return;
    window.__bootsTrackingLoaded = true;

    // Google Tag Manager (GA4)
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    window.gtag('js', new Date());
    var gtmScript = document.createElement('script');
    gtmScript.async = true;
    gtmScript.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NMKLHKRV';
    document.head.appendChild(gtmScript);

    // Meta Pixel
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
      n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', '679507708429507');
    window.fbq('track', 'PageView');
  })();

  // -------------------------------------------------------------
  // Component 18: Wishlist Page (/wishlist)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('wishlistPage', {
    init: function () {
      const page = document.getElementById('boots-wishlist-page');
      if (!page) return;
      const grid = document.getElementById('boots-wishlist-grid');
      const emptyEl = document.getElementById('boots-wishlist-empty');
      const countEl = document.getElementById('boots-wishlist-heading-count');
      if (!grid) return;

      function render() {
        const items = BootsWishlist.getAll();
        if (countEl) {
          countEl.textContent = items.length > 0 ? '(' + items.length + ')' : '';
        }
        if (!items.length) {
          grid.innerHTML = '';
          grid.hidden = true;
          if (emptyEl) emptyEl.hidden = false;
          return;
        }
        grid.hidden = false;
        if (emptyEl) emptyEl.hidden = true;
        grid.innerHTML = items.map(function (it) {
          const imgs = Array.isArray(it.images) && it.images.length ? it.images : (it.image ? [it.image] : []);
          const firstImg = imgs[0] || '/assets/media/shared/social%20preview.jpg';
          const title = String(it.title || '');
          const href = String(it.url || '#');
          const key = String(it.key || firstImg);
          const dataImages = escapeHtml(JSON.stringify(imgs));
          return (
            '<div class="boots-wish-card-wrap">' +
              '<a class="framer-1re04rx framer-zsqnn5 boots-wish-card" href="' + escapeHtml(href) + '" data-title="' + escapeHtml(title) + '" data-images="' + dataImages + '" data-wish-key="' + escapeHtml(key) + '">' +
                '<img src="' + escapeHtml(firstImg) + '" alt="' + escapeHtml(title) + '" loading="lazy" decoding="async" />' +
              '</a>' +
              '<button type="button" class="boots-wish-remove-btn" data-remove-key="' + escapeHtml(key) + '" aria-label="Remove from wishlist">' +
                '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
              '</button>' +
            '</div>'
          );
        }).join('');
      }

      grid.addEventListener('click', function (e) {
        const rm = e.target && e.target.closest ? e.target.closest('.boots-wish-remove-btn') : null;
        if (!rm) return;
        e.preventDefault();
        e.stopPropagation();
        const key = rm.getAttribute('data-remove-key');
        if (key) BootsWishlist.remove(key);
      });

      document.addEventListener('boots:wishlist-change', render);
      render();
    }
  });


  // -------------------------------------------------------------
  // Component 19: Lightweight Boot Image Protection (Anti-Download Deterrent)
  // -------------------------------------------------------------
  BootsTemplate.registerComponent('bootsBootImageGuard', {
    init: function () {
      if (document._bootsImgGuardInit) return;
      document._bootsImgGuardInit = true;
      const BOOT_SEL = '#boots-product-grid a.framer-1re04rx, .framer-qwvwtj, .boots-product-thumb, .boots-prod-modal-slide, .boots-prod-modal-thumb, .boots-wish-card, .boots-le-img, .boots-le-lightbox-img-wrap';
      document.addEventListener('contextmenu', function (e) {
        if (e.target && e.target.closest && e.target.closest(BOOT_SEL)) {
          e.preventDefault();
        }
      });
      document.addEventListener('dragstart', function (e) {
        if (e.target && e.target.closest && e.target.closest(BOOT_SEL)) {
          e.preventDefault();
        }
      });
    }
  });

})();
