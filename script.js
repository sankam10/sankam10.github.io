/* ==========================================================================
   Sandip Kamat — Editorial Portfolio Interactions
   Theme toggle, scroll progress, active nav spy, talk filter, video lightbox.
   ========================================================================== */

(function () {
  'use strict';

  const root = document.documentElement;

  /* ---------- Dynamic Footer Year ---------- */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Theme Toggle ---------- */
  const themeBtn = document.getElementById('theme-toggle');

  function syncThemeState() {
    const isDark = root.getAttribute('data-theme') === 'dark';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
  }

  syncThemeState();

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem('sk-theme', next);
      } catch (e) {}
      syncThemeState();
    });
  }

  /* ---------- Mobile Menu Drawer ---------- */
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function closeMobileMenu() {
    if (!menuBtn || !mobileNav) return;
    mobileNav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open navigation menu');
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      const opening = !mobileNav.classList.contains('is-open');
      mobileNav.classList.toggle('is-open', opening);
      menuBtn.setAttribute('aria-expanded', String(opening));
      menuBtn.setAttribute(
        'aria-label',
        opening ? 'Close navigation menu' : 'Open navigation menu'
      );
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  /* ---------- Scroll Progress & Active Section Spy ---------- */
  const progressBar = document.getElementById('scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map(function (link) {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  let ticking = false;

  function updateOnScroll() {
    ticking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
    }

    let currentId = '';
    const offset = 150;
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      if (sec.offsetTop - offset <= scrollTop) {
        currentId = '#' + sec.id;
      }
    }

    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 24 && sections.length) {
      currentId = '#' + sections[sections.length - 1].id;
    }

    navLinks.forEach(function (link) {
      const active = link.getAttribute('href') === currentId;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();

  /* ---------- Scroll Reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.05 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ---------- Talks & Demos Filter ---------- */
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const talkItems = Array.from(document.querySelectorAll('#talks-list .talk-item'));
  const talksCount = document.getElementById('talks-count');

  function applyTalkFilter(category) {
    let visibleCount = 0;
    talkItems.forEach(function (item) {
      const matches = category === 'all' || item.dataset.category === category;
      item.hidden = !matches;
      if (matches) visibleCount++;
    });

    filterTabs.forEach(function (tab) {
      const isSelected = tab.dataset.filter === category;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    if (talksCount) {
      talksCount.textContent = 'Showing ' + visibleCount + ' of ' + talkItems.length;
    }
  }

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      applyTalkFilter(tab.dataset.filter || 'all');
    });
  });

  /* ---------- Video Lightbox Modal ---------- */
  const modal = document.getElementById('video-modal');
  const modalTitle = document.getElementById('video-modal-title');
  const modalExternal = document.getElementById('video-modal-external');
  const modalFrame = document.getElementById('video-modal-frame');
  const modalClose = document.getElementById('video-modal-close');
  let lastTrigger = null;

  function openVideoModal(videoId, title, externalUrl, triggerEl) {
    if (!modal || !modalFrame) return;
    lastTrigger = triggerEl || null;
    if (modalTitle) modalTitle.textContent = title || 'Video';
    if (modalExternal) modalExternal.href = externalUrl || ('https://www.youtube.com/watch?v=' + videoId);

    modalFrame.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
    iframe.title = title || 'YouTube video player';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    modalFrame.appendChild(iframe);

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeVideoModal() {
    if (!modal || !modalFrame || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modalFrame.innerHTML = '';
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-video-id]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const videoId = trigger.getAttribute('data-video-id');
      const title = trigger.getAttribute('data-video-title');
      const url = trigger.getAttribute('data-video-url');
      if (videoId) {
        openVideoModal(videoId, title, url, trigger);
      }
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeVideoModal);
  }

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeVideoModal();
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeVideoModal();
      closeMobileMenu();
    }
  });
})();
