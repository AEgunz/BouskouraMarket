const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticateToken } = require('../middleware/auth');
const { uploadMultiple, processImages } = require('../middleware/upload');

router.get('/conversations', authenticateToken, chatController.getUserConversations);
router.get('/unread-count', authenticateToken, chatController.getUnreadCount);
router.post('/start', authenticateToken, chatController.startOrGetChat);
router.get('/:chat_id/messages', authenticateToken, chatController.getChatMessages);
router.post('/:chat_id/message', authenticateToken, chatController.sendMessage);
router.post('/:chat_id/upload', authenticateToken, uploadMultiple, processImages, chatController.uploadChatImage);

module.exports = router;
