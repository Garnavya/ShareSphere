const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const communityController = require('../controllers/communityController');
const authenticate = require('../middlewares/authMiddleware');

router.post('/', authenticate, bookingController.requestBooking);
router.get('/my-borrowings', authenticate, bookingController.getMyBorrowings);
router.get('/incoming', authenticate, bookingController.getIncomingRequests);
router.get('/:id', authenticate, bookingController.getBookingById);
router.patch('/:id/respond', authenticate, bookingController.respondToBooking);
router.patch('/:id/cancel', authenticate, bookingController.cancelBooking);
router.post('/:id/request-return', authenticate, bookingController.requestReturn);
router.post('/:id/verify-otp', authenticate, bookingController.verifyHandoverOtp);
router.post('/:id/reviews', authenticate, communityController.createReview);

module.exports = router;
