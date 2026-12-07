/**
 * Shared interactive storefront behavior for Moon Dreams By JD concept designs.
 * Powers navigation drawers, hero/testimonial carousels, catalog filtering,
 * search modal, shopping bag drawer, live deal countdown, and contact forms.
 */
(() => {
  'use strict';

  const CATALOG = [
    {
      id: 'md-emerald-blouse',
      name: 'Stylish Silhouette Silk Blouse',
      category: 'women',
      categoryLabel: "Women's Style",
      price: 145,
      compareAt: 200,
      badge: 'Best Seller',
      sizes: ['XS', 'S', 'M', 'L'],
      image: '../assets/images/product-blouse.jpg',
      alt: 'Emerald green silk button-down blouse from Moon Dreams By JD'
    },
    {
      id: 'md-sand-trench',
      name: 'Atelier Belted Trench & Tote Set',
      category: 'women',
      categoryLabel: 'New Arrival',
      price: 248,
      compareAt: 320,
      badge: 'New In',
      sizes: ['S', 'M', 'L'],
      image: '../assets/images/product-trench.jpg',
      alt: 'Classic sand-beige belted tailored trench coat with structured cream handbag'
    },
    {
      id: 'md-plum-wrap-dress',
      name: 'Moonlit Lavender Midi Wrap Dress',
      category: 'women',
      categoryLabel: 'Evening Look',
      price: 175,
      compareAt: 230,
      badge: 'Save 24%',
      sizes: ['XS', 'S', 'M', 'L'],
      image: '../assets/images/product-dress.jpg',
      alt: 'Lavender-plum pleated midi wrap dress on studio display'
    },
    {
      id: 'md-striped-shirt',
      name: 'Madison Striped Cotton Dress Shirt',
      category: 'men',
      categoryLabel: "Men's Couture",
      price: 118,
      compareAt: 155,
      badge: '100% Cotton',
      sizes: ['S', 'M', 'L', 'XL'],
      image: '../assets/images/product-shirt.jpg',
      alt: 'Tailored navy-and-white fine-striped cotton mens dress shirt'
    },
    {
      id: 'md-navy-suit',
      name: 'Soho Tailored Navy Suit',
      category: 'men',
      categoryLabel: 'Workday Wardrobe',
      price: 420,
      compareAt: 540,
      badge: 'Signature',
      sizes: ['38R', '40R', '42R', '44R'],
      image: '../assets/images/product-suit.jpg',
      alt: 'Tailored midnight-navy wool suit jacket over crisp white shirt and grey tie'
    },
    {
      id: 'md-camel-overcoat',
      name: 'Fifth Ave Camel Wool Overcoat',
      category: 'men',
      categoryLabel: 'Winter Edit',
      price: 340,
      compareAt: 485,
      badge: 'Up to 30% Off',
      sizes: ['S', 'M', 'L', 'XL'],
      image: '../assets/images/product-overcoat.jpg',
      alt: 'Camel double-breasted wool overcoat layered over cream fine-knit turtleneck'
    },
    {
      id: 'md-saffron-blazer',
      name: 'Autumn Saffron Tailored Blazer',
      category: 'women',
      categoryLabel: 'Flash Sale',
      price: 165,
      compareAt: 330,
      badge: '50% Off',
      sizes: ['XS', 'S', 'M', 'L'],
      image: '../assets/images/product-blazer.jpg',
      alt: 'Tailored saffron-mustard single-breasted wool blazer'
    },
    {
      id: 'md-kids-capsule',
      name: 'Junior Denim & Pastel Knit Duo',
      category: 'kids',
      categoryLabel: "Kids' Styles",
      price: 88,
      compareAt: 115,
      badge: 'Family Edit',
      sizes: ['4Y', '6Y', '8Y', '10Y'],
      image: '../assets/images/product-kids.jpg',
      alt: 'Kids indigo denim jacket and pastel lavender knit cardigan duo'
    }
  ];

  const storageKey = 'moon_dreams_bag_v1';
  let bag = loadBag();

  function loadBag() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(bag));
    } catch {
      /* ignore storage errors in restricted environments */
    }
  }

  function formatMoney(amount) {
    return `$${Number(amount).toFixed(2)}`;
  }

  /* ==========================================================================
     Mobile Navigation Drawer
     ========================================================================== */
  function initMobileNav() {
    const toggle = document.querySelector('[data-mobile-toggle]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    if (!toggle || !drawer) return;

    const closeBtn = drawer.querySelector('[data-mobile-close]');
    const navLinks = drawer.querySelectorAll('a');

    function setOpen(isOpen) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      document.body.classList.toggle('no-scroll', isOpen);
    }

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    navLinks.forEach((link) => link.addEventListener('click', () => setOpen(false)));

    drawer.addEventListener('click', (event) => {
      if (event.target === drawer) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ==========================================================================
     Hero Carousel (Concept 1)
     ========================================================================== */
  function initHeroCarousel() {
    const carousel = document.querySelector('[data-hero-carousel]');
    if (!carousel) return;

    const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(carousel.querySelectorAll('[data-hero-dot]'));
    const prevBtn = carousel.querySelector('[data-hero-prev]');
    const nextBtn = carousel.querySelector('[data-hero-next]');
    if (slides.length < 2) return;

    let current = 0;
    let timer = null;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, idx) => {
        const active = idx === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((dot, idx) => {
        const active = idx === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    function startAuto() {
      stopAuto();
      timer = window.setInterval(() => goTo(current + 1), 6500);
    }

    function stopAuto() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goTo(idx);
        startAuto();
      });
    });

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);

    goTo(0);
    startAuto();
  }

  /* ==========================================================================
     Catalog Rendering & Filtering
     ========================================================================== */
  function initCatalog() {
    const grid = document.querySelector('[data-product-grid]');
    if (!grid) return;

    const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
    const categoryTriggers = Array.from(document.querySelectorAll('[data-filter-jump]'));
    const expandBtn = document.querySelector('[data-expand-products]');
    let activeFilter = 'all';
    let showAll = false;

    function render() {
      const filtered = activeFilter === 'all'
        ? CATALOG
        : CATALOG.filter((item) => item.category === activeFilter);

      const visible = (!showAll && activeFilter === 'all' && expandBtn)
        ? filtered.slice(0, 4)
        : filtered;

      grid.innerHTML = visible.map((item) => `
        <article class="product-card" data-category="${item.category}">
          <div class="product-media">
            <img src="${item.image}" alt="${item.alt}" class="${item.id === 'md-kids-capsule' ? 'is-contain' : ''}">
            <span class="product-badge">${item.badge}</span>
            <button type="button" class="product-quick-add" data-add-to-bag="${item.id}" aria-label="Add ${item.name} to shopping bag">
              + Add to Bag
            </button>
          </div>
          <div class="product-info">
            <span class="product-cat">${item.categoryLabel}</span>
            <h3 class="product-title">${item.name}</h3>
            <div class="product-meta">
              <div class="product-price">
                <strong>${formatMoney(item.price)}</strong>
                ${item.compareAt ? `<s>${formatMoney(item.compareAt)}</s>` : ''}
              </div>
              <span class="product-sizes">${item.sizes.join(' · ')}</span>
            </div>
          </div>
        </article>
      `).join('');

      if (expandBtn) {
        const shouldHideBtn = activeFilter !== 'all' || filtered.length <= 4;
        expandBtn.style.display = shouldHideBtn ? 'none' : 'inline-flex';
        expandBtn.textContent = showAll ? 'Show Fewer Selections' : 'See Additional Selections';
      }
    }

    function setFilter(nextFilter) {
      activeFilter = nextFilter;
      filterBtns.forEach((btn) => {
        const isCurrent = btn.getAttribute('data-filter') === nextFilter;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', String(isCurrent));
      });
      render();
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => setFilter(btn.getAttribute('data-filter') || 'all'));
    });

    categoryTriggers.forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        const targetFilter = trigger.getAttribute('data-filter-jump');
        if (targetFilter) {
          setFilter(targetFilter);
          const catalogSection = document.getElementById('products');
          if (catalogSection) {
            event.preventDefault();
            catalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        showAll = !showAll;
        render();
      });
    }

    grid.addEventListener('click', (event) => {
      const addBtn = event.target.closest('[data-add-to-bag]');
      if (!addBtn) return;
      addToBag(addBtn.getAttribute('data-add-to-bag'));
    });

    render();
  }

  /* ==========================================================================
     Shopping Bag Drawer
     ========================================================================== */
  let openBagDrawerFn = () => {};

  function addToBag(productId) {
    const product = CATALOG.find((item) => item.id === productId);
    if (!product) return;

    const existing = bag.find((entry) => entry.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      bag.push({ id: productId, qty: 1, size: product.sizes[1] || product.sizes[0] });
    }
    saveBag();
    updateBagUI();
    openBagDrawerFn();
  }

  function updateBagUI() {
    const countBadges = document.querySelectorAll('[data-cart-count]');
    const listEl = document.querySelector('[data-bag-items]');
    const subtotalEl = document.querySelector('[data-bag-subtotal]');
    const totalCount = bag.reduce((sum, entry) => sum + entry.qty, 0);

    countBadges.forEach((badge) => {
      badge.textContent = String(totalCount);
      badge.hidden = totalCount === 0;
    });

    if (!listEl || !subtotalEl) return;

    if (bag.length === 0) {
      listEl.innerHTML = '<p class="bag-empty">Your Moon Dreams shopping bag is currently empty. Explore our curated collections to add pieces.</p>';
      subtotalEl.textContent = formatMoney(0);
      return;
    }

    let subtotal = 0;
    listEl.innerHTML = bag.map((entry) => {
      const item = CATALOG.find((p) => p.id === entry.id);
      if (!item) return '';
      subtotal += item.price * entry.qty;
      return `
        <div class="bag-item">
          <img src="${item.image}" alt="${item.alt}">
          <div class="bag-item-details">
            <h4>${item.name}</h4>
            <span class="bag-item-meta">Size ${entry.size} · ${formatMoney(item.price)}</span>
            <div class="bag-qty">
              <button type="button" data-bag-dec="${item.id}" aria-label="Decrease quantity">−</button>
              <span>${entry.qty}</span>
              <button type="button" data-bag-inc="${item.id}" aria-label="Increase quantity">+</button>
              <button type="button" class="bag-remove" data-bag-remove="${item.id}">Remove</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    subtotalEl.textContent = formatMoney(subtotal);
  }

  function initBagDrawer() {
    const drawer = document.querySelector('[data-bag-drawer]');
    const triggers = document.querySelectorAll('[data-cart-trigger]');
    if (!drawer) return;

    const closeBtn = drawer.querySelector('[data-bag-close]');
    const checkoutBtn = drawer.querySelector('[data-bag-checkout]');
    const checkoutNote = drawer.querySelector('[data-bag-note]');

    function setOpen(isOpen) {
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      document.body.classList.toggle('no-scroll', isOpen);
    }

    openBagDrawerFn = () => setOpen(true);

    triggers.forEach((btn) => btn.addEventListener('click', () => setOpen(true)));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    drawer.addEventListener('click', (event) => {
      if (event.target === drawer) setOpen(false);
    });

    drawer.addEventListener('click', (event) => {
      const dec = event.target.closest('[data-bag-dec]');
      const inc = event.target.closest('[data-bag-inc]');
      const rem = event.target.closest('[data-bag-remove]');

      if (dec) {
        const id = dec.getAttribute('data-bag-dec');
        const entry = bag.find((e) => e.id === id);
        if (entry) {
          entry.qty -= 1;
          if (entry.qty <= 0) bag = bag.filter((e) => e.id !== id);
        }
        saveBag();
        updateBagUI();
      } else if (inc) {
        const id = inc.getAttribute('data-bag-inc');
        const entry = bag.find((e) => e.id === id);
        if (entry) entry.qty += 1;
        saveBag();
        updateBagUI();
      } else if (rem) {
        const id = rem.getAttribute('data-bag-remove');
        bag = bag.filter((e) => e.id !== id);
        saveBag();
        updateBagUI();
      }
    });

    if (checkoutBtn && checkoutNote) {
      checkoutBtn.addEventListener('click', () => {
        if (bag.length === 0) {
          checkoutNote.textContent = 'Add at least one item before proceeding to checkout.';
        } else {
          checkoutNote.textContent = 'Order concierge ready — call 917-291-2624 or email tdljules@gmail.com to complete styling checkout.';
        }
        checkoutNote.hidden = false;
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });

    updateBagUI();
  }

  /* ==========================================================================
     Search Modal
     ========================================================================== */
  function initSearchModal() {
    const modal = document.querySelector('[data-search-modal]');
    const triggers = document.querySelectorAll('[data-search-trigger]');
    if (!modal) return;

    const input = modal.querySelector('[data-search-input]');
    const resultsEl = modal.querySelector('[data-search-results]');
    const closeBtn = modal.querySelector('[data-search-close]');

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      const matches = q
        ? CATALOG.filter((item) =>
            item.name.toLowerCase().includes(q) ||
            item.categoryLabel.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
          )
        : CATALOG.slice(0, 4);

      if (matches.length === 0) {
        resultsEl.innerHTML = '<p class="search-empty">No matching pieces found. Try searching "silk", "trench", "suit", or "kids".</p>';
        return;
      }

      resultsEl.innerHTML = matches.map((item) => `
        <div class="search-result-row">
          <img src="${item.image}" alt="${item.alt}">
          <div class="search-result-text">
            <strong>${item.name}</strong>
            <span>${item.categoryLabel} · ${formatMoney(item.price)}</span>
          </div>
          <button type="button" class="search-add-btn" data-search-add="${item.id}">Add</button>
        </div>
      `).join('');
    }

    function setOpen(isOpen) {
      modal.classList.toggle('is-open', isOpen);
      modal.setAttribute('aria-hidden', String(!isOpen));
      document.body.classList.toggle('no-scroll', isOpen);
      if (isOpen && input) {
        renderResults(input.value);
        window.setTimeout(() => input.focus(), 50);
      }
    }

    triggers.forEach((btn) => btn.addEventListener('click', () => setOpen(true)));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    modal.addEventListener('click', (event) => {
      if (event.target === modal) setOpen(false);
    });

    if (input) {
      input.addEventListener('input', () => renderResults(input.value));
    }

    resultsEl.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-search-add]');
      if (!btn) return;
      setOpen(false);
      addToBag(btn.getAttribute('data-search-add'));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ==========================================================================
     Live Deal Countdown
     ========================================================================== */
  function initCountdown() {
    const containers = document.querySelectorAll('[data-countdown]');
    if (!containers.length) return;

    const targetTime = Date.now() + (3 * 86400 + 23 * 3600 + 42 * 60 + 18) * 1000;

    function tick() {
      const diff = Math.max(0, targetTime - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      containers.forEach((box) => {
        const d = box.querySelector('[data-cd-days]');
        const h = box.querySelector('[data-cd-hours]');
        const m = box.querySelector('[data-cd-mins]');
        const s = box.querySelector('[data-cd-secs]');
        if (d) d.textContent = String(days).padStart(2, '0');
        if (h) h.textContent = String(hours).padStart(2, '0');
        if (m) m.textContent = String(mins).padStart(2, '0');
        if (s) s.textContent = String(secs).padStart(2, '0');
      });
    }

    tick();
    window.setInterval(tick, 1000);
  }

  /* ==========================================================================
     Testimonials Carousel (Concept 2)
     ========================================================================== */
  function initTestimonials() {
    const wrap = document.querySelector('[data-testimonials]');
    if (!wrap) return;

    const track = wrap.querySelector('[data-testimonials-track]');
    const cards = Array.from(wrap.querySelectorAll('.testimonial-card'));
    const prevBtn = wrap.querySelector('[data-test-prev]');
    const nextBtn = wrap.querySelector('[data-test-next]');
    const dotsWrap = wrap.querySelector('[data-test-dots]');
    if (!track || !cards.length) return;

    let index = 0;

    function perView() {
      if (window.innerWidth <= 680) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function maxIndex() {
      return Math.max(0, cards.length - perView());
    }

    function renderDots() {
      if (!dotsWrap) return;
      const totalStops = maxIndex() + 1;
      dotsWrap.innerHTML = Array.from({ length: totalStops }, (_, idx) => `
        <button type="button" class="test-dot ${idx === index ? 'is-active' : ''}" data-test-dot="${idx}" aria-label="View testimonials set ${idx + 1}"></button>
      `).join('');
    }

    function update() {
      index = Math.min(Math.max(index, 0), maxIndex());
      const stepPct = 100 / perView();
      track.style.transform = `translateX(-${index * stepPct}%)`;
      renderDots();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { index = index <= 0 ? maxIndex() : index - 1; update(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { index = index >= maxIndex() ? 0 : index + 1; update(); });

    if (dotsWrap) {
      dotsWrap.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-test-dot]');
        if (!dot) return;
        index = Number(dot.getAttribute('data-test-dot')) || 0;
        update();
      });
    }

    window.addEventListener('resize', update);
    update();
  }

  /* ==========================================================================
     Contact / Styling Inquiry Forms
     ========================================================================== */
  function initForms() {
    const forms = document.querySelectorAll('[data-contact-form]');
    forms.forEach((form) => {
      const status = form.querySelector('[data-form-status]');
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        if (status) {
          status.textContent = 'Thank you! Our New York fashion concierge team will reply shortly.';
          status.hidden = false;
        }
        form.reset();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initHeroCarousel();
    initCatalog();
    initBagDrawer();
    initSearchModal();
    initCountdown();
    initTestimonials();
    initForms();
  });
})();
