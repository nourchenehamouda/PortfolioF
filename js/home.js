/**
 * Home Page Interactive Script (index.html)
 * Handles loader, hero animations, paper-tear parallax, highlight progress,
 * 3D journey book flip, Leaflet map markers, coffee animation, and scroll progress bar.
 */
(function () {
  'use strict';

  // Always start at top of page on reload
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  // Loading Screen
  window.addEventListener('load', function () {
    const loader = document.querySelector('.loader-overlay');
    if (!loader) return;
    setTimeout(function () {
      loader.classList.add('hidden');
    }, 900);
  });

  // Hero Photo Tilt on Scroll & Hover
  let photoTilted = false;
  const heroPhoto = document.getElementById('hero-photo');

  if (heroPhoto) {
    window.addEventListener('scroll', function () {
      if (!photoTilted && window.scrollY > 5) {
        heroPhoto.classList.add('tilted');
        photoTilted = true;
      }
    });

    heroPhoto.addEventListener('mouseenter', function () {
      heroPhoto.classList.remove('tilted');
    });

    heroPhoto.addEventListener('mouseleave', function () {
      if (photoTilted) {
        heroPhoto.classList.add('tilted');
      }
    });
  }

  // Falling SVG - Only terminal (top-right)
  let terminalFallen = false;
  const decoTerminal = document.querySelector('.deco-terminal');
  const heroContent = document.querySelector('.hero-content');

  function calculateFallDistance() {
    if (!decoTerminal || !heroContent) return;
    const heroContentRect = heroContent.getBoundingClientRect();
    const heroContentBottom = heroContentRect.bottom;
    const terminalRect = decoTerminal.getBoundingClientRect();
    const terminalFall = Math.max(0, heroContentBottom - terminalRect.bottom - 50);
    decoTerminal.style.setProperty('--fall-distance', terminalFall + 'px');
  }

  calculateFallDistance();
  window.addEventListener('resize', calculateFallDistance);

  window.addEventListener('scroll', function () {
    if (decoTerminal && !terminalFallen && window.scrollY > 5) {
      decoTerminal.classList.add('falling');
      terminalFallen = true;
    }
  });

  // Paper Tear Gap Parallax Effect
  const pageGap = document.querySelector('.page-gap');
  const paperTearBottom = document.querySelector('.paper-tear-bottom');
  const paperTearBottomBgGray = document.querySelector('.paper-tear-bottom svg path[fill="#d0d0d0"]');
  const tearTapeSticker = document.querySelector('.tear-tape-sticker');
  const minGapHeight = -30;

  function updateTapePosition() {
    if (paperTearBottom && tearTapeSticker) {
      const rect = paperTearBottom.getBoundingClientRect();
      tearTapeSticker.style.setProperty('--tape-position', rect.top + 'px');
    }
  }

  function updateGapParallax() {
    if (!pageGap || !paperTearBottom) return;
    if (window.innerWidth <= 768) return;

    const scrollY = window.scrollY;
    const initialGapHeight = 300;
    const scrollStart = 100;
    const scrollRange = 200;
    const stickerDelay = 30;
    const stickerStart = scrollStart + scrollRange + stickerDelay;
    const stickerRange = 60;

    updateTapePosition();

    if (scrollY <= scrollStart) {
      pageGap.style.setProperty('height', initialGapHeight + 'px', 'important');
      paperTearBottom.style.setProperty('margin-top', '0px', 'important');
      if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '1';
      if (tearTapeSticker) {
        tearTapeSticker.style.transform = 'rotate(-8deg) translateY(-40px) translateZ(30px) rotateX(35deg)';
        tearTapeSticker.style.opacity = '0';
      }
    } else if (scrollY >= scrollStart && scrollY <= scrollStart + scrollRange) {
      const progress = (scrollY - scrollStart) / scrollRange;
      const currentHeight = initialGapHeight - (initialGapHeight - minGapHeight) * progress;

      if (currentHeight >= 0) {
        pageGap.style.setProperty('height', currentHeight + 'px', 'important');
        paperTearBottom.style.setProperty('margin-top', '0px', 'important');
        if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '1';
        if (tearTapeSticker) {
          tearTapeSticker.style.transform = 'rotate(-8deg) translateY(-100px) translateZ(50px) rotateX(45deg)';
          tearTapeSticker.style.opacity = '0';
        }
      } else {
        pageGap.style.setProperty('height', '0px', 'important');
        paperTearBottom.style.setProperty('margin-top', currentHeight + 'px', 'important');
        const negativePart = Math.abs(minGapHeight);
        const negativeProgress = Math.abs(currentHeight) / negativePart;
        const opacity = 1 - negativeProgress;

        if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = String(opacity);
        if (tearTapeSticker) {
          tearTapeSticker.style.transform = 'rotate(-8deg) translateY(-100px) translateZ(50px) rotateX(45deg)';
          tearTapeSticker.style.opacity = '0';
        }
      }
    } else if (scrollY > stickerStart && scrollY < stickerStart + stickerRange) {
      pageGap.style.setProperty('height', '0px', 'important');
      paperTearBottom.style.setProperty('margin-top', minGapHeight + 'px', 'important');
      if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '0';

      if (tearTapeSticker) {
        const stickerProgress = (scrollY - stickerStart) / stickerRange;
        const translateY = -40 + 40 * stickerProgress;
        const translateZ = 30 - 30 * stickerProgress;
        const rotateX = 35 - 35 * stickerProgress;
        const opacityVal = Math.min(1, Math.max(0, (stickerProgress - 0.35) * 1.54));

        tearTapeSticker.style.transform =
          'rotate(-8deg) translateY(' + translateY + 'px) translateZ(' + translateZ + 'px) rotateX(' + rotateX + 'deg)';
        tearTapeSticker.style.opacity = String(opacityVal);
      }
    } else if (scrollY >= stickerStart + stickerRange) {
      pageGap.style.setProperty('height', '0px', 'important');
      paperTearBottom.style.setProperty('margin-top', minGapHeight + 'px', 'important');
      if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '0';
      if (tearTapeSticker) {
        tearTapeSticker.style.transform = 'rotate(-8deg) translateY(0px) translateZ(0px) rotateX(0deg)';
        tearTapeSticker.style.opacity = '1';
      }
    } else {
      pageGap.style.setProperty('height', '0px', 'important');
      paperTearBottom.style.setProperty('margin-top', minGapHeight + 'px', 'important');
      if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '0';
      if (tearTapeSticker) {
        tearTapeSticker.style.transform = 'rotate(-8deg) translateY(-40px) translateZ(30px) rotateX(35deg)';
        tearTapeSticker.style.opacity = '0';
      }
    }
  }

  window.addEventListener('scroll', updateGapParallax);
  window.addEventListener('resize', updateGapParallax);
  requestAnimationFrame(updateGapParallax);

  // Highlight Parallax Effect
  const highlights = document.querySelectorAll('.highlight');
  const highlightData = new Map();

  highlights.forEach(function (highlight, index) {
    const direction = index % 2 === 0 ? 'left' : 'right';
    highlight.setAttribute('data-direction', direction);
    highlightData.set(highlight, {
      hasStarted: false,
      startScroll: 0,
      duration: 100,
      direction: direction
    });
  });

  function updateHighlights() {
    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight;

    highlights.forEach(function (highlight) {
      const rect = highlight.getBoundingClientRect();
      const elementTop = rect.top + scrollY;
      const data = highlightData.get(highlight);
      const triggerPoint = scrollY + windowHeight * 0.8;

      if (!data.hasStarted && triggerPoint >= elementTop) {
        data.hasStarted = true;
        data.startScroll = scrollY;
      }

      if (data.hasStarted) {
        const progress = Math.min(1, Math.max(0, (scrollY - data.startScroll) / data.duration));
        highlight.style.setProperty('--highlight-progress', progress * 100 + '%');
      }

      if (data.hasStarted && scrollY < data.startScroll - 50) {
        data.hasStarted = false;
        highlight.style.setProperty('--highlight-progress', '0%');
      }
    });
  }

  window.addEventListener('scroll', updateHighlights);
  requestAnimationFrame(updateHighlights);

  // Language Stars Parallax Effect
  const languageItems = document.querySelectorAll('.language-item');
  const languageStarsData = new Map();

  languageItems.forEach(function (item) {
    const stars = item.querySelectorAll('.language-stars .star');
    languageStarsData.set(item, {
      hasStarted: false,
      startScroll: 0,
      stars: stars,
      starDelay: 50
    });
  });

  function updateLanguageStars() {
    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight;

    languageItems.forEach(function (item) {
      const rect = item.getBoundingClientRect();
      const elementTop = rect.top + scrollY;
      const data = languageStarsData.get(item);
      const triggerPoint = scrollY + windowHeight * 0.8;

      if (!data.hasStarted && triggerPoint >= elementTop) {
        data.hasStarted = true;
        data.startScroll = scrollY;
      }

      if (data.hasStarted) {
        const scrollProgress = scrollY - data.startScroll;
        data.stars.forEach(function (star, index) {
          if (scrollProgress >= index * data.starDelay) {
            star.classList.add('visible');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateLanguageStars);
  requestAnimationFrame(updateLanguageStars);

  // Journey Timeline Book Page Effect
  const journeyTimeline = document.querySelector('.journey-timeline');
  const journeyTimelineBack = document.querySelector('.journey-timeline-back');
  const journeyTimelineData = {
    hasStarted: false,
    startScroll: 0,
    pageRange: 200
  };

  function updateJourneyTimeline() {
    if (!journeyTimeline || !journeyTimelineBack) return;
    if (window.innerWidth < 769) return;

    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight;
    const rect = journeyTimeline.getBoundingClientRect();
    const elementTop = rect.top + scrollY;
    const triggerPoint = scrollY + windowHeight * 0.5;

    if (!journeyTimelineData.hasStarted && triggerPoint >= elementTop) {
      journeyTimelineData.hasStarted = true;
      journeyTimelineData.startScroll = scrollY;
    }

    if (journeyTimelineData.hasStarted) {
      const progress = Math.min(1, Math.max(0, (scrollY - journeyTimelineData.startScroll) / journeyTimelineData.pageRange));
      const rotateY = 180 - 180 * progress;

      journeyTimeline.style.transform = 'rotateY(' + rotateY + 'deg)';
      journeyTimelineBack.style.transform = 'rotateY(' + rotateY + 'deg)';

      if (rotateY > 95) {
        journeyTimeline.style.zIndex = '1';
        journeyTimelineBack.style.zIndex = '100';
      } else {
        journeyTimeline.style.zIndex = '100';
        journeyTimelineBack.style.zIndex = '1';
      }

      journeyTimeline.style.overflowY = progress >= 1 ? 'auto' : 'hidden';
    } else {
      journeyTimeline.style.transform = 'rotateY(180deg)';
      journeyTimelineBack.style.transform = 'rotateY(180deg)';
      journeyTimeline.style.zIndex = '1';
      journeyTimelineBack.style.zIndex = '100';
      journeyTimeline.style.overflowY = 'hidden';
    }
  }

  window.addEventListener('scroll', updateJourneyTimeline);
  requestAnimationFrame(updateJourneyTimeline);

  // Matrix Typing Effect for Hero Greeting
  const greetingElement = document.getElementById('hero-greeting');
  if (greetingElement) {
    const finalText = 'Hi there! 👋';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

    setTimeout(function () {
      let iterations = 0;
      const interval = setInterval(function () {
        greetingElement.textContent = finalText
          .split('')
          .map(function (char, index) {
            if (index < iterations) return finalText[index];
            if (char === ' ' || char === '👋') return char;
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('');

        if (iterations >= finalText.length) {
          clearInterval(interval);
        }
        iterations += 1 / 3;
      }, 50);
    }, 500);
  }

  // Journey Map with Leaflet
  const mapContainer = document.getElementById('journey-map');
  if (mapContainer && typeof L !== 'undefined') {
    const initialView = { center: [36.79, 10.185], zoom: 11 };

    const map = L.map('journey-map', {
      center: initialView.center,
      zoom: initialView.zoom,
      scrollWheelZoom: false,
      zoomControl: true
    });

    L.tileLayer('https://watercolormaps.collection.cooperhewitt.org/tile/watercolor/{z}/{x}/{y}.jpg', {
      attribution: '© Stamen Design, © OpenStreetMap contributors',
      maxZoom: 16
    }).addTo(map);

    L.Control.Home = L.Control.extend({
      onAdd: function () {
        const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control leaflet-control-home');
        const link = L.DomUtil.create('a', '', container);
        link.href = '#';
        link.title = 'Reset map view';
        link.innerHTML = '<i class="fas fa-home"></i>';

        L.DomEvent.on(link, 'click', function (e) {
          e.preventDefault();
          map.setView(initialView.center, initialView.zoom);
        });

        return container;
      }
    });

    new L.Control.Home({ position: 'topright' }).addTo(map);

    const locations = [
      {
        id: 'telcotec',
        coords: [36.833, 10.235],
        label: 'Telcotec — PFE',
        isCurrent: true,
        company: 'Telcotec Tunisie',
        role: 'PFE Intern — TelcoTrack',
        city: 'Tunis',
        period: 'Final-Year Project · Feb – May 2026',
        address: ''
      },
      {
        id: 'cni',
        coords: [36.813, 10.1655],
        label: 'CNI — El Omrane',
        isCurrent: false,
        company: "Centre National de l'Informatique (CNI)",
        role: 'Web Development Intern',
        city: 'El Omrane, Tunis',
        period: 'Stage de perfectionnement',
        address: '17 Rue Belhassen Ben Chaabane, El Omrane'
      },
      {
        id: 'siphat',
        coords: [36.758, 10.244],
        label: 'SIPHAT — Ben Arous',
        isCurrent: false,
        company: 'SIPHAT',
        role: 'Web Development Intern',
        city: 'Fondouk Choucha, Ben Arous',
        period: 'Stage — Développement Web',
        address: 'Zone Industrielle, Ben Arous'
      },
      {
        id: 'kasbah',
        coords: [36.7981, 10.1669],
        label: 'Kasbah — Tunis',
        isCurrent: false,
        company: 'Municipalité de la Kasbah',
        role: 'IT & Networks Intern',
        city: 'Place de la Kasbah, Tunis',
        period: "Stage d'initiation — Informatique & Réseaux",
        address: 'Place de la Kasbah, Tunis'
      }
    ];

    const markers = {};

    locations.forEach(function (location) {
      const markerIcon = L.divIcon({
        className: location.isCurrent ? 'neo-marker neo-marker-current' : 'neo-marker',
        html:
          '<div class="neo-marker-label ' +
          (location.isCurrent ? 'neo-marker-label-current' : '') +
          '">' +
          location.label +
          '</div>' +
          '<div class="neo-marker-pin ' +
          (location.isCurrent ? 'neo-marker-pin-current' : '') +
          '"></div>',
        iconSize: location.isCurrent ? [35, 35] : [30, 30],
        iconAnchor: location.isCurrent ? [17.5, 50] : [15, 45],
        popupAnchor: [0, location.isCurrent ? -50 : -45]
      });

      const popupContent =
        '<div class="map-popup">' +
        '<div class="map-popup-country">' +
        location.label +
        '</div>' +
        '<div class="map-popup-company">' +
        '<strong>' +
        location.company +
        '</strong>' +
        '<span>' +
        location.role +
        '</span>' +
        '<small>' +
        location.city +
        '</small>' +
        '<small>' +
        location.period +
        '</small>' +
        (location.address ? '<small class="map-popup-address">' + location.address + '</small>' : '') +
        '</div>' +
        '</div>';

      const marker = L.marker(location.coords, { icon: markerIcon }).addTo(map);
      marker.bindPopup(popupContent);
      markers[location.id] = marker;
    });

    document.querySelectorAll('.timeline-item-flat').forEach(function (item) {
      item.addEventListener('click', function () {
        const locationId = item.getAttribute('data-location');
        const marker = markers[locationId];
        if (marker) {
          map.setView(marker.getLatLng(), 13, { animate: true, duration: 1 });
          setTimeout(function () {
            marker.openPopup();
          }, 500);
        }
      });
    });
  }

  // Coffee Drop Animation on Photo
  const coffeeBtn = document.getElementById('coffee-btn');
  let coffeeBusy = false;

  if (coffeeBtn && heroPhoto) {
    coffeeBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (coffeeBusy) return;
      coffeeBusy = true;

      const photoRect = heroPhoto.getBoundingClientRect();
      const btnRect = coffeeBtn.getBoundingClientRect();
      const size = Math.round(Math.min(170, Math.max(110, window.innerWidth * 0.28)));

      const startX = btnRect.left + btnRect.width / 2;
      const startY = btnRect.top + btnRect.height / 2;
      const endX = photoRect.left + photoRect.width / 2;
      const endY = photoRect.top + photoRect.height * 0.38;
      const dx = endX - startX;
      const dy = endY - startY;

      const drop = document.createElement('div');
      drop.className = 'coffee-drop';
      drop.textContent = '☕';
      drop.style.cssText =
        'left:' +
        startX +
        'px; top:' +
        startY +
        'px; font-size:' +
        size +
        'px; margin:' +
        -size / 2 +
        'px 0 0 ' +
        -size / 2 +
        'px;';
      document.body.appendChild(drop);

      drop
        .animate(
          [
            { transform: 'translate(0,0) scale(0.3) rotate(0deg)', opacity: 0 },
            { transform: 'translate(' + dx * 0.1 + 'px, -60px) scale(1) rotate(-8deg)', opacity: 1, offset: 0.2 },
            { transform: 'translate(' + dx * 0.6 + 'px, ' + (dy * 0.5 - 80) + 'px) scale(1.1) rotate(10deg)', opacity: 1, offset: 0.55 },
            { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(1.15) rotate(-30deg)', opacity: 1, offset: 0.8 },
            { transform: 'translate(' + dx + 'px, ' + (dy + 20) + 'px) scale(1.2) rotate(-35deg)', opacity: 0 }
          ],
          { duration: 1700, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', fill: 'forwards' }
        )
        .onfinish = function () {
          drop.remove();

          [0, 150, 300].forEach(function (delay, i) {
            const s = document.createElement('div');
            s.className = 'coffee-splash';
            const d = 140 + i * 30;
            s.style.cssText = 'left:' + (endX - d / 2) + 'px; top:' + (endY - d / 2) + 'px; width:' + d + 'px; height:' + d + 'px;';
            document.body.appendChild(s);
            s.animate(
              [
                { transform: 'scale(0)', opacity: 1 },
                { transform: 'scale(3.2)', opacity: 0 }
              ],
              { duration: 900, delay: delay, easing: 'ease-out', fill: 'both' }
            ).onfinish = function () {
              s.remove();
            };
          });

          heroPhoto.animate(
            [
              { transform: 'translate(0,0)' },
              { transform: 'translate(-6px,2px)' },
              { transform: 'translate(6px,-2px)' },
              { transform: 'translate(-4px,0)' },
              { transform: 'translate(0,0)' }
            ],
            { duration: 450 }
          );

          const thanks = document.createElement('div');
          thanks.className = 'coffee-thanks';
          thanks.textContent = 'Thank you! ☕💖';
          document.body.appendChild(thanks);
          const tw = thanks.offsetWidth;
          thanks.style.left = Math.max(8, Math.min(window.innerWidth - tw - 8, endX - tw / 2)) + 'px';
          thanks.style.top = photoRect.bottom - 30 + 'px';
          thanks.animate(
            [
              { transform: 'translateY(20px) scale(0.6)', opacity: 0 },
              { transform: 'translateY(0) scale(1)', opacity: 1, offset: 0.25 },
              { transform: 'translateY(-10px) scale(1)', opacity: 1, offset: 0.8 },
              { transform: 'translateY(-30px) scale(1)', opacity: 0 }
            ],
            { duration: 1600, easing: 'ease-out', fill: 'both' }
          ).onfinish = function () {
            thanks.remove();
            coffeeBusy = false;
          };
        };
    });
  }

  // Progress Bar Functionality
  const progressBarFill = document.querySelector('.progress-bar-fill');
  const checkpoints = document.querySelectorAll('.checkpoint');

  function updateProgressBar() {
    if (!progressBarFill) return;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight - windowHeight;
    const scrolled = window.scrollY;
    const progress = documentHeight > 0 ? (scrolled / documentHeight) * 100 : 0;

    progressBarFill.style.width = progress + '%';

    const sections = ['hero', 'about', 'experience', 'skills', 'contact'];
    let activeIndex = 0;

    sections.forEach(function (sectionId, index) {
      const section = document.getElementById(sectionId);
      if (section) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= windowHeight / 2 && rect.bottom >= windowHeight / 2) {
          activeIndex = index;
        }
      }
    });

    checkpoints.forEach(function (checkpoint, index) {
      if (index <= activeIndex) {
        checkpoint.classList.add('active');
      } else {
        checkpoint.classList.remove('active');
      }
    });
  }

  checkpoints.forEach(function (checkpoint) {
    checkpoint.addEventListener('click', function () {
      const sectionId = checkpoint.getAttribute('data-section');
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  window.addEventListener('scroll', updateProgressBar);
  window.addEventListener('resize', updateProgressBar);
  updateProgressBar();
})();
