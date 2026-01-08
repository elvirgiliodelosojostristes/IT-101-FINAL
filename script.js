document.addEventListener("DOMContentLoaded", () => {

  // -----------------------------
  // Button pop animation
  // -----------------------------
  document.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      btn.classList.add("pop");
      setTimeout(() => btn.classList.remove("pop"), 350);
    });
  });

  // -----------------------------
  // Cart logic (full items, persistence)
  // -----------------------------
  const cartBadge = document.getElementById("cart-badge");
  const addCartBtns = document.querySelectorAll(".add-cart");
  const cartOverlay = document.getElementById("cart-overlay");
  const cartList = document.getElementById("cart-list");
  const cartTotalEl = document.getElementById("cart-total");
  const closeCartBtn = document.getElementById("close-cart");
  const clearCartBtn = document.getElementById("clear-cart");
  const checkoutBtn = document.getElementById("checkout");

  let cart = JSON.parse(localStorage.getItem("cartItems")) || {};

  function updateBadge() {
    const totalQty = Object.values(cart).reduce((s, it) => s + it.qty, 0);
    const countEl = cartBadge.querySelector('.badge-count');
    if (countEl) countEl.textContent = totalQty;
    else cartBadge.textContent = `🛒 ${totalQty}`;
  }

  function saveCart() {
    localStorage.setItem("cartItems", JSON.stringify(cart));
    updateBadge();
  }

  function renderCart() {
    const items = Object.values(cart);
    if (!items.length) {
      cartList.innerHTML = "<p class=\"muted\">Your cart is empty.</p>";
      cartTotalEl.textContent = 0;
      return;
    }
    cartList.innerHTML = items
      .map(it => `
        <div class="cart-item" data-id="${it.id}">
          <img src="${it.img}" alt="${it.name}">
          <div class="cart-info">
            <div class="cart-name">${it.name}</div>
            <div class="cart-price">₱${it.price}</div>
            <div class="qty-controls">
              <button class="qty-decrease">−</button>
              <span class="qty">${it.qty}</span>
              <button class="qty-increase">+</button>
              <button class="remove-btn small">Remove</button>
            </div>
          </div>
        </div>
      `)
      .join("");

    const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
    cartTotalEl.textContent = total;

    // Attach events
    cartList.querySelectorAll('.qty-increase').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = e.target.closest('.cart-item').dataset.id;
        cart[id].qty++;
        saveCart();
        renderCart();
      });
    });
    cartList.querySelectorAll('.qty-decrease').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = e.target.closest('.cart-item').dataset.id;
        if (cart[id].qty > 1) cart[id].qty--;
        else delete cart[id];
        saveCart();
        renderCart();
      });
    });
    cartList.querySelectorAll('.remove-btn.small').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = e.target.closest('.cart-item').dataset.id;
        delete cart[id];
        saveCart();
        renderCart();
      });
    });
  }

  addCartBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      const card = e.target.closest('.product-card');
      const id = card.dataset.id || card.querySelector('h4').innerText;
      const price = parseInt((card.dataset.price || card.querySelector('.price').innerText).toString().replace(/[^0-9]/g, ''));
      const name = card.querySelector('h4').innerText.trim();
      const img = card.querySelector('img').src;

      if (!cart[id]) {
        cart[id] = { id, name, price, qty: 1, img };
      } else {
        cart[id].qty++;
      }

      saveCart();
      // small visual feedback: open cart briefly
      renderCart();
      cartOverlay.classList.remove('hidden');
    });
  });

  // Open cart when clicking badge
  cartBadge.addEventListener('click', () => {
    renderCart();
    cartOverlay.classList.remove('hidden');
  });

  closeCartBtn.addEventListener('click', () => cartOverlay.classList.add('hidden'));
  cartOverlay.addEventListener('click', (e) => { if (e.target === cartOverlay) cartOverlay.classList.add('hidden'); });

  clearCartBtn.addEventListener('click', () => { cart = {}; saveCart(); renderCart(); });

  checkoutBtn.addEventListener('click', () => {
    alert('Checkout is a demo — implement payment integration to proceed.');
  });

  // initialize
  updateBadge();

  // -----------------------------
  // Smooth scroll (Shop Now)
  // -----------------------------
  document.getElementById("shop-now").addEventListener("click", () => {
    document.querySelector(".products").scrollIntoView({
      behavior: "smooth"
    });
  });

  // -----------------------------
  // Hero carousel (autoplay + controls)
  // -----------------------------
  const heroCarousel = document.getElementById('heroCarousel');
  if (heroCarousel) {
    const slides = Array.from(heroCarousel.querySelectorAll('.slide'));
    const prevBtn = heroCarousel.querySelector('.prev');
    const nextBtn = heroCarousel.querySelector('.next');
    const indicators = heroCarousel.querySelector('.carousel-indicators');
    let current = 0;
    // build indicators
    slides.forEach((s, i) => {
      const dot = document.createElement('button');
      dot.className = 'indicator';
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      indicators.appendChild(dot);
    });

    function goTo(i) {
      slides[current].classList.remove('active');
      indicators.children[current].classList.remove('active');
      current = (i + slides.length) % slides.length;
      slides[current].classList.add('active');
      indicators.children[current].classList.add('active');
    }
    function nextSlide() { goTo(current + 1); }
    function prevSlide() { goTo(current - 1); }

    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);

    // configurable interval and idle/resume behavior
    const CAROUSEL_INTERVAL = 6000; // ms between slides
    const IDLE_TO_START = 3500; // ms of user inactivity before autoplay starts
    const RESUME_DELAY = 1200; // ms to wait before resuming after hover leaves

    let autoplay = null; // interval id
    let resumeTimer = null;
    let idleTimer = null;

    function startAutoplay() {
      if (!autoplay) autoplay = setInterval(nextSlide, CAROUSEL_INTERVAL);
    }
    function stopAutoplay() {
      if (autoplay) { clearInterval(autoplay); autoplay = null; }
    }

    // start autoplay only after short idle period
    function scheduleIdleStart() {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => startAutoplay(), IDLE_TO_START);
    }

    // user interactions pause autoplay and re-schedule idle start
    ['mousemove','keydown','scroll','touchstart','click'].forEach(evt => {
      window.addEventListener(evt, () => {
        stopAutoplay();
        if (idleTimer) clearTimeout(idleTimer);
        scheduleIdleStart();
      }, {passive:true});
    });

    // hover behavior (pause while hovering, resume after RESUME_DELAY)
    heroCarousel.addEventListener('mouseenter', () => {
      stopAutoplay();
      if (resumeTimer) clearTimeout(resumeTimer);
    });
    heroCarousel.addEventListener('mouseleave', () => {
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => startAutoplay(), RESUME_DELAY);
    });

    // kick off idle-based autoplay
    scheduleIdleStart();
  }

});
