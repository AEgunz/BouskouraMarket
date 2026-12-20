const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

// Register User
exports.register = async (req, res) => {
  try {
    const { name, phone, neighborhood, address, password } = req.body;

    if (!name || !phone || !neighborhood || !password) {
      return res.status(400).json({ success: false, message: 'Veuillez remplir tous les champs obligatoires.' });
    }

    const cleanPhone = phone.trim().replace(/\s+/g, '');

    // Check if phone already registered
    const [existing] = await db.query('SELECT id FROM users WHERE phone = ? OR phone = ?', [cleanPhone, phone.trim()]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Ce numéro de téléphone est déjà enregistré.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password.trim(), 10);
    const userAddress = address ? address.trim() : null;

    // Insert user
    const [result] = await db.query(
      'INSERT INTO users (name, phone, neighborhood, address, password, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name.trim(), cleanPhone, neighborhood.trim(), userAddress, hashedPassword, 'user', 'active']
    );

    const userId = result.insertId;

    // Generate JWT token
    const token = jwt.sign(
      { id: userId, name: name.trim(), phone: cleanPhone, neighborhood: neighborhood.trim(), address: userAddress, role: 'user' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(201).json({
      success: true,
      message: 'Inscription réussie !',
      token,
      user: { id: userId, name: name.trim(), phone: cleanPhone, neighborhood: neighborhood.trim(), address: userAddress, role: 'user' }
    });
  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur lors de l\'inscription.' });
  }
};

// Login User
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ success: false, message: 'Veuillez entrer votre numéro de téléphone et mot de passe.' });
    }

    const cleanPhone = phone.trim().replace(/\s+/g, '');

    const [users] = await db.query('SELECT * FROM users WHERE phone = ? OR phone = ?', [cleanPhone, phone.trim()]);
    if (users.length === 0) {
      return res.status(400).json({ success: false, message: 'Numéro de téléphone ou mot de passe incorrect.' });
    }

    const user = users[0];

    if (user.status === 'banned') {
      return res.status(403).json({ success: false, message: 'Votre compte a été suspendu par un administrateur.' });
    }

    const isMatch = await bcrypt.compare(password.trim(), user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Numéro de téléphone ou mot de passe incorrect.' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, name: user.name, phone: user.phone, neighborhood: user.neighborhood, address: user.address, avatar: user.avatar, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({
      success: true,
      message: 'Connexion réussie !',
      token,
      user: { id: user.id, name: user.name, phone: user.phone, neighborhood: user.neighborhood, address: user.address, avatar: user.avatar, role: user.role }
    });
  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur lors de la connexion.' });
  }
};

// Initiate Chat for Unauthenticated Guest using Phone Number
exports.guestChatInit = async (req, res) => {
  try {
    const { phone, listing_id, seller_id } = req.body;

    if (!phone || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Veuillez entrer votre numéro de téléphone.' });
    }

    const cleanPhone = phone.trim().replace(/\s+/g, '');
    let targetListingId = listing_id ? parseInt(listing_id) : null;
    let targetSellerId = seller_id ? parseInt(seller_id) : null;

    if (!targetListingId && targetSellerId) {
      const [sellerListings] = await db.query('SELECT id FROM listings WHERE user_id = ? ORDER BY id DESC LIMIT 1', [targetSellerId]);
      if (sellerListings.length > 0) {
        targetListingId = sellerListings[0].id;
      }
    }

    if (!targetListingId) {
      return res.status(400).json({ success: false, message: 'ID d\'annonce ou du vendeur requis.' });
    }

    const [listings] = await db.query('SELECT user_id, title FROM listings WHERE id = ?', [targetListingId]);
    if (listings.length === 0) {
      return res.status(404).json({ success: false, message: 'Annonce introuvable.' });
    }

    const actualSellerId = listings[0].user_id;

    // Check if user with this phone exists
    const [existingUsers] = await db.query('SELECT * FROM users WHERE phone = ? OR phone = ?', [cleanPhone, phone.trim()]);
    let user;

    if (existingUsers.length > 0) {
      user = existingUsers[0];
    } else {
      // Create new guest user with username based on phone number!
      const guestName = `Visiteur (${cleanPhone})`;
      const guestPassHash = await bcrypt.hash(`guest_${Date.now()}_${Math.random()}`, 10);

      const [insertRes] = await db.query(
        'INSERT INTO users (name, phone, neighborhood, password, role, status) VALUES (?, ?, "Bouskoura", ?, "user", "active")',
        [guestName, cleanPhone, guestPassHash]
      );

      user = {
        id: insertRes.insertId,
        name: guestName,
        phone: cleanPhone,
        neighborhood: 'Bouskoura',
        role: 'user',
        status: 'active'
      };
    }

    if (user.id === actualSellerId) {
      return res.status(400).json({ success: false, message: 'Vous ne pouvez pas démarrer une discussion avec vous-même.' });
    }

    // Create or get existing chat
    const [existingChats] = await db.query(
      'SELECT id FROM chats WHERE listing_id = ? AND buyer_id = ? AND seller_id = ?',
      [targetListingId, user.id, actualSellerId]
    );

    let chatId;
    if (existingChats.length > 0) {
      chatId = existingChats[0].id;
    } else {
      const [chatRes] = await db.query(
        'INSERT INTO chats (listing_id, buyer_id, seller_id) VALUES (?, ?, ?)',
        [targetListingId, user.id, actualSellerId]
      );
      chatId = chatRes.insertId;
    }

    // Generate JWT token for this user
    const token = jwt.sign(
      { id: user.id, name: user.name, phone: user.phone, neighborhood: user.neighborhood, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({
      success: true,
      message: 'Discussion démarrée !',
      token,
      chat_id: chatId,
      user: { id: user.id, name: user.name, phone: user.phone, neighborhood: user.neighborhood, role: user.role }
    });
  } catch (error) {
    console.error('Erreur guestChatInit:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'initialisation de la discussion: ' + error.message });
  }
};

// Get Current User Profile
exports.getMe = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, phone, neighborhood, address, avatar, role, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
    }

    res.json({
      success: true,
      user: users[0]
    });
  } catch (error) {
    console.error('Erreur Me:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Update User Profile (Name, Phone, Neighborhood, Address, Avatar Photo, optional New Password)
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, neighborhood, address, new_password } = req.body;

    const [users] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
    }

    const currentUserData = users[0];

    // Check if new phone is taken by another user
    if (phone && phone.trim() !== currentUserData.phone) {
      const cleanNewPhone = phone.trim().replace(/\s+/g, '');
      const [existingPhone] = await db.query('SELECT id FROM users WHERE (phone = ? OR phone = ?) AND id != ?', [cleanNewPhone, phone.trim(), userId]);
      if (existingPhone.length > 0) {
        return res.status(400).json({ success: false, message: 'Ce numéro de téléphone est déjà utilisé par un autre compte.' });
      }
    }

    let avatarUrl = currentUserData.avatar || null;
    if (req.processedImages && req.processedImages.length > 0) {
      avatarUrl = req.processedImages[0];
    }

    let passwordHash = currentUserData.password;
    if (new_password && new_password.trim().length >= 6) {
      passwordHash = await bcrypt.hash(new_password.trim(), 10);
    }

    const newName = name ? name.trim() : currentUserData.name;
    const newPhone = phone ? phone.trim().replace(/\s+/g, '') : currentUserData.phone;
    const newNeighborhood = neighborhood ? neighborhood.trim() : currentUserData.neighborhood;
    const newAddress = address ? address.trim() : currentUserData.address;

    await db.query(
      'UPDATE users SET name = ?, phone = ?, neighborhood = ?, address = ?, avatar = ?, password = ? WHERE id = ?',
      [newName, newPhone, newNeighborhood, newAddress, avatarUrl, passwordHash, userId]
    );

    const updatedUser = {
      id: userId,
      name: newName,
      phone: newPhone,
      neighborhood: newNeighborhood,
      address: newAddress,
      avatar: avatarUrl,
      role: currentUserData.role
    };

    // Re-issue JWT token
    const token = jwt.sign(updatedUser, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });

    res.json({
      success: true,
      message: 'Votre profil a été mis à jour avec succès !',
      user: updatedUser,
      token
    });
  } catch (error) {
    console.error('Erreur updateProfile:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour du profil.' });
  }
};

// Logout
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Déconnexion réussie.' });
};
