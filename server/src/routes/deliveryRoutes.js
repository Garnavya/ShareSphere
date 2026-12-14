const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');
const authenticate = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/rbacMiddleware');

router.use(authenticate, authorizeRoles('DELIVERY_PARTNER'));

router.get('/available', deliveryController.getAvailableTasks);
router.get('/mine', deliveryController.getMyTasks);
router.post('/:id/accept', deliveryController.acceptTask);
router.patch('/:id/status', deliveryController.updateTaskStatus);

module.exports = router;
