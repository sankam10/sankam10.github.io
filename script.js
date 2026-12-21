/* ==========================================================================
   Sandip Kamat — Editorial Interactions
   Adaptive masthead contrast across dark/light bands, restrained scroll reveal,
   accessible cinema video lightbox, and mobile drawer.
   ========================================================================== */

(function () {
  'use strict';

  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Adaptive Masthead & Active Navigation ---------- */
  const masthead = document.getElementById('masthead');
  const hero = document.querySelector('.hero');
  const bands = Array.from(document.querySelectorAll('section[data-band]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-list a'));
  const navSections = navLinks
    .map(function (link) {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  let ticking = false;

  function updateScrollState() {
    ticking = false;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const heroBottom = hero ? hero.offsetTop + hero.offsetHeight - 84 : 200;

    if (masthead) {
      if (scrollY < Math.max(40, heroBottom)) {
        masthead.classList.remove('is-scrolled', 'is-on-dark');
      } else {
        let onDark = false;
        const probeY = scrollY + 84;
        for (let i = 0; i < bands.length; i++) {
          const top = bands[i].offsetTop;
          const bottom = top + bands[i].offsetHeight;
          if (probeY >= top && probeY < bottom) {
            onDark = bands[i].getAttribute('data-band') === 'dark';
            break;
          }
        }
        masthead.classList.toggle('is-on-dark', onDark);
        masthead.classList.toggle('is-scrolled', !onDark);
      }
    }

    let currentHash = '';
    const offset = 180;
    for (let i = 0; i < navSections.length; i++) {
      if (navSections[i].offsetTop - offset <= scrollY) {
        currentHash = '#' + navSections[i].id;
      }
    }
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24 && navSections.length) {
      currentHash = '#' + navSections[navSections.length - 1].id;
    }

    navLinks.forEach(function (link) {
      const active = link.getAttribute('href') === currentHash;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollState);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScrollState();

  /* ---------- Mobile Drawer ---------- */
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  function closeDrawer() {
    if (!menuBtn || !drawer) return;
    drawer.classList.remove('is-open');
    if (masthead) masthead.classList.remove('is-menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      const opening = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', opening);
      if (masthead) masthead.classList.toggle('is-menu-open', opening);
      menuBtn.setAttribute('aria-expanded', String(opening));
      menuBtn.textContent = opening ? 'Close' : 'Menu';
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* ---------- Restrained Scroll Reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.04 }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ---------- Cinema Video Modal ---------- */
  const modal = document.getElementById('cinema-modal');
  const modalTitle = document.getElementById('cinema-dialog-title');
  const modalExternal = document.getElementById('cinema-external-link');
  const modalStage = document.getElementById('cinema-stage');
  const modalClose = document.getElementById('cinema-close-btn');
  let lastTrigger = null;

  function openCinema(videoId, title, url, triggerEl) {
    if (!modal || !modalStage) return;
    lastTrigger = triggerEl || null;
    if (modalTitle) modalTitle.textContent = title || 'Video';
    if (modalExternal) modalExternal.href = url || ('https://www.youtube.com/watch?v=' + videoId);

    modalStage.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
    iframe.title = title || 'YouTube video player';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    modalStage.appendChild(iframe);

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeCinema() {
    if (!modal || !modalStage || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modalStage.innerHTML = '';
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-video-id]').forEach(function (el) {
    el.addEventListener('click', function () {
      const id = el.getAttribute('data-video-id');
      if (id) {
        openCinema(
          id,
          el.getAttribute('data-video-title'),
          el.getAttribute('data-video-url'),
          el
        );
      }
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeCinema);
  }

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeCinema();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeCinema();
      closeDrawer();
    }
  });
})();
