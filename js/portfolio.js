/**
 * Shared Portfolio Script (Navigation, Theme Toggle, and Scroll Reveal)
 * Used across all portfolio pages.
 */
(function () {
  'use strict';

  // 1. Dark / Light Theme Persistence
  const body = document.body;
  const themeToggle = document.getElementById('theme-toggle');
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('theme');
  } catch (err) {
    savedTheme = null;
  }
  const activeTheme = savedTheme === 'dark' ? 'dark' : 'light';
  body.setAttribute('data-theme', activeTheme);

  function updateThemeIcon(theme) {
    if (!themeToggle) return;
    const icon = themeToggle.querySelector('i');
    if (!icon) return;
    if (theme === 'dark') {
      icon.classList.remove('fa-moon');
      icon.classList.add('fa-sun');
    } else {
      icon.classList.remove('fa-sun');
      icon.classList.add('fa-moon');
    }
  }

  updateThemeIcon(activeTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = body.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'light' ? 'dark' : 'light';
      body.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (err) {
        // Ignore storage errors (e.g. private mode restrictions)
      }
      updateThemeIcon(next);
    });
  }

  // 2. Mobile Navigation Drawer Toggle (CSS-only pages)
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      const isOpen = navMenu.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // 3. Smart Sticky Navbar Hide/Show on Scroll
  const navbar = document.querySelector('.navbar');
  let lastScroll = 0;

  if (navbar) {
    window.addEventListener('scroll', function () {
      const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
      if (currentScroll > lastScroll && currentScroll > 120) {
        navbar.classList.add('navbar-hidden');
      } else if (currentScroll < lastScroll) {
        navbar.classList.remove('navbar-hidden');
      }
      lastScroll = Math.max(0, currentScroll);
    });
  }

  // 4. Reveal Sections & Previously Static Cards on Load / Scroll
  const revealTargets = document.querySelectorAll('.section, .timeline-item, .skill-box');
  const extraTargets = document.querySelectorAll('.aside-callout, .contact-form-card, .table-responsive-neo, .education-card');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
    extraTargets.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) {
      el.classList.add('fade-in');
    });
    extraTargets.forEach(function (el) {
      el.classList.add('fade-in');
    });
  }
})();
