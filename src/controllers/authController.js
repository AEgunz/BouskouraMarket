const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

// Register User
exports.register = async (req, res) => {
  try {
    const { name, phone, neighborhood, password } = req.body;

    if (!name || !phone || !neighborhood || !password) {
      return res.status(400).json({ success: false, message: 'Veuillez remplir tous les champs obligatoires.' });
    }

    // Check if phone already registered
    const [existing] = await db.query('SELECT id FROM users WHERE phone = ?', [phone]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Ce numéro de téléphone est déjà enregistré.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.query(
      'INSERT INTO users (name, phone, neighborhood, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name.trim(), phone.trim(), neighborhood.trim(), hashedPassword, 'user', 'active']
    );

    const userId = result.insertId;

    // Generate JWT token
    const token = jwt.sign(
      { id: userId, name: name.trim(), phone: phone.trim(), neighborhood: neighborhood.trim(), role: 'user' },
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
      user: { id: userId, name: name.trim(), phone: phone.trim(), neighborhood: neighborhood.trim(), role: 'user' }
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

    const [users] = await db.query('SELECT * FROM users WHERE phone = ?', [phone.trim()]);
    if (users.length === 0) {
      return res.status(400).json({ success: false, message: 'Numéro de téléphone ou mot de passe incorrect.' });
    }

    const user = users[0];

    if (user.status === 'banned') {
      return res.status(403).json({ success: false, message: 'Votre compte a été suspendu par un administrateur.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Numéro de téléphone ou mot de passe incorrect.' });
    }

    // Generate token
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
      message: 'Connexion réussie !',
      token,
      user: { id: user.id, name: user.name, phone: user.phone, neighborhood: user.neighborhood, role: user.role }
    });
  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur lors de la connexion.' });
  }
};

// Get Current User Profile
exports.getMe = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, phone, neighborhood, role, status, created_at FROM users WHERE id = ?',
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

// Logout
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Déconnexion réussie.' });
};
