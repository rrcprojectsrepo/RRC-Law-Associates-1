/**
 * RRC Law Associates — Goondas Act Defence Legal Blog Interactive Script
 * File: assets/js/goondas-act-blog.js
 * Scoped to: body.gd-blog-page
 */

document.addEventListener('DOMContentLoaded', function () {
  // 0. Sync Hero Top Clearance With Actual Fixed Header Stack
  function syncHeaderClearance() {
    const headerEl = document.querySelector('header.header');
    if (!headerEl) return;
    const rect = headerEl.getBoundingClientRect();
    if (rect.bottom > 0) {
      document.body.style.setProperty('--gd-header-offset', Math.ceil(rect.bottom) + 'px');
    }
  }
  syncHeaderClearance();
  window.addEventListener('resize', function () {
    window.requestAnimationFrame(syncHeaderClearance);
  });
  window.addEventListener('load', syncHeaderClearance);

  // 1. Mobile Navigation Drawer Open/Close + Escape Handling
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeMenu = document.getElementById('closeMenu');

  function closeDrawer() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('open', 'active');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function (e) {
      e.preventDefault();
      mobileMenu.classList.add('open', 'active');
      menuToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    });
  }

  if (closeMenu) {
    closeMenu.addEventListener('click', closeDrawer);
  }

  document.addEventListener('click', function (e) {
    if (mobileMenu && (mobileMenu.classList.contains('open') || mobileMenu.classList.contains('active'))) {
      if (!mobileMenu.contains(e.target) && menuToggle && !menuToggle.contains(e.target)) {
        closeDrawer();
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu && (mobileMenu.classList.contains('open') || mobileMenu.classList.contains('active'))) {
      closeDrawer();
    }
  });

  // 2. In-Hero Quick TOC Expand / Collapse
  const tocBox = document.getElementById('articleQuickToc');
  const tocToggleBtn = document.querySelector('.gd-toc-toggle-btn');
  const tocHeader = document.querySelector('.gd-toc-header');

  function toggleToc() {
    if (!tocBox) return;
    const isCollapsed = tocBox.classList.toggle('collapsed');
    if (tocToggleBtn) {
      tocToggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
      const textSpan = tocToggleBtn.querySelector('.toggle-text');
      if (textSpan) {
        textSpan.textContent = isCollapsed ? 'Show' : 'Hide';
      }
    }
  }

  if (tocToggleBtn) {
    tocToggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleToc();
    });
  }

  if (tocHeader) {
    tocHeader.addEventListener('click', function (e) {
      if (!tocToggleBtn || (e.target !== tocToggleBtn && !tocToggleBtn.contains(e.target))) {
        toggleToc();
      }
    });
  }

  if (window.innerWidth <= 768 && tocBox) {
    tocBox.classList.add('collapsed');
    if (tocToggleBtn) {
      tocToggleBtn.setAttribute('aria-expanded', 'false');
      const textSpan = tocToggleBtn.querySelector('.toggle-text');
      if (textSpan) textSpan.textContent = 'Show';
    }
  }

  // 3. Accessible FAQ Accordion
  const faqItems = Array.from(document.querySelectorAll('.gd-faq-item'));
  faqItems.forEach(function (item) {
    const trigger = item.querySelector('.gd-faq-trigger');
    const answer = item.querySelector('.gd-faq-answer');
    if (!trigger || !answer) return;

    trigger.addEventListener('click', function () {
      const wasActive = item.classList.contains('active');
      faqItems.forEach(function (other) {
        other.classList.remove('active');
        const otherBtn = other.querySelector('.gd-faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!wasActive) {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 4. Smooth Anchor Scrolling With Fixed Header Offset
  const tocLinks = document.querySelectorAll('.gd-toc-list a, .gd-quick-toc-grid a');
  tocLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          const headerOffset = window.innerWidth <= 600 ? 120 : 140;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          document.querySelectorAll('.gd-toc-list a').forEach(function (l) {
            l.classList.remove('active');
          });
          const sidebarMatch = document.querySelector('.gd-toc-list a[href="' + href + '"]');
          if (sidebarMatch) sidebarMatch.classList.add('active');
        }
      }
    });
  });

  // 5. Scrollspy for Active Heading Highlight in Sidebar TOC
  const headings = Array.from(document.querySelectorAll('.gd-main-content h2[id]'));
  const sidebarLinks = document.querySelectorAll('.gd-toc-list a');

  if ('IntersectionObserver' in window && headings.length > 0 && sidebarLinks.length > 0) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          if (id) {
            sidebarLinks.forEach(function (l) {
              l.classList.toggle('active', l.getAttribute('href') === '#' + id);
            });
          }
        }
      });
    }, {
      root: null,
      rootMargin: '-140px 0px -70% 0px',
      threshold: 0
    });

    headings.forEach(function (h) {
      observer.observe(h);
    });
  }

  // 6. Footer Copyright Year Safeguard
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

