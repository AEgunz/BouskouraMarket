const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { uploadMultiple, processImages } = require('../middleware/upload');

router.get('/', storeController.getStores);
router.get('/my-store', authenticateToken, storeController.getMyStore);
router.get('/:id', storeController.getStoreById);
router.post('/', authenticateToken, uploadMultiple, processImages, storeController.createStore);
router.put('/:id/settings', authenticateToken, uploadMultiple, processImages, storeController.updateStoreSettings);
router.put('/:id/toggle-open', authenticateToken, storeController.toggleStoreOpenStatus);
router.post('/:id/products', authenticateToken, uploadMultiple, processImages, storeController.addStoreProduct);

// Guest Checkout & Registered User Checkout Order Routes
router.post('/orders', optionalAuth, uploadMultiple, processImages, storeController.placeStoreOrder);
router.post('/:id/orders', optionalAuth, uploadMultiple, processImages, storeController.placeStoreOrder);
router.get('/:id/orders', authenticateToken, storeController.getStoreOrders);

module.exports = router;
