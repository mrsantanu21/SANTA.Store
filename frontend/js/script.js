/* ========================================================
   script.js — SANTA. Shared JavaScript
   ======================================================== */

const API_BASE = '/api';
const firebaseDepsPromise = import('../firebase-config.js')
  .then(({ db, firebaseFirestore }) => ({ db, firebaseFirestore }))
  .catch(() => null);

/* ── Cart State ─────────────────────────────────────────── */
function getCart() {
  try { return JSON.parse(localStorage.getItem('santa_cart') || '{}'); }
  catch { return {}; }
}
function saveCart(cart) {
  localStorage.setItem('santa_cart', JSON.stringify(cart));
  updateCartUI();
}
function addToCart(product) {
  const cart = getCart();
  if (cart[product.id]) {
    cart[product.id].quantity += 1;
  } else {
    cart[product.id] = { ...product, quantity: 1 };
  }
  saveCart(cart);
  openCartDrawer();
  showToast(`${product.name} added to cart`);
}
function removeFromCart(id) {
  const cart = getCart();
  delete cart[id];
  saveCart(cart);
}
function updateQty(id, delta) {
  const cart = getCart();
  if (!cart[id]) return;
  cart[id].quantity += delta;
  if (cart[id].quantity <= 0) delete cart[id];
  saveCart(cart);
}
function getCartTotal() {
  const cart = getCart();
  return Object.values(cart).reduce((sum, item) => sum + item.price * item.quantity, 0);
}
function getCartCount() {
  const cart = getCart();
  return Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
}

/* ── Cart UI ────────────────────────────────────────────── */
function updateCartUI() {
  const count = getCartCount();
  document.querySelectorAll('.cart-badge').forEach(el => {
    el.textContent = count;
    el.style.display = count ? 'flex' : 'none';
  });
  renderCartDrawer();
}

function renderCartDrawer() {
  const items = document.getElementById('cart-items');
  const footer = document.getElementById('cart-footer');
  if (!items) return;
  const cart = getCart();
  const entries = Object.values(cart);
  if (!entries.length) {
    items.innerHTML = `
      <div class="cart-drawer__empty">
        <iconify-icon icon="lucide:shopping-bag"></iconify-icon>
        <p style="font-weight:600;margin-bottom:.5rem">Your cart is empty</p>
        <p style="font-size:.8rem;color:var(--muted)">Add some luxury to your life.</p>
      </div>`;
    if (footer) footer.style.display = 'none';
    return;
  }
  if (footer) footer.style.display = 'block';
  items.innerHTML = entries.map(item => `
    <div class="cart-item">
      <img class="cart-item__img" src="${item.image_url || ''}" alt="${item.name}">
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        <div class="cart-item__price">$${item.price.toFixed(2)}</div>
        <div class="cart-item__qty">
          <button onclick="updateQty('${item.id}',-1)">−</button>
          <span>${item.quantity}</span>
          <button onclick="updateQty('${item.id}',1)">+</button>
        </div>
      </div>
      <button class="cart-item__remove" onclick="removeFromCart('${item.id}')">
        <iconify-icon icon="lucide:x"></iconify-icon>
      </button>
    </div>`).join('');
  const totalEl = document.getElementById('cart-total-price');
  if (totalEl) totalEl.textContent = `$${getCartTotal().toFixed(2)}`;
}

/* ── Cart Drawer Open/Close ─────────────────────────────── */
function openCartDrawer() {
  document.getElementById('cart-drawer')?.classList.add('open');
  document.getElementById('drawer-overlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCartDrawer() {
  document.getElementById('cart-drawer')?.classList.remove('open');
  document.getElementById('drawer-overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

/* ── About Drawer Open/Close ────────────────────────────── */
function openAboutDrawer() {
  document.getElementById('about-drawer')?.classList.add('open');
  document.getElementById('drawer-overlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeAboutDrawer() {
  document.getElementById('about-drawer')?.classList.remove('open');
  document.getElementById('drawer-overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

/* ── Toast ──────────────────────────────────────────────── */
function showToast(msg) {
  let toast = document.getElementById('santa-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'santa-toast';
    toast.style.cssText = `
      position:fixed;bottom:6rem;left:50%;transform:translateX(-50%) translateY(20px);
      background:#fff;color:#000;padding:.75rem 1.5rem;border-radius:9999px;
      font-weight:600;font-size:.85rem;z-index:9999;opacity:0;
      transition:all .3s ease;white-space:nowrap;`;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
  }, 2500);
}

/* ── Scroll Animations ──────────────────────────────────── */
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

/* ── Chat ───────────────────────────────────────────────── */
function initChat() {
  const fab = document.getElementById('chat-fab');
  const win = document.getElementById('chat-window');
  const closeBtn = document.getElementById('chat-close');
  const sendBtn = document.getElementById('chat-send');
  const input = document.getElementById('chat-input');
  const messages = document.getElementById('chat-messages');
  if (!fab || !win) return;

  fab.addEventListener('click', () => {
    win.classList.toggle('open');
    if (win.classList.contains('open') && messages.children.length === 0) {
      appendBotMessage("Good day. I am SANTA.'s AI Concierge — at your service. How may I assist you today?");
    }
  });
  closeBtn?.addEventListener('click', () => win.classList.remove('open'));

  async function sendMessage() {
    const msg = input.value.trim();
    if (!msg) return;
    input.value = '';
    appendUserMessage(msg);
    const typing = appendTyping();
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ message: msg })
      });
      const data = await res.json();
      typing.remove();
      appendBotMessage(data.reply);
    } catch {
      typing.remove();
      appendBotMessage("Apologies — our concierge line is momentarily unavailable. Please try again shortly.");
    }
  }

  sendBtn?.addEventListener('click', sendMessage);
  input?.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });

  function appendUserMessage(text) {
    const el = document.createElement('div');
    el.className = 'chat-bubble chat-bubble--user';
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  }
  function appendBotMessage(text) {
    const el = document.createElement('div');
    el.className = 'chat-bubble chat-bubble--bot';
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  }
  function appendTyping() {
    const el = document.createElement('div');
    el.className = 'chat-typing';
    el.innerHTML = '<span></span><span></span><span></span>';
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
    return el;
  }
}

/* ── Wishlist Toggle ────────────────────────────────────── */
function initWishlist() {
  document.querySelectorAll('.product-card__wish').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const icon = btn.querySelector('iconify-icon');
      if (icon) icon.setAttribute('icon', btn.classList.contains('active') ? 'lucide:heart' : 'lucide:heart');
    });
  });
}

/* ── Product Filter (index.html) ────────────────────────── */
function initFilters() {
  const btns = document.querySelectorAll('[data-filter]');
  if (!btns.length) return;
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => { b.style.background = '#f4f4f5'; b.style.color = '#000'; });
      btn.style.background = '#000';
      btn.style.color = '#fff';
      const cat = btn.dataset.filter;
      document.querySelectorAll('[data-category]').forEach(card => {
        card.style.display = (cat === 'all' || card.dataset.category === cat) ? '' : 'none';
      });
    });
  });
}

/* ── Firebase Home Data (index.html) ─────────────────────── */
function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function normalizePrice(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function badgeMarkup(badge) {
  const map = {
    'Best Seller': '<div class="absolute top-4 left-4 z-20 px-2 py-1 bg-black text-white text-xs font-bold rounded shadow-sm">Best Seller</div>',
    'Sold Out': '<div class="absolute top-4 left-4 z-20 px-2 py-1 bg-black text-white text-xs font-bold rounded shadow-sm">Sold Out</div>',
    '3D View': '<div class="absolute top-4 left-4 z-20 px-2 py-1 bg-[#e1ff00] text-black text-xs font-bold rounded shadow-sm flex items-center gap-1"><iconify-icon icon="lucide:box"></iconify-icon> 3D View</div>',
    'New': '<div class="absolute top-4 left-4 z-20 px-2 py-1 bg-white/80 backdrop-blur text-xs font-bold rounded shadow-sm">New</div>'
  };
  return map[badge] || '';
}

function renderProducts(products) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  if (!products.length) {
    grid.innerHTML = '<div class="col-span-full text-center text-zinc-500 py-10">No products yet.</div>';
    return;
  }

  grid.innerHTML = products.map((product) => {
    const id = escapeHtml(product.id || '');
    const name = escapeHtml(product.name || 'Untitled Product');
    const category = escapeHtml(product.category || 'General');
    const price = normalizePrice(product.price);
    const image = escapeHtml(product.imageUrl || product.image_url || '');
    const description = escapeHtml(product.description || '');
    const badge = badgeMarkup(product.badge);
    const soldOut = product.badge === 'Sold Out';

    return `
      <div class="group relative product-card" data-category="${category}">
        <div class="relative bg-zinc-100 aspect-[4/5] rounded-2xl overflow-hidden mb-4">
          ${badge}
          <button class="product-card__wish absolute top-4 right-4 z-20 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm text-zinc-400 hover:text-red-500 transition-colors">
            <iconify-icon icon="lucide:heart"></iconify-icon>
          </button>
          <img src="${image}" alt="${name}" class="w-full h-full object-cover object-center ${soldOut ? 'opacity-60 grayscale' : ''} group-hover:scale-105 transition-transform duration-500">
          <div class="absolute inset-x-4 bottom-4 z-20 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <button class="product-quick-add w-full py-3 ${soldOut ? 'bg-white border border-zinc-200 text-black' : 'bg-black text-white'} font-medium rounded-xl hover:bg-zinc-800 transition-colors shadow-lg"
              data-id="${id}"
              data-name="${name}"
              data-price="${price}"
              data-image="${image}">
              ${soldOut ? 'Notify Me' : 'Quick Add'}
            </button>
          </div>
        </div>
        <a href="#product-${id}" class="block" title="${description}">
          <div class="flex justify-between items-start ${soldOut ? 'opacity-60' : ''}">
            <div>
              <h4 class="font-bold text-lg mb-1">${name}</h4>
              <p class="text-zinc-500 text-sm">${category}</p>
            </div>
            <span class="font-display font-bold text-lg">$${price.toFixed(2)}</span>
          </div>
        </a>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.product-quick-add').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.id;
      const name = button.dataset.name;
      const price = Number(button.dataset.price);
      const image = button.dataset.image;
      if (!id || !name || !Number.isFinite(price)) return;
      addToCart({ id, name, price, image_url: image });
    });
  });
}

function formatJournalDate(dateValue) {
  if (!dateValue) return '';
  const date = dateValue?.toDate ? dateValue.toDate() : new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function renderJournals(journals) {
  const grid = document.getElementById('journals-grid');
  if (!grid) return;
  if (!journals.length) {
    grid.innerHTML = '<div class="col-span-full text-center text-zinc-500 py-10">No journal entries yet.</div>';
    return;
  }
  grid.innerHTML = journals.map((journal, index) => {
    const title = escapeHtml(journal.title || 'Untitled Journal');
    const category = escapeHtml(journal.category || 'General');
    const date = escapeHtml(formatJournalDate(journal.date));
    const image = escapeHtml(journal.coverImageUrl || journal.imageUrl || '');
    return `
      <article class="journal-card group cursor-pointer fade-in" style="animation-delay: ${index * 0.1}s">
        <div class="overflow-hidden rounded-2xl mb-6 relative aspect-[4/3]">
          <img src="${image}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="${title}">
          <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
            <span class="btn btn--accent translate-y-4 group-hover:translate-y-0 transition-transform duration-500">Read More</span>
          </div>
        </div>
        <div class="flex items-center gap-4 text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">
          <span>${category}</span>
          <span class="w-1 h-1 bg-zinc-700 rounded-full"></span>
          <span>${date}</span>
        </div>
        <h3 class="text-xl font-display font-bold mb-3 group-hover:text-[var(--accent)] transition-colors">${title}</h3>
      </article>
    `;
  }).join('');
}

async function initIndexFirebaseData() {
  if (!document.getElementById('products-grid') || !document.getElementById('journals-grid')) return;
  const deps = await firebaseDepsPromise;
  if (!deps) {
    console.warn('Firebase config was not loaded.');
    return;
  }

  const { db, firebaseFirestore } = deps;
  const { collection, onSnapshot } = firebaseFirestore;

  onSnapshot(collection(db, 'products'), (snapshot) => {
    const products = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    renderProducts(products);
    initFilters();
    initWishlist();
  });

  onSnapshot(collection(db, 'journals'), (snapshot) => {
    const journals = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    renderJournals(journals);
    initScrollAnimations();
  });
}

/* ── Init ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  initScrollAnimations();
  initChat();
  initWishlist();
  initFilters();
  initIndexFirebaseData();

  // Cart icon open drawer
  document.getElementById('btn-cart')?.addEventListener('click', openCartDrawer);
  document.getElementById('drawer-overlay')?.addEventListener('click', () => {
    closeCartDrawer();
    closeAboutDrawer();
  });
  document.getElementById('cart-drawer-close')?.addEventListener('click', closeCartDrawer);

  // About drawer
  document.getElementById('nav-about-trigger')?.addEventListener('click', (e) => {
    e.preventDefault();
    openAboutDrawer();
  });
  document.getElementById('about-drawer-close')?.addEventListener('click', closeAboutDrawer);
});

/* ── Custom Cursor ──────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const cursorDot = document.getElementById('cursor-dot');
  const cursorBorder = document.getElementById('cursor-border');

  let mouseX = 0; let mouseY = 0;
  let dotX = 0; let dotY = 0;
  let borderX = 0; let borderY = 0;

  window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
  });

  const interactiveElements = document.querySelectorAll("a, button, img, input, textarea, select");
  interactiveElements.forEach((el) => {
      el.addEventListener("mouseenter", () => cursorBorder?.classList.add("hovering"));
      el.addEventListener("mouseleave", () => cursorBorder?.classList.remove("hovering"));
  });

  const animateCursor = () => {
      dotX += (mouseX - dotX) * 0.2;
      dotY += (mouseY - dotY) * 0.2;
      borderX += (mouseX - borderX) * 0.1;
      borderY += (mouseY - borderY) * 0.1;

      if (cursorDot) {
          cursorDot.style.left = `${dotX}px`;
          cursorDot.style.top = `${dotY}px`;
      }
      if (cursorBorder) {
          cursorBorder.style.left = `${borderX}px`;
          cursorBorder.style.top = `${borderY}px`;
      }
      requestAnimationFrame(animateCursor);
  };
  requestAnimationFrame(animateCursor);
});
