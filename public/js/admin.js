// Admin Dashboard Logic (Listings, Stores, Orders, Users, Reports, Real-time Search & Filters)

window.adminListingsCache = [];
window.adminStoresCache = [];
window.adminOrdersCache = [];
window.adminUsersCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('adminDashboard')) return;

  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (!data.success) {
      window.location.href = '/login.html';
      return;
    }
    if (data.user.role !== 'admin') {
      alert('Accès réservé uniquement aux administrateurs.');
      window.location.href = '/index.html';
      return;
    }
  } catch (err) {
    window.location.href = '/login.html';
    return;
  }

  loadAdminStats();
  loadAdminListings();
  loadAdminStores();
  loadAdminOrders();
  loadAdminUsers();
  loadAdminReports();
});

// Overview Stats Cards
async function loadAdminStats() {
  try {
    const res = await fetch('/api/admin/stats');
    const data = await res.json();
    if (data.success) {
      document.getElementById('statTotalUsers').textContent = data.stats.totalUsers;
      document.getElementById('statTotalListings').textContent = data.stats.totalListings;
      document.getElementById('statTotalStores').textContent = data.stats.totalStores || 0;
      document.getElementById('statTotalOrders').textContent = data.stats.totalOrders || 0;
    }
  } catch (err) {
    console.error('Error loading stats:', err);
  }
}

// Load Listings for Moderation
async function loadAdminListings(statusFilter = '') {
  const container = document.getElementById('adminListingsTable');
  if (!container) return;

  try {
    const url = statusFilter ? `/api/admin/listings?status=${statusFilter}` : '/api/admin/listings';
    const res = await fetch(url);
    const data = await res.json();

    if (data.success) {
      window.adminListingsCache = data.listings;
      filterAdminListingsTable();
    }
  } catch (err) {
    console.error('Error loading admin listings:', err);
  }
}

function filterAdminListingsTable() {
  const query = (document.getElementById('adminListingSearchInput')?.value || '').toLowerCase().trim();
  const neighFilter = document.getElementById('adminListingNeighborhoodFilter')?.value || '';
  const statusFilter = document.getElementById('adminListingStatusFilter')?.value || '';

  let filtered = window.adminListingsCache || [];

  if (query) {
    filtered = filtered.filter(item =>
      (item.title && item.title.toLowerCase().includes(query)) ||
      (item.description && item.description.toLowerCase().includes(query)) ||
      (item.seller_name && item.seller_name.toLowerCase().includes(query)) ||
      (item.seller_phone && item.seller_phone.includes(query))
    );
  }

  if (neighFilter) {
    filtered = filtered.filter(item => item.neighborhood === neighFilter);
  }

  if (statusFilter) {
    filtered = filtered.filter(item => item.status === statusFilter);
  }

  renderAdminListingsRows(filtered);
}

function renderAdminListingsRows(listings) {
  const container = document.getElementById('adminListingsTable');
  if (!container) return;

  if (listings.length === 0) {
    container.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-slate-400">Aucune annonce correspondant au filtre.</td></tr>`;
    return;
  }

  container.innerHTML = listings.map(item => `
    <tr class="border-b border-slate-100 hover:bg-slate-50">
      <td class="py-3 px-4">
        <div class="flex items-center space-x-3">
          <img src="${(item.images && item.images.length > 0) ? item.images[0] : 'https://via.placeholder.com/60'}" class="w-10 h-10 rounded-lg object-cover">
          <div>
            <a href="/ad-details.html?id=${item.id}" target="_blank" class="font-bold text-slate-800 text-sm hover:text-emerald-600 line-clamp-1">${item.title}</a>
            <span class="text-xs text-slate-400">${item.category_name_fr} • ${item.neighborhood}</span>
          </div>
        </div>
      </td>
      <td class="py-3 px-4 font-bold text-slate-900">${parseFloat(item.price).toLocaleString()} MAD</td>
      <td class="py-3 px-4 text-xs">
        <span class="font-semibold text-slate-700">${item.seller_name}</span><br>
        <span class="text-slate-400">${item.seller_phone}</span>
      </td>
      <td class="py-3 px-4 text-xs">
        ${renderStatusBadge(item.status)}
      </td>
      <td class="py-3 px-4 text-xs text-slate-400">${new Date(item.created_at).toLocaleDateString('fr-FR')}</td>
      <td class="py-3 px-4 text-right space-x-1">
        ${item.status !== 'approved' ? `
          <button onclick="updateListingStatus(${item.id}, 'approved')" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2.5 py-1 rounded font-medium">
            Approuver
          </button>
        ` : ''}
        ${item.status !== 'rejected' ? `
          <button onclick="updateListingStatus(${item.id}, 'rejected')" class="bg-amber-500 hover:bg-amber-600 text-white text-xs px-2.5 py-1 rounded font-medium">
            Rejeter
          </button>
        ` : ''}
        <button onclick="deleteListingAdmin(${item.id})" class="bg-red-600 hover:bg-red-700 text-white text-xs px-2.5 py-1 rounded font-medium">
          Supprimer
        </button>
      </td>
    </tr>
  `).join('');
}

function renderStatusBadge(status) {
  if (status === 'approved') return `<span class="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">Approuvé</span>`;
  if (status === 'pending') return `<span class="bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full">En attente</span>`;
  return `<span class="bg-red-100 text-red-800 font-bold px-2.5 py-0.5 rounded-full">Rejeté</span>`;
}

async function updateListingStatus(id, status) {
  try {
    const res = await fetch(`/api/admin/listings/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      showAlert(data.message, 'success');
      loadAdminListings();
      loadAdminStats();
    }
  } catch (err) {
    showAlert('Erreur lors de la mise à jour.', 'error');
  }
}

async function deleteListingAdmin(id) {
  if (!confirm('Supprimer définitivement cette annonce ?')) return;
  try {
    const res = await fetch(`/api/admin/listings/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showAlert('Annonce supprimée.', 'success');
      loadAdminListings();
      loadAdminStats();
    }
  } catch (err) {
    showAlert('Erreur lors de la suppression.', 'error');
  }
}

// STORES MANAGEMENT
async function loadAdminStores() {
  const container = document.getElementById('adminStoresTable');
  if (!container) return;

  try {
    const res = await fetch('/api/admin/stores');
    const data = await res.json();

    if (data.success) {
      window.adminStoresCache = data.stores;
      filterAdminStoresTable();
    }
  } catch (err) {
    console.error('Error loading admin stores:', err);
  }
}

function filterAdminStoresTable() {
  const query = (document.getElementById('adminStoreSearchInput')?.value || '').toLowerCase().trim();

  let filtered = window.adminStoresCache || [];
  if (query) {
    filtered = filtered.filter(s =>
      (s.name && s.name.toLowerCase().includes(query)) ||
      (s.owner_name && s.owner_name.toLowerCase().includes(query)) ||
      (s.phone && s.phone.includes(query)) ||
      (s.neighborhood && s.neighborhood.toLowerCase().includes(query))
    );
  }

  renderAdminStoresRows(filtered);
}

function renderAdminStoresRows(stores) {
  const container = document.getElementById('adminStoresTable');
  if (!container) return;

  if (stores.length === 0) {
    container.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-slate-400">Aucune boutique trouvée.</td></tr>`;
    return;
  }

  container.innerHTML = stores.map(s => `
    <tr class="border-b border-slate-100 hover:bg-slate-50">
      <td class="py-3 px-4">
        <div class="flex items-center space-x-3">
          <img src="${s.logo || 'https://via.placeholder.com/60'}" class="w-10 h-10 rounded-xl object-cover">
          <div>
            <a href="/store.html?id=${s.id}" target="_blank" class="font-bold text-slate-800 text-sm hover:text-emerald-600">${s.name}</a>
            <span class="text-xs text-slate-400 block">${s.type === 'food' ? '🍔 Food & Snack' : '🛒 Épicerie'} • ${s.neighborhood}</span>
          </div>
        </div>
      </td>
      <td class="py-3 px-4 text-xs font-semibold text-slate-700">${s.owner_name} (${s.phone})</td>
      <td class="py-3 px-4 text-xs font-bold text-emerald-600">${parseFloat(s.delivery_fee).toFixed(0)} MAD</td>
      <td class="py-3 px-4 text-xs">
        <button onclick="toggleStoreVerification(${s.id}, ${!s.is_verified})" class="${s.is_verified ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'} px-2 py-1 rounded font-bold">
          ${s.is_verified ? '✓ Vérifié' : '+ Vérifier'}
        </button>
      </td>
      <td class="py-3 px-4 text-xs">${renderStatusBadge(s.status)}</td>
      <td class="py-3 px-4 text-right space-x-1">
        <a href="/dashboard-vendor.html?store_id=${s.id}" target="_blank" class="bg-purple-600 hover:bg-purple-700 text-white text-xs px-2.5 py-1 rounded font-medium inline-block">
          <i class="fa-solid fa-gauge me-1"></i> Gérer
        </a>
        ${s.status !== 'approved' ? `<button onclick="updateStoreStatus(${s.id}, 'approved')" class="bg-emerald-600 text-white text-xs px-2 py-1 rounded font-medium">Approuver</button>` : ''}
        ${s.status !== 'rejected' ? `<button onclick="updateStoreStatus(${s.id}, 'rejected')" class="bg-amber-500 text-white text-xs px-2 py-1 rounded font-medium">Rejeter</button>` : ''}
        <button onclick="deleteStoreAdmin(${s.id}, '${s.name.replace(/'/g, "\\'")}')" class="bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded font-medium">
          <i class="fa-solid fa-trash me-0.5"></i> Supprimer
        </button>
      </td>
    </tr>
  `).join('');
}

async function updateStoreStatus(id, status) {
  try {
    const res = await fetch(`/api/admin/stores/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      showAlert(data.message, 'success');
      loadAdminStores();
      loadAdminStats();
    }
  } catch (err) {
    showAlert('Erreur lors de la mise à jour de la boutique.', 'error');
  }
}

async function toggleStoreVerification(id, is_verified) {
  try {
    const res = await fetch(`/api/admin/stores/${id}/verify`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_verified })
    });
    const data = await res.json();
    if (data.success) {
      showAlert(data.message, 'success');
      loadAdminStores();
    }
  } catch (err) {
    showAlert('Erreur lors de la modification de vérification.', 'error');
  }
}

async function deleteStoreAdmin(id, name) {
  if (!confirm(`Voulez-vous vraiment supprimer définitivement la boutique "${name}" ?`)) return;

  try {
    const res = await fetch(`/api/admin/stores/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showAlert(data.message, 'success');
      loadAdminStores();
      loadAdminStats();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la suppression de la boutique.', 'error');
  }
}

// ORDERS MANAGEMENT
async function loadAdminOrders() {
  const container = document.getElementById('adminOrdersTable');
  if (!container) return;

  try {
    const res = await fetch('/api/admin/orders');
    const data = await res.json();

    if (data.success) {
      window.adminOrdersCache = data.orders;
      filterAdminOrdersTable();
    }
  } catch (err) {
    console.error('Error loading admin orders:', err);
  }
}

function filterAdminOrdersTable() {
  const query = (document.getElementById('adminOrderSearchInput')?.value || '').toLowerCase().trim();

  let filtered = window.adminOrdersCache || [];
  if (query) {
    filtered = filtered.filter(o =>
      (o.id && o.id.toString().includes(query)) ||
      (o.customer_name && o.customer_name.toLowerCase().includes(query)) ||
      (o.customer_phone && o.customer_phone.includes(query)) ||
      (o.store_name && o.store_name.toLowerCase().includes(query))
    );
  }

  renderAdminOrdersRows(filtered);
}

function renderAdminOrdersRows(orders) {
  const container = document.getElementById('adminOrdersTable');
  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-slate-400">Aucune commande trouvée.</td></tr>`;
    return;
  }

  container.innerHTML = orders.map(o => `
    <tr class="border-b border-slate-100 hover:bg-slate-50 text-xs">
      <td class="py-3 px-4 font-bold text-slate-800">#${o.id} • ${o.store_name}</td>
      <td class="py-3 px-4 font-semibold text-slate-700">${o.customer_name} (${o.customer_phone})</td>
      <td class="py-3 px-4 text-slate-600">${o.delivery_address}, ${o.neighborhood}</td>
      <td class="py-3 px-4 font-extrabold text-emerald-600">${parseFloat(o.total_price).toLocaleString()} MAD</td>
      <td class="py-3 px-4"><span class="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">${o.status}</span></td>
      <td class="py-3 px-4 text-slate-400">${new Date(o.created_at).toLocaleString('fr-FR')}</td>
    </tr>
  `).join('');
}

// Load Users with Role Switcher & Delete Powers
async function loadAdminUsers() {
  const container = document.getElementById('adminUsersTable');
  if (!container) return;

  try {
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    if (data.success) {
      window.adminUsersCache = data.users;
      filterAdminUsersTable();
    }
  } catch (err) {
    console.error('Error loading users:', err);
  }
}

function filterAdminUsersTable() {
  const query = (document.getElementById('adminUserSearchInput')?.value || '').toLowerCase().trim();

  let filtered = window.adminUsersCache || [];
  if (query) {
    filtered = filtered.filter(u =>
      (u.name && u.name.toLowerCase().includes(query)) ||
      (u.phone && u.phone.includes(query)) ||
      (u.neighborhood && u.neighborhood.toLowerCase().includes(query)) ||
      (u.role && u.role.toLowerCase().includes(query))
    );
  }

  renderAdminUsersRows(filtered);
}

function renderAdminUsersRows(users) {
  const container = document.getElementById('adminUsersTable');
  if (!container) return;

  if (users.length === 0) {
    container.innerHTML = `<tr><td colspan="7" class="text-center py-6 text-slate-400">Aucun utilisateur trouvé.</td></tr>`;
    return;
  }

  container.innerHTML = users.map(u => `
    <tr class="border-b border-slate-100 hover:bg-slate-50">
      <td class="py-3 px-4 font-bold text-slate-800 text-sm">${u.name}</td>
      <td class="py-3 px-4 text-xs text-slate-600">${u.phone}</td>
      <td class="py-3 px-4 text-xs text-slate-600">${u.neighborhood}</td>
      <td class="py-3 px-4 text-xs">
        <select onchange="updateUserRole(${u.id}, this.value)" class="bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none">
          <option value="user" ${u.role === 'user' ? 'selected' : ''}>👤 User</option>
          <option value="store_owner" ${u.role === 'store_owner' ? 'selected' : ''}>🏪 Store Owner</option>
          <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>👑 Admin</option>
        </select>
      </td>
      <td class="py-3 px-4 text-xs font-semibold text-slate-700">${u.listing_count} annonces</td>
      <td class="py-3 px-4 text-xs">
        <span class="${u.status === 'active' ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}">${u.status}</span>
      </td>
      <td class="py-3 px-4 text-right space-x-1">
        ${u.id !== 1 ? `
          ${u.status === 'active' ? `
            <button onclick="updateUserStatus(${u.id}, 'banned')" class="bg-amber-500 hover:bg-amber-600 text-white text-xs px-2 py-1 rounded font-medium">Bannir</button>
          ` : `
            <button onclick="updateUserStatus(${u.id}, 'active')" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2 py-1 rounded font-medium">Débannir</button>
          `}
          <button onclick="deleteUserAdmin(${u.id}, '${u.name.replace(/'/g, "\\'")}')" class="bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded font-medium">
            <i class="fa-solid fa-trash me-0.5"></i> Supprimer
          </button>
        ` : '<span class="text-xs text-slate-400">Super Admin</span>'}
      </td>
    </tr>
  `).join('');
}

async function updateUserRole(id, role) {
  try {
    const res = await fetch(`/api/admin/users/${id}/role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    const data = await res.json();
    if (data.success) {
      showAlert(data.message, 'success');
      loadAdminUsers();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la modification du rôle.', 'error');
  }
}

async function updateUserStatus(id, status) {
  try {
    const res = await fetch(`/api/admin/users/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      showAlert(data.message, 'success');
      loadAdminUsers();
    }
  } catch (err) {
    showAlert('Erreur lors de la mise à jour de l\'utilisateur.', 'error');
  }
}

async function deleteUserAdmin(id, name) {
  if (!confirm(`Voulez-vous vraiment supprimer définitivement l'utilisateur "${name}" et toutes ses annonces/données ?`)) return;

  try {
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showAlert(data.message, 'success');
      loadAdminUsers();
      loadAdminStats();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert('Erreur lors de la suppression de l\'utilisateur.', 'error');
  }
}

// Load Reports
async function loadAdminReports() {
  const container = document.getElementById('adminReportsTable');
  if (!container) return;

  try {
    const res = await fetch('/api/admin/reports');
    const data = await res.json();
    if (data.success) {
      if (data.reports.length === 0) {
        container.innerHTML = `<tr><td colspan="5" class="text-center py-6 text-slate-400">Aucun signalement.</td></tr>`;
        return;
      }

      container.innerHTML = data.reports.map(rep => `
        <tr class="border-b border-slate-100 hover:bg-slate-50 text-xs">
          <td class="py-3 px-4 font-semibold text-slate-800">${rep.reporter_name} (${rep.reporter_phone})</td>
          <td class="py-3 px-4">
            ${rep.listing_id ? `<a href="/ad-details.html?id=${rep.listing_id}" target="_blank" class="text-emerald-600 font-bold hover:underline">${rep.listing_title || 'Voir Annonce #' + rep.listing_id}</a>` : 'Utilisateur'}
          </td>
          <td class="py-3 px-4 text-slate-700 font-medium">${rep.reason}</td>
          <td class="py-3 px-4">
            <span class="${rep.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'} px-2 py-0.5 rounded font-bold">${rep.status}</span>
          </td>
          <td class="py-3 px-4 text-right space-x-1">
            <button onclick="updateReportStatus(${rep.id}, 'resolved')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded">Résolu</button>
            <button onclick="updateReportStatus(${rep.id}, 'dismissed')" class="bg-slate-500 hover:bg-slate-600 text-white px-2 py-1 rounded">Classer</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error('Error loading reports:', err);
  }
}

async function updateReportStatus(id, status) {
  try {
    const res = await fetch(`/api/admin/reports/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      showAlert(data.message, 'success');
      loadAdminReports();
    }
  } catch (err) {
    showAlert('Erreur lors de la mise à jour du signalement.', 'error');
  }
}

// Switch Admin Tabs
function showAdminTab(tabName) {
  ['listings', 'stores', 'orders', 'users', 'reports'].forEach(tab => {
    const content = document.getElementById(`tabContent-${tab}`);
    const btn = document.getElementById(`tabBtn-${tab}`);
    if (content) content.classList.add('hidden');
    if (btn) {
      btn.classList.remove('border-emerald-600', 'text-emerald-600', 'font-bold');
      btn.classList.add('text-slate-500');
    }
  });

  const activeContent = document.getElementById(`tabContent-${tabName}`);
  const activeBtn = document.getElementById(`tabBtn-${tabName}`);
  if (activeContent) activeContent.classList.remove('hidden');
  if (activeBtn) activeBtn.classList.add('border-emerald-600', 'text-emerald-600', 'font-bold');
}
