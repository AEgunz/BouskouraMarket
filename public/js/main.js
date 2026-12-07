// Main JavaScript Utility, i18n, Cart System, PWA Integration, Mobile Bottom Nav, Floating PC Messages & Cart Buttons & Strict Closed Store Cart Guard

const translations = {
  fr: {
    site_title: "Bouskoura Market",
    tagline: "Le marché & boutiques hyperlocaux de Bouskoura",
    tab_classifieds: "Annonces Particuliers 🏷️",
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
    tab_classifieds: "إعلانات السكان والمستعمل 🏷️",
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
    register: "إنشاء حساب",
    logout: "خروج",
    contact_seller: "التواصل مع البائع",
    make_offer: "تقديم عرض سعر",
    safe_meeting: "أماكن التقاء آمنة في بوسكورة",
    add_to_cart: "أضف للسلة",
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
  renderPcFloatingMessagesBtn();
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
      ? `<i class="fa-solid fa-globe text-emerald-600 me-1"></i><span class="font-bold">العربية</span>`
      : `<i class="fa-solid fa-globe text-emerald-600 me-1"></i><span class="font-bold">Français</span>`;
    langToggleBtn.onclick = () => {
      setLanguage(currentLang === 'fr' ? 'ar' : 'fr');
    };
  }

  const mobileFilterToggleText = document.getElementById('mobileFilterToggleText');
  if (mobileFilterToggleText) {
    mobileFilterToggleText.textContent = currentLang === 'ar' ? 'تصفية وبحث 🔍' : 'Filtrer & Rechercher 🔍';
  }
}

// Global Auth Check with Token & Local Storage Persistence
async function checkAuthStatus() {
  const token = localStorage.getItem('token');
  const cachedUser = localStorage.getItem('user');

  if (cachedUser && !currentUser) {
    try { currentUser = JSON.parse(cachedUser); } catch (e) {}
  }

  updateNavbarUI();

  if (!token && !currentUser) {
    renderMobileBottomNav();
    return;
  }

  try {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/auth/me', { headers, credentials: 'same-origin' });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      localStorage.setItem('user', JSON.stringify(data.user));
      setupSocketNotifications();
      fetchUnreadMessageCount();
    } else if (res.status === 401 || res.status === 403) {
      // Only clear user data if server explicitly responds 401/403 Invalid Token
      currentUser = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  } catch (err) {
    console.warn('Authentication check failed:', err);
  }

  updateNavbarUI();
  renderMobileBottomNav();
  renderPcFloatingMessagesBtn();
}

function updateNavbarUI() {
  const authNav = document.getElementById('authNavContainer');
  if (!authNav) return;

  if (currentUser) {
    authNav.innerHTML = `
      <a href="/post-ad.html" class="hidden sm:flex bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs items-center gap-1.5 transition shadow-sm whitespace-nowrap">
        <i class="fa-solid fa-plus"></i> <span data-i18n="post_ad">${t('post_ad')}</span>
      </a>

      <div class="relative group inline-block">
        <button onclick="toggleUserDropdown(event)" class="flex items-center gap-2 text-slate-700 font-semibold text-xs py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 transition border border-slate-200/80 whitespace-nowrap">
          <i class="fa-solid fa-circle-user text-base text-emerald-600"></i>
          <span>${currentUser.name}</span>
          <i class="fa-solid fa-chevron-down text-[10px] text-slate-400"></i>
        </button>

        <div id="userDropdownMenu" class="absolute right-0 top-full pt-1 hidden group-hover:block z-50">
          <div class="w-56 bg-white border border-slate-200 rounded-2xl shadow-xl py-1 text-left rtl:text-right">
            <div class="px-4 py-2 text-[11px] text-slate-400 border-b border-slate-100">
              <strong class="text-slate-700 block">${currentUser.name}</strong>
              ${currentUser.phone} (${currentUser.neighborhood})
            </div>

            <a href="/my-ads.html" class="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700">
              <i class="fa-solid fa-layer-group text-emerald-600"></i> <span data-i18n="my_ads">${t('my_ads')}</span>
            </a>

            <a href="/chat.html" class="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700">
              <i class="fa-regular fa-comments text-emerald-600"></i> <span data-i18n="messages">${t('messages')}</span>
            </a>

            <a href="/store.html?action=create" class="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700">
              <i class="fa-solid fa-store text-amber-500"></i> <span data-i18n="open_store">${t('open_store')}</span>
            </a>

            ${currentUser.role === 'admin' ? `
              <a href="/admin.html" class="flex items-center gap-2 px-4 py-2 text-xs font-bold text-purple-700 hover:bg-purple-50">
                <i class="fa-solid fa-shield-halved text-purple-600"></i> <span data-i18n="admin_panel">${t('admin_panel')}</span>
              </a>
            ` : ''}

            <div class="border-t border-slate-100 mt-1"></div>
            <button onclick="handleLogout()" class="w-full text-left rtl:text-right px-4 py-2 text-xs text-red-600 font-semibold hover:bg-red-50 flex items-center gap-2">
              <i class="fa-solid fa-arrow-right-from-bracket"></i> <span data-i18n="logout">${t('logout')}</span>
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

// FLOATING DESKTOP BOTTOM-LEFT MESSAGES BUTTON (PC Version)
function renderPcFloatingMessagesBtn() {
  let btn = document.getElementById('floatingDesktopMsgBtn');
  if (!btn) {
    btn = document.createElement('a');
    btn.id = 'floatingDesktopMsgBtn';
    btn.href = '/chat.html';
    btn.className = 'fixed bottom-6 left-6 z-40 hidden sm:flex items-center gap-2 bg-slate-900 hover:bg-black text-white font-extrabold px-4 py-3 rounded-full shadow-2xl transition transform hover:scale-105 border border-slate-700/80 fade-in';
    document.body.appendChild(btn);
  }

  const isAr = currentLang === 'ar';
  btn.innerHTML = `
    <div class="relative flex items-center justify-center me-1">
      <i class="fa-regular fa-comments text-emerald-400 text-lg me-1"></i>
      <span id="pcFloatMsgBadge" class="hidden absolute -top-2.5 -right-2.5 bg-red-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow">0</span>
    </div>
    <span class="text-xs font-extrabold text-slate-100">${isAr ? 'الرسائل' : 'Messages'}</span>
  `;
}

// FLOATING DESKTOP BOTTOM-RIGHT CART BUTTON (PC Version)
function renderFloatingDesktopCartBtn() {
  let btn = document.getElementById('floatingDesktopCartBtn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'floatingDesktopCartBtn';
    btn.onclick = openCartDrawer;
    btn.className = 'fixed bottom-6 right-6 z-40 hidden sm:flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-3 rounded-full shadow-2xl transition transform hover:scale-105 border border-emerald-500/50';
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
        <div class="flex items-center gap-2">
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
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r1')}" checked class="text-emerald-600">
              <span>${t('report_r1')}</span>
            </label>
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r2')}" class="text-emerald-600">
              <span>${t('report_r2')}</span>
            </label>
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r3')}" class="text-emerald-600">
              <span>${t('report_r3')}</span>
            </label>
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
              <input type="radio" name="reportReason" value="${t('report_r4')}" class="text-emerald-600">
              <span>${t('report_r4')}</span>
            </label>
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-semibold text-slate-800">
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
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/listings/${currentReportTarget.listingId || 0}/report`, {
        method: 'POST',
        headers,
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
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/chat/unread-count', { headers });
    const data = await res.json();
    if (data.success && data.unreadCount > 0) {
      updateUnreadMessageBadge(data.unreadCount);
    }
  } catch (err) {}
}

function updateUnreadMessageBadge(count) {
  const badge = document.getElementById('msgBadgeCount');
  const mobileBadge = document.getElementById('mobileMsgBadge');
  const pcBadge = document.getElementById('pcFloatMsgBadge');

  const countVal = parseInt(count || 0);

  [badge, mobileBadge, pcBadge].forEach(el => {
    if (el) {
      if (countVal > 0) {
        el.textContent = countVal;
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  });
}

function incrementUnreadBadge() {
  const badge = document.getElementById('msgBadgeCount');
  const mobileBadge = document.getElementById('mobileMsgBadge');
  const pcBadge = document.getElementById('pcFloatMsgBadge');

  [badge, mobileBadge, pcBadge].forEach(el => {
    if (el) {
      const current = parseInt(el.textContent || '0');
      el.textContent = current + 1;
      el.classList.remove('hidden');
    }
  });
}

async function handleLogout() {
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    await fetch('/api/auth/logout', { method: 'POST', headers });
  } catch (e) {}

  currentUser = null;
  localStorage.removeItem('user');
  localStorage.removeItem('token');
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

  if (cart.store && cart.store.id !== store.id) {
    if (!confirm(currentLang === 'ar'
      ? `السلة تحتوي بالفعل على طلبية من متجر "${cart.store.name}". هل تريد إفراغ السلة وبدء طلبية جديدة من "${store.name}"؟`
      : `Votre panier contient des articles de "${cart.store.name}". Voulez-vous vider le panier et ajouter cet article de "${store.name}" ?`)) {
      return;
    }
    cart.items = [];
  }

  cart.store = store;

  if (item.options && Array.isArray(item.options) && item.options.length > 0) {
    openCustomizeModal(store, item);
    return;
  }

  const existingIdx = cart.items.findIndex(i => i.id === item.id && (!i.selectedOptions || i.selectedOptions.length === 0));

  if (existingIdx > -1) {
    cart.items[existingIdx].quantity += 1;
  } else {
    cart.items.push({
      id: item.id,
      title: item.title,
      price: parseFloat(item.price),
      quantity: 1,
      image: (item.images && item.images.length > 0) ? item.images[0] : 'https://via.placeholder.com/150',
      selectedOptions: []
    });
  }

  saveCart();
  showAlert(currentLang === 'ar' ? 'تمت إضافة المنتج إلى سلة التسوق!' : 'Produit ajouté au panier !', 'success');
  renderFloatingDesktopCartBtn();
  renderMobileBottomNav();
  updateHeaderCartBadge();
}

function openCustomizeModal(store, item) {
  const existingModal = document.getElementById('customizeModal');
  if (existingModal) existingModal.remove();

  const isAr = currentLang === 'ar';
  const curr = getCurrencySymbol();

  const modalDiv = document.createElement('div');
  modalDiv.id = 'customizeModal';
  modalDiv.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4';

  modalDiv.innerHTML = `
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 fade-in ${isAr ? 'text-right' : 'text-left'}">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div>
          <h3 class="font-bold text-slate-900 text-base">${t('customize_title')}</h3>
          <p class="text-xs text-slate-500">${item.title}</p>
        </div>
        <button onclick="document.getElementById('customizeModal').remove()" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
      </div>

      <form id="customizeForm" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">${t('choose_extras')}</label>
          <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
            ${item.options.map((opt, idx) => `
              <label class="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <div class="flex items-center gap-2.5">
                  <input type="checkbox" name="extra_opt" value="${idx}" class="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500">
                  ${opt.image ? `<img src="${opt.image}" class="w-8 h-8 rounded-lg object-cover">` : ''}
                  <span class="text-xs font-semibold text-slate-800">${opt.name}</span>
                </div>
                <span class="text-xs font-bold text-emerald-600">${opt.price > 0 ? `+${opt.price} ${curr}` : t('free')}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="flex space-x-2 pt-3 border-t border-slate-100">
          <button type="button" onclick="document.getElementById('customizeModal').remove()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition">
            ${t('cancel')}
          </button>
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition">
            ${t('add_to_cart')}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);

  document.getElementById('customizeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const checked = Array.from(modalDiv.querySelectorAll('input[name="extra_opt"]:checked')).map(cb => item.options[parseInt(cb.value)]);

    let unitPrice = parseFloat(item.price);
    checked.forEach(o => { unitPrice += parseFloat(o.price || 0); });

    cart.items.push({
      id: item.id,
      title: item.title,
      price: unitPrice,
      quantity: 1,
      image: (item.images && item.images.length > 0) ? item.images[0] : 'https://via.placeholder.com/150',
      selectedOptions: checked
    });

    saveCart();
    modalDiv.remove();
    showAlert(isAr ? 'تمت إضافة الوجبة المخصصة إلى السلة!' : 'Plat personnalisé ajouté au panier !', 'success');
    renderFloatingDesktopCartBtn();
    renderMobileBottomNav();
    updateHeaderCartBadge();
  });
}

function saveCart() {
  localStorage.setItem('bouskoura_cart', JSON.stringify(cart));
}

function updateHeaderCartBadge() {
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('headerCartCount');
  if (badge) badge.textContent = count;

  const floatBadge = document.getElementById('floatCartBadge');
  const floatSubtotal = document.getElementById('floatCartSubtotal');
  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (floatBadge) floatBadge.textContent = count;
  if (floatSubtotal) floatSubtotal.textContent = `${subtotal.toLocaleString()} ${getCurrencySymbol()}`;
}

function openCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  if (drawer) {
    renderCartDrawerContent();
    drawer.classList.remove('hidden');
  }
}

function toggleCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  if (drawer) {
    if (drawer.classList.contains('hidden')) {
      renderCartDrawerContent();
      drawer.classList.remove('hidden');
    } else {
      drawer.classList.add('hidden');
    }
  }
}

function renderCartDrawerContent() {
  const container = document.getElementById('cartItemsContainer');
  const storeHeader = document.getElementById('cartStoreHeader');
  const storeNameEl = document.getElementById('cartStoreName');
  const storeFeeEl = document.getElementById('cartStoreDeliveryFee');
  const checkoutBox = document.getElementById('checkoutFormContainer');
  const prescriptionBox = document.getElementById('prescriptionUploadBox');
  const checkoutForm = document.getElementById('deliveryCheckoutForm');

  if (!container) return;

  const curr = getCurrencySymbol();
  const isAr = currentLang === 'ar';

  if (!cart.store || cart.items.length === 0) {
    if (storeHeader) storeHeader.classList.add('hidden');
    if (checkoutBox) checkoutBox.classList.add('hidden');
    if (prescriptionBox) prescriptionBox.classList.add('hidden');
    container.innerHTML = `<p class="text-center py-10 text-slate-400 text-xs font-semibold">${t('empty_cart')}</p>`;
    return;
  }

  if (storeHeader) {
    storeNameEl.textContent = cart.store.name;
    storeFeeEl.textContent = `${t('delivery_fee')}: ${parseFloat(cart.store.delivery_fee).toFixed(0)} ${curr}`;
    storeHeader.classList.remove('hidden');
  }

  // Show prescription upload box ONLY for pharmacy stores
  if (prescriptionBox) {
    const isPharmacyStore = cart.store && (cart.store.category_type === 'pharmacy' || cart.store.type === 'pharmacy');
    if (isPharmacyStore) {
      prescriptionBox.classList.remove('hidden');
    } else {
      prescriptionBox.classList.add('hidden');
    }
  }

  // Pre-fill checkout form inputs with logged-in user details automatically!
  if (checkoutForm && currentUser) {
    if (checkoutForm.elements['customer_name']) {
      checkoutForm.elements['customer_name'].value = currentUser.name || '';
    }
    if (checkoutForm.elements['customer_phone']) {
      checkoutForm.elements['customer_phone'].value = currentUser.phone || '';
    }
    if (checkoutForm.elements['neighborhood'] && currentUser.neighborhood) {
      checkoutForm.elements['neighborhood'].value = currentUser.neighborhood;
    }
  }

  container.innerHTML = cart.items.map((item, idx) => `
    <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
      <img src="${item.image}" class="w-12 h-12 rounded-lg object-cover shrink-0">
      <div class="flex-1 min-w-0">
        <h4 class="font-bold text-xs text-slate-800 truncate">${item.title}</h4>
        ${item.selectedOptions && item.selectedOptions.length > 0 ? `
          <p class="text-[10px] text-slate-500 truncate">+ ${item.selectedOptions.map(o => o.name).join(', ')}</p>
        ` : ''}
        <p class="text-xs font-extrabold text-emerald-600 mt-0.5">${item.price.toLocaleString()} ${curr}</p>
      </div>

      <div class="flex items-center gap-1.5">
        <button onclick="updateCartQuantity(${idx}, -1)" class="w-6 h-6 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-black text-xs flex items-center justify-center">-</button>
        <span class="text-xs font-black text-slate-800 px-1">${item.quantity}</span>
        <button onclick="updateCartQuantity(${idx}, 1)" class="w-6 h-6 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center">+</button>
      </div>
    </div>
  `).join('');

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = parseFloat(cart.store.delivery_fee || 10);
  const total = subtotal + deliveryFee;

  document.getElementById('cartSubtotal').textContent = `${subtotal.toLocaleString()} ${curr}`;
  document.getElementById('cartDeliveryFee').textContent = `${deliveryFee.toLocaleString()} ${curr}`;
  document.getElementById('cartTotal').textContent = `${total.toLocaleString()} ${curr}`;

  if (checkoutBox) checkoutBox.classList.remove('hidden');
}

function updateCartQuantity(index, delta) {
  if (cart.items[index]) {
    cart.items[index].quantity += delta;
    if (cart.items[index].quantity <= 0) {
      cart.items.splice(index, 1);
    }
    if (cart.items.length === 0) {
      cart.store = null;
    }
    saveCart();
    renderCartDrawerContent();
    renderFloatingDesktopCartBtn();
    renderMobileBottomNav();
    updateHeaderCartBadge();
  }
}

// ALERT SYSTEM
function showAlert(message, type = 'info') {
  const existingAlert = document.getElementById('globalAlert');
  if (existingAlert) existingAlert.remove();

  const alertDiv = document.createElement('div');
  alertDiv.id = 'globalAlert';
  const bgClass = type === 'error' ? 'bg-red-600' : (type === 'success' ? 'bg-emerald-600' : 'bg-slate-900');

  alertDiv.className = `fixed top-5 left-1/2 -translate-x-1/2 z-50 ${bgClass} text-white px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold flex items-center space-x-2 fade-in max-w-sm text-center border border-white/20`;
  alertDiv.innerHTML = `<span>${message}</span>`;

  document.body.appendChild(alertDiv);
  setTimeout(() => { if (alertDiv) alertDiv.remove(); }, 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  setLanguage(currentLang);
  checkAuthStatus();
  renderFloatingDesktopCartBtn();
  renderPcFloatingMessagesBtn();
  renderMobileBottomNav();
  updateHeaderCartBadge();

  const checkoutForm = document.getElementById('deliveryCheckoutForm');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleDeliveryCheckoutSubmit);
  }
});

async function handleDeliveryCheckoutSubmit(e) {
  e.preventDefault();
  if (!cart.store || cart.items.length === 0) {
    showAlert('Votre panier est vide.', 'error');
    return;
  }

  const formData = new FormData(e.target);
  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = parseFloat(cart.store.delivery_fee || 10);
  const totalPrice = subtotal + deliveryFee;

  formData.append('store_id', cart.store.id);
  formData.append('items', JSON.stringify(cart.items));
  formData.append('subtotal', subtotal);
  formData.append('delivery_fee', deliveryFee);
  formData.append('total_price', totalPrice);

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> ${t('loading')}`;

  try {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/stores/orders', {
      method: 'POST',
      headers,
      body: formData
    });

    const data = await res.json();
    if (data.success) {
      showAlert('Commande de livraison envoyée avec succès !', 'success');
      cart = { store: null, items: [] };
      saveCart();
      toggleCartDrawer();
      renderFloatingDesktopCartBtn();
      renderMobileBottomNav();
      updateHeaderCartBadge();
      e.target.reset();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de l\'envoi de la commande.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}
