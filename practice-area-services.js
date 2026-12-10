/**
 * RRC Law Associates — Practice Area Service Pages Interactive Controller
 * Handles: Lucide icons, header clearance sync, reduced-motion-safe scroll reveals,
 * mobile drawer integration, keyboard-accessible FAQ accordion, service pre-fill,
 * and confidential Web3Forms consultation enquiry submission.
 */
(function () {
  'use strict';

  function initPracticeAreaPage() {
    if (document.body.dataset.paServiceInit === 'true') return;
    document.body.dataset.paServiceInit = 'true';

    // 1. Render Lucide vector icons (with load fallback for cold CDN caches)
    function renderLucideIcons() {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }
    renderLucideIcons();
    window.addEventListener('load', renderLucideIcons, { once: true });

    // 2. Sync Breadcrumb Top Clearance With Actual Fixed Topbar + Header Height
    function syncHeaderClearance() {
      var headerEl = document.querySelector('header.header');
      if (!headerEl) return;
      var rect = headerEl.getBoundingClientRect();
      if (rect.bottom > 0) {
        document.body.style.setProperty('--pa-header-offset', Math.ceil(rect.bottom) + 'px');
      }
    }
    syncHeaderClearance();
    window.addEventListener('resize', function () {
      window.requestAnimationFrame(syncHeaderClearance);
    }, { passive: true });
    window.addEventListener('load', syncHeaderClearance, { once: true });

    if ('ResizeObserver' in window) {
      var headerObs = new ResizeObserver(function () {
        syncHeaderClearance();
      });
      var topbarEl = document.querySelector('.rrc-topbar');
      var headerEl = document.querySelector('header.header');
      if (topbarEl) headerObs.observe(topbarEl);
      if (headerEl) headerObs.observe(headerEl);
    }

    // 3. Lightweight Scroll-Triggered Reveal Animations (Reduced-Motion Safe)
    (function initScrollReveals() {
      var revealEls = Array.prototype.slice.call(document.querySelectorAll('.pa-reveal'));
      if (!revealEls.length) return;

      var prefersReducedMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(function (el) {
          el.classList.add('is-visible');
        });
        return;
      }

      document.body.classList.add('pa-anim-ready');

      function revealInOrAboveViewport() {
        var vh = window.innerHeight || document.documentElement.clientHeight;
        revealEls.forEach(function (el) {
          if (el.classList.contains('is-visible')) return;
          var rect = el.getBoundingClientRect();
          if (rect.top <= vh * 0.96) {
            el.classList.add('is-visible');
          }
        });
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.05,
        rootMargin: '0px 0px -20px 0px'
      });

      revealInOrAboveViewport();
      revealEls.forEach(function (el) {
        if (!el.classList.contains('is-visible')) {
          observer.observe(el);
        }
      });

      var ticking = false;
      window.addEventListener('scroll', function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(function () {
            revealInOrAboveViewport();
            ticking = false;
          });
        }
      }, { passive: true });
    })();

    // 4. Mobile Menu Open / Close Safeguard (Compatible With mega-menu.js)
    (function initMobileDrawer() {
      var menuToggle = document.getElementById('menuToggle');
      var mobileMenu = document.getElementById('mobileMenu');
      var closeMenu = document.getElementById('closeMenu');

      if (!mobileMenu || mobileMenu.dataset.paDrawerInit === 'true') return;
      mobileMenu.dataset.paDrawerInit = 'true';

      function closeDrawer() {
        mobileMenu.classList.remove('open', 'active');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }

      if (menuToggle) {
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
        if (mobileMenu.classList.contains('open') || mobileMenu.classList.contains('active')) {
          if (!mobileMenu.contains(e.target) && menuToggle && !menuToggle.contains(e.target)) {
            closeDrawer();
          }
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && (mobileMenu.classList.contains('open') || mobileMenu.classList.contains('active'))) {
          closeDrawer();
        }
      });
    })();

    // 5. Accessible Single-Open FAQ Accordion (Keyboard Arrow/Home/End Supported)
    (function initFaqAccordion() {
      var accordion = document.getElementById('paFaqAccordion');
      if (!accordion) return;

      var items = Array.prototype.slice.call(accordion.querySelectorAll('.pa-faq-item'));
      var triggers = items.map(function (item) {
        return item.querySelector('.pa-faq-trigger');
      }).filter(Boolean);

      function setItemState(item, open) {
        var btn = item.querySelector('.pa-faq-trigger');
        var panel = item.querySelector('.pa-faq-panel');
        if (!btn || !panel) return;
        item.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      }

      triggers.forEach(function (btn, index) {
        btn.addEventListener('click', function () {
          var parentItem = btn.closest('.pa-faq-item');
          var isOpen = parentItem.classList.contains('is-open');

          items.forEach(function (it) {
            setItemState(it, false);
          });

          if (!isOpen) {
            setItemState(parentItem, true);
          }
        });

        btn.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            triggers[(index + 1) % triggers.length].focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            triggers[(index - 1 + triggers.length) % triggers.length].focus();
          } else if (e.key === 'Home') {
            e.preventDefault();
            triggers[0].focus();
          } else if (e.key === 'End') {
            e.preventDefault();
            triggers[triggers.length - 1].focus();
          }
        });
      });
    })();

    // 6. Service Card Pre-Fill & Confidential Enquiry Form Handler
    var matterSelect = document.getElementById('paMatterType');
    document.querySelectorAll('[data-pa-service]').forEach(function (link) {
      link.addEventListener('click', function () {
        var value = this.getAttribute('data-pa-service');
        if (matterSelect && value) {
          Array.prototype.slice.call(matterSelect.options).forEach(function (opt) {
            if (opt.value === value) {
              matterSelect.value = value;
            }
          });
        }
      });
    });

    var form = document.getElementById('paEnquiryForm');
    var submitBtn = document.getElementById('paSubmitBtn');
    var alertBox = document.getElementById('paFormAlert');

    if (form && submitBtn && alertBox) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        alertBox.className = 'alert d-none mb-3';

        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        submitBtn.disabled = true;
        var originalHtml = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Submitting Request...';

        try {
          var response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: new FormData(form)
          });
          var data = await response.json();

          if (response.ok && data.success) {
            alertBox.className = 'alert alert-success mb-3';
            alertBox.innerHTML = '<i class="fa-solid fa-circle-check me-2" aria-hidden="true"></i>Thank you. Your confidential legal consultation request has been received. Our legal team will respond shortly.';
            form.reset();
          } else {
            throw new Error(data.message || 'Unable to submit online. Please call +91 97511 82452 directly.');
          }
        } catch (err) {
          alertBox.className = 'alert alert-danger mb-3';
          alertBox.textContent = '';
          var warnIcon = document.createElement('i');
          warnIcon.className = 'fa-solid fa-triangle-exclamation me-2';
          warnIcon.setAttribute('aria-hidden', 'true');
          alertBox.appendChild(warnIcon);
          alertBox.appendChild(document.createTextNode(err.message || 'Please contact +91 97511 82452 or dr.kumar@rrclawassociates.com directly.'));
        } finally {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHtml;
        }
      });
    }

    // 7. Dynamic Footer Year Safeguard
    var yearEl = document.getElementById('year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPracticeAreaPage, { once: true });
  } else {
    initPracticeAreaPage();
  }
})();
