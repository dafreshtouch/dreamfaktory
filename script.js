/* MEYER&SON — interactions + i18n */

// ============== I18N ==============
const I18N = {
  current: localStorage.getItem('mas-lang') || 'fr',

  init() {
    // Snapshot original FR content into data-fr (only once, on first load)
    document.querySelectorAll('[data-en]').forEach(el => {
      if (!el.hasAttribute('data-fr')) {
        el.setAttribute('data-fr', el.innerHTML);
      }
    });
    // Snapshot FR placeholders
    document.querySelectorAll('[data-placeholder-en]').forEach(el => {
      if (!el.hasAttribute('data-placeholder-fr')) {
        el.setAttribute('data-placeholder-fr', el.getAttribute('placeholder') || '');
      }
    });
    // Title special-case
    const titleEl = document.querySelector('title[data-en]');
    if (titleEl && !titleEl.hasAttribute('data-fr')) {
      titleEl.setAttribute('data-fr', titleEl.textContent);
    }

    this.apply(this.current);
    this.bindToggle();
  },

  apply(lang) {
    this.current = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-en]').forEach(el => {
      const val = el.getAttribute('data-' + lang);
      if (val !== null) {
        if (el.tagName === 'TITLE') {
          el.textContent = val;
        } else {
          el.innerHTML = val;
        }
      }
    });
    document.querySelectorAll('[data-placeholder-en]').forEach(el => {
      const val = el.getAttribute('data-placeholder-' + lang);
      if (val !== null) el.setAttribute('placeholder', val);
    });

    // Toggle visuals
    const toggle = document.getElementById('langToggle');
    if (toggle) {
      toggle.classList.toggle('en', lang === 'en');
      toggle.querySelectorAll('.lang-opt').forEach(o => {
        o.classList.toggle('active', o.dataset.lang === lang);
      });
    }

    localStorage.setItem('mas-lang', lang);
  },

  bindToggle() {
    const toggle = document.getElementById('langToggle');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      this.apply(this.current === 'fr' ? 'en' : 'fr');
    });
    toggle.querySelectorAll('.lang-opt').forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        this.apply(opt.dataset.lang);
      });
    });
  }
};
I18N.init();

// ============== Nav scroll background ==============
const navInner = document.querySelector('.nav-inner');
window.addEventListener('scroll', () => {
  if (!navInner) return;
  if (window.scrollY > 30) {
    navInner.style.background = 'rgba(246,245,241,0.92)';
    navInner.style.boxShadow = '0 8px 24px -10px rgba(17,17,17,.1)';
  } else {
    navInner.style.background = 'rgba(246,245,241,0.72)';
    navInner.style.boxShadow = 'none';
  }
});

// ============== Pill selector + hidden input sync ==============
document.querySelectorAll('.select-pills').forEach(group => {
  group.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      group.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const target = document.getElementById('projectType');
      if (target) target.value = pill.textContent.trim();
    });
  });
});

// ============== Contact form (Formspree) ==============
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const successEl = contactForm.querySelector('.form-success');
    const errorEl = contactForm.querySelector('.form-error');
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const labelEl = submitBtn.querySelector('.btn-cta-label');
    const originalLabel = labelEl.textContent;

    successEl?.classList.remove('show');
    errorEl?.classList.remove('show');

    // Block if Formspree ID hasn't been set
    if (contactForm.action.includes('YOUR_FORM_ID')) {
      console.warn('[contact] Formspree form ID not configured. See README.');
      errorEl.textContent = I18N.current === 'en'
        ? '⚠ Contact form not yet connected. Email david@meyerandson.com directly.'
        : '⚠ Formulaire non encore connecté. Écrivez à david@meyerandson.com.';
      errorEl.classList.add('show');
      return;
    }

    labelEl.textContent = I18N.current === 'en' ? 'Sending…' : 'Envoi…';
    submitBtn.disabled = true;

    try {
      const data = new FormData(contactForm);
      const res = await fetch(contactForm.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        successEl?.classList.add('show');
        contactForm.reset();
        // Reset pill selection to first option
        const firstPill = contactForm.querySelector('.pill');
        contactForm.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        firstPill?.classList.add('active');
        const projectInput = document.getElementById('projectType');
        if (projectInput && firstPill) projectInput.value = firstPill.textContent.trim();
      } else {
        errorEl?.classList.add('show');
      }
    } catch (err) {
      console.error('[contact] submission failed', err);
      errorEl?.classList.add('show');
    } finally {
      labelEl.textContent = originalLabel;
      submitBtn.disabled = false;
    }
  });
}

// ============== Reveal on scroll ==============
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.bento-card, .section-head, .showcase-head, .contact-head, .show-text, .show-visual, .info-card, .contact-form').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1)';
  io.observe(el);
});

// ============== Mouse parallax ==============
window.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth - 0.5);
  const y = (e.clientY / window.innerHeight - 0.5);
  document.querySelectorAll('.shape-blob').forEach((blob, i) => {
    const factor = (i + 1) * 12;
    blob.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
  });
  const visualBlob = document.querySelector('.visual-blob');
  if (visualBlob) visualBlob.style.translate = `${x * 14}px ${y * 14}px`;
});

// ============== Lightbox (work projects) ==============
const Lightbox = {
  el: document.getElementById('lightbox'),
  imgEl: document.getElementById('lbImage'),
  catEl: document.getElementById('lbCat'),
  yearEl: document.getElementById('lbYear'),
  titleEl: document.getElementById('lbTitle'),
  clientEl: document.getElementById('lbClient'),
  descEl: document.getElementById('lbDesc'),
  delivEl: document.getElementById('lbDeliv'),

  open(card) {
    if (!this.el || !card) return;
    const lang = I18N.current === 'en' ? 'en' : 'fr';
    const getAttr = (base) => {
      if (lang === 'en') {
        return card.getAttribute(`data-lb-${base}-en`) || card.getAttribute(`data-lb-${base}`) || '';
      }
      return card.getAttribute(`data-lb-${base}`) || '';
    };

    // Image: use data-lb-img if present, otherwise read background-image from card
    const customImg = card.getAttribute('data-lb-img');
    let imgUrl = customImg;
    if (!imgUrl) {
      const cardImg = card.querySelector('.work-img');
      if (cardImg) {
        const bg = cardImg.style.backgroundImage;
        const match = bg.match(/url\(['"]?([^'")]+)['"]?\)/);
        if (match) imgUrl = match[1];
      }
    }
    this.imgEl.style.backgroundImage = imgUrl ? `url('${imgUrl}')` : '';

    // Read displayed data from the card itself (already i18n-applied)
    const tagEl = card.querySelector('.work-tag');
    const yearEl = card.querySelector('.work-year');
    const titleEl = card.querySelector('.work-info h3');

    this.catEl.textContent = tagEl ? tagEl.textContent : '';
    this.yearEl.textContent = yearEl ? yearEl.textContent : '';
    this.titleEl.innerHTML = titleEl ? titleEl.innerHTML : '';

    // Client (no lang fallback needed — single field, or set en variant)
    this.clientEl.textContent = card.getAttribute(`data-lb-client-${lang}`) || card.getAttribute('data-lb-client') || '';

    // Description
    this.descEl.textContent = getAttr('desc');

    // Deliverables (pipe-separated)
    const delivRaw = getAttr('deliv');
    this.delivEl.innerHTML = '';
    delivRaw.split('|').map(s => s.trim()).filter(Boolean).forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      this.delivEl.appendChild(li);
    });

    // Open
    this.el.classList.add('open');
    this.el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-locked');
  },

  close() {
    if (!this.el) return;
    this.el.classList.remove('open');
    this.el.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-locked');
  },

  init() {
    if (!this.el) return;
    // Card clicks
    document.querySelectorAll('.work-card').forEach(card => {
      card.addEventListener('click', (e) => {
        // Avoid intercepting nested links (the "view project" anchor still opens lightbox)
        e.preventDefault();
        this.open(card);
      });
    });
    // Close button
    document.getElementById('lbClose')?.addEventListener('click', () => this.close());
    // Backdrop click
    this.el.querySelector('.lb-backdrop')?.addEventListener('click', () => this.close());
    // ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.el.classList.contains('open')) this.close();
    });
  }
};
Lightbox.init();

// Re-apply i18n on the lightbox labels when language changes
const origApply = I18N.apply.bind(I18N);
I18N.apply = function(lang) {
  origApply(lang);
  // If lightbox is open, re-populate to update lang-specific content
  const lb = document.getElementById('lightbox');
  if (lb && lb.classList.contains('open')) {
    // Don't have a reference to active card — close to avoid stale lang content
    Lightbox.close();
  }
};

// ============== Tilt on visual card ==============
const visualCard = document.querySelector('.visual-card');
if (visualCard) {
  const parent = visualCard.parentElement;
  parent.addEventListener('mousemove', (e) => {
    const r = parent.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    visualCard.style.transform = `rotate(${-3 + x * 4}deg) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
  });
  parent.addEventListener('mouseleave', () => {
    visualCard.style.transform = 'rotate(-3deg)';
  });
}
