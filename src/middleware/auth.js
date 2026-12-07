const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'bouskoura_super_secret_jwt_key_2025';

async function authenticateToken(req, res, next) {
  let token = null;

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Accès refusé. Non authentifié.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const [users] = await db.query('SELECT id, name, phone, neighborhood, role, status FROM users WHERE id = ?', [decoded.id]);

    if (users.length === 0 || users[0].status === 'banned') {
      return res.status(403).json({ success: false, message: 'Compte suspendu ou invalide.' });
    }

    req.user = users[0];
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Jeton invalide ou expiré.' });
  }
}

async function optionalAuth(req, res, next) {
  let token = null;

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const [users] = await db.query('SELECT id, name, phone, neighborhood, role, status FROM users WHERE id = ?', [decoded.id]);
      if (users.length > 0 && users[0].status !== 'banned') {
        req.user = users[0];
      }
    } catch (err) {
      req.user = null;
    }
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Accès réservé uniquement aux administrateurs.' });
  }
  next();
}

module.exports = {
  authenticateToken,
  optionalAuth,
  requireAdmin,
  JWT_SECRET
};
