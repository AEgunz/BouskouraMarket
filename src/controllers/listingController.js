const db = require('../config/db');
const { isUserOnline } = require('../socket/chatSocket');

function computeStoreOpenStatus(store) {
  if (parseInt(store.is_open) === 0) {
    return { computed_is_open: 0, status_text_fr: 'Fermé', status_text_ar: 'مغلق' };
  }
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [openH, openM] = (store.opening_time || '09:00').split(':').map(Number);
  const [closeH, closeM] = (store.closing_time || '23:00').split(':').map(Number);

  const openMinutes = openH * 60 + (openM || 0);
  const closeMinutes = closeH * 60 + (closeM || 0);

  let isOpenNow = false;
  if (closeMinutes > openMinutes) {
    isOpenNow = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
  } else {
    isOpenNow = currentMinutes >= openMinutes || currentMinutes <= closeMinutes;
  }

  return {
    computed_is_open: isOpenNow ? 1 : 0,
    status_text_fr: isOpenNow ? `Ouvert (${store.opening_time || '09:00'} - ${store.closing_time || '23:00'})` : `Fermé (Ouvre à ${store.opening_time || '09:00'})`,
    status_text_ar: isOpenNow ? `مفتوح (${store.opening_time || '09:00'} - ${store.closing_time || '23:00'})` : `مغلق (يفتح على ${store.opening_time || '09:00'})`
  };
}

// Safe meeting point suggestions per neighborhood in Bouskoura
const MEETING_POINTS = {
  'Ville Verte': [
    { name: 'Marjane Market Ville Verte', desc: 'Parking public éclairé et sécurisé' },
    { name: 'Mosquée King Abdul Aziz', desc: 'Esplanade de la grande mosquée' },
    { name: 'Green Town Commercial Center', desc: 'Devant les cafés et commerces' }
  ],
  'Bouskoura Centre': [
    { name: 'Gare ONCF Bouskoura', desc: 'Devant l\'entrée principale de la gare' },
    { name: 'Pharmacie du Centre', desc: 'Avenue principale de Bouskoura Centre' },
    { name: 'Poste Maroc Bouskoura', desc: 'Lieu public très fréquenté' }
  ],
  'Victoria': [
    { name: 'Victoria Center', desc: 'Entrée principale de la zone commerciale Victoria' },
    { name: 'Rond-point Victoria Boulevard', desc: 'Près des commerces et stations' }
  ],
  'Ennassr': [
    { name: 'Rond-point Avenue Ennassr', desc: 'Intersection principale facile à localiser' },
    { name: 'Mosquée Ennassr', desc: 'Lieu de rassemblement sécurisé' }
  ],
  'Oulad Saleh': [
    { name: 'Caïdat Oulad Saleh', desc: 'Centre administratif Oulad Saleh' },
    { name: 'Grand Carrefour Oulad Saleh', desc: 'Station-service principale' }
  ],
  'Bouskoura Forêt': [
    { name: 'Entrée Principale Forêt de Bouskoura', desc: 'Parking de l\'entrée du parc' },
    { name: 'Kiosque Parc Bouskoura', desc: 'Zone d\'accueil principale' }
  ]
};

const DEFAULT_MEETING_POINTS = [
  { name: 'Gare ONCF Bouskoura', desc: 'Lieu public sécurisé et facile d\'accès' },
  { name: 'Marjane Market Ville Verte', desc: 'Parking public éclairé et surveillé' }
];

// Get all approved categories
exports.getCategories = async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories ORDER BY name_fr ASC');
    res.json({ success: true, categories });
  } catch (error) {
    console.error('Erreur getCategories:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Create Listing
exports.createListing = async (req, res) => {
  try {
    const { title, description, price, original_price, condition_type, category_id, neighborhood } = req.body;
    const userId = req.user.id;
    const images = req.processedImages || [];

    if (!title || !description || !price || !condition_type || !category_id || !neighborhood) {
      return res.status(400).json({ success: false, message: 'Tous les champs obligatoires doivent être remplis.' });
    }

    if (images.length === 0) {
      return res.status(400).json({ success: false, message: 'Veuillez ajouter au moins une photo pour votre annonce.' });
    }

    const origPriceVal = original_price && parseFloat(original_price) > parseFloat(price) ? parseFloat(original_price) : null;

    const [result] = await db.query(
      `INSERT INTO listings (user_id, listing_type, title, description, price, original_price, condition_type, category_id, neighborhood, images, status)
       VALUES (?, 'classified', ?, ?, ?, ?, ?, ?, ?, 'approved')`,
      [userId, title.trim(), description.trim(), parseFloat(price), origPriceVal, condition_type, parseInt(category_id), neighborhood.trim(), JSON.stringify(images)]
    );

    res.status(201).json({
      success: true,
      message: 'Annonce publiée avec succès !',
      listingId: result.insertId
    });
  } catch (error) {
    console.error('Erreur createListing:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la création de l\'annonce.' });
  }
};

// Search & Filter Listings with Store Open/Closed computed status & PROMO filter
exports.getListings = async (req, res) => {
  try {
    const { q, category, neighborhood, condition_type, listing_type, has_promo, sort, limit = 50, offset = 0 } = req.query;

    let sql = `
      SELECT l.*, c.name_fr as category_name_fr, c.name_ar as category_name_ar, c.icon as category_icon,
             u.name as seller_name, u.phone as seller_phone, u.neighborhood as seller_neighborhood,
             s.name as store_name, s.delivery_fee as store_delivery_fee, s.is_open as store_is_open,
             s.opening_time as store_opening_time, s.closing_time as store_closing_time, s.opening_days as store_opening_days
      FROM listings l
      JOIN categories c ON l.category_id = c.id
      JOIN users u ON l.user_id = u.id
      LEFT JOIN stores s ON l.store_id = s.id
      WHERE l.status = 'approved' AND u.status = 'active'
    `;

    const params = [];

    if (has_promo === 'true') {
      sql += ` AND l.original_price IS NOT NULL AND l.original_price > l.price`;
    } else if (listing_type) {
      sql += ` AND l.listing_type = ?`;
      params.push(listing_type);
    } else if (!category && !q) {
      sql += ` AND l.listing_type = 'classified'`;
    }

    if (q && q.trim()) {
      sql += ` AND (l.title LIKE ? OR l.description LIKE ?)`;
      params.push(`%${q.trim()}%`, `%${q.trim()}%`);
    }

    if (category) {
      sql += ` AND l.category_id = ?`;
      params.push(parseInt(category));
    }

    if (neighborhood) {
      sql += ` AND l.neighborhood = ?`;
      params.push(neighborhood);
    }

    if (condition_type) {
      sql += ` AND l.condition_type = ?`;
      params.push(condition_type);
    }

    if (sort === 'price_asc') {
      sql += ` ORDER BY l.price ASC`;
    } else if (sort === 'price_desc') {
      sql += ` ORDER BY l.price DESC`;
    } else {
      sql += ` ORDER BY l.created_at DESC`;
    }

    sql += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [listings] = await db.query(sql, params);

    const formattedListings = listings.map(item => {
      let isStoreOpen = 1;
      let storeStatusFr = 'Ouvert';
      let storeStatusAr = 'مفتوح';

      if (item.store_id) {
        const storeObj = {
          is_open: item.store_is_open,
          opening_time: item.store_opening_time,
          closing_time: item.store_closing_time,
          opening_days: item.store_opening_days
        };
        const schedule = computeStoreOpenStatus(storeObj);
        isStoreOpen = schedule.computed_is_open;
        storeStatusFr = schedule.status_text_fr;
        storeStatusAr = schedule.status_text_ar;
      }

      return {
        ...item,
        images: typeof item.images === 'string' ? JSON.parse(item.images) : item.images,
        options: typeof item.options === 'string' ? JSON.parse(item.options) : item.options,
        seller_is_online: isUserOnline(item.user_id),
        store_computed_is_open: isStoreOpen,
        store_status_text_fr: storeStatusFr,
        store_status_text_ar: storeStatusAr
      };
    });

    res.json({ success: true, listings: formattedListings });
  } catch (error) {
    console.error('Erreur getListings:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get single listing details
exports.getListingById = async (req, res) => {
  try {
    const { id } = req.params;

    const [listings] = await db.query(`
      SELECT l.*, c.name_fr as category_name_fr, c.name_ar as category_name_ar, c.icon as category_icon,
             u.id as seller_id, u.name as seller_name, u.phone as seller_phone, u.neighborhood as seller_neighborhood, u.created_at as seller_since,
             s.is_open as store_is_open, s.opening_time as store_opening_time, s.closing_time as store_closing_time, s.opening_days as store_opening_days
      FROM listings l
      JOIN categories c ON l.category_id = c.id
      JOIN users u ON l.user_id = u.id
      LEFT JOIN stores s ON l.store_id = s.id
      WHERE l.id = ?
    `, [id]);

    if (listings.length === 0) {
      return res.status(404).json({ success: false, message: 'Annonce non trouvée.' });
    }

    const listing = listings[0];
    listing.images = typeof listing.images === 'string' ? JSON.parse(listing.images) : listing.images;
    listing.options = typeof listing.options === 'string' ? JSON.parse(listing.options) : listing.options;
    listing.seller_is_online = isUserOnline(listing.seller_id);

    if (listing.store_id) {
      const storeObj = {
        is_open: listing.store_is_open,
        opening_time: listing.store_opening_time,
        closing_time: listing.store_closing_time,
        opening_days: listing.store_opening_days
      };
      const schedule = computeStoreOpenStatus(storeObj);
      listing.store_computed_is_open = schedule.computed_is_open;
      listing.store_status_text_fr = schedule.status_text_fr;
      listing.store_status_text_ar = schedule.status_text_ar;
    }

    const meetingPoints = MEETING_POINTS[listing.neighborhood] || DEFAULT_MEETING_POINTS;

    res.json({
      success: true,
      listing,
      meetingPoints
    });
  } catch (error) {
    console.error('Erreur getListingById:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Update listing (Supports Promo strikethrough original_price)
exports.updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, original_price, condition_type, category_id, neighborhood, option_names, option_prices } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    const [listings] = await db.query('SELECT * FROM listings WHERE id = ?', [id]);
    if (listings.length === 0) {
      return res.status(404).json({ success: false, message: 'Annonce non trouvée.' });
    }

    const listing = listings[0];
    if (listing.user_id !== userId && userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé à modifier cette annonce.' });
    }

    let images = typeof listing.images === 'string' ? JSON.parse(listing.images) : listing.images;
    if (req.processedImages && req.processedImages.length > 0) {
      images = req.processedImages;
    }

    let optionsFormatted = typeof listing.options === 'string' ? JSON.parse(listing.options) : listing.options;
    const optionImages = req.processedOptionImages || [];

    if (option_names) {
      const namesArr = Array.isArray(option_names) ? option_names : [option_names];
      const pricesArr = Array.isArray(option_prices) ? option_prices : [option_prices];

      const structuredOptions = namesArr.map((name, idx) => {
        if (!name || !name.trim()) return null;
        return {
          name: name.trim(),
          price: parseFloat(pricesArr[idx] || 0),
          image: optionImages[idx] || (optionsFormatted && optionsFormatted[idx] ? optionsFormatted[idx].image : null)
        };
      }).filter(Boolean);

      optionsFormatted = structuredOptions.length > 0 ? JSON.stringify(structuredOptions) : null;
    }

    const finalOptionsStr = (typeof optionsFormatted === 'object' && optionsFormatted !== null)
      ? JSON.stringify(optionsFormatted)
      : optionsFormatted;

    const origPriceVal = original_price && parseFloat(original_price) > parseFloat(price) ? parseFloat(original_price) : null;

    await db.query(`
      UPDATE listings
      SET title = ?, description = ?, price = ?, original_price = ?, condition_type = ?, category_id = ?, neighborhood = ?, images = ?, options = ?
      WHERE id = ?
    `, [
      title ? title.trim() : listing.title,
      description ? description.trim() : listing.description,
      price ? parseFloat(price) : listing.price,
      origPriceVal,
      condition_type || listing.condition_type || 'Neuf',
      category_id ? parseInt(category_id) : listing.category_id,
      neighborhood ? neighborhood.trim() : listing.neighborhood,
      JSON.stringify(images),
      finalOptionsStr,
      id
    ]);

    res.json({ success: true, message: 'Produit mis à jour avec succès.' });
  } catch (error) {
    console.error('Erreur updateListing:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la modification.' });
  }
};

// Delete listing
exports.deleteListing = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const [listings] = await db.query('SELECT * FROM listings WHERE id = ?', [id]);
    if (listings.length === 0) {
      return res.status(404).json({ success: false, message: 'Annonce non trouvée.' });
    }

    const listing = listings[0];
    if (listing.user_id !== userId && userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé à supprimer cette annonce.' });
    }

    await db.query('DELETE FROM listings WHERE id = ?', [id]);
    res.json({ success: true, message: 'Annonce supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur deleteListing:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression.' });
  }
};

// Get user's own listings
exports.getMyListings = async (req, res) => {
  try {
    const userId = req.user.id;
    const [listings] = await db.query(`
      SELECT l.*, c.name_fr as category_name_fr
      FROM listings l
      JOIN categories c ON l.category_id = c.id
      WHERE l.user_id = ?
      ORDER BY l.created_at DESC
    `, [userId]);

    const formattedListings = listings.map(item => ({
      ...item,
      images: typeof item.images === 'string' ? JSON.parse(item.images) : item.images,
      options: typeof item.options === 'string' ? JSON.parse(item.options) : item.options
    }));

    res.json({ success: true, listings: formattedListings });
  } catch (error) {
    console.error('Erreur getMyListings:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Report a listing or user
exports.reportListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, reported_user_id } = req.body;
    const reporterId = req.user.id;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Veuillez indiquer le motif du signalement.' });
    }

    await db.query(
      'INSERT INTO reports (reporter_id, listing_id, reported_user_id, reason) VALUES (?, ?, ?, ?)',
      [reporterId, id && parseInt(id) > 0 ? parseInt(id) : null, reported_user_id ? parseInt(reported_user_id) : null, reason.trim()]
    );

    res.json({ success: true, message: 'Signalement transmis aux modérateurs. Merci !' });
  } catch (error) {
    console.error('Erreur reportListing:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur lors du signalement.' });
  }
};
