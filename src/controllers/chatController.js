const db = require('../config/db');

// Get all conversations for current user
exports.getUserConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const [chats] = await db.query(`
      SELECT c.id as chat_id, c.listing_id, c.buyer_id, c.seller_id, c.created_at,
             l.title as listing_title, l.price as listing_price, l.images as listing_images, l.status as listing_status,
             buyer.name as buyer_name, seller.name as seller_name,
             (SELECT message FROM messages WHERE chat_id = c.id ORDER BY id DESC LIMIT 1) as last_message,
             (SELECT sender_id FROM messages WHERE chat_id = c.id ORDER BY id DESC LIMIT 1) as last_sender_id,
             (SELECT is_read FROM messages WHERE chat_id = c.id ORDER BY id DESC LIMIT 1) as last_is_read,
             (SELECT created_at FROM messages WHERE chat_id = c.id ORDER BY id DESC LIMIT 1) as last_message_time
      FROM chats c
      JOIN listings l ON c.listing_id = l.id
      JOIN users buyer ON c.buyer_id = buyer.id
      JOIN users seller ON c.seller_id = seller.id
      WHERE c.buyer_id = ? OR c.seller_id = ?
      ORDER BY last_message_time DESC, c.created_at DESC
    `, [userId, userId]);

    const formattedChats = chats.map(chat => {
      let images = [];
      try {
        images = typeof chat.listing_images === 'string' ? JSON.parse(chat.listing_images) : chat.listing_images;
      } catch (e) {
        images = [];
      }
      return {
        ...chat,
        listing_images: images,
        other_party: chat.buyer_id === userId ? { id: chat.seller_id, name: chat.seller_name } : { id: chat.buyer_id, name: chat.buyer_name }
      };
    });

    res.json({ success: true, conversations: formattedChats });
  } catch (error) {
    console.error('Erreur getUserConversations:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get unread message count
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(`
      SELECT COUNT(*) as unread_count
      FROM messages m
      JOIN chats c ON m.chat_id = c.id
      WHERE (c.buyer_id = ? OR c.seller_id = ?)
        AND m.sender_id != ?
        AND (m.is_read = 0 OR m.is_read IS NULL)
    `, [userId, userId, userId]);

    res.json({
      success: true,
      unreadCount: rows[0] ? rows[0].unread_count : 0
    });
  } catch (error) {
    console.error('Erreur getUnreadCount:', error);
    res.json({ success: true, unreadCount: 0 });
  }
};

// Start or get existing chat conversation for listing
exports.startOrGetChat = async (req, res) => {
  try {
    const { listing_id } = req.body;
    const buyerId = req.user.id;

    if (!listing_id) {
      return res.status(400).json({ success: false, message: 'ID d\'annonce requis.' });
    }

    const [listings] = await db.query('SELECT user_id, title FROM listings WHERE id = ?', [listing_id]);
    if (listings.length === 0) {
      return res.status(404).json({ success: false, message: 'Annonce non trouvée.' });
    }

    const sellerId = listings[0].user_id;

    if (sellerId === buyerId) {
      return res.status(400).json({ success: false, message: 'Vous ne pouvez pas démarrer une discussion avec vous-même.' });
    }

    const [existing] = await db.query(
      'SELECT id FROM chats WHERE listing_id = ? AND buyer_id = ? AND seller_id = ?',
      [listing_id, buyerId, sellerId]
    );

    let chatId;
    if (existing.length > 0) {
      chatId = existing[0].id;
    } else {
      const [result] = await db.query(
        'INSERT INTO chats (listing_id, buyer_id, seller_id) VALUES (?, ?, ?)',
        [listing_id, buyerId, sellerId]
      );
      chatId = result.insertId;
    }

    res.json({
      success: true,
      chat_id: chatId,
      listing_id,
      seller_id: sellerId
    });
  } catch (error) {
    console.error('Erreur startOrGetChat:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get chat messages history & mark messages as read
exports.getChatMessages = async (req, res) => {
  try {
    const { chat_id } = req.params;
    const userId = req.user.id;

    const [chats] = await db.query('SELECT * FROM chats WHERE id = ?', [chat_id]);
    if (chats.length === 0) {
      return res.status(404).json({ success: false, message: 'Discussion non trouvée.' });
    }

    const chat = chats[0];
    if (chat.buyer_id !== userId && chat.seller_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Accès non autorisé à cette discussion.' });
    }

    // Mark messages in this chat as read for this user
    await db.query(`UPDATE messages SET is_read = 1 WHERE chat_id = ? AND sender_id != ?`, [chat_id, userId]);

    const [listings] = await db.query(`
      SELECT l.id, l.title, l.price, l.images, l.neighborhood, u.name as seller_name
      FROM listings l
      JOIN users u ON l.user_id = u.id
      WHERE l.id = ?
    `, [chat.listing_id]);

    const listing = listings[0] || null;
    if (listing) {
      listing.images = typeof listing.images === 'string' ? JSON.parse(listing.images) : listing.images;
    }

    const [messages] = await db.query(`
      SELECT m.*, u.name as sender_name
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.chat_id = ?
      ORDER BY m.created_at ASC
    `, [chat_id]);

    res.json({
      success: true,
      chat,
      listing,
      messages
    });
  } catch (error) {
    console.error('Erreur getChatMessages:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Send a message or quick offer (REST fallback)
exports.sendMessage = async (req, res) => {
  try {
    const { chat_id } = req.params;
    const { message, offer_price } = req.body;
    const senderId = req.user.id;

    if (!message && !offer_price) {
      return res.status(400).json({ success: false, message: 'Le message ne peut pas être vide.' });
    }

    const [chats] = await db.query('SELECT * FROM chats WHERE id = ?', [chat_id]);
    if (chats.length === 0) {
      return res.status(404).json({ success: false, message: 'Discussion non trouvée.' });
    }

    const chat = chats[0];
    if (chat.buyer_id !== senderId && chat.seller_id !== senderId) {
      return res.status(403).json({ success: false, message: 'Non autorisé.' });
    }

    let msgContent = message || '';
    if (offer_price) {
      msgContent = `💡 Offre de prix proposée: ${offer_price} MAD` + (message ? ` - ${message}` : '');
    }

    const [result] = await db.query(
      'INSERT INTO messages (chat_id, sender_id, message, offer_price, is_read) VALUES (?, ?, ?, ?, 0)',
      [chat_id, senderId, msgContent, offer_price ? parseFloat(offer_price) : null]
    );

    const [newMessage] = await db.query(`
      SELECT m.*, u.name as sender_name
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: newMessage[0]
    });
  } catch (error) {
    console.error('Erreur sendMessage:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'envoi.' });
  }
};

// Upload and send image in chat
exports.uploadChatImage = async (req, res) => {
  try {
    const { chat_id } = req.params;
    const senderId = req.user.id;
    const images = req.processedImages || [];

    if (images.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucune image envoyée.' });
    }

    const imageUrl = images[0];
    const msgContent = `<img src="${imageUrl}" class="w-full max-w-xs rounded-xl shadow-sm my-1 hover:opacity-95 transition cursor-pointer" onclick="window.open(this.src, '_blank')">`;

    const [result] = await db.query(
      'INSERT INTO messages (chat_id, sender_id, message, is_read) VALUES (?, ?, ?, 0)',
      [chat_id, senderId, msgContent]
    );

    const [newMessage] = await db.query(`
      SELECT m.*, u.name as sender_name
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: newMessage[0],
      imageUrl
    });
  } catch (error) {
    console.error('Erreur uploadChatImage:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'envoi de l\'image.' });
  }
};
