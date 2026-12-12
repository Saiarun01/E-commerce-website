/* ===================================================
   VOUGE FASHION - Main JavaScript
   =================================================== */

/* ── Constants ────────────────────────────────────── */
const API_BASE = 'http://127.0.0.1:8000/api';

/* ── State ────────────────────────────────────────── */
let cart = JSON.parse(localStorage.getItem('vouge_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('vouge_wishlist') || '[]');

/* ═══════════════════════════════════════════════════
   LOADING SCREEN
══════════════════════════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    const ls = document.getElementById('loading-screen');
    if (ls) ls.classList.add('hidden');
  }, 1800);
});

/* ═══════════════════════════════════════════════════
   DARK MODE
══════════════════════════════════════════════════ */
const theme = localStorage.getItem('vouge_theme') || 'dark';
document.documentElement.setAttribute('data-theme', theme);

function toggleDarkMode() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('vouge_theme', next);
  const icon = document.querySelector('#dark-mode-toggle i');
  if (icon) icon.className = next === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

document.addEventListener('DOMContentLoaded', () => {
  const dmBtn = document.getElementById('dark-mode-toggle');
  if (dmBtn) {
    const icon = dmBtn.querySelector('i');
    if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    dmBtn.addEventListener('click', toggleDarkMode);
  }
});

/* ═══════════════════════════════════════════════════
   STICKY NAVBAR
══════════════════════════════════════════════════ */
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
  const btt = document.getElementById('back-to-top');
  if (btt) btt.classList.toggle('visible', window.scrollY > 400);
});

/* ═══════════════════════════════════════════════════
   BACK TO TOP
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const btt = document.getElementById('back-to-top');
  if (btt) btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
});

/* ═══════════════════════════════════════════════════
   MOBILE NAV
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  const mobileClose = document.querySelector('.mobile-nav-close');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => mobileNav.classList.add('open'));
    mobileClose?.addEventListener('click', () => mobileNav.classList.remove('open'));
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileNav.classList.remove('open')));
  }
});

/* ═══════════════════════════════════════════════════
   RIPPLE EFFECT
══════════════════════════════════════════════════ */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn, .product-add-btn');
  if (!btn) return;
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

/* ═══════════════════════════════════════════════════
   TOAST NOTIFICATIONS
══════════════════════════════════════════════════ */
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const iconMap = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle', warning: 'fa-exclamation-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${iconMap[type] || iconMap.success} toast-icon"></i><span>${message}</span><div class="toast-progress"></div>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.animation = 'toastOut 0.3s ease forwards'; setTimeout(() => toast.remove(), 300); }, 3200);
}
// Inject toastOut animation once
const toastStyle = document.createElement('style');
toastStyle.textContent = '@keyframes toastOut{to{transform:translateX(110%);opacity:0}}';
document.head.appendChild(toastStyle);

/* ═══════════════════════════════════════════════════
   CART SYSTEM
══════════════════════════════════════════════════ */
function saveCart() { localStorage.setItem('vouge_cart', JSON.stringify(cart)); }

function addToCart(product) {
  const existing = cart.find(i => i.id === product.id && i.size === product.size && i.color === product.color);
  if (existing) {
    existing.qty = Math.min(existing.qty + 1, 10);
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`${product.name} added to cart!`, 'success');
}

function removeFromCart(id, size, color) {
  cart = cart.filter(i => !(i.id === id && i.size === size && i.color === color));
  saveCart();
  updateCartUI();
}

function updateQty(id, size, color, delta) {
  const item = cart.find(i => i.id === id && i.size === size && i.color === color);
  if (!item) return;
  item.qty = Math.max(1, Math.min(10, item.qty + delta));
  saveCart();
  updateCartUI();
}

function getCartTotal() {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, i) => sum + i.qty, 0);
}

function updateCartUI() {
  // Badges
  document.querySelectorAll('.cart-badge').forEach(b => b.textContent = getCartCount());
  // Sidebar
  renderCartSidebar();
}

function renderCartSidebar() {
  const container = document.getElementById('cart-items-list');
  if (!container) return;
  if (cart.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:3rem 1rem;color:var(--text-muted)">
      <i class="fas fa-shopping-bag" style="font-size:3rem;margin-bottom:1rem;display:block"></i>
      <p>Your cart is empty</p></div>`;
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image || '../images/placeholder.jpg'}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-variant">${item.size ? 'Size: ' + item.size : ''} ${item.color ? '· ' + item.color : ''}</div>
          <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString()}</div>
          <div class="cart-qty-control">
            <button class="cart-qty-btn" onclick="updateQty(${item.id},'${item.size}','${item.color}',-1)"><i class="fas fa-minus"></i></button>
            <span class="cart-qty-value">${item.qty}</span>
            <button class="cart-qty-btn" onclick="updateQty(${item.id},'${item.size}','${item.color}',1)"><i class="fas fa-plus"></i></button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart(${item.id},'${item.size}','${item.color}')"><i class="fas fa-times"></i></button>
      </div>`).join('');
  }
  const subtotal = getCartTotal();
  const shipping = subtotal > 999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + shipping + tax;
  document.querySelectorAll('.cart-subtotal').forEach(el => el.textContent = `₹${subtotal.toLocaleString()}`);
  document.querySelectorAll('.cart-shipping').forEach(el => el.textContent = shipping === 0 ? 'FREE' : `₹${shipping}`);
  document.querySelectorAll('.cart-tax').forEach(el => el.textContent = `₹${tax.toLocaleString()}`);
  document.querySelectorAll('.cart-total').forEach(el => el.textContent = `₹${total.toLocaleString()}`);
}

function openCart() {
  document.getElementById('cart-sidebar')?.classList.add('open');
  document.getElementById('cart-overlay')?.classList.add('open');
}
function closeCart() {
  document.getElementById('cart-sidebar')?.classList.remove('open');
  document.getElementById('cart-overlay')?.classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('cart-overlay')?.addEventListener('click', closeCart);
  updateCartUI();
});

/* ═══════════════════════════════════════════════════
   WISHLIST SYSTEM
══════════════════════════════════════════════════ */
function saveWishlist() { localStorage.setItem('vouge_wishlist', JSON.stringify(wishlist)); }

function toggleWishlist(product) {
  const idx = wishlist.findIndex(i => i.id === product.id);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast('Removed from wishlist', 'info');
  } else {
    wishlist.push(product);
    showToast('Added to wishlist!', 'success');
  }
  saveWishlist();
  updateWishlistUI();
  return idx === -1;
}

function isInWishlist(id) { return wishlist.some(i => i.id === id); }

function updateWishlistUI() {
  document.querySelectorAll('.wishlist-badge').forEach(b => b.textContent = wishlist.length);
  document.querySelectorAll('[data-wishlist-id]').forEach(btn => {
    const id = parseInt(btn.dataset.wishlistId);
    btn.classList.toggle('active', isInWishlist(id));
    const icon = btn.querySelector('i');
    if (icon) icon.className = isInWishlist(id) ? 'fas fa-heart' : 'far fa-heart';
  });
}

document.addEventListener('DOMContentLoaded', updateWishlistUI);

/* ═══════════════════════════════════════════════════
   INTERSECTION OBSERVER REVEAL
══════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(el => { if (el.isIntersecting) { el.target.classList.add('visible'); revealObserver.unobserve(el.target); } });
}, { threshold: 0.1 });

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
});

/* ═══════════════════════════════════════════════════
   ANIMATED COUNTERS
══════════════════════════════════════════════════ */
function animateCounter(el) {
  const target = parseInt(el.dataset.target || el.textContent);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const start = performance.now();
  function update(now) {
    const t = Math.min((now - start) / duration, 1);
    const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    el.textContent = Math.floor(ease * target).toLocaleString() + suffix;
    if (t < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(el => {
    if (el.isIntersecting) {
      el.target.querySelectorAll('.stat-number[data-target]').forEach(animateCounter);
      counterObserver.unobserve(el.target);
    }
  });
}, { threshold: 0.3 });

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.stats-grid, .stats-bar').forEach(el => counterObserver.observe(el));
});

/* ═══════════════════════════════════════════════════
   LIVE SEARCH
══════════════════════════════════════════════════ */
let searchTimeout;
function initSearch() {
  const searchInputs = document.querySelectorAll('.search-input');
  searchInputs.forEach(input => {
    const dropdown = input.parentElement?.querySelector('.search-dropdown');
    input.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      const q = e.target.value.trim();
      if (q.length < 2) { if (dropdown) dropdown.style.display = 'none'; return; }
      searchTimeout = setTimeout(() => fetchSearchResults(q, dropdown), 300);
    });
    input.addEventListener('blur', () => setTimeout(() => { if (dropdown) dropdown.style.display = 'none'; }, 200));
  });
}

async function fetchSearchResults(q, dropdown) {
  try {
    const res = await fetch(`${API_BASE}/products/search?q=${encodeURIComponent(q)}&limit=5`);
    const data = await res.json();
    if (!dropdown) return;
    if (!data.products?.length) { dropdown.style.display = 'none'; return; }
    dropdown.innerHTML = data.products.map(p =>
      `<a href="product-detail.html?id=${p.id}" class="search-result-item">
        <img src="${p.image_url || '../images/placeholder.jpg'}" alt="${p.name}">
        <div><div class="search-result-name">${p.name}</div><div class="search-result-price">₹${p.price.toLocaleString()}</div></div>
      </a>`).join('');
    dropdown.style.display = 'block';
  } catch { /* silently fail */ }
}

/* ═══════════════════════════════════════════════════
   COUNTDOWN TIMER
══════════════════════════════════════════════════ */
function startCountdown(targetDate) {
  function update() {
    const diff = targetDate - Date.now();
    if (diff <= 0) { clearInterval(interval); return; }
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    document.querySelectorAll('.countdown-hours').forEach(el => el.textContent = String(h).padStart(2, '0'));
    document.querySelectorAll('.countdown-mins').forEach(el => el.textContent = String(m).padStart(2, '0'));
    document.querySelectorAll('.countdown-secs').forEach(el => el.textContent = String(s).padStart(2, '0'));
  }
  const interval = setInterval(update, 1000);
  update();
}

/* ═══════════════════════════════════════════════════
   TABS
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tabs').forEach(tabGroup => {
    tabGroup.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const panels = tabGroup.closest('[data-tabs]') || tabGroup.parentElement;
        panels.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        document.getElementById(target)?.classList.add('active');
      });
    });
  });
});

/* ═══════════════════════════════════════════════════
   NEWSLETTER FORM
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]').value;
      try {
        await fetch(`${API_BASE}/newsletter`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
      } catch {}
      showToast('Welcome! Check your inbox for a surprise 🎉', 'success');
      form.reset();
    });
  });
});

/* ═══════════════════════════════════════════════════
   PRODUCT GALLERY (detail page)
══════════════════════════════════════════════════ */
function initProductGallery() {
  const mainImg = document.querySelector('.product-main-image img');
  const thumbs = document.querySelectorAll('.product-thumb');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      if (mainImg) mainImg.src = thumb.querySelector('img')?.src || '';
    });
  });
  // Zoom
  const mainWrapper = document.querySelector('.product-main-image');
  if (mainWrapper && mainImg) {
    mainWrapper.addEventListener('mousemove', (e) => {
      const rect = mainWrapper.getBoundingClientRect();
      const xPct = (e.clientX - rect.left) / rect.width * 100;
      const yPct = (e.clientY - rect.top) / rect.height * 100;
      mainImg.style.transformOrigin = `${xPct}% ${yPct}%`;
    });
    mainWrapper.addEventListener('mouseenter', () => mainImg.style.transform = 'scale(1.4)');
    mainWrapper.addEventListener('mouseleave', () => { mainImg.style.transform = ''; mainImg.style.transformOrigin = 'center center'; });
  }
}

/* ═══════════════════════════════════════════════════
   QUANTITY CONTROLS (detail page)
══════════════════════════════════════════════════ */
function initQtyControl(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const val = container.querySelector('.qty-val');
  container.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const delta = btn.classList.contains('qty-minus') ? -1 : 1;
      const current = parseInt(val.value || val.textContent) || 1;
      val.value = Math.max(1, Math.min(10, current + delta));
      if (val.tagName === 'SPAN') val.textContent = val.value;
    });
  });
}

/* ═══════════════════════════════════════════════════
   SIZE SELECTOR
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.size-grid, .size-selector')?.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
  document.querySelectorAll('.color-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      swatch.closest('.color-options')?.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
    });
  });
});

/* ═══════════════════════════════════════════════════
   PRICE RANGE
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const priceRange = document.getElementById('price-range');
  const priceDisplay = document.getElementById('price-display');
  if (priceRange && priceDisplay) {
    priceRange.addEventListener('input', () => {
      priceDisplay.textContent = `₹0 – ₹${Number(priceRange.value).toLocaleString()}`;
    });
  }
});

/* ═══════════════════════════════════════════════════
   SKELETON → PRODUCTS LOADER
══════════════════════════════════════════════════ */
async function loadProducts(containerId, params = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;
  // Show skeletons
  container.innerHTML = Array(8).fill(0).map(() => `
    <div class="skeleton-card">
      <div class="skeleton skeleton-image"></div>
      <div class="skeleton-body">
        <div class="skeleton skeleton-line w60"></div>
        <div class="skeleton skeleton-line w80"></div>
        <div class="skeleton skeleton-line w60"></div>
      </div>
    </div>`).join('');

  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/products?${query}`);
    const data = await res.json();
    renderProducts(container, data.products || data);
  } catch (err) {
    // Fallback mock data
    renderProducts(container, getMockProducts());
  }
}

function getMockProducts() {
  const cats = ['Men', 'Women', 'Kids', 'Sport'];
  const names = ['Classic Oxford Shirt', 'Floral Wrap Dress', 'Urban Slim Chinos', 'Premium Hoodie', 'Linen Blazer', 'Athleisure Joggers', 'Knit Cardigan', 'Tailored Trousers'];
  const brands = ['VOUGE', 'Ella', 'ZenWear', 'NovaSport'];
  return names.map((name, i) => ({
    id: i + 1,
    name,
    brand: brands[i % brands.length],
    price: Math.floor(Math.random() * 3000) + 499,
    original_price: Math.floor(Math.random() * 1000) + 3000,
    rating: (Math.random() * 1.5 + 3.5).toFixed(1),
    review_count: Math.floor(Math.random() * 200) + 12,
    image_url: `https://picsum.photos/seed/${i + 10}/400/530`,
    badge: i < 2 ? 'NEW' : i < 4 ? 'SALE' : null,
    category: cats[i % cats.length]
  }));
}

function renderProducts(container, products) {
  if (!products?.length) {
    container.innerHTML = '<p style="text-align:center;color:var(--text-muted);grid-column:1/-1;padding:3rem">No products found.</p>';
    return;
  }
  container.innerHTML = products.map(p => createProductCard(p)).join('');
  // Animate in
  container.querySelectorAll('.product-card').forEach((card, i) => {
    card.style.animationDelay = `${i * 0.06}s`;
    card.classList.add('fade-in-up');
  });
  updateWishlistUI();
}

function createProductCard(p) {
  const discount = p.original_price ? Math.round((1 - p.price / p.original_price) * 100) : 0;
  const stars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
  return `
  <div class="product-card">
    <div class="product-card-image">
      <a href="index.html?id=${p.id}">
        <img src="${p.image_url || 'images/placeholder.jpg'}" alt="${p.name}" loading="lazy">
      </a>
      ${p.badge ? `<span class="product-badge ${p.badge.toLowerCase()}">${p.badge}</span>` : ''}
      <div class="product-card-actions">
        <button class="product-action-btn" data-wishlist-id="${p.id}" onclick="handleWishlist(this, ${JSON.stringify(p).replace(/"/g, '&quot;')})">
          <i class="${isInWishlist(p.id) ? 'fas' : 'far'} fa-heart"></i>
        </button>
        <button class="product-action-btn" onclick="openQuickView(${p.id})" title="Quick View">
          <i class="far fa-eye"></i>
        </button>
        <button class="product-action-btn" onclick="shareProduct(${p.id})" title="Share">
          <i class="far fa-share-from-square"></i>
        </button>
      </div>
    </div>
    <div class="product-card-body">
      <div class="product-brand">${p.brand || ''}</div>
      <div class="product-name" title="${p.name}">${p.name}</div>
      <div class="product-rating">
        <span class="stars">${stars}</span>
        <span class="rating-count">(${p.review_count || 0})</span>
      </div>
      <div class="product-price">
        <span class="price-current">₹${p.price.toLocaleString()}</span>
        ${p.original_price ? `<span class="price-original">₹${p.original_price.toLocaleString()}</span>` : ''}
        ${discount > 0 ? `<span class="price-discount">${discount}% OFF</span>` : ''}
      </div>
      <button class="product-add-btn" onclick='addToCart(${JSON.stringify({id:p.id,name:p.name,price:p.price,image:p.image_url,size:"M",color:"Default"}).replace(/'/g,"&#39;")})'>
        <i class="fas fa-bag-shopping"></i> Add to Bag
      </button>
    </div>
  </div>`;
}

function handleWishlist(btn, product) {
  const added = toggleWishlist(product);
  btn.classList.toggle('active', added);
  const icon = btn.querySelector('i');
  if (icon) icon.className = added ? 'fas fa-heart' : 'far fa-heart';
}

function shareProduct(id) {
  if (navigator.share) {
    navigator.share({ title: 'Check this out on VOUGE', url: `${location.origin}/pages/product-detail.html?id=${id}` });
  } else {
    navigator.clipboard.writeText(`${location.origin}/pages/product-detail.html?id=${id}`);
    showToast('Link copied!', 'info');
  }
}

/* ═══════════════════════════════════════════════════
   QUICK VIEW MODAL
══════════════════════════════════════════════════ */
async function openQuickView(productId) {
  let p;
  try {
    const res = await fetch(`${API_BASE}/products/${productId}`);
    p = await res.json();
  } catch {
    p = getMockProducts().find(x => x.id === productId) || getMockProducts()[0];
    p.id = productId;
  }
  const overlay = document.getElementById('quick-view-modal');
  if (!overlay) return;
  const discount = p.original_price ? Math.round((1 - p.price / p.original_price) * 100) : 0;
  overlay.querySelector('.modal').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:0">
      <div style="border-radius:var(--radius-xl) 0 0 var(--radius-xl);overflow:hidden;background:#f0f0f0;aspect-ratio:3/4">
        <img src="${p.image_url || '../images/placeholder.jpg'}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover">
      </div>
      <div style="padding:2rem">
        <button onclick="document.getElementById('quick-view-modal').classList.remove('open')" style="float:right;background:none;border:none;font-size:1.25rem;cursor:pointer;color:var(--text)"><i class="fas fa-times"></i></button>
        <div class="product-brand" style="margin-top:0.5rem">${p.brand || 'VOUGE'}</div>
        <h2 style="font-family:var(--font-display);font-size:1.3rem;font-weight:700;margin:0.5rem 0 1rem">${p.name}</h2>
        <div class="product-price" style="margin-bottom:1.25rem">
          <span class="price-current" style="font-size:1.4rem;font-weight:800">₹${p.price.toLocaleString()}</span>
          ${p.original_price ? `<span class="price-original">₹${p.original_price.toLocaleString()}</span><span class="price-discount">${discount}% OFF</span>` : ''}
        </div>
        <div class="size-selector">
          <div class="selector-label">Select Size</div>
          <div class="size-grid">
            ${['XS','S','M','L','XL','XXL'].map(s => `<button class="size-btn${s==='M'?' active':''}">${s}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex;gap:0.75rem;margin-top:1.5rem">
          <button class="btn btn-primary" style="flex:1;justify-content:center" onclick='addToCart({id:${p.id},name:"${p.name}",price:${p.price},image:"${p.image_url}",size:"M",color:"Default"});document.getElementById("quick-view-modal").classList.remove("open")'>
            <i class="fas fa-bag-shopping"></i> Add to Bag
          </button>
          <a href="pages/product-detail.html?id=${p.id}" class="btn btn-ghost">View Details</a>
        </div>
      </div>
    </div>`;
  overlay.classList.add('open');
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('open'); }, { once: true });
}

/* ═══════════════════════════════════════════════════
   COUPON CODE
══════════════════════════════════════════════════ */
const VALID_COUPONS = { 'VOUGE20': 20, 'FASHION10': 10, 'NEWUSER15': 15 };

function applyCoupon(code) {
  const discount = VALID_COUPONS[code.toUpperCase()];
  if (discount) {
    showToast(`Coupon applied! ${discount}% off 🎉`, 'success');
    return discount;
  }
  showToast('Invalid coupon code', 'error');
  return 0;
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.coupon-apply-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (input) applyCoupon(input.value);
    });
  });
});

/* ═══════════════════════════════════════════════════
   AUTH FORMS
══════════════════════════════════════════════════ */
function validateEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function validatePassword(pw) { return pw.length >= 8; }

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email')?.value;
  const password = document.getElementById('login-password')?.value;
  if (!validateEmail(email)) { showToast('Please enter a valid email', 'error'); return; }
  if (!password) { showToast('Please enter your password', 'error'); return; }
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('vouge_token', data.access_token);
      localStorage.setItem('vouge_user', JSON.stringify(data.user));
      showToast('Welcome back!', 'success');
      setTimeout(() => window.location.href = 'index.html', 1200);
    } else {
      showToast(data.detail || 'Login failed', 'error');
    }
  } catch {
    showToast('Connection error. Please try again.', 'error');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name')?.value;
  const email = document.getElementById('reg-email')?.value;
  const password = document.getElementById('reg-password')?.value;
  if (!name?.trim()) { showToast('Name is required', 'error'); return; }
  if (!validateEmail(email)) { showToast('Please enter a valid email', 'error'); return; }
  if (!validatePassword(password)) { showToast('Password must be at least 8 characters', 'error'); return; }
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Account created! Please log in.', 'success');
      setTimeout(() => window.location.href = 'index.html', 1500);
    } else {
      showToast(data.detail || 'Registration failed', 'error');
    }
  } catch {
    showToast('Connection error. Please try again.', 'error');
  }
}

/* ═══════════════════════════════════════════════════
   RECENTLY VIEWED
══════════════════════════════════════════════════ */
function addToRecentlyViewed(product) {
  let rv = JSON.parse(localStorage.getItem('vouge_recently_viewed') || '[]');
  rv = rv.filter(p => p.id !== product.id);
  rv.unshift(product);
  rv = rv.slice(0, 8);
  localStorage.setItem('vouge_recently_viewed', JSON.stringify(rv));
}

function renderRecentlyViewed(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const rv = JSON.parse(localStorage.getItem('vouge_recently_viewed') || '[]');
  if (!rv.length) { container.closest('section')?.style.setProperty('display', 'none'); return; }
  container.innerHTML = rv.map(p => createProductCard(p)).join('');
}

/* ═══════════════════════════════════════════════════
   ORDER TRACKING
══════════════════════════════════════════════════ */
async function trackOrder(orderId) {
  try {
    const res = await fetch(`${API_BASE}/orders/track/${orderId}`);
    const data = await res.json();
    renderTracking(data);
  } catch {
    // Mock tracking
    renderTracking({
      order_id: orderId,
      status: 'shipped',
      steps: [
        { key: 'ordered', label: 'Order Placed', icon: 'fa-check', done: true },
        { key: 'confirmed', label: 'Confirmed', icon: 'fa-clipboard-check', done: true },
        { key: 'packed', label: 'Packed', icon: 'fa-box', done: true },
        { key: 'shipped', label: 'Shipped', icon: 'fa-truck', done: true, active: true },
        { key: 'delivered', label: 'Delivered', icon: 'fa-home', done: false }
      ]
    });
  }
}

function renderTracking(data) {
  const container = document.getElementById('tracking-steps');
  if (!container) return;
  const steps = data.steps || [];
  const doneCount = steps.filter(s => s.done).length;
  const pct = steps.length > 1 ? ((doneCount - 1) / (steps.length - 1)) * 100 : 0;
  container.innerHTML = `
    <div class="tracking-steps" style="position:relative">
      <div class="tracking-steps" style="display:flex;align-items:center;justify-content:space-between;position:relative;padding:0 1rem">
        <div style="position:absolute;top:24px;left:calc(1rem + 24px);right:calc(1rem + 24px);height:2px;background:var(--border);z-index:0">
          <div style="width:${pct}%;height:100%;background:var(--accent);transition:width 1s ease"></div>
        </div>
        ${steps.map(step => `
          <div class="tracking-step ${step.done ? 'done' : ''} ${step.active ? 'active' : ''}">
            <div class="tracking-step-icon"><i class="fas ${step.icon}"></i></div>
            <div class="tracking-step-label">${step.label}</div>
          </div>`).join('')}
      </div>
    </div>`;
}

/* ═══════════════════════════════════════════════════
   SHOP FILTERS
══════════════════════════════════════════════════ */
function initShopFilters() {
  const filterForm = document.getElementById('filter-form');
  if (!filterForm) return;
  filterForm.addEventListener('change', debounce(applyFilters, 400));
}

function applyFilters() {
  const params = {};
  const category = document.getElementById('filter-category')?.value;
  const sort = document.getElementById('sort-select')?.value;
  const priceMax = document.getElementById('price-range')?.value;
  const search = document.getElementById('shop-search')?.value;
  if (category && category !== 'all') params.category = category;
  if (sort) params.sort = sort;
  if (priceMax) params.price_max = priceMax;
  if (search) params.search = search;
  loadProducts('products-grid', params);
}

function debounce(fn, delay) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}

/* ═══════════════════════════════════════════════════
   INIT ON LOAD
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initSearch();
  initShopFilters();

  // Set active nav link
  const path = window.location.pathname;
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') && path.includes(a.getAttribute('href').replace('../', '').replace('.html', ''))) {
      a.classList.add('active');
    }
  });

  // Start countdown if present (ends in 4 hours)
  if (document.querySelector('.countdown')) {
    startCountdown(Date.now() + 4 * 3600000);
  }
});