/**
 * Shared interactive storefront behavior for Moon Dreams By JD concept designs.
 * Powers navigation drawers, hero/testimonial carousels, catalog filtering,
 * search modal, shopping bag drawer, live deal countdown, and contact forms.
 */
(() => {
  'use strict';

  const bodyDataset = (document.body && document.body.dataset) ? document.body.dataset : {};
  const brandName = bodyDataset.brandName || 'Moon Dreams';
  const imagePrefix = bodyDataset.imagePrefix || '';
  const buyLabel = bodyDataset.buyLabel || '+ Add to Bag';

  const RAW_CATALOG = [
    {
      id: 'md-espresso-mug',
      name: '"Go to the ANT" Espresso Ceramic Mug',
      category: 'mugs',
      categoryLabel: 'Ceramic Mugs',
      price: 24,
      compareAt: 32,
      badge: 'Best Seller',
      sizes: ['12 oz · Cream Rim'],
      image: '../assets/images/item-mug-espresso.jpg',
      alt: 'Espresso brown ceramic mug with Prov. 6:6-7 quote and Moonstar by JD emblem'
    },
    {
      id: 'md-espresso-bottle',
      name: '"Go to the ANT" Espresso Insulated Bottle',
      category: 'tumblers',
      categoryLabel: 'Travel Bottles',
      price: 34,
      compareAt: 45,
      badge: 'New Arrival',
      sizes: ['16 oz · Stainless'],
      image: '../assets/images/item-bottle-espresso.jpg',
      alt: 'Matte espresso insulated travel bottle with Prov. 6:6-7 quote and Moonstar by JD emblem'
    },
    {
      id: 'md-plum-mug',
      name: '"Go to the ANT" Royal Plum Ceramic Mug',
      category: 'mugs',
      categoryLabel: 'Ceramic Mugs',
      price: 24,
      compareAt: 32,
      badge: 'Signature',
      sizes: ['12 oz · Gloss Plum'],
      image: '../assets/images/item-mug-plum.jpg',
      alt: 'Deep royal plum ceramic mug with Prov. 6:6-7 quote and Moonstar by JD emblem'
    },
    {
      id: 'md-black-tumbler',
      name: '"Go to the ANT" Matte Black Travel Tumbler',
      category: 'tumblers',
      categoryLabel: 'Travel Tumblers',
      price: 32,
      compareAt: 42,
      badge: 'Top Rated',
      sizes: ['16 oz · Flip Lid'],
      image: '../assets/images/item-tumbler-black.jpg',
      alt: 'Matte black insulated travel tumbler with Prov. 6:6-7 quote and Moonstar by JD emblem'
    },
    {
      id: 'md-brown-tote',
      name: '"Go to the ANT" Chestnut Canvas Tote Bag',
      category: 'totes',
      categoryLabel: 'Canvas Totes',
      price: 38,
      compareAt: 48,
      badge: 'Popular',
      sizes: ['15" × 13" · Canvas'],
      image: '../assets/images/item-tote-brown.jpg',
      alt: 'Chestnut brown heavy canvas tote bag with Prov. 6:6-7 quote and Moonstar Dreams by JD logo'
    },
    {
      id: 'md-black-tote',
      name: '"Go to the ANT" Classic Black Canvas Tote Bag',
      category: 'totes',
      categoryLabel: 'Canvas Totes',
      price: 38,
      compareAt: 48,
      badge: 'Everyday',
      sizes: ['15" × 13" · Canvas'],
      image: '../assets/images/item-tote-black.jpg',
      alt: 'Classic black heavy canvas tote bag with Prov. 6:6-7 quote and Moonstar Dreams by JD logo'
    },
    {
      id: 'md-set-espresso',
      name: 'Espresso Mug & Insulated Bottle Gift Set',
      category: 'sets',
      categoryLabel: 'Gift Sets',
      price: 52,
      compareAt: 77,
      badge: 'Save 32%',
      sizes: ['2-Piece Duo Set'],
      image: '../assets/images/item-set-espresso.jpg',
      alt: 'Matching espresso ceramic mug and insulated travel bottle duo gift set'
    },
    {
      id: 'md-set-plum',
      name: 'Royal Plum Mug & Black Tumbler Gift Set',
      category: 'sets',
      categoryLabel: 'Gift Sets',
      price: 50,
      compareAt: 74,
      badge: 'Save 32%',
      sizes: ['2-Piece Duo Set'],
      image: '../assets/images/item-set-plum.jpg',
      alt: 'Matching royal plum ceramic mug and matte black tumbler duo gift set'
    }
  ];

  const CATALOG = RAW_CATALOG.map((item) => {
    const isLimitedPiece = bodyDataset.includeLimited === 'true' && item.id === 'md-brown-tote';
    const resolvedImage = imagePrefix
      ? `${item.image.replace('../assets/images/', `../assets/images/${imagePrefix}`)}?v=20261221`
      : item.image;
    return {
      ...item,
      badge: isLimitedPiece ? 'Limited Edition' : item.badge,
      limited: isLimitedPiece,
      image: resolvedImage,
      alt: bodyDataset.brandName
        ? item.alt.replace(/Moonstar(?:\s+Dreams)?\s+by\s+JD/gi, `${brandName} by JD`)
        : item.alt
    };
  });

  const storageKey = 'moon_dreams_bag_v2';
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
        : activeFilter === 'limited'
          ? CATALOG.filter((item) => item.limited)
          : CATALOG.filter((item) => item.category === activeFilter);

      const visible = (!showAll && activeFilter === 'all' && expandBtn)
        ? filtered.slice(0, 4)
        : filtered;

      grid.innerHTML = visible.map((item) => `
        <article class="product-card" data-category="${item.category}">
          <div class="product-media">
            <img src="${item.image}" alt="${item.alt}"${item.imagePosition ? ` style="object-position:${item.imagePosition}"` : ''}>
            <span class="product-badge">${item.badge}</span>
            <button type="button" class="product-quick-add" data-add-to-bag="${item.id}" aria-label="${buyLabel} ${item.name}">
              ${buyLabel}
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
      const valid = new Set(['all', ...CATALOG.map((item) => item.category)]);
      if (CATALOG.some((item) => item.limited)) valid.add('limited');
      activeFilter = valid.has(nextFilter) ? nextFilter : 'all';
      filterBtns.forEach((btn) => {
        const isCurrent = btn.getAttribute('data-filter') === activeFilter;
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
      listEl.innerHTML = `<p class="bag-empty">Your ${brandName} shopping bag is currently empty. Explore our curated collections to add pieces.</p>`;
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
            <span class="bag-item-meta">${entry.size} · ${formatMoney(item.price)}</span>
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
        resultsEl.innerHTML = '<p class="search-empty">No matching items found. Try searching "mug", "tumbler", "bottle", or "tote".</p>';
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
     Testimonials Carousel (Concept 2 — Seamless Infinite Loop)
     ========================================================================== */
  function initTestimonials() {
    const wrap = document.querySelector('[data-testimonials]');
    if (!wrap) return;

    const track = wrap.querySelector('[data-testimonials-track]');
    const originals = Array.from(wrap.querySelectorAll('.testimonial-card'));
    const prevBtn = wrap.querySelector('[data-test-prev]');
    const nextBtn = wrap.querySelector('[data-test-next]');
    const dotsWrap = wrap.querySelector('[data-test-dots]');
    if (!track || !originals.length) return;

    const total = originals.length;
    const cloneCount = Math.min(3, total);
    const transitionCss = 'transform 0.55s cubic-bezier(0.25, 0.8, 0.25, 1)';
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Prepend clones of the last `cloneCount` cards and append clones of the first `cloneCount` cards
    const headClones = originals.slice(-cloneCount).map((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.dataset.clone = 'true';
      return clone;
    });
    const tailClones = originals.slice(0, cloneCount).map((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.dataset.clone = 'true';
      return clone;
    });

    headClones.reverse().forEach((clone) => track.insertBefore(clone, track.firstChild));
    tailClones.forEach((clone) => track.appendChild(clone));

    let trackPos = cloneCount; // Starts at first real card (index 0)
    let timer = null;

    function perView() {
      if (window.innerWidth <= 680) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function activeRealIndex() {
      return (((trackPos - cloneCount) % total) + total) % total;
    }

    function renderDots() {
      if (!dotsWrap) return;
      const active = activeRealIndex();
      dotsWrap.innerHTML = Array.from({ length: total }, (_, idx) => `
        <button type="button" class="test-dot ${idx === active ? 'is-active' : ''}" data-test-dot="${idx}" aria-label="View testimonial ${idx + 1}"></button>
      `).join('');
    }

    function applyTransform(animate) {
      const stepPct = 100 / perView();
      track.style.transition = animate && !reduceMotion ? transitionCss : 'none';
      track.style.transform = `translateX(-${trackPos * stepPct}%)`;
      if (!animate || reduceMotion) {
        void track.offsetWidth;
      }
      renderDots();
    }

    function normalizePosition() {
      if (trackPos >= cloneCount + total) {
        trackPos -= total;
        applyTransform(false);
      } else if (trackPos < cloneCount) {
        trackPos += total;
        applyTransform(false);
      }
    }

    function step(delta) {
      // Snap back into the real range before stepping if rapid clicks occurred mid-transition
      normalizePosition();
      trackPos += delta;
      applyTransform(true);
    }

    function stopAuto() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function startAuto() {
      if (reduceMotion) return;
      stopAuto();
      timer = window.setInterval(() => step(1), 3500);
    }

    track.addEventListener('transitionend', (event) => {
      if (event.target !== track || event.propertyName !== 'transform') return;
      normalizePosition();
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        step(-1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        step(1);
        startAuto();
      });
    }

    if (dotsWrap) {
      dotsWrap.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-test-dot]');
        if (!dot) return;
        const targetIdx = Number(dot.getAttribute('data-test-dot')) || 0;
        trackPos = cloneCount + targetIdx;
        applyTransform(true);
        startAuto();
      });
    }

    wrap.addEventListener('mouseenter', stopAuto);
    wrap.addEventListener('mouseleave', startAuto);
    wrap.addEventListener('focusin', stopAuto);
    wrap.addEventListener('focusout', startAuto);

    window.addEventListener('resize', () => {
      normalizePosition();
      applyTransform(false);
    });

    applyTransform(false);
    startAuto();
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
