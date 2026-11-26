(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  root.classList.add('js');

  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');

  const updateScroll = () => {
    const scrollTop = window.scrollY;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? Math.min(scrollTop / scrollable, 1) : 0;
    header?.classList.toggle('scrolled', scrollTop > 18);
    if (progress) progress.style.width = `${amount * 100}%`;
  };

  updateScroll();
  window.addEventListener('scroll', updateScroll, { passive: true });

  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  };

  menuToggle?.addEventListener('click', () => {
    setMenu(!body.classList.contains('menu-open'));
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  const page = body.dataset.page;
  document.querySelectorAll('.desktop-nav a, .mobile-menu nav a').forEach((link) => {
    const target = link.getAttribute('href');
    if ((page === 'home' && target === 'index.html') || (page === 'details' && target === 'details.html') || (page === 'collection' && target === 'collection.html') || (page === 'booking' && target === 'booking.html')) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  const revealElements = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px' });
    revealElements.forEach((element) => revealObserver.observe(element));
  }

  const counters = document.querySelectorAll('[data-count]');
  const animateCounter = (element) => {
    const target = Number(element.dataset.count);
    if (reducedMotion) {
      element.textContent = target.toLocaleString('en-US');
      return;
    }
    const start = performance.now();
    const duration = 1500;
    const frame = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      element.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (elapsed < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  if (finePointer && !reducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const bounds = element.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        element.style.setProperty('--ry', `${x * 7}deg`);
        element.style.setProperty('--rx', `${y * -5}deg`);
        element.style.setProperty('--px', `${x * 12}px`);
        element.style.setProperty('--py', `${y * 9}px`);
      });
      element.addEventListener('pointerleave', () => {
        element.style.setProperty('--ry', '0deg');
        element.style.setProperty('--rx', '0deg');
        element.style.setProperty('--px', '0px');
        element.style.setProperty('--py', '0px');
      });
    });

    const hero = document.querySelector('.hero');
    hero?.addEventListener('pointermove', (event) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      hero.style.setProperty('--mouse-x', x * 35);
      hero.style.setProperty('--mouse-y', y * 35);
    });
  }

  const tabs = document.querySelectorAll('[data-tab]');
  const panels = document.querySelectorAll('[data-panel]');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('active', active);
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        const active = panel.dataset.panel === target;
        panel.hidden = !active;
        panel.classList.toggle('active', active);
      });
    });
  });

  document.querySelectorAll('.accordion-item > button').forEach((button) => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      const panel = button.nextElementSibling;
      button.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });

  const soundButton = document.querySelector('[data-sound]');
  const soundToast = document.querySelector('.sound-toast');
  let toastTimer;
  soundButton?.addEventListener('click', () => {
    const playing = soundButton.classList.toggle('playing');
    soundButton.setAttribute('aria-pressed', String(playing));
    if (soundToast) {
      soundToast.textContent = playing
        ? 'V12 visualiser active — conceptual motion only, no audio file.'
        : 'V12 visualiser paused.';
      soundToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => soundToast.classList.remove('show'), 2800);
    }
  });

  const filterButtons = document.querySelectorAll('[data-filter]');
  const galleryCards = [...document.querySelectorAll('.gallery-card')];
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      galleryCards.forEach((card) => {
        const categories = card.dataset.category.split(' ');
        const visible = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  const lightbox = document.querySelector('#lightbox');
  const lightboxImage = document.querySelector('#lightbox-image');
  const lightboxTitle = document.querySelector('#lightbox-title');
  const lightboxDescription = document.querySelector('#lightbox-description');
  const lightboxIndex = document.querySelector('#lightbox-index');
  let visibleGalleryCards = galleryCards;
  let currentImageIndex = 0;
  let lightboxTrigger = null;

  const renderLightbox = () => {
    const card = visibleGalleryCards[currentImageIndex];
    if (!card) return;
    const image = card.querySelector('img');
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = card.dataset.title;
    lightboxDescription.textContent = card.dataset.description;
    lightboxIndex.textContent = `${String(currentImageIndex + 1).padStart(2, '0')} / ${String(visibleGalleryCards.length).padStart(2, '0')}`;
  };

  const openLightbox = (card, trigger) => {
    visibleGalleryCards = galleryCards.filter((item) => !item.classList.contains('is-hidden'));
    currentImageIndex = visibleGalleryCards.indexOf(card);
    lightboxTrigger = trigger;
    renderLightbox();
    lightbox.hidden = false;
    body.classList.add('modal-open');
    lightbox.querySelector('.lightbox-close')?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    body.classList.remove('modal-open');
    lightboxTrigger?.focus();
  };

  galleryCards.forEach((card) => {
    card.querySelector('.gallery-image')?.addEventListener('click', (event) => openLightbox(card, event.currentTarget));
  });

  document.querySelectorAll('[data-close-lightbox]').forEach((element) => {
    element.addEventListener('click', closeLightbox);
  });

  document.querySelector('#lightbox-prev')?.addEventListener('click', () => {
    currentImageIndex = (currentImageIndex - 1 + visibleGalleryCards.length) % visibleGalleryCards.length;
    renderLightbox();
  });

  document.querySelector('#lightbox-next')?.addEventListener('click', () => {
    currentImageIndex = (currentImageIndex + 1) % visibleGalleryCards.length;
    renderLightbox();
  });

  const bookingForm = document.querySelector('#experience-form');
  const modelSelect = document.querySelector('#model');
  const dateInput = document.querySelector('#preferred-date');
  const timeSelect = document.querySelector('#preferred-time');
  const summaryImage = document.querySelector('#summary-image');
  const summaryModel = document.querySelector('#summary-model');
  const summaryExperience = document.querySelector('#summary-experience');
  const summaryDate = document.querySelector('#summary-date');
  const summaryTime = document.querySelector('#summary-time');

  const modelData = {
    'zonda-760': { name: 'Zonda 760', image: 'assets/img/zonda-silver.jpg', alt: 'Silver Pagani Zonda 760' },
    'zonda-c12': { name: 'Zonda C12 S', image: 'assets/img/zonda-uno.jpg', alt: 'Blue Pagani Zonda C12 S' },
    'zonda-f': { name: 'Zonda F', image: 'assets/img/zonda-low.jpg', alt: 'Silver Pagani Zonda F' },
    'zonda-revolucion': { name: 'Zonda Revolucion', image: 'assets/img/zonda-revolucion.jpg', alt: 'Pagani Zonda Revolucion' },
    'surprise-me': { name: "Curator's Choice", image: 'assets/img/zonda-silver.jpg', alt: 'A curated Pagani Zonda selection' }
  };

  const formatDate = (value) => {
    if (!value) return 'Choose a date';
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
  };

  const updateBookingSummary = () => {
    const model = modelData[modelSelect?.value] || modelData['zonda-760'];
    const experience = bookingForm?.querySelector('input[name="experience"]:checked')?.value || 'Private viewing';
    if (summaryModel) summaryModel.textContent = model.name;
    if (summaryImage) {
      summaryImage.src = model.image;
      summaryImage.alt = model.alt;
    }
    if (summaryExperience) summaryExperience.textContent = experience;
    if (summaryDate) summaryDate.textContent = formatDate(dateInput?.value);
    if (summaryTime) summaryTime.textContent = timeSelect?.value || 'Select a time';
  };

  if (dateInput) {
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    dateInput.min = localDate;
  }

  const requestedModel = new URLSearchParams(window.location.search).get('model');
  if (modelSelect && modelData[requestedModel]) modelSelect.value = requestedModel;

  bookingForm?.addEventListener('change', updateBookingSummary);
  bookingForm?.addEventListener('input', (event) => {
    if (event.target === dateInput) updateBookingSummary();
  });
  updateBookingSummary();

  const successModal = document.querySelector('#success-modal');
  const successMessage = document.querySelector('#success-message');
  const successReference = document.querySelector('#success-reference');
  let successTrigger = null;

  const closeSuccess = () => {
    if (!successModal || successModal.hidden) return;
    successModal.hidden = true;
    body.classList.remove('modal-open');
    successTrigger?.focus();
  };

  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!bookingForm.checkValidity()) {
      bookingForm.reportValidity();
      return;
    }

    const data = Object.fromEntries(new FormData(bookingForm).entries());
    const reference = `ZD-${Date.now().toString(36).slice(-6).toUpperCase()}`;
    const request = { ...data, reference, createdAt: new Date().toISOString(), demo: true };

    try {
      localStorage.setItem('zonda-demo-request', JSON.stringify(request));
    } catch (error) {
      console.warn('Local storage is unavailable; the request remains in memory only.', error);
    }

    if (successMessage) {
      successMessage.textContent = `Thanks, ${data.name.split(' ')[0]}. Your ${data.model.replaceAll('-', ' ')} request for ${formatDate(data.date)} at ${data.time} has been saved as a demo. No real reservation was created.`;
    }
    if (successReference) successReference.textContent = reference;

    successTrigger = bookingForm.querySelector('[type="submit"]');
    successModal.hidden = false;
    body.classList.add('modal-open');
    successModal.querySelector('.success-close')?.focus();
  });

  document.querySelectorAll('[data-close-success]').forEach((element) => {
    element.addEventListener('click', closeSuccess);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMenu(false);
      closeLightbox();
      closeSuccess();
    }

    const activeModal = !lightbox?.hidden ? lightbox : (!successModal?.hidden ? successModal : null);
    if (!activeModal || event.key !== 'Tab') return;

    const focusable = [...activeModal.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((element) => !element.disabled && element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
