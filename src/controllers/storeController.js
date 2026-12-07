const db = require('../config/db');

// Get approved stores
exports.getStores = async (req, res) => {
  try {
    const { type, category_type, neighborhood, q } = req.query;
    const targetType = category_type || type;

    let sql = `
      SELECT s.*, u.name as owner_name, u.phone as owner_phone,
             (SELECT COUNT(*) FROM listings WHERE store_id = s.id AND status = 'approved') as product_count
      FROM stores s
      JOIN users u ON s.owner_id = u.id
      WHERE s.status = 'approved' AND u.status = 'active'
    `;
    const params = [];

    if (targetType) {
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

    const [stores] = await db.query(sql, params);
    res.json({ success: true, stores });
  } catch (error) {
    console.error('Erreur getStores:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get user's own store
exports.getMyStore = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const [stores] = await db.query('SELECT * FROM stores WHERE owner_id = ? ORDER BY id DESC', [ownerId]);

    if (stores.length === 0) {
      return res.json({ success: true, store: null });
    }

    res.json({ success: true, store: stores[0] });
  } catch (error) {
    console.error('Erreur getMyStore:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get store by ID with items & extras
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
      store,
      products: formattedItems
    });
  } catch (error) {
    console.error('Erreur getStoreById:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Apply to open a store (supports logo & cover_image uploads)
exports.createStore = async (req, res) => {
  try {
    const { name, type, category_type, neighborhood, description, phone, delivery_fee } = req.body;
    const storeCat = category_type || type || 'food';
    const ownerId = req.user.id;

    const logo = req.processedLogo || (req.processedImages && req.processedImages.length > 0 ? req.processedImages[0] : 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200');
    const banner = req.processedCover || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200';

    if (!name || !neighborhood || !phone) {
      return res.status(400).json({ success: false, message: 'Tous les champs obligatoires doivent être remplis.' });
    }

    const [result] = await db.query(
      `INSERT INTO stores (owner_id, name, type, category_type, neighborhood, logo, banner, description, phone, delivery_fee, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved')`,
      [ownerId, name.trim(), storeCat, storeCat, neighborhood.trim(), logo, banner, description ? description.trim() : null, phone.trim(), parseFloat(delivery_fee || 10.00)]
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

// Update Store Settings & Cover Photo
exports.updateStoreSettings = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { name, description, phone, delivery_fee, neighborhood } = req.body;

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

    await db.query(
      `UPDATE stores SET name = ?, description = ?, phone = ?, delivery_fee = ?, neighborhood = ?, logo = ?, banner = ? WHERE id = ?`,
      [
        name ? name.trim() : store.name,
        description ? description.trim() : store.description,
        phone ? phone.trim() : store.phone,
        delivery_fee ? parseFloat(delivery_fee) : store.delivery_fee,
        neighborhood ? neighborhood.trim() : store.neighborhood,
        logo,
        banner,
        id
      ]
    );

    res.json({
      success: true,
      message: 'Photos et informations de la boutique mises à jour avec succès !',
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

// Add product to store with Dynamic Multi-Row Extras
exports.addStoreProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, category_id, options, option_names, option_prices } = req.body;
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
    } else if (options && typeof options === 'string' && options.trim()) {
      const rawOptions = options.split(',');
      optionsFormatted = JSON.stringify(rawOptions.map(optStr => {
        const str = optStr.trim();
        const priceMatch = str.match(/\(?\+?(\d+(\.\d+)?)\s*MAD\)?/i);
        const extraPrice = priceMatch ? parseFloat(priceMatch[1]) : 0;
        const cleanName = str.replace(/\(?\+?\d+(\.\d+)?\s*MAD\)?/gi, '').trim() || str;
        return { name: cleanName, price: extraPrice, image: null };
      }));
    }

    const storeCatType = store.category_type || store.type || 'food';
    const defaultCatId = storeCatType === 'food' ? 8 : storeCatType === 'grocery' ? 9 : storeCatType === 'pharmacy' ? 10 : storeCatType === 'books' ? 11 : storeCatType === 'custom-print' ? 12 : 13;

    const [result] = await db.query(
      `INSERT INTO listings (user_id, store_id, listing_type, title, description, price, condition_type, category_id, neighborhood, images, options, status)
       VALUES (?, ?, 'store_product', ?, ?, ?, 'Neuf', ?, ?, ?, ?, 'approved')`,
      [userId, id, title.trim(), description.trim(), parseFloat(price), parseInt(category_id || defaultCatId), store.neighborhood, JSON.stringify(images), optionsFormatted]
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

// Place Local Delivery Order for Store
exports.placeStoreOrder = async (req, res) => {
  try {
    const { store_id, customer_name, customer_phone, delivery_address, neighborhood, notes, items, subtotal, delivery_fee, total_price, attachment_url } = req.body;
    const buyerId = req.user ? req.user.id : null;

    if (!store_id || !customer_name || !customer_phone || !delivery_address || !neighborhood || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Informations de livraison incomplètes.' });
    }

    const [result] = await db.query(
      `INSERT INTO orders (store_id, buyer_id, customer_name, customer_phone, delivery_address, neighborhood, attachment_url, notes, items, subtotal, delivery_fee, total_price, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [store_id, buyerId, customer_name.trim(), customer_phone.trim(), delivery_address.trim(), neighborhood.trim(), attachment_url || null, notes ? notes.trim() : null, JSON.stringify(items), parseFloat(subtotal), parseFloat(delivery_fee), parseFloat(total_price)]
    );

    const orderId = result.insertId;

    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    const fullOrder = orders[0];
    if (fullOrder) {
      fullOrder.items = typeof fullOrder.items === 'string' ? JSON.parse(fullOrder.items) : fullOrder.items;
    }

    res.status(201).json({
      success: true,
      message: 'Commande envoyée avec succès ! Le commerçant va traiter votre livraison.',
      order: fullOrder
    });
  } catch (error) {
    console.error('Erreur placeStoreOrder:', error);
    res.status(500).json({ success: false, message: 'Erreur lors du passage de la commande.' });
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
