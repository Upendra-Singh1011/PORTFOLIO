/**
 * Portfolio — script.js
 * Upendra Singh · Pure Vanilla JS, zero dependencies
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────
     Utilities
  ───────────────────────────────────────────── */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  /* ─────────────────────────────────────────────
     1. Typewriter effect in Hero
  ───────────────────────────────────────────── */
  function initTypewriter() {
    var el = qs('#role-text');
    if (!el) return;

    var phrases = [
      'Python Backend Developer',
      'AI & ML Enthusiast',
      'IoT Systems Builder',
      'B.Tech CSE @ IIST Indore',
    ];

    var phraseIdx   = 0;
    var charIdx     = 0;
    var deleting    = false;
    var pauseDelay  = 1800;
    var typeSpeed   = 60;
    var deleteSpeed = 35;

    function tick() {
      var current = phrases[phraseIdx];

      if (!deleting) {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, pauseDelay);
          return;
        }
      } else {
        charIdx--;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting  = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
        }
      }

      setTimeout(tick, deleting ? deleteSpeed : typeSpeed);
    }

    setTimeout(tick, 600);
  }

  /* ─────────────────────────────────────────────
     2. Navbar — scroll shadow + active links
  ───────────────────────────────────────────── */
  function initNavbar() {
    var navbar   = qs('#navbar');
    var navLinks = qsa('.nav-link');

    // Shadow on scroll
    window.addEventListener('scroll', function () {
      navbar.classList.toggle('scrolled', window.scrollY > 10);
    }, { passive: true });

    // Active link via IntersectionObserver
    if (!('IntersectionObserver' in window)) {
      if (navLinks.length) navLinks[0].classList.add('active');
      return;
    }

    var linkMap = {};
    navLinks.forEach(function (l) { linkMap[l.dataset.section] = l; });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove('active'); });
          var active = linkMap[entry.target.id];
          if (active) active.classList.add('active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

    qsa('section[id]').forEach(function (s) { observer.observe(s); });
  }

  /* ─────────────────────────────────────────────
     3. Hamburger menu
  ───────────────────────────────────────────── */
  function initHamburger() {
    var burger = qs('#hamburger');
    var menu   = qs('#nav-menu');
    var links  = qsa('.nav-link');

    if (!burger || !menu) return;

    function toggle(open) {
      burger.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
    }

    burger.addEventListener('click', function () {
      toggle(burger.getAttribute('aria-expanded') !== 'true');
    });

    links.forEach(function (l) {
      l.addEventListener('click', function () { toggle(false); });
    });

    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target) && !burger.contains(e.target) && menu.classList.contains('open')) {
        toggle(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        toggle(false);
        burger.focus();
      }
    });
  }

  /* ─────────────────────────────────────────────
     4. Scroll-reveal (IntersectionObserver)
  ───────────────────────────────────────────── */
  function initReveal() {
    var els = qsa('.reveal');

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    els.forEach(function (el) { observer.observe(el); });
  }

  /* ─────────────────────────────────────────────
     5. Project filter
  ───────────────────────────────────────────── */
  function initFilter() {
    var btns  = qsa('.filter-btn');
    var cards = qsa('.project-card');

    if (!btns.length || !cards.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.dataset.filter;

        btns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        cards.forEach(function (card) {
          var cats = (card.dataset.categories || '').split(' ');
          var show = filter === 'all' || cats.includes(filter);

          if (show) {
            card.classList.remove('hidden', 'fade-out');
          } else {
            card.classList.add('fade-out');
            card.addEventListener('transitionend', function handler() {
              if (card.classList.contains('fade-out')) card.classList.add('hidden');
              card.removeEventListener('transitionend', handler);
            });
          }
        });
      });
    });
  }

  /* ─────────────────────────────────────────────
     6. Copy email to clipboard
  ───────────────────────────────────────────── */
  function initCopyEmail() {
    var btn   = qs('#copy-email-btn');
    var label = qs('#copy-email-label');

    if (!btn) return;

    var email    = btn.dataset.email || '';
    var original = label ? label.textContent : email;

    function showCopied() {
      if (label) label.textContent = 'Copied! ✓';
      btn.style.borderColor       = 'var(--navy)';
      btn.style.backgroundColor   = 'var(--light-grey)';

      setTimeout(function () {
        if (label) label.textContent = original;
        btn.style.borderColor     = '';
        btn.style.backgroundColor = '';
      }, 2200);
    }

    function fallback(text) {
      var el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.cssText = 'position:fixed;top:-9999px;left:-9999px;';
      document.body.appendChild(el);
      el.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(el);
    }

    btn.addEventListener('click', function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {
          fallback(email);
          showCopied();
        });
      } else {
        fallback(email);
        showCopied();
      }
    });
  }

  /* ─────────────────────────────────────────────
     7. Contact form — validation + async submit
  ───────────────────────────────────────────── */
  function initContactForm() {
    var form       = qs('#contact-form');
    var submitBtn  = qs('#form-submit');
    var successMsg = qs('#form-success');

    if (!form) return;

    var fields = {
      name: {
        input:    qs('#form-name'),
        error:    qs('#name-error'),
        validate: function (v) {
          if (!v.trim())            return 'Name is required.';
          if (v.trim().length < 2)  return 'Must be at least 2 characters.';
          return '';
        },
      },
      email: {
        input:    qs('#form-email'),
        error:    qs('#email-error'),
        validate: function (v) {
          if (!v.trim())                               return 'Email is required.';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email.';
          return '';
        },
      },
      message: {
        input:    qs('#form-message'),
        error:    qs('#message-error'),
        validate: function (v) {
          if (!v.trim())             return 'Message is required.';
          if (v.trim().length < 10)  return 'Must be at least 10 characters.';
          return '';
        },
      },
    };

    Object.values(fields).forEach(function (f) {
      if (!f.input) return;
      f.input.addEventListener('blur', function () { validateField(f); });
      f.input.addEventListener('input', function () {
        if (f.input.classList.contains('invalid')) validateField(f);
      });
    });

    function validateField(f) {
      if (!f.input || !f.error) return true;
      var msg = f.validate(f.input.value);
      f.error.textContent = msg;
      f.input.classList.toggle('invalid', !!msg);
      return !msg;
    }

    function validateAll() {
      return Object.values(fields).map(validateField).every(Boolean);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateAll()) return;

      var action = form.getAttribute('action') || '';
      if (action.includes('YOUR_FORM_ID')) {
        // Dev mode — no real submission
        showSuccess();
        form.reset();
        return;
      }

      submitBtn.textContent = 'Sending…';
      submitBtn.disabled    = true;

      fetch(action, {
        method:  'POST',
        body:    new FormData(form),
        headers: { Accept: 'application/json' },
      }).then(function (res) {
        if (res.ok) {
          showSuccess();
          form.reset();
        } else {
          fields.message.error.textContent = 'Something went wrong. Please try again.';
        }
      }).catch(function () {
        fields.message.error.textContent = 'Network error. Please email me directly.';
      }).finally(function () {
        submitBtn.textContent = 'Send Message';
        submitBtn.disabled    = false;
      });
    });

    function showSuccess() {
      successMsg.hidden     = false;
      submitBtn.textContent = 'Send Message';
      submitBtn.disabled    = false;
      successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      setTimeout(function () { successMsg.hidden = true; }, 5000);
    }
  }

  /* ─────────────────────────────────────────────
     8. Smooth scroll polyfill
  ───────────────────────────────────────────── */
  function initSmoothScroll() {
    var navHeight = 64;
    if (!('scrollBehavior' in document.documentElement.style)) {
      qsa('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('href').slice(1);
          if (!id) return;
          var target = document.getElementById(id);
          if (!target) return;
          e.preventDefault();
          var top = target.getBoundingClientRect().top + window.scrollY - navHeight;
          window.scrollTo({ top: top, behavior: 'smooth' });
        });
      });
    }
  }

  /* ─────────────────────────────────────────────
     Init
  ───────────────────────────────────────────── */
  function init() {
    initTypewriter();
    initNavbar();
    initHamburger();
    initSmoothScroll();
    initReveal();
    initFilter();
    initCopyEmail();
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
