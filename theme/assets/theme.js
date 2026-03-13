/* ============================================
   CLEARMIND CO. — Theme JavaScript
   ============================================ */

(function () {
  'use strict';

  // ── Cart State ──────────────────────────────────────────────
  let cartData = { items: [], item_count: 0, total_price: 0 };

  // ── Helpers ─────────────────────────────────────────────────
  function formatMoney(cents) {
    return '$' + (cents / 100).toFixed(2);
  }

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return [...(ctx || document).querySelectorAll(sel)]; }

  // ── Mobile Menu ──────────────────────────────────────────────
  const mobileBtn = qs('.mobile-menu-btn');
  const mobileNav = qs('.mobile-nav');
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener('click', function () {
      mobileNav.classList.toggle('open');
      const spans = qsa('span', mobileBtn);
      const isOpen = mobileNav.classList.contains('open');
      if (spans[0]) spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px, 5px)' : '';
      if (spans[1]) spans[1].style.opacity = isOpen ? '0' : '1';
      if (spans[2]) spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px, -5px)' : '';
    });
  }

  // ── Cart Drawer ──────────────────────────────────────────────
  const cartDrawer = qs('#cart-drawer');
  const cartOverlay = qs('#cart-overlay');
  const cartCloseBtn = qs('#cart-close');
  const cartBtn = qs('.cart-btn');

  function openCart() {
    if (cartDrawer) cartDrawer.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    fetchCart();
  }

  function closeCart() {
    if (cartDrawer) cartDrawer.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // ── Fetch Cart ───────────────────────────────────────────────
  function fetchCart() {
    fetch('/cart.js')
      .then(r => r.json())
      .then(data => {
        cartData = data;
        updateCartUI();
      })
      .catch(console.error);
  }

  function updateCartCount(count) {
    qsa('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  function updateCartUI() {
    updateCartCount(cartData.item_count);
    const itemsContainer = qs('#cart-items');
    const totalEl = qs('#cart-total-price');
    if (!itemsContainer) return;

    if (cartData.items.length === 0) {
      itemsContainer.innerHTML = '<p class="cart-empty">Your cart is empty</p>';
    } else {
      itemsContainer.innerHTML = cartData.items.map(item => `
        <div class="cart-item">
          <div class="cart-item-img">
            ${item.image ? `<img src="${item.image}" alt="${item.title}" style="width:70px;height:70px;object-fit:cover;border-radius:8px;">` : '📄'}
          </div>
          <div class="cart-item-info">
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-price">${formatMoney(item.line_price)}</div>
            <div class="cart-item-remove" data-key="${item.key}">Remove</div>
          </div>
        </div>
      `).join('');

      qsa('.cart-item-remove', itemsContainer).forEach(btn => {
        btn.addEventListener('click', () => removeFromCart(btn.dataset.key));
      });
    }

    if (totalEl) totalEl.textContent = formatMoney(cartData.total_price);
  }

  // ── Add to Cart ──────────────────────────────────────────────
  function addToCart(variantId, qty) {
    qty = qty || 1;
    return fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ id: variantId, quantity: qty })
    })
      .then(r => r.json())
      .then(() => {
        fetchCart();
        openCart();
      })
      .catch(err => {
        console.error('Add to cart error:', err);
        alert('Could not add item to cart. Please try again.');
      });
  }

  function removeFromCart(key) {
    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: key, quantity: 0 })
    })
      .then(r => r.json())
      .then(data => { cartData = data; updateCartUI(); })
      .catch(console.error);
  }

  // ── Add to Cart Buttons ──────────────────────────────────────
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.product-card-add, .product-add-btn');
    if (!btn) return;
    const variantId = btn.dataset.variantId;
    if (!variantId) return;
    btn.classList.add('loading');
    const origText = btn.textContent;
    btn.textContent = 'Adding...';
    addToCart(variantId, 1).finally(() => {
      btn.classList.remove('loading');
      btn.textContent = '✓ Added!';
      setTimeout(() => { btn.textContent = origText; }, 2000);
    });
  });

  // ── Purchase Popup ───────────────────────────────────────────
  const popup = qs('#purchase-popup');
  const popupCloseBtn = qs('#popup-close-btn');

  const POPUP_NAMES = ['Sarah', 'Emma', 'Olivia', 'Jessica', 'Mia', 'Ava', 'Sophia', 'Isabella', 'Charlotte', 'Amelia'];
  const POPUP_LOCATIONS = ['United States', 'Canada', 'United Kingdom', 'Australia', 'New Zealand'];
  const POPUP_PRODUCTS = [
    'DBT Mega Bundle',
    'Impulse Control Worksheets',
    'ADHD Executive Functioning Bundle',
    'DBT Skills Coloring Book',
    'Anxiety Workbook Bundle',
    'Mindfulness Activity Pack',
    'Emotion Regulation Toolkit',
    'CBT Worksheet Collection'
  ];
  const POPUP_TIMES = ['2 minutes ago', '5 minutes ago', '12 minutes ago', '1 hour ago', '3 hours ago', '5 hours ago', 'Just now'];

  function randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function showPopup() {
    if (!popup) return;
    const name = randomFrom(POPUP_NAMES);
    const loc = randomFrom(POPUP_LOCATIONS);
    const product = randomFrom(POPUP_PRODUCTS);
    const time = randomFrom(POPUP_TIMES);

    const nameEl = qs('.popup-name', popup);
    const productEl = qs('.popup-product', popup);
    const timeEl = qs('.popup-time', popup);

    if (nameEl) nameEl.innerHTML = `${name} from <strong>${loc}</strong>`;
    if (productEl) productEl.innerHTML = `purchased <strong>${product}</strong>`;
    if (timeEl) timeEl.textContent = time;

    popup.style.display = 'block';
    popup.style.animation = 'none';
    popup.offsetHeight; // reflow
    popup.style.animation = '';

    setTimeout(() => hidePopup(), 8000);
  }

  function hidePopup() {
    if (!popup) return;
    popup.style.opacity = '0';
    popup.style.transform = 'translateX(-120%)';
    popup.style.transition = 'opacity 0.4s, transform 0.4s';
    setTimeout(() => {
      popup.style.display = 'none';
      popup.style.opacity = '';
      popup.style.transform = '';
      popup.style.transition = '';
    }, 400);
  }

  if (popupCloseBtn) popupCloseBtn.addEventListener('click', hidePopup);

  // Show popup cycle
  let popupTimeout;
  function scheduleNextPopup() {
    const delay = 10000 + Math.random() * 15000; // 10–25s
    popupTimeout = setTimeout(() => {
      showPopup();
      setTimeout(scheduleNextPopup, 10000);
    }, delay);
  }

  // First popup after 3s
  setTimeout(() => {
    showPopup();
    scheduleNextPopup();
  }, 3000);

  // ── Sticky Header Shadow ─────────────────────────────────────
  const header = qs('.header');
  window.addEventListener('scroll', function () {
    if (!header) return;
    if (window.scrollY > 10) {
      header.style.boxShadow = '0 4px 20px rgba(10,22,40,0.15)';
    } else {
      header.style.boxShadow = '0 2px 12px rgba(10,22,40,0.1)';
    }
  }, { passive: true });

  // ── Newsletter Form ──────────────────────────────────────────
  const newsletterForm = qs('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = qs('input[type="email"]', newsletterForm);
      const btn = qs('button', newsletterForm);
      if (!input || !input.value) return;
      const origText = btn.textContent;
      btn.textContent = '✓ Subscribed!';
      btn.style.background = '#166534';
      input.value = '';
      setTimeout(() => {
        btn.textContent = origText;
        btn.style.background = '';
      }, 3000);
    });
  }

  // ── Initialize Cart Count ────────────────────────────────────
  fetchCart();

})();
