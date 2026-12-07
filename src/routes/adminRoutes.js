const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.use(authenticateToken, requireAdmin);

router.get('/stats', adminController.getStats);
router.get('/listings', adminController.getAdminListings);
router.put('/listings/:id/status', adminController.updateListingStatus);
router.delete('/listings/:id', adminController.deleteListingAdmin);
router.get('/stores', adminController.getAdminStores);
router.put('/stores/:id/status', adminController.updateStoreStatus);
router.put('/stores/:id/verify', adminController.toggleStoreVerification);
router.delete('/stores/:id', adminController.deleteStoreAdmin);
router.get('/orders', adminController.getAdminOrders);
router.get('/users', adminController.getUsers);
router.put('/users/:id/status', adminController.updateUserStatus);
router.put('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUserAdmin);
router.get('/reports', adminController.getReports);
router.put('/reports/:id/status', adminController.updateReportStatus);

module.exports = router;
