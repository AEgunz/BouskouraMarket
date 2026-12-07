// My Profile & Ads Management JavaScript Logic with User Profile Settings, Exact Address, Photo Upload, 2 Cards Per Line Mobile Grid & Store Controls

let myListingsCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('myListingsContainer')) return;

  const cachedUser = localStorage.getItem('user');
  const token = localStorage.getItem('token');

  if (!cachedUser && !token) {
    window.location.href = '/login.html';
    return;
  }

  renderUserProfileHeader();
  loadMyStoreCard();
  loadMyListings();

  const editListingForm = document.getElementById('editListingForm');
  if (editListingForm) {
    editListingForm.addEventListener('submit', handleEditFormSubmit);
  }

  const editProfileForm = document.getElementById('editProfileForm');
  if (editProfileForm) {
    editProfileForm.addEventListener('submit', handleEditProfileSubmit);
  }
});

// Render User Profile Information, Address & Avatar Photo Header
function renderUserProfileHeader() {
  const container = document.getElementById('userProfileHeaderContainer');
  if (!container || !currentUser) return;

  const isAr = currentLang === 'ar';
  const avatarUrl = currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200';

  container.innerHTML = `
    <div class="flex items-center gap-4">
      <div class="relative shrink-0">
        <img src="${avatarUrl}" alt="${currentUser.name}" class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-emerald-600/40 shadow-sm bg-slate-100">
        <button onclick="openEditProfileModal()" class="absolute -bottom-1 -right-1 bg-emerald-600 hover:bg-emerald-700 text-white w-7 h-7 rounded-full flex items-center justify-center text-xs shadow transition">
          <i class="fa-solid fa-camera"></i>
        </button>
      </div>
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-lg sm:text-2xl font-extrabold text-slate-900">${currentUser.name}</h2>
          <span class="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">${currentUser.role === 'admin' ? 'Super Admin' : (currentUser.role === 'store_owner' ? 'Commerçant' : 'Membre')}</span>
        </div>
        <p class="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
          <span><i class="fa-solid fa-phone text-slate-400 me-1"></i> ${currentUser.phone}</span>
          <span><i class="fa-solid fa-location-dot text-emerald-600 me-1"></i> ${currentUser.neighborhood}, Bouskoura</span>
          ${currentUser.address ? `<span><i class="fa-solid fa-house text-emerald-600 me-1"></i> ${currentUser.address}</span>` : ''}
        </p>
      </div>
    </div>

    <button onclick="openEditProfileModal()" class="bg-slate-900 hover:bg-black text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-1.5 shrink-0">
      <i class="fa-solid fa-user-gear text-emerald-400"></i>
      <span>${isAr ? 'تعديل المعطيات والعنوان والصورة' : 'Modifier mon Profil & Adresse'}</span>
    </button>
  `;
}

function openEditProfileModal() {
  if (!currentUser) return;
  const modal = document.getElementById('editProfileModal');
  if (!modal) return;

  document.getElementById('profileNameInput').value = currentUser.name || '';
  document.getElementById('profilePhoneInput').value = currentUser.phone || '';
  document.getElementById('profileNeighborhoodInput').value = currentUser.neighborhood || 'Ville Verte';
  if (document.getElementById('profileAddressInput')) {
    document.getElementById('profileAddressInput').value = currentUser.address || '';
  }

  modal.classList.remove('hidden');
}

function closeEditProfileModal() {
  const modal = document.getElementById('editProfileModal');
  if (modal) modal.classList.add('hidden');
}

async function handleEditProfileSubmit(e) {
  e.preventDefault();
  const formData = new FormData(e.target);

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Chargement...`;

  try {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers,
      body: formData
    });

    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      localStorage.setItem('user', JSON.stringify(currentUser));
      if (data.token) localStorage.setItem('token', data.token);

      showAlert('Votre profil et adresse ont été mis à jour avec succès !', 'success');
      closeEditProfileModal();
      renderUserProfileHeader();
      updateNavbarUI();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la mise à jour du profil.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

async function loadMyStoreCard() {
  const container = document.getElementById('myStoreContainer');
  if (!container) return;

  try {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/stores/my-store', { headers });
    const data = await res.json();

    if (data.success && data.store) {
      const store = data.store;
      container.innerHTML = `
        <div class="bg-gradient-to-r from-emerald-900 to-teal-800 text-white rounded-2xl p-6 shadow-md border border-emerald-700/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <img src="${store.logo || 'https://via.placeholder.com/100'}" class="w-16 h-16 rounded-2xl object-cover border-2 border-white/80 shadow">
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-extrabold text-xl text-white">${store.name}</h3>
                <span class="bg-amber-400 text-slate-900 font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase">${store.category_type || store.type}</span>
                ${store.is_verified ? `<span class="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded"><i class="fa-solid fa-circle-check me-1"></i> Vérifié</span>` : ''}
              </div>
              <p class="text-xs text-emerald-100 mt-1"><i class="fa-solid fa-location-dot me-1 text-emerald-400"></i> ${store.neighborhood}, Bouskoura • <i class="fa-solid fa-phone me-1 ms-2"></i> ${store.phone}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <a href="/store.html?id=${store.id}" class="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition border border-white/20">
              <i class="fa-solid fa-eye me-1"></i> Visiter la Boutique
            </a>
            <a href="/dashboard-vendor.html" class="bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold text-xs px-4 py-2.5 rounded-xl shadow transition">
              <i class="fa-solid fa-gauge me-1"></i> Tableau de Bord Commerçant
            </a>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
              <i class="fa-solid fa-store"></i>
            </div>
            <div>
              <h4 class="font-bold text-slate-900 text-sm">Vous avez un commerce, snack, pharmacie ou imprimerie à Bouskoura ?</h4>
              <p class="text-xs text-slate-500">Ouvrez votre boutique en ligne et recevez des commandes de livraison en direct.</p>
            </div>
          </div>
          <a href="/store.html?action=create" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition whitespace-nowrap shadow-sm">
            + Ouvrir ma Boutique
          </a>
        </div>
      `;
    }
  } catch (err) {
    console.error('Error loading my store card:', err);
  }
}

async function loadMyListings() {
  const container = document.getElementById('myListingsContainer');
  if (!container) return;

  try {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/listings/my-listings', { headers });
    const data = await res.json();

    if (data.success) {
      myListingsCache = data.listings;

      if (myListingsCache.length === 0) {
        container.innerHTML = `
          <div class="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
            <i class="fa-solid fa-store-slash text-4xl text-slate-300 mb-3"></i>
            <h3 class="text-lg font-bold text-slate-700">Vous n'avez publié aucune annonce pour le moment.</h3>
            <p class="text-slate-500 text-xs mt-1">Publiez votre premier article ou produit à Bouskoura en quelques clics.</p>
            <a href="/post-ad.html" class="inline-block mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition">
              <i class="fa-solid fa-plus-circle me-1"></i> Publier une annonce
            </a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
          ${myListingsCache.map(item => renderMyListingCard(item)).join('')}
        </div>
      `;
    }
  } catch (err) {
    console.error('Error loading my listings:', err);
    container.innerHTML = `<p class="text-center text-red-500 py-8 font-semibold">Erreur lors du chargement de vos annonces.</p>`;
  }
}

function renderMyListingCard(item) {
  let imagesArr = [];
  try {
    imagesArr = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
  } catch (e) {
    imagesArr = [];
  }
  const imageSrc = (imagesArr && imagesArr.length > 0) ? imagesArr[0] : 'https://via.placeholder.com/400x300?text=Pas+d+image';
  const statusBadge = renderStatusBadge(item.status);
  const curr = getCurrencySymbol();

  return `
    <div class="bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-slate-200 overflow-hidden flex flex-col justify-between group p-2.5 sm:p-4">
      <div>
        <div class="relative aspect-[4/3] bg-slate-100 overflow-hidden rounded-xl mb-2">
          <img src="${imageSrc}" alt="${item.title}" class="w-full h-full object-cover">
          <span class="absolute top-2 left-2 text-[9px] sm:text-xs font-bold px-2 py-0.5 rounded-md shadow-xs ${item.condition_type === 'Neuf' ? 'badge-neuf' : 'badge-occasion'}">
            ${item.condition_type === 'Neuf' ? t('new') : t('used')}
          </span>
          <div class="absolute top-2 right-2">${statusBadge}</div>
        </div>

        <span class="text-[9px] sm:text-xs font-bold text-emerald-600 block mb-0.5 truncate">${item.category_name_fr || 'Article'} • ${item.neighborhood}</span>
        <h3 class="font-bold text-slate-800 text-xs sm:text-sm line-clamp-1 hover:text-emerald-600 transition leading-snug mb-1">
          <a href="/ad-details.html?id=${item.id}" target="_blank">${item.title}</a>
        </h3>
        <p class="text-xs sm:text-base font-extrabold text-slate-900 mb-2">${parseFloat(item.price).toLocaleString()} <span class="text-[9px] sm:text-xs text-emerald-600 font-semibold">${curr}</span></p>
      </div>

      <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-xs">
        <a href="/ad-details.html?id=${item.id}" target="_blank" class="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 rounded-lg transition flex items-center justify-center">
          <i class="fa-solid fa-eye me-1"></i> <span class="hidden sm:inline">Voir</span>
        </a>
        <button onclick="openEditModal(${item.id})" class="bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold px-2 py-1.5 rounded-lg transition flex items-center justify-center">
          <i class="fa-solid fa-pen-to-square me-1"></i> <span class="hidden sm:inline">Modifier</span>
        </button>
        <button onclick="deleteMyListing(${item.id})" class="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-2 py-1.5 rounded-lg transition flex items-center justify-center">
          <i class="fa-solid fa-trash me-1"></i> <span class="hidden sm:inline">Supprimer</span>
        </button>
      </div>
    </div>
  `;
}

function renderStatusBadge(status) {
  if (status === 'approved') {
    return `<span class="bg-emerald-600/90 text-white font-black text-[9px] px-2 py-0.5 rounded-full shadow-xs"><i class="fa-solid fa-check me-0.5"></i> Approuvé</span>`;
  } else if (status === 'pending') {
    return `<span class="bg-amber-500/90 text-white font-black text-[9px] px-2 py-0.5 rounded-full shadow-xs"><i class="fa-solid fa-clock me-0.5"></i> En attente</span>`;
  } else {
    return `<span class="bg-red-600/90 text-white font-black text-[9px] px-2 py-0.5 rounded-full shadow-xs"><i class="fa-solid fa-xmark me-0.5"></i> Refusé</span>`;
  }
}

function openEditModal(id) {
  const item = myListingsCache.find(l => l.id === id);
  if (!item) return;

  const modal = document.getElementById('editListingModal');
  if (!modal) return;

  document.getElementById('editListingId').value = item.id;
  document.getElementById('editTitle').value = item.title;
  document.getElementById('editPrice').value = item.price;
  document.getElementById('editNeighborhood').value = item.neighborhood;
  document.getElementById('editCondition').value = item.condition_type;
  document.getElementById('editCategory').value = item.category_id;
  document.getElementById('editDescription').value = item.description;

  modal.classList.remove('hidden');
}

function closeEditModal() {
  const modal = document.getElementById('editListingModal');
  if (modal) modal.classList.add('hidden');
}

async function handleEditFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('editListingId').value;
  const formData = new FormData(e.target);

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Chargement...`;

  try {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`/api/listings/${id}`, {
      method: 'PUT',
      headers,
      body: formData
    });

    const data = await res.json();
    if (data.success) {
      showAlert('Annonce mise à jour avec succès !', 'success');
      closeEditModal();
      loadMyListings();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la modification.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

async function deleteMyListing(id) {
  if (!confirm('Êtes-vous sûr de vouloir supprimer cette annonce ? Cette action est irreversible.')) {
    return;
  }

  try {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`/api/listings/${id}`, {
      method: 'DELETE',
      headers
    });

    const data = await res.json();
    if (data.success) {
      showAlert('Annonce supprimée avec succès !', 'success');
      loadMyListings();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la suppression.', 'error');
  }
}
