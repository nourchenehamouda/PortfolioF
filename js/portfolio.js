/**
 * Shared Portfolio Script (Navigation, Theme Toggle, Scroll Reveal, Custom Date Picker & Contact Form)
 * Used across all portfolio pages while keeping terminal.html / script.js untouched.
 */
(function () {
  'use strict';

  // Optional EmailJS configuration for custom HTML email template (email/contact-email-template.html)
  // Fill these 3 values from https://dashboard.emailjs.com to send via your Gmail + custom HTML template.
  // When left empty, the form automatically sends via FormSubmit to nourchenehamouda@gmail.com.
  const EMAILJS_CONFIG = {
    serviceId: '',
    templateId: '',
    publicKey: ''
  };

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

  // 4. Reveal Sections & Previously Static Cards on Load / Scroll
  const revealTargets = document.querySelectorAll('.section, .timeline-item, .skill-box');
  const extraTargets = document.querySelectorAll('.aside-callout, .media-card, .contact-form-card, .table-responsive-neo, .education-card');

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

  // 5. Custom Neo-Brutalist Interactive Date Picker (pages/contact.html)
  const dateWrapper = document.getElementById('neo-datepicker');
  const nativeDateInput = document.getElementById('preferredDate');
  const dateTrigger = document.getElementById('preferredDateTrigger');
  const dateDisplay = document.getElementById('preferredDateDisplay');
  const calendarPopover = document.getElementById('neo-calendar-popover');

  let resetDatePickerUI = function () {};
  let syncDateValidityUI = function () {};

  if (dateWrapper && nativeDateInput && dateTrigger && dateDisplay && calendarPopover) {
    dateWrapper.classList.add('is-enhanced');

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const pad = function (n) {
      return String(n).padStart(2, '0');
    };
    const toIso = function (d) {
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    };
    const todayIso = toIso(today);
    nativeDateInput.setAttribute('min', todayIso);

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const weekdayNames = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();

    function formatDisplayDate(iso) {
      if (!iso) return '';
      const parts = iso.split('-').map(Number);
      if (parts.length !== 3) return iso;
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }

    syncDateValidityUI = function () {
      if (!nativeDateInput.value) {
        dateDisplay.textContent = 'Choose a date...';
        dateDisplay.classList.add('neo-date-placeholder');
      } else {
        dateDisplay.textContent = formatDisplayDate(nativeDateInput.value);
        dateDisplay.classList.remove('neo-date-placeholder');
      }
      const formEl = nativeDateInput.form;
      if (formEl && formEl.classList.contains('was-validated')) {
        dateTrigger.classList.toggle('is-invalid-date', !nativeDateInput.checkValidity());
        dateTrigger.classList.toggle('is-valid-date', nativeDateInput.checkValidity());
      } else {
        dateTrigger.classList.remove('is-invalid-date', 'is-valid-date');
      }
    };

    resetDatePickerUI = function () {
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
      syncDateValidityUI();
      closeCalendar();
    };

    function openCalendar() {
      if (nativeDateInput.value) {
        const parts = nativeDateInput.value.split('-').map(Number);
        if (parts.length === 3) {
          viewYear = parts[0];
          viewMonth = parts[1] - 1;
        }
      }
      renderCalendar();
      calendarPopover.classList.remove('is-hidden');
      dateTrigger.setAttribute('aria-expanded', 'true');
    }

    function closeCalendar() {
      calendarPopover.classList.add('is-hidden');
      dateTrigger.setAttribute('aria-expanded', 'false');
    }

    function selectDate(iso) {
      nativeDateInput.value = iso;
      syncDateValidityUI();
      closeCalendar();
    }

    function renderCalendar() {
      calendarPopover.innerHTML = '';

      // Header
      const header = document.createElement('div');
      header.className = 'neo-cal-header';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'neo-cal-nav';
      prevBtn.setAttribute('aria-label', 'Previous month');
      prevBtn.innerHTML = '<i class="fas fa-chevron-left" aria-hidden="true"></i>';
      const isAtMinMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();
      prevBtn.disabled = isAtMinMonth;
      prevBtn.addEventListener('click', function () {
        if (viewMonth === 0) {
          viewMonth = 11;
          viewYear -= 1;
        } else {
          viewMonth -= 1;
        }
        renderCalendar();
      });

      const title = document.createElement('span');
      title.className = 'neo-cal-title';
      title.textContent = monthNames[viewMonth] + ' ' + viewYear;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'neo-cal-nav';
      nextBtn.setAttribute('aria-label', 'Next month');
      nextBtn.innerHTML = '<i class="fas fa-chevron-right" aria-hidden="true"></i>';
      nextBtn.addEventListener('click', function () {
        if (viewMonth === 11) {
          viewMonth = 0;
          viewYear += 1;
        } else {
          viewMonth += 1;
        }
        renderCalendar();
      });

      header.appendChild(prevBtn);
      header.appendChild(title);
      header.appendChild(nextBtn);
      calendarPopover.appendChild(header);

      // Weekdays
      const weekdaysRow = document.createElement('div');
      weekdaysRow.className = 'neo-cal-weekdays';
      weekdayNames.forEach(function (wd) {
        const cell = document.createElement('span');
        cell.textContent = wd;
        weekdaysRow.appendChild(cell);
      });
      calendarPopover.appendChild(weekdaysRow);

      // Days grid (Monday-first)
      const grid = document.createElement('div');
      grid.className = 'neo-cal-grid';
      const firstDay = new Date(viewYear, viewMonth, 1);
      const startOffset = (firstDay.getDay() + 6) % 7;
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let i = 0; i < startOffset; i++) {
        const empty = document.createElement('span');
        empty.className = 'neo-cal-empty';
        grid.appendChild(empty);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const cellDate = new Date(viewYear, viewMonth, day);
        const cellIso = toIso(cellDate);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'neo-cal-day';
        btn.textContent = String(day);
        btn.setAttribute('aria-label', formatDisplayDate(cellIso));

        if (cellDate < today) {
          btn.disabled = true;
          btn.classList.add('is-disabled');
        } else {
          if (cellIso === todayIso) btn.classList.add('is-today');
          if (cellIso === nativeDateInput.value) btn.classList.add('is-selected');
          btn.addEventListener('click', function () {
            selectDate(cellIso);
          });
        }
        grid.appendChild(btn);
      }
      calendarPopover.appendChild(grid);

      // Footer quick actions
      const footer = document.createElement('div');
      footer.className = 'neo-cal-footer';

      const todayBtn = document.createElement('button');
      todayBtn.type = 'button';
      todayBtn.className = 'neo-cal-action';
      todayBtn.textContent = 'Today';
      todayBtn.addEventListener('click', function () {
        viewYear = today.getFullYear();
        viewMonth = today.getMonth();
        selectDate(todayIso);
      });

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'neo-cal-action neo-cal-clear';
      clearBtn.textContent = 'Clear';
      clearBtn.addEventListener('click', function () {
        nativeDateInput.value = '';
        syncDateValidityUI();
        closeCalendar();
      });

      footer.appendChild(todayBtn);
      footer.appendChild(clearBtn);
      calendarPopover.appendChild(footer);
    }

    dateTrigger.addEventListener('click', function () {
      if (calendarPopover.classList.contains('is-hidden')) {
        openCalendar();
      } else {
        closeCalendar();
      }
    });

    nativeDateInput.addEventListener('change', syncDateValidityUI);

    document.addEventListener('click', function (e) {
      if (!dateWrapper.contains(e.target)) {
        closeCalendar();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !calendarPopover.classList.contains('is-hidden')) {
        closeCalendar();
        dateTrigger.focus();
      }
    });
  }

  // 6. Contact Form Validation & Real Email Transmission (EmailJS custom template or FormSubmit)
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm && formFeedback) {
    let isSubmittingReset = false;
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : '';

    contactForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      contactForm.classList.add('was-validated');
      syncDateValidityUI();

      if (!contactForm.checkValidity()) {
        formFeedback.classList.remove('is-hidden');
        formFeedback.classList.add('is-error');
        formFeedback.textContent = 'Please check the highlighted fields before submitting the form.';
        if (nativeDateInput && !nativeDateInput.checkValidity() && dateTrigger) {
          dateTrigger.focus();
        } else {
          contactForm.reportValidity();
        }
        return;
      }

      const rawData = new FormData(contactForm);
      const senderName = String(rawData.get('fullName') || '').trim();
      const senderEmail = String(rawData.get('email') || '').trim();
      const senderPhone = String(rawData.get('phone') || '').trim();
      const meetingDate = String(rawData.get('preferredDate') || '').trim();
      const subject = String(rawData.get('subject') || '').trim();
      const orgUrl = String(rawData.get('organizationUrl') || '').trim() || 'Not provided';
      const replyChannel = String(rawData.get('replyChannel') || '').trim();
      const message = String(rawData.get('message') || '').trim();
      const submittedAt = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const hasEmailJs = Boolean(EMAILJS_CONFIG.serviceId && EMAILJS_CONFIG.templateId && EMAILJS_CONFIG.publicKey);

        if (hasEmailJs) {
          // Send via EmailJS using custom Neo-Brutalist HTML template (email/contact-email-template.html)
          const emailJsResp = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              service_id: EMAILJS_CONFIG.serviceId,
              template_id: EMAILJS_CONFIG.templateId,
              user_id: EMAILJS_CONFIG.publicKey,
              template_params: {
                fullName: senderName,
                email: senderEmail,
                phone: senderPhone,
                preferredDate: meetingDate,
                subject: subject,
                organizationUrl: orgUrl,
                replyChannel: replyChannel,
                message: message,
                submittedAt: submittedAt
              }
            })
          });
          if (!emailJsResp.ok) {
            throw new Error('EmailJS delivery failed (' + emailJsResp.status + ').');
          }
        } else {
          // Send via FormSubmit with clean readable labels & box layout
          const payload = new FormData();
          payload.append('_subject', 'Portfolio Inquiry: ' + subject + ' — ' + senderName);
          payload.append('_template', 'box');
          payload.append('_captcha', 'false');
          payload.append('_replyto', senderEmail);
          payload.append('Full Name', senderName);
          payload.append('Email', senderEmail);
          payload.append('Phone', senderPhone);
          payload.append('Preferred Date', meetingDate);
          payload.append('Opportunity Type', subject);
          payload.append('Organization Website', orgUrl);
          payload.append('Preferred Reply Channel', replyChannel);
          payload.append('Message', message);
          payload.append('Submitted At', submittedAt);

          const endpoint = contactForm.getAttribute('action') || '';
          const ajaxEndpoint = endpoint.includes('formsubmit.co/')
            ? endpoint.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/')
            : endpoint;

          const response = await fetch(ajaxEndpoint, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: payload
          });
          const data = await response.json().catch(function () {
            return {};
          });

          if (!response.ok || data.success === false || data.success === 'false') {
            throw new Error(data.message || 'Unable to send message right now.');
          }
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
        resetDatePickerUI();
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
        setTimeout(resetDatePickerUI, 0);
      }
    });
  }
})();
