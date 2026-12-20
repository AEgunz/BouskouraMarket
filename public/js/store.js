// Store Profile, Grouped Menu Sections, Real-time Open/Closed Status, Strikethrough Promo Prices, Instant Guest Phone Chat with Store Owner, Hover Image Slideshow, Modal Window Builders & Settings

let currentStore = null;
let activeStoreHoverTimers = {};
window.currentStoreProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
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

// AUTOMATIC MOUSE HOVER IMAGE SLIDESHOW FOR STORE PRODUCT CARDS
function startHoverImageSlideshow(cardId, imagesArr) {
  if (!imagesArr || !Array.isArray(imagesArr) || imagesArr.length <= 1) return;

  const imgEl = document.getElementById(`card-img-${cardId}`);
  if (!imgEl) return;

  let currentIdx = 0;
  if (activeStoreHoverTimers[cardId]) {
    clearInterval(activeStoreHoverTimers[cardId]);
  }

  activeStoreHoverTimers[cardId] = setInterval(() => {
    currentIdx = (currentIdx + 1) % imagesArr.length;
    imgEl.src = imagesArr[currentIdx];
  }, 1200);
}

function stopHoverImageSlideshow(cardId, originalSrc) {
  if (activeStoreHoverTimers[cardId]) {
    clearInterval(activeStoreHoverTimers[cardId]);
    delete activeStoreHoverTimers[cardId];
  }

  const imgEl = document.getElementById(`card-img-${cardId}`);
  if (imgEl && originalSrc) {
    imgEl.src = originalSrc;
  }
}

function promptGuestPhoneContact(listingId, sellerId) {
  const existingModal = document.getElementById('guestChatPromptModal');
  if (existingModal) existingModal.remove();

  const isAr = currentLang === 'ar';
  const modalDiv = document.createElement('div');
  modalDiv.id = 'guestChatPromptModal';
  modalDiv.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4';

  modalDiv.innerHTML = `
    <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 fade-in ${isAr ? 'text-right' : 'text-left'}">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <i class="fa-solid fa-comments"></i>
          </div>
          <h3 class="font-bold text-slate-900 text-base">${isAr ? 'مراسلة البائع فوراً' : 'Contacter le Vendeur'}</h3>
        </div>
        <button onclick="document.getElementById('guestChatPromptModal').remove()" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
      </div>

      <p class="text-xs text-slate-600 mb-4 leading-relaxed">
        ${isAr ? 'أدخل رقم هاتفك لبدء المحادثة المباشرة مع البائع الآن بدون الحاجة لإنشاء حساب:' : 'Entrez votre numéro de téléphone pour discuter directement avec le vendeur :'}
      </p>

      <form id="guestChatPromptForm" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'رقم الهاتف *' : 'Numéro de Téléphone *'}</label>
          <input type="tel" id="guestChatPhoneInput" required placeholder="06XXXXXXXX" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600">
        </div>

        <div class="flex space-x-2 pt-2">
          <button type="button" onclick="document.getElementById('guestChatPromptModal').remove()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition">
            ${isAr ? 'إلغاء' : 'Annuler'}
          </button>
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition flex items-center justify-center">
            <i class="fa-solid fa-paper-plane me-1.5"></i> ${isAr ? 'بدء المحادثة' : 'Discuter'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);

  document.getElementById('guestChatPromptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const phone = document.getElementById('guestChatPhoneInput').value.trim();
    if (!phone) return;

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-1.5"></i>...`;

    try {
      const res = await fetch('/api/auth/guest-chat-init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, listing_id: listingId, seller_id: sellerId })
      });

      const data = await res.json();
      if (data.success) {
        currentUser = data.user;
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);

        modalDiv.remove();
        window.location.href = `/chat.html?chat_id=${data.chat_id}`;
      } else {
        showAlert(data.message, 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    } catch (err) {
      showAlert('Erreur lors du démarrage du chat.', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}

async function contactStoreOwner(ownerId) {
  if (!currentUser) {
    promptGuestPhoneContact(null, ownerId);
    return;
  }

  try {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/chat/start', {
      method: 'POST',
      headers,
      body: JSON.stringify({ seller_id: ownerId })
    });

    const data = await res.json();
    if (data.success) {
      window.location.href = `/chat.html?chat_id=${data.chat_id}`;
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors du démarrage du chat.', 'error');
  }
}

function addStoreProductToCart(productId) {
  if (!currentStore) return;
  const isOpen = (currentStore.computed_is_open === 1 || currentStore.computed_is_open === undefined) && currentStore.is_open !== 0;

  if (!isOpen) {
    const isAr = currentLang === 'ar';
    showAlert(isAr ? `عذراً، متجر ${currentStore.name || ''} مغلق حالياً ولا يمكنك إضافة منتجاته إلى السلة!` : `Désolé, ${currentStore.name || 'ce commerce'} est actuellement FERMÉ. Impossible d'ajouter des produits au panier.`, 'error');
    return;
  }

  const p = window.currentStoreProducts.find(item => item.id === productId);
  if (p) {
    addToCart({ id: currentStore.id, name: currentStore.name, delivery_fee: currentStore.delivery_fee, computed_is_open: currentStore.computed_is_open, is_open: currentStore.is_open }, p);
  }
}

// Render Store Creation Application Form
function renderCreateStoreForm() {
  const container = document.getElementById('storeViewContainer');
  if (!container) return;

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
          <input type="text" name="name" required placeholder="ex: Snack & Grill Ville Verte" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium">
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
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Frais de livraison (DH)</label>
            <input type="number" step="1" name="delivery_fee" value="10" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium">
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Description du Commerce</label>
          <textarea name="description" rows="3" placeholder="Présentez vos spécialités, horaires et services..." class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"></textarea>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Logo / Image du commerce</label>
            <input type="file" name="logo" accept="image/*" class="w-full text-xs text-slate-500">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Photo de Couverture (Banner Header)</label>
            <input type="file" name="cover_image" accept="image/*" class="w-full text-xs text-slate-500">
          </div>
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
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/stores', { method: 'POST', headers, body: formData });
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

// Load Store Profile with Real-time Open/Closed Status Evaluation & Direct Chat Button
async function loadStoreProfile(storeId) {
  const container = document.getElementById('storeViewContainer');
  if (!container) return;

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

    const logoUrl = currentStore.logo || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300';
    const coverUrl = currentStore.banner || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200';
    const curr = getCurrencySymbol();
    const isAr = currentLang === 'ar';

    // Compute real open/closed status
    const isOpen = (currentStore.computed_is_open === 1 || currentStore.computed_is_open === undefined) && currentStore.is_open !== 0;
    const statusBadgeClass = isOpen
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200/80'
      : 'text-red-700 bg-red-50 border-red-200/80';

    const statusText = isAr
      ? (currentStore.status_text_ar || (isOpen ? 'مفتوح' : 'مغلق'))
      : (currentStore.status_text_fr || (isOpen ? 'Ouvert' : 'Fermé'));

    // Group products by menu section (Pizzas, Tacos, Burgers, Boissons, etc.)
    const groupedProducts = {};
    products.forEach(p => {
      const section = (p.condition_type && p.condition_type !== 'Neuf' && p.condition_type !== 'Occasion')
        ? p.condition_type
        : (isAr ? 'القائمة الرئيسية' : 'Menu Principal');
      if (!groupedProducts[section]) groupedProducts[section] = [];
      groupedProducts[section].push(p);
    });

    const sectionNames = Object.keys(groupedProducts);

    container.innerHTML = `
      <!-- Store Hero Cover Photo Banner Header -->
      <div class="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div class="h-44 sm:h-64 w-full bg-cover bg-center relative" style="background-image: url('${coverUrl}')">
          <div class="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/30 to-transparent"></div>
        </div>

        <div class="px-6 pb-6 pt-4 relative">
          <div class="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
            <img src="${logoUrl}" class="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-white shadow-lg bg-white shrink-0">

            <div class="flex items-center space-x-2 ${isAr ? 'space-x-reverse' : ''} shrink-0 flex-wrap">
              ${!isOwner ? `
                <button onclick="contactStoreOwner(${currentStore.owner_id})" class="bg-slate-900 hover:bg-black text-white font-bold px-3.5 py-2.5 rounded-xl text-xs shadow transition flex items-center shrink-0">
                  <i class="fa-regular fa-comments text-emerald-400 me-1.5"></i> ${isAr ? 'مراسلة البائع' : 'Chat Vendeur'}
                </button>
              ` : ''}

              ${isOwner ? `
                <button onclick="openEditStoreSettingsModal()" class="bg-slate-900 hover:bg-black text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow transition flex items-center">
                  <i class="fa-solid fa-camera me-1.5 text-emerald-400"></i> ${isAr ? 'تعديل صورة الغلاف' : 'Modifier la Photo de Couverture'}
                </button>
                <button onclick="openAddProductModal()" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow transition flex items-center">
                  <i class="fa-solid fa-plus-circle me-1"></i> ${isAr ? 'إضافة منتج' : 'Ajouter un produit'}
                </button>
              ` : ''}

              <span class="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-3 py-2 rounded-xl">
                ${t('delivery')}: ${parseFloat(currentStore.delivery_fee).toFixed(0)} ${curr}
              </span>
            </div>
          </div>

          <div>
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <h1 class="text-2xl sm:text-3xl font-black text-slate-900">${currentStore.name}</h1>
              ${currentStore.is_verified ? `<span class="bg-emerald-600 text-white text-xs px-2.5 py-0.5 rounded-md font-bold flex items-center"><i class="fa-solid fa-circle-check me-1"></i> ${t('verified')}</span>` : ''}

              <!-- Dynamic Real-Time Open/Closed Badge -->
              <span class="text-xs font-extrabold px-3 py-0.5 rounded-full border ${statusBadgeClass}">
                ${isOpen ? '🟢' : '🔴'} ${statusText}
              </span>
            </div>

            <p class="text-xs sm:text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-3">
              <span><i class="fa-solid fa-location-dot text-emerald-600 me-1"></i> ${currentStore.neighborhood}, Bouskoura</span>
              <span><i class="fa-solid fa-phone text-slate-400 me-1"></i> ${currentStore.phone}</span>
              <span><i class="fa-solid fa-clock text-emerald-600 me-1"></i> ${currentStore.opening_time || '09:00'} - ${currentStore.closing_time || '23:00'} (${currentStore.opening_days || '7j/7'})</span>
            </p>
            ${currentStore.description ? `<p class="text-xs text-slate-600 mt-2 max-w-2xl leading-relaxed">${currentStore.description}</p>` : ''}
          </div>
        </div>
      </div>

      <!-- Closed Store Banner Alert if store is currently closed -->
      ${!isOpen ? `
        <div class="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl mb-6 flex items-center space-x-3 ${isAr ? 'space-x-reverse text-right' : 'text-left'}">
          <div class="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-lg shrink-0">
            <i class="fa-solid fa-store-slash"></i>
          </div>
          <div>
            <h4 class="font-bold text-xs uppercase tracking-wider">${isAr ? 'المتجر مغلق حالياً' : 'Boutique Actuellement Fermée'}</h4>
            <p class="text-xs text-red-700 mt-0.5">${statusText}. ${isAr ? 'المتجر لا يستقبل أية طلبات توصيل حتى موعد الافتتاح.' : 'Le commerce n\'accepte aucune commande pour le moment.'}</p>
          </div>
        </div>
      ` : ''}

      <!-- Quick Menu Section Navigation Filter Pills -->
      ${sectionNames.length > 1 ? `
        <div class="flex overflow-x-auto space-x-2 ${isAr ? 'space-x-reverse' : ''} pb-4 mb-6 scrollbar-none">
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
          <p class="text-sm font-semibold text-slate-600">${isAr ? 'لا توجد منتجات في قائمة الطعام حالياً.' : 'Aucun produit au menu pour le moment.'}</p>
        </div>
      ` : `
        <div class="space-y-10">
          ${sectionNames.map(sName => `
            <div id="section-${sName.replace(/\s+/g, '-')}" class="scroll-mt-20">
              <h3 class="text-lg font-black text-slate-900 mb-4 pb-2 border-b border-slate-200 flex items-center">
                <span class="w-3 h-3 rounded-full bg-emerald-600 me-2.5"></span> ${sName}
              </h3>

              <div class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
                ${groupedProducts[sName].map(p => {
                  const hasPromo = p.original_price && parseFloat(p.original_price) > parseFloat(p.price);
                  const discountPercent = hasPromo ? Math.round(((parseFloat(p.original_price) - parseFloat(p.price)) / parseFloat(p.original_price)) * 100) : 0;

                  let pImages = [];
                  try { pImages = typeof p.images === 'string' ? JSON.parse(p.images) : p.images; } catch(e){ pImages = []; }
                  const pImageSrc = (pImages && pImages.length > 0) ? pImages[0] : 'https://via.placeholder.com/300';
                  const imagesJsonAttr = encodeURIComponent(JSON.stringify(pImages));

                  return `
                    <div onmouseenter="startHoverImageSlideshow(${p.id}, JSON.parse(decodeURIComponent('${imagesJsonAttr}')))" onmouseleave="stopHoverImageSlideshow(${p.id}, '${pImageSrc}')" class="bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-slate-200 overflow-hidden flex flex-col justify-between p-2.5 sm:p-4">
                      <div>
                        <div class="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 mb-2">
                          <img id="card-img-${p.id}" src="${pImageSrc}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
                          ${hasPromo ? `
                            <span class="absolute top-1.5 left-1.5 bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full shadow">
                              🏷️ -${discountPercent}% ${isAr ? 'تخفيض' : 'OFF'}
                            </span>
                          ` : ''}
                          ${pImages.length > 1 ? `
                            <span class="absolute bottom-1.5 left-1.5 bg-slate-900/80 backdrop-blur-sm text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md flex items-center shadow-xs">
                              <i class="fa-solid fa-camera me-1 text-emerald-400"></i> ${pImages.length}
                            </span>
                          ` : ''}
                        </div>

                        <h3 class="font-bold text-slate-800 text-xs sm:text-base line-clamp-1">${p.title}</h3>
                        <p class="text-[10px] sm:text-xs text-slate-500 line-clamp-2 mt-0.5 mb-2">${p.description}</p>

                        ${p.options && p.options.length > 0 ? `
                          <div class="mt-1 flex flex-wrap gap-1 mb-2">
                            ${p.options.map(opt => `<span class="bg-amber-50 text-amber-800 text-[9px] font-semibold px-1.5 py-0.5 rounded border border-amber-200/60">+ ${opt.name} ${opt.price > 0 ? `(${opt.price} ${curr})` : ''}</span>`).join('')}
                          </div>
                        ` : ''}
                      </div>

                      <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div class="flex items-center space-x-1.5">
                          ${hasPromo ? `
                            <span class="text-[10px] sm:text-xs font-bold text-slate-400 line-through me-1">${parseFloat(p.original_price).toLocaleString()}</span>
                            <span class="text-xs sm:text-lg font-extrabold text-emerald-600">${parseFloat(p.price).toLocaleString()} <span class="text-[9px] sm:text-xs">${curr}</span></span>
                          ` : `
                            <span class="text-xs sm:text-lg font-extrabold text-emerald-600">${parseFloat(p.price).toLocaleString()} <span class="text-[9px] sm:text-xs">${curr}</span></span>
                          `}
                        </div>

                        ${isOpen ? `
                          <button onclick="addStoreProductToCart(${p.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] sm:text-xs px-2.5 py-1.5 rounded-xl shadow-sm transition flex items-center">
                            <i class="fa-solid fa-plus me-1"></i> ${isAr ? 'أضف' : 'Ajouter'}
                          </button>
                        ` : `
                          <button disabled title="${statusText}" class="bg-slate-200 text-slate-500 font-bold text-[10px] sm:text-xs px-2.5 py-1.5 rounded-xl cursor-not-allowed flex items-center">
                            <i class="fa-solid fa-lock me-1"></i> ${isAr ? 'مغلق' : 'Fermé'}
                          </button>
                        `}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;

  } catch (err) {
    console.error('Error loading store profile:', err);
  }
}

// ADD PRODUCT MODAL WINDOW BUILDER & HANDLERS FOR STORE FRONT
function openAddProductModal() {
  if (!currentStore) return;

  let modal = document.getElementById('addProductModal');
  if (!modal) {
    modal = createAddProductModalElement();
  }

  const container = document.getElementById('optionsListContainer');
  const storeCatType = (currentStore ? (currentStore.category_type || currentStore.type) : 'food').toLowerCase();
  const optionsSectionBox = document.getElementById('vendorAddOptionsSection');

  populateStoreModalCategoryDropdown('vendorAddCategorySelect', storeCatType);

  if (optionsSectionBox) {
    if (storeCatType === 'food') {
      optionsSectionBox.classList.remove('hidden');
    } else {
      optionsSectionBox.classList.add('hidden');
    }
  }

  if (container) container.innerHTML = '';

  const promoToggle = document.getElementById('addPromoToggle');
  const promoBox = document.getElementById('addPromoFieldBox');
  const origInput = document.getElementById('addOriginalPrice');
  if (promoToggle) promoToggle.checked = false;
  if (promoBox) promoBox.classList.add('hidden');
  if (origInput) origInput.value = '';
  calculateAddModalDiscount();

  modal.classList.remove('hidden');
}

function closeAddProductModal() {
  const modal = document.getElementById('addProductModal');
  if (modal) modal.classList.add('hidden');
}

function toggleAddPromoField() {
  const toggle = document.getElementById('addPromoToggle');
  const box = document.getElementById('addPromoFieldBox');
  if (toggle && box) {
    if (toggle.checked) {
      box.classList.remove('hidden');
    } else {
      box.classList.add('hidden');
      const origInput = document.getElementById('addOriginalPrice');
      if (origInput) origInput.value = '';
    }
  }
  calculateAddModalDiscount();
}

function calculateAddModalDiscount() {
  const priceInput = document.getElementById('addProdPrice');
  const origInput = document.getElementById('addOriginalPrice');
  const badgePreview = document.getElementById('addDiscountBadgePreview');

  if (!priceInput || !origInput || !badgePreview) return;

  const price = parseFloat(priceInput.value || 0);
  const orig = parseFloat(origInput.value || 0);

  if (orig > price && price > 0) {
    const discount = Math.round(((orig - price) / orig) * 100);
    badgePreview.textContent = `🏷️ -${discount}% OFF`;
    badgePreview.classList.remove('hidden');
  } else {
    badgePreview.classList.add('hidden');
  }
}

function addOptionRow() {
  const container = document.getElementById('optionsListContainer');
  if (!container) return;

  const isAr = currentLang === 'ar';
  const rowDiv = document.createElement('div');
  rowDiv.className = 'p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 fade-in';
  rowDiv.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <input type="text" name="option_names" required placeholder="${isAr ? 'اسم الإضافة (مثل: جبن، صلصة...)' : 'Nom de l\'option / supplément *'}" class="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium">
      <input type="number" step="0.5" name="option_prices" value="0" placeholder="Prix (+MAD)" class="w-24 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-emerald-600">
      <button type="button" onclick="this.parentElement.parentElement.remove()" class="text-red-500 hover:text-red-700 text-sm font-bold px-1">&times;</button>
    </div>
  `;
  container.appendChild(rowDiv);
}

function createAddProductModalElement() {
  const modalDiv = document.createElement('div');
  modalDiv.id = 'addProductModal';
  modalDiv.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden';
  const isAr = currentLang === 'ar';

  modalDiv.innerHTML = `
    <div class="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 fade-in ${isAr ? 'text-right' : 'text-left'} max-h-[90vh] overflow-y-auto">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div class="flex items-center space-x-2 ${isAr ? 'space-x-reverse' : ''}">
          <div class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <i class="fa-solid fa-plus-circle"></i>
          </div>
          <h3 class="font-bold text-slate-900 text-base">${isAr ? 'إضافة منتج جديد للمتجر' : 'Ajouter un Produit au Catalogue'}</h3>
        </div>
        <button onclick="closeAddProductModal()" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
      </div>

      <form id="vendorAddProductForm" enctype="multipart/form-data" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'اسم المنتج أو الوجبة *' : 'Nom du produit / plat *'}</label>
          <input type="text" name="title" required placeholder="ex: Nom du produit..." class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium">
        </div>

        <div class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'القسم / الفئة *' : 'Rayon / Catégorie *'}</label>
              <select id="vendorAddCategorySelect" name="condition_type" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800">
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">${isAr ? 'سعر البيع (MAD) *' : 'Prix de Vente (MAD) *'}</label>
              <input type="number" step="0.5" id="addProdPrice" name="price" required placeholder="ex: 45" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-emerald-600" oninput="calculateAddModalDiscount()">
            </div>
          </div>

          <div class="pt-1">
            <label class="inline-flex items-center space-x-2 cursor-pointer bg-red-50 hover:bg-red-100/80 px-3.5 py-2 rounded-xl border border-red-200/80 transition">
              <input type="checkbox" id="addPromoToggle" onchange="toggleAddPromoField()" class="w-4 h-4 text-red-600 rounded focus:ring-red-500">
              <span class="text-xs font-bold text-red-700"><i class="fa-solid fa-tag me-1"></i> ${isAr ? 'تقديم تخفيض / عرض خاص 🏷️' : 'Ajouter une Promotion / Offre Réduction 🏷️'}</span>
            </label>
          </div>

          <div id="addPromoFieldBox" class="hidden p-3 bg-red-50/50 border border-red-200 rounded-xl fade-in">
            <div class="flex items-center justify-between gap-3">
              <div class="flex-1">
                <label class="block text-xs font-bold text-red-700 uppercase tracking-wider mb-1">${isAr ? 'السعر الأصلي قبل التخفيض (MAD)' : 'Prix Ancien / Avant Promo (MAD)'}</label>
                <input type="number" step="0.5" id="addOriginalPrice" name="original_price" placeholder="ex: 60" class="w-full px-3.5 py-2 bg-white border border-red-200 rounded-xl text-xs font-bold text-red-600" oninput="calculateAddModalDiscount()">
              </div>
              <div id="addDiscountBadgePreview" class="hidden shrink-0 bg-red-600 text-white font-black text-xs px-3 py-1.5 rounded-full shadow">
                -0% OFF
              </div>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'صور المنتج' : 'Photos du produit'}</label>
          <input type="file" name="images" multiple accept="image/*" class="w-full text-xs text-slate-500 cursor-pointer pt-1">
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'الوصف *' : 'Description *'}</label>
          <textarea name="description" rows="2" required placeholder="Détails, poids, ingrédients..." class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"></textarea>
        </div>

        <div id="vendorAddOptionsSection" class="border-t border-slate-200 pt-4 mt-2 hidden">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">${isAr ? 'الإضافات والصلصات' : 'Suppléments, Sauces & Options'}</h4>
            </div>
            <button type="button" onclick="addOptionRow()" class="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center">
              <i class="fa-solid fa-plus me-1 text-amber-600"></i> + ${isAr ? 'إضافة' : 'Ajouter'}
            </button>
          </div>

          <div id="optionsListContainer" class="space-y-3"></div>
        </div>

        <div class="flex space-x-2 pt-4">
          <button type="button" onclick="closeAddProductModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition">
            ${isAr ? 'إلغاء' : 'Annuler'}
          </button>
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition flex items-center justify-center">
            <i class="fa-solid fa-plus me-1"></i> ${isAr ? 'إضافة للمتجر' : 'Ajouter au Catalogue'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);

  document.getElementById('vendorAddProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentStore) return;

    const formData = new FormData(e.target);
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Chargement...`;

    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/stores/${currentStore.id}/products`, {
        method: 'POST',
        headers,
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        showAlert(isAr ? 'تمت إضافة المنتج بنجاح!' : 'Produit ajouté au catalogue avec succès !', 'success');
        closeAddProductModal();
        loadStoreProfile(currentStore.id);
      } else {
        showAlert(data.message, 'error');
      }
    } catch (err) {
      showAlert('Erreur lors de l\'ajout du produit.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  return modalDiv;
}

function populateStoreModalCategoryDropdown(selectId, storeCatType) {
  const select = document.getElementById(selectId);
  if (!select) return;

  let options = [];

  if (storeCatType === 'grocery') {
    options = [
      '🥛 Produits Laitiers & Œufs',
      '🍎 Fruits & Légumes Frais',
      '🍞 Pain & Boulangerie',
      '🌾 Épicerie Salée',
      '🍫 Épicerie Sucrée',
      '🥤 Boissons & Eaux',
      '🥩 Boucherie & Charcuterie',
      '🧹 Hygiène & Entretien',
      '📦 Rayon Divers'
    ];
  } else if (storeCatType === 'pharmacy') {
    options = [
      '🧴 Soins & Cosmétiques',
      '👶 Bébé & Maternité',
      '💊 Compléments Alimentaires',
      '🩹 Premiers Secours',
      '🧼 Hygiène & Dentaire'
    ];
  } else {
    options = [
      '🍕 Pizzas',
      '🍔 Burgers',
      '🌮 Tacos',
      '🥪 Sandwiches',
      '🥖 Paninis',
      '🥩 Grillades',
      '🍲 Plats Marocains',
      '🍣 Sushis',
      '🥞 Crêpes',
      '🧇 Gaufres',
      '🍳 Petit Déjeuner',
      '🥤 Boissons',
      '🍰 Desserts'
    ];
  }

  select.innerHTML = options.map(opt => `<option value="${opt}">${opt}</option>`).join('');
}

// STORE SETTINGS & COVER PHOTO EDIT MODAL
function openEditStoreSettingsModal() {
  if (!currentStore) return;

  let modal = document.getElementById('editStoreSettingsModal');
  if (!modal) {
    modal = createEditStoreSettingsModalElement();
  }

  document.getElementById('editStoreName').value = currentStore.name || '';
  document.getElementById('editStorePhone').value = currentStore.phone || '';
  document.getElementById('editStoreFee').value = currentStore.delivery_fee || 10;
  document.getElementById('editStoreDesc').value = currentStore.description || '';
  document.getElementById('editStoreNeighborhood').value = currentStore.neighborhood || 'Ville Verte';
  if (document.getElementById('editStoreCategoryType')) {
    document.getElementById('editStoreCategoryType').value = currentStore.category_type || currentStore.type || 'food';
  }
  if (document.getElementById('editStoreOpeningTime')) document.getElementById('editStoreOpeningTime').value = currentStore.opening_time || '09:00';
  if (document.getElementById('editStoreClosingTime')) document.getElementById('editStoreClosingTime').value = currentStore.closing_time || '23:00';
  if (document.getElementById('editStoreDays')) document.getElementById('editStoreDays').value = currentStore.opening_days || '7j/7';

  modal.classList.remove('hidden');
}

function closeEditStoreSettingsModal() {
  const modal = document.getElementById('editStoreSettingsModal');
  if (modal) modal.classList.add('hidden');
}

function createEditStoreSettingsModalElement() {
  const modalDiv = document.createElement('div');
  modalDiv.id = 'editStoreSettingsModal';
  modalDiv.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden';
  const isAr = currentLang === 'ar';

  modalDiv.innerHTML = `
    <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 fade-in ${isAr ? 'text-right' : 'text-left'} max-h-[90vh] overflow-y-auto">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <h3 class="font-bold text-slate-900 text-base">${isAr ? 'تحديث معلومات وصورة غلاف المتجر' : 'Modifier les Photos & Infos de la Boutique'}</h3>
        <button onclick="closeEditStoreSettingsModal()" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
      </div>

      <form id="editStoreSettingsForm" enctype="multipart/form-data" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'اسم المتجر *' : 'Nom de la Boutique *'}</label>
          <input type="text" id="editStoreName" name="name" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'نوع النشاط التجاري / الفئة *' : 'Catégorie de Commerce *'}</label>
          <select id="editStoreCategoryType" name="category_type" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800">
            <option value="food">🍔 Food & Restaurants (Snacks, Pizza, Fait Maison)</option>
            <option value="grocery">🛒 Épicerie & Hanout (Supermarché, Boucherie, Fruits)</option>
            <option value="pharmacy">💊 Pharmacie & Parapharmacie (Cosmétiques, Soins)</option>
            <option value="books">📚 Librairie & Papeterie (Fournitures, Livres)</option>
            <option value="custom-print">🖨️ Imprimerie & Custom Print (T-Shirts, Mugs, Banderoles)</option>
            <option value="retail">🛍️ E-commerce & Retail (Mode, Gadgets, Parfum)</option>
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'الهاتف *' : 'Téléphone *'}</label>
            <input type="text" id="editStorePhone" name="phone" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'مصاريف التوصيل' : 'Frais de livraison (DH)'}</label>
            <input type="number" id="editStoreFee" name="delivery_fee" step="1" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">⏰ ${isAr ? 'وقت الافتتاح' : 'Heure d\'Ouverture'}</label>
            <input type="time" id="editStoreOpeningTime" name="opening_time" value="09:00" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-emerald-600">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">🌙 ${isAr ? 'وقت الإغلاق' : 'Heure de Fermeture'}</label>
            <input type="time" id="editStoreClosingTime" name="closing_time" value="23:00" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-red-600">
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">📅 ${isAr ? 'أيام العمل' : 'Jours d\'ouverture'}</label>
          <select id="editStoreDays" name="opening_days" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
            <option value="7j/7">Tous les jours (7j/7)</option>
            <option value="Lun - Sam">Lundi au Samedi (6j/7)</option>
            <option value="Lun - Ven">Lundi au Vendredi</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'الحي *' : 'Quartier *'}</label>
          <select id="editStoreNeighborhood" name="neighborhood" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
            <option value="Ville Verte">Ville Verte</option>
            <option value="Bouskoura Centre">Bouskoura Centre</option>
            <option value="Victoria">Victoria</option>
            <option value="Ennassr">Ennassr</option>
            <option value="Oulad Saleh">Oulad Saleh</option>
            <option value="Bouskoura Forêt">Bouskoura Forêt</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${isAr ? 'وصف المتجر' : 'Description'}</label>
          <textarea id="editStoreDesc" name="description" rows="2" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"></textarea>
        </div>

        <div class="border-t border-slate-200 pt-3 space-y-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">🖼️ ${isAr ? 'تغيير صورة الغلاف (Banner Header Photo)' : 'Image de Couverture de la Boutique (Banner Header)'}</label>
            <input type="file" name="cover_image" accept="image/*" class="w-full text-xs text-slate-500">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">📷 ${isAr ? 'تغيير شعار المتجر (Logo)' : 'Changer le Logo de la Boutique'}</label>
            <input type="file" name="logo" accept="image/*" class="w-full text-xs text-slate-500">
          </div>
        </div>

        <div class="flex space-x-2 pt-4">
          <button type="button" onclick="closeEditStoreSettingsModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition">
            ${isAr ? 'إلغاء' : 'Annuler'}
          </button>
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition">
            ${isAr ? 'حفظ التغييرات' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);

  document.getElementById('editStoreSettingsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentStore) return;

    const formData = new FormData(e.target);
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/stores/${currentStore.id}/settings`, {
        method: 'PUT',
        headers,
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        showAlert(isAr ? 'تم تحديث معلومات وصورة الغلاف بنجاح!' : 'Photos et infos de la boutique mises à jour !', 'success');
        closeEditStoreSettingsModal();
        loadStoreProfile(currentStore.id);
      } else {
        showAlert(data.message, 'error');
      }
    } catch (err) {
      showAlert('Erreur lors de la mise à jour.', 'error');
    }
  });

  return modalDiv;
}
