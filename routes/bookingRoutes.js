const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
const { validateBooking } = require('../middleware/validationMiddleware');

router.post('/', protect, validateBooking, bookingController.createBooking);
router.get('/my', protect, bookingController.getMyBookings);

module.exports = router;
