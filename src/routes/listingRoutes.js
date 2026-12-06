const express = require('express');
const router = express.Router();
const listingController = require('../controllers/listingController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { uploadMultiple, processImages } = require('../middleware/upload');

router.get('/categories', listingController.getCategories);
router.get('/', listingController.getListings);
router.get('/my-listings', authenticateToken, listingController.getMyListings);
router.get('/:id', optionalAuth, listingController.getListingById);
router.post('/', authenticateToken, uploadMultiple, processImages, listingController.createListing);
router.put('/:id', authenticateToken, uploadMultiple, processImages, listingController.updateListing);
router.delete('/:id', authenticateToken, listingController.deleteListing);
router.post('/:id/report', authenticateToken, listingController.reportListing);

module.exports = router;
