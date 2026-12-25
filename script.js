/**
 * THE MAGNATE ENTERPRISES - Interactions
 * - Mobile nav toggle
 * - Sticky header shadow
 * - Smooth in-page scrolling with header offset
 * - Scroll reveal animations
 * - Booking form validation + confirmation
 * - Back-to-top button
 */
(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var toggle = document.getElementById('nav-toggle');
  var navMenu = document.getElementById('nav-menu');
  var backToTop = document.getElementById('back-to-top');

  function headerHeight() {
    return header ? header.offsetHeight : 0;
  }

  // ---------- Header scroll state ----------
  function onScroll() {
    if (header) {
      if (window.scrollY > 10) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    if (backToTop) {
      if (window.scrollY > 600) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Mobile nav ----------
  function closeMenu() {
    if (!toggle || !navMenu) return;
    toggle.classList.remove('active');
    navMenu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  function openMenu() {
    if (!toggle || !navMenu) return;
    toggle.classList.add('active');
    navMenu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
  }

  if (toggle && navMenu) {
    toggle.addEventListener('click', function () {
      var isOpen = navMenu.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close when clicking outside
    document.addEventListener('click', function (e) {
      if (!navMenu.classList.contains('open')) return;
      if (header && !header.contains(e.target)) {
        closeMenu();
      }
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Reset menu state when resizing to desktop
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 768) {
          closeMenu();
        }
      }, 100);
    });
  }

  // ---------- Smooth anchor scrolling ----------
  function smoothScrollTo(target) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY - headerHeight() - 16;
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: prefersReduced ? 'auto' : 'smooth'
    });
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href === '#') return;
    var target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    smoothScrollTo(target);
    // Update hash without jump
    if (history.pushState) {
      history.pushState(null, '', href);
    }
  });

  // ---------- Back to top ----------
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  // ---------- Hero entrance ----------
  function animateHero() {
    var items = document.querySelectorAll('.hero-animate');
    if (!items.length) return;
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      items.forEach(function (el) { el.classList.add('show'); });
      return;
    }
    items.forEach(function (el, i) {
      setTimeout(function () {
        el.classList.add('show');
      }, 120 + i * 130);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', animateHero);
  } else {
    animateHero();
  }

  // ---------- Scroll reveal ----------
  function setupReveal() {
    var selectors = [
      '.service-card',
      '.benefit',
      '.audience-card',
      '.promise-banner',
      '.step',
      '.info-card',
      '.form-card',
      '.footer-brand-block'
    ];
    var elements = document.querySelectorAll(selectors.join(', '));
    elements.forEach(function (el) { el.classList.add('reveal'); });

    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach(function (el) { observer.observe(el); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupReveal);
  } else {
    setupReveal();
  }

  // ---------- Booking form ----------
  var form = document.getElementById('booking-form');
  var note = document.getElementById('form-note');
  var success = document.getElementById('form-success');
  var summary = document.getElementById('success-summary');
  var newRequestBtn = document.getElementById('new-request');

  function setError(msg) {
    if (note) note.textContent = msg || '';
  }

  function clearErrors() {
    setError('');
    if (!form) return;
    var fields = form.querySelectorAll('.has-error');
    fields.forEach(function (el) { el.classList.remove('has-error'); });
  }

  function markError(id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('has-error');
  }

  function isValidPhone(value) {
    // Accept common formats: digits, spaces, +, -, parentheses (7-15 digits total)
    var digits = value.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();

      var name = (document.getElementById('name').value || '').trim();
      var phone = (document.getElementById('phone').value || '').trim();
      var service = (document.getElementById('service').value || '').trim();
      var message = (document.getElementById('message').value || '').trim();

      if (!name) {
        markError('name');
        setError('Please enter your name.');
        document.getElementById('name').focus();
        return;
      }
      if (name.length < 2) {
        markError('name');
        setError('Please enter a full name.');
        document.getElementById('name').focus();
        return;
      }
      if (!phone) {
        markError('phone');
        setError('Please enter your phone number.');
        document.getElementById('phone').focus();
        return;
      }
      if (!isValidPhone(phone)) {
        markError('phone');
        setError('Please enter a valid phone number.');
        document.getElementById('phone').focus();
        return;
      }

      // Build a summary
      var lines = [];
      lines.push('Name: ' + name);
      lines.push('Phone: ' + phone);
      lines.push('Service: ' + service);
      if (message) {
        lines.push('Message: ' + message);
      }
      if (summary) summary.textContent = lines.join('\n');

      // Show success state
      form.style.display = 'none';
      if (success) {
        success.classList.add('show');
        success.setAttribute('aria-hidden', 'false');
      }

      // Open WhatsApp with the booking details prefilled for quick confirmation
      // Default to the primary number; both numbers are also shown as clickable links on the page.
      var waNumber = '919849862123'; // primary WhatsApp number
      var waText = 'Hello The Magnate Enterprises, I would like to book a service.\n\n' + lines.join('\n');
      var waUrl = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(waText);
      // Provide a direct tap-to-open link in the success state (helps if a mobile browser blocks popups)
      var waFallback = document.getElementById('wa-fallback-link');
      if (waFallback) {
        waFallback.setAttribute('href', waUrl);
        waFallback.style.display = 'inline-flex';
      }
      // Open in a new tab/window so the confirmation stays visible on the site
      window.open(waUrl, '_blank', 'noopener');

      // Move focus for accessibility
      if (success) {
        success.setAttribute('tabindex', '-1');
        success.focus({ preventScroll: true });
      }
    });

    // Clear error on input
    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t && t.classList && t.classList.contains('has-error')) {
        t.classList.remove('has-error');
        setError('');
      }
    });
  }

  if (newRequestBtn && form && success) {
    newRequestBtn.addEventListener('click', function () {
      form.reset();
      clearErrors();
      form.style.display = '';
      success.classList.remove('show');
      success.setAttribute('aria-hidden', 'true');
      window.setTimeout(function () {
        var nameField = document.getElementById('name');
        if (nameField) nameField.focus({ preventScroll: false });
      }, 50);
    });
  }

})();




