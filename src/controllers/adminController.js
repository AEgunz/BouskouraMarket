const db = require('../config/db');

// Get overview stats
exports.getStats = async (req, res) => {
  try {
    const [[usersCount]] = await db.query('SELECT COUNT(*) as total FROM users');
    const [[listingsCount]] = await db.query('SELECT COUNT(*) as total FROM listings');
    const [[pendingCount]] = await db.query('SELECT COUNT(*) as total FROM listings WHERE status = "pending"');
    const [[messagesCount]] = await db.query('SELECT COUNT(*) as total FROM messages');
    const [[storesCount]] = await db.query('SELECT COUNT(*) as total FROM stores');
    const [[ordersCount]] = await db.query('SELECT COUNT(*) as total FROM orders');

    res.json({
      success: true,
      stats: {
        totalUsers: usersCount.total,
        totalListings: listingsCount.total,
        pendingListings: pendingCount.total,
        totalMessages: messagesCount.total,
        totalStores: storesCount.total,
        totalOrders: ordersCount.total
      }
    });
  } catch (error) {
    console.error('Erreur getStats:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get listings for moderation
exports.getAdminListings = async (req, res) => {
  try {
    const { status } = req.query;

    let sql = `
      SELECT l.*, c.name_fr as category_name_fr, u.name as seller_name, u.phone as seller_phone
      FROM listings l
      JOIN categories c ON l.category_id = c.id
      JOIN users u ON l.user_id = u.id
    `;
    const params = [];

    if (status) {
      sql += ` WHERE l.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY l.created_at DESC`;

    const [listings] = await db.query(sql, params);

    const formattedListings = listings.map(item => ({
      ...item,
      images: typeof item.images === 'string' ? JSON.parse(item.images) : item.images
    }));

    res.json({ success: true, listings: formattedListings });
  } catch (error) {
    console.error('Erreur getAdminListings:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Update listing status (Approve / Reject)
exports.updateListingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'pending', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Statut invalide.' });
    }

    await db.query('UPDATE listings SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: `Statut de l'annonce mis à jour en '${status}'.` });
  } catch (error) {
    console.error('Erreur updateListingStatus:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Delete listing as admin
exports.deleteListingAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM listings WHERE id = ?', [id]);
    res.json({ success: true, message: 'Annonce supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur deleteListingAdmin:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression.' });
  }
};

// Get all stores for Admin
exports.getAdminStores = async (req, res) => {
  try {
    const [stores] = await db.query(`
      SELECT s.*, u.name as owner_name, u.phone as owner_phone,
             (SELECT COUNT(*) FROM listings WHERE store_id = s.id) as product_count,
             (SELECT COUNT(*) FROM orders WHERE store_id = s.id) as order_count
      FROM stores s
      JOIN users u ON s.owner_id = u.id
      ORDER BY s.created_at DESC
    `);

    res.json({ success: true, stores });
  } catch (error) {
    console.error('Erreur getAdminStores:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Update store status (Approve / Reject)
exports.updateStoreStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'pending', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Statut invalide.' });
    }

    await db.query('UPDATE stores SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: `Statut de la boutique mis à jour en '${status}'.` });
  } catch (error) {
    console.error('Erreur updateStoreStatus:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Toggle store verified badge
exports.toggleStoreVerification = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_verified } = req.body;

    await db.query('UPDATE stores SET is_verified = ? WHERE id = ?', [is_verified ? 1 : 0, id]);
    res.json({ success: true, message: 'Badge de vérification boutique mis à jour.' });
  } catch (error) {
    console.error('Erreur toggleStoreVerification:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Delete store as admin
exports.deleteStoreAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM stores WHERE id = ?', [id]);
    res.json({ success: true, message: 'Boutique supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur deleteStoreAdmin:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression de la boutique.' });
  }
};

// Get all orders across Bouskoura
exports.getAdminOrders = async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT o.*, s.name as store_name, s.type as store_type
      FROM orders o
      JOIN stores s ON o.store_id = s.id
      ORDER BY o.created_at DESC
    `);

    const formattedOrders = orders.map(ord => ({
      ...ord,
      items: typeof ord.items === 'string' ? JSON.parse(ord.items) : ord.items
    }));

    res.json({ success: true, orders: formattedOrders });
  } catch (error) {
    console.error('Erreur getAdminOrders:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get all users
exports.getUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT u.id, u.name, u.phone, u.neighborhood, u.role, u.status, u.created_at,
             COUNT(l.id) as listing_count
      FROM users u
      LEFT JOIN listings l ON u.id = l.user_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);

    res.json({ success: true, users });
  } catch (error) {
    console.error('Erreur getUsers:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Update user status (Ban / Unban)
exports.updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'banned'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Statut utilisateur invalide.' });
    }

    if (parseInt(id) === 1 && status === 'banned') {
      return res.status(400).json({ success: false, message: 'Impossible de bannir le compte administrateur principal.' });
    }

    await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: `Statut utilisateur mis à jour: ${status}` });
  } catch (error) {
    console.error('Erreur updateUserStatus:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Update user role (user, store_owner, admin)
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'store_owner', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Rôle invalide.' });
    }

    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.json({ success: true, message: `Rôle de l'utilisateur mis à jour en '${role}'.` });
  } catch (error) {
    console.error('Erreur updateUserRole:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Delete user as admin
exports.deleteUserAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (parseInt(id) === 1) {
      return res.status(400).json({ success: false, message: 'Impossible de supprimer le compte administrateur principal.' });
    }

    await db.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true, message: 'Utilisateur et ses données supprimés avec succès.' });
  } catch (error) {
    console.error('Erreur deleteUserAdmin:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression de l\'utilisateur.' });
  }
};

// Get all reports
exports.getReports = async (req, res) => {
  try {
    const [reports] = await db.query(`
      SELECT r.*, reporter.name as reporter_name, reporter.phone as reporter_phone,
             l.title as listing_title, l.id as listing_id
      FROM reports r
      JOIN users reporter ON r.reporter_id = reporter.id
      LEFT JOIN listings l ON r.listing_id = l.id
      ORDER BY r.created_at DESC
    `);

    res.json({ success: true, reports });
  } catch (error) {
    console.error('Erreur getReports:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Update report status
exports.updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'resolved', 'dismissed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Statut de rapport invalide.' });
    }

    await db.query('UPDATE reports SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: 'Rapport mis à jour.' });
  } catch (error) {
    console.error('Erreur updateReportStatus:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};
