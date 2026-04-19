(() => {
  'use strict';

  // -----------------------------------------------------------
  // Footer year
  // -----------------------------------------------------------
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // -----------------------------------------------------------
  // Sticky header shadow on scroll
  // -----------------------------------------------------------
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // -----------------------------------------------------------
  // Mobile nav toggle
  // -----------------------------------------------------------
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primaryNav');
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      nav.classList.toggle('open', open);
      document.body.classList.toggle('nav-open', open);
    };
    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  // -----------------------------------------------------------
  // Portfolio filtering
  // -----------------------------------------------------------
  const filters = document.querySelectorAll('.filter');
  const gallery = document.getElementById('gallery');
  const emptyMsg = document.getElementById('galleryEmpty');

  if (filters.length && gallery) {
    const items = Array.from(gallery.querySelectorAll('.gallery-item'));

    const applyFilter = (value) => {
      let visible = 0;
      items.forEach(item => {
        const year = item.dataset.year || '';
        const cat = item.dataset.category || '';
        const match = value === 'all' || year === value || cat === value;
        item.classList.toggle('hidden', !match);
        if (match) visible++;
      });
      if (emptyMsg) emptyMsg.hidden = visible > 0;
    };

    filters.forEach(btn => {
      btn.addEventListener('click', () => {
        filters.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        applyFilter(btn.dataset.filter);
      });
    });
  }

  // -----------------------------------------------------------
  // Lightbox
  // -----------------------------------------------------------
  const lightbox = document.getElementById('lightbox');
  if (lightbox && gallery) {
    const lbImage = document.getElementById('lbImage');
    const lbCaption = document.getElementById('lbCaption');
    const btnClose = lightbox.querySelector('.lb-close');
    const btnPrev = lightbox.querySelector('.lb-prev');
    const btnNext = lightbox.querySelector('.lb-next');

    let currentIndex = 0;
    const getVisibleItems = () =>
      Array.from(gallery.querySelectorAll('.gallery-item:not(.hidden) img'));

    const showAt = (idx) => {
      const imgs = getVisibleItems();
      if (!imgs.length) return;
      currentIndex = (idx + imgs.length) % imgs.length;
      const img = imgs[currentIndex];
      // upgrade src to higher-res version by replacing width param
      const hi = img.src.replace(/w=\d+/, 'w=1600');
      lbImage.src = hi;
      lbImage.alt = img.alt || '';
      lbCaption.textContent = img.alt || '';
    };

    const open = (idx) => {
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      showAt(idx);
    };
    const close = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      lbImage.src = '';
    };

    gallery.addEventListener('click', (e) => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      const imgs = getVisibleItems();
      const img = item.querySelector('img');
      const idx = imgs.indexOf(img);
      if (idx >= 0) open(idx);
    });

    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', () => showAt(currentIndex - 1));
    btnNext.addEventListener('click', () => showAt(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') showAt(currentIndex + 1);
      if (e.key === 'ArrowLeft') showAt(currentIndex - 1);
    });
  }

  // -----------------------------------------------------------
  // Quote form — validation + success state
  // -----------------------------------------------------------
  const form = document.getElementById('quoteForm');
  if (form) {
    // Pre-select package via ?pacote= query
    const params = new URLSearchParams(window.location.search);
    const preselect = params.get('pacote');
    if (preselect) {
      const sel = form.querySelector('#package');
      if (sel && [...sel.options].some(o => o.value === preselect)) {
        sel.value = preselect;
      }
    }

    const setError = (name, msg) => {
      const field = form.querySelector(`[name="${name}"]`);
      if (!field) return;
      const wrap = field.closest('.field');
      const err = form.querySelector(`.error[data-for="${name}"]`);
      if (msg) {
        wrap && wrap.classList.add('invalid');
        if (err) err.textContent = msg;
      } else {
        wrap && wrap.classList.remove('invalid');
        if (err) err.textContent = '';
      }
    };

    const validators = {
      name: (v) => v.trim().length >= 2 ? '' : 'Informe o seu nome completo.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Informe um e-mail válido.',
      phone: (v) => v.replace(/\D/g, '').length >= 10 ? '' : 'Informe um telefone válido com DDD.',
      date: (v) => {
        if (!v) return 'Informe a data prevista do evento.';
        const today = new Date(); today.setHours(0,0,0,0);
        return new Date(v) >= today ? '' : 'A data precisa ser no futuro.';
      },
      location: (v) => v.trim().length >= 2 ? '' : 'Informe o local (cidade/estado).',
      package: (v) => v ? '' : 'Escolha um pacote de interesse.',
      consent: (v, el) => el.checked ? '' : 'É necessário aceitar para continuarmos.'
    };

    const validateField = (name) => {
      const field = form.querySelector(`[name="${name}"]`);
      if (!field) return true;
      const value = field.type === 'checkbox' ? field.checked : field.value;
      const msg = validators[name] ? validators[name](value, field) : '';
      setError(name, msg);
      return !msg;
    };

    Object.keys(validators).forEach(name => {
      const field = form.querySelector(`[name="${name}"]`);
      if (!field) return;
      field.addEventListener('blur', () => validateField(name));
      field.addEventListener('input', () => {
        if (form.querySelector(`[name="${name}"]`).closest('.field').classList.contains('invalid')) {
          validateField(name);
        }
      });
    });

    // Phone formatter — BR-ish
    const phoneField = form.querySelector('#phone');
    if (phoneField) {
      phoneField.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '').slice(0, 11);
        if (v.length > 6) {
          v = v.length === 11
            ? `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`
            : `(${v.slice(0,2)}) ${v.slice(2,6)}-${v.slice(6)}`;
        } else if (v.length > 2) {
          v = `(${v.slice(0,2)}) ${v.slice(2)}`;
        }
        e.target.value = v;
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const results = Object.keys(validators).map(validateField);
      if (results.some(r => !r)) {
        const firstInvalid = form.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
        firstInvalid && firstInvalid.focus();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';

      // In production, replace with fetch() to your backend or Formspree/Netlify forms.
      // Example:
      //   fetch('https://formspree.io/f/YOUR_ID', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      //     .then(r => r.ok ? showSuccess() : showError())
      setTimeout(() => {
        form.hidden = true;
        const success = document.getElementById('formSuccess');
        if (success) {
          success.hidden = false;
          success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 600);
    });
  }
})();
