/**
 * Shared Portfolio Script (Navigation, Theme Toggle, Scroll Reveal, Custom Date & Time Pickers,
 * Interactive Field Validation, and Real Email Transmission)
 * Used across all portfolio pages while keeping terminal.html / script.js untouched.
 */
(function () {
  'use strict';

  // Optional EmailJS configuration for custom HTML email template (email/contact-email-template.html)
  // Fill these 3 values from https://dashboard.emailjs.com to send via your Gmail + custom Pink HTML table template.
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

  // Local Current Date Helper (YYYY-MM-DD)
  function getLocalToday() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function formatIsoDate(d) {
    const pad = function (n) {
      return String(n).padStart(2, '0');
    };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseIsoDate(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return null;
    const parts = iso.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    if (d.getFullYear() !== parts[0] || d.getMonth() !== parts[1] - 1 || d.getDate() !== parts[2]) {
      return null;
    }
    return d;
  }

  // 5. Custom Neo-Brutalist Interactive Date Picker + Strict Local Date Validation
  const dateWrapper = document.getElementById('neo-datepicker');
  const nativeDateInput = document.getElementById('preferredDate');
  const dateTrigger = document.getElementById('preferredDateTrigger');
  const dateDisplay = document.getElementById('preferredDateDisplay');
  const calendarPopover = document.getElementById('neo-calendar-popover');

  let resetDatePickerUI = function () {};
  let syncDateInputState = function () {};

  if (dateWrapper && nativeDateInput && dateTrigger && dateDisplay && calendarPopover) {
    dateWrapper.classList.add('is-enhanced');

    const today = getLocalToday();
    const todayIso = formatIsoDate(today);
    nativeDateInput.setAttribute('min', todayIso);

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const weekdayNames = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();

    function formatDisplayDate(iso) {
      const d = parseIsoDate(iso);
      if (!d) return '';
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }

    function validateStrictDate() {
      const val = (nativeDateInput.value || '').trim();
      if (!val) {
        nativeDateInput.setCustomValidity('');
        return;
      }
      const parsed = parseIsoDate(val);
      const currentToday = getLocalToday();
      if (!parsed) {
        nativeDateInput.setCustomValidity('Please enter a valid date.');
      } else if (parsed < currentToday) {
        nativeDateInput.setCustomValidity('Past dates are not allowed. Please select today or a future date.');
      } else {
        nativeDateInput.setCustomValidity('');
      }
    }

    syncDateInputState = function () {
      validateStrictDate();
      if (!nativeDateInput.value) {
        dateDisplay.textContent = 'Choose a date...';
        dateDisplay.classList.add('neo-date-placeholder');
      } else {
        dateDisplay.textContent = formatDisplayDate(nativeDateInput.value) || nativeDateInput.value;
        dateDisplay.classList.remove('neo-date-placeholder');
      }
    };

    resetDatePickerUI = function () {
      const curToday = getLocalToday();
      viewYear = curToday.getFullYear();
      viewMonth = curToday.getMonth();
      nativeDateInput.setCustomValidity('');
      syncDateInputState();
      closeCalendar();
    };

    function openCalendar() {
      const parsed = parseIsoDate(nativeDateInput.value);
      const curToday = getLocalToday();
      if (parsed && parsed >= curToday) {
        viewYear = parsed.getFullYear();
        viewMonth = parsed.getMonth();
      } else {
        viewYear = curToday.getFullYear();
        viewMonth = curToday.getMonth();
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
      syncDateInputState();
      nativeDateInput.dispatchEvent(new Event('change', { bubbles: true }));
      closeCalendar();
    }

    function renderCalendar() {
      calendarPopover.innerHTML = '';
      const curToday = getLocalToday();
      const curTodayIso = formatIsoDate(curToday);
      nativeDateInput.setAttribute('min', curTodayIso);

      const header = document.createElement('div');
      header.className = 'neo-cal-header';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'neo-cal-nav';
      prevBtn.setAttribute('aria-label', 'Previous month');
      prevBtn.innerHTML = '<i class="fas fa-chevron-left" aria-hidden="true"></i>';
      prevBtn.disabled = viewYear === curToday.getFullYear() && viewMonth === curToday.getMonth();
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

      const weekdaysRow = document.createElement('div');
      weekdaysRow.className = 'neo-cal-weekdays';
      weekdayNames.forEach(function (wd) {
        const cell = document.createElement('span');
        cell.textContent = wd;
        weekdaysRow.appendChild(cell);
      });
      calendarPopover.appendChild(weekdaysRow);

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
        const cellIso = formatIsoDate(cellDate);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'neo-cal-day';
        btn.textContent = String(day);
        btn.setAttribute('aria-label', formatDisplayDate(cellIso));

        if (cellDate < curToday) {
          btn.disabled = true;
          btn.classList.add('is-disabled');
        } else {
          if (cellIso === curTodayIso) btn.classList.add('is-today');
          if (cellIso === nativeDateInput.value) btn.classList.add('is-selected');
          btn.addEventListener('click', function () {
            selectDate(cellIso);
          });
        }
        grid.appendChild(btn);
      }
      calendarPopover.appendChild(grid);

      const footer = document.createElement('div');
      footer.className = 'neo-cal-footer';

      const todayBtn = document.createElement('button');
      todayBtn.type = 'button';
      todayBtn.className = 'neo-cal-action';
      todayBtn.textContent = 'Today';
      todayBtn.addEventListener('click', function () {
        const freshToday = getLocalToday();
        viewYear = freshToday.getFullYear();
        viewMonth = freshToday.getMonth();
        selectDate(formatIsoDate(freshToday));
      });

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'neo-cal-action neo-cal-clear';
      clearBtn.textContent = 'Clear';
      clearBtn.addEventListener('click', function () {
        nativeDateInput.value = '';
        syncDateInputState();
        nativeDateInput.dispatchEvent(new Event('change', { bubbles: true }));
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

    nativeDateInput.addEventListener('input', syncDateInputState);
    nativeDateInput.addEventListener('change', syncDateInputState);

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

  // 6. Custom Neo-Brutalist Interactive Time Picker (Hours & Minutes)
  const timeWrapper = document.getElementById('neo-timepicker');
  const nativeTimeInput = document.getElementById('preferredTime');
  const timeTrigger = document.getElementById('preferredTimeTrigger');
  const timeDisplay = document.getElementById('preferredTimeDisplay');
  const timePopover = document.getElementById('neo-time-popover');

  let resetTimePickerUI = function () {};
  let syncTimeInputState = function () {};

  if (timeWrapper && nativeTimeInput && timeTrigger && timeDisplay && timePopover) {
    timeWrapper.classList.add('is-enhanced');

    let selectedHour = '09';
    let selectedMinute = '30';

    const pad2 = function (n) {
      return String(n).padStart(2, '0');
    };

    function validateTimeValue() {
      const val = (nativeTimeInput.value || '').trim();
      if (!val) {
        nativeTimeInput.setCustomValidity('');
        return;
      }
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(val)) {
        nativeTimeInput.setCustomValidity('Please select a valid time (HH:MM).');
      } else {
        nativeTimeInput.setCustomValidity('');
      }
    }

    syncTimeInputState = function () {
      validateTimeValue();
      const val = (nativeTimeInput.value || '').trim();
      if (!val) {
        timeDisplay.textContent = 'Choose a time...';
        timeDisplay.classList.add('neo-date-placeholder');
      } else {
        timeDisplay.textContent = val;
        timeDisplay.classList.remove('neo-date-placeholder');
        const parts = val.split(':');
        if (parts.length === 2) {
          selectedHour = parts[0];
          selectedMinute = parts[1];
        }
      }
    };

    resetTimePickerUI = function () {
      selectedHour = '09';
      selectedMinute = '30';
      nativeTimeInput.setCustomValidity('');
      syncTimeInputState();
      closeTimePopover();
    };

    function applyTimeSelection(hh, mm, shouldClose) {
      selectedHour = hh;
      selectedMinute = mm;
      nativeTimeInput.value = hh + ':' + mm;
      syncTimeInputState();
      nativeTimeInput.dispatchEvent(new Event('change', { bubbles: true }));
      if (shouldClose) {
        closeTimePopover();
      } else {
        renderTimePopover();
      }
    }

    function openTimePopover() {
      if (nativeTimeInput.value && /^([01]\d|2[0-3]):[0-5]\d$/.test(nativeTimeInput.value)) {
        const parts = nativeTimeInput.value.split(':');
        selectedHour = parts[0];
        selectedMinute = parts[1];
      }
      renderTimePopover();
      timePopover.classList.remove('is-hidden');
      timeTrigger.setAttribute('aria-expanded', 'true');
    }

    function closeTimePopover() {
      timePopover.classList.add('is-hidden');
      timeTrigger.setAttribute('aria-expanded', 'false');
    }

    function renderTimePopover() {
      timePopover.innerHTML = '';

      const header = document.createElement('div');
      header.className = 'neo-time-header';
      header.innerHTML = '<span>Select Time (24h)</span><span>' + selectedHour + ':' + selectedMinute + '</span>';
      timePopover.appendChild(header);

      const presets = document.createElement('div');
      presets.className = 'neo-time-presets';
      ['09:00', '10:30', '14:00', '16:30'].forEach(function (preset) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'neo-time-chip';
        chip.textContent = preset;
        chip.addEventListener('click', function () {
          const p = preset.split(':');
          applyTimeSelection(p[0], p[1], true);
        });
        presets.appendChild(chip);
      });
      timePopover.appendChild(presets);

      const columns = document.createElement('div');
      columns.className = 'neo-time-columns';

      // Hours Column (00-23)
      const hourCol = document.createElement('div');
      const hourLabel = document.createElement('span');
      hourLabel.className = 'neo-time-col-label';
      hourLabel.textContent = 'Hours';
      hourCol.appendChild(hourLabel);

      const hourList = document.createElement('div');
      hourList.className = 'neo-time-list';
      for (let h = 0; h < 24; h++) {
        const hh = pad2(h);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'neo-time-option' + (hh === selectedHour ? ' is-selected' : '');
        btn.textContent = hh;
        btn.addEventListener('click', function () {
          applyTimeSelection(hh, selectedMinute, false);
        });
        hourList.appendChild(btn);
      }
      hourCol.appendChild(hourList);

      // Minutes Column (00-55 step 5)
      const minCol = document.createElement('div');
      const minLabel = document.createElement('span');
      minLabel.className = 'neo-time-col-label';
      minLabel.textContent = 'Minutes';
      minCol.appendChild(minLabel);

      const minList = document.createElement('div');
      minList.className = 'neo-time-list';
      for (let m = 0; m < 60; m += 5) {
        const mm = pad2(m);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'neo-time-option' + (mm === selectedMinute ? ' is-selected' : '');
        btn.textContent = mm;
        btn.addEventListener('click', function () {
          applyTimeSelection(selectedHour, mm, false);
        });
        minList.appendChild(btn);
      }
      minCol.appendChild(minList);

      columns.appendChild(hourCol);
      columns.appendChild(minCol);
      timePopover.appendChild(columns);

      const footer = document.createElement('div');
      footer.className = 'neo-time-footer';

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'neo-cal-action';
      confirmBtn.textContent = 'Confirm';
      confirmBtn.addEventListener('click', function () {
        applyTimeSelection(selectedHour, selectedMinute, true);
      });

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'neo-cal-action neo-cal-clear';
      clearBtn.textContent = 'Clear';
      clearBtn.addEventListener('click', function () {
        nativeTimeInput.value = '';
        syncTimeInputState();
        nativeTimeInput.dispatchEvent(new Event('change', { bubbles: true }));
        closeTimePopover();
      });

      footer.appendChild(confirmBtn);
      footer.appendChild(clearBtn);
      timePopover.appendChild(footer);
    }

    timeTrigger.addEventListener('click', function () {
      if (timePopover.classList.contains('is-hidden')) {
        openTimePopover();
      } else {
        closeTimePopover();
      }
    });

    nativeTimeInput.addEventListener('input', syncTimeInputState);
    nativeTimeInput.addEventListener('change', syncTimeInputState);

    document.addEventListener('click', function (e) {
      if (!timeWrapper.contains(e.target)) {
        closeTimePopover();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !timePopover.classList.contains('is-hidden')) {
        closeTimePopover();
        timeTrigger.focus();
      }
    });
  }

  // 7. Interactive Real-Time Per-Field Validation & Real Email Transmission
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm && formFeedback) {
    let isSubmittingReset = false;
    let formSubmittedOnce = false;
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    const nextUrlInput = document.getElementById('form-next-url');

    if (nextUrlInput && window.location.protocol !== 'file:') {
      const cleanBase = window.location.href.split('?')[0].split('#')[0];
      nextUrlInput.value = cleanBase + '?sent=1';
    }

    if (new URLSearchParams(window.location.search).get('sent') === '1') {
      formFeedback.classList.remove('is-hidden', 'is-error');
      formFeedback.textContent = 'Thank you! Your inquiry has been sent to Nourchene Hamouda.';
    }

    const fieldConfigs = [
      {
        id: 'fullName',
        getMessage: function (el) {
          const v = el.value.trim();
          if (!v) return 'Full Name is required.';
          if (v.length < 2) return 'Please enter at least 2 characters.';
          if (!el.checkValidity()) return 'Use letters, spaces, apostrophes, or hyphens only.';
          return '';
        }
      },
      {
        id: 'email',
        getMessage: function (el) {
          const v = el.value.trim();
          if (!v) return 'Email address is required.';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || !el.checkValidity()) {
            return 'Please enter a valid email address (e.g. name@domain.com).';
          }
          return '';
        }
      },
      {
        id: 'phone',
        getMessage: function (el) {
          const v = el.value.trim();
          if (!v) return 'Phone number is required.';
          if (!el.checkValidity()) return 'Enter 8 to 15 digits (optional + prefix).';
          return '';
        }
      },
      {
        id: 'subject',
        getMessage: function (el) {
          if (!el.value) return 'Please choose an opportunity type.';
          return '';
        }
      },
      {
        id: 'preferredDate',
        getMessage: function (el) {
          const v = el.value.trim();
          if (!v) return 'Please select a preferred date.';
          const parsed = parseIsoDate(v);
          if (!parsed) return 'Please enter a valid date.';
          if (parsed < getLocalToday()) return 'Past dates are not allowed. Choose today or a future date.';
          return '';
        }
      },
      {
        id: 'preferredTime',
        getMessage: function (el) {
          const v = el.value.trim();
          if (!v) return 'Please select a preferred time (hours and minutes).';
          if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) return 'Please choose a valid time (HH:MM).';
          return '';
        }
      },
      {
        id: 'organizationUrl',
        optional: true,
        getMessage: function (el) {
          const v = el.value.trim();
          if (!v) return '';
          if (!el.checkValidity()) return 'Please enter a valid URL starting with https:// or http://.';
          return '';
        }
      },
      {
        id: 'message',
        getMessage: function (el) {
          const v = el.value.trim();
          if (!v) return 'Please write a short message.';
          if (v.length < 15) return 'Message must be at least 15 characters (' + v.length + '/15).';
          return '';
        }
      },
      {
        id: 'consent',
        getMessage: function (el) {
          if (!el.checked) return 'Please confirm your consent before sending.';
          return '';
        }
      }
    ];

    const touchedFields = new Set();

    function validateField(cfg, forceShow, triggerShake) {
      const el = document.getElementById(cfg.id);
      if (!el) return true;
      const group = el.closest('.form-group');
      const errorEl = document.getElementById(cfg.id + '-error');
      if (!group) return el.checkValidity();

      if (cfg.id === 'preferredDate') syncDateInputState();
      if (cfg.id === 'preferredTime') syncTimeInputState();

      const msg = cfg.getMessage(el);
      const isEmptyOptional = Boolean(cfg.optional && !el.value.trim());
      const isValid = msg === '' && el.checkValidity();
      const shouldShowState = forceShow || touchedFields.has(cfg.id) || formSubmittedOnce;

      if (!shouldShowState || (isEmptyOptional && !touchedFields.has(cfg.id))) {
        group.classList.remove('is-field-invalid', 'is-field-valid', 'is-shake');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.remove('is-visible');
        }
        return isValid;
      }

      if (isEmptyOptional) {
        group.classList.remove('is-field-invalid', 'is-field-valid', 'is-shake');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.remove('is-visible');
        }
        return true;
      }

      if (isValid) {
        group.classList.remove('is-field-invalid', 'is-shake');
        group.classList.add('is-field-valid');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.remove('is-visible');
        }
        return true;
      }

      group.classList.remove('is-field-valid');
      group.classList.add('is-field-invalid');
      if (errorEl) {
        errorEl.textContent = msg || el.validationMessage || 'Invalid value.';
        errorEl.classList.add('is-visible');
      }
      if (triggerShake) {
        group.classList.remove('is-shake');
        void group.offsetWidth;
        group.classList.add('is-shake');
      }
      return false;
    }

    // Attach live typing & blur listeners
    fieldConfigs.forEach(function (cfg) {
      const el = document.getElementById(cfg.id);
      if (!el) return;

      el.addEventListener('input', function () {
        touchedFields.add(cfg.id);
        validateField(cfg, true, false);
      });

      el.addEventListener('change', function () {
        touchedFields.add(cfg.id);
        validateField(cfg, true, false);
      });

      el.addEventListener('blur', function () {
        if (el.value && el.value.trim() !== '') {
          touchedFields.add(cfg.id);
          validateField(cfg, true, false);
        } else if (touchedFields.has(cfg.id) || formSubmittedOnce) {
          validateField(cfg, true, false);
        }
      });
    });

    contactForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      formSubmittedOnce = true;

      let allValid = true;
      let firstInvalidId = null;

      fieldConfigs.forEach(function (cfg) {
        touchedFields.add(cfg.id);
        const ok = validateField(cfg, true, true);
        if (!ok) {
          allValid = false;
          if (!firstInvalidId) firstInvalidId = cfg.id;
        }
      });

      if (!allValid || !contactForm.checkValidity()) {
        formFeedback.classList.remove('is-hidden');
        formFeedback.classList.add('is-error');
        formFeedback.textContent = 'Please fix the highlighted fields before sending your inquiry.';

        if (firstInvalidId === 'preferredDate' && dateTrigger) {
          dateTrigger.focus();
        } else if (firstInvalidId === 'preferredTime' && timeTrigger) {
          timeTrigger.focus();
        } else if (firstInvalidId) {
          const badEl = document.getElementById(firstInvalidId);
          if (badEl) badEl.focus();
        }
        return;
      }

      const rawData = new FormData(contactForm);
      const senderName = String(rawData.get('fullName') || '').trim();
      const senderEmail = String(rawData.get('email') || '').trim();
      const senderPhone = String(rawData.get('phone') || '').trim();
      const meetingDate = String(rawData.get('preferredDate') || '').trim();
      const meetingTime = String(rawData.get('preferredTime') || '').trim();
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
                preferredTime: meetingTime,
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
          if (window.location.protocol === 'file:') {
            throw new Error(
              'FormSubmit blocks requests from local file:// URLs. Please test on https://nourchenehamouda.github.io/PortfolioF/pages/contact.html or a local web server (e.g. VS Code Live Server or python -m http.server).'
            );
          }

          const payloadObj = {
            _subject: 'Portfolio Inquiry: ' + subject + ' — ' + senderName,
            _template: 'table',
            _captcha: 'false',
            _replyto: senderEmail,
            _url: window.location.href,
            'Full Name': senderName,
            Email: senderEmail,
            Phone: senderPhone,
            'Preferred Date': meetingDate,
            'Preferred Time': meetingTime,
            'Opportunity Type': subject,
            'Organization Website': orgUrl,
            'Preferred Reply Channel': replyChannel,
            Message: message,
            'Submission Date': submittedAt
          };

          const endpoint = contactForm.getAttribute('action') || '';
          const ajaxEndpoint = endpoint.includes('formsubmit.co/')
            ? endpoint.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/')
            : endpoint;

          const response = await fetch(ajaxEndpoint, {
            method: 'POST',
            referrerPolicy: 'no-referrer-when-downgrade',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify(payloadObj)
          });
          const data = await response.json().catch(function () {
            return {};
          });

          if (!response.ok || data.success === false || data.success === 'false') {
            const msg = String(data.message || '');
            // Fallback to standard POST navigation if a privacy extension stripped Referer on fetch()
            if (msg.toLowerCase().includes('web server')) {
              contactForm.submit();
              return;
            }
            throw new Error(msg || 'Unable to send message right now.');
          }
        }

        formFeedback.classList.remove('is-hidden', 'is-error');
        formFeedback.textContent =
          'Thank you, ' +
          senderName +
          '! Your inquiry regarding "' +
          subject +
          '" for ' +
          meetingDate +
          ' at ' +
          meetingTime +
          ' has been sent to Nourchene Hamouda.';

        isSubmittingReset = true;
        contactForm.reset();
        isSubmittingReset = false;
        formSubmittedOnce = false;
        touchedFields.clear();
        fieldConfigs.forEach(function (cfg) {
          validateField(cfg, false, false);
        });
        resetDatePickerUI();
        resetTimePickerUI();
      } catch (err) {
        formFeedback.classList.remove('is-hidden');
        formFeedback.classList.add('is-error');
        const rawMsg = err && err.message ? err.message : 'Please check your internet connection and try again.';
        formFeedback.textContent = rawMsg.startsWith('FormSubmit ') ? rawMsg : 'Transmission error: ' + rawMsg;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = defaultBtnHtml;
        }
      }
    });

    contactForm.addEventListener('reset', function () {
      if (!isSubmittingReset) {
        formSubmittedOnce = false;
        touchedFields.clear();
        formFeedback.classList.add('is-hidden');
        formFeedback.classList.remove('is-error');
        formFeedback.textContent = '';
        setTimeout(function () {
          fieldConfigs.forEach(function (cfg) {
            validateField(cfg, false, false);
          });
          resetDatePickerUI();
          resetTimePickerUI();
        }, 0);
      }
    });
  }
})();
