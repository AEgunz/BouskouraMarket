const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { uploadMultiple, processImages } = require('../middleware/upload');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/guest-chat-init', authController.guestChatInit);
router.get('/me', authenticateToken, authController.getMe);
router.put('/profile', authenticateToken, uploadMultiple, processImages, authController.updateProfile);
router.post('/logout', authController.logout);

module.exports = router;
