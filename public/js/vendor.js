// Vendor Dashboard JavaScript Logic, Dynamic Store Categories, Interactive Promo Toggle, Selective Options Builder & Operating Hours Manager

let myStore = null;
window.vendorProductsCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('vendorDashboard')) return;

  if (!currentUser) {
    setTimeout(() => {
      if (!currentUser) window.location.href = '/login.html';
    }, 500);
  }

  const urlParams = new URLSearchParams(window.location.search);
  const reqStoreId = urlParams.get('store_id');

  await loadMyStore(reqStoreId);

  const addForm = document.getElementById('vendorAddProductForm');
  if (addForm) {
    addForm.addEventListener('submit', handleVendorAddProductSubmit);
  }

  const editForm = document.getElementById('editVendorProductForm');
  if (editForm) {
    editForm.addEventListener('submit', handleVendorEditProductSubmit);
  }
});

function toggleAddPromoField() {
  const checkbox = document.getElementById('addPromoToggle');
  const box = document.getElementById('addPromoFieldBox');
  const origInput = document.getElementById('addOriginalPrice');

  if (checkbox && box) {
    if (checkbox.checked) {
      box.classList.remove('hidden');
    } else {
      box.classList.add('hidden');
      if (origInput) origInput.value = '';
      calculateAddModalDiscount();
    }
  }
}

function calculateAddModalDiscount() {
  const price = parseFloat(document.getElementById('addProdPrice')?.value || 0);
  const origPrice = parseFloat(document.getElementById('addOriginalPrice')?.value || 0);
  const badge = document.getElementById('addDiscountBadgePreview');

  if (badge) {
    if (origPrice > price && price > 0) {
      const pct = Math.round(((origPrice - price) / origPrice) * 100);
      badge.textContent = `🏷️ -${pct}% OFF`;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

function toggleEditPromoField() {
  const checkbox = document.getElementById('editPromoToggle');
  const box = document.getElementById('editPromoFieldBox');
  const origInput = document.getElementById('editProdOriginalPrice');

  if (checkbox && box) {
    if (checkbox.checked) {
      box.classList.remove('hidden');
    } else {
      box.classList.add('hidden');
      if (origInput) origInput.value = '';
      calculateEditModalDiscount();
    }
  }
}

function calculateEditModalDiscount() {
  const price = parseFloat(document.getElementById('editProdPrice')?.value || 0);
  const origPrice = parseFloat(document.getElementById('editProdOriginalPrice')?.value || 0);
  const badge = document.getElementById('editDiscountBadgePreview');

  if (badge) {
    if (origPrice > price && price > 0) {
      const pct = Math.round(((origPrice - price) / origPrice) * 100);
      badge.textContent = `🏷️ -${pct}% OFF`;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

function getCategoryOptionsForStore(storeType) {
  const isAr = currentLang === 'ar';
  const type = (storeType || 'food').toLowerCase();

  if (type === 'grocery') {
    return [
      { val: 'Produits Laitiers', label: isAr ? '🥛 منتجات الألبان والبيض' : '🥛 Produits Laitiers & Œufs' },
      { val: 'Fruits & Légumes', label: isAr ? '🍎 فواكه وخضراوات طازجة' : '🍎 Fruits & Légumes Frais' },
      { val: 'Pain & Boulangerie', label: isAr ? '🍞 خبز ومخبوزات' : '🍞 Pain & Boulangerie' },
      { val: 'Épicerie Salée', label: isAr ? '🌾 بقالة مالحة (أرز، زيت، عجائن)' : '🌾 Épicerie Salée (Riz, Huile, Pâtes)' },
      { val: 'Épicerie Sucrée', label: isAr ? '🍫 بقالة حلوة وبسكويت' : '🍫 Épicerie Sucrée & Biscuits' },
      { val: 'Boissons & Eaux', label: isAr ? '🥤 مشروبات ومياه غازية' : '🥤 Boissons & Eaux' },
      { val: 'Boucherie & Charcuterie', label: isAr ? '🥩 لحوم ودواجن' : '🥩 Boucherie & Charcuterie' },
      { val: 'Hygiène & Entretien', label: isAr ? '🧹 مواد التنظيف والنظافة' : '🧹 Hygiène & Entretien' },
      { val: 'Rayon Divers', label: isAr ? '📦 منتجات متنوعة' : '📦 Rayon Divers' }
    ];
  }

  if (type === 'pharmacy') {
    return [
      { val: 'Soins & Cosmétiques', label: isAr ? '🧴 العناية والتجميل' : '🧴 Soins & Cosmétiques' },
      { val: 'Bébé & Maternité', label: isAr ? '👶 مستلزمات الرضع والأم' : '👶 Bébé & Maternité' },
      { val: 'Compléments Alimentaires', label: isAr ? '💊 مكملات غذائية وفيتامينات' : '💊 Compléments Alimentaires' },
      { val: 'Premiers Secours', label: isAr ? '🩹 الإسعافات والضمادات' : '🩹 Premiers Secours & Pansements' },
      { val: 'Hygiène & Dentaire', label: isAr ? '🧼 النظافة الشخصية والأسنان' : '🧼 Hygiène & Dentaire' }
    ];
  }

  if (type === 'custom-print' || type === 'books' || type === 'retail') {
    return [
      { val: 'Textile & Mode', label: isAr ? '👕 ملابس وأقمشة مخصصة' : '👕 Textile & Mode' },
      { val: 'Mugs & Accessoires', label: isAr ? '☕ أكواب وإكسسوارات مطبوعة' : '☕ Mugs & Accessoires Custom' },
      { val: 'Impression & Papeterie', label: isAr ? '🖨️ طباعة وأدوات مكتبية' : '🖨️ Impression & Papeterie' },
      { val: 'Cadeaux & Gadgets', label: isAr ? '🎁 هدايا وديكور' : '🎁 Cadeaux & High-Tech' },
      { val: 'Rayon Divers', label: isAr ? '📦 منتجات أخرى' : '📦 Rayon Divers' }
    ];
  }

  // Default: Food & Restos
  return [
    { val: 'Pizzas', label: isAr ? '🍕 بيتزا' : '🍕 Pizzas' },
    { val: 'Burgers', label: isAr ? '🍔 برغر' : '🍔 Burgers' },
    { val: 'Tacos', label: isAr ? '🌮 طاكوس' : '🌮 Tacos' },
    { val: 'Sandwiches', label: isAr ? '🥪 ساندويتشات' : '🥪 Sandwiches' },
    { val: 'Paninis', label: isAr ? '🥖 بانيني' : '🥖 Paninis' },
    { val: 'Grillades', label: isAr ? '🥩 مشويات' : '🥩 Grillades' },
    { val: 'Plats Marocains', label: isAr ? '🍲 طواجن وأطباق مغربية' : '🍲 Plats Marocains' },
    { val: 'Sushis', label: isAr ? '<ctrl42> سوشي' : '🍣 Sushis' },
    { val: 'Crêpes', label: isAr ? '🥞 كريب' : '🥞 Crêpes' },
    { val: 'Gaufres', label: isAr ? 'وافل 🧇' : '🧇 Gaufres' },
    { val: 'Petit Déjeuner', label: isAr ? '🍳 فطور الصباح' : '🍳 Petit Déjeuner' },
    { val: 'Boissons', label: isAr ? '🥤 مشروبات' : '🥤 Boissons & Jus' },
    { val: 'Desserts', label: isAr ? '🍰 حلويات ومثلجات' : '🍰 Desserts & Glaces' }
  ];
}

function populateVendorModalCategoryDropdown(selectId, storeType, selectedVal = '') {
  const select = document.getElementById(selectId);
  if (!select) return;

  const options = getCategoryOptionsForStore(storeType);
  const effectiveSelected = selectedVal || (options.length > 0 ? options[0].val : '');

  select.innerHTML = options.map(opt => `
    <option value="${opt.val}" ${effectiveSelected === opt.val ? 'selected' : ''}>${opt.label}</option>
  `).join('');
}

async function loadMyStore(reqStoreId = null) {
  try {
    const ts = Date.now();
    const url = (reqStoreId && currentUser && currentUser.role === 'admin')
      ? `/api/stores/my-store?store_id=${reqStoreId}&_t=${ts}`
      : `/api/stores/my-store?_t=${ts}`;

    const res = await fetch(url);
    const data = await res.json();

    if (data.success && data.store) {
      myStore = data.store;

      const storeCatType = (myStore.category_type || myStore.type || 'food').toLowerCase();
      const storeTypeLabel = storeCatType === 'grocery'
        ? 'ÉPICERIE & HANOUT 🛒'
        : (storeCatType === 'pharmacy'
          ? 'PHARMACIE & PARAPHARMACIE 💊'
          : (storeCatType === 'custom-print'
            ? 'IMPRIMERIE & CUSTOM PRINT 🖨️'
            : 'FOOD & RESTOS 🍔'));

      document.getElementById('vendorStoreName').textContent = myStore.name;
      document.getElementById('vendorStoreInfo').textContent = `${storeTypeLabel} • ${myStore.neighborhood}, Bouskoura • ${myStore.opening_time || '09:00'} - ${myStore.closing_time || '23:00'}`;
      if (myStore.logo) document.getElementById('vendorStoreLogo').src = myStore.logo;

      if (currentUser && currentUser.role === 'admin') {
        renderAdminStoreSwitcher();
      }

      updateOpenStatusUI(myStore.is_open);
      loadVendorOrders(myStore.id);
      loadVendorProducts(myStore.id);
    } else {
      const allRes = await fetch(`/api/stores?_t=${ts}`);
      const allData = await allRes.json();
      if (allData.success && allData.stores.length > 0) {
        myStore = allData.stores[0];

        const storeCatType = (myStore.category_type || myStore.type || 'food').toLowerCase();
        const storeTypeLabel = storeCatType === 'grocery'
          ? 'ÉPICERIE & HANOUT 🛒'
          : (storeCatType === 'pharmacy'
            ? 'PHARMACIE & PARAPHARMACIE 💊'
            : (storeCatType === 'custom-print'
              ? 'IMPRIMERIE & CUSTOM PRINT 🖨️'
              : 'FOOD & RESTOS 🍔'));

        document.getElementById('vendorStoreName').textContent = myStore.name;
        document.getElementById('vendorStoreInfo').textContent = `${storeTypeLabel} • ${myStore.neighborhood}, Bouskoura • ${myStore.opening_time || '09:00'} - ${myStore.closing_time || '23:00'}`;
        if (myStore.logo) document.getElementById('vendorStoreLogo').src = myStore.logo;

        if (currentUser && currentUser.role === 'admin') {
          renderAdminStoreSwitcher();
        }

        updateOpenStatusUI(myStore.is_open);
        loadVendorOrders(myStore.id);
        loadVendorProducts(myStore.id);
      }
    }
  } catch (err) {
    console.error('Error loading vendor store:', err);
  }
}

async function renderAdminStoreSwitcher() {
  let container = document.getElementById('adminStoreSwitcherBar');
  if (!container) {
    const dashboard = document.getElementById('vendorDashboard');
    if (!dashboard) return;
    container = document.createElement('div');
    container.id = 'adminStoreSwitcherBar';
    container.className = 'bg-gradient-to-r from-purple-950 via-slate-900 to-purple-900 text-white p-4 rounded-2xl mb-6 shadow-xl border border-purple-700/60 flex flex-wrap items-center justify-between gap-3';
    dashboard.prepend(container);
  }

  try {
    const res = await fetch('/api/admin/stores');
    const data = await res.json();
    if (data.success && data.stores) {
      const isAr = currentLang === 'ar';
      container.innerHTML = `
        <div class="flex items-center space-x-3 ${isAr ? 'space-x-reverse' : ''}">
          <span class="w-10 h-10 rounded-xl bg-amber-400 text-purple-950 flex items-center justify-center font-black text-xl shadow">👑</span>
          <div>
            <h4 class="font-black text-xs text-amber-300 uppercase tracking-wider">${isAr ? 'وضع المسؤول الفائق (Super Admin Mode)' : 'Super Admin Mode — Power Store Switcher'}</h4>
            <p class="text-[11px] text-purple-200">${isAr ? 'أنت تدير هذا المتجر بصلاحيات الإدارة الكلية' : 'Vous gérez cette boutique avec les privilèges Super Admin'}</p>
          </div>
        </div>

        <div class="flex items-center space-x-2">
          <select onchange="window.location.href='/dashboard-vendor.html?store_id=' + this.value" class="bg-purple-900 text-white border border-purple-500 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none">
            <option value="">-- ${isAr ? 'اختر متجراً آخر لإدارته' : 'Changer de boutique à gérer'} --</option>
            ${data.stores.map(s => `
              <option value="${s.id}" ${myStore && myStore.id === s.id ? 'selected' : ''}>
                🏪 ${s.name} (${s.neighborhood})
              </option>
            `).join('')}
          </select>

          <a href="/admin.html" class="bg-amber-400 hover:bg-amber-500 text-purple-950 font-black px-3.5 py-1.5 rounded-xl text-xs shadow transition">
            <i class="fa-solid fa-shield-halved me-1"></i> Admin Panel
          </a>
        </div>
      `;
    }
  } catch (err) {}
}

function updateOpenStatusUI(isOpen) {
  const btn = document.getElementById('toggleOpenBtn');
  const text = document.getElementById('openStatusText');
  if (btn && text) {
    if (isOpen) {
      text.textContent = 'Boutique Ouverte';
      btn.className = 'px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300/50';
    } else {
      text.textContent = 'Boutique Fermée';
      btn.className = 'px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 bg-red-100 text-red-800 hover:bg-red-200 border border-red-300/50';
    }
  }
}

async function toggleStoreOpenStatus() {
  if (!myStore) return;
  try {
    const res = await fetch(`/api/stores/${myStore.id}/toggle-open`, { method: 'PUT' });
    const data = await res.json();
    if (data.success) {
      myStore.is_open = data.is_open;
      updateOpenStatusUI(data.is_open);
      showAlert(data.message, 'success');
    }
  } catch (err) {
    showAlert('Erreur lors du changement de statut boutique.', 'error');
  }
}

// STORE SETTINGS & COVER PHOTO EDIT MODAL (VENDOR DASHBOARD)
function openEditStoreSettingsModal() {
  if (!myStore) {
    showAlert('Boutique introuvable.', 'error');
    return;
  }

  let modal = document.getElementById('editStoreSettingsModal');
  if (!modal) {
    modal = createEditStoreSettingsModalElement();
  }

  document.getElementById('editStoreName').value = myStore.name || '';
  document.getElementById('editStorePhone').value = myStore.phone || '';
  document.getElementById('editStoreFee').value = myStore.delivery_fee || 10;
  document.getElementById('editStoreDesc').value = myStore.description || '';
  document.getElementById('editStoreNeighborhood').value = myStore.neighborhood || 'Ville Verte';
  if (document.getElementById('editStoreCategoryType')) {
    document.getElementById('editStoreCategoryType').value = myStore.category_type || myStore.type || 'food';
  }
  if (document.getElementById('editStoreOpeningTime')) document.getElementById('editStoreOpeningTime').value = myStore.opening_time || '09:00';
  if (document.getElementById('editStoreClosingTime')) document.getElementById('editStoreClosingTime').value = myStore.closing_time || '23:00';
  if (document.getElementById('editStoreDays')) document.getElementById('editStoreDays').value = myStore.opening_days || '7j/7';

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
    if (!myStore) return;

    const formData = new FormData(e.target);
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-1"></i> Enregistrement...`;

    try {
      const res = await fetch(`/api/stores/${myStore.id}/settings`, {
        method: 'PUT',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        showAlert(isAr ? 'تم تحديث معلومات وصورة الغلاف بنجاح!' : 'Photos et infos de la boutique mises à jour !', 'success');
        closeEditStoreSettingsModal();
        const urlParams = new URLSearchParams(window.location.search);
        await loadMyStore(urlParams.get('store_id'));
      } else {
        showAlert(data.message, 'error');
      }
    } catch (err) {
      showAlert('Erreur lors de la mise à jour.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  return modalDiv;
}

// DYNAMIC EXTRAS BUILDER
function addOptionRow(name = '', price = '') {
  const container = document.getElementById('optionsListContainer');
  if (!container) return;

  const rowId = 'optRow_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  const rowDiv = document.createElement('div');
  rowDiv.id = rowId;
  rowDiv.className = 'p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 fade-in';

  rowDiv.innerHTML = `
    <div class="flex items-center space-x-2">
      <input type="text" name="option_names" value="${name}" placeholder="Nom du supplément / variante" class="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium">
      <input type="number" step="0.5" name="option_prices" value="${price}" placeholder="Prix (MAD)" class="w-24 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium">
      <button type="button" onclick="document.getElementById('${rowId}').remove()" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center font-bold transition">
        <i class="fa-solid fa-trash text-xs"></i>
      </button>
    </div>
    <div class="flex items-center space-x-2 text-[10px] text-slate-500">
      <span class="font-bold">Photo de la variante (optionnelle):</span>
      <input type="file" name="option_images" accept="image/*" class="text-[10px] text-slate-500">
    </div>
  `;

  container.appendChild(rowDiv);
}

function addEditOptionRow(name = '', price = '') {
  const container = document.getElementById('editOptionsListContainer');
  if (!container) return;

  const rowId = 'editOptRow_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  const rowDiv = document.createElement('div');
  rowDiv.id = rowId;
  rowDiv.className = 'p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 fade-in';

  rowDiv.innerHTML = `
    <div class="flex items-center space-x-2">
      <input type="text" name="option_names" value="${name}" placeholder="Nom du supplément / variante" class="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium">
      <input type="number" step="0.5" name="option_prices" value="${price}" placeholder="Prix (MAD)" class="w-24 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium">
      <button type="button" onclick="document.getElementById('${rowId}').remove()" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center font-bold transition">
        <i class="fa-solid fa-trash text-xs"></i>
      </button>
    </div>
    <div class="flex items-center space-x-2 text-[10px] text-slate-500">
      <span class="font-bold">Photo de la variante (optionnelle):</span>
      <input type="file" name="option_images" accept="image/*" class="text-[10px] text-slate-500">
    </div>
  `;

  container.appendChild(rowDiv);
}

function openAddProductModal() {
  const modal = document.getElementById('addProductModal');
  const container = document.getElementById('optionsListContainer');

  const storeCatType = (myStore ? (myStore.category_type || myStore.type) : 'food').toLowerCase();
  const optionsSectionBox = document.getElementById('vendorAddOptionsSection');

  if (myStore) {
    populateVendorModalCategoryDropdown('vendorAddCategorySelect', storeCatType);
  }

  // Show options section ONLY for food/restaurant stores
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

  if (modal) modal.classList.remove('hidden');
}

function closeAddProductModal() {
  const modal = document.getElementById('addProductModal');
  if (modal) modal.classList.add('hidden');
}

function openEditVendorProductModal(productId) {
  const p = window.vendorProductsCache.find(item => item.id === productId);
  if (!p) return;

  const storeCatType = (myStore ? (myStore.category_type || myStore.type) : 'food').toLowerCase();
  const editOptionsSectionBox = document.getElementById('vendorEditOptionsSection');

  document.getElementById('editProdId').value = p.id;
  document.getElementById('editProdTitle').value = p.title;
  document.getElementById('editProdPrice').value = p.price;
  document.getElementById('editProdDescription').value = p.description;

  const promoToggle = document.getElementById('editPromoToggle');
  const promoBox = document.getElementById('editPromoFieldBox');
  const origInput = document.getElementById('editProdOriginalPrice');

  const hasPromo = p.original_price && parseFloat(p.original_price) > parseFloat(p.price);

  if (promoToggle && promoBox && origInput) {
    if (hasPromo) {
      promoToggle.checked = true;
      promoBox.classList.remove('hidden');
      origInput.value = p.original_price;
    } else {
      promoToggle.checked = false;
      promoBox.classList.add('hidden');
      origInput.value = '';
    }
  }

  calculateEditModalDiscount();

  if (myStore) {
    populateVendorModalCategoryDropdown('editProdSection', storeCatType, p.condition_type);
  }

  const container = document.getElementById('editOptionsListContainer');
  container.innerHTML = '';

  const hasOptions = p.options && Array.isArray(p.options) && p.options.length > 0;
  if (editOptionsSectionBox) {
    if (storeCatType === 'food' || hasOptions) {
      editOptionsSectionBox.classList.remove('hidden');
    } else {
      editOptionsSectionBox.classList.add('hidden');
    }
  }

  if (hasOptions) {
    p.options.forEach(opt => addEditOptionRow(opt.name, opt.price));
  }

  document.getElementById('editVendorProductModal').classList.remove('hidden');
}

function closeEditVendorProductModal() {
  document.getElementById('editVendorProductModal').classList.add('hidden');
}

async function handleVendorAddProductSubmit(e) {
  e.preventDefault();
  if (!myStore) return;

  const formData = new FormData(e.target);
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-1"></i> Ajout...`;

  try {
    const res = await fetch(`/api/stores/${myStore.id}/products`, {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (data.success) {
      showAlert('Produit ajouté au catalogue !', 'success');
      closeAddProductModal();
      e.target.reset();
      document.getElementById('optionsListContainer').innerHTML = '';
      loadVendorProducts(myStore.id);
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de l\'ajout du produit.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

async function handleVendorEditProductSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('editProdId').value;
  const formData = new FormData(e.target);

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-1"></i> Enregistrement...`;

  try {
    const res = await fetch(`/api/listings/${id}`, {
      method: 'PUT',
      body: formData
    });
    const data = await res.json();
    if (data.success) {
      showAlert('Produit mis à jour avec succès !', 'success');
      closeEditVendorProductModal();
      if (myStore) loadVendorProducts(myStore.id);
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la modification du produit.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

async function deleteVendorProduct(id) {
  if (!confirm('Voulez-vous vraiment supprimer ce produit de votre menu ?')) return;

  try {
    const res = await fetch(`/api/listings/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showAlert('Produit supprimé.', 'success');
      if (myStore) loadVendorProducts(myStore.id);
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la suppression.', 'error');
  }
}

async function loadVendorOrders(storeId) {
  const container = document.getElementById('vendorOrdersTable');
  if (!container) return;

  try {
    const res = await fetch(`/api/stores/${storeId}/orders`);
    const data = await res.json();

    if (data.success) {
      if (data.orders.length === 0) {
        container.innerHTML = `<tr><td colspan="7" class="text-center py-6 text-slate-400">Aucune commande pour le moment.</td></tr>`;
        return;
      }

      container.innerHTML = data.orders.map(o => `
        <tr class="border-b border-slate-100 hover:bg-slate-50 text-xs">
          <td class="py-3 px-4 font-bold text-slate-800">#${o.id}</td>
          <td class="py-3 px-4 font-semibold text-slate-800">${o.customer_name}<br><span class="text-slate-400 font-normal">${o.customer_phone}</span></td>
          <td class="py-3 px-4 text-slate-600">${o.delivery_address}, ${o.neighborhood}</td>
          <td class="py-3 px-4">
            ${o.attachment_url ? `<a href="${o.attachment_url}" target="_blank" class="bg-amber-100 text-amber-800 font-bold px-2 py-1 rounded hover:underline flex items-center inline-flex"><i class="fa-solid fa-paperclip me-1"></i> Voir Fichier</a>` : '<span class="text-slate-300">Aucun</span>'}
          </td>
          <td class="py-3 px-4 font-extrabold text-emerald-600">${parseFloat(o.total_price).toLocaleString()} MAD</td>
          <td class="py-3 px-4">
            <span class="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">${o.status}</span>
          </td>
          <td class="py-3 px-4 text-right">
            <button onclick="updateOrderStatus(${o.id}, 'confirmed')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded text-[10px] font-bold">Confirmer</button>
            <button onclick="updateOrderStatus(${o.id}, 'delivered')" class="bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded text-[10px] font-bold">Livré</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error('Error loading vendor orders:', err);
  }
}

async function loadVendorProducts(storeId) {
  const container = document.getElementById('vendorProductsGrid');
  if (!container) return;

  try {
    const res = await fetch(`/api/stores/${storeId}`);
    const data = await res.json();

    if (data.success) {
      window.vendorProductsCache = data.products;

      if (data.products.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-6 text-slate-400 font-semibold">Aucun produit dans le catalogue. Cliquez sur "+ Nouveau Produit" pour en ajouter.</div>`;
        return;
      }

      // Group products by menu section / aisle
      const grouped = {};
      data.products.forEach(p => {
        const sec = (p.condition_type && p.condition_type !== 'Neuf' && p.condition_type !== 'Occasion') ? p.condition_type : 'Rayon Principal';
        if (!grouped[sec]) grouped[sec] = [];
        grouped[sec].push(p);
      });

      container.innerHTML = Object.keys(grouped).map(secName => `
        <div class="mb-6">
          <h4 class="font-bold text-slate-900 text-sm mb-3 flex items-center">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-600 me-2"></span> ${secName} (${grouped[secName].length})
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            ${grouped[secName].map(p => `
              <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex flex-col justify-between relative group">
                <div>
                  <div class="relative aspect-[4/3] rounded-xl overflow-hidden mb-2">
                    <img src="${(p.images && p.images.length > 0) ? p.images[0] : 'https://via.placeholder.com/200'}" class="w-full h-full object-cover">
                    ${p.original_price && parseFloat(p.original_price) > parseFloat(p.price) ? `
                      <span class="absolute top-2 left-2 bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full shadow">
                        🏷️ -${Math.round(((parseFloat(p.original_price) - parseFloat(p.price)) / parseFloat(p.original_price)) * 100)}% PROMO
                      </span>
                    ` : ''}
                  </div>

                  <h4 class="font-bold text-slate-800 text-xs truncate">${p.title}</h4>

                  <!-- Strikethrough Promo Price -->
                  <div class="flex items-center space-x-1.5 mt-0.5 mb-2">
                    ${p.original_price && parseFloat(p.original_price) > parseFloat(p.price) ? `
                      <span class="text-xs font-bold text-slate-400 line-through">${parseFloat(p.original_price).toLocaleString()} MAD</span>
                      <span class="text-xs font-extrabold text-emerald-600">${parseFloat(p.price).toLocaleString()} MAD</span>
                    ` : `
                      <span class="text-xs font-extrabold text-emerald-600">${parseFloat(p.price).toLocaleString()} MAD</span>
                    `}
                  </div>

                  ${p.options && p.options.length > 0 ? `
                    <div class="space-y-1 mb-3">
                      ${p.options.map(opt => `
                        <div class="flex items-center space-x-1 text-[10px] bg-white p-1 rounded border border-slate-200">
                          ${opt.image ? `<img src="${opt.image}" class="w-4 h-4 rounded object-cover">` : ''}
                          <span class="font-semibold text-slate-700 flex-1 truncate">${opt.name}</span>
                          <span class="font-bold text-emerald-600">+${opt.price} MAD</span>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>

                <div class="pt-2 border-t border-slate-200 flex items-center justify-between gap-1">
                  <button onclick="openEditVendorProductModal(${p.id})" class="flex-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px] py-1.5 rounded-lg transition flex items-center justify-center">
                    <i class="fa-solid fa-pen-to-square me-1"></i> Modifier
                  </button>
                  <button onclick="deleteVendorProduct(${p.id})" class="bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[11px] px-2.5 py-1.5 rounded-lg transition flex items-center">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Error loading vendor products:', err);
  }
}

function showVendorTab(tabName) {
  ['orders', 'products'].forEach(t => {
    const content = document.getElementById(`vtabContent-${t}`);
    const btn = document.getElementById(`vtabBtn-${t}`);
    if (content) content.classList.add('hidden');
    if (btn) {
      btn.classList.remove('border-emerald-600', 'text-emerald-600');
      btn.classList.add('text-slate-500');
    }
  });

  const activeContent = document.getElementById(`vtabContent-${tabName}`);
  const activeBtn = document.getElementById(`vtabBtn-${tabName}`);
  if (activeContent) activeContent.classList.remove('hidden');
  if (activeBtn) activeBtn.classList.add('border-emerald-600', 'text-emerald-600');
}
