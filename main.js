/* =============================================
   SUPER SPECS — main.js
   ============================================= */

(function () {
  'use strict';

  /* ===== DARK MODE TOGGLE ===== */
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  let theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);

  function updateToggleIcon() {
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    themeToggle.innerHTML = theme === 'dark'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  updateToggleIcon();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', theme);
      updateToggleIcon();
    });
  }

  /* ===== MOBILE MENU ===== */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', function () {
      const isOpen = mobileNav.classList.contains('open');
      mobileNav.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
      mobileNav.setAttribute('aria-hidden', String(isOpen));

      // Toggle icon
      mobileMenuBtn.innerHTML = isOpen
        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    });

    // Close on nav link click
    mobileNav.querySelectorAll('.mobile-nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        mobileMenuBtn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
      });
    });
  }

  /* ===== HEADER SCROLL SHADOW ===== */
  const header = document.getElementById('header');
  window.addEventListener('scroll', function () {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }
  }, { passive: true });

  /* ===== SMOOTH NAV LINKS ===== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ===== REVIEWS CAROUSEL ===== */
  const track = document.getElementById('reviewsTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dotsContainer = document.getElementById('carouselDots');

  if (track) {
    const cards = Array.from(track.querySelectorAll('.review-card'));
    let currentIndex = 0;
    let cardsVisible = getCardsVisible();
    let totalSlides = Math.max(1, cards.length - cardsVisible + 1);
    let autoPlayInterval = null;

    function getCardsVisible() {
      if (window.innerWidth < 640) return 1;
      if (window.innerWidth < 1024) return 2;
      return 3;
    }

    function createDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      totalSlides = Math.max(1, cards.length - cardsVisible + 1);
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === currentIndex ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to review ' + (i + 1));
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-selected', String(i === currentIndex));
        dot.addEventListener('click', function () { goTo(i); });
        dotsContainer.appendChild(dot);
      }
    }

    function updateDots() {
      if (!dotsContainer) return;
      dotsContainer.querySelectorAll('.carousel-dot').forEach(function (dot, i) {
        dot.classList.toggle('active', i === currentIndex);
        dot.setAttribute('aria-selected', String(i === currentIndex));
      });
    }

    function getCardWidth() {
      if (!cards[0]) return 300;
      return cards[0].getBoundingClientRect().width;
    }

    function getGap() {
      const style = window.getComputedStyle(track);
      return parseInt(style.gap || style.columnGap || '20', 10);
    }

    function goTo(index) {
      cardsVisible = getCardsVisible();
      totalSlides = Math.max(1, cards.length - cardsVisible + 1);
      currentIndex = Math.max(0, Math.min(index, totalSlides - 1));
      const cardW = getCardWidth();
      const gap = getGap();
      const offset = currentIndex * (cardW + gap);
      track.style.transform = 'translateX(-' + offset + 'px)';
      updateDots();
    }

    function next() {
      cardsVisible = getCardsVisible();
      totalSlides = Math.max(1, cards.length - cardsVisible + 1);
      goTo(currentIndex >= totalSlides - 1 ? 0 : currentIndex + 1);
    }

    function prev() {
      cardsVisible = getCardsVisible();
      totalSlides = Math.max(1, cards.length - cardsVisible + 1);
      goTo(currentIndex <= 0 ? totalSlides - 1 : currentIndex - 1);
    }

    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    // Auto-play
    function startAutoPlay() {
      stopAutoPlay();
      autoPlayInterval = setInterval(next, 5000);
    }

    function stopAutoPlay() {
      if (autoPlayInterval) clearInterval(autoPlayInterval);
    }

    track.parentElement.addEventListener('mouseenter', stopAutoPlay);
    track.parentElement.addEventListener('mouseleave', startAutoPlay);
    track.parentElement.addEventListener('touchstart', stopAutoPlay, { passive: true });

    // Touch swipe
    let touchStartX = 0;
    let touchStartY = 0;
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    track.addEventListener('touchend', function (e) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
        if (dx < 0) next(); else prev();
      }
    }, { passive: true });

    // Keyboard support
    track.parentElement.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    });

    // Resize
    window.addEventListener('resize', function () {
      const newVisible = getCardsVisible();
      if (newVisible !== cardsVisible) {
        cardsVisible = newVisible;
        createDots();
        goTo(0);
      }
    });

    createDots();
    startAutoPlay();
  }

  /* ===== CONTACT FORM ===== */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('formSubmitBtn');

  function getField(id) { return document.getElementById(id); }
  function getError(id) { return document.getElementById(id + 'Error'); }

  function showError(fieldId, msg) {
    const field = getField(fieldId);
    const err = getError(fieldId);
    if (field) field.classList.add('error');
    if (err) { err.textContent = msg; err.classList.add('visible'); }
  }

  function clearError(fieldId) {
    const field = getField(fieldId);
    const err = getError(fieldId);
    if (field) field.classList.remove('error');
    if (err) { err.textContent = ''; err.classList.remove('visible'); }
  }

  function validatePhone(val) {
    return /[\d\s\-().+]{7,}/.test(val.trim());
  }

  function validateEmail(val) {
    return !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  }

  function validateForm() {
    let valid = true;

    const firstName = getField('firstName');
    const lastName = getField('lastName');
    const phone = getField('phone');
    const email = getField('email');
    const address = getField('propertyAddress');
    const service = getField('service');

    if (!firstName || !firstName.value.trim()) {
      showError('firstName', 'First name is required.');
      valid = false;
    } else clearError('firstName');

    if (!lastName || !lastName.value.trim()) {
      showError('lastName', 'Last name is required.');
      valid = false;
    } else clearError('lastName');

    if (!phone || !phone.value.trim()) {
      showError('phone', 'Phone number is required.');
      valid = false;
    } else if (!validatePhone(phone.value)) {
      showError('phone', 'Please enter a valid phone number.');
      valid = false;
    } else clearError('phone');

    if (!validateEmail(email && email.value)) {
      showError('email', 'Please enter a valid email address.');
      valid = false;
    } else clearError('email');

    if (!address || !address.value.trim()) {
      showError('propertyAddress', 'Property address is required.');
      valid = false;
    } else clearError('propertyAddress');

    if (!service || !service.value) {
      showError('service', 'Please select an inspection type.');
      valid = false;
    } else clearError('service');

    return valid;
  }

  // Real-time validation
  ['firstName', 'lastName', 'phone', 'email', 'propertyAddress', 'service'].forEach(function (id) {
    const el = getField(id);
    if (!el) return;
    el.addEventListener('blur', function () {
      // Revalidate the single field quietly
      const val = this.value;
      const errEl = getError(id);
      if (!val.trim() && this.required) {
        // leave for submit to catch
      } else if (id === 'phone' && val && !validatePhone(val)) {
        showError('phone', 'Please enter a valid phone number.');
      } else if (id === 'email' && val && !validateEmail(val)) {
        showError('email', 'Please enter a valid email address.');
      } else {
        clearError(id);
      }
    });

    el.addEventListener('input', function () {
      if (errEl && errEl.textContent) clearError(id);
    });
  });

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!validateForm()) {
        // Focus first error
        const firstError = contactForm.querySelector('.form-input.error');
        if (firstError) firstError.focus();
        return;
      }

      // Simulate submission (mailto fallback)
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2H3v16h5l4 4 4-4h5V2z"/></svg> Sending…';
      }

      const firstName = getField('firstName').value.trim();
      const lastName = getField('lastName').value.trim();
      const phone = getField('phone').value.trim();
      const emailVal = getField('email').value.trim();
      const address = getField('propertyAddress').value.trim();
      const service = getField('service');
      const serviceText = service ? service.options[service.selectedIndex].text : '';
      const message = getField('message').value.trim();

      const body = [
        'Name: ' + firstName + ' ' + lastName,
        'Phone: ' + phone,
        emailVal ? ('Email: ' + emailVal) : '',
        'Property Address: ' + address,
        'Inspection Type: ' + serviceText,
        message ? ('Notes: ' + message) : ''
      ].filter(Boolean).join('%0A');

      const subject = encodeURIComponent('Inspection Request — ' + firstName + ' ' + lastName);
      const mailtoUrl = 'mailto:superspecs.maryland@gmail.com?subject=' + subject + '&body=' + body;

      // Open mailto
      const link = document.createElement('a');
      link.href = mailtoUrl;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Show success state
      setTimeout(function () {
        contactForm.style.display = 'none';
        if (formSuccess) {
          formSuccess.removeAttribute('hidden');
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 600);
    });
  }

  /* ===== SCROLL REVEAL ===== */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback: show everything
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ===== PHONE FORMATTING ===== */
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      let v = this.value.replace(/\D/g, '');
      if (v.length >= 10) {
        v = '(' + v.slice(0, 3) + ') ' + v.slice(3, 6) + '-' + v.slice(6, 10);
        this.value = v;
      }
    });
  }

})();

/* ===== VIDEO MODAL ===== */
(function () {
  const modal = document.getElementById('videoModal');
  const modalVideo = document.getElementById('modalVideo');
  const closeBtn = document.getElementById('videoModalClose');
  const backdrop = document.getElementById('videoModalBackdrop');

  if (!modal || !modalVideo) return;

  function openModal(videoSrc) {
    modalVideo.src = videoSrc;
    modal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    // Play after a small delay to allow modal animation
    setTimeout(function () {
      modalVideo.play().catch(function () {});
    }, 200);
    // Focus trap
    closeBtn && closeBtn.focus();
  }

  function closeModal() {
    modalVideo.pause();
    modalVideo.src = '';
    modal.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  // Wire up all play triggers
  document.querySelectorAll('.explainer-thumb').forEach(function (thumb) {
    function handleActivate(e) {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      if (e.type === 'keydown') e.preventDefault();
      const videoSrc = thumb.getAttribute('data-video');
      if (videoSrc) openModal(videoSrc);
    }
    thumb.addEventListener('click', handleActivate);
    thumb.addEventListener('keydown', handleActivate);
  });

  closeBtn && closeBtn.addEventListener('click', closeModal);
  backdrop && backdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hasAttribute('hidden')) closeModal();
  });
})();

/* ===== LOCATION AREA TAG HOVER ===== */
(function () {
  // Animate area tags in on scroll
  const tags = document.querySelectorAll('.area-tag');
  if (!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  tags.forEach(function (tag, i) {
    tag.style.opacity = '0';
    tag.style.transform = 'translateY(10px)';
    tag.style.transition = 'opacity 0.4s ease ' + (i * 0.05) + 's, transform 0.4s ease ' + (i * 0.05) + 's';
    obs.observe(tag);
  });
})();
