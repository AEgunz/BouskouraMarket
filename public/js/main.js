// Main JavaScript Utility, i18n, Cart System, PWA Integration, Mobile Bottom Nav & Strict Closed Store Cart Guard

const translations = {
  fr: {
    site_title: "Bouskoura Market",
    tagline: "Le marché & boutiques hyperlocaux de Bouskoura",
    tab_classifieds: "Occasion & Neuf 🏷️",
    tab_food: "Food & Restos 🍔",
    tab_groceries: "Épicerie & Hanout 🛒",
    tab_pharmacy: "Pharmacie & Parapharmacie 💊",
    search_placeholder: "Cherchez un article, un plat ou un commerce à Bouskoura...",
    all_categories: "Toutes les catégories",
    all_neighborhoods: "Tous les quartiers",
    all_conditions: "Tous les états",
    filter_btn: "Filtrer",
    reset_btn: "Réinitialiser",
    new: "Neuf",
    used: "Occasion",
    post_ad: "Vendre",
    open_store: "Ouvrir ma Boutique",
    my_ads: "Mes Annonces & Produits",
    messages: "Messages",
    admin_panel: "Administration",
    login: "Connexion",
    register: "S'inscrire",
    logout: "Déconnexion",
    contact_seller: "Contacter le vendeur",
    make_offer: "Faire une offre",
    safe_meeting: "Lieux de rendez-vous sécurisés à Bouskoura",
    add_to_cart: "Ajouter au Panier",
    view_store: "Visiter la boutique",
    more_from_store: "Plus de produits de cette boutique",
    cart_title: "Mon Panier de Livraison",
    checkout: "Commander la livraison",
    delivery_fee: "Frais de livraison",
    total: "Total",
    empty_cart: "Votre panier est vide.",
    no_listings: "Aucune annonce ou boutique trouvée pour le moment.",
    loading: "Chargement en cours...",
    see_offer: "Voir l'offre",
    view_menu: "Voir le menu & commander",
    delivery: "Livraison",
    verified: "Vérifié",
    recent_ads: "Annonces & Commerces à Bouskoura",
    sub_tagline: "Découvrez les offres des habitants et commerçants de votre quartier",

    report_title: "Signaler à la Modération",
    report_reason_label: "Motif du signalement *",
    report_r1: "⚠️ Arnaque ou Prix Suspect",
    report_r2: "🚫 Contenu Inapproprié ou Injurieux",
    report_r3: "⏳ Non-respect des rendez-vous à Bouskoura",
    report_r4: "📦 Produit non conforme / Contrefaçon",
    report_r5: "💬 Spam ou Harcèlement",
    report_details_label: "Détails complémentaires (Optionnel)",
    report_details_ph: "Remarques complémentaires...",
    report_submit: "Transmettre",
    cancel: "Annuler",

    customize_title: "Personnaliser votre Plat / Produit",
    choose_extras: "Choisissez vos Suppléments & Sauces :",
    free: "Gratuit"
  },
  ar: {
    site_title: "سوق بوسكورة",
    tagline: "السوق والمتاجر المحلية في مدينة بوسكورة",
    tab_classifieds: "مستعمل وجديد 🏷️",
    tab_food: "أكل ومطاعم 🍔",
    tab_groceries: "بقالة وحانوت 🛒",
    tab_pharmacy: "صيدلية وبارافارماسي 💊",
    search_placeholder: "ابحث عن منتج، وجبة أو متجر في بوسكورة...",
    all_categories: "جميع الأصناف",
    all_neighborhoods: "جميع الأحياء",
    all_conditions: "جميع الحالات",
    filter_btn: "بحث وتصفية",
    reset_btn: "إعادة ضبط",
    new: "جديد",
    used: "مستعمل",
    post_ad: "إعلان جديد",
    open_store: "افتح متجرك",
    my_ads: "إعلاناتي ومنتجاتي",
    messages: "الرسائل",
    admin_panel: "لوحة التحكم",
    login: "تسجيل الدخول",
    register: "حساب جديد",
    logout: "تسجيل الخروج",
    contact_seller: "تواصل مع البائع",
    make_offer: "تقديم عرض سعر",
    safe_meeting: "أماكن اللقاء الآمنة في بوسكورة",
    add_to_cart: "أضف إلى السلة",
    view_store: "زيارة المتجر",
    more_from_store: "المزيد من منتجات هذا المتجر",
    cart_title: "سلة التوصيل",
    checkout: "تأكيد الطلب والتوصيل",
    delivery_fee: "مصاريف التوصيل",
    total: "المجموع",
    empty_cart: "سلة التسوق فارغة.",
    no_listings: "لم يتم العثور على أي منتج حالياً.",
    loading: "جاري التحميل...",
    see_offer: "شاهد العرض",
    view_menu: "عرض القائمة والطلب",
    delivery: "التوصيل",
    verified: "مُوثّق",
    recent_ads: "إعلانات ومتاجر بوسكورة",
    sub_tagline: "اكتشف عروض السكان والمتاجر في حيك ببوسكورة",

    report_title: "الإبلاغ للمشرفين",
    report_reason_label: "سبب الإبلاغ *",
    report_r1: "⚠️ احتيال أو سعر مشبوه",
    report_r2: "🚫 محتوى غير لائق أو مسيء",
    report_r3: "⏳ عدم الالتزام بالموعد في بوسكورة",
    report_r4: "📦 منتج غير مطابق / مزيف",
    report_r5: "💬 إزعاج أو رسائل مكررة",
    report_details_label: "تفاصيل إضافية (اختياري)",
    report_details_ph: "ملاحظات إضافية...",
    report_submit: "إرسال الإبلاغ",
    cancel: "إلغاء",

    customize_title: "تخصيص الوجبة / المنتج",
    choose_extras: "اختر الإضافات والصلصات :",
    free: "مجاناً"
  }
};

let currentLang = localStorage.getItem('bouskoura_lang') || 'fr';
let currentUser = null;

try {
  const cachedUser = localStorage.getItem('user');
  if (cachedUser) currentUser = JSON.parse(cachedUser);
} catch (e) {}

let cart = JSON.parse(localStorage.getItem('bouskoura_cart') || '{"store": null, "items": []}');
let globalSocket = null;
let currentReportTarget = { listingId: null, userId: null };
let deferredPwaPrompt = null;

function getCurrencySymbol() {
  return currentLang === 'ar' ? 'د.م.' : 'DH';
}

function t(key) {
  return translations[currentLang]?.[key] || translations['fr']?.[key] || key;
}

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('bouskoura_lang', lang);
  document.body.classList.toggle('lang-ar', lang === 'ar');
  document.dir = lang === 'ar' ? 'rtl' : 'ltr';
  updateDOMTranslations();
  renderMobileBottomNav();
  renderFloatingDesktopCartBtn();
  window.dispatchEvent(new CustomEvent('langChanged', { detail: lang }));
}

function updateDOMTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (el.tagName === 'INPUT' && el.placeholder) {
      el.placeholder = t(key);
    } else {
      el.textContent = t(key);
    }
  });

  const langToggleBtn = document.getElementById('langToggleBtn');
  if (langToggleBtn) {
    langToggleBtn.innerHTML = currentLang === 'fr'
      ? `<i class="fa-solid fa-globe text-emerald-600 me-1"></i><span class="font-bold">AR</span>`
      : `<i class="fa-solid fa-globe text-emerald-600 me-1"></i><span class="font-bold">FR</span>`;
  }

  const mobileFilterToggleText = document.getElementById('mobileFilterToggleText');
  if (mobileFilterToggleText) {
    mobileFilterToggleText.textContent = currentLang === 'ar' ? 'تصفية وبحث 🔍' : 'Filtrer & Rechercher 🔍';
  }
}

// Global Auth Check
async function checkAuthStatus() {
  updateNavbarUI();

  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      localStorage.setItem('user', JSON.stringify(data.user));
      setupSocketNotifications();
      fetchUnreadMessageCount();
    } else {
      currentUser = null;
      localStorage.removeItem('user');
    }
  } catch (err) {}
  updateNavbarUI();
  renderMobileBottomNav();
}

function updateNavbarUI() {
  const authNav = document.getElementById('authNavContainer');
  if (!authNav) return;

  if (currentUser) {
    authNav.innerHTML = `
      <a href="/post-ad.html" class="hidden sm:flex bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs items-center space-x-1 transition shadow-sm whitespace-nowrap">
        <i class="fa-solid fa-plus me-1"></i> <span data-i18n="post_ad">${t('post_ad')}</span>
      </a>

      <div class="relative group inline-block">
        <button onclick="toggleUserDropdown(event)" class="flex items-center space-x-1.5 text-slate-700 font-semibold text-xs py-1.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition border border-slate-200/80 whitespace-nowrap">
          <i class="fa-solid fa-circle-user text-base text-emerald-600"></i>
          <span>${currentUser.name}</span>
          <i class="fa-solid fa-chevron-down text-[10px] text-slate-400 ms-1"></i>
        </button>

        <div id="userDropdownMenu" class="absolute right-0 top-full pt-1 hidden group-hover:block z-50">
          <div class="w-56 bg-white border border-slate-200 rounded-2xl shadow-xl py-1">
            <div class="px-4 py-2 text-[11px] text-slate-400 border-b border-slate-100">
              <strong class="text-slate-700 block">${currentUser.name}</strong>
              ${currentUser.phone} (${currentUser.neighborhood})
            </div>

            <a href="/my-ads.html" class="flex items-center px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700">
              <i class="fa-solid fa-layer-group me-2 text-emerald-600"></i> <span data-i18n="my_ads">${t('my_ads')}</span>
            </a>

            <a href="/chat.html" class="flex items-center px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700">
              <i class="fa-regular fa-comments me-2 text-emerald-600"></i> <span data-i18n="messages">${t('messages')}</span>
            </a>

            <a href="/store.html?action=create" class="flex items-center px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700">
              <i class="fa-solid fa-store me-2 text-amber-500"></i> <span data-i18n="open_store">${t('open_store')}</span>
            </a>

            ${currentUser.role === 'admin' ? `
              <a href="/admin.html" class="flex items-center px-4 py-2 text-xs font-bold text-purple-700 hover:bg-purple-50">
                <i class="fa-solid fa-shield-halved me-2 text-purple-600"></i> <span data-i18n="admin_panel">${t('admin_panel')}</span>
              </a>
            ` : ''}

            <div class="border-t border-slate-100 mt-1"></div>
            <button onclick="handleLogout()" class="w-full text-left px-4 py-2 text-xs text-red-600 font-semibold hover:bg-red-50 flex items-center">
              <i class="fa-solid fa-arrow-right-from-bracket me-2"></i> <span data-i18n="logout">${t('logout')}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  } else {
    authNav.innerHTML = `
      <a href="/login.html" class="text-slate-700 hover:text-emerald-600 font-bold text-xs px-2.5 py-1.5 whitespace-nowrap">
        <span data-i18n="login">${t('login')}</span>
      </a>
      <a href="/register.html" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition whitespace-nowrap">
        <span data-i18n="register">${t('register')}</span>
      </a>
    `;
  }
}

function toggleUserDropdown(e) {
  if (e) e.stopPropagation();
  const menu = document.getElementById('userDropdownMenu');
  if (menu) {
    menu.classList.toggle('hidden');
  }
}

document.addEventListener('click', (e) => {
  const menu = document.getElementById('userDropdownMenu');
  if (menu && !menu.contains(e.target) && !e.target.closest('button')) {
    menu.classList.add('hidden');
  }
});

// TOGGLE MOBILE SEARCH & FILTER BOX
function toggleMobileSearchFilters() {
  const container = document.getElementById('mobileSearchFilterContainer');
  const foodPills = document.getElementById('foodCatPillsContainer');

  if (container) {
    container.classList.toggle('hidden');
  }
  if (foodPills) {
    foodPills.classList.toggle('hidden');
  }
}

// FLOATING DESKTOP BOTTOM-RIGHT CART BUTTON (PC Version)
function renderFloatingDesktopCartBtn() {
  let btn = document.getElementById('floatingDesktopCartBtn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'floatingDesktopCartBtn';
    btn.onclick = openCartDrawer;
    btn.className = 'fixed bottom-6 right-6 z-40 hidden sm:flex items-center space-x-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-3 rounded-full shadow-2xl transition transform hover:scale-105 border border-emerald-500/50';
    document.body.appendChild(btn);
  }

  const totalCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const curr = getCurrencySymbol();
  const isAr = currentLang === 'ar';

  if (totalCount > 0) {
    btn.innerHTML = `
      <div class="relative flex items-center">
        <i class="fa-solid fa-cart-shopping text-lg me-1"></i>
        <span class="bg-white text-emerald-800 text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center ms-1">${totalCount}</span>
      </div>
      <span class="text-xs font-bold">${isAr ? 'السلة' : 'Mon Panier'} (${subtotal.toLocaleString()} ${curr})</span>
    `;
    btn.classList.remove('hidden');
    btn.classList.add('sm:flex');
  } else {
    btn.classList.add('hidden');
    btn.classList.remove('sm:flex');
  }
}

// MOBILE BOTTOM NAVIGATION BAR INJECTION
function renderMobileBottomNav() {
  let nav = document.getElementById('mobileBottomNavBar');
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'mobileBottomNavBar';
    nav.className = 'sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-2xl h-16 flex items-center justify-around px-2 text-slate-600';
    document.body.appendChild(nav);
    document.body.classList.add('pb-16');
  }

  const isAr = currentLang === 'ar';
  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  nav.innerHTML = `
    <a href="/" class="flex flex-col items-center justify-center w-full py-1 text-[10px] font-bold ${window.location.pathname === '/' ? 'text-emerald-600' : 'hover:text-emerald-600'} transition">
      <i class="fa-solid fa-house text-lg mb-0.5"></i>
      <span>${isAr ? 'الرئيسية' : 'Accueil'}</span>
    </a>

    <a href="/chat.html" class="flex flex-col items-center justify-center w-full py-1 text-[10px] font-bold ${window.location.pathname.includes('chat') ? 'text-emerald-600' : 'hover:text-emerald-600'} transition relative">
      <i class="fa-regular fa-comments text-lg mb-0.5"></i>
      <span>${isAr ? 'الرسائل' : 'Messages'}</span>
      <span id="mobileMsgBadge" class="hidden absolute top-1 right-5 bg-red-500 text-white font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center">0</span>
    </a>

    <a href="/post-ad.html" class="flex flex-col items-center justify-center -mt-5 bg-emerald-600 text-white w-12 h-12 rounded-full shadow-lg hover:bg-emerald-700 transition shrink-0">
      <i class="fa-solid fa-plus text-xl"></i>
    </a>

    <button onclick="openCartDrawer()" class="flex flex-col items-center justify-center w-full py-1 text-[10px] font-bold hover:text-emerald-600 transition relative">
      <i class="fa-solid fa-cart-shopping text-lg mb-0.5"></i>
      <span>${isAr ? 'السلة' : 'Panier'}</span>
      ${cartCount > 0 ? `<span class="absolute top-1 right-5 bg-emerald-600 text-white font-extrabold text-[9px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center animate-bounce">${cartCount}</span>` : ''}
    </button>

    <a href="${currentUser ? '/my-ads.html' : '/login.html'}" class="flex flex-col items-center justify-center w-full py-1 text-[10px] font-bold ${window.location.pathname.includes('my-ads') ? 'text-emerald-600' : 'hover:text-emerald-600'} transition">
      <i class="fa-solid fa-circle-user text-lg mb-0.5"></i>
      <span>${currentUser ? (isAr ? 'حسابي' : 'Compte') : (isAr ? 'دخول' : 'Connexion')}</span>
    </a>
  `;
}

// REGISTER SERVICE WORKER & PWA INSTALL PROMPT
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(err => console.error('Service Worker Registration Error:', err));
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPwaPrompt = e;
  showPwaInstallBanner();
});

function showPwaInstallBanner() {
  if (document.getElementById('pwaInstallBanner')) return;

  const banner = document.createElement('div');
  banner.id = 'pwaInstallBanner';
  banner.className = 'fixed top-3 left-3 right-3 z-50 bg-slate-900 text-white p-3.5 rounded-2xl shadow-2xl flex items-center justify-between border border-slate-700 fade-in';
  banner.innerHTML = `
    <div class="flex items-center space-x-3 ${currentLang === 'ar' ? 'space-x-reverse text-right' : 'text-left'}">
      <img src="/images/logo.jpg" class="w-10 h-10 rounded-xl object-contain bg-white p-0.5 shrink-0">
      <div>
        <h4 class="font-bold text-xs text-white">${currentLang === 'ar' ? 'تطبيق سوق بوسكورة' : 'Application Bouskoura Market'}</h4>
        <p class="text-[10px] text-slate-300">${currentLang === 'ar' ? 'تثبيت التطبيق على هاتفك للوصول السريع' : 'Installez l\'app sur votre téléphone !'}</p>
      </div>
    </div>
    <div class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''}">
      <button onclick="installPwaApp()" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow transition whitespace-nowrap">
        ${currentLang === 'ar' ? 'تثبيت' : 'Installer'}
      </button>
      <button onclick="this.parentElement.parentElement.remove()" class="text-slate-400 hover:text-white font-bold text-lg px-1.5">&times;</button>
    </div>
  `;
  document.body.appendChild(banner);
}

function installPwaApp() {
  if (deferredPwaPrompt) {
    deferredPwaPrompt.prompt();
    deferredPwaPrompt.userChoice.then(() => {
      deferredPwaPrompt = null;
      const banner = document.getElementById('pwaInstallBanner');
      if (banner) banner.remove();
    });
  }
}

// GLOBAL REPORT MODAL POPUP
function openGlobalReportModal(listingId, userId) {
  if (!currentUser) {
    showAlert(currentLang === 'ar' ? 'يرجى تسجيل الدخول للإبلاغ.' : 'Veuillez vous connecter pour signaler.', 'error');
    setTimeout(() => { window.location.href = '/login.html'; }, 1000);
    return;
  }

  currentReportTarget = { listingId, userId };

  const existingModal = document.getElementById('reportModal');
  if (existingModal) existingModal.remove();

  const modal = createReportModalElement();
  modal.classList.remove('hidden');
}

function closeReportModal() {
  const modal = document.getElementById('reportModal');
  if (modal) modal.classList.add('hidden');
}

function createReportModalElement() {
  const modalDiv = document.createElement('div');
  modalDiv.id = 'reportModal';
  modalDiv.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden';
  modalDiv.innerHTML = `
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 fade-in ${currentLang === 'ar' ? 'text-right' : 'text-left'}">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''}">
          <div class="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-bold">
            <i class="fa-solid fa-flag"></i>
          </div>
          <h3 class="font-bold text-slate-900 text-base">${t('report_title')}</h3>
        </div>
        <button onclick="closeReportModal()" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
      </div>

      <form id="globalReportForm" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">${t('report_reason_label')}</label>
          <div class="space-y-2 text-xs">
            <label class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''} p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r1')}" checked class="text-emerald-600">
              <span>${t('report_r1')}</span>
            </label>
            <label class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''} p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r2')}" class="text-emerald-600">
              <span>${t('report_r2')}</span>
            </label>
            <label class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''} p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r3')}" class="text-emerald-600">
              <span>${t('report_r3')}</span>
            </label>
            <label class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''} p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r4')}" class="text-emerald-600">
              <span>${t('report_r4')}</span>
            </label>
            <label class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''} p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r5')}" class="text-emerald-600">
              <span>${t('report_r5')}</span>
            </label>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">${t('report_details_label')}</label>
          <textarea id="reportDetailsInput" rows="2" placeholder="${t('report_details_ph')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-emerald-600"></textarea>
        </div>

        <div class="flex space-x-2 pt-2">
          <button type="button" onclick="closeReportModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition">
            ${t('cancel')}
          </button>
          <button type="submit" class="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition">
            <i class="fa-solid fa-flag me-1"></i> ${t('report_submit')}
          </button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modalDiv);

  document.getElementById('globalReportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const selectedReason = modalDiv.querySelector('input[name="reportReason"]:checked').value;
    const details = document.getElementById('reportDetailsInput').value.trim();
    const fullReason = details ? `${selectedReason} - ${details}` : selectedReason;

    try {
      const res = await fetch(`/api/listings/${currentReportTarget.listingId || 0}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: fullReason, reported_user_id: currentReportTarget.userId })
      });
      const data = await res.json();
      showAlert(data.message, data.success ? 'success' : 'error');
      closeReportModal();
    } catch (err) {
      showAlert(currentLang === 'ar' ? 'حدث خطأ أثناء إرسال الإبلاغ.' : 'Erreur lors du signalement.', 'error');
    }
  });

  return modalDiv;
}

// REAL-TIME NOTIFICATIONS & UNREAD MESSAGES BADGE
function setupSocketNotifications() {
  if (typeof io === 'undefined' || !currentUser) return;

  if (!globalSocket) {
    globalSocket = io();
  }

  globalSocket.emit('join_user', { user_id: currentUser.id });

  globalSocket.on('new_message_notification', (data) => {
    showAlert(`📩 Nouveau message de ${data.sender_name}: "${data.message.substring(0, 30)}..."`, 'success');
    incrementUnreadBadge();
  });
}

async function fetchUnreadMessageCount() {
  if (!currentUser) return;
  try {
    const res = await fetch('/api/chat/unread-count');
    const data = await res.json();
    if (data.success && data.unreadCount > 0) {
      updateUnreadMessageBadge(data.unreadCount);
    }
  } catch (err) {}
}

function updateUnreadMessageBadge(count) {
  const badge = document.getElementById('msgBadgeCount');
  const mobileBadge = document.getElementById('mobileMsgBadge');

  if (badge) {
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  if (mobileBadge) {
    if (count > 0) {
      mobileBadge.textContent = count;
      mobileBadge.classList.remove('hidden');
    } else {
      mobileBadge.classList.add('hidden');
    }
  }
}

function incrementUnreadBadge() {
  const badge = document.getElementById('msgBadgeCount');
  const mobileBadge = document.getElementById('mobileMsgBadge');

  if (badge) {
    const current = parseInt(badge.textContent || '0');
    badge.textContent = current + 1;
    badge.classList.remove('hidden');
  }

  if (mobileBadge) {
    const current = parseInt(mobileBadge.textContent || '0');
    mobileBadge.textContent = current + 1;
    mobileBadge.classList.remove('hidden');
  }
}

async function handleLogout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  currentUser = null;
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

// SHOPPING CART & PRODUCT EXTRAS MODAL (STRICT CLOSED STORE CART GUARD)
function addToCart(store, item) {
  const isStoreOpen = store ? (store.computed_is_open === 1 || store.computed_is_open === undefined) && store.is_open !== 0 : true;

  if (!isStoreOpen) {
    const isAr = currentLang === 'ar';
    showAlert(isAr ? `عذراً، متجر ${store.name || ''} مغلق حالياً ولا يمكنك إضافة منتجاته إلى السلة!` : `Désolé, ${store.name || 'ce commerce'} est actuellement FERMÉ. Impossible d'ajouter des produits au panier.`, 'error');
    return;
  }

  let optionsArr = [];
  try {
    optionsArr = typeof item.options === 'string' ? JSON.parse(item.options) : item.options;
  } catch (e) {}

  if (Array.isArray(optionsArr) && optionsArr.length > 0) {
    openProductOptionsModal(store, item);
    return;
  }

  executeAddToCart(store, item, []);
}

function openProductOptionsModal(store, item) {
  const existingModal = document.getElementById('productOptionsModal');
  if (existingModal) existingModal.remove();

  const modal = createProductOptionsModalElement();

  const container = document.getElementById('productOptionsList');
  const titleEl = document.getElementById('optModalProductTitle');
  const basePriceEl = document.getElementById('optModalBasePrice');

  titleEl.textContent = item.title;
  basePriceEl.textContent = `${parseFloat(item.price).toLocaleString()} ${getCurrencySymbol()}`;

  let optionsList = [];
  try {
    optionsList = typeof item.options === 'string' ? JSON.parse(item.options) : item.options;
  } catch (e) {
    optionsList = [];
  }

  container.innerHTML = optionsList.map((opt, idx) => `
    <label class="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl hover:bg-emerald-50/60 cursor-pointer transition">
      <div class="flex items-center space-x-3 ${currentLang === 'ar' ? 'space-x-reverse' : ''}">
        <input type="checkbox" name="product_extra_opt" value="${idx}" class="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" onchange='updateOptModalTotalPrice(${item.price}, ${JSON.stringify(optionsList).replace(/'/g, "\\'")})'>
        ${opt.image ? `<img src="${opt.image}" class="w-10 h-10 rounded-lg object-cover border border-slate-200">` : ''}
        <span class="font-bold text-xs text-slate-800">${opt.name}</span>
      </div>
      <span class="font-extrabold text-xs text-emerald-600">${opt.price > 0 ? `+${opt.price} ${getCurrencySymbol()}` : t('free')}</span>
    </label>
  `).join('');

  window._optStoreTemp = store;
  window._optItemTemp = item;
  window._optListTemp = optionsList;

  updateOptModalTotalPrice(item.price, optionsList);
  modal.classList.remove('hidden');
}

function updateOptModalTotalPrice(basePrice, optionsList) {
  const checkboxes = document.querySelectorAll('input[name="product_extra_opt"]:checked');
  let extraTotal = 0;
  checkboxes.forEach(cb => {
    const idx = parseInt(cb.value);
    if (optionsList[idx]) {
      extraTotal += parseFloat(optionsList[idx].price || 0);
    }
  });

  const total = parseFloat(basePrice) + extraTotal;
  const submitBtn = document.getElementById('optModalSubmitBtn');
  if (submitBtn) {
    submitBtn.innerHTML = `<i class="fa-solid fa-cart-plus me-1.5"></i> ${t('add_to_cart')} (${total.toLocaleString()} ${getCurrencySymbol()})`;
  }
}

function closeProductOptionsModal() {
  const modal = document.getElementById('productOptionsModal');
  if (modal) modal.classList.add('hidden');
}

function confirmProductOptionsSubmit() {
  const store = window._optStoreTemp;
  const item = window._optItemTemp;
  const optionsList = window._optListTemp;

  if (!store || !item) return;

  const checkboxes = document.querySelectorAll('input[name="product_extra_opt"]:checked');
  const selectedOpts = [];
  checkboxes.forEach(cb => {
    const idx = parseInt(cb.value);
    if (optionsList[idx]) {
      selectedOpts.push(optionsList[idx]);
    }
  });

  executeAddToCart(store, item, selectedOpts);
  closeProductOptionsModal();
}

function createProductOptionsModalElement() {
  const modalDiv = document.createElement('div');
  modalDiv.id = 'productOptionsModal';
  modalDiv.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden';
  modalDiv.innerHTML = `
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 fade-in ${currentLang === 'ar' ? 'text-right' : 'text-left'}">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div>
          <h3 id="optModalProductTitle" class="font-bold text-slate-900 text-base">${t('customize_title')}</h3>
          <p id="optModalBasePrice" class="text-xs font-bold text-emerald-600 mt-0.5"></p>
        </div>
        <button onclick="closeProductOptionsModal()" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
      </div>

      <div class="space-y-3 mb-6">
        <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">${t('choose_extras')}</label>
        <div id="productOptionsList" class="space-y-2.5 max-h-60 overflow-y-auto"></div>
      </div>

      <div class="flex space-x-2 pt-2 border-t border-slate-100">
        <button type="button" onclick="closeProductOptionsModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-xs transition">
          ${t('cancel')}
        </button>
        <button id="optModalSubmitBtn" type="button" onclick="confirmProductOptionsSubmit()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs shadow-md transition flex items-center justify-center">
          ${t('add_to_cart')}
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modalDiv);
  return modalDiv;
}

// EXECUTE ADD TO CART WITHOUT REDIRECTING / WITHOUT OPENING DRAWER
function executeAddToCart(store, item, selectedOpts = []) {
  if (cart.store && cart.store.id !== store.id) {
    cart = { store: store, items: [] };
  }

  cart.store = store;

  const extraTotal = selectedOpts.reduce((sum, opt) => sum + parseFloat(opt.price || 0), 0);
  const finalPrice = parseFloat(item.price) + extraTotal;
  const optTitle = selectedOpts.length > 0 ? ` (${selectedOpts.map(o => o.name).join(', ')})` : '';

  const itemUniqueId = `${item.id}_${selectedOpts.map(o => o.name).join('_')}`;

  const existingIdx = cart.items.findIndex(i => i.cart_unique_id === itemUniqueId);
  if (existingIdx > -1) {
    cart.items[existingIdx].quantity += 1;
  } else {
    cart.items.push({
      cart_unique_id: itemUniqueId,
      id: item.id,
      title: item.title + optTitle,
      price: finalPrice,
      selected_options: selectedOpts,
      image: (item.images && item.images.length > 0) ? item.images[0] : 'https://via.placeholder.com/100',
      quantity: 1
    });
  }

  saveCart();
  updateCartBadge();
  renderMobileBottomNav();
  renderFloatingDesktopCartBtn();

  const successMsg = currentLang === 'ar'
    ? `🛒 تمت إضافة "${item.title}" إلى السلة بنجاح!`
    : `🛒 "${item.title}" a été ajouté au panier !`;

  showAlert(successMsg, 'success');
}

function openCartDrawer() {
  let modal = document.getElementById('cartDrawerModal');
  if (!modal) {
    modal = createCartDrawerElement();
  }
  renderCartDrawer();
  modal.classList.remove('hidden');
}

function closeCartDrawer() {
  const modal = document.getElementById('cartDrawerModal');
  if (modal) modal.classList.add('hidden');
}

function createCartDrawerElement() {
  const modalDiv = document.createElement('div');
  modalDiv.id = 'cartDrawerModal';
  modalDiv.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex justify-end hidden';
  modalDiv.innerHTML = `
    <div class="bg-white w-full max-w-md h-full shadow-2xl flex flex-col p-6 overflow-y-auto ${currentLang === 'ar' ? 'text-right' : 'text-left'}">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div>
          <h3 class="font-bold text-slate-900 text-lg" data-i18n="cart_title">${t('cart_title')}</h3>
          <p id="cartStoreName" class="text-xs text-emerald-600 font-bold"></p>
        </div>
        <button onclick="closeCartDrawer()" class="text-slate-400 hover:text-slate-700 text-2xl font-bold">&times;</button>
      </div>

      <!-- Cart Items List -->
      <div id="cartItemsList" class="flex-1 space-y-3 overflow-y-auto mb-4"></div>

      <!-- Pricing Summary -->
      <div class="border-t border-slate-200 pt-4 space-y-2 text-xs">
        <div class="flex justify-between text-slate-600">
          <span>${currentLang === 'ar' ? 'المجموع الفرعي' : 'Sous-total'}</span>
          <span id="cartSubtotal" class="font-bold">0.00 ${getCurrencySymbol()}</span>
        </div>
        <div class="flex justify-between text-slate-600">
          <span data-i18n="delivery_fee">${t('delivery_fee')}</span>
          <span id="cartDeliveryFee" class="font-bold text-emerald-600">0.00 ${getCurrencySymbol()}</span>
        </div>
        <div class="flex justify-between text-slate-900 font-extrabold text-base pt-2 border-t border-slate-100">
          <span data-i18n="total">${t('total')}</span>
          <span id="cartTotal" class="text-emerald-600">0.00 ${getCurrencySymbol()}</span>
        </div>
      </div>

      <!-- Checkout Action Button -->
      <button onclick="toggleCheckoutForm()" class="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl text-xs shadow-md transition text-center flex items-center justify-center space-x-2">
        <i class="fa-solid fa-motorcycle me-1"></i>
        <span data-i18n="checkout">${t('checkout')}</span>
      </button>

      <!-- Customer Checkout Address Form -->
      <div id="checkoutFormBox" class="mt-4 pt-4 border-t border-slate-200 space-y-3 hidden">
        <h4 class="font-bold text-xs uppercase tracking-wider text-slate-700">${currentLang === 'ar' ? 'عنوان ومعلومات التوصيل' : 'Coordonnées de Livraison'}</h4>
        <input type="text" id="custName" placeholder="${currentLang === 'ar' ? 'الاسم الكامل *' : 'Nom et Prénom *'}" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
        <input type="text" id="custPhone" placeholder="${currentLang === 'ar' ? 'رقم الهاتف *' : 'Numéro de Téléphone *'}" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
        <select id="custNeighborhood" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
          <option value="Ville Verte">Ville Verte</option>
          <option value="Bouskoura Centre">Bouskoura Centre</option>
          <option value="Victoria">Victoria</option>
          <option value="Ennassr">Ennassr</option>
          <option value="Oulad Saleh">Oulad Saleh</option>
          <option value="Bouskoura Forêt">Bouskoura Forêt</option>
        </select>
        <textarea id="custAddress" rows="2" placeholder="${currentLang === 'ar' ? 'العنوان الكامل للتوصيل في بوسكورة *' : 'Adresse exacte de livraison à Bouskoura *'}" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"></textarea>

        <button onclick="submitDeliveryOrder()" class="w-full bg-slate-900 hover:bg-black text-white font-bold py-3 rounded-xl text-xs transition">
          ${currentLang === 'ar' ? 'تأكيد وإرسال الطلب للموزع' : 'Confirmer et Envoyer au Livreur'}
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modalDiv);
  return modalDiv;
}

function removeFromCart(itemId) {
  cart.items = cart.items.filter(i => (i.cart_unique_id || i.id) !== itemId);
  if (cart.items.length === 0) cart.store = null;
  saveCart();
  updateCartBadge();
  renderMobileBottomNav();
  renderFloatingDesktopCartBtn();
  renderCartDrawer();
}

function updateCartQuantity(itemId, delta) {
  const item = cart.items.find(i => (i.cart_unique_id || i.id) === itemId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(itemId);
    } else {
      saveCart();
      updateCartBadge();
      renderMobileBottomNav();
      renderFloatingDesktopCartBtn();
      renderCartDrawer();
    }
  }
}

function saveCart() {
  localStorage.setItem('bouskoura_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadgeCount');
  const cartBtn = document.getElementById('floatingCartBtn');
  const totalCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  if (badge) {
    badge.textContent = totalCount;
    if (totalCount > 0) badge.classList.remove('hidden');
    else badge.classList.add('hidden');
  }

  if (cartBtn) {
    if (totalCount > 0) {
      cartBtn.classList.remove('hidden');
      cartBtn.classList.add('hidden', 'sm:flex');
    } else {
      cartBtn.classList.add('hidden');
      cartBtn.classList.remove('sm:flex');
    }
  }

  renderFloatingDesktopCartBtn();
}

function renderCartDrawer() {
  const container = document.getElementById('cartItemsList');
  const storeNameEl = document.getElementById('cartStoreName');
  const subtotalEl = document.getElementById('cartSubtotal');
  const deliveryEl = document.getElementById('cartDeliveryFee');
  const totalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.querySelector('#cartDrawerModal button[onclick="toggleCheckoutForm()"]');

  if (!container) return;

  const curr = getCurrencySymbol();
  const isAr = currentLang === 'ar';

  if (cart.items.length === 0) {
    container.innerHTML = `<p class="text-center py-8 text-slate-400 text-sm">${t('empty_cart')}</p>`;
    if (storeNameEl) storeNameEl.textContent = '';
    if (subtotalEl) subtotalEl.textContent = `0.00 ${curr}`;
    if (deliveryEl) deliveryEl.textContent = `0.00 ${curr}`;
    if (totalEl) totalEl.textContent = `0.00 ${curr}`;
    return;
  }

  // Check if store is open
  const isStoreOpen = cart.store ? (cart.store.computed_is_open === 1 || cart.store.computed_is_open === undefined) && cart.store.is_open !== 0 : true;

  if (storeNameEl) storeNameEl.textContent = cart.store ? cart.store.name : '';

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = cart.store ? parseFloat(cart.store.delivery_fee || 10) : 10;
  const total = subtotal + deliveryFee;

  let closedWarningHtml = '';
  if (!isStoreOpen) {
    closedWarningHtml = `
      <div class="bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl text-xs font-bold text-center mb-3">
        🔴 ${isAr ? 'عذراً، هذا المتجر مغلق حالياً ولا يستقبل طلبات التوصيل' : 'Ce commerce est actuellement FERMÉ. Impossible de commander.'}
      </div>
    `;
  }

  container.innerHTML = closedWarningHtml + cart.items.map(item => `
    <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
      <div class="flex items-center space-x-3 ${isAr ? 'space-x-reverse' : ''}">
        <img src="${item.image}" class="w-12 h-12 rounded-lg object-cover">
        <div>
          <h4 class="font-bold text-xs text-slate-800 line-clamp-1">${item.title}</h4>
          <p class="text-xs font-bold text-emerald-600">${item.price.toLocaleString()} ${curr}</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button onclick="updateCartQuantity('${item.cart_unique_id || item.id}', -1)" class="w-6 h-6 rounded bg-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-300">-</button>
        <span class="text-xs font-bold text-slate-800">${item.quantity}</span>
        <button onclick="updateCartQuantity('${item.cart_unique_id || item.id}', 1)" class="w-6 h-6 rounded bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700">+</button>
      </div>
    </div>
  `).join('');

  if (subtotalEl) subtotalEl.textContent = `${subtotal.toLocaleString()} ${curr}`;
  if (deliveryEl) deliveryEl.textContent = `${deliveryFee.toLocaleString()} ${curr}`;
  if (totalEl) totalEl.textContent = `${total.toLocaleString()} ${curr}`;

  if (checkoutBtn) {
    if (!isStoreOpen) {
      checkoutBtn.disabled = true;
      checkoutBtn.classList.add('opacity-50', 'cursor-not-allowed');
      checkoutBtn.classList.remove('hover:bg-emerald-700');
    } else {
      checkoutBtn.disabled = false;
      checkoutBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      checkoutBtn.classList.add('hover:bg-emerald-700');
    }
  }
}

function toggleCheckoutForm() {
  if (cart.items.length === 0) {
    showAlert('Votre panier est vide.', 'error');
    return;
  }

  const isStoreOpen = (cart.store.computed_is_open === 1 || cart.store.computed_is_open === undefined) && cart.store.is_open !== 0;
  if (!isStoreOpen) {
    const isAr = currentLang === 'ar';
    showAlert(isAr ? 'عذراً، هذا المتجر مغلق حالياً ولا يستقبل طلبات التوصيل!' : 'Désolé, ce commerce est actuellement fermé et n\'accepte pas de commande.', 'error');
    return;
  }

  const formBox = document.getElementById('checkoutFormBox');
  if (formBox) {
    formBox.classList.toggle('hidden');
  }

  if (currentUser) {
    const custName = document.getElementById('custName');
    const custPhone = document.getElementById('custPhone');
    const custNeighborhood = document.getElementById('custNeighborhood');
    if (custName) custName.value = currentUser.name;
    if (custPhone) custPhone.value = currentUser.phone;
    if (custNeighborhood) custNeighborhood.value = currentUser.neighborhood;
  }
}

async function submitDeliveryOrder() {
  if (cart.items.length === 0 || !cart.store) {
    showAlert('Votre panier est vide.', 'error');
    return;
  }

  // Prevent ordering if store is closed
  const isStoreOpen = (cart.store.computed_is_open === 1 || cart.store.computed_is_open === undefined) && cart.store.is_open !== 0;
  if (!isStoreOpen) {
    const isAr = currentLang === 'ar';
    showAlert(isAr ? 'عذراً، هذا المتجر مغلق حالياً ولا يستقبل طلبات التوصيل!' : 'Désolé, ce commerce est actuellement fermé et n\'accepte pas de commande.', 'error');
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
      renderMobileBottomNav();
      renderFloatingDesktopCartBtn();
      closeCartDrawer();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de l\'envoi de la commande.', 'error');
  }
}

// Toast Alert Notification
function showAlert(message, type = 'success') {
  const alertContainer = document.getElementById('toastContainer') || createToastContainer();
  const alert = document.createElement('div');
  const isSuccess = type === 'success';
  alert.className = `p-4 rounded-lg shadow-lg text-white font-medium text-sm flex items-center justify-between fade-in ${isSuccess ? 'bg-emerald-600' : 'bg-red-600'}`;
  alert.innerHTML = `
    <span>${message}</span>
    <button onclick="this.parentElement.remove()" class="ml-4 text-white opacity-80 hover:opacity-100">&times;</button>
  `;
  alertContainer.appendChild(alert);
  setTimeout(() => { alert.remove(); }, 4000);
}

function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toastContainer';
  container.className = 'fixed bottom-16 right-5 z-50 flex flex-col space-y-2 max-w-md w-full px-4';
  document.body.appendChild(container);
  return container;
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  setLanguage(currentLang);
  checkAuthStatus();
  updateCartBadge();
  renderMobileBottomNav();
  renderFloatingDesktopCartBtn();

  const langBtn = document.getElementById('langToggleBtn');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      setLanguage(currentLang === 'fr' ? 'ar' : 'fr');
    });
  }
});
