const express = require('express');
const router = express.Router();
const communityController = require('../controllers/communityController');
const authenticate = require('../middlewares/authMiddleware');

router.post('/', authenticate, communityController.createReport);

module.exports = router;
