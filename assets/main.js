// Sakib Quraishe portfolio - interactions
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 10);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Scroll reveal with gentle stagger
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
          setTimeout(function () { entry.target.style.transitionDelay = '0ms'; }, 1100);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) {
      var siblings = Array.prototype.filter.call(
        el.parentNode ? el.parentNode.children : [],
        function (c) { return c.classList && c.classList.contains('reveal'); });
      var idx = Math.max(siblings.indexOf(el), 0);
      el.style.transitionDelay = Math.min(idx, 8) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Animated count-up stats
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    if (reduced) { el.textContent = target; return; }
    el.textContent = '0';
    var duration = 1500, start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) {
      // HTML carries the final value for no-JS/crawlers; JS resets to 0
      // so the count-up animates from zero when scrolled into view.
      // Reduced-motion keeps the final value untouched.
      if (!reduced) el.textContent = '0';
      cio.observe(el);
    });
  } else {
    counters.forEach(countUp);
  }

  // FAQ accordion (one open at a time, clear + / -)
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    var panel = item.querySelector('.faq-a');
    var icon = item.querySelector('.faq-icon');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      faqItems.forEach(function (other) {
        other.classList.remove('open');
        var ob = other.querySelector('.faq-q');
        var op = other.querySelector('.faq-a');
        var oi = other.querySelector('.faq-icon');
        if (ob) ob.setAttribute('aria-expanded', 'false');
        if (op) op.style.maxHeight = '0px';
        if (oi) oi.textContent = '+';
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
        if (icon) icon.textContent = '\u2212';
      }
    });
  });


  // Active nav link by current page
  var here = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a:not(.btn)').forEach(function (a) {
    var match = a.getAttribute('href') === here;
    a.classList.toggle('active', match);
    if (match) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });

  // Scroll progress bar + back-to-top (rAF-throttled, passive)
  var progress = document.querySelector('.scroll-progress');
  var toTop = document.querySelector('.back-to-top');
  var scrollTicking = false;
  function onScrollFx() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (progress) progress.style.transform = 'scaleX(' + ratio + ')';
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
    scrollTicking = false;
  }
  window.addEventListener('scroll', function () {
    if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onScrollFx); }
  }, { passive: true });
  onScrollFx();
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduced) {
    // Cursor spotlight
    var glow = document.querySelector('.cursor-glow');
    var glowTicking = false, gx = 0, gy = 0;
    window.addEventListener('mousemove', function (e) {
      gx = e.clientX; gy = e.clientY;
      document.body.classList.add('cursor-on');
      if (!glowTicking) {
        glowTicking = true;
        requestAnimationFrame(function () {
          if (glow) {
            glow.style.setProperty('--cx', gx + 'px');
            glow.style.setProperty('--cy', gy + 'px');
          }
          glowTicking = false;
        });
      }
    }, { passive: true });
    document.addEventListener('mouseleave', function () {
      document.body.classList.remove('cursor-on');
    });

    // Magnetic primary buttons
    document.querySelectorAll('.btn-primary').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.32;
        btn.style.transition = 'transform .18s ease-out, box-shadow .25s ease';
        btn.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transition = 'transform .55s cubic-bezier(.2,1.6,.4,1), box-shadow .25s ease';
        btn.style.transform = '';
      });
    });

    // 3D tilt + glare on service and case-study cards
    document.querySelectorAll('.service-card, .case-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        card.style.transition = 'transform .12s ease-out, box-shadow .3s ease, border-color .3s ease';
        card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 9).toFixed(2) +
          'deg) rotateY(' + ((px - 0.5) * 11).toFixed(2) + 'deg) translateY(-6px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transition = 'transform .6s cubic-bezier(.2,1.4,.4,1), box-shadow .3s ease, border-color .3s ease';
        card.style.transform = '';
      });
    });

    // Hero portrait parallax
    document.querySelectorAll('.hero').forEach(function (hero) {
      var portrait = hero.querySelector('.hero-portrait');
      if (!portrait) return;
      hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        var dx = ((e.clientX - r.left) / r.width - 0.5) * 16;
        var dy = ((e.clientY - r.top) / r.height - 0.5) * 12;
        portrait.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      hero.addEventListener('mouseleave', function () { portrait.style.transform = ''; });
    });
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
