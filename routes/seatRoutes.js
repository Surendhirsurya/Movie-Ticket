const express = require('express');
const router = express.Router();
const seatController = require('../controllers/seatController');
const { protect } = require('../middleware/authMiddleware');
const { validateSeatAction } = require('../middleware/validationMiddleware');

router.post('/lock', protect, validateSeatAction, seatController.lockSeats);
router.post('/release', protect, validateSeatAction, seatController.releaseSeats);

module.exports = router;
