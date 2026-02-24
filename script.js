/* ===== EVA — Script.js ===== */

// ==================== CART ====================
let cart = [];

function getCartElements() {
  return {
    btn: document.getElementById('cartBtn'),
    popup: document.getElementById('cartPopup'),
    overlay: document.getElementById('cartOverlay'),
    close: document.getElementById('cartClose'),
    items: document.getElementById('cartItems'),
    count: document.getElementById('cartCount'),
    total: document.getElementById('cartTotal'),
    toast: document.getElementById('toast'),
  };
}

function openCart() {
  const { popup, overlay } = getCartElements();
  popup.classList.add('active');
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  const { popup, overlay } = getCartElements();
  popup.classList.remove('active');
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

function showToast(message) {
  const { toast } = getCartElements();
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function getSelectedSize(card) {
  // Check for size dropdown (Women's page)
  const dropdown = card ? card.querySelector('.size-dropdown') : null;
  if (dropdown && dropdown.value) return 'US ' + dropdown.value;

  // Check for selected size chip (Kids / Men's page)
  const selectedChip = card ? card.querySelector('.product-sizes .size.selected') : null;
  if (selectedChip) return 'US ' + selectedChip.dataset.size;

  return 'One Size';
}

function addToCart(name, price, img, size) {
  cart.push({ name, price: parseFloat(price), img, size, id: Date.now() });
  updateCartUI();
  showToast(`${name} added to your bag ✓`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
}

function updateCartUI() {
  const { items, count, total } = getCartElements();

  count.textContent = cart.length;

  if (cart.length === 0) {
    items.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛍️</div>
        <p>Your bag is empty</p>
      </div>`;
    total.textContent = '$0';
    return;
  }

  items.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-size">${item.size}</div>
        <div class="cart-item-price">$${item.price}</div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})" aria-label="Remove item">✕</button>
    </div>
  `).join('');

  const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);
  total.textContent = `$${totalAmount.toFixed(0)}`;
}


// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {

  // --- Cart buttons ---
  const { btn, overlay, close } = getCartElements();
  if (btn) btn.addEventListener('click', openCart);
  if (overlay) overlay.addEventListener('click', closeCart);
  if (close) close.addEventListener('click', closeCart);

  // --- Add to Cart (Buy Now / Add to Cart buttons) ---
  document.querySelectorAll('.btn-buy, .product-quick-add').forEach(button => {
    button.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = button.closest('.product-card');
      const name = button.dataset.name;
      const price = button.dataset.price;
      const img = button.dataset.img;
      const size = getSelectedSize(card);
      addToCart(name, price, img, size);

      // Animate button
      button.style.transform = button.classList.contains('product-quick-add')
        ? 'translateX(-50%) scale(0.92)'
        : 'scale(0.92)';
      setTimeout(() => {
        button.style.transform = button.classList.contains('product-quick-add')
          ? 'translateX(-50%) translateY(0)'
          : '';
      }, 200);
    });
  });

  // --- Size chips selection (Kids & Men's pages) ---
  document.querySelectorAll('.product-sizes .size').forEach(chip => {
    chip.addEventListener('click', () => {
      const siblings = chip.parentElement.querySelectorAll('.size');
      siblings.forEach(s => s.classList.remove('selected'));
      chip.classList.add('selected');
    });
  });


  // ==================== CATEGORY TABS ====================
  const tabs = document.querySelectorAll('.category-tab');
  const productGrid = document.getElementById('productGrid');

  if (tabs.length && productGrid) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const category = tab.dataset.category;
        const cards = productGrid.querySelectorAll('.product-card');

        cards.forEach((card, i) => {
          const match = category === 'all' || card.dataset.category === category;
          card.style.display = match ? '' : 'none';
          if (match) {
            card.style.animation = 'none';
            card.offsetHeight; // trigger reflow
            card.style.animation = `scaleIn 0.4s ease ${i * 0.05}s both`;
          }
        });
      });
    });
  }


  // ==================== PRICE FILTER (MEN'S PAGE) ====================
  const priceFilter = document.getElementById('priceFilter');
  if (priceFilter && productGrid) {
    priceFilter.addEventListener('change', () => {
      const value = priceFilter.value;
      const cards = productGrid.querySelectorAll('.product-card');

      cards.forEach((card, i) => {
        const price = parseInt(card.dataset.price);
        let show = true;

        if (value !== 'all') {
          const [min, max] = value.split('-').map(Number);
          show = price >= min && price <= max;
        }

        // Also respect active category tab
        const activeTab = document.querySelector('.category-tab.active');
        if (activeTab && activeTab.dataset.category !== 'all') {
          show = show && card.dataset.category === activeTab.dataset.category;
        }

        card.style.display = show ? '' : 'none';
        if (show) {
          card.style.animation = 'none';
          card.offsetHeight;
          card.style.animation = `scaleIn 0.4s ease ${i * 0.05}s both`;
        }
      });
    });
  }


  // ==================== NAVBAR SCROLL ====================
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }


  // ==================== HAMBURGER MENU ====================
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    // Close mobile menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }


  // ==================== SMOOTH SCROLL ====================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  // ==================== KEYBOARD: ESC to close cart ====================
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCart();
  });

});
