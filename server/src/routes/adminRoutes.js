const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authenticate = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/rbacMiddleware');

router.use(authenticate, authorizeRoles('ADMIN'));

router.get('/analytics', adminController.getAnalytics);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.get('/listings', adminController.getListings);
router.patch('/listings/:id/moderate', adminController.moderateListing);
router.get('/reports', adminController.getReports);
router.patch('/reports/:id', adminController.updateReport);
router.get('/audit-logs', adminController.getAuditLogs);

module.exports = router;
