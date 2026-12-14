const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const authenticate = require('../middlewares/authMiddleware');

router.get('/', itemController.getItems);
router.get('/mine', authenticate, itemController.getMyItems);
router.get('/:id', itemController.getItemById);
router.post('/', authenticate, itemController.createItem);
router.patch('/:id', authenticate, itemController.updateItem);
router.delete('/:id', authenticate, itemController.deleteItem);

module.exports = router;
