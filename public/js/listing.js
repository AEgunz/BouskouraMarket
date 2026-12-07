// Listing Page logic, Gallery Slider, Quick Filter Pills, Top Featured Foods Carousel, Food & Pharmacy Category Sliders, Clear Seller Online Badges, Promo Strikethrough & Standalone Pharmacy Tab

let loadedCategories = [];
let activeMode = 'classifieds';
let detailImagesArr = [];
let currentDetailImageIdx = 0;
window.currentFoodProductsCache = [];
window.currentSelectedFoodCategory = '';

document.addEventListener('DOMContentLoaded', () => {
  fetchCategories();

  if (document.getElementById('listingsGrid')) {
    setupMarketplaceTabs();
    setupFilters();
    renderQuickFilterPills();
    loadListings();
  }

  if (document.getElementById('postAdForm')) {
    setupPostAdForm();
  }

  if (document.getElementById('listingDetailContainer')) {
    loadListingDetails();
  }
});

// Re-render when language changes
window.addEventListener('langChanged', () => {
  populateCategoryDropdowns(loadedCategories);
  if (document.getElementById('listingsGrid')) {
    renderQuickFilterPills();
    loadListings();
  }
  if (document.getElementById('listingDetailContainer')) {
    loadListingDetails();
  }
});

function scrollFoodCategoryChips(offset) {
  const bar = document.getElementById('foodCategoryChipsBar');
  if (bar) {
    bar.scrollBy({ left: offset, behavior: 'smooth' });
  }
}

function switchMarketplaceTab(mode) {
  activeMode = mode;
  window.currentSelectedFoodCategory = '';

  const tabs = ['classifieds', 'food', 'groceries', 'pharmacy'];
  tabs.forEach(tMode => {
    const b = document.getElementById(`tabBtn-${tMode}`);
    if (b) {
      if (tMode === mode) {
        b.className = 'bg-emerald-600 text-white font-bold px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition border border-emerald-500/50';
      } else {
        b.className = 'bg-white text-slate-700 hover:bg-slate-100 font-bold px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm transition';
      }
    }
  });

  loadListings();
}

function setupMarketplaceTabs() {
  const tabs = ['classifieds', 'food', 'groceries', 'pharmacy'];
  tabs.forEach(mode => {
    const btn = document.getElementById(`tabBtn-${mode}`);
    if (btn) {
      btn.addEventListener('click', () => {
        switchMarketplaceTab(mode);
      });
    }
  });
}

function renderQuickFilterPills() {
  const catContainer = document.getElementById('quickCategoryPills');
  const neighContainer = document.getElementById('quickNeighborhoodPills');
  if (!catContainer || !neighContainer) return;

  const isAr = currentLang === 'ar';

  const catPills = [
    { id: '', label: isAr ? '✨ الكل' : '✨ Tous' },
    { id: 'promo', label: isAr ? '🏷️ تخفيضات وعروض %' : '🏷️ Offres & Promos %' },
    { id: '1', label: isAr ? '💻 إلكترونيات' : '💻 Électronique' },
    { id: '2', label: isAr ? '🚗 سيارات' : '🚗 Véhicules' },
    { id: '3', label: isAr ? '<ctrl42> أثاث' : '🛋️ Meubles' },
    { id: '4', label: isAr ? '👕 موضة' : '👕 Mode' },
    { id: '8', label: isAr ? '🍔 مطاعم' : '🍔 Restos & Food' },
    { id: '9', label: isAr ? '🛒 بقالة' : '🛒 Épicerie' },
    { id: '10', label: isAr ? '💊 صيدلية' : '💊 Pharmacie' },
    { id: '12', label: isAr ? '🖨️ طباعة' : '🖨️ Imprimerie' }
  ];

  catContainer.innerHTML = catPills.map((pill, idx) => `
    <button onclick="filterByQuickPill('category', '${pill.id}')" class="quick-pill ${idx === 0 ? 'bg-emerald-600 text-white shadow-sm' : (pill.id === 'promo' ? 'bg-red-600 text-white shadow-sm font-black' : 'bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200')} text-xs font-bold px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-full transition shrink-0">
      ${pill.label}
    </button>
  `).join('');

  const neighPills = [
    { id: '', label: isAr ? 'الكل' : 'Tous' },
    { id: 'Ville Verte', label: isAr ? 'المدينة الخضراء' : 'Ville Verte' },
    { id: 'Bouskoura Centre', label: isAr ? 'بوسكورة المركز' : 'Bouskoura Centre' },
    { id: 'Victoria', label: isAr ? 'فيكتوريا' : 'Victoria' },
    { id: 'Ennassr', label: isAr ? 'النصر' : 'Ennassr' },
    { id: 'Oulad Saleh', label: isAr ? 'أولاد صالح' : 'Oulad Saleh' }
  ];

  neighContainer.innerHTML = `
    <span class="text-xs font-bold text-slate-400 py-1 flex items-center shrink-0 me-1"><i class="fa-solid fa-location-dot text-emerald-600 me-1"></i> ${isAr ? 'الحي:' : 'Quartier:'}</span>
    ${neighPills.map((pill, idx) => `
      <button onclick="filterByQuickPill('neighborhood', '${pill.id}')" class="quick-n-pill ${idx === 0 ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'} text-[11px] font-bold px-2.5 py-1 rounded-full transition shrink-0">
        ${pill.label}
      </button>
    `).join('')}
  `;
}

function filterByQuickPill(type, value) {
  if (type === 'category') {
    if (value === 'promo') {
      loadPromoListingsFromDB();
      return;
    }

    const categorySelect = document.getElementById('categorySelect');
    if (categorySelect) categorySelect.value = value;
  } else if (type === 'neighborhood') {
    const neighborhoodSelect = document.getElementById('neighborhoodSelect');
    if (neighborhoodSelect) neighborhoodSelect.value = value;
  }

  const query = {};
  const searchInput = document.getElementById('searchInput');
  const categorySelect = document.getElementById('categorySelect');
  const neighborhoodSelect = document.getElementById('neighborhoodSelect');

  if (searchInput && searchInput.value) query.q = searchInput.value;
  if (categorySelect && categorySelect.value) query.category = categorySelect.value;
  if (neighborhoodSelect && neighborhoodSelect.value) query.neighborhood = neighborhoodSelect.value;

  loadListings(query);
}

async function loadPromoListingsFromDB() {
  const grid = document.getElementById('listingsGrid');
  const countEl = document.getElementById('listingsCount');
  if (!grid) return;

  grid.innerHTML = `
    <div class="col-span-full text-center py-12">
      <i class="fa-solid fa-spinner fa-spin text-3xl text-red-600 mb-3"></i>
      <p class="text-slate-500 font-medium">Recherche des offres promo en cours...</p>
    </div>
  `;

  try {
    const res = await fetch('/api/listings?has_promo=true');
    const data = await res.json();

    if (data.success) {
      const listings = data.listings;
      if (countEl) countEl.textContent = `${listings.length} ${currentLang === 'ar' ? 'تخفيضات وعروض خاصة' : 'offres promotionnelles'}`;

      if (listings.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-100 p-8">
            <i class="fa-solid fa-tag text-4xl text-amber-400 mb-3"></i>
            <h3 class="text-base font-bold text-slate-800">${currentLang === 'ar' ? 'لا توجد تخفيضات حالية.' : 'Aucune offre promotionnelle actuellement.'}</h3>
            <p class="text-xs text-slate-500 mt-1">${currentLang === 'ar' ? 'تابعنا لمعرفة آخر العروض والتخفيضات اليومية.' : 'Revenez bientôt pour découvrir les prochaines remises !'}</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = listings.map(item => {
        if (item.listing_type === 'store_product') {
          return renderFoodProductCard(item);
        } else {
          return renderListingCard(item);
        }
      }).join('');
    }
  } catch (err) {
    grid.innerHTML = `<p class="col-span-full text-center text-red-500 py-8">Erreur lors de la recherche des promos.</p>`;
  }
}

// SEPARATE FOOD & PHARMACY CATEGORY QUICK FILTER CHIPS
function filterFoodDishesByCategory(catName) {
  window.currentSelectedFoodCategory = catName;

  document.querySelectorAll('.food-cat-pill').forEach(btn => {
    btn.classList.remove('bg-emerald-600', 'text-white', 'shadow-sm');
    btn.classList.add('bg-white', 'text-slate-700');
  });

  const activeBtn = event ? event.currentTarget : null;
  if (activeBtn) {
    activeBtn.classList.remove('bg-white', 'text-slate-700');
    activeBtn.classList.add('bg-emerald-600', 'text-white', 'shadow-sm');
  }

  renderFilteredFoodDishes();
}

function renderFilteredFoodDishes() {
  const container = document.getElementById('foodDishesGrid');
  if (!container) return;

  const cat = window.currentSelectedFoodCategory;
  const allProds = window.currentFoodProductsCache || [];

  let filtered = allProds;
  if (cat && cat.trim() !== '') {
    filtered = allProds.filter(p => {
      const section = p.condition_type || '';
      return section.toLowerCase().includes(cat.toLowerCase()) || cat.toLowerCase().includes(section.toLowerCase());
    });
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full text-center py-10 bg-white rounded-2xl border border-slate-100 p-6">
        <p class="text-xs text-slate-400 font-semibold">${currentLang === 'ar' ? `لا توجد منتجات متاحة في صنف "${cat}".` : `Aucun produit disponible dans la catégorie "${cat}".`}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(prod => renderFoodProductCard(prod)).join('');
}

async function fetchCategories() {
  try {
    const res = await fetch('/api/listings/categories');
    const data = await res.json();
    if (data.success) {
      loadedCategories = data.categories;
      populateCategoryDropdowns(loadedCategories);
    }
  } catch (err) {
    console.error('Error fetching categories:', err);
  }
}

function populateCategoryDropdowns(categories) {
  const selectElements = document.querySelectorAll('.category-dropdown');
  selectElements.forEach(select => {
    const defaultOptionText = select.getAttribute('data-default') || (currentLang === 'ar' ? 'جميع الأصناف' : 'Toutes les catégories');
    select.innerHTML = `<option value="">${defaultOptionText}</option>`;
    categories.forEach(cat => {
      const name = currentLang === 'ar' ? cat.name_ar : cat.name_fr;
      select.innerHTML += `<option value="${cat.id}">${name}</option>`;
    });
  });
}

async function loadListings(queryParams = {}) {
  const grid = document.getElementById('listingsGrid');
  const countEl = document.getElementById('listingsCount');
  if (!grid) return;

  grid.innerHTML = `
    <div class="col-span-full text-center py-12">
      <i class="fa-solid fa-spinner fa-spin text-3xl text-emerald-600 mb-3"></i>
      <p class="text-slate-500 font-medium">${t('loading')}</p>
    </div>
  `;

  if (activeMode === 'food' || activeMode === 'groceries' || activeMode === 'pharmacy') {
    loadStoresAndProducts(activeMode, queryParams);
    return;
  }

  // Classifieds Tab strictly loads P2P Classified Ads
  const searchParams = new URLSearchParams({ ...queryParams, listing_type: 'classified' });
  try {
    const res = await fetch(`/api/listings?${searchParams.toString()}`);
    const data = await res.json();

    if (data.success) {
      const listings = data.listings;
      if (countEl) countEl.textContent = `${listings.length} ${currentLang === 'ar' ? 'عروض' : (listings.length > 1 ? 'annonces' : 'annonce')}`;

      if (listings.length === 0) {
        grid.innerHTML = renderEmptyState();
        return;
      }

      grid.innerHTML = listings.map(item => renderListingCard(item)).join('');
    }
  } catch (err) {
    grid.innerHTML = `<p class="col-span-full text-center text-red-500 py-8">Erreur de chargement des annonces.</p>`;
  }
}

// Load Food / Grocery / Pharmacy Section with Strict Category Store Filtering
async function loadStoresAndProducts(type, queryParams) {
  const grid = document.getElementById('listingsGrid');
  const countEl = document.getElementById('listingsCount');

  try {
    const targetType = type === 'groceries' ? 'grocery' : type;
    const searchParams = new URLSearchParams({ ...queryParams, type: targetType });
    const storesRes = await fetch(`/api/stores?${searchParams.toString()}`);
    const storesData = await storesRes.json();

    const prodsRes = await fetch(`/api/listings?listing_type=store_product`);
    const prodsData = await prodsRes.json();

    if (storesData.success) {
      const stores = storesData.stores;
      const validStoreIds = stores.map(s => s.id);
      const allProducts = prodsData.success ? prodsData.listings : [];

      // Strictly filter products to match stores of the active tab
      const filteredProducts = allProducts.filter(p => {
        if (p.store_id && validStoreIds.includes(p.store_id)) return true;
        if (targetType === 'food') return p.category_id === 8;
        if (targetType === 'grocery') return p.category_id === 9;
        if (targetType === 'pharmacy') return p.category_id === 10;
        return false;
      });

      window.currentFoodProductsCache = filteredProducts;

      const isAr = currentLang === 'ar';

      if (countEl) {
        const storeLabel = targetType === 'food'
          ? (isAr ? 'مطاعم ومحلات الأكل' : 'commerces food')
          : (targetType === 'grocery'
            ? (isAr ? 'محلات البقالة' : 'boutiques épicerie')
            : (isAr ? 'صيدليات ومحلات البارافارماسي' : 'pharmacies & parapharmacies'));

        countEl.textContent = `${stores.length} ${storeLabel} • ${filteredProducts.length} ${isAr ? 'منتجات ووجبات' : 'plats & produits'}`;
      }

      let html = '';

      let featuredProducts = [];
      let gridProducts = filteredProducts;

      if ((targetType === 'food' || targetType === 'pharmacy') && filteredProducts.length > 0) {
        const promoProducts = filteredProducts.filter(p => p.original_price && parseFloat(p.original_price) > parseFloat(p.price));
        featuredProducts = promoProducts.length > 0 ? promoProducts : filteredProducts.slice(0, 3);
        const featuredIds = featuredProducts.map(p => p.id);
        gridProducts = filteredProducts.filter(p => !featuredIds.includes(p.id));
        if (gridProducts.length === 0) gridProducts = filteredProducts;
      }

      // 1. FOOD CATEGORIES QUICK FILTER CHIPS SLIDER BAR
      if (targetType === 'food') {
        html += `
          <div class="col-span-full mb-4">
            <div class="relative flex items-center group w-full">

              <!-- Left Slider Arrow Button -->
              <button onclick="scrollFoodCategoryChips(-250)" class="hidden sm:flex absolute left-0 z-10 w-8 h-8 rounded-full bg-white/95 shadow-md border border-slate-200 items-center justify-center text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition -ms-3">
                <i class="fa-solid ${isAr ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs"></i>
              </button>

              <!-- Scrollable Chips Container -->
              <div id="foodCategoryChipsBar" class="flex items-center overflow-x-auto space-x-2 ${isAr ? 'space-x-reverse' : ''} py-2 scroll-smooth scrollbar-none w-full">
                <button onclick="filterFoodDishesByCategory('')" class="food-cat-pill bg-emerald-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full transition shrink-0 shadow-sm">
                  ${isAr ? '✨ كل الوجبات' : '✨ Tous les Plats'}
                </button>
                <button onclick="filterFoodDishesByCategory('Pizzas')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🍕 ${isAr ? 'بيتزا' : 'Pizzas'}
                </button>
                <button onclick="filterFoodDishesByCategory('Burgers')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🍔 ${isAr ? 'برغر' : 'Burgers'}
                </button>
                <button onclick="filterFoodDishesByCategory('Tacos')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🌮 ${isAr ? 'طاكوس' : 'Tacos'}
                </button>
                <button onclick="filterFoodDishesByCategory('Sandwiches')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🥪 ${isAr ? 'ساندويتشات' : 'Sandwiches'}
                </button>
                <button onclick="filterFoodDishesByCategory('Paninis')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🥖 ${isAr ? 'بانيني' : 'Paninis'}
                </button>
                <button onclick="filterFoodDishesByCategory('Grillades')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🥩 ${isAr ? 'مشويات' : 'Grillades'}
                </button>
                <button onclick="filterFoodDishesByCategory('Plats Marocains')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🍲 ${isAr ? 'طواجن وأطباق مغربية' : 'Plats Marocains'}
                </button>
                <button onclick="filterFoodDishesByCategory('Sushis')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🍣 ${isAr ? 'سوشي' : 'Sushis'}
                </button>
                <button onclick="filterFoodDishesByCategory('Crêpes')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🥞 ${isAr ? 'كريب' : 'Crêpes'}
                </button>
                <button onclick="filterFoodDishesByCategory('Gaufres')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🧇 ${isAr ? 'وافل' : 'Gaufres'}
                </button>
                <button onclick="filterFoodDishesByCategory('Petit Déjeuner')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🍳 ${isAr ? 'فطور الصباح' : 'Petit Déjeuner'}
                </button>
                <button onclick="filterFoodDishesByCategory('Boissons')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🥤 ${isAr ? 'مشروبات وعصائر' : 'Boissons & Jus'}
                </button>
                <button onclick="filterFoodDishesByCategory('Desserts')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🍰 ${isAr ? 'حلويات ومثلجات' : 'Desserts & Glaces'}
                </button>
              </div>

              <!-- Right Slider Arrow Button -->
              <button onclick="scrollFoodCategoryChips(250)" class="hidden sm:flex absolute right-0 z-10 w-8 h-8 rounded-full bg-white/95 shadow-md border border-slate-200 items-center justify-center text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition -me-3">
                <i class="fa-solid ${isAr ? 'fa-chevron-left' : 'fa-chevron-right'} text-xs"></i>
              </button>

            </div>
          </div>
        `;
      }

      // 1.B PHARMACY CATEGORIES QUICK FILTER CHIPS SLIDER BAR
      if (targetType === 'pharmacy') {
        html += `
          <div class="col-span-full mb-4">
            <div class="relative flex items-center group w-full">

              <!-- Left Slider Arrow Button -->
              <button onclick="scrollFoodCategoryChips(-250)" class="hidden sm:flex absolute left-0 z-10 w-8 h-8 rounded-full bg-white/95 shadow-md border border-slate-200 items-center justify-center text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition -ms-3">
                <i class="fa-solid ${isAr ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs"></i>
              </button>

              <!-- Scrollable Chips Container -->
              <div id="foodCategoryChipsBar" class="flex items-center overflow-x-auto space-x-2 ${isAr ? 'space-x-reverse' : ''} py-2 scroll-smooth scrollbar-none w-full">
                <button onclick="filterFoodDishesByCategory('')" class="food-cat-pill bg-emerald-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full transition shrink-0 shadow-sm">
                  ${isAr ? '✨ كل منتجات الصيدلية' : '✨ Tous les Produits'}
                </button>
                <button onclick="filterFoodDishesByCategory('Soins')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🧴 ${isAr ? 'العناية والتجميل' : 'Soins & Cosmétiques'}
                </button>
                <button onclick="filterFoodDishesByCategory('Bébé')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  👶 ${isAr ? 'مستلزمات الرضع والأم' : 'Bébé & Maternité'}
                </button>
                <button onclick="filterFoodDishesByCategory('Compléments')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  💊 ${isAr ? 'مكملات غذائية وفيتامينات' : 'Compléments Alimentaires'}
                </button>
                <button onclick="filterFoodDishesByCategory('Premiers')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🩹 ${isAr ? 'الإسعافات والضمادات' : 'Premiers Secours'}
                </button>
                <button onclick="filterFoodDishesByCategory('Hygiène')" class="food-cat-pill bg-white hover:bg-emerald-50 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition border border-slate-200 shrink-0">
                  🧼 ${isAr ? 'النظافة الشخصية والأسنان' : 'Hygiène & Dentaire'}
                </button>
              </div>

              <!-- Right Slider Arrow Button -->
              <button onclick="scrollFoodCategoryChips(250)" class="hidden sm:flex absolute right-0 z-10 w-8 h-8 rounded-full bg-white/95 shadow-md border border-slate-200 items-center justify-center text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition -me-3">
                <i class="fa-solid ${isAr ? 'fa-chevron-left' : 'fa-chevron-right'} text-xs"></i>
              </button>

            </div>
          </div>
        `;
      }

      // 2. FEATURED PRODUCTS STRIP / CAROUSEL
      if (featuredProducts.length > 0) {
        html += `
          <div class="col-span-full mb-6">
            <div class="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
              <div class="flex items-center space-x-2 ${isAr ? 'space-x-reverse' : ''}">
                <span class="text-xl">🔥</span>
                <div>
                  <h3 class="text-base sm:text-lg font-extrabold text-slate-900">${isAr ? 'أفضل المنتجات والعروض الكبرى' : 'Featured Products & Offers Strip'}</h3>
                  <p class="text-[11px] text-slate-500">${isAr ? 'عروض حصرية وتخفيضات ممتازة' : 'Sélection vedette et réductions exclusives'}</p>
                </div>
              </div>
              <span class="text-xs font-bold text-emerald-600 hidden sm:flex items-center">
                ${isAr ? 'اسحب لليسار' : 'Glisser vers la droite'} <i class="fa-solid ${isAr ? 'fa-arrow-left ms-1' : 'fa-arrow-right ms-1'}"></i>
              </span>
            </div>

            <div class="flex overflow-x-auto space-x-3.5 ${isAr ? 'space-x-reverse' : ''} pb-3 pt-1 snap-x scroll-smooth scrollbar-none">
              ${featuredProducts.map((prod, idx) => renderFeaturedFoodCard(prod, idx)).join('')}
            </div>
          </div>
        `;
      }

      // 3. PRODUCTS GRID
      const gridTitle = targetType === 'food'
        ? (isAr ? 'الوجبات والأطباق المتاحة' : 'Plats & Menus Disponibles')
        : (targetType === 'pharmacy'
          ? (isAr ? 'منتجات الصيدلية والبارافارماسي المتاحة' : 'Produits & Soins Disponibles')
          : (isAr ? 'المنتجات والمواد الغذائية المتاحة' : 'Produits Épicerie Disponibles'));

      html += `
        <div class="col-span-full mb-8">
          <div class="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 flex items-center">
              <span class="w-3 h-3 rounded-full bg-emerald-600 me-2"></span> ${gridTitle} (${gridProducts.length})
            </h3>
          </div>
          <div id="foodDishesGrid" class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
            ${gridProducts.map(prod => renderFoodProductCard(prod)).join('')}
          </div>
        </div>
      `;

      // 4. STORES LIST
      const storeSectionTitle = targetType === 'food'
        ? (isAr ? 'مطاعم ومحلات الأكل في بوسكورة' : 'Restos & Snacks à Bouskoura')
        : (targetType === 'pharmacy'
          ? (isAr ? 'صيدليات ومحلات البارافارماسي في بوسكورة' : 'Pharmacies & Parapharmacies à Bouskoura')
          : (isAr ? 'محلات البقالة والهوانت' : 'Épiceries & Hanout'));

      html += `
        <div class="col-span-full mt-6">
          <div class="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
            <div class="flex items-center space-x-2 ${isAr ? 'space-x-reverse' : ''}">
              <span class="text-xl">🏪</span>
              <h3 class="text-base sm:text-lg font-extrabold text-slate-900">${storeSectionTitle}</h3>
            </div>
            <span class="text-xs font-semibold text-slate-500">${stores.length} ${isAr ? 'متجر' : 'commerces'}</span>
          </div>

          ${stores.length === 0 ? `
            <p class="text-xs text-slate-400 py-4 text-center bg-white rounded-2xl border border-slate-100 p-6">${isAr ? 'لا توجد متاجر حالياً.' : 'Aucune boutique enregistrée pour le moment.'}</p>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 w-full">
              ${stores.map(store => renderStoreCard(store)).join('')}
            </div>
          `}
        </div>
      `;

      grid.innerHTML = html;
    }
  } catch (err) {
    console.error('Error loading stores and products:', err);
    grid.innerHTML = `<p class="col-span-full text-center text-red-500 py-8">Erreur de chargement des boutiques et plats.</p>`;
  }
}

// TOP STRIP FEATURED DISH CARD (Top Brands & Big Savings)
function renderFeaturedFoodCard(item, idx) {
  let imagesArr = [];
  try {
    imagesArr = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
  } catch (e) {
    imagesArr = [];
  }
  const imageSrc = (imagesArr && imagesArr.length > 0) ? imagesArr[0] : 'https://via.placeholder.com/300x200';
  const curr = getCurrencySymbol();
  const isAr = currentLang === 'ar';

  const isStoreOpen = item.store_computed_is_open === 1 || item.store_computed_is_open === undefined;
  const isBigSavings = idx % 2 === 0;
  const badgeText = isBigSavings
    ? (isAr ? '💰 توفير كبير' : '💰 Big Savings')
    : (isAr ? '🔥 الأكثر طلباً' : '🔥 Top Brand');
  const badgeBg = isBigSavings ? 'bg-amber-500' : 'bg-red-600';

  const hasPromo = item.original_price && parseFloat(item.original_price) > parseFloat(item.price);
  const discountPercent = hasPromo ? Math.round(((parseFloat(item.original_price) - parseFloat(item.price)) / parseFloat(item.original_price)) * 100) : 0;

  return `
    <div class="w-[210px] sm:w-[250px] shrink-0 snap-start bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between group p-2.5">
      <div>
        <div class="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-2">
          <img src="${imageSrc}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300 ${!isStoreOpen ? 'grayscale opacity-75' : ''}">

          ${!isStoreOpen ? `
            <span class="absolute top-2 right-2 bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm">
              🔴 ${isAr ? 'مغلق' : 'Fermé'}
            </span>
          ` : (hasPromo ? `
            <span class="absolute top-2 left-2 bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm">
              🏷️ -${discountPercent}% ${isAr ? 'تخفيض' : 'OFF'}
            </span>
          ` : `
            <span class="absolute top-2 left-2 ${badgeBg} text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm">
              ${badgeText}
            </span>
          `)}

          <span class="absolute bottom-2 right-2 bg-slate-900/80 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded-md truncate max-w-[85%]">
            <i class="fa-solid fa-location-dot me-0.5 text-emerald-400"></i> ${item.neighborhood}
          </span>
        </div>

        <span class="text-[9px] font-bold text-emerald-600 uppercase tracking-wider block truncate mb-0.5">${item.store_name || 'Resto Bouskoura'}</span>
        <h4 class="font-bold text-slate-800 text-xs sm:text-sm line-clamp-1 hover:text-emerald-600 transition leading-snug">
          <a href="/ad-details.html?id=${item.id}">${item.title}</a>
        </h4>
      </div>

      <div class="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between">
        <div class="flex items-center space-x-1">
          ${hasPromo ? `
            <span class="text-[10px] sm:text-xs font-bold text-slate-400 line-through me-1">${parseFloat(item.original_price).toLocaleString()}</span>
            <span class="text-xs sm:text-sm font-black text-slate-900">${parseFloat(item.price).toLocaleString()} <span class="text-[10px] font-semibold text-emerald-600">${curr}</span></span>
          ` : `
            <span class="text-xs sm:text-sm font-black text-slate-900">${parseFloat(item.price).toLocaleString()} <span class="text-[10px] font-semibold text-emerald-600">${curr}</span></span>
          `}
        </div>

        ${isStoreOpen ? `
          <button onclick="addFoodProductToCart(${item.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-xl shadow-xs transition flex items-center">
            <i class="fa-solid fa-plus me-1"></i> ${isAr ? 'أضف' : 'Ajouter'}
          </button>
        ` : `
          <button disabled class="bg-slate-200 text-slate-500 font-bold text-[10px] px-2.5 py-1.5 rounded-xl cursor-not-allowed flex items-center">
            <i class="fa-solid fa-lock me-1"></i> ${isAr ? 'مغلق' : 'Fermé'}
          </button>
        `}
      </div>
    </div>
  `;
}

// STORE CARD
function renderStoreCard(store) {
  const logo = store.logo || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300';
  const isFood = store.type === 'food' || store.category_type === 'food';
  const isPharmacy = store.type === 'pharmacy' || store.category_type === 'pharmacy';
  const curr = getCurrencySymbol();
  const isAr = currentLang === 'ar';

  const isOpen = store.computed_is_open === 1;
  const statusBadgeClass = isOpen
    ? 'text-emerald-700 bg-emerald-50 border-emerald-200/60'
    : 'text-red-700 bg-red-50 border-red-200/60';

  const statusText = isAr
    ? (store.status_text_ar || (isOpen ? 'مفتوح' : 'مغلق'))
    : (store.status_text_fr || (isOpen ? 'Ouvert' : 'Fermé'));

  const storeBadgeText = isPharmacy
    ? (isAr ? '💊 صيدلية' : '💊 Pharmacie')
    : (isFood ? (isAr ? '🍔 مطعم' : '🍔 Resto') : (isAr ? '🛒 بقالة' : '🛒 Épicerie'));

  return `
    <div class="bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-slate-200 overflow-hidden flex flex-col group w-full">
      <div class="flex flex-row md:flex-col w-full h-full p-2.5 sm:p-4 gap-3 sm:gap-4 items-center md:items-stretch">

        <!-- Store Banner / Thumbnail -->
        <div class="relative w-28 h-28 sm:w-36 sm:h-36 md:w-full md:aspect-[16/9] shrink-0 rounded-xl overflow-hidden bg-slate-100">
          <img src="${logo}" alt="${store.name}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">

          <span class="absolute top-1.5 left-1.5 bg-slate-900/80 backdrop-blur-sm text-white text-[9px] sm:text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
            ${storeBadgeText}
          </span>

          ${store.is_verified ? `
            <span class="absolute top-1.5 right-1.5 bg-emerald-600 text-white text-[9px] px-1.5 py-0.5 rounded font-bold flex items-center">
              <i class="fa-solid fa-circle-check me-0.5"></i> ${t('verified')}
            </span>
          ` : ''}
        </div>

        <!-- Store Details & Actions -->
        <div class="flex-1 flex flex-col justify-between h-full min-w-0">
          <div>
            <div class="flex items-center justify-between gap-1 mb-1">
              <h3 class="font-extrabold text-slate-900 text-sm sm:text-base hover:text-emerald-600 transition truncate">
                <a href="/store.html?id=${store.id}">${store.name}</a>
              </h3>
              <span class="text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 border ${statusBadgeClass}">
                ${isOpen ? '🟢' : '🔴'} ${statusText}
              </span>
            </div>

            <p class="text-[11px] text-slate-500 line-clamp-2 mb-2 leading-relaxed">${store.description || 'Commerce local à Bouskoura'}</p>
          </div>

          <div>
            <div class="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5 text-[10px] sm:text-[11px] text-slate-600">
              <span class="font-medium truncate">
                <i class="fa-solid fa-location-dot text-emerald-600 me-1"></i> ${store.neighborhood}
              </span>
              <span class="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                🚴 20-35 min • ${isAr ? 'التوصيل:' : 'Livraison:'} ${parseFloat(store.delivery_fee).toFixed(0)} ${curr}
              </span>
            </div>

            <a href="/store.html?id=${store.id}" class="mt-2.5 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-xs text-center transition flex items-center justify-center space-x-1 shadow-xs">
              <i class="fa-solid fa-notes-medical me-1.5"></i>
              <span>${t('view_menu')}</span>
            </a>
          </div>
        </div>

      </div>
    </div>
  `;
}

// 2 CARDS PER LINE ON MOBILE PHONES WITH PROMO PRICE & STORE OPEN/CLOSED CHECK
function renderFoodProductCard(item) {
  let imagesArr = [];
  try {
    imagesArr = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
  } catch (e) {
    imagesArr = [];
  }
  const imageSrc = (imagesArr && imagesArr.length > 0) ? imagesArr[0] : 'https://via.placeholder.com/400x300?text=Pas+d+image';
  const curr = getCurrencySymbol();
  const isAr = currentLang === 'ar';

  const isStoreOpen = item.store_computed_is_open === 1 || item.store_computed_is_open === undefined;
  const statusText = isAr ? (item.store_status_text_ar || 'مغلق') : (item.store_status_text_fr || 'Fermé');

  const hasPromo = item.original_price && parseFloat(item.original_price) > parseFloat(item.price);
  const discountPercent = hasPromo ? Math.round(((parseFloat(item.original_price) - parseFloat(item.price)) / parseFloat(item.original_price)) * 100) : 0;

  return `
    <div class="bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-slate-200 overflow-hidden flex flex-col justify-between group p-2.5 sm:p-4">
      <div>
        <div class="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 mb-2">
          <img src="${imageSrc}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300 ${!isStoreOpen ? 'grayscale opacity-75' : ''}">

          ${!isStoreOpen ? `
            <span class="absolute top-1.5 left-1.5 bg-red-600/90 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm">
              🔴 ${isAr ? 'مغلق' : 'Fermé'}
            </span>
          ` : (hasPromo ? `
            <span class="absolute top-1.5 left-1.5 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-sm">
              🏷️ -${discountPercent}% ${isAr ? 'تخفيض' : 'OFF'}
            </span>
          ` : '')}

          <span class="absolute bottom-1.5 right-1.5 bg-slate-900/80 backdrop-blur-sm text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md truncate max-w-[90%]">
            <i class="fa-solid fa-location-dot me-0.5 text-emerald-400"></i> ${item.neighborhood}
          </span>
        </div>

        <span class="text-[9px] sm:text-[10px] font-bold text-emerald-600 uppercase tracking-wider block mb-0.5 truncate">${item.store_name || 'Commerce Bouskoura'}</span>
        <h3 class="font-bold text-slate-800 text-xs sm:text-sm line-clamp-1 hover:text-emerald-600 transition leading-snug">
          <a href="/ad-details.html?id=${item.id}">${item.title}</a>
        </h3>
        <p class="text-[10px] sm:text-xs text-slate-500 line-clamp-1 mt-0.5 mb-2">${item.description}</p>
      </div>

      <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
        <div class="flex items-center space-x-1">
          ${hasPromo ? `
            <span class="text-[10px] sm:text-xs font-bold text-slate-400 line-through me-1">${parseFloat(item.original_price).toLocaleString()}</span>
            <span class="text-xs sm:text-base font-extrabold text-emerald-600">${parseFloat(item.price).toLocaleString()} <span class="text-[9px] sm:text-xs font-semibold">${curr}</span></span>
          ` : `
            <span class="text-xs sm:text-base font-extrabold text-emerald-600">${parseFloat(item.price).toLocaleString()} <span class="text-[9px] sm:text-xs font-semibold">${curr}</span></span>
          `}
        </div>

        ${isStoreOpen ? `
          <button onclick="addFoodProductToCart(${item.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] sm:text-xs px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl shadow-sm transition flex items-center">
            <i class="fa-solid fa-cart-shopping me-1"></i> <span class="hidden sm:inline">${t('add_to_cart')}</span><span class="sm:hidden">+</span>
          </button>
        ` : `
          <button disabled title="${statusText}" class="bg-slate-200 text-slate-500 font-bold text-[10px] sm:text-xs px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl cursor-not-allowed flex items-center">
            <i class="fa-solid fa-lock me-1"></i> ${isAr ? 'مغلق' : 'Fermé'}
          </button>
        `}
      </div>
    </div>
  `;
}

function addFoodProductToCart(productId) {
  const prod = window.currentFoodProductsCache.find(p => p.id === productId);
  if (!prod) return;

  const isStoreOpen = prod.store_computed_is_open === 1 || prod.store_computed_is_open === undefined;
  if (!isStoreOpen) {
    const isAr = currentLang === 'ar';
    showAlert(isAr ? `عذراً، متجر ${prod.store_name || ''} مغلق حالياً ولا يمكنك إضافة منتجاته إلى السلة!` : `Désolé, ${prod.store_name || 'ce commerce'} est actuellement FERMÉ. Impossible d'ajouter des produits au panier.`, 'error');
    return;
  }

  const storeObj = {
    id: prod.store_id || 1,
    name: prod.store_name || 'Commerce Bouskoura',
    delivery_fee: prod.store_delivery_fee || 10,
    computed_is_open: prod.store_computed_is_open,
    is_open: prod.store_computed_is_open
  };

  addToCart(storeObj, prod);
}

// RENDER CLASSIFIED ADS WITH CLEAR SELLER ONLINE / OFFLINE BADGES
function renderListingCard(item) {
  let imagesArr = [];
  try {
    imagesArr = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
  } catch (e) {
    imagesArr = [];
  }
  const imageSrc = (imagesArr && imagesArr.length > 0) ? imagesArr[0] : 'https://via.placeholder.com/400x300?text=Pas+d+image';
  const categoryName = currentLang === 'ar' ? (item.category_name_ar || item.category_name_fr) : item.category_name_fr;
  const conditionBadgeClass = item.condition_type === 'Neuf' ? 'badge-neuf' : 'badge-occasion';
  const conditionText = item.condition_type === 'Neuf' ? t('new') : t('used');

  const isOnline = item.seller_is_online;
  const curr = getCurrencySymbol();
  const isAr = currentLang === 'ar';

  const sellerStatusText = isAr
    ? (isOnline ? 'البائع متصل' : 'البائع غير متصل')
    : (isOnline ? 'Vendeur En ligne' : 'Vendeur Hors ligne');

  return `
    <div class="bg-white rounded-xl shadow-sm hover:shadow-md transition border border-slate-200/80 overflow-hidden flex flex-col group p-2 sm:p-4">
      <div class="relative aspect-[4/3] bg-slate-100 overflow-hidden rounded-lg">
        <img src="${imageSrc}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">

        <span class="absolute top-1.5 left-1.5 ${conditionBadgeClass} text-[9px] sm:text-xs font-bold px-1.5 py-0.5 rounded-md shadow-xs">
          ${conditionText}
        </span>

        <!-- CLEAR SELLER ONLINE / OFFLINE STATUS BADGE -->
        <span class="absolute top-1.5 right-1.5 ${isOnline ? 'bg-emerald-600/95 text-white' : 'bg-slate-900/75 text-slate-200'} backdrop-blur-sm text-[8px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center">
          <span class="w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-300 animate-pulse' : 'bg-slate-400'} me-1"></span>
          ${sellerStatusText}
        </span>

        <span class="absolute bottom-1.5 right-1.5 bg-slate-900/75 backdrop-blur-sm text-white text-[8px] sm:text-xs font-semibold px-1.5 py-0.5 rounded-md truncate max-w-[90%]">
          <i class="fa-solid fa-location-dot text-emerald-400 me-0.5"></i>${item.neighborhood}
        </span>
      </div>

      <div class="pt-2 flex-1 flex flex-col justify-between">
        <div>
          <div class="text-[9px] sm:text-xs font-medium text-emerald-600 mb-0.5 flex items-center truncate">
            <i class="fa-solid ${item.category_icon || 'fa-tag'} me-1"></i> ${categoryName}
          </div>
          <h3 class="font-bold text-slate-800 text-xs sm:text-base line-clamp-2 hover:text-emerald-600 transition leading-snug">
            <a href="/ad-details.html?id=${item.id}">${item.title}</a>
          </h3>
        </div>

        <div class="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
          <div class="text-xs sm:text-lg font-extrabold text-slate-900">
            ${parseFloat(item.price).toLocaleString()} <span class="text-[9px] sm:text-xs font-semibold text-emerald-600">${curr}</span>
          </div>
          <a href="/ad-details.html?id=${item.id}" class="text-[10px] sm:text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-lg transition whitespace-nowrap">
            ${t('see_offer')}
          </a>
        </div>
      </div>
    </div>
  `;
}

function renderEmptyState() {
  return `
    <div class="col-span-full text-center py-16 bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
      <i class="fa-solid fa-store-slash text-4xl text-slate-300 mb-3"></i>
      <h3 class="text-lg font-semibold text-slate-700">${t('no_listings')}</h3>
      <p class="text-slate-500 text-sm mt-1">Essayez de modifier vos critères de recherche ou soyez le premier à poster une annonce !</p>
      <a href="/post-ad.html" class="inline-block mt-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg shadow transition">
        <i class="fa-solid fa-plus-circle me-1"></i> ${t('post_ad')}
      </a>
    </div>
  `;
}

function setupFilters() {
  const searchInput = document.getElementById('searchInput');
  const categorySelect = document.getElementById('categorySelect');
  const neighborhoodSelect = document.getElementById('neighborhoodSelect');
  const conditionSelect = document.getElementById('conditionSelect');
  const sortSelect = document.getElementById('sortSelect');
  const filterBtn = document.getElementById('filterBtn');
  const resetBtn = document.getElementById('resetBtn');

  const executeFilter = () => {
    const query = {};
    if (searchInput && searchInput.value) query.q = searchInput.value;
    if (categorySelect && categorySelect.value) query.category = categorySelect.value;
    if (neighborhoodSelect && neighborhoodSelect.value) query.neighborhood = neighborhoodSelect.value;
    if (conditionSelect && conditionSelect.value) query.condition_type = conditionSelect.value;
    if (sortSelect && sortSelect.value) query.sort = sortSelect.value;
    loadListings(query);
  };

  if (filterBtn) filterBtn.addEventListener('click', executeFilter);
  if (sortSelect) sortSelect.addEventListener('change', executeFilter);

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (categorySelect) categorySelect.value = '';
      if (neighborhoodSelect) neighborhoodSelect.value = '';
      if (conditionSelect) conditionSelect.value = '';
      if (sortSelect) sortSelect.value = 'newest';
      loadListings();
    });
  }
}

function setupPostAdForm() {
  const form = document.getElementById('postAdForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> ${t('loading')}`;

    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        showAlert('Annonce créée avec succès !', 'success');
        setTimeout(() => {
          window.location.href = `/ad-details.html?id=${data.listingId}`;
        }, 1200);
      } else {
        showAlert(data.message, 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    } catch (err) {
      showAlert('Erreur lors de la création de l\'annonce.', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}

// GALLERY SLIDER & ZOOM FUNCTIONS
function prevDetailImage() {
  if (detailImagesArr.length === 0) return;
  currentDetailImageIdx = (currentDetailImageIdx - 1 + detailImagesArr.length) % detailImagesArr.length;
  updateDetailGalleryUI();
}

function nextDetailImage() {
  if (detailImagesArr.length === 0) return;
  currentDetailImageIdx = (currentDetailImageIdx + 1) % detailImagesArr.length;
  updateDetailGalleryUI();
}

function selectDetailImage(idx) {
  currentDetailImageIdx = idx;
  updateDetailGalleryUI();
}

function updateDetailGalleryUI() {
  const mainImg = document.getElementById('mainDetailImage');
  const zoomImg = document.getElementById('zoomModalImage');
  if (mainImg && detailImagesArr[currentDetailImageIdx]) {
    mainImg.src = detailImagesArr[currentDetailImageIdx];
  }
  if (zoomImg && detailImagesArr[currentDetailImageIdx]) {
    zoomImg.src = detailImagesArr[currentDetailImageIdx];
  }
}

function openImageZoomModal() {
  const modal = document.getElementById('imageZoomModal');
  if (modal) {
    updateDetailGalleryUI();
    modal.classList.remove('hidden');
  }
}

function closeImageZoomModal() {
  const modal = document.getElementById('imageZoomModal');
  if (modal) modal.classList.add('hidden');
}

async function loadListingDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const container = document.getElementById('listingDetailContainer');

  if (!id || !container) return;

  try {
    const res = await fetch(`/api/listings/${id}`);
    const data = await res.json();

    if (!data.success) {
      container.innerHTML = `<div class="text-center py-16 text-red-500 font-semibold">${data.message || 'Annonce non trouvée'}</div>`;
      return;
    }

    const { listing, meetingPoints } = data;
    const isOwner = currentUser && currentUser.id === listing.seller_id;
    const categoryName = currentLang === 'ar' ? listing.category_name_ar : listing.category_name_fr;
    const curr = getCurrencySymbol();
    const isAr = currentLang === 'ar';

    const sellerStatusText = isAr
      ? (listing.seller_is_online ? 'البائع متصل الآن' : 'البائع غير متصل')
      : (listing.seller_is_online ? 'Vendeur En ligne' : 'Vendeur Hors ligne');

    try {
      detailImagesArr = typeof listing.images === 'string' ? JSON.parse(listing.images) : listing.images;
    } catch (e) {
      detailImagesArr = [];
    }
    if (!detailImagesArr || detailImagesArr.length === 0) {
      detailImagesArr = ['https://via.placeholder.com/800x600?text=Pas+d+image'];
    }
    currentDetailImageIdx = 0;

    let storeData = null;
    let storeProducts = [];
    if (listing.store_id) {
      try {
        const storeRes = await fetch(`/api/stores/${listing.store_id}`);
        const sData = await storeRes.json();
        if (sData.success) {
          storeData = sData.store;
          storeProducts = sData.products.filter(p => p.id !== listing.id);
        }
      } catch (e) {}
    }

    window.currentDetailListing = listing;
    window.currentDetailStore = storeData;

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">

          <!-- Interactive Photo Gallery Slider with Arrows & Lightbox Zoom -->
          <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-3 relative group">
            <div class="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-3 relative flex items-center justify-center cursor-zoom-in" onclick="openImageZoomModal()">
              <img id="mainDetailImage" src="${detailImagesArr[0]}" alt="${listing.title}" class="w-full h-full object-contain hover:scale-105 transition duration-300">

              <!-- Zoom Badge Icon -->
              <span class="absolute top-3 right-3 bg-slate-900/70 text-white text-xs px-2.5 py-1 rounded-lg backdrop-blur-sm opacity-90 group-hover:opacity-100 transition shadow-sm">
                <i class="fa-solid fa-magnifying-glass-plus me-1"></i> Zoom
              </span>
            </div>

            ${detailImagesArr.length > 1 ? `
              <!-- Left & Right Slider Control Arrows -->
              <button onclick="event.stopPropagation(); prevDetailImage();" class="absolute left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg flex items-center justify-center transition border border-slate-200 text-base z-10">
                <i class="fa-solid fa-chevron-left"></i>
              </button>
              <button onclick="event.stopPropagation(); nextDetailImage();" class="absolute right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg flex items-center justify-center transition border border-slate-200 text-base z-10">
                <i class="fa-solid fa-chevron-right"></i>
              </button>

              <!-- Thumbnails selector -->
              <div class="grid grid-cols-4 gap-2">
                ${detailImagesArr.map((img, idx) => `
                  <button onclick="selectDetailImage(${idx})" class="aspect-[4/3] rounded-lg overflow-hidden border-2 hover:border-emerald-500 transition focus:border-emerald-600">
                    <img src="${img}" class="w-full h-full object-cover">
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div class="flex flex-wrap items-center gap-2 mb-3">
              <span class="bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">
                <i class="fa-solid ${listing.category_icon || 'fa-tag'} me-1"></i> ${categoryName}
              </span>
              <span class="${listing.condition_type === 'Neuf' ? 'badge-neuf' : 'badge-occasion'} text-xs font-semibold px-3 py-1 rounded-full">
                ${listing.condition_type === 'Neuf' ? t('new') : (listing.condition_type === 'Occasion' ? t('used') : listing.condition_type)}
              </span>
              <span class="bg-slate-100 text-slate-700 text-xs font-medium px-3 py-1 rounded-full">
                <i class="fa-solid fa-location-dot me-1 text-emerald-600"></i> ${listing.neighborhood}
              </span>
            </div>

            <h1 class="text-2xl lg:text-3xl font-bold text-slate-900 mb-4">${listing.title}</h1>

            <div class="flex items-center space-x-2 mb-6">
              ${listing.original_price && parseFloat(listing.original_price) > parseFloat(listing.price) ? `
                <span class="text-xl font-bold text-slate-400 line-through">${parseFloat(listing.original_price).toLocaleString()}</span>
                <span class="text-3xl font-extrabold text-emerald-600">${parseFloat(listing.price).toLocaleString()} <span class="text-base font-semibold">${curr}</span></span>
                <span class="bg-red-600 text-white font-black text-xs px-2 py-0.5 rounded-full me-2">🏷️ -${Math.round(((parseFloat(listing.original_price) - parseFloat(listing.price)) / parseFloat(listing.original_price)) * 100)}% PROMO</span>
              ` : `
                <span class="text-3xl font-extrabold text-emerald-600">${parseFloat(listing.price).toLocaleString()} <span class="text-base font-semibold">${curr}</span></span>
              `}
            </div>

            <div class="border-t border-slate-100 pt-5">
              <h3 class="text-base font-bold text-slate-800 mb-2">Description</h3>
              <p class="text-slate-600 leading-relaxed whitespace-pre-line text-sm lg:text-base">${listing.description}</p>
            </div>
          </div>

          ${storeData ? `
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3 class="font-bold text-slate-900 text-base" data-i18n="more_from_store">${t('more_from_store')}</h3>
                  <p class="text-xs text-slate-500">${storeData.name}</p>
                </div>
                <a href="/store.html?id=${storeData.id}" class="text-xs font-bold text-emerald-600 hover:underline">${t('view_store')} →</a>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                ${storeProducts.map(p => `
                  <div class="flex items-center space-x-3 p-3 border border-slate-100 rounded-xl hover:bg-slate-50">
                    <img src="${(p.images && p.images.length > 0) ? p.images[0] : 'https://via.placeholder.com/100'}" class="w-16 h-16 rounded-lg object-cover">
                    <div class="flex-1">
                      <h4 class="font-bold text-xs text-slate-800">${p.title}</h4>
                      <p class="text-xs font-extrabold text-emerald-600 mt-0.5">${parseFloat(p.price).toLocaleString()} ${curr}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : `
            <div class="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-6">
              <div class="flex items-center space-x-3 mb-4">
                <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                  <i class="fa-solid fa-shield-halved"></i>
                </div>
                <div>
                  <h3 class="font-bold text-slate-900 text-base" data-i18n="safe_meeting">${t('safe_meeting')}</h3>
                  <p class="text-xs text-slate-500">Lieux publics sécurisés à Bouskoura pour finaliser votre transaction.</p>
                </div>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${meetingPoints.map(point => `
                  <div class="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm flex items-start space-x-3">
                    <i class="fa-solid fa-map-pin text-emerald-600 mt-1"></i>
                    <div>
                      <h4 class="font-semibold text-sm text-slate-800">${point.name}</h4>
                      <p class="text-xs text-slate-500">${point.desc}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `}
        </div>

        <div class="space-y-6">
          <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-24">
            <h3 class="text-xs uppercase tracking-wider font-bold text-slate-400 mb-4">${storeData ? 'Boutique' : 'Vendeur'}</h3>

            <div class="flex items-center space-x-4 mb-6">
              <div class="w-14 h-14 rounded-full bg-slate-100 text-emerald-600 flex items-center justify-center text-2xl font-bold border border-slate-200 overflow-hidden">
                <img src="${storeData ? storeData.logo : 'https://via.placeholder.com/100'}" class="w-full h-full object-cover">
              </div>
              <div>
                <h4 class="font-bold text-slate-900 text-lg">${storeData ? storeData.name : listing.seller_name}</h4>

                <!-- Explicit Seller Online / Offline Status Badge -->
                <div class="flex items-center space-x-1.5 mt-0.5">
                  <span class="w-2 h-2 rounded-full ${listing.seller_is_online ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}"></span>
                  <span class="text-xs font-bold ${listing.seller_is_online ? 'text-emerald-600' : 'text-slate-400'}">
                    ${sellerStatusText}
                  </span>
                </div>
                <p class="text-xs text-slate-500 mt-1"><i class="fa-solid fa-location-dot text-emerald-600 me-1"></i> ${listing.neighborhood}, Bouskoura</p>
                ${storeData ? `<a href="/store.html?id=${storeData.id}" class="text-xs text-emerald-600 font-bold hover:underline block mt-1">${t('view_store')} →</a>` : ''}
              </div>
            </div>

            ${!isOwner ? `
              <div class="space-y-3">
                ${storeData ? `
                  <button onclick="addToCart(window.currentDetailStore, window.currentDetailListing)" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-sm flex items-center justify-center space-x-2 transition">
                    <i class="fa-solid fa-cart-shopping me-1"></i>
                    <span data-i18n="add_to_cart">${t('add_to_cart')}</span>
                  </button>
                ` : ''}

                <button onclick="contactSeller(${listing.id})" class="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-4 rounded-xl shadow-sm flex items-center justify-center space-x-2 transition text-sm">
                  <i class="fa-solid fa-comments text-lg me-1"></i>
                  <span data-i18n="contact_seller">${t('contact_seller')}</span>
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    console.error('Error loading listing details:', err);
  }
}

async function contactSeller(listingId) {
  if (!currentUser) {
    showAlert('Veuillez vous connecter pour contacter le vendeur.', 'error');
    setTimeout(() => { window.location.href = '/login.html'; }, 1200);
    return;
  }

  try {
    const res = await fetch('/api/chat/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listing_id: listingId })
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
