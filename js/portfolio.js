/**
 * Shared Portfolio Script (Navigation, Theme Toggle, Scroll & Contact Form)
 * Used across all portfolio pages while keeping terminal.html / script.js untouched.
 */
(function () {
  'use strict';

  // 1. Dark / Light Theme Persistence
  const body = document.body;
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme');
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
      localStorage.setItem('theme', next);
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

  // 4. Reveal Sections on Load / Scroll (supports both animated and static pages)
  const revealTargets = document.querySelectorAll('.section, .timeline-item, .skill-box');
  if ('IntersectionObserver' in window && revealTargets.length > 0) {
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
  } else {
    revealTargets.forEach(function (el) {
      el.classList.add('fade-in');
    });
  }

  // 5. Contact Form Validation & Real Email Transmission (pages/contact.html via FormSubmit)
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm && formFeedback) {
    let isSubmittingReset = false;
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : '';

    contactForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      contactForm.classList.add('was-validated');

      if (!contactForm.checkValidity()) {
        formFeedback.classList.remove('is-hidden');
        formFeedback.classList.add('is-error');
        formFeedback.textContent = 'Please check the highlighted fields before submitting the form.';
        contactForm.reportValidity();
        return;
      }

      const formData = new FormData(contactForm);
      const senderName = String(formData.get('fullName') || '').trim();
      const subject = String(formData.get('subject') || '').trim();
      const meetingDate = String(formData.get('preferredDate') || '').trim();
      const endpoint = contactForm.getAttribute('action') || '';
      const ajaxEndpoint = endpoint.includes('formsubmit.co/')
        ? endpoint.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/')
        : endpoint;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const response = await fetch(ajaxEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData
        });
        const data = await response.json().catch(function () {
          return {};
        });

        if (!response.ok || data.success === false || data.success === 'false') {
          throw new Error(data.message || 'Unable to send message right now.');
        }

        formFeedback.classList.remove('is-hidden', 'is-error');
        formFeedback.textContent =
          'Thank you, ' +
          senderName +
          '! Your inquiry regarding "' +
          subject +
          '" (preferred date: ' +
          meetingDate +
          ') has been sent to Nourchene Hamouda.';

        isSubmittingReset = true;
        contactForm.reset();
        isSubmittingReset = false;
        contactForm.classList.remove('was-validated');
      } catch (err) {
        formFeedback.classList.remove('is-hidden');
        formFeedback.classList.add('is-error');
        formFeedback.textContent =
          'Transmission error: ' +
          (err && err.message ? err.message : 'Please check your internet connection and try again.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = defaultBtnHtml;
        }
      }
    });

    contactForm.addEventListener('reset', function () {
      contactForm.classList.remove('was-validated');
      if (!isSubmittingReset) {
        formFeedback.classList.add('is-hidden');
        formFeedback.classList.remove('is-error');
        formFeedback.textContent = '';
      }
    });
  }
})();
