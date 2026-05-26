const products = [
  {
    id: 'charizard',
    name: 'Charizard GX',
    rarity: 'Ultra Rare',
    condition: 'PSA 10-ready',
    price: 249,
    set: 'GX',
    description: 'Mint condition and limited edition with a bold display-ready finish.',
    image:
      'https://images.unsplash.com/photo-1613771404784-3a5686aa7f76?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'pikachu',
    name: 'Pikachu VMAX',
    rarity: 'Rare',
    condition: 'NM',
    price: 179,
    set: 'VMAX',
    description: 'Bright foil artwork, strong demand, and a perfect staple for collectors.',
    image:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'umbreon',
    name: 'Umbreon VSTAR',
    rarity: 'Rare',
    condition: 'NM',
    price: 164,
    set: 'VSTAR',
    description: 'Dark-hued card with collector appeal and sharp finishing.',
    image:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'dragonite',
    name: 'Dragonite EX',
    rarity: 'Rare',
    condition: 'EX',
    price: 138,
    set: 'EX',
    description: 'Classic powerhouse favorite with solid condition and attractive packaging.',
    image:
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'starter-set',
    name: 'Pokémon TCG Starter Set',
    rarity: 'Common',
    condition: 'NM',
    price: 42,
    set: 'Starter',
    description: 'A great entry bundle for new collectors and gift-ready opening.',
    image:
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'shadowless-eevee',
    name: 'Shadowless Eevee Pack',
    rarity: 'Rare',
    condition: 'Collector',
    price: 96,
    set: 'Vintage',
    description: 'Vintage-inspired selection with collector notes and premium presentation.',
    image:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'feraligatr-deck',
    name: 'Feraligatr Battle Deck',
    rarity: 'Common',
    condition: 'EX',
    price: 84,
    set: 'Battle',
    description: 'High-impact deck setup with a showcase-ready sleeve set and bonus goodies.',
    image:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=700&q=80'
  }
];

const state = {
  cart: {},
  filters: {
    search: '',
    rarity: 'all',
    condition: 'all',
    sort: 'default'
  }
};

const productGrid = document.getElementById('productGrid');
const emptyState = document.getElementById('emptyState');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');
const cartPanel = document.getElementById('cartPanel');
const cartOverlay = document.getElementById('cartOverlay');
const sellerForm = document.getElementById('sellerForm');
const sellerStatus = document.getElementById('sellerStatus');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutMessage = document.getElementById('checkoutMessage');
const checkoutOrderSummary = document.getElementById('checkoutOrderSummary');
const productCount = document.getElementById('productCount');

const searchInput = document.getElementById('searchInput');
const rarityFilter = document.getElementById('rarityFilter');
const conditionFilter = document.getElementById('conditionFilter');
const sortFilter = document.getElementById('sortFilter');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
});

function formatCurrency(value) {
  return currency.format(value);
}

function getVisibleProducts() {
  const query = state.filters.search.trim().toLowerCase();
  return products
    .filter((product) => {
      const matchesSearch =
        !query ||
        [product.name, product.set, product.description].some((field) =>
          field.toLowerCase().includes(query)
        );
      const matchesRarity = state.filters.rarity === 'all' || product.rarity === state.filters.rarity;
      const matchesCondition =
        state.filters.condition === 'all' || product.condition === state.filters.condition;
      return matchesSearch && matchesRarity && matchesCondition;
    })
    .sort((a, b) => {
      if (state.filters.sort === 'price-asc') return a.price - b.price;
      if (state.filters.sort === 'price-desc') return b.price - a.price;
      return 0;
    });
}

function renderProducts() {
  const visible = getVisibleProducts();
  productCount.textContent = `Showing ${visible.length} card${visible.length === 1 ? '' : 's'}`;

  if (!visible.length) {
    productGrid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  productGrid.innerHTML = visible
    .map(
      (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" />
          <div class="product-info">
            <p class="eyebrow">${product.rarity}</p>
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <div class="product-meta">
              <span>${product.condition}</span>
              <span>${product.set}</span>
            </div>
            <div class="product-actions">
              <span class="price">${formatCurrency(product.price)}</span>
              <button type="button" class="btn btn-primary" data-add-id="${product.id}">Add to cart</button>
            </div>
          </div>
        </article>
      `
    )
    .join('');
}

function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  renderCart();
}

function updateCartItem(id, amount) {
  const nextQty = (state.cart[id] || 0) + amount;
  if (nextQty <= 0) {
    delete state.cart[id];
  } else {
    state.cart[id] = nextQty;
  }
  renderCart();
}

function getCartItems() {
  return Object.entries(state.cart)
    .map(([id, qty]) => {
      const product = products.find((item) => item.id === id);
      return product ? { ...product, qty } : null;
    })
    .filter(Boolean);
}

function renderCart() {
  const items = getCartItems();
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);

  cartCount.textContent = totalItems;
  cartTotal.textContent = formatCurrency(total);
  checkoutBtn.disabled = items.length === 0;

  if (!items.length) {
    cartItems.innerHTML = '<p class="cart-item">Your cart is empty. Add a few cards to begin checkout.</p>';
    return;
  }

  cartItems.innerHTML = items
    .map(
      (item) => `
        <div class="cart-item">
          <div class="cart-item-head">
            <div>
              <strong>${item.name}</strong>
              <p>${item.condition} • ${item.set}</p>
            </div>
            <strong>${formatCurrency(item.price * item.qty)}</strong>
          </div>
          <div class="cart-item-actions">
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-cart-minus="${item.id}">−</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn" data-cart-plus="${item.id}">+</button>
            </div>
            <button type="button" class="btn btn-secondary" data-cart-remove="${item.id}">Remove</button>
          </div>
        </div>
      `
    )
    .join('');

  checkoutOrderSummary.innerHTML = `
    <p><strong>Order summary</strong></p>
    ${items
      .map(
        (item) => `
        <div class="checkout-summary-row">
          <span>${item.name} × ${item.qty}</span>
          <span>${formatCurrency(item.price * item.qty)}</span>
        </div>
      `
      )
      .join('')}
    <div class="checkout-summary-row">
      <strong>Total</strong>
      <strong>${formatCurrency(total)}</strong>
    </div>
  `;
}

function openCart() {
  cartPanel.classList.remove('hidden');
  cartOverlay.classList.remove('hidden');
  cartPanel.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartPanel.classList.add('hidden');
  cartOverlay.classList.add('hidden');
  cartPanel.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function openCheckout() {
  if (!Object.keys(state.cart).length) {
    return;
  }
  renderCart();
  checkoutModal.classList.remove('hidden');
  checkoutMessage.textContent = '';
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  checkoutModal.classList.add('hidden');
  document.body.style.overflow = '';
}

function handleSellerSubmission(event) {
  event.preventDefault();
  const formData = new FormData(sellerForm);
  const cardName = formData.get('cardName')?.toString().trim();
  const set = formData.get('set')?.toString().trim();
  const condition = formData.get('condition')?.toString().trim();
  const rarity = formData.get('rarity')?.toString().trim();
  const price = Number(formData.get('price'));
  const sellerEmail = formData.get('sellerEmail')?.toString().trim();
  const notes = formData.get('notes')?.toString().trim() || 'Seller listing added from the marketplace form.';

  if (!cardName || !set || !condition || !rarity || !sellerEmail || !price) {
    sellerStatus.textContent = 'Please complete every required field before submitting.';
    return;
  }

  products.unshift({
    id: `seller-${Date.now()}`,
    name: cardName,
    rarity,
    condition,
    price,
    set,
    description: notes,
    image:
      'https://images.unsplash.com/photo-1559582798-8e2f4f77fef8?auto=format&fit=crop&w=700&q=80'
  });

  sellerStatus.textContent = `Thanks! ${cardName} is now listed for sale and available to collectors.`;
  sellerForm.reset();
  renderProducts();
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  const formData = new FormData(checkoutForm);
  const name = formData.get('name')?.toString().trim();
  const email = formData.get('email')?.toString().trim();

  if (!name || !email) {
    checkoutMessage.textContent = 'Please provide your name and email to complete the order.';
    return;
  }

  checkoutMessage.textContent = `Order confirmed for ${name}! A confirmation email will be sent to ${email}.`;
  state.cart = {};
  renderCart();
  checkoutForm.reset();
  closeCheckout();
  closeCart();
}

searchInput.addEventListener('input', (event) => {
  state.filters.search = event.target.value;
  renderProducts();
});

[rarityFilter, conditionFilter, sortFilter].forEach((element) => {
  element.addEventListener('change', (event) => {
    state.filters[element.id.replace('Filter', '')] = event.target.value;
    renderProducts();
  });
});

clearFiltersBtn.addEventListener('click', () => {
  state.filters = { search: '', rarity: 'all', condition: 'all', sort: 'default' };
  searchInput.value = '';
  rarityFilter.value = 'all';
  conditionFilter.value = 'all';
  sortFilter.value = 'default';
  renderProducts();
});

productGrid.addEventListener('click', (event) => {
  const target = event.target;
  const addId = target.getAttribute('data-add-id');
  if (addId) {
    addToCart(addId);
  }
});

cartItems.addEventListener('click', (event) => {
  const target = event.target;
  const id = target.getAttribute('data-cart-minus') || target.getAttribute('data-cart-plus') || target.getAttribute('data-cart-remove');

  if (target.hasAttribute('data-cart-minus')) {
    updateCartItem(id, -1);
  }

  if (target.hasAttribute('data-cart-plus')) {
    updateCartItem(id, 1);
  }

  if (target.hasAttribute('data-cart-remove')) {
    delete state.cart[id];
    renderCart();
  }
});

document.getElementById('cartToggle').addEventListener('click', openCart);
document.getElementById('closeCartBtn').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
document.getElementById('checkoutBtn').addEventListener('click', openCheckout);
document.getElementById('closeModalBtn').addEventListener('click', closeCheckout);
document.getElementById('cancelCheckoutBtn').addEventListener('click', closeCheckout);

sellerForm.addEventListener('submit', handleSellerSubmission);
checkoutForm.addEventListener('submit', handleCheckoutSubmit);

document.querySelectorAll('[data-product-id]').forEach((button) => {
  button.addEventListener('click', () => addToCart(button.dataset.productId));
});

renderProducts();
renderCart();
