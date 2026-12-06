// Store Profile & Grouped Menu Sections JavaScript Logic

let currentStore = null;
window.currentStoreProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('storeViewContainer');
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const action = urlParams.get('action');
  const storeId = urlParams.get('id');

  if (action === 'create') {
    renderCreateStoreForm();
  } else if (storeId) {
    loadStoreProfile(storeId);
  } else {
    renderCreateStoreForm();
  }
});

function addStoreProductToCart(productId) {
  const p = window.currentStoreProducts.find(item => item.id === productId);
  if (p && currentStore) {
    addToCart({ id: currentStore.id, name: currentStore.name, delivery_fee: currentStore.delivery_fee }, p);
  }
}

// Render Store Creation Application Form
function renderCreateStoreForm() {
  const container = document.getElementById('storeViewContainer');
  container.innerHTML = `
    <div class="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 sm:p-8">
      <div class="mb-6 pb-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900" data-i18n="open_store">Ouvrir votre Boutique / Commerce à Bouskoura</h1>
          <p class="text-xs text-slate-500 mt-1">Rejoignez les commerçants, restaurants, pharmacies, librairies et imprimeurs de Bouskoura</p>
        </div>
        <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-2xl">
          <i class="fa-solid fa-store"></i>
        </div>
      </div>

      <form id="createStoreForm" enctype="multipart/form-data" class="space-y-5">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Nom du Commerce / Boutique / Pharmacie / Imprimerie *</label>
          <input type="text" name="name" required placeholder="ex: PrintExpress Custom & Design" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium">
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Catégorie de Commerce *</label>
            <select name="category_type" required class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800">
              <option value="food">🍔 Food & Restaurants (Snacks, Pizza, Fait Maison)</option>
              <option value="grocery">🛒 Épicerie & Hanout (Supermarché, Boucherie, Fruits)</option>
              <option value="pharmacy">💊 Pharmacie & Parapharmacie (Cosmétiques, Soins)</option>
              <option value="books">📚 Librairie & Papeterie (Fournitures, Livres)</option>
              <option value="custom-print">🖨️ Imprimerie & Custom Print (T-Shirts, Mugs, Banderoles)</option>
              <option value="retail">🛍️ E-commerce & Retail (Mode, Gadgets, Parfum)</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Quartier à Bouskoura *</label>
            <select name="neighborhood" required class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800">
              <option value="Ville Verte">Ville Verte</option>
              <option value="Bouskoura Centre">Bouskoura Centre</option>
              <option value="Victoria">Victoria</option>
              <option value="Ennassr">Ennassr</option>
              <option value="Oulad Saleh">Oulad Saleh</option>
              <option value="Bouskoura Forêt">Bouskoura Forêt</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Téléphone de contact *</label>
            <input type="text" name="phone" required placeholder="ex: 0661234567" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium">
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Frais de livraison (MAD)</label>
            <input type="number" step="1" name="delivery_fee" value="10" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium">
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Description du Commerce</label>
          <textarea name="description" rows="3" placeholder="Présentez vos spécialités, horaires et services..." class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"></textarea>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Logo / Image du commerce</label>
          <input type="file" name="images" accept="image/*" class="w-full text-xs text-slate-500">
        </div>

        <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-md transition text-sm">
          Soumettre la création de boutique
        </button>
      </form>
    </div>
  `;

  document.getElementById('createStoreForm').addEventListener('submit', handleCreateStoreSubmit);
}

async function handleCreateStoreSubmit(e) {
  e.preventDefault();
  if (!currentUser) {
    showAlert('Veuillez vous connecter pour créer une boutique.', 'error');
    setTimeout(() => { window.location.href = '/login.html'; }, 1000);
    return;
  }

  const formData = new FormData(e.target);
  try {
    const res = await fetch('/api/stores', { method: 'POST', body: formData });
    const data = await res.json();
    if (data.success) {
      showAlert('Boutique créée avec succès !', 'success');
      setTimeout(() => { window.location.href = `/store.html?id=${data.storeId}`; }, 1200);
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la création de la boutique.', 'error');
  }
}

// Load Store Profile with Grouped Menu Sections & Products
async function loadStoreProfile(storeId) {
  const container = document.getElementById('storeViewContainer');

  try {
    const res = await fetch(`/api/stores/${storeId}`);
    const data = await res.json();

    if (!data.success) {
      container.innerHTML = `<div class="text-center py-16 text-red-500 font-semibold">${data.message || 'Boutique introuvable.'}</div>`;
      return;
    }

    currentStore = data.store;
    const products = data.products;
    window.currentStoreProducts = products;
    const isOwner = currentUser && (currentUser.id === currentStore.owner_id || currentUser.role === 'admin');

    const logo = currentStore.logo || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200';

    // Group products by menu section (Pizzas, Tacos, Burgers, Boissons, etc.)
    const groupedProducts = {};
    products.forEach(p => {
      const section = (p.condition_type && p.condition_type !== 'Neuf' && p.condition_type !== 'Occasion')
        ? p.condition_type
        : 'Menu Principal';
      if (!groupedProducts[section]) groupedProducts[section] = [];
      groupedProducts[section].push(p);
    });

    const sectionNames = Object.keys(groupedProducts);

    container.innerHTML = `
      <!-- Store Hero Banner Header -->
      <div class="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div class="h-32 sm:h-44 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-900 relative"></div>
        <div class="px-6 pb-6 pt-4 relative">
          <div class="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
            <img src="${logo}" class="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-white shadow-lg bg-white shrink-0">

            <div class="flex items-center space-x-2 shrink-0">
              ${isOwner ? `
                <button onclick="openAddProductModal()" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow transition flex items-center space-x-1">
                  <i class="fa-solid fa-plus-circle me-1"></i> Ajouter un produit / plat
                </button>
              ` : ''}
              <span class="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-3 py-2 rounded-xl">
                ${t('delivery')}: ${parseFloat(currentStore.delivery_fee).toFixed(0)} MAD
              </span>
            </div>
          </div>

          <div>
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <h1 class="text-2xl sm:text-3xl font-black text-slate-900">${currentStore.name}</h1>
              ${currentStore.is_verified ? `<span class="bg-emerald-600 text-white text-xs px-2.5 py-0.5 rounded-md font-bold flex items-center"><i class="fa-solid fa-circle-check me-1"></i> ${t('verified')}</span>` : ''}
            </div>
            <p class="text-xs sm:text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-3">
              <span><i class="fa-solid fa-location-dot text-emerald-600 me-1"></i> ${currentStore.neighborhood}, Bouskoura</span>
              <span><i class="fa-solid fa-phone text-slate-400 me-1"></i> ${currentStore.phone}</span>
            </p>
            ${currentStore.description ? `<p class="text-xs text-slate-600 mt-2 max-w-2xl leading-relaxed">${currentStore.description}</p>` : ''}
          </div>
        </div>
      </div>

      <!-- Quick Menu Section Navigation Filter Pills -->
      ${sectionNames.length > 1 ? `
        <div class="flex overflow-x-auto space-x-2 pb-4 mb-6 scrollbar-none">
          ${sectionNames.map(s => `
            <a href="#section-${s.replace(/\s+/g, '-')}" class="bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs px-4 py-2 rounded-xl border border-slate-200 transition shrink-0 shadow-xs">
              ${s} (${groupedProducts[s].length})
            </a>
          `).join('')}
        </div>
      ` : ''}

      ${products.length === 0 ? `
        <div class="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <i class="fa-solid fa-basket-shopping text-4xl text-slate-300 mb-2"></i>
          <p class="text-sm font-semibold text-slate-600">Aucun produit au menu pour le moment.</p>
        </div>
      ` : `
        <div class="space-y-10">
          ${sectionNames.map(sName => `
            <div id="section-${sName.replace(/\s+/g, '-')}" class="scroll-mt-20">
              <h3 class="text-lg font-black text-slate-900 mb-4 pb-2 border-b border-slate-200 flex items-center">
                <span class="w-3 h-3 rounded-full bg-emerald-600 me-2.5"></span> ${sName}
              </h3>

              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                ${groupedProducts[sName].map(p => `
                  <div class="bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-slate-200 overflow-hidden flex flex-col justify-between p-4">
                    <div>
                      <img src="${(p.images && p.images.length > 0) ? p.images[0] : 'https://via.placeholder.com/300'}" class="w-full aspect-[4/3] rounded-xl object-cover mb-3">
                      <h3 class="font-bold text-slate-800 text-base line-clamp-1">${p.title}</h3>
                      <p class="text-xs text-slate-500 line-clamp-2 mt-1 mb-2">${p.description}</p>

                      ${p.options && p.options.length > 0 ? `
                        <div class="mt-2 flex flex-wrap gap-1 mb-3">
                          ${p.options.map(opt => `<span class="bg-amber-50 text-amber-800 text-[10px] font-semibold px-2 py-0.5 rounded border border-amber-200/60">+ ${opt.name} ${opt.price > 0 ? `(${opt.price} MAD)` : ''}</span>`).join('')}
                        </div>
                      ` : ''}
                    </div>

                    <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span class="text-lg font-extrabold text-emerald-600">${parseFloat(p.price).toLocaleString()} <span class="text-xs">MAD</span></span>
                      <button onclick="addStoreProductToCart(${p.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-2 rounded-xl shadow-sm transition flex items-center space-x-1">
                        <i class="fa-solid fa-plus me-1"></i> ${t('add_to_cart')}
                      </button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;

    const addProdForm = document.getElementById('addProductForm');
    if (addProdForm) {
      addProdForm.addEventListener('submit', handleAddProductSubmit);
    }

  } catch (err) {
    console.error('Error loading store profile:', err);
  }
}

function openAddProductModal() {
  document.getElementById('addProductModal').classList.remove('hidden');
}

function closeAddProductModal() {
  document.getElementById('addProductModal').classList.add('hidden');
}

async function handleAddProductSubmit(e) {
  e.preventDefault();
  if (!currentStore) return;

  const formData = new FormData(e.target);
  try {
    const res = await fetch(`/api/stores/${currentStore.id}/products`, {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (data.success) {
      showAlert('Produit ajouté au menu !', 'success');
      closeAddProductModal();
      loadStoreProfile(currentStore.id);
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de l\'ajout du produit.', 'error');
  }
}

// CART DRAWER & CHECKOUT
function openCartDrawer() {
  renderCartDrawer();
  document.getElementById('cartDrawerModal').classList.remove('hidden');
}

function closeCartDrawer() {
  document.getElementById('cartDrawerModal').classList.add('hidden');
}

function toggleCheckoutForm() {
  if (cart.items.length === 0) {
    showAlert('Votre panier est vide.', 'error');
    return;
  }
  const formBox = document.getElementById('checkoutFormBox');
  formBox.classList.toggle('hidden');

  if (currentUser) {
    document.getElementById('custName').value = currentUser.name;
    document.getElementById('custPhone').value = currentUser.phone;
    document.getElementById('custNeighborhood').value = currentUser.neighborhood;
  }
}

async function submitDeliveryOrder() {
  if (cart.items.length === 0 || !cart.store) {
    showAlert('Votre panier est vide.', 'error');
    return;
  }

  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const neighborhood = document.getElementById('custNeighborhood').value;
  const address = document.getElementById('custAddress').value.trim();

  if (!name || !phone || !address) {
    showAlert('Veuillez remplir votre nom, téléphone et adresse exacte.', 'error');
    return;
  }

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = parseFloat(cart.store.delivery_fee || 10);
  const totalPrice = subtotal + deliveryFee;

  const orderPayload = {
    store_id: cart.store.id,
    customer_name: name,
    customer_phone: phone,
    neighborhood: neighborhood,
    delivery_address: address,
    items: cart.items,
    subtotal: subtotal,
    delivery_fee: deliveryFee,
    total_price: totalPrice
  };

  try {
    const res = await fetch(`/api/stores/${cart.store.id}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });

    const data = await res.json();
    if (data.success) {
      showAlert('Commande envoyée au livreur avec succès !', 'success');
      cart = { store: null, items: [] };
      saveCart();
      updateCartBadge();
      closeCartDrawer();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de l\'envoi de la commande.', 'error');
  }
}
