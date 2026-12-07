// My Ads & Products Management JavaScript Logic with Super Admin Store Selector

let myListingsCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('myListingsContainer')) return;

  if (!currentUser) {
    setTimeout(() => {
      if (!currentUser) window.location.href = '/login.html';
    }, 500);
  }

  loadMyStoreCard();
  loadMyListings();

  const editForm = document.getElementById('editListingForm');
  if (editForm) {
    editForm.addEventListener('submit', handleEditFormSubmit);
  }
});

async function loadMyStoreCard() {
  const container = document.getElementById('myStoreContainer');
  if (!container) return;

  const isAdmin = currentUser && currentUser.role === 'admin';

  if (isAdmin) {
    try {
      const storesRes = await fetch('/api/admin/stores');
      const storesData = await storesRes.json();
      const allStores = storesData.success ? storesData.stores : [];
      const isAr = currentLang === 'ar';

      container.innerHTML = `
        <div class="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-900 text-white rounded-2xl p-6 shadow-xl border border-purple-700/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center space-x-3.5">
            <div class="w-14 h-14 rounded-2xl bg-amber-400 text-purple-950 flex items-center justify-center font-black text-2xl shadow-lg shrink-0">
              👑
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h3 class="font-black text-xl text-white">${isAr ? 'لوحة المسؤول الفائق (Super Admin)' : 'Mode Super Administrateur Platform'}</h3>
                <span class="bg-amber-400 text-purple-950 font-black text-[10px] px-2.5 py-0.5 rounded-full">FULL POWER ACCESS</span>
              </div>
              <p class="text-xs text-purple-200 mt-1">${isAr ? 'لديك صلاحية الوصول لكافة متاجر وإعلانات بوسكورة وتعديلها مباشرة' : 'Vous avez l\'accès complet pour gérer, modifier et administrer toutes les boutiques de Bouskoura'}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <select onchange="if(this.value) window.location.href='/dashboard-vendor.html?store_id=' + this.value" class="bg-purple-900/90 text-white border border-purple-500 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none flex-1 md:flex-initial">
              <option value="">-- ${isAr ? 'اختر متجراً لإدارته كمسؤول' : 'Sélectionner une boutique à gérer'} --</option>
              ${allStores.map(s => `<option value="${s.id}">🏪 ${s.name} (${s.neighborhood})</option>`).join('')}
            </select>

            <a href="/admin.html" class="bg-amber-400 hover:bg-amber-500 text-purple-950 font-black text-xs px-4 py-2 rounded-xl shadow transition whitespace-nowrap">
              <i class="fa-solid fa-shield-halved me-1"></i> ${isAr ? 'لوحة التحكم الكاملة' : 'Panneau de Contrôle Admin'}
            </a>
          </div>
        </div>
      `;
      return;
    } catch (e) {}
  }

  try {
    const res = await fetch('/api/stores/my-store');
    const data = await res.json();

    if (data.success && data.store) {
      const store = data.store;
      container.innerHTML = `
        <div class="bg-gradient-to-r from-emerald-900 to-teal-800 text-white rounded-2xl p-6 shadow-md border border-emerald-700/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center space-x-4">
            <img src="${store.logo || 'https://via.placeholder.com/100'}" class="w-16 h-16 rounded-2xl object-cover border-2 border-white/80 shadow">
            <div>
              <div class="flex items-center space-x-2">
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
            <a href="/vendor-dashboard" class="bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold text-xs px-4 py-2.5 rounded-xl shadow transition">
              <i class="fa-solid fa-gauge me-1"></i> Tableau de Bord Commerçant
            </a>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex items-center space-x-3">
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
    const res = await fetch('/api/listings/my-listings');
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
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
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

  return `
    <div class="bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-slate-200 overflow-hidden flex flex-col justify-between group">
      <div class="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img src="${imageSrc}" alt="${item.title}" class="w-full h-full object-cover">
        <span class="absolute top-3 left-3 text-xs font-semibold px-2.5 py-0.5 rounded-full shadow-sm ${item.condition_type === 'Neuf' ? 'badge-neuf' : 'badge-occasion'}">
          ${item.condition_type === 'Neuf' ? t('new') : t('used')}
        </span>
        <div class="absolute top-3 right-3">${statusBadge}</div>
      </div>

      <div class="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span class="text-xs font-bold text-emerald-600 block mb-1">${item.category_name_fr || 'Article'} • ${item.neighborhood}</span>
          <h3 class="font-bold text-slate-800 text-sm line-clamp-2 hover:text-emerald-600 transition mb-2">${item.title}</h3>
          <p class="text-lg font-extrabold text-slate-900 mb-3">${parseFloat(item.price).toLocaleString()} <span class="text-xs text-emerald-600">MAD</span></p>
        </div>

        <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
          <a href="/ad-details.html?id=${item.id}" target="_blank" class="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2 rounded-xl transition">
            <i class="fa-solid fa-eye me-1"></i> Voir
          </a>
          <button onclick="openEditModal(${item.id})" class="bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-xs px-2.5 py-2 rounded-xl transition flex items-center">
            <i class="fa-solid fa-pen-to-square me-1"></i> Modifier
          </button>
          <button onclick="deleteMyListing(${item.id})" class="bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs px-2.5 py-2 rounded-xl transition flex items-center">
            <i class="fa-solid fa-trash me-1"></i> Supprimer
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderStatusBadge(status) {
  if (status === 'approved') return `<span class="bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-md shadow-sm">✓ Approuvé</span>`;
  if (status === 'pending') return `<span class="bg-amber-500 text-white font-bold text-[10px] px-2 py-0.5 rounded-md shadow-sm">⏳ En attente</span>`;
  return `<span class="bg-red-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-md shadow-sm">✕ Rejeté</span>`;
}

function openEditModal(listingId) {
  const item = myListingsCache.find(l => l.id === listingId);
  if (!item) return;

  document.getElementById('editListingId').value = item.id;
  document.getElementById('editTitle').value = item.title;
  document.getElementById('editPrice').value = item.price;
  document.getElementById('editCondition').value = item.condition_type;
  document.getElementById('editNeighborhood').value = item.neighborhood;
  document.getElementById('editDescription').value = item.description;

  document.getElementById('editListingModal').classList.remove('hidden');
}

function closeEditModal() {
  document.getElementById('editListingModal').classList.add('hidden');
}

async function handleEditFormSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const id = document.getElementById('editListingId').value;
  const item = myListingsCache.find(l => l.id == id);
  const category_id = item ? item.category_id : 1;

  const formData = new FormData(form);
  formData.append('category_id', category_id);

  const submitBtn = form.querySelector('button[type="submit"]');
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
      showAlert('Annonce mise à jour avec succès !', 'success');
      closeEditModal();
      loadMyListings();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la modification de l\'annonce.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

async function deleteMyListing(id) {
  if (!confirm('Voulez-vous vraiment supprimer cette annonce ?')) return;

  try {
    const res = await fetch(`/api/listings/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showAlert('Annonce supprimée avec succès.', 'success');
      loadMyListings();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la suppression.', 'error');
  }
}
