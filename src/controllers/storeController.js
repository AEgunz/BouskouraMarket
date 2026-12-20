const db = require('../config/db');

function computeStoreOpenStatus(store) {
  const manualIsOpen = store.is_open !== undefined && store.is_open !== null ? parseInt(store.is_open) : 1;

  if (manualIsOpen === 0) {
    return {
      computed_is_open: 0,
      status_text_fr: 'Fermé (Manuellement)',
      status_text_ar: 'مغلق حالياً'
    };
  }

  return {
    computed_is_open: 1,
    status_text_fr: `Ouvert (${store.opening_time || '09:00'} - ${store.closing_time || '23:00'})`,
    status_text_ar: `مفتوح (${store.opening_time || '09:00'} - ${store.closing_time || '23:00'})`
  };
}

// Get approved stores with computed operating hours & category ID mapping
exports.getStores = async (req, res) => {
  try {
    const { type, category_type, category, neighborhood, q } = req.query;
    let targetType = category_type || type;

    if (category) {
      const catId = parseInt(category);
      if (catId === 8) targetType = 'food';
      else if (catId === 9) targetType = 'grocery';
      else if (catId === 10) targetType = 'pharmacy';
      else if (catId === 11) targetType = 'books';
      else if (catId === 12) targetType = 'custom-print';
      else if (catId === 13) targetType = 'retail';
    }

    let sql = `
      SELECT s.*, u.name as owner_name, u.phone as owner_phone,
             (SELECT COUNT(*) FROM listings WHERE store_id = s.id AND status = 'approved') as product_count
      FROM stores s
      JOIN users u ON s.owner_id = u.id
      WHERE s.status = 'approved' AND u.status = 'active'
    `;
    const params = [];

    if (targetType && targetType !== 'all') {
      sql += ` AND (s.category_type = ? OR s.type = ?)`;
      params.push(targetType, targetType);
    }

    if (neighborhood) {
      sql += ` AND s.neighborhood = ?`;
      params.push(neighborhood);
    }

    if (q && q.trim()) {
      sql += ` AND (s.name LIKE ? OR s.description LIKE ?)`;
      params.push(`%${q.trim()}%`, `%${q.trim()}%`);
    }

    sql += ` ORDER BY s.is_verified DESC, s.is_open DESC, s.created_at DESC`;

    const [rawStores] = await db.query(sql, params);

    const stores = rawStores.map(store => {
      const scheduleInfo = computeStoreOpenStatus(store);
      return {
        ...store,
        ...scheduleInfo
      };
    });

    res.json({ success: true, stores });
  } catch (error) {
    console.error('Erreur getStores:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get user's own store (or specific store for Admin)
exports.getMyStore = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const userRole = req.user.role;
    const { store_id } = req.query;

    if (store_id && userRole === 'admin') {
      const [stores] = await db.query('SELECT * FROM stores WHERE id = ?', [store_id]);
      if (stores.length > 0) {
        const store = stores[0];
        const scheduleInfo = computeStoreOpenStatus(store);
        return res.json({ success: true, store: { ...store, ...scheduleInfo } });
      }
    }

    const [stores] = await db.query('SELECT * FROM stores WHERE owner_id = ? ORDER BY id DESC', [ownerId]);

    if (stores.length === 0) {
      return res.json({ success: true, store: null });
    }

    const store = stores[0];
    const scheduleInfo = computeStoreOpenStatus(store);

    res.json({ success: true, store: { ...store, ...scheduleInfo } });
  } catch (error) {
    console.error('Erreur getMyStore:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get store by ID with items & computed hours
exports.getStoreById = async (req, res) => {
  try {
    const { id } = req.params;

    const [stores] = await db.query(`
      SELECT s.*, u.name as owner_name, u.phone as owner_phone
      FROM stores s
      JOIN users u ON s.owner_id = u.id
      WHERE s.id = ?
    `, [id]);

    if (stores.length === 0) {
      return res.status(404).json({ success: false, message: 'Boutique non trouvée.' });
    }

    const store = stores[0];
    const scheduleInfo = computeStoreOpenStatus(store);

    const [items] = await db.query(`
      SELECT l.*, c.name_fr as category_name_fr, c.name_ar as category_name_ar
      FROM listings l
      JOIN categories c ON l.category_id = c.id
      WHERE l.store_id = ? AND l.status = 'approved'
      ORDER BY l.created_at DESC
    `, [id]);

    const formattedItems = items.map(item => ({
      ...item,
      images: typeof item.images === 'string' ? JSON.parse(item.images) : item.images,
      options: typeof item.options === 'string' ? JSON.parse(item.options) : item.options
    }));

    res.json({
      success: true,
      store: { ...store, ...scheduleInfo },
      products: formattedItems
    });
  } catch (error) {
    console.error('Erreur getStoreById:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Apply to open a store
exports.createStore = async (req, res) => {
  try {
    const { name, type, category_type, neighborhood, description, phone, delivery_fee, opening_time, closing_time, opening_days } = req.body;
    const storeCat = category_type || type || 'food';
    const ownerId = req.user.id;

    const logo = req.processedLogo || (req.processedImages && req.processedImages.length > 0 ? req.processedImages[0] : 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200');
    const banner = req.processedCover || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200';

    if (!name || !neighborhood || !phone) {
      return res.status(400).json({ success: false, message: 'Tous les champs obligatoires doivent être remplis.' });
    }

    const [result] = await db.query(
      `INSERT INTO stores (owner_id, name, type, category_type, neighborhood, logo, banner, description, phone, delivery_fee, opening_time, closing_time, opening_days, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved')`,
      [ownerId, name.trim(), storeCat, storeCat, neighborhood.trim(), logo, banner, description ? description.trim() : null, phone.trim(), parseFloat(delivery_fee || 10.00), opening_time || '09:00', closing_time || '23:00', opening_days || '7j/7']
    );

    await db.query('UPDATE users SET role = "store_owner" WHERE id = ?', [ownerId]);

    res.status(201).json({
      success: true,
      message: 'Votre boutique a été créée avec succès !',
      storeId: result.insertId
    });
  } catch (error) {
    console.error('Erreur createStore:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la création de la boutique: ' + error.message });
  }
};

// Update Store Settings, Operating Hours & Category Type
exports.updateStoreSettings = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { name, description, phone, delivery_fee, neighborhood, opening_time, closing_time, opening_days, category_type, type } = req.body;

    const [stores] = await db.query('SELECT * FROM stores WHERE id = ?', [id]);
    if (stores.length === 0) {
      return res.status(404).json({ success: false, message: 'Boutique introuvable.' });
    }

    const store = stores[0];
    if (store.owner_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé.' });
    }

    const logo = req.processedLogo || store.logo;
    const banner = req.processedCover || store.banner;
    const catVal = category_type || type || store.category_type || store.type || 'food';

    await db.query(
      `UPDATE stores SET name = ?, description = ?, phone = ?, delivery_fee = ?, neighborhood = ?, opening_time = ?, closing_time = ?, opening_days = ?, category_type = ?, type = ?, logo = ?, banner = ? WHERE id = ?`,
      [
        name ? name.trim() : store.name,
        description ? description.trim() : store.description,
        phone ? phone.trim() : store.phone,
        delivery_fee ? parseFloat(delivery_fee) : store.delivery_fee,
        neighborhood ? neighborhood.trim() : store.neighborhood,
        opening_time || store.opening_time || '09:00',
        closing_time || store.closing_time || '23:00',
        opening_days || store.opening_days || '7j/7',
        catVal,
        catVal,
        logo,
        banner,
        id
      ]
    );

    res.json({
      success: true,
      message: 'Horaires, catégorie et paramètres de la boutique mis à jour !',
      logo,
      banner
    });
  } catch (error) {
    console.error('Erreur updateStoreSettings:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour.' });
  }
};

// Toggle Store Open/Closed status
exports.toggleStoreOpenStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [stores] = await db.query('SELECT * FROM stores WHERE id = ?', [id]);
    if (stores.length === 0) {
      return res.status(404).json({ success: false, message: 'Boutique introuvable.' });
    }

    const store = stores[0];
    if (store.owner_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé.' });
    }

    const newOpenState = store.is_open ? 0 : 1;
    await db.query('UPDATE stores SET is_open = ? WHERE id = ?', [newOpenState, id]);

    res.json({
      success: true,
      is_open: newOpenState,
      message: newOpenState ? 'Boutique marquée comme OUVERTE' : 'Boutique marquée comme FERMÉE'
    });
  } catch (error) {
    console.error('Erreur toggleStoreOpenStatus:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Add product to store (Supports Strikethrough original_price Promo)
exports.addStoreProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, original_price, category_id, options, option_names, option_prices } = req.body;
    const userId = req.user.id;

    const [stores] = await db.query('SELECT * FROM stores WHERE id = ?', [id]);
    if (stores.length === 0) {
      return res.status(404).json({ success: false, message: 'Boutique introuvable.' });
    }

    const store = stores[0];
    if (store.owner_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé.' });
    }

    const images = req.processedImages && req.processedImages.length > 0
      ? req.processedImages
      : ['https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'];

    let optionsFormatted = null;
    const optionImages = req.processedOptionImages || [];

    if (option_names) {
      const namesArr = Array.isArray(option_names) ? option_names : [option_names];
      const pricesArr = Array.isArray(option_prices) ? option_prices : [option_prices];

      const structuredOptions = namesArr.map((name, idx) => {
        if (!name || !name.trim()) return null;
        return {
          name: name.trim(),
          price: parseFloat(pricesArr[idx] || 0),
          image: optionImages[idx] || null
        };
      }).filter(Boolean);

      if (structuredOptions.length > 0) {
        optionsFormatted = JSON.stringify(structuredOptions);
      }
    }

    const storeCatType = store.category_type || store.type || 'food';
    const defaultCatId = storeCatType === 'food' ? 8 : storeCatType === 'grocery' ? 9 : storeCatType === 'pharmacy' ? 10 : storeCatType === 'books' ? 11 : storeCatType === 'custom-print' ? 12 : 13;
    const origPriceVal = original_price && parseFloat(original_price) > parseFloat(price) ? parseFloat(original_price) : null;

    const [result] = await db.query(
      `INSERT INTO listings (user_id, store_id, listing_type, title, description, price, original_price, condition_type, category_id, neighborhood, images, options, status)
       VALUES (?, ?, 'store_product', ?, ?, ?, ?, 'Neuf', ?, ?, ?, ?, 'approved')`,
      [userId, id, title.trim(), description.trim(), parseFloat(price), origPriceVal, parseInt(category_id || defaultCatId), store.neighborhood, JSON.stringify(images), optionsFormatted]
    );

    res.status(201).json({
      success: true,
      message: 'Produit et suppléments ajoutés à la boutique !',
      productId: result.insertId
    });
  } catch (error) {
    console.error('Erreur addStoreProduct:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'ajout du produit.' });
  }
};

// Place Local Delivery Order for Store (Supports both logged-in users AND Guest Visitors)
exports.placeStoreOrder = async (req, res) => {
  try {
    const store_id = req.body.store_id || req.params.id;
    const { customer_name, customer_phone, delivery_address, neighborhood, notes, items, subtotal, delivery_fee, total_price } = req.body;
    const buyerId = req.user ? req.user.id : null;

    if (!store_id || !customer_name || !customer_phone || !delivery_address || !neighborhood) {
      return res.status(400).json({ success: false, message: 'Informations de livraison incomplètes. Veuillez remplir tous les champs.' });
    }

    let itemsArr = items;
    if (typeof items === 'string') {
      try { itemsArr = JSON.parse(items); } catch(e){ itemsArr = []; }
    }

    if (!itemsArr || itemsArr.length === 0) {
      return res.status(400).json({ success: false, message: 'Votre panier est vide.' });
    }

    const [stores] = await db.query('SELECT * FROM stores WHERE id = ?', [store_id]);
    if (stores.length === 0) {
      return res.status(404).json({ success: false, message: 'Boutique introuvable.' });
    }

    const store = stores[0];
    const scheduleInfo = computeStoreOpenStatus(store);

    if (scheduleInfo.computed_is_open === 0) {
      return res.status(400).json({
        success: false,
        message: `Désolé, ${store.name} est actuellement FERMÉ et n'accepte pas de commande de livraison pour le moment.`
      });
    }

    let attachmentUrl = null;
    if (req.processedAttachment) {
      attachmentUrl = req.processedAttachment;
    } else if (req.processedImages && req.processedImages.length > 0) {
      attachmentUrl = req.processedImages[0];
    }

    const [result] = await db.query(
      `INSERT INTO orders (store_id, buyer_id, customer_name, customer_phone, delivery_address, neighborhood, attachment_url, notes, items, subtotal, delivery_fee, total_price, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [store_id, buyerId, customer_name.trim(), customer_phone.trim(), delivery_address.trim(), neighborhood.trim(), attachmentUrl, notes ? notes.trim() : null, JSON.stringify(itemsArr), parseFloat(subtotal || 0), parseFloat(delivery_fee || 10), parseFloat(total_price || 0)]
    );

    const orderId = result.insertId;

    res.status(201).json({
      success: true,
      message: 'Commande envoyée avec succès ! Le commerçant va traiter votre livraison.',
      orderId
    });
  } catch (error) {
    console.error('Erreur placeStoreOrder:', error);
    res.status(500).json({ success: false, message: 'Erreur lors du passage de la commande: ' + error.message });
  }
};

// Get orders for store owner
exports.getStoreOrders = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [stores] = await db.query('SELECT * FROM stores WHERE id = ?', [id]);
    if (stores.length === 0) {
      return res.status(404).json({ success: false, message: 'Boutique introuvable.' });
    }

    if (stores[0].owner_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé.' });
    }

    const [orders] = await db.query('SELECT * FROM orders WHERE store_id = ? ORDER BY created_at DESC', [id]);

    const formattedOrders = orders.map(ord => ({
      ...ord,
      items: typeof ord.items === 'string' ? JSON.parse(ord.items) : ord.items
    }));

    res.json({ success: true, orders: formattedOrders });
  } catch (error) {
    console.error('Erreur getStoreOrders:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};
